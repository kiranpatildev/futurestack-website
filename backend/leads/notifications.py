import logging
import re
from datetime import timedelta

import httpx
from django.conf import settings
from django.db import connection, models, transaction
from django.urls import reverse
from django.utils import timezone

from .models import LeadActivity, NotificationJob

logger = logging.getLogger(__name__)
MAX_ATTEMPTS = 8


class TelegramFailure(Exception):
    def __init__(self, reason, retryable, retry_after=0):
        super().__init__(reason)
        self.reason = reason
        self.retryable = retryable
        self.retry_after = retry_after


def telegram_message(lead):
    # The organization field is public input. Avoid forwarding obvious accidental contact details.
    organization = re.sub(r"https?://\S+|\S+@\S+|\+?\d[\d ().-]{7,}\d", "[redacted]", lead.organization)
    organization = " ".join(organization.split())
    link = settings.PUBLIC_SITE_ORIGIN + reverse("admin:leads_lead_change", args=[lead.pk])
    return "\n".join((
        "FutureStack | New website lead",
        f"Reference: {lead.reference_id}",
        f"Organization: {organization}",
        f"Interest: {lead.get_interest_display()}",
        f"Request: {lead.get_kind_display()}",
        f"Submitted: {lead.submitted_at:%Y-%m-%d %H:%M UTC}",
        f"Status: {lead.get_status_display()}",
        f"Open in Django Admin: {link}",
    ))


def recruitment_message(application):
    link = settings.PUBLIC_SITE_ORIGIN + reverse("admin:recruitment_candidateapplication_change", args=[application.pk])
    return "\n".join((
        "FutureStack | New careers application",
        f"Reference: {application.reference_id}",
        f"Position: {application.job.title}" if application.job_id else "Type: General application",
        f"Submitted: {application.submitted_at:%Y-%m-%d %H:%M UTC}",
        f"Open in Django Admin: {link}",
    ))


def deliver(client, chat_id, message):
    try:
        response = client.post(
            f"https://api.telegram.org/bot{settings.TELEGRAM_BOT_TOKEN}/sendMessage",
            json={
                "chat_id": chat_id,
                "text": message,
                "link_preview_options": {"is_disabled": True},
            },
        )
    except httpx.HTTPError:
        raise TelegramFailure("network_error", True) from None

    try:
        data = response.json()
    except ValueError:
        data = {}
    if not isinstance(data, dict):
        data = {}
    code = data.get("error_code", response.status_code)
    if not isinstance(code, int):
        code = response.status_code
    if response.is_success and data.get("ok") is True:
        result = data.get("result")
        if isinstance(result, dict) and isinstance(result.get("message_id"), int):
            return result["message_id"]
    if code == 429 or response.status_code == 429:
        parameters = data.get("parameters")
        retry_after = parameters.get("retry_after") if isinstance(parameters, dict) else None
        try:
            seconds = max(1, int(retry_after or response.headers.get("Retry-After", 60)))
        except (ValueError, TypeError, OverflowError):
            seconds = 60
        raise TelegramFailure("rate_limited", True, seconds)
    if code == 408 or code >= 500:
        raise TelegramFailure("telegram_unavailable", True)
    if 400 <= code < 500:
        raise TelegramFailure(f"telegram_http_{code}", False)
    raise TelegramFailure("unexpected_response", True)


@transaction.atomic
def process_next(client):
    due = NotificationJob.objects.filter(
        status__in=(NotificationJob.Status.PENDING, NotificationJob.Status.RETRY),
        next_attempt_at__lte=timezone.now(),
    ).order_by("next_attempt_at", "pk")
    channels = models.Q(pk__in=[])
    if settings.TELEGRAM_CHAT_ID:
        channels |= models.Q(lead__isnull=False)
    if settings.TELEGRAM_RECRUITMENT_CHAT_ID:
        channels |= models.Q(application__expires_at__gt=timezone.now())
    due = due.filter(channels)
    if connection.features.has_select_for_update_skip_locked:
        due = due.select_for_update(skip_locked=True, of=("self",))
    job = due.first()
    if job is None:
        return False

    # Keep the lock through the bounded HTTP request, so a second worker cannot send the same job.
    job.attempts += 1
    job.last_attempt_at = timezone.now()
    try:
        if job.lead_id:
            chat_id, message = settings.TELEGRAM_CHAT_ID, telegram_message(job.lead)
        else:
            chat_id, message = settings.TELEGRAM_RECRUITMENT_CHAT_ID, recruitment_message(job.application)
        job.telegram_message_id = deliver(client, chat_id, message)
    except TelegramFailure as failure:
        job.last_failure = failure.reason
        if failure.retryable and job.attempts < MAX_ATTEMPTS:
            delay = max(min(30 * 2 ** (job.attempts - 1), 3600), failure.retry_after)
            job.next_attempt_at = timezone.now() + timedelta(seconds=delay)
            job.status = NotificationJob.Status.RETRY
        else:
            job.status = NotificationJob.Status.FAILED
        logger.warning("Telegram job %s attempt %s: %s", job.pk, job.attempts, failure.reason)
    else:
        job.delivered_at = timezone.now()
        job.status = NotificationJob.Status.DELIVERED
        job.last_failure = ""
        logger.info("Telegram job %s delivered", job.pk)
    job.save(update_fields=(
        "attempts", "last_attempt_at", "last_failure", "next_attempt_at", "status",
        "telegram_message_id", "delivered_at",
    ))
    return True


@transaction.atomic
def retry_failed(jobs, actor):
    failed = jobs.filter(status=NotificationJob.Status.FAILED).select_for_update(of=("self",))
    count = 0
    for job in failed:
        job.status = NotificationJob.Status.PENDING
        job.attempts = 0
        job.next_attempt_at = timezone.now()
        job.save(update_fields=("status", "attempts", "next_attempt_at"))
        if job.lead_id:
            LeadActivity.objects.create(
                lead_id=job.lead_id, actor=actor, event="telegram_retry_requested",
            )
        count += 1
    return count
