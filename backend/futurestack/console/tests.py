from datetime import timedelta
from uuid import uuid4

from django.contrib.auth import get_user_model
from django.contrib.auth.models import Permission
from django.test import Client, TestCase
from django.urls import reverse
from django.utils import timezone

from leads.models import Lead, LeadActivity, NotificationJob
from recruitment.models import CandidateApplication, Job


class ConsoleTests(TestCase):
    @classmethod
    def setUpTestData(cls):
        now = timezone.now()
        cls.staff = get_user_model().objects.create_user("operator", is_staff=True)
        cls.lead = Lead.objects.create(
            idempotency_key=uuid4(), kind=Lead.Kind.ENQUIRY, name="Zoya Test",
            organization="<Example Institute>", email="zoya@example.test",
            follow_up=now - timedelta(days=1),
        )
        Lead.objects.create(
            idempotency_key=uuid4(), kind=Lead.Kind.DEMO, name="Demo Test",
            organization="Demo Institute", email="demo@example.test", status=Lead.Status.CONTACTED,
        )
        LeadActivity.objects.create(lead=cls.lead, event="note_added", detail={"body": "Private note"})
        cls.job = Job.objects.create(
            title="Software Engineer", slug="software-engineer", status=Job.State.OPEN,
            area=Job.Area.ENGINEERING, kind=Job.Kind.FULL_TIME,
        )
        Job.objects.create(title="Expired role", slug="expired", status=Job.State.OPEN, deadline=now - timedelta(days=1))
        cls.candidate = CandidateApplication.objects.create(
            name="Private Candidate", email="candidate@example.test", fingerprint="fixture",
            expires_at=now + timedelta(days=30),
        )
        CandidateApplication.objects.create(
            job=cls.job, name="Named application", email="named@example.test", fingerprint="named",
            expires_at=now + timedelta(days=30), status=CandidateApplication.Status.REVIEW,
        )
        NotificationJob.objects.create(lead=cls.lead, status=NotificationJob.Status.DELIVERED)
        NotificationJob.objects.create(application=cls.candidate, status=NotificationJob.Status.FAILED)

    def grant(self, *codenames):
        self.staff.user_permissions.add(*Permission.objects.filter(codename__in=codenames))

    def test_dashboard_requires_login_and_hides_unassigned_workspaces(self):
        url = reverse("admin:index")
        self.assertRedirects(self.client.get(url), reverse("admin:login") + f"?next={url}")
        self.assertContains(self.client.get(reverse("admin:login")), "FutureStack")
        self.client.force_login(self.staff)
        response = self.client.get(url)
        self.assertContains(response, "No operational workspaces assigned")
        self.assertNotContains(response, "Example Institute")
        self.assertNotContains(response, "Private Candidate")
        self.assertEqual(response.context["console_nav"], [])

    def test_dashboard_metrics_link_to_matching_filtered_records(self):
        self.grant("view_lead", "view_job", "view_candidateapplication", "view_leadactivity")
        self.client.force_login(self.staff)
        response = self.client.get(reverse("admin:index"))
        self.assertContains(response, "&lt;Example Institute&gt;")
        self.assertContains(response, "Enquiry note added")
        self.assertNotContains(response, "Private note")
        self.assertNotContains(response, "candidate@example.test")
        groups = response.context["dashboard"]["groups"]
        metrics = {item["label"]: item for group in groups for item in group["metrics"]}
        self.assertEqual({key: row["value"] for key, row in metrics.items()}, {
            "Total enquiries": 2, "New": 1, "In progress": 1, "Demo requests": 1,
            "Active job openings": 1, "Total applications": 2, "Awaiting review": 1,
        })
        for metric in metrics.values():
            with self.subTest(label=metric["label"]):
                target = self.client.get(metric["url"])
                self.assertEqual(target.context["cl"].result_count, metric["value"])
                self.assertContains(target, 'aria-current="true"')
        due = next(item for item in response.context["dashboard"]["attention"] if item["label"] == "Follow-ups due")
        self.assertEqual(due["value"], 1)
        self.assertEqual(self.client.get(due["url"]).context["cl"].result_count, 1)

    def test_notifications_respect_recruitment_permission(self):
        self.grant("view_notificationjob")
        self.client.force_login(self.staff)
        url = reverse("admin:index")
        restricted = self.client.get(url)
        self.assertNotContains(restricted, "Private Candidate")
        self.assertNotContains(restricted, "Failed notifications")
        self.assertEqual(restricted.context["dashboard"]["delivery"]["metrics"][-1]["value"], 0)
        self.grant("view_candidateapplication")
        response = self.client.get(url)
        self.assertContains(response, "Failed notifications")
        failed = response.context["dashboard"]["delivery"]["metrics"][-1]
        self.assertEqual(failed["value"], 1)
        self.assertEqual(self.client.get(failed["url"]).context["cl"].result_count, 1)

    def test_application_type_filter_and_private_download_controls(self):
        self.grant("view_candidateapplication")
        self.client.force_login(self.staff)
        url = reverse("admin:recruitment_candidateapplication_changelist")
        for source, expected_job in (("general", None), ("job", self.job.pk)):
            results = self.client.get(url, {"application_type": source})
            self.assertEqual(list(results.context["cl"].queryset.values_list("job_id", flat=True)), [expected_job])
        detail = reverse("admin:recruitment_candidateapplication_change", args=[self.candidate.pk])
        download = reverse("admin:recruitment_resume", args=[self.candidate.pk])
        self.assertNotContains(self.client.get(detail), download)
        self.assertEqual(self.client.get(download).status_code, 403)

    def test_logout_requires_csrf(self):
        browser = Client(enforce_csrf_checks=True)
        browser.force_login(self.staff)
        dashboard = browser.get(reverse("admin:index"))
        logout = reverse("admin:logout")
        self.assertContains(dashboard, 'name="csrfmiddlewaretoken"')
        self.assertEqual(browser.post(logout).status_code, 403)
        token = browser.cookies["csrftoken"].value
        self.assertIn(browser.post(logout, {"csrfmiddlewaretoken": token}).status_code, (200, 302))
        self.assertEqual(browser.get(reverse("admin:index")).status_code, 302)
