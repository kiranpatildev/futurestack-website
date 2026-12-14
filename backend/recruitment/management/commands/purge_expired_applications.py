from django.core.management.base import BaseCommand

from recruitment.retention import purge_batch


class Command(BaseCommand):
    help = "Remove expired careers applications, resumes, notes and queued notifications."

    def handle(self, *args, **options):
        total = 0
        while count := purge_batch():
            total += count
        self.stdout.write(f"Purged {total} expired careers application(s).")
