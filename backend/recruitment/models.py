import uuid

from django.conf import settings
from django.db import models
from django.urls import reverse
from django.utils import timezone


class PublicJobs(models.QuerySet):
    def active(self):
        return self.filter(status="open").filter(
            models.Q(deadline__isnull=True) | models.Q(deadline__gt=timezone.now()),
        )


class Job(models.Model):
    class State(models.TextChoices):
        DRAFT = "draft", "Draft"
        OPEN = "open", "Open"
        CLOSED = "closed", "Closed"

    class Area(models.TextChoices):
        ENGINEERING = "engineering", "Software Engineering"
        AI = "ai-data", "Artificial Intelligence & Data Science"
        CLOUD = "cloud", "Cloud & Infrastructure"
        DESIGN = "product-design", "Product & Design"
        OPERATIONS = "operations", "Business & Operations"

    class Kind(models.TextChoices):
        FULL_TIME = "full-time", "Full-time"
        PART_TIME = "part-time", "Part-time"
        TEMPORARY = "contract", "Contract"
        INTERNSHIP = "internship", "Internship"

    class Arrangement(models.TextChoices):
        ON_SITE = "on-site", "On-site"
        HYBRID = "hybrid", "Hybrid"
        REMOTE = "remote", "Remote"

    title = models.CharField(max_length=140)
    slug = models.SlugField(unique=True, max_length=140)
    area = models.CharField(max_length=24, choices=Area.choices)
    kind = models.CharField(max_length=18, choices=Kind.choices)
    location = models.CharField(max_length=150, help_text="City and country, or the eligible region for remote work.")
    arrangement = models.CharField(max_length=10, choices=Arrangement.choices, blank=True)
    summary = models.CharField(max_length=280)
    overview = models.TextField(max_length=6000, blank=True)
    responsibilities = models.TextField(max_length=6000, help_text="One responsibility per line.")
    requirements = models.TextField(max_length=6000, help_text="One requirement per line.")
    preferred = models.TextField(max_length=6000, blank=True, help_text="One preferred qualification per line.")
    experience = models.CharField(max_length=240, blank=True)
    compensation = models.CharField(max_length=240, blank=True, help_text="Use approved amounts and currency only.")
    deadline = models.DateTimeField(null=True, blank=True)
    status = models.CharField(max_length=10, choices=State.choices, default=State.DRAFT, db_index=True)
    published_at = models.DateTimeField(null=True, blank=True, editable=False)
    closed_at = models.DateTimeField(null=True, blank=True, editable=False)
    updated_at = models.DateTimeField(auto_now=True)
    objects = PublicJobs.as_manager()

    class Meta:
        ordering = ("area", "title", "pk")

    def __str__(self):
        return self.title

    def get_absolute_url(self):
        return reverse("career-role", args=[self.slug])


class CandidateApplication(models.Model):
    class Status(models.TextChoices):
        NEW = "new", "New"
        REVIEW = "review", "In review"
        SHORTLISTED = "shortlisted", "Shortlisted"
        INTERVIEW = "interview", "Interview"
        ASSESSMENT = "assessment", "Assessment"
        OFFER = "offer", "Offer"
        SELECTED = "selected", "Selected"
        REJECTED = "rejected", "Rejected"
        WITHDRAWN = "withdrawn", "Withdrawn"
        CLOSED = "closed", "Closed"

    class Experience(models.TextChoices):
        STUDENT = "student", "Student"
        EARLY = "early-career", "Early career"
        MID = "mid-career", "Mid-career"
        EXPERIENCED = "experienced", "Experienced"

    reference = models.UUIDField(default=uuid.uuid4, unique=True, editable=False)
    fingerprint = models.CharField(max_length=64, unique=True, editable=False)
    job = models.ForeignKey(Job, on_delete=models.PROTECT, null=True, related_name="applications")
    name = models.CharField(max_length=120)
    email = models.EmailField()
    phone = models.CharField(max_length=40, blank=True)
    location = models.CharField(max_length=120, blank=True)
    education = models.TextField(max_length=1000, blank=True)
    skills = models.TextField(max_length=2400, blank=True)
    additional_information = models.TextField(max_length=1600, blank=True)
    area_of_interest = models.CharField(max_length=24, choices=Job.Area.choices, blank=True)
    employment_preference = models.CharField(max_length=18, choices=Job.Kind.choices, blank=True)
    experience_level = models.CharField(max_length=16, choices=Experience.choices, blank=True)
    github = models.URLField(max_length=500, blank=True)
    linkedin = models.URLField(max_length=500, blank=True)
    portfolio = models.URLField(max_length=500, blank=True)
    privacy_version = models.CharField(max_length=24, editable=False)
    status = models.CharField(max_length=16, choices=Status.choices, default=Status.NEW)
    submitted_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    expires_at = models.DateTimeField(db_index=True)

    class Meta:
        ordering = ("-submitted_at",)
        permissions = [("download_resume", "Can download candidate resumes")]

    @property
    def reference_id(self):
        return f"FS-C-{self.reference.hex.upper()}"

    def __str__(self):
        return self.reference_id


class SubmissionKey(models.Model):
    key = models.UUIDField(primary_key=True, editable=False)
    application = models.ForeignKey(CandidateApplication, on_delete=models.CASCADE)


class CandidateResume(models.Model):
    application = models.OneToOneField(CandidateApplication, on_delete=models.CASCADE, related_name="resume")
    pdf = models.BinaryField()


class CandidateNote(models.Model):
    application = models.ForeignKey(CandidateApplication, on_delete=models.CASCADE, related_name="notes")
    author = models.ForeignKey(settings.AUTH_USER_MODEL, null=True, on_delete=models.SET_NULL)
    body = models.TextField(max_length=4000)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ("-created_at",)

    def __str__(self):
        return "Recruitment note"


class RecruitmentSettings(models.Model):
    id = models.PositiveSmallIntegerField(primary_key=True, default=1, editable=False)
    general_applications = models.BooleanField(default=False)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        verbose_name = "Recruitment settings"
        verbose_name_plural = "Recruitment settings"
        constraints = [models.CheckConstraint(condition=models.Q(id=1), name="single_recruitment_settings")]

    def __str__(self):
        return "Recruitment intake"

    @classmethod
    def accepts_general(cls, *, lock=False):
        records = cls.objects.select_for_update() if lock else cls.objects
        saved = records.filter(pk=1).values_list("general_applications", flat=True).first()
        return settings.RECRUITMENT_GENERAL_APPLICATIONS if saved is None else saved
