import csv
import io
import json
import threading
import uuid
from concurrent.futures import ThreadPoolExecutor
from datetime import timedelta
from unittest.mock import patch

import httpx
from django.contrib.auth import get_user_model
from django.contrib.auth.models import Permission
from django.db import DatabaseError, IntegrityError, close_old_connections, transaction
from django.test import TestCase, TransactionTestCase, override_settings, skipUnlessDBFeature
from django.urls import reverse
from django.utils import timezone
from rest_framework.test import APITestCase

from .api import SITEVERIFY, save_lead
from .models import Lead, LeadActivity, LeadNote, NotificationJob
from .notifications import MAX_ATTEMPTS, process_next


LEAD_DATA = {
    "name": "Asha Example", "organization": "Example Institute", "email": "asha@example.test",
    "phone": "+91 98765 43210", "interest": "mis-analytics", "message": "We would like a demo.",
}


@override_settings(
    TURNSTILE_SECRET="fake-test-secret", TURNSTILE_HOSTNAMES=["futurestack.example"],
    LEAD_REQUESTS_PER_MINUTE=20,
)
class SubmissionTests(APITestCase):
    def setUp(self):
        self.external = patch("leads.api.httpx.post").start()
        self.addCleanup(patch.stopall)
        self.turnstile("enquiry")

    def turnstile(self, action, hostname="futurestack.example", success=True):
        self.external.return_value = httpx.Response(
            200, request=httpx.Request("POST", SITEVERIFY),
            json={"success": success, "hostname": hostname, "action": action},
        )

    def submit(self, kind="submit-enquiry", data=None, key=None):
        return self.client.post(
            reverse(kind), {**LEAD_DATA, "turnstile_token": "proof", **(data or {})}, format="json",
            HTTP_IDEMPOTENCY_KEY=str(key or uuid.uuid4()),
        )

    def test_enquiry_saves_lead_and_queue_and_returns_only_reference(self):
        response = self.submit()
        lead = Lead.objects.get()
        self.assertEqual(response.status_code, 201)
        self.assertEqual(response.json(), {"ok": True, "data": {"reference": lead.public_reference}})
        self.assertRegex(lead.public_reference, r"^FS-[2-9A-HJKMNP-Z]{4}-[2-9A-HJKMNP-Z]{4}$")
        self.assertNotIn(lead.reference_id, response.content.decode())
        self.assertEqual(lead.kind, Lead.Kind.ENQUIRY)
        self.assertEqual(lead.notification.status, NotificationJob.Status.PENDING)
        self.assertEqual(lead.activities.get().event, "submitted")
        self.external.assert_called_once()
        self.assertEqual(self.external.call_args.args[0], SITEVERIFY)
        self.assertEqual(self.external.call_args.kwargs["data"]["response"], "proof")

    def test_demo_uses_demo_action_and_stores_correct_kind(self):
        self.turnstile("demo")
        response = self.submit("submit-demo")
        lead = Lead.objects.get()
        self.assertEqual(response.status_code, 201)
        self.assertEqual(response.json(), {"ok": True, "data": {"reference": lead.public_reference}})
        self.assertEqual(lead.kind, Lead.Kind.DEMO)

    def test_public_reference_collision_is_retried_and_uniqueness_is_enforced(self):
        first = "FS-7K3M-9QX2"
        second = "FS-8BXZ-PW42"
        with patch("leads.models.generate_public_reference", side_effect=[first, first, second]):
            self.assertEqual(self.submit().json()["data"]["reference"], first)
            self.assertEqual(self.submit().json()["data"]["reference"], second)
        self.assertEqual(Lead.objects.count(), 2)
        self.assertEqual(NotificationJob.objects.count(), 2)
        with self.assertRaises(IntegrityError), transaction.atomic():
            Lead.objects.filter(public_reference=second).update(public_reference=first)

    def test_idempotent_replay_and_conflicting_payload(self):
        key = uuid.uuid4()
        first = self.submit(key=key)
        second = self.submit(key=key)
        self.assertEqual(second.status_code, 200)
        self.assertEqual(second.json(), first.json())
        conflict = self.submit(key=key, data={"message": "A different request"})
        self.assertEqual(conflict.status_code, 409)
        self.assertEqual(conflict.json()["error"]["code"], "submission_conflict")
        self.assertEqual(Lead.objects.count(), 1)
        self.assertEqual(NotificationJob.objects.count(), 1)

    def test_invalid_input_preserves_field_errors(self):
        bad = self.submit(data={"name": "  ", "email": "bad", "interest": "unknown", "phone": "-----"})
        self.assertEqual(bad.status_code, 400)
        error = bad.json()["error"]
        self.assertEqual(error["code"], "invalid_input")
        self.assertEqual(set(error["fields"]), {"name", "email", "interest", "phone"})
        missing = self.client.post(reverse("submit-enquiry"), {}, format="json")
        self.assertIn("idempotency_key", missing.json()["error"]["fields"])
        self.external.assert_not_called()
        self.assertFalse(Lead.objects.exists())

    def test_honeypot_rejects_without_contacting_turnstile(self):
        self.assertEqual(self.submit(data={"website": "filled"}).status_code, 400)
        self.external.assert_not_called()
        self.assertFalse(Lead.objects.exists())

    def test_turnstile_rejects_invalid_token_action_and_hostname(self):
        for action, hostname, success in [
            ("enquiry", "futurestack.example", False), ("demo", "futurestack.example", True),
            ("enquiry", "foreign.example", True),
        ]:
            with self.subTest(action=action, hostname=hostname, success=success):
                self.turnstile(action, hostname, success)
                result = self.submit()
                self.assertEqual(result.status_code, 400)
                self.assertEqual(result.json()["error"]["code"], "verification_failed")
        self.assertFalse(Lead.objects.exists())

    def test_turnstile_unavailable_is_a_retryable_form_error(self):
        self.external.side_effect = httpx.ReadTimeout("external verification timed out")
        result = self.submit()
        self.assertEqual(result.status_code, 503)
        self.assertEqual(result.json()["error"]["code"], "unavailable")
        self.assertFalse(Lead.objects.exists())

    @override_settings(LEAD_REQUESTS_PER_MINUTE=1, TRUST_PROXY_IP=False)
    def test_rate_limit_ignores_untrusted_headers_and_spans_endpoints(self):
        self.assertEqual(self.submit().status_code, 201)
        blocked = self.client.post(
            reverse("submit-demo"), {}, format="json", HTTP_X_REAL_IP="198.51.100.2",
        )
        self.assertEqual(blocked.status_code, 429)
        self.assertEqual(blocked.json()["error"]["code"], "throttled")
        self.assertIn("Retry-After", blocked)
        self.external.assert_called_once()

    def test_atomic_lead_and_outbox_insert(self):
        with patch("leads.api.NotificationJob.objects.create", side_effect=DatabaseError("Insert failed")):
            result = self.submit()
        self.assertEqual(result.status_code, 503)
        self.assertFalse(Lead.objects.exists())
        self.assertFalse(LeadActivity.objects.exists())

    @override_settings(LEAD_MAX_BODY_BYTES=256)
    def test_parser_limits_size(self):
        large = self.submit(data={"message": "z" * 1000})
        self.assertEqual(large.status_code, 413)
        self.assertEqual(large.json()["error"]["code"], "payload_too_large")
        self.external.assert_not_called()

    def test_response_envelope_for_bad_json_method_and_health(self):
        result = self.client.post(
            reverse("submit-enquiry"), "{", content_type="application/json",
            HTTP_IDEMPOTENCY_KEY=str(uuid.uuid4()),
        )
        self.assertEqual(result.status_code, 400)
        self.assertEqual(result.json()["error"]["code"], "parse_error")
        self.assertEqual(self.client.get(reverse("submit-enquiry")).json()["error"]["code"], "method_not_allowed")
        self.assertEqual(self.client.get(reverse("health")).json(), {"ok": True, "data": {"status": "ready"}})
        self.assertEqual(self.client.get("/api/v1/unknown/").json()["error"]["code"], "not_found")

    @override_settings(CORS_ALLOWED_ORIGINS=["http://localhost:3000"])
    def test_local_cors_preflight_approves_only_configured_origin(self):
        def preflight(origin):
            return self.client.options(
                reverse("submit-enquiry"), HTTP_ORIGIN=origin, HTTP_ACCESS_CONTROL_REQUEST_METHOD="POST",
                HTTP_ACCESS_CONTROL_REQUEST_HEADERS="content-type,idempotency-key",
            )
        allowed = preflight("http://localhost:3000")
        self.assertEqual(allowed["Access-Control-Allow-Origin"], "http://localhost:3000")
        self.assertIn("idempotency-key", allowed["Access-Control-Allow-Headers"])
        self.assertNotIn("Access-Control-Allow-Origin", preflight("https://foreign.example"))


@override_settings(
    TELEGRAM_BOT_TOKEN="fake-token", TELEGRAM_CHAT_ID="-123",
    PUBLIC_SITE_ORIGIN="https://futurestack.example",
)
class NotificationTests(TestCase):
    def setUp(self):
        self.lead, _ = save_lead(uuid.uuid4(), {**LEAD_DATA, "kind": Lead.Kind.ENQUIRY})
        self.job = self.lead.notification

    def send(self, code, data):
        def handler(request):
            self.request = request
            self.payload = json.loads(request.content)
            return httpx.Response(code, json=data)

        with httpx.Client(transport=httpx.MockTransport(handler)) as client:
            result = process_next(client)
        self.job.refresh_from_db()
        return result

    def test_telegram_delivery_and_private_payload(self):
        self.assertTrue(self.send(200, {"ok": True, "result": {"message_id": 5}}))
        self.assertEqual(self.request.method, "POST")
        self.assertEqual(str(self.request.url), "https://api.telegram.org/botfake-token/sendMessage")
        self.assertEqual(self.payload["chat_id"], "-123")
        self.assertEqual(self.job.status, NotificationJob.Status.DELIVERED)
        self.assertEqual(self.job.telegram_message_id, 5)
        text = self.payload["text"]
        self.assertIn(self.lead.reference_id, text)
        self.assertIn("Example Institute", text)
        self.assertIn("https://futurestack.example/admin/leads/lead/", text)
        for key in ("name", "email", "phone", "message"):
            self.assertNotIn(LEAD_DATA[key], text)
        self.assertFalse(self.send(200, {"ok": True, "result": {"message_id": 5}}))

    def test_rate_limit_backoff_and_success_on_retry(self):
        start = timezone.now()
        self.assertTrue(self.send(429, {"ok": False, "error_code": 429, "parameters": {"retry_after": 120}}))
        self.assertEqual(self.job.status, NotificationJob.Status.RETRY)
        self.assertGreaterEqual(self.job.next_attempt_at, start + timedelta(seconds=120))
        NotificationJob.objects.filter(pk=self.job.pk).update(next_attempt_at=timezone.now())
        self.assertTrue(self.send(503, {}))
        self.assertEqual(self.job.attempts, 2)
        self.assertGreater(self.job.next_attempt_at, timezone.now() + timedelta(seconds=55))
        NotificationJob.objects.filter(pk=self.job.pk).update(next_attempt_at=timezone.now())
        self.send(200, {"ok": True, "result": {"message_id": 2}})
        self.assertEqual(self.job.status, NotificationJob.Status.DELIVERED)

    def test_permanent_failure_does_not_lose_lead(self):
        self.send(403, {"error_code": 403, "description": "private diagnostics"})
        self.assertEqual(self.job.status, NotificationJob.Status.FAILED)
        self.assertEqual(self.job.last_failure, "telegram_http_403")
        self.lead.refresh_from_db()
        self.assertEqual(self.lead.message, LEAD_DATA["message"])

    def test_transport_failure_at_retry_limit_is_terminal(self):
        NotificationJob.objects.filter(pk=self.job.pk).update(attempts=MAX_ATTEMPTS - 1)

        def fail(request):
            raise httpx.ConnectTimeout(f"Timeout while calling {request.url}", request=request)

        with (
            self.assertLogs("leads.notifications", level="WARNING") as logs,
            httpx.Client(transport=httpx.MockTransport(fail)) as client,
        ):
            self.assertTrue(process_next(client))
        self.assertEqual(logs.output, [
            f"WARNING:leads.notifications:Telegram job {self.job.pk} attempt {MAX_ATTEMPTS}: network_error",
        ])
        self.job.refresh_from_db()
        self.assertEqual(self.job.status, NotificationJob.Status.FAILED)
        self.assertEqual(self.job.last_failure, "network_error")


class PostgresConcurrencyTests(TransactionTestCase):
    @skipUnlessDBFeature("has_select_for_update_skip_locked")
    @override_settings(TELEGRAM_BOT_TOKEN="fake-token", TELEGRAM_CHAT_ID="-123")
    def test_second_worker_skips_an_already_claimed_job(self):
        lead, _ = save_lead(uuid.uuid4(), {**LEAD_DATA, "kind": Lead.Kind.DEMO})
        started = threading.Event()
        finished = threading.Event()

        def handler(request):
            if started.is_set():
                raise AssertionError("The same notification was sent twice")
            started.set()
            if not finished.wait(5):
                raise AssertionError("The second worker did not skip the locked row")
            return httpx.Response(200, json={"ok": True, "result": {"message_id": 17}})

        def worker():
            close_old_connections()
            try:
                with httpx.Client(transport=httpx.MockTransport(handler)) as client:
                    return process_next(client)
            finally:
                close_old_connections()

        with ThreadPoolExecutor(max_workers=2) as pool:
            first = pool.submit(worker)
            try:
                self.assertTrue(started.wait(5))
                self.assertFalse(pool.submit(worker).result(timeout=4))
            finally:
                finished.set()
            self.assertTrue(first.result(timeout=6))
        self.assertEqual(NotificationJob.objects.get(lead_id=lead.pk).attempts, 1)

    @skipUnlessDBFeature("has_select_for_update")
    def test_concurrent_replay_creates_only_one_job(self):
        key = uuid.uuid4()
        sync = threading.Barrier(2)

        def submit():
            close_old_connections()
            try:
                sync.wait(timeout=5)
                lead, created = save_lead(key, {**LEAD_DATA, "kind": Lead.Kind.ENQUIRY})
                return lead.public_reference, created
            finally:
                close_old_connections()

        with ThreadPoolExecutor(max_workers=2) as pool:
            outcomes = list(pool.map(lambda _: submit(), range(2)))
        self.assertEqual(len({reference for reference, _ in outcomes}), 1)
        self.assertEqual(sum(created for _, created in outcomes), 1)
        self.assertEqual(NotificationJob.objects.count(), 1)


class AdminTests(TestCase):
    def setUp(self):
        self.staff = get_user_model().objects.create_user(username="staff", is_staff=True)
        self.lead, _ = save_lead(uuid.uuid4(), {
            **LEAD_DATA, "kind": Lead.Kind.ENQUIRY, "organization": "=INSTITUTE",
        })
        self.job = self.lead.notification
        self.list_url = reverse("admin:leads_lead_changelist")
        self.job_url = reverse("admin:leads_notificationjob_changelist")

    def grant(self, *permissions):
        self.staff.user_permissions.add(*Permission.objects.filter(
            content_type__app_label="leads", codename__in=permissions,
        ))

    def test_staff_without_permission_cannot_view_leads(self):
        self.assertEqual(self.client.get(self.list_url).status_code, 302)
        self.client.force_login(self.staff)
        self.assertEqual(self.client.get(self.list_url).status_code, 403)
        self.grant("view_lead")
        response = self.client.get(self.list_url)
        self.assertEqual(response.status_code, 200)
        self.assertNotContains(response, 'value="export_csv"')

    def test_leads_list_displays_and_searches_both_references(self):
        self.grant("view_lead")
        self.client.force_login(self.staff)
        for reference in (self.lead.public_reference.lower(), self.lead.reference_id, self.lead.reference_id[:15]):
            with self.subTest(reference=reference):
                response = self.client.get(self.list_url, {"q": reference})
                self.assertEqual(response.context["cl"].result_count, 1)
                self.assertContains(response, self.lead.public_reference)
                self.assertContains(response, self.lead.reference_id)

    def test_csv_requires_permission_and_neutralizes_formula_cells(self):
        self.grant("view_lead", "export_lead")
        self.client.force_login(self.staff)
        response = self.client.post(self.list_url, {"action": "export_csv", "_selected_action": self.lead.pk})
        self.assertEqual(response.status_code, 200)
        rows = list(csv.reader(io.StringIO(response.content.decode())))
        self.assertEqual(rows[1][3], "'=INSTITUTE")
        self.assertEqual(rows[1][6], "'" + LEAD_DATA["phone"])

    def test_manual_retry_requires_separate_permission(self):
        self.grant("view_notificationjob")
        self.client.force_login(self.staff)
        NotificationJob.objects.filter(pk=self.job.pk).update(status=NotificationJob.Status.FAILED, attempts=8)
        data = {"action": "retry_selected", "_selected_action": self.job.pk}
        self.client.post(self.job_url, data)
        self.job.refresh_from_db()
        self.assertEqual(self.job.status, NotificationJob.Status.FAILED)
        self.grant("retry_notificationjob")
        self.client.post(self.job_url, data)
        self.job.refresh_from_db()
        self.assertEqual(self.job.status, NotificationJob.Status.PENDING)
        self.assertEqual(self.job.attempts, 0)
        self.assertTrue(self.lead.activities.filter(event="telegram_retry_requested").exists())

    def test_admin_can_update_and_audit_status_owner_and_note(self):
        self.grant("view_lead", "change_lead", "view_leadnote", "add_leadnote", "view_leadactivity")
        self.client.force_login(self.staff)
        url = reverse("admin:leads_lead_change", args=[self.lead.pk])
        response = self.client.post(url, {
            "status": "contacted", "assigned_to": self.staff.pk,
            "follow_up_0": "2027-01-15", "follow_up_1": "09:00",
            "notes-TOTAL_FORMS": 1, "notes-INITIAL_FORMS": 0,
            "notes-MIN_NUM_FORMS": 0, "notes-MAX_NUM_FORMS": 1000,
            "notes-0-body": "Confirmed next call privately.",
            "activities-TOTAL_FORMS": 1, "activities-INITIAL_FORMS": 1,
            "activities-MIN_NUM_FORMS": 0, "activities-MAX_NUM_FORMS": 0,
            "activities-0-id": self.lead.activities.get().pk,
            "_save": "Save",
        })
        self.assertEqual(response.status_code, 302)
        self.lead.refresh_from_db()
        self.assertEqual(self.lead.status, Lead.Status.CONTACTED)
        self.assertEqual(self.lead.assigned_to, self.staff)
        self.assertIsNotNone(self.lead.follow_up)
        self.assertEqual(LeadNote.objects.get().author, self.staff)
        self.assertSetEqual(set(self.lead.activities.values_list("event", flat=True)), {
            "submitted", "status_changed", "assigned_to_id_changed", "follow_up_changed", "note_added",
        })
