from django.urls import path

from .api import Apply, Openings, Position

urlpatterns = [
    path("jobs/", Openings.as_view(), name="recruitment-openings"),
    path("jobs/<slug:slug>/", Position.as_view(), name="recruitment-position"),
    path("applications/", Apply.as_view(), name="recruitment-apply"),
]
