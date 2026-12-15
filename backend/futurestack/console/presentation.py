from django.contrib import admin
from django.utils.html import format_html


class ConsoleModelAdmin(admin.ModelAdmin):
    list_title = ""
    list_description = ""
    record_title_field = ""
    record_reference_field = ""
    list_per_page = 40

    def changelist_view(self, request, extra_context=None):
        return super().changelist_view(request, {
            "title": self.list_title,
            "console_workspace_title": self.list_title,
            "console_description": self.list_description,
            **(extra_context or {}),
        })

    def render_change_form(self, request, context, add=False, change=False, form_url="", obj=None):
        context["console_workspace_title"] = self.list_title
        if obj is not None and self.record_title_field:
            context["title"] = getattr(obj, self.record_title_field)
            context["subtitle"] = None
            if self.record_reference_field:
                context["console_reference"] = getattr(obj, self.record_reference_field)
        return super().render_change_form(request, context, add, change, form_url, obj)


def status_badge(label, tone="neutral"):
    return format_html('<span class="console-status" data-tone="{}">{}</span>', tone, label)


def record_cell(title, detail):
    return format_html(
        '<span class="console-record-name">{}</span><span class="console-record-detail">{}</span>',
        title, detail,
    )
