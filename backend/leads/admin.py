import csv

from django.contrib import admin, messages
from django.http import HttpResponse

from .models import Lead, LeadActivity, LeadNote, NotificationJob
from .notifications import retry_failed

admin.site.site_header = "FutureStack Admin"
admin.site.site_title = "FutureStack Admin"
admin.site.index_title = "Website operations"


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


@admin.register(Lead)
class LeadAdmin(admin.ModelAdmin):
    list_display = ("reference_id", "organization", "kind", "interest", "status", "assigned_to", "follow_up", "submitted_at")
    list_filter = ("kind", "status", "interest", "assigned_to", ("follow_up", admin.EmptyFieldListFilter))
    list_select_related = ("assigned_to",)
    search_fields = ("reference", "organization", "email", "name")
    date_hierarchy = "submitted_at"
    readonly_fields = ("reference_id", "kind", "name", "organization", "email", "phone", "interest", "message", "submitted_at", "updated_at")
    inlines = (LeadNoteInline, LeadActivityInline)
    actions = ("export_csv",)

    def get_search_results(self, request, queryset, search_term):
        if search_term.upper().startswith("FS-"):
            search_term = search_term[3:]
        return super().get_search_results(request, queryset, search_term)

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
class NotificationJobAdmin(admin.ModelAdmin):
    list_display = ("__str__", "status", "attempts", "next_attempt_at", "delivered_at", "last_failure")
    list_filter = ("status",)
    list_select_related = ("lead", "application")
    readonly_fields = tuple(field.name for field in NotificationJob._meta.fields)
    actions = ("retry_selected",)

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
