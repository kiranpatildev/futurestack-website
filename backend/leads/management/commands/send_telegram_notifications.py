import logging
import signal
import time
from datetime import timedelta
from threading import Event

import httpx
from django.conf import settings
from django.core.management.base import BaseCommand, CommandError
from django.db import DatabaseError, close_old_connections, connection
from django.utils import timezone

from leads.models import RateLimitBucket
from leads.notifications import process_next
from recruitment.retention import purge_batch

logger = logging.getLogger("leads.worker")


class Command(BaseCommand):
    help = "Deliver queued lead and recruitment notifications to Telegram."

    def add_arguments(self, parser):
        parser.add_argument("--once", action="store_true", help="Drain the currently due jobs and exit.")

    def handle(self, *args, **options):
        if not (settings.TELEGRAM_BOT_TOKEN and (settings.TELEGRAM_CHAT_ID or settings.TELEGRAM_RECRUITMENT_CHAT_ID)):
            raise CommandError("Set TELEGRAM_BOT_TOKEN and at least one Telegram chat ID before running the worker.")
        if not connection.features.has_select_for_update_skip_locked:
            raise CommandError("The notification worker requires PostgreSQL.")
        stopped = Event()
        previous_handler = signal.signal(signal.SIGTERM, lambda *_: stopped.set())
        last_cleanup = float("-inf")
        try:
            with httpx.Client(timeout=httpx.Timeout(5.0, connect=3.0), trust_env=False) as client:
                while not stopped.is_set():
                    close_old_connections()
                    try:
                        if time.monotonic() - last_cleanup > 600:
                            RateLimitBucket.objects.filter(window__lt=timezone.now() - timedelta(minutes=10)).delete()
                            purge_batch()
                            last_cleanup = time.monotonic()
                        if process_next(client):
                            continue
                    except DatabaseError:
                        logger.error("Telegram worker database operation failed")
                        if options["once"]:
                            raise CommandError("The database operation failed.") from None
                    if options["once"]:
                        break
                    stopped.wait(2)
        except KeyboardInterrupt:
            pass
        finally:
            signal.signal(signal.SIGTERM, previous_handler)
