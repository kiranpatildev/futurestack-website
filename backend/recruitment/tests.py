import json
import uuid
from concurrent.futures import ThreadPoolExecutor
from datetime import timedelta
from threading import Barrier
from unittest.mock import patch
from xml.etree import ElementTree

import httpx
from django.contrib.auth import get_user_model
from django.contrib.auth.models import Permission
from django.core.files.uploadedfile import SimpleUploadedFile
from django.core.management import call_command
from django.db import close_old_connections, connection, connections
from django.test import TestCase, TransactionTestCase, override_settings
from django.urls import reverse
from django.utils import timezone
from rest_framework.test import APITestCase

from leads.api import VerificationFailed
from leads.models import NotificationJob
from leads.notifications import process_next

from .api import PRIVACY_VERSION, resume_limit, save_application
from .models import CandidateApplication, CandidateNote, CandidateResume, Job, RecruitmentSettings, SubmissionKey


@override_settings(PUBLIC_SITE_ORIGIN="https://futurestack.example")
class CareersSitemapTests(TestCase):
    def sitemap_locations(self):
        response = self.client.get(reverse("career-sitemap"))
        self.assertEqual(response.status_code, 200)
        self.assertEqual(response["Content-Type"], "application/xml")
        root = ElementTree.fromstring(response.content)
        self.assertEqual(root.tag, "{http://www.sitemaps.org/schemas/sitemap/0.9}urlset")
        return [node.text for node in root.findall("{*}url/{*}loc")]

    def test_empty_database_includes_public_careers_page(self):
        self.assertFalse(Job.objects.exists())
        self.assertEqual(self.sitemap_locations(), ["https://futurestack.example/careers/"])

    def test_only_active_jobs_appear_alongside_careers_page(self):
        for slug, status, deadline in [
            ("active", Job.State.OPEN, None),
            ("future-deadline", Job.State.OPEN, timezone.now() + timedelta(days=1)),
            ("expired", Job.State.OPEN, timezone.now() - timedelta(days=1)),
            ("draft", Job.State.DRAFT, None),
            ("closed", Job.State.CLOSED, None),
        ]:
            Job.objects.create(title=slug, slug=slug, status=status, deadline=deadline)
        self.assertCountEqual(self.sitemap_locations(), [
            "https://futurestack.example/careers/",
            "https://futurestack.example/careers/roles/active/",
            "https://futurestack.example/careers/roles/future-deadline/",
        ])
        Job.objects.filter(status=Job.State.OPEN).update(status=Job.State.CLOSED)
        self.assertEqual(self.sitemap_locations(), ["https://futurestack.example/careers/"])

def sample_pdf():
    pdf = b"%PDF-1.7\n"
    offsets = [0]
    for number, entry in enumerate((
        b"<< /Type /Catalog /Pages 2 0 R >>",
        b"<< /Type /Pages /Kids [3 0 R] /Count 1 >>",
        b"<< /Type /Page /Parent 2 0 R /MediaBox [0 0 200 200] >>",
    ), start=1):
        offsets.append(len(pdf))
        pdf += f"{number} 0 obj\n".encode() + entry + b"\nendobj\n"
    xref = len(pdf)
    pdf += b"xref\n0 4\n0000000000 65535 f \n"
    pdf += b"".join(f"{offset:010d} 00000 n \n".encode() for offset in offsets[1:])
    return pdf + f"trailer\n<< /Size 4 /Root 1 0 R >>\nstartxref\n{xref}\n%%EOF\n".encode()


PDF = sample_pdf()


def fixture_job(slug, status):
    return Job.objects.create(
        slug=slug, title="Fixture role", status=status, area=Job.Area.ENGINEERING, kind=Job.Kind.INTERNSHIP,
        summary="Test-only opportunity", location="Test location", requirements="Work sample", responsibilities="Build tools",
    )


@override_settings(RECRUITMENT_GENERAL_APPLICATIONS=True, RECRUITMENT_RETENTION_DAYS=90)
class CareersTests(APITestCase):
    def setUp(self):
        self.path = reverse("recruitment-apply")
        self.job = fixture_job("open-role", Job.State.OPEN)
        verifier = patch("recruitment.api.validate_turnstile")
        self.verify = verifier.start()
        self.addCleanup(verifier.stop)

    def submit(self, key=None, **extra):
        return self.client.post(self.path, {
            "name": "Example Candidate", "email": "test@example.org", "location": "Example City",
            "skills": "Python and software design", "job": self.job.slug, "privacy_acknowledged": "true",
            "privacy_version": PRIVACY_VERSION, "turnstile_token": "test-token",
            "resume": SimpleUploadedFile("resume.pdf", PDF, content_type="application/pdf"), **extra,
        }, format="multipart", HTTP_IDEMPOTENCY_KEY=str(key or uuid.uuid4()))

    def test_only_open_positions_are_public(self):
        fixture_job("draft-role", Job.State.DRAFT)
        fixture_job("closed-role", Job.State.CLOSED)
        data = self.client.get(reverse("recruitment-openings")).json()["data"]
        self.assertEqual([job["slug"] for job in data["jobs"]], [self.job.slug])
        self.assertEqual(data["privacy"]["retention_days"], 90)
        detail = reverse("recruitment-position", args=[self.job.slug])
        self.assertEqual(self.client.get(detail).json()["data"]["job"]["requirements"], "Work sample")
        self.job.status = Job.State.CLOSED
        self.job.save()
        self.assertEqual(self.client.get(detail).status_code, 404)
        self.assertEqual(self.submit().status_code, 400)

    def test_upload_and_idempotency(self):
        key = uuid.uuid4()
        first = self.submit(key)
        self.assertEqual(first.status_code, 201, first.json())
        self.verify.assert_called_with("test-token", "127.0.0.1", "careers_apply")
        replay = self.submit(key, phone="", education="", additional_information="")
        self.assertEqual(replay.status_code, 200)
        self.verify.assert_called_once()
        self.assertEqual(first.json(), replay.json())
        self.assertEqual(self.submit(key, skills="Different experience").status_code, 409)
        self.assertEqual(self.submit().json(), first.json())
        self.assertEqual(CandidateApplication.objects.count(), 1)
        self.assertEqual(bytes(CandidateResume.objects.get().pdf), PDF)
        self.assertIsNone(NotificationJob.objects.get().lead_id)

    def test_rejects_spam_invalid_file_and_missing_acknowledgement(self):
        self.assertEqual(self.submit(website="spam").status_code, 400)
        self.assertEqual(self.submit(privacy_acknowledged="false").status_code, 400)
        self.assertEqual(self.submit(resume=SimpleUploadedFile("resume.pdf", b"fake")).status_code, 400)
        self.assertEqual(self.submit(resume=SimpleUploadedFile("resume.pdf", b"x" * (resume_limit() + 1))).status_code, 400)
        self.verify.side_effect = VerificationFailed()
        self.assertEqual(self.submit().status_code, 400)
        self.assertEqual(self.submit().status_code, 429)
        self.assertFalse(CandidateApplication.objects.exists())

    def test_general_applications_can_be_toggled(self):
        with override_settings(RECRUITMENT_GENERAL_APPLICATIONS=False):
            self.assertFalse(self.client.get(reverse("recruitment-openings")).json()["data"]["general_applications"])
            self.assertEqual(self.submit(job="").status_code, 400)
        self.assertEqual(self.submit(job="").status_code, 201)
        self.assertIsNone(CandidateApplication.objects.get().job_id)

    def test_department_application_accepts_background_without_active_jobs(self):
        self.job.status = Job.State.CLOSED
        self.job.save()
        self.assertEqual(self.client.get(reverse("recruitment-openings")).json()["data"]["jobs"], [])
        result = self.submit(job="", area_of_interest="cloud", employment_preference="contract",
                             phone="+91 98765 43210", education="Computer science degree",
                             additional_information="Interested in platform reliability.")
        self.assertEqual(result.status_code, 201, result.json())
        candidate = CandidateApplication.objects.get()
        self.assertIsNone(candidate.job_id)
        self.assertEqual(candidate.area_of_interest, Job.Area.CLOUD)
        self.assertEqual(candidate.employment_preference, Job.Kind.TEMPORARY)
        self.assertEqual(candidate.phone, "+91 98765 43210")
        self.assertEqual(candidate.education, "Computer science degree")
        self.assertEqual(candidate.additional_information, "Interested in platform reliability.")
        self.assertEqual(NotificationJob.objects.get().application_id, candidate.pk)

    def test_invalid_phone_and_department_do_not_queue_application(self):
        result = self.submit(job="", phone="12", area_of_interest="unknown")
        self.assertEqual(result.status_code, 400)
        errors = result.json()["error"]["fields"]
        self.assertIn("phone", errors)
        self.assertIn("area_of_interest", errors)
        self.assertFalse(CandidateApplication.objects.exists())
        self.assertFalse(NotificationJob.objects.exists())

    def test_admin_filters_apply_to_named_roles_and_general_candidates(self):
        self.assertEqual(self.submit().status_code, 201)
        self.assertEqual(self.submit(job="", area_of_interest="engineering", employment_preference="internship").status_code, 201)
        self.assertEqual(self.submit(job="", area_of_interest="operations", employment_preference="contract").status_code, 201)
        general = CandidateApplication.objects.get(area_of_interest="engineering")
        general.status = CandidateApplication.Status.SHORTLISTED
        general.save()
        operator = get_user_model().objects.create_superuser("filter-operator", "filter@example.org")
        self.client.force_login(operator)
        url = reverse("admin:recruitment_candidateapplication_changelist")
        query = {"department": "engineering", "employment": "internship"}
        result = self.client.get(url, query)
        self.assertEqual(result.status_code, 200)
        self.assertEqual(set(result.context["cl"].queryset.values_list("job_id", flat=True)), {None, self.job.pk})
        shortlisted = self.client.get(url, {**query, "status__exact": "shortlisted"})
        self.assertEqual(list(shortlisted.context["cl"].queryset.values_list("pk", flat=True)), [general.pk])

    def test_admin_intake_settings_override_environment(self):
        operator = get_user_model().objects.create_superuser("operator", "operator@example.org")
        self.client.force_login(operator)
        add = reverse("admin:recruitment_recruitmentsettings_add")
        self.assertEqual(self.client.post(add, {"_save": "Save"}).status_code, 302)
        self.assertFalse(RecruitmentSettings.accepts_general())
        self.assertEqual(self.submit(job="").status_code, 400)
        change = reverse("admin:recruitment_recruitmentsettings_change", args=[1])
        self.assertEqual(self.client.post(change, {"general_applications": "on", "_save": "Save"}).status_code, 302)
        self.assertTrue(self.client.get(reverse("recruitment-openings")).json()["data"]["general_applications"])
        result = self.submit(job="", area_of_interest="ai-data", employment_preference="internship", location="", skills="")
        self.assertEqual(result.status_code, 201, result.json())
        self.assertEqual(CandidateApplication.objects.get().area_of_interest, "ai-data")

    @override_settings(PUBLIC_SITE_ORIGIN="https://futurestack.example", RECRUITMENT_FRONTEND_ORIGIN="")
    def test_indexable_job_document_and_sitemap_only_include_active_jobs(self):
        self.job.overview = "Work with <script>alert(1)</script> as plain text."
        self.job.compensation = "Approved range"
        self.job.arrangement = Job.Arrangement.HYBRID
        self.job.save()
        page = self.job.get_absolute_url()
        response = self.client.get(page)
        self.assertContains(response, '<title>Fixture role | FutureStack Careers</title>')
        self.assertContains(response, 'href="https://futurestack.example' + page + '"')
        self.assertContains(response, "Approved range")
        self.assertContains(response, "&lt;script&gt;alert(1)&lt;/script&gt;")
        self.assertContains(response, "Apply now")
        sitemap = reverse("career-sitemap")
        self.assertContains(self.client.get(sitemap), page)
        self.job.deadline = timezone.now() - timedelta(minutes=1)
        self.job.save()
        self.assertNotContains(self.client.get(sitemap), page)
        self.assertNotContains(self.client.get(reverse("recruitment-openings")), self.job.slug)
        self.assertContains(self.client.get(page), "Position unavailable", status_code=404)
        self.assertEqual(self.submit().status_code, 400)

    def test_job_and_candidate_updates_through_admin(self):
        operator = get_user_model().objects.create_superuser("operator", "operator@example.org")
        self.client.force_login(operator)
        url = reverse("admin:recruitment_job_change", args=[self.job.pk])
        payload = {
            "title": self.job.title, "area": self.job.area, "kind": self.job.kind, "location": self.job.location,
            "summary": self.job.summary, "responsibilities": self.job.responsibilities, "requirements": self.job.requirements,
        }
        self.assertEqual(self.client.post(url, {**payload, "status": Job.State.OPEN}).status_code, 302)
        self.job.refresh_from_db()
        self.assertIsNotNone(self.job.published_at)
        self.assertEqual(self.submit().status_code, 201)
        candidate = CandidateApplication.objects.get()
        candidate_url = reverse("admin:recruitment_candidateapplication_change", args=[candidate.pk])
        self.assertEqual(self.client.post(candidate_url, {
            "status": "shortlisted", "notes-TOTAL_FORMS": 1, "notes-INITIAL_FORMS": 0, "notes-0-body": "Fixture note",
        }).status_code, 302)
        candidate.refresh_from_db()
        self.assertEqual(candidate.status, CandidateApplication.Status.SHORTLISTED)
        self.assertEqual(candidate.notes.get().author, operator)
        history = reverse("admin:recruitment_candidateapplication_history", args=[candidate.pk])
        self.assertContains(self.client.get(history), "Changed Status")
        self.assertEqual(self.client.post(url, {**payload, "status": Job.State.CLOSED}).status_code, 302)
        self.job.refresh_from_db()
        self.assertIsNotNone(self.job.closed_at)
        self.assertEqual(self.client.get(self.job.get_absolute_url()).status_code, 404)

    @override_settings(RECRUITMENT_RESUME_LIMIT_MIB=1)
    def test_configured_pdf_limit_and_invalid_cross_reference(self):
        self.assertEqual(self.client.get(reverse("recruitment-openings")).json()["data"]["privacy"]["resume_limit_mib"], 1)
        damaged = b"%PDF-1.7\nstartxref\n2\n%%EOF\n"
        result = self.submit(resume=SimpleUploadedFile("fake.pdf", damaged, content_type="application/pdf"))
        self.assertEqual(result.status_code, 400)
        result = self.submit(resume=SimpleUploadedFile("oversized.pdf", b"x" * (resume_limit() + 32768)))
        self.assertEqual(result.status_code, 413)

    def test_lead_staff_cannot_see_recruitment_notification_records(self):
        self.assertEqual(self.submit().status_code, 201)
        reference = CandidateApplication.objects.get().reference_id
        staff = get_user_model().objects.create_user("queue-operator", is_staff=True)
        staff.user_permissions.add(Permission.objects.get(codename="view_notificationjob"))
        self.client.force_login(staff)
        url = reverse("admin:leads_notificationjob_changelist")
        self.assertNotContains(self.client.get(url), reference)
        staff.user_permissions.add(Permission.objects.get(codename="view_candidateapplication"))
        self.assertContains(self.client.get(url), reference)

    def test_authorized_pdf_download_and_retention_cleanup(self):
        self.assertEqual(self.submit().status_code, 201)
        application = CandidateApplication.objects.get()
        url = reverse("admin:recruitment_resume", args=[application.pk])
        self.assertEqual(self.client.get(url).status_code, 302)
        staff = get_user_model().objects.create_user("recruiter", is_staff=True)
        staff.user_permissions.add(Permission.objects.get(codename="view_candidateapplication"))
        self.client.force_login(staff)
        self.assertEqual(self.client.get(url).status_code, 403)
        staff.user_permissions.add(Permission.objects.get(codename="download_resume"))
        download = self.client.get(url)
        self.assertEqual(download.status_code, 200)
        self.assertTrue(download["Content-Disposition"].startswith("attachment;"))
        self.assertIn("no-store", download["Cache-Control"])
        self.assertEqual(download.content, PDF)
        CandidateNote.objects.create(application=application, author=staff, body="Test note")
        CandidateApplication.objects.update(expires_at=timezone.now() - timedelta(seconds=1))
        self.assertEqual(self.client.get(url).status_code, 404)
        call_command("purge_expired_applications")
        for model in (CandidateApplication, CandidateResume, CandidateNote, NotificationJob):
            self.assertFalse(model.objects.exists())

    @override_settings(TELEGRAM_BOT_TOKEN="fixture", TELEGRAM_CHAT_ID="leads", TELEGRAM_RECRUITMENT_CHAT_ID="")
    def test_notification_stays_private_and_uses_recruitment_chat(self):
        self.assertEqual(self.submit(phone="+91 98765 43210", education="Candidate school",
                                     additional_information="Private candidate note").status_code, 201)
        payloads = []

        def telegram(request):
            payloads.append(json.loads(request.content))
            return httpx.Response(200, json={"ok": True, "result": {"message_id": 1}})

        with httpx.Client(transport=httpx.MockTransport(telegram)) as client:
            self.assertFalse(process_next(client))
            with override_settings(TELEGRAM_RECRUITMENT_CHAT_ID="recruiting"):
                self.assertTrue(process_next(client))
        self.assertEqual(payloads[0]["chat_id"], "recruiting")
        message = payloads[0]["text"]
        self.assertIn(CandidateApplication.objects.get().reference_id, message)
        self.assertIn("Position: Fixture role", message)
        self.assertIn("Submitted:", message)
        for private in ("Example Candidate", "test@example.org", "Python", "resume", "Example City",
                        "98765", "Candidate school", "Private candidate note"):
            self.assertNotIn(private, message)


@override_settings(RECRUITMENT_GENERAL_APPLICATIONS=True)
class RecruitmentConcurrencyTests(TransactionTestCase):
    def test_duplicate_applications_write_one_resume_and_alert(self):
        if connection.vendor != "postgresql":
            self.skipTest("Concurrent application writes require PostgreSQL.")
        barrier = Barrier(2, timeout=5)
        fields = {
            "name": "Concurrent fixture", "email": "test@example.org", "location": "Example City",
            "skills": "Engineering", "privacy_version": PRIVACY_VERSION,
        }

        def submit():
            close_old_connections()
            try:
                barrier.wait()
                application, created = save_application(uuid.uuid4(), "fixture-fingerprint", "", PDF, fields)
                return application.reference, created
            finally:
                connections.close_all()

        with ThreadPoolExecutor(max_workers=2) as executor:
            futures = [executor.submit(submit) for _ in range(2)]
            first, second = (future.result(timeout=10) for future in futures)
        self.assertEqual(first[0], second[0])
        self.assertNotEqual(first[1], second[1])
        for model in (CandidateApplication, CandidateResume, NotificationJob):
            self.assertEqual(model.objects.count(), 1)
        self.assertEqual(SubmissionKey.objects.count(), 2)
