from django.utils import timezone

from .models import Lead


IN_PROGRESS = (
    Lead.Status.CONTACTED, Lead.Status.DEMO_SCHEDULED,
    Lead.Status.PROPOSAL_SENT, Lead.Status.NEGOTIATING,
)


def due_follow_ups(leads):
    return leads.filter(follow_up__lte=timezone.now()).exclude(
        status__in=(Lead.Status.CONVERTED, Lead.Status.CLOSED),
    )
