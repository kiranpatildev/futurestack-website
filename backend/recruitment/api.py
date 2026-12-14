import hashlib
import io
import json
import re
import uuid
from datetime import timedelta

from django.conf import settings
from django.db import transaction
from django.utils import timezone
from django.utils.crypto import salted_hmac
from rest_framework import serializers
from rest_framework.exceptions import NotFound, ValidationError
from rest_framework.parsers import MultiPartParser
from rest_framework.response import Response
from rest_framework.views import APIView

from leads.api import IdempotencyConflict, TooLarge, VerificationFailed, client_ip, count_request, validate_turnstile
from leads.models import NotificationJob

from .models import CandidateApplication, CandidateResume, Job, RecruitmentSettings, SubmissionKey

PRIVACY_VERSION = "2026-12-14"


def resume_limit():
    return settings.RECRUITMENT_RESUME_LIMIT_MIB * 1024 * 1024


class ApplicationParser(MultiPartParser):
    def parse(self, stream, media_type=None, parser_context=None):
        limit = resume_limit() + 32 * 1024
        data = stream.read(limit + 1)
        if len(data) > limit:
            raise TooLarge()
        return super().parse(io.BytesIO(data), media_type, parser_context)


class JobSummary(serializers.ModelSerializer):
    area_label = serializers.CharField(source="get_area_display")
    kind_label = serializers.CharField(source="get_kind_display")
    arrangement_label = serializers.CharField(source="get_arrangement_display")
    url = serializers.CharField(source="get_absolute_url")

    class Meta:
        model = Job
        fields = ("slug", "title", "summary", "area", "area_label", "kind", "kind_label", "location",
                  "arrangement_label", "deadline", "url")


class JobDetail(JobSummary):
    class Meta(JobSummary.Meta):
        fields = (*JobSummary.Meta.fields, "overview", "responsibilities", "requirements", "preferred",
                  "experience", "compensation")


def policy():
    return {"version": PRIVACY_VERSION, "retention_days": settings.RECRUITMENT_RETENTION_DAYS,
            "resume_limit_mib": settings.RECRUITMENT_RESUME_LIMIT_MIB}


def application_options():
    return {"areas": Job.Area.choices, "employment_types": Job.Kind.choices,
            "experience_levels": CandidateApplication.Experience.choices}


class Openings(APIView):
    def get(self, request):
        return Response({"data": {
            "jobs": JobSummary(Job.objects.active().only(
                "slug", "title", "summary", "area", "kind", "location", "arrangement", "deadline",
            ), many=True).data,
            "general_applications": RecruitmentSettings.accepts_general(),
            "privacy": policy(),
            "options": application_options(),
        }}, headers={"Cache-Control": "no-cache"})


class Position(APIView):
    def get(self, request, slug):
        job = Job.objects.active().filter(slug=slug).first()
        if job is None:
            raise NotFound("This position is no longer accepting applications.")
        return Response({"data": {"job": JobDetail(job).data, "privacy": policy(), "options": application_options()}},
                        headers={"Cache-Control": "no-cache"})


class CandidateLink(serializers.URLField):
    def to_internal_value(self, data):
        value = super().to_internal_value(data)
        if not value.lower().startswith(("https://", "http://")):
            raise serializers.ValidationError("Enter an HTTPS or HTTP link.")
        return value


class ApplicationInput(serializers.Serializer):
    job = serializers.SlugField(max_length=140, required=False, allow_blank=True, default="")
    name = serializers.CharField(max_length=120)
    email = serializers.EmailField(max_length=254)
    phone = serializers.RegexField(
        r"^\+?[0-9(). -]+(?:[xX][0-9]{1,6})?$", max_length=40, required=False, allow_blank=True,
        error_messages={"invalid": "Enter a phone number using digits, spaces and common phone punctuation."},
    )
    location = serializers.CharField(max_length=120, required=False, allow_blank=True, default="")
    education = serializers.CharField(max_length=1000, required=False, allow_blank=True)
    skills = serializers.CharField(max_length=2400, required=False, allow_blank=True, default="")
    additional_information = serializers.CharField(max_length=1600, required=False, allow_blank=True)
    area_of_interest = serializers.ChoiceField(Job.Area.choices, required=False, allow_blank=True)
    employment_preference = serializers.ChoiceField(Job.Kind.choices, required=False, allow_blank=True)
    experience_level = serializers.ChoiceField(CandidateApplication.Experience.choices, required=False, allow_blank=True)
    github = CandidateLink(max_length=500, required=False, allow_blank=True, default="")
    linkedin = CandidateLink(max_length=500, required=False, allow_blank=True, default="")
    portfolio = CandidateLink(max_length=500, required=False, allow_blank=True, default="")
    privacy_version = serializers.CharField(max_length=24)
    privacy_acknowledged = serializers.BooleanField()
    resume = serializers.FileField(max_length=255)
    website = serializers.CharField(max_length=100, required=False, allow_blank=True, default="")
    turnstile_token = serializers.CharField(max_length=2048)

    def validate_privacy_acknowledged(self, value):
        if not value:
            raise serializers.ValidationError("Please acknowledge the recruitment privacy notice.")
        return value

    def validate_website(self, value):
        if value:
            raise VerificationFailed()
        return value

    def validate_email(self, value):
        return value.lower()

    def validate_phone(self, value):
        number = value.lower().split("x", 1)[0]
        if value and not 7 <= sum(character.isdigit() for character in number) <= 15:
            raise serializers.ValidationError("Enter a phone number with 7 to 15 digits, excluding any extension.")
        return value

    def validate_resume(self, uploaded):
        limit = resume_limit()
        if uploaded.size > limit:
            raise serializers.ValidationError(f"Choose a PDF of {settings.RECRUITMENT_RESUME_LIMIT_MIB} MB or less.")
        content = uploaded.read(limit + 1)
        end = re.search(rb"startxref\s+(\d{1,12})\s+%%EOF\s*\Z", content[-1024:])
        if (not uploaded.name.lower().endswith(".pdf") or len(content) > limit or not end
                or not re.match(rb"%PDF-(?:1\.[0-7]|2\.0)(?:\r\n|\r|\n)", content)):
            raise serializers.ValidationError("Choose a valid PDF file.")
        offset = int(end[1])
        xref = content[offset:offset + 1024]
        if not (re.match(rb"xref\s+\d+\s+\d+\s", xref)
                or re.match(rb"\d+\s+\d+\s+obj\s*<<(?:(?!stream).)*?/Type\s*/XRef\b", xref, re.DOTALL)):
            raise serializers.ValidationError("The PDF appears damaged. Save a fresh copy and try again.")
        return content


@transaction.atomic
def save_application(key, fingerprint, slug, pdf, fields):
    job = None
    if slug:
        job = Job.objects.active().select_for_update().filter(slug=slug).first()
        if job is None:
            raise ValidationError({"job": ["This position is no longer accepting applications."]})
    elif not RecruitmentSettings.accepts_general(lock=True):
        raise ValidationError({"job": ["General applications are currently closed."]})

    application, created = CandidateApplication.objects.get_or_create(fingerprint=fingerprint, defaults={
        **fields, "job": job,
        "expires_at": timezone.now() + timedelta(days=settings.RECRUITMENT_RETENTION_DAYS),
    })
    submission, _ = SubmissionKey.objects.get_or_create(key=key, defaults={"application": application})
    if submission.application_id != application.pk:
        raise IdempotencyConflict()
    if created:
        CandidateResume.objects.create(application=application, pdf=pdf)
        NotificationJob.objects.create(application=application)
    return application, created


def confirmation(application, created=False):
    return Response({"ok": True, "data": {"reference": application.reference_id}},
                    status=201 if created else 200, headers={"Cache-Control": "no-store"})


class Apply(APIView):
    parser_classes = [ApplicationParser]

    def post(self, request):
        address = client_ip(request)
        count_request(address, scope="recruitment", limit=5)
        try:
            raw_key = request.headers.get("Idempotency-Key", "")
            key = uuid.UUID(raw_key)
            if len(raw_key) != 36 or key.version != 4:
                raise ValueError()
        except ValueError:
            raise ValidationError({"idempotency_key": ["Provide a UUIDv4 Idempotency-Key header."]}) from None

        form = ApplicationInput(data=request.data)
        form.is_valid(raise_exception=True)
        data = dict(form.validated_data)
        pdf = data.pop("resume")
        slug = data.pop("job")
        token = data.pop("turnstile_token")
        data.pop("website")
        data.pop("privacy_acknowledged")
        for name in ("area_of_interest", "employment_preference"):
            if slug or not data.get(name):
                data.pop(name, None)
        for name in ("experience_level", "phone", "education", "additional_information"):
            if not data.get(name):
                data.pop(name, None)
        canonical = json.dumps([slug, hashlib.sha256(pdf).hexdigest(), data], sort_keys=True)
        fingerprint = salted_hmac("recruitment-submission", canonical, algorithm="sha256").hexdigest()
        previous = SubmissionKey.objects.select_related("application").filter(key=key).first()
        if previous:
            if previous.application.fingerprint != fingerprint:
                raise IdempotencyConflict()
            return confirmation(previous.application)
        if data["privacy_version"] != PRIVACY_VERSION:
            raise ValidationError({"privacy_acknowledged": ["Reload the page to review the current notice."]})
        validate_turnstile(token, address, "careers_apply")
        application, created = save_application(key, fingerprint, slug, pdf, data)
        return confirmation(application, created)
