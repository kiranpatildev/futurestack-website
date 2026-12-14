from django.contrib import admin
from django.urls import include, path

from leads.api import api_not_found
from recruitment import views as recruitment

urlpatterns = [
    path("admin/", admin.site.urls),
    path("careers/roles/<slug:slug>/", recruitment.role, name="career-role"),
    path("careers-sitemap.xml", recruitment.sitemap, name="career-sitemap"),
    path("api/v1/recruitment/", include("recruitment.urls")),
    path("api/v1/", include("leads.urls")),
    path("api/<path:route>", api_not_found),
]
