from django.utils import timezone

from .models import CandidateApplication


def purge_batch():
    expired = CandidateApplication.objects.filter(expires_at__lte=timezone.now())
    ids = list(expired.order_by("expires_at").values_list("pk", flat=True)[:100])
    _, deleted = expired.filter(pk__in=ids).delete()
    return deleted.get(CandidateApplication._meta.label, 0)
