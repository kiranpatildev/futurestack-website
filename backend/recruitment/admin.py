from django import forms
from django.conf import settings
from django.contrib import admin
from django.core.exceptions import PermissionDenied
from django.db.models import Q
from django.http import Http404, HttpResponse
from django.urls import path, reverse
from django.utils import timezone
from django.utils.html import format_html

from futurestack.console.presentation import ConsoleModelAdmin, record_cell, status_badge

from .models import CandidateApplication, CandidateNote, CandidateResume, Job, RecruitmentSettings


class JobForm(forms.ModelForm):
    def clean(self):
        values = super().clean()
        deadline = values.get("deadline")
        if values.get("status") == Job.State.OPEN and deadline and deadline <= timezone.now():
            self.add_error("deadline", "Set a future deadline to publish this vacancy.")
        return values


class JobAvailabilityFilter(admin.SimpleListFilter):
    title = "availability"
    parameter_name = "availability"

    def lookups(self, request, model_admin):
        return (("active", "Accepting applications"),)

    def queryset(self, request, queryset):
        return queryset.active() if self.value() == "active" else queryset


@admin.register(Job)
class JobAdmin(ConsoleModelAdmin):
    form = JobForm
    list_title = "Job openings"
    list_description = "Draft roles, publish vacancies, and close completed searches."
    record_title_field = "title"
    list_display = ("title", "availability", "area", "kind", "arrangement", "deadline", "updated_at")
    list_filter = (JobAvailabilityFilter, "status", "area", "kind", "arrangement")
    search_fields = ("title", "location", "summary")
    search_help_text = "Search by role title, location, or description."
    prepopulated_fields = {"slug": ("title",)}

    fieldsets = (
        ("Role", {"fields": ("title", "slug", "area", "kind", "location", "arrangement", "experience", "compensation")}),
        ("Description", {"fields": ("summary", "overview", "responsibilities", "requirements", "preferred")}),
        ("Publishing", {"fields": ("status", "deadline", "published_at", "closed_at", "updated_at")}),
    )

    def get_prepopulated_fields(self, request, obj=None):
        return {} if obj else super().get_prepopulated_fields(request, obj)

    def get_readonly_fields(self, request, obj=None):
        return ("published_at", "closed_at", "updated_at", *(('slug',) if obj else ()))

    @admin.display(description="Availability", ordering="status")
    def availability(self, obj):
        if obj.status == Job.State.OPEN and obj.deadline and obj.deadline <= timezone.now():
            return status_badge("Deadline passed", "amber")
        return status_badge(obj.get_status_display(), "green" if obj.status == Job.State.OPEN else "neutral")

    def save_model(self, request, obj, form, change):
        now = timezone.now()
        if obj.status == Job.State.OPEN:
            obj.published_at = obj.published_at or now
            obj.closed_at = None
        elif obj.status == Job.State.CLOSED:
            obj.closed_at = obj.closed_at or now
        super().save_model(request, obj, form, change)


@admin.register(RecruitmentSettings)
class RecruitmentSettingsAdmin(ConsoleModelAdmin):
    list_title = "Recruitment settings"
    list_description = "Manage whether FutureStack currently accepts general applications."
    list_display = ("__str__", "general_applications", "updated_at")
    fields = ("general_applications", "updated_at")
    readonly_fields = ("updated_at",)

    def get_changeform_initial_data(self, request):
        return {"general_applications": settings.RECRUITMENT_GENERAL_APPLICATIONS}

    def has_add_permission(self, request):
        return super().has_add_permission(request) and not RecruitmentSettings.objects.exists()

    def has_delete_permission(self, request, obj=None):
        return False


class CandidateNoteInline(admin.StackedInline):
    model = CandidateNote
    extra = 1
    readonly_fields = ("author", "created_at")


class ApplicationChoiceFilter(admin.SimpleListFilter):
    def lookups(self, request, model_admin):
        return self.choices_for_filter

    def queryset(self, request, queryset):
        value = self.value()
        if value in dict(self.choices_for_filter):
            return queryset.filter(Q(**{self.job_field: value}) | Q(job__isnull=True, **{self.general_field: value}))
        return queryset


class DepartmentFilter(ApplicationChoiceFilter):
    title = "department"
    parameter_name = "department"
    choices_for_filter = Job.Area.choices
    job_field = "job__area"
    general_field = "area_of_interest"


class EmploymentFilter(ApplicationChoiceFilter):
    title = "employment preference"
    parameter_name = "employment"
    choices_for_filter = Job.Kind.choices
    job_field = "job__kind"
    general_field = "employment_preference"


class ApplicationTypeFilter(admin.SimpleListFilter):
    title = "application type"
    parameter_name = "application_type"

    def lookups(self, request, model_admin):
        return (("general", "General applications"), ("job", "Job applications"))

    def queryset(self, request, queryset):
        if self.value() in ("general", "job"):
            return queryset.filter(job__isnull=self.value() == "general")
        return queryset


@admin.register(CandidateApplication)
class CandidateApplicationAdmin(ConsoleModelAdmin):
    list_title = "Candidate applications"
    list_description = "Review candidates for open positions and future opportunities."
    record_title_field = "name"
    record_reference_field = "reference_id"
    list_display = ("candidate", "review_status", "application_for", "department", "employment", "submitted_at", "expires_at")
    list_filter = (ApplicationTypeFilter, "status", DepartmentFilter, EmploymentFilter, "job",
                   "experience_level", "submitted_at", "expires_at")
    search_fields = ("name", "email", "job__title", "reference")
    search_help_text = "Search by reference, candidate name, email, or job title."
    list_select_related = ("job",)
    readonly_fields = (
        "reference_id", "job", "name", "email", "phone", "location",
        "department", "employment", "experience_level", "education", "skills", "additional_information",
        "github", "linkedin", "portfolio",
        "private_resume", "privacy_version", "submitted_at", "updated_at", "expires_at",
    )
    fieldsets = (
        ("Review", {"fields": ("status", "job", ("department", "employment"), "private_resume")}),
        ("Contact", {"fields": ("name", ("email", "phone"), "location")}),
        ("Background", {"fields": ("experience_level", "education", "skills", "additional_information")}),
        ("Work links", {"fields": ("github", "linkedin", "portfolio")}),
        ("Application record", {"fields": (
            "reference_id", "privacy_version", ("submitted_at", "updated_at"), "expires_at",
        )}),
    )
    inlines = (CandidateNoteInline,)

    @admin.display(description="Candidate", ordering="name")
    def candidate(self, obj):
        return record_cell(obj.name, obj.email)

    @admin.display(description="Application for", ordering="job__title")
    def application_for(self, obj):
        return obj.job.title if obj.job_id else "General application"

    @admin.display(description="Status", ordering="status")
    def review_status(self, obj):
        tone = {
            CandidateApplication.Status.NEW: "blue",
            CandidateApplication.Status.SELECTED: "green",
            CandidateApplication.Status.REJECTED: "red",
            CandidateApplication.Status.WITHDRAWN: "neutral",
            CandidateApplication.Status.CLOSED: "neutral",
        }.get(obj.status, "amber")
        return status_badge(obj.get_status_display(), tone)

    @admin.display(description="Department")
    def department(self, obj):
        return obj.job.get_area_display() if obj.job_id else obj.get_area_of_interest_display()

    @admin.display(description="Employment preference")
    def employment(self, obj):
        return obj.job.get_kind_display() if obj.job_id else obj.get_employment_preference_display()

    def get_search_results(self, request, queryset, search_term):
        return super().get_search_results(request, queryset, search_term.removeprefix("FS-C-"))

    def has_add_permission(self, request):
        return False

    def save_formset(self, request, form, formset, change):
        for note in formset.save(commit=False):
            if note.pk is None:
                note.author = request.user
            note.save()
        for note in formset.deleted_objects:
            note.delete()
        formset.save_m2m()

    def get_urls(self):
        return [path("<int:object_id>/resume/", self.admin_site.admin_view(self.download_resume),
                     name="recruitment_resume")] + super().get_urls()

    def get_fieldsets(self, request, obj=None):
        fieldsets = super().get_fieldsets(request, obj)
        if request.user.has_perm("recruitment.download_resume"):
            return fieldsets
        return tuple((title, {
            **options, "fields": tuple(field for field in options["fields"] if field != "private_resume"),
        }) for title, options in fieldsets)

    @admin.display(description="Private résumé")
    def private_resume(self, obj):
        if obj.expires_at <= timezone.now():
            return "Expired"
        if not CandidateResume.objects.filter(application=obj).exists():
            return "No PDF on file"
        url = reverse("admin:recruitment_resume", args=[obj.pk])
        return format_html('<a class="console-file-link" href="{}">Download résumé (PDF) <span aria-hidden="true">↓</span></a>', url)

    def download_resume(self, request, object_id):
        if not (self.has_view_permission(request) and request.user.has_perm("recruitment.download_resume")):
            raise PermissionDenied
        application = self.get_object(request, str(object_id))
        if application is None or application.expires_at <= timezone.now():
            raise Http404
        pdf = CandidateResume.objects.filter(application_id=application.pk).values_list("pdf", flat=True).first()
        if pdf is None:
            raise Http404
        return HttpResponse(bytes(pdf), content_type="application/pdf", headers={
            "Content-Disposition": f'attachment; filename="{application.reference_id}.pdf"',
            "Cache-Control": "private, no-store",
            "X-Content-Type-Options": "nosniff",
        })
