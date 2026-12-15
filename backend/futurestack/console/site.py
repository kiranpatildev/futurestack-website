from django.contrib.admin import AdminSite
from django.urls import reverse

from .dashboard import build_dashboard


WORKSPACES = (
    ("Business", (("leads", "lead", "Enquiries", "inbox"),)),
    ("Recruitment", (
        ("recruitment", "candidateapplication", "Applications", "people"),
        ("recruitment", "job", "Job openings", "briefcase"),
        ("recruitment", "recruitmentsettings", "Intake settings", "settings"),
    )),
    ("Operations", (("leads", "notificationjob", "Notifications", "bell"),)),
    ("Access", (
        ("auth", "user", "Users", "person"),
        ("auth", "group", "Groups", "people"),
    )),
)


class ConsoleSite(AdminSite):
    site_header = "FutureStack Console"
    site_title = "FutureStack Console"
    index_title = "Operations overview"
    index_template = "futurestack_console/dashboard.html"

    def each_context(self, request):
        context = super().each_context(request)
        if not context["has_permission"]:
            return context

        available = {
            (app["app_label"], model["object_name"].lower()): model
            for app in context["available_apps"]
            for model in app["models"]
        }
        active_view = getattr(request.resolver_match, "url_name", None) or ""
        groups = []
        for title, entries in WORKSPACES:
            links = []
            for app, model, label, icon in entries:
                item = available.pop((app, model), None)
                if item:
                    links.append({
                        "label": label, "icon": icon,
                        "url": item["admin_url"] or item["add_url"],
                        "active": active_view.startswith(f"{app}_{model}_"),
                    })
            if links:
                groups.append({"title": title, "links": links})

        if available:
            groups.append({"title": "Other", "links": [
                {
                    "label": item["name"], "icon": "grid",
                    "url": item["admin_url"] or item["add_url"],
                    "active": active_view.startswith(f"{app}_{model}_"),
                }
                for (app, model), item in available.items()
            ]})
        context["console_nav"] = groups
        context["console_overview_url"] = reverse("admin:index", current_app=self.name)
        context["console_on_overview"] = active_view == "index"
        return context

    def index(self, request, extra_context=None):
        return super().index(request, {
            "dashboard": build_dashboard(self, request),
            **(extra_context or {}),
        })
