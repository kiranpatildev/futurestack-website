from django.urls import path

from .api import Health, SubmitLead
from .models import Lead

urlpatterns = [
    path("enquiries/", SubmitLead.as_view(), name="submit-enquiry"),
    path("demo-requests/", SubmitLead.as_view(kind=Lead.Kind.DEMO), name="submit-demo"),
    path("health/", Health.as_view(), name="health"),
]
