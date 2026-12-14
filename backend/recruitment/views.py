import json
from functools import lru_cache
from pathlib import Path
from urllib.parse import urlencode

from django.conf import settings
from django.shortcuts import render
from django.utils.html import escape
from django.views.decorators.http import require_safe

from .models import Job


@lru_cache(maxsize=1)
def read_chrome(path, modified):
    return json.loads(path.read_text(encoding="utf-8"))


def frontend_context():
    path = Path(settings.FRONTEND_EXPORT) / "career-chrome.json"
    origin = settings.RECRUITMENT_FRONTEND_ORIGIN
    try:
        chrome = read_chrome(path, path.stat().st_mtime_ns)
    except (OSError, ValueError):
        chrome = {}
    if origin and chrome:
        chrome = {**chrome, **{
            key: chrome[key].replace('href="/', f'href="{escape(origin)}/').replace('src="/', f'src="{escape(origin)}/')
            for key in ("header", "footer")
        }}
    return {"origin": origin, "chrome": chrome}


def lines(text):
    return [line.strip() for line in text.splitlines() if line.strip()]


@require_safe
def role(request, slug):
    job = Job.objects.active().filter(slug=slug).first()
    context = frontend_context()
    if job is None:
        response = render(request, "recruitment/role.html", context, status=404)
        response["Cache-Control"] = "no-store"
        return response

    context.update({
        "job": job,
        "canonical": settings.PUBLIC_SITE_ORIGIN + job.get_absolute_url(),
        "application_href": f'{context["origin"]}/careers/position/?{urlencode({"role": job.slug, "apply": "1"})}',
        "sections": [
            ("What you’ll do", lines(job.responsibilities)),
            ("What you’ll bring", lines(job.requirements)),
            ("Helpful experience", lines(job.preferred)),
        ],
    })
    response = render(request, "recruitment/role.html", context)
    response["Cache-Control"] = "public, max-age=0, must-revalidate"
    return response


@require_safe
def sitemap(request):
    response = render(request, "recruitment/sitemap.xml", {
        "jobs": Job.objects.active().only("slug", "updated_at"),
        "origin": settings.PUBLIC_SITE_ORIGIN,
    }, content_type="application/xml")
    response["Cache-Control"] = "no-cache"
    return response
