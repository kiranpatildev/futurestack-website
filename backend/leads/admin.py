import csv
from string import hexdigits

from django.contrib import admin, messages
from django.db.models import CharField, Value
from django.db.models.functions import Cast, Replace
from django.http import HttpResponse
from django.utils.html import format_html

from futurestack.console.presentation import ConsoleModelAdmin, record_cell, status_badge

from .models import Lead, LeadActivity, LeadNote, NotificationJob
from .notifications import retry_failed
from .workflow import IN_PROGRESS, due_follow_ups


class LeadNoteInline(admin.StackedInline):
    model = LeadNote
    fields = ("body", "author", "created_at")
    readonly_fields = ("author", "created_at")
    extra = 0
    can_delete = False

    def has_change_permission(self, request, obj=None):
        return False


class LeadActivityInline(admin.TabularInline):
    model = LeadActivity
    fields = ("created_at", "event", "detail", "actor")
    readonly_fields = fields
    extra = 0
    can_delete = False

    def has_add_permission(self, request, obj=None):
        return False

    def has_change_permission(self, request, obj=None):
        return False


def csv_value(value):
    text = "" if value is None else str(value)
    if text.lstrip(" \u00a0").startswith(("=", "+", "-", "@", "\t", "\r", "\n")):
        return "'" + text
    return text


class LeadPipelineFilter(admin.SimpleListFilter):
    title = "pipeline"
    parameter_name = "pipeline"

    def lookups(self, request, model_admin):
        return (("in-progress", "In progress"), ("due", "Follow-ups due"))

    def queryset(self, request, queryset):
        if self.value() == "in-progress":
            return queryset.filter(status__in=IN_PROGRESS)
        if self.value() == "due":
            return due_follow_ups(queryset)
        return queryset


@admin.register(Lead)
class LeadAdmin(ConsoleModelAdmin):
    list_title = "Business enquiries"
    list_description = "Review inbound enquiries, assign owners, and track follow-ups."
    record_title_field = "organization"
    record_reference_field = "reference_id"
    list_display = (
        "contact", "pipeline_status", "public_reference", "internal_reference",
        "kind", "interest", "assigned_to", "follow_up", "submitted_at",
    )
    list_filter = (LeadPipelineFilter, "kind", "status", "interest", "assigned_to", ("follow_up", admin.EmptyFieldListFilter))
    list_select_related = ("assigned_to",)
    search_fields = ("public_reference", "reference", "organization", "email", "name")
    search_help_text = "Search by public reference, internal ID, organisation, contact name, or email."
    date_hierarchy = "submitted_at"
    readonly_fields = (
        "public_reference", "internal_reference", "kind", "name", "organization", "email", "phone",
        "interest", "message", "submitted_at", "updated_at",
    )
    inlines = (LeadNoteInline, LeadActivityInline)
    actions = ("export_csv",)
    fieldsets = (
        ("Pipeline", {"fields": ("status", "assigned_to", "follow_up")}),
        ("Contact", {"fields": ("organization", ("name", "email"), "phone")}),
        ("Enquiry", {"fields": (("kind", "interest"), "message")}),
        ("Record details", {"fields": (("public_reference", "internal_reference"), ("submitted_at", "updated_at"))}),
    )

    @admin.display(description="Organisation / contact", ordering="organization")
    def contact(self, obj):
        return record_cell(obj.organization, f"{obj.name} · {obj.email}")

    @admin.display(description="Internal ID", ordering="reference")
    def internal_reference(self, obj):
        return format_html('<span class="console-record-detail">{}</span>', obj.reference_id)

    @admin.display(description="Status", ordering="status")
    def pipeline_status(self, obj):
        tone = {
            Lead.Status.NEW: "blue",
            Lead.Status.CONVERTED: "green",
            Lead.Status.CLOSED: "neutral",
        }.get(obj.status, "amber")
        return status_badge(obj.get_status_display(), tone)

    def get_search_results(self, request, queryset, search_term):
        search_term = search_term.strip()
        results, may_have_duplicates = super().get_search_results(request, queryset, search_term)
        if search_term.upper().startswith("FS-"):
            internal_term = search_term[3:].replace("-", "")
            if internal_term and all(character in hexdigits for character in internal_term):
                internal_matches = queryset.alias(
                    compact_reference=Replace(Cast("reference", CharField()), Value("-"), Value("")),
                ).filter(compact_reference__icontains=internal_term)
                results |= internal_matches
        return results, may_have_duplicates

    def has_add_permission(self, request):
        return False

    def has_delete_permission(self, request, obj=None):
        return False

    def has_export_permission(self, request):
        return self.has_view_or_change_permission(request) and request.user.has_perm("leads.export_lead")

    @admin.action(permissions=("export",), description="Export selected leads as CSV")
    def export_csv(self, request, queryset):
        response = HttpResponse(content_type="text/csv; charset=utf-8")
        response["Content-Disposition"] = 'attachment; filename="futurestack-leads.csv"'
        response["Cache-Control"] = "no-store"
        writer = csv.writer(response)
        writer.writerow(("Reference", "Submitted (UTC)", "Request", "Organization", "Name", "Email", "Phone", "Interest", "Status", "Assigned to", "Follow-up (UTC)"))
        for lead in queryset.select_related("assigned_to").iterator(chunk_size=500):
            writer.writerow(map(csv_value, (
                lead.reference_id, lead.submitted_at, lead.get_kind_display(), lead.organization, lead.name,
                lead.email, lead.phone, lead.get_interest_display(), lead.get_status_display(),
                lead.assigned_to, lead.follow_up,
            )))
        return response

    def save_model(self, request, obj, form, change):
        # Django wraps the admin POST in a transaction. Lock before reading the old values.
        prior = Lead.objects.select_for_update().get(pk=obj.pk)
        for field in ("status", "assigned_to", "follow_up"):
            if field not in form.changed_data:
                setattr(obj, f"{field}_id" if field == "assigned_to" else field,
                        getattr(prior, f"{field}_id" if field == "assigned_to" else field))
        super().save_model(request, obj, form, change)
        for field in ("status", "assigned_to_id", "follow_up"):
            old, new = getattr(prior, field), getattr(obj, field)
            if old != new:
                LeadActivity.objects.create(
                    lead=obj, actor=request.user, event=f"{field}_changed",
                    detail={"from": str(old) if old is not None else None, "to": str(new) if new is not None else None},
                )

    def save_formset(self, request, form, formset, change):
        if formset.model is not LeadNote:
            return super().save_formset(request, form, formset, change)
        for note in formset.save(commit=False):
            note.author = request.user
            note.save()
            LeadActivity.objects.create(lead=note.lead, actor=request.user, event="note_added")


@admin.register(NotificationJob)
class NotificationJobAdmin(ConsoleModelAdmin):
    list_title = "Notification delivery"
    list_description = "Review Telegram delivery and retry failed notifications when needed."
    list_display = ("__str__", "delivery_status", "attempts", "next_attempt_at", "delivered_at", "last_failure")
    list_filter = ("status",)
    list_select_related = ("lead", "application")
    readonly_fields = tuple(field.name for field in NotificationJob._meta.fields)
    actions = ("retry_selected",)

    @admin.display(description="Status", ordering="status")
    def delivery_status(self, obj):
        tone = {
            NotificationJob.Status.PENDING: "blue",
            NotificationJob.Status.RETRY: "amber",
            NotificationJob.Status.DELIVERED: "green",
            NotificationJob.Status.FAILED: "red",
        }
        return status_badge(obj.get_status_display(), tone.get(obj.status, "neutral"))

    def get_queryset(self, request):
        jobs = super().get_queryset(request)
        if request.user.has_perm("recruitment.view_candidateapplication"):
            return jobs
        return jobs.filter(lead__isnull=False)

    def has_add_permission(self, request):
        return False

    def has_change_permission(self, request, obj=None):
        return False

    def has_delete_permission(self, request, obj=None):
        return False

    def has_retry_permission(self, request):
        return self.has_view_permission(request) and request.user.has_perm("leads.retry_notificationjob")

    @admin.action(permissions=("retry",), description="Retry selected failed Telegram jobs")
    def retry_selected(self, request, queryset):
        count = retry_failed(queryset, request.user)
        self.message_user(request, f"Queued {count} failed notification(s).", messages.SUCCESS)
