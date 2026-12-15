import hashlib
import io
import json
import logging
import uuid
from ipaddress import ip_address

import httpx
from django.conf import settings
from django.db import DatabaseError, transaction
from django.http import JsonResponse
from django.utils import timezone
from django.utils.crypto import salted_hmac
from rest_framework import serializers, status
from rest_framework.exceptions import APIException, Throttled, ValidationError
from rest_framework.parsers import JSONParser
from rest_framework.response import Response
from rest_framework.views import APIView, exception_handler

from .models import Lead, LeadActivity, NotificationJob, RateLimitBucket
from .topics import TOPIC_CHOICES

logger = logging.getLogger(__name__)
SITEVERIFY = "https://challenges.cloudflare.com/turnstile/v0/siteverify"


def error_payload(code, message, fields=None):
    error = {"code": code, "message": message}
    if fields:
        error["fields"] = fields
    return {"ok": False, "error": error}


def api_exception(exc, context):
    if isinstance(exc, DatabaseError):
        logger.error("API database operation failed")
        exc = Unavailable()
    response = exception_handler(exc, context)
    if response is None:
        return None
    if isinstance(exc, ValidationError):
        response.data = error_payload("invalid_input", "Check the highlighted fields.", response.data)
    else:
        code = getattr(exc, "default_code", "request_failed")
        response.data = error_payload(code, str(response.data.get("detail", "The request failed.")))
    return response


def api_not_found(request, route=""):
    return JsonResponse(error_payload("not_found", "This endpoint does not exist."), status=404)


class TooLarge(APIException):
    status_code = 413
    default_code = "payload_too_large"
    default_detail = "The request exceeds the maximum size."


class Unavailable(APIException):
    status_code = 503
    default_code = "unavailable"
    default_detail = "Submissions are temporarily unavailable. Please try again."


class VerificationFailed(APIException):
    status_code = 400
    default_code = "verification_failed"
    default_detail = "Verification failed. Please try again."


class IdempotencyConflict(APIException):
    status_code = 409
    default_code = "submission_conflict"
    default_detail = "This submission key has already been used for a different request."


class BoundedJSONParser(JSONParser):
    def parse(self, stream, media_type=None, parser_context=None):
        limit = settings.LEAD_MAX_BODY_BYTES
        data = stream.read(limit + 1)
        if len(data) > limit:
            raise TooLarge()
        return super().parse(io.BytesIO(data), media_type, parser_context)


class LeadInput(serializers.Serializer):
    name = serializers.CharField(max_length=120)
    organization = serializers.CharField(max_length=160)
    email = serializers.EmailField(max_length=254)
    phone = serializers.RegexField(
        r"^\+?[0-9(). xX-]{5,39}$", max_length=40, required=False, allow_blank=True, default="",
    )
    interest = serializers.ChoiceField(TOPIC_CHOICES, required=False, allow_blank=True, default="")
    message = serializers.CharField(max_length=4000)
    website = serializers.CharField(
        max_length=100, required=False, allow_blank=True, default="", write_only=True,
    )
    turnstile_token = serializers.CharField(max_length=2048, write_only=True)

    def validate_phone(self, value):
        if value and sum(character.isdigit() for character in value) < 5:
            raise serializers.ValidationError("Enter a valid phone number.")
        return value

    def validate_email(self, value):
        return value.lower()

    def validate_website(self, value):
        if value:
            raise VerificationFailed()
        return value


def client_ip(request):
    header = request.META.get("HTTP_X_REAL_IP") if settings.TRUST_PROXY_IP else None
    try:
        return str(ip_address(header or request.META.get("REMOTE_ADDR") or "0.0.0.0"))
    except ValueError:
        return "0.0.0.0"


@transaction.atomic
def count_request(address, *, scope="lead", limit=None):
    now = timezone.now()
    window = now.replace(second=0, microsecond=0)
    key = salted_hmac(f"{scope}-rate", f"{address}:{window.isoformat()}", algorithm="sha256").hexdigest()
    bucket, _ = RateLimitBucket.objects.select_for_update().get_or_create(
        key=key, defaults={"window": window},
    )
    if bucket.count >= (settings.LEAD_REQUESTS_PER_MINUTE if limit is None else limit):
        raise Throttled(wait=60 - now.second)
    bucket.count += 1
    bucket.save(update_fields=("count",))


def validate_turnstile(token, address, action):
    try:
        response = httpx.post(
            SITEVERIFY, timeout=5.0,
            data={"secret": settings.TURNSTILE_SECRET, "response": token, "remoteip": address},
        )
        response.raise_for_status()
        result = response.json()
    except (httpx.HTTPError, ValueError):
        logger.warning("Turnstile verification service unavailable")
        raise Unavailable() from None

    if not isinstance(result, dict) or result.get("success") is not True:
        if isinstance(result, dict) and "internal-error" in (result.get("error-codes") or []):
            raise Unavailable()
        raise VerificationFailed()
    if settings.DEBUG and settings.TURNSTILE_SECRET == settings.TURNSTILE_TEST_SECRET:
        return
    if result.get("action") != action or result.get("hostname") not in settings.TURNSTILE_HOSTNAMES:
        raise VerificationFailed()


@transaction.atomic
def save_lead(key, data):
    fingerprint = hashlib.sha256(json.dumps(data, sort_keys=True).encode()).hexdigest()
    lead, created = Lead.objects.get_or_create(
        idempotency_key=key, defaults={**data, "fingerprint": fingerprint},
    )
    if lead.fingerprint != fingerprint:
        raise IdempotencyConflict()
    if created:
        LeadActivity.objects.create(lead=lead, event="submitted")
        NotificationJob.objects.create(lead=lead)
    return lead, created


class SubmitLead(APIView):
    parser_classes = [BoundedJSONParser]
    kind = Lead.Kind.ENQUIRY

    def post(self, request):
        address = client_ip(request)
        count_request(address)
        try:
            raw_key = request.headers.get("Idempotency-Key", "")
            if len(raw_key) != 36:
                raise ValueError()
            key = uuid.UUID(raw_key)
            if key.version != 4:
                raise ValueError()
        except ValueError:
            raise ValidationError({"idempotency_key": ["Provide a UUIDv4 Idempotency-Key header."]}) from None

        form = LeadInput(data=request.data)
        form.is_valid(raise_exception=True)
        data = dict(form.validated_data)
        token = data.pop("turnstile_token")
        data.pop("website")
        validate_turnstile(token, address, self.kind)
        lead, created = save_lead(key, {**data, "kind": self.kind})
        return Response(
            {"ok": True, "data": {"reference": lead.public_reference}},
            status=status.HTTP_201_CREATED if created else status.HTTP_200_OK,
            headers={"Cache-Control": "no-store"},
        )


class Health(APIView):
    def get(self, request):
        Lead.objects.exists()
        return Response({"ok": True, "data": {"status": "ready"}}, headers={"Cache-Control": "no-store"})
