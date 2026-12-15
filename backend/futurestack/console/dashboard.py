from urllib.parse import urlencode

from django.db.models import Count, Q
from django.urls import reverse

from leads.models import Lead, LeadActivity, NotificationJob
from leads.workflow import IN_PROGRESS, due_follow_ups
from recruitment.models import CandidateApplication, Job


def visible_records(site, request, model):
    model_admin = site.get_model_admin(model)
    if model_admin.has_view_or_change_permission(request):
        return model_admin.get_queryset(request)
    return None


def admin_url(model, obj=None, **filters):
    prefix = f"admin:{model._meta.app_label}_{model._meta.model_name}"
    if obj is not None:
        return reverse(f"{prefix}_change", args=[obj.pk])
    url = reverse(f"{prefix}_changelist")
    return f"{url}?{urlencode(filters)}" if filters else url


def metric(label, value, url):
    return {"label": label, "value": value, "url": url}


def record_activity(records, label):
    return [
        {
            "title": title, "label": label, "at": record.submitted_at,
            "url": admin_url(type(record), record),
        }
        for record, title in records
    ]


def build_dashboard(site, request):
    lead_status = Lead.Status
    application_status = CandidateApplication.Status
    notification_status = NotificationJob.Status
    leads = visible_records(site, request, Lead)
    applications = visible_records(site, request, CandidateApplication)
    jobs = visible_records(site, request, Job)
    notifications = visible_records(site, request, NotificationJob)

    groups, attention, recent = [], [], []
    delivery = None
    if leads is not None:
        counts = leads.aggregate(
            total=Count("pk"),
            new=Count("pk", filter=Q(status=lead_status.NEW)),
            pending=Count("pk", filter=Q(status__in=IN_PROGRESS)),
            demos=Count("pk", filter=Q(kind=Lead.Kind.DEMO)),
        )
        new_url = admin_url(Lead, status__exact=lead_status.NEW)
        groups.append({
            "title": "Business enquiries", "icon": "inbox",
            "metrics": [
                metric("Total enquiries", counts["total"], admin_url(Lead)),
                metric("New", counts["new"], new_url),
                metric("In progress", counts["pending"], admin_url(Lead, pipeline="in-progress")),
                metric("Demo requests", counts["demos"], admin_url(Lead, kind__exact=Lead.Kind.DEMO)),
            ],
        })
        attention.extend((
            metric("Follow-ups due", due_follow_ups(leads).count(), admin_url(Lead, pipeline="due")),
            metric("New enquiries", counts["new"], new_url),
        ))
        latest = leads.order_by("-submitted_at", "-pk").only("organization", "submitted_at")[:6]
        recent.extend(record_activity(((lead, lead.organization) for lead in latest), "Enquiry received"))
        if any(request.user.has_perm(f"leads.{action}_leadactivity") for action in ("view", "change")):
            events = {
                "status_changed": "Enquiry status updated",
                "assigned_to_id_changed": "Enquiry reassigned",
                "follow_up_changed": "Follow-up updated",
                "note_added": "Enquiry note added",
            }
            history = LeadActivity.objects.filter(lead__in=leads, event__in=events).order_by(
                "-created_at", "-pk",
            ).select_related("lead").only("event", "created_at", "lead__organization")[:6]
            recent.extend({
                "title": entry.lead.organization, "label": events[entry.event],
                "at": entry.created_at, "url": admin_url(Lead, entry.lead),
            } for entry in history)

    hiring = []
    if jobs is not None:
        hiring.append(metric("Active job openings", jobs.active().count(), admin_url(Job, availability="active")))
        latest = jobs.order_by("-updated_at", "-pk").only("title", "updated_at")[:6]
        recent.extend({
            "title": job.title, "label": "Job updated", "at": job.updated_at, "url": admin_url(Job, job),
        } for job in latest)
    if applications is not None:
        counts = applications.aggregate(
            total=Count("pk"), new=Count("pk", filter=Q(status=application_status.NEW)),
        )
        review_url = admin_url(CandidateApplication, status__exact=application_status.NEW)
        hiring.extend((
            metric("Total applications", counts["total"], admin_url(CandidateApplication)),
            metric("Awaiting review", counts["new"], review_url),
        ))
        attention.append(metric("Applications awaiting review", counts["new"], review_url))
        latest = applications.order_by("-submitted_at", "-pk").only("name", "submitted_at")[:6]
        recent.extend(record_activity(((item, item.name) for item in latest), "Application received"))
    if hiring:
        groups.append({"title": "Recruitment", "icon": "people", "metrics": hiring})

    if notifications is not None:
        statuses = dict(notifications.order_by().values("status").annotate(total=Count("pk")).values_list("status", "total"))
        delivery = {
            "url": admin_url(NotificationJob), "has_jobs": bool(statuses),
            "metrics": [
                metric(label, statuses.get(status, 0), admin_url(NotificationJob, status__exact=status))
                for status, label in notification_status.choices
            ],
        }
        attention.insert(0, metric(
            "Failed notifications", statuses.get(notification_status.FAILED, 0),
            admin_url(NotificationJob, status__exact=notification_status.FAILED),
        ))

    return {
        "groups": groups,
        "delivery": delivery,
        "attention": [item for item in attention if item["value"]],
        "shows_queues": bool(attention),
        "recent": sorted(recent, key=lambda item: item["at"], reverse=True)[:6],
        "shows_activity": leads is not None or applications is not None or jobs is not None,
    }
