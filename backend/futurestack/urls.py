from django.contrib import admin
from django.urls import include, path

from leads.api import api_not_found

urlpatterns = [
    path("admin/", admin.site.urls),
    path("api/v1/", include("leads.urls")),
    path("api/<path:route>", api_not_found),
]
