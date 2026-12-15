import secrets
import uuid

from django.conf import settings
from django.db import IntegrityError, models, router, transaction
from django.utils import timezone

from .topics import TOPIC_CHOICES


def generate_public_reference():
    alphabet = "23456789ABCDEFGHJKMNPQRSTUVWXYZ"
    code = "".join(secrets.choice(alphabet) for _ in range(8))
    return f"FS-{code[:4]}-{code[4:]}"


class Lead(models.Model):
    class Kind(models.TextChoices):
        ENQUIRY = "enquiry", "General enquiry"
        DEMO = "demo", "Demo request"

    class Status(models.TextChoices):
        NEW = "new", "New"
        CONTACTED = "contacted", "Contacted"
        DEMO_SCHEDULED = "demo_scheduled", "Demo Scheduled"
        PROPOSAL_SENT = "proposal_sent", "Proposal Sent"
        NEGOTIATING = "negotiating", "Under Negotiation"
        CONVERTED = "converted", "Converted"
        CLOSED = "closed", "Closed / Lost"

    reference = models.UUIDField(default=uuid.uuid4, unique=True, editable=False)
    public_reference = models.CharField(max_length=12, unique=True, editable=False)
    idempotency_key = models.UUIDField(unique=True, editable=False)
    fingerprint = models.CharField(max_length=64, editable=False)
    kind = models.CharField(max_length=10, choices=Kind.choices)
    name = models.CharField(max_length=120)
    organization = models.CharField(max_length=160)
    email = models.EmailField()
    phone = models.CharField(max_length=40, blank=True)
    interest = models.CharField(max_length=48, choices=TOPIC_CHOICES, blank=True)
    message = models.TextField(max_length=4000)
    status = models.CharField(max_length=20, choices=Status.choices, default=Status.NEW)
    assigned_to = models.ForeignKey(
        settings.AUTH_USER_MODEL, null=True, blank=True, on_delete=models.SET_NULL,
        limit_choices_to={"is_staff": True, "is_active": True}, related_name="assigned_leads",
    )
    follow_up = models.DateTimeField(null=True, blank=True)
    submitted_at = models.DateTimeField(auto_now_add=True, db_index=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ("-submitted_at",)
        indexes = [
            models.Index(fields=("status", "-submitted_at")),
            models.Index(fields=("follow_up",)),
        ]
        constraints = [
            models.CheckConstraint(condition=models.Q(kind__in=["enquiry", "demo"]), name="valid_lead_kind"),
            models.CheckConstraint(
                condition=models.Q(status__in=[
                    "new", "contacted", "demo_scheduled", "proposal_sent", "negotiating",
                    "converted", "closed",
                ]),
                name="valid_lead_status",
            ),
        ]
        permissions = [("export_lead", "Can export leads as CSV")]

    @property
    def reference_id(self):
        return f"FS-{self.reference.hex.upper()}"

    def save(self, *args, **kwargs):
        if not self._state.adding or self.public_reference:
            return super().save(*args, **kwargs)

        using = kwargs.get("using") or (args[2] if len(args) > 2 else None)
        using = using or router.db_for_write(type(self), instance=self)
        for attempt in range(5):
            reference = generate_public_reference()
            self.public_reference = reference
            try:
                with transaction.atomic(using=using):
                    return super().save(*args, **kwargs)
            except IntegrityError:
                self.public_reference = ""
                # Retry public reference collisions. Let other constraints reach the caller.
                if attempt == 4 or not Lead.objects.using(using).filter(public_reference=reference).exists():
                    raise

    def __str__(self):
        return self.reference_id


class LeadNote(models.Model):
    lead = models.ForeignKey(Lead, related_name="notes", on_delete=models.CASCADE)
    author = models.ForeignKey(settings.AUTH_USER_MODEL, null=True, on_delete=models.SET_NULL)
    body = models.TextField(max_length=4000)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ("-created_at",)


class LeadActivity(models.Model):
    lead = models.ForeignKey(Lead, related_name="activities", on_delete=models.CASCADE)
    actor = models.ForeignKey(settings.AUTH_USER_MODEL, null=True, on_delete=models.SET_NULL)
    event = models.CharField(max_length=40)
    detail = models.JSONField(default=dict, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ("-created_at",)
        verbose_name_plural = "lead activities"


class NotificationJob(models.Model):
    class Status(models.TextChoices):
        PENDING = "pending", "Pending"
        RETRY = "retry", "Retry scheduled"
        DELIVERED = "delivered", "Delivered"
        FAILED = "failed", "Failed"

    lead = models.OneToOneField(Lead, on_delete=models.CASCADE, related_name="notification", null=True, blank=True)
    application = models.OneToOneField(
        "recruitment.CandidateApplication", on_delete=models.CASCADE, related_name="notification", null=True, blank=True,
    )
    status = models.CharField(max_length=12, choices=Status.choices, default=Status.PENDING)
    attempts = models.PositiveSmallIntegerField(default=0)
    next_attempt_at = models.DateTimeField(default=timezone.now)
    last_attempt_at = models.DateTimeField(null=True, blank=True)
    delivered_at = models.DateTimeField(null=True, blank=True)
    telegram_message_id = models.BigIntegerField(null=True, blank=True)
    last_failure = models.CharField(max_length=48, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        indexes = [models.Index(fields=("status", "next_attempt_at"))]
        permissions = [("retry_notificationjob", "Can retry failed Telegram notifications")]
        constraints = [models.CheckConstraint(
            condition=(models.Q(lead__isnull=False, application__isnull=True)
                       | models.Q(lead__isnull=True, application__isnull=False)),
            name="notification_has_one_recipient_record",
        )]

    def __str__(self):
        record = self.lead if self.lead_id else self.application
        return f"Telegram · {record.reference_id}"


class RateLimitBucket(models.Model):
    key = models.CharField(max_length=64, primary_key=True)
    window = models.DateTimeField(db_index=True)
    count = models.PositiveIntegerField(default=0)
