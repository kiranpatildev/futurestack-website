import os
from pathlib import Path

from corsheaders.defaults import default_headers
from django.core.exceptions import ImproperlyConfigured
from dotenv import load_dotenv

BASE_DIR = Path(__file__).resolve().parents[2]
load_dotenv(BASE_DIR / ".env")

def env_list(name, default=""):
    return [value.strip() for value in os.getenv(name, default).split(",") if value.strip()]

def required(name):
    value = os.getenv(name, "").strip()
    if not value:
        raise ImproperlyConfigured(f"{name} must be set")
    return value

def postgres():
    return {
        "ENGINE": "django.db.backends.postgresql",
        "NAME": required("DB_NAME"),
        "USER": required("DB_USER"),
        "PASSWORD": required("DB_PASSWORD"),
        "HOST": os.getenv("DB_HOST", "127.0.0.1"),
        "PORT": os.getenv("DB_PORT", "5432"),
        "OPTIONS": {"sslmode": os.getenv("DB_SSLMODE", "prefer"), "connect_timeout": 5},
        "CONN_HEALTH_CHECKS": True,
    }

INSTALLED_APPS = [
    "futurestack.console.apps.ConsoleAdminConfig", "django.contrib.auth", "django.contrib.contenttypes",
    "django.contrib.sessions", "django.contrib.messages", "django.contrib.staticfiles",
    "corsheaders", "rest_framework", "leads", "recruitment",
]
MIDDLEWARE = [
    "django.middleware.security.SecurityMiddleware",
    "corsheaders.middleware.CorsMiddleware",
    "django.contrib.sessions.middleware.SessionMiddleware",
    "django.middleware.common.CommonMiddleware",
    "django.middleware.csrf.CsrfViewMiddleware",
    "django.contrib.auth.middleware.AuthenticationMiddleware",
    "django.contrib.messages.middleware.MessageMiddleware",
    "django.middleware.clickjacking.XFrameOptionsMiddleware",
]
ROOT_URLCONF = "futurestack.urls"
WSGI_APPLICATION = "futurestack.wsgi.application"
TEMPLATES = [{
    "BACKEND": "django.template.backends.django.DjangoTemplates",
    "DIRS": [BASE_DIR / "templates"],
    "APP_DIRS": True,
    "OPTIONS": {"context_processors": [
        "django.template.context_processors.request",
        "django.contrib.auth.context_processors.auth",
        "django.contrib.messages.context_processors.messages",
    ]},
}]
AUTH_PASSWORD_VALIDATORS = [
    {"NAME": f"django.contrib.auth.password_validation.{validator}"} for validator in (
        "UserAttributeSimilarityValidator", "MinimumLengthValidator",
        "CommonPasswordValidator", "NumericPasswordValidator",
    )
]
LANGUAGE_CODE = "en-us"
TIME_ZONE = "UTC"
USE_TZ = True
STATIC_URL = "/django-static/"
STATIC_ROOT = BASE_DIR / "staticfiles"
STATICFILES_DIRS = [BASE_DIR / "static"]
DEFAULT_AUTO_FIELD = "django.db.models.BigAutoField"
CORS_URLS_REGEX = r"^/api/v1/"
CORS_ALLOWED_ORIGINS = env_list("CORS_ALLOWED_ORIGINS")
CORS_ALLOW_HEADERS = (*default_headers, "idempotency-key")
CORS_ALLOW_METHODS = ("GET", "POST", "OPTIONS")
CSRF_TRUSTED_ORIGINS = env_list("CSRF_TRUSTED_ORIGINS")
REST_FRAMEWORK = {
    "DEFAULT_AUTHENTICATION_CLASSES": [],
    "DEFAULT_PERMISSION_CLASSES": ["rest_framework.permissions.AllowAny"],
    "DEFAULT_RENDERER_CLASSES": ["rest_framework.renderers.JSONRenderer"],
    "EXCEPTION_HANDLER": "leads.api.api_exception",
    "UNAUTHENTICATED_USER": None,
}
LEAD_MAX_BODY_BYTES = 32 * 1024
LEAD_REQUESTS_PER_MINUTE = int(os.getenv("LEAD_REQUESTS_PER_MINUTE", "10"))
TURNSTILE_SECRET = os.getenv("TURNSTILE_SECRET", "")
TURNSTILE_HOSTNAMES = env_list("TURNSTILE_HOSTNAMES")
TURNSTILE_TEST_SECRET = "1x0000000000000000000000000000000AA"
PUBLIC_SITE_ORIGIN = os.getenv("PUBLIC_SITE_ORIGIN", "http://127.0.0.1:8000").rstrip("/")
TELEGRAM_BOT_TOKEN = os.getenv("TELEGRAM_BOT_TOKEN", "")
TELEGRAM_CHAT_ID = os.getenv("TELEGRAM_CHAT_ID", "")
TELEGRAM_RECRUITMENT_CHAT_ID = os.getenv("TELEGRAM_RECRUITMENT_CHAT_ID", "").strip()
RECRUITMENT_GENERAL_APPLICATIONS = os.getenv("RECRUITMENT_GENERAL_APPLICATIONS", "true").lower() == "true"
RECRUITMENT_RETENTION_DAYS = int(os.getenv("RECRUITMENT_RETENTION_DAYS", "180"))
if not 1 <= RECRUITMENT_RETENTION_DAYS <= 3650:
    raise ImproperlyConfigured("RECRUITMENT_RETENTION_DAYS must be between 1 and 3650.")
RECRUITMENT_RESUME_LIMIT_MIB = int(os.getenv("RECRUITMENT_RESUME_LIMIT_MIB", "5"))
if not 1 <= RECRUITMENT_RESUME_LIMIT_MIB <= 10:
    raise ImproperlyConfigured("RECRUITMENT_RESUME_LIMIT_MIB must be between 1 and 10.")
FRONTEND_EXPORT = BASE_DIR.parent / "out"
RECRUITMENT_FRONTEND_ORIGIN = os.getenv("RECRUITMENT_FRONTEND_ORIGIN", "").rstrip("/")
TRUST_PROXY_IP = False
# HTTPX logs full URLs, including the Telegram token. Log only sanitized delivery outcomes.
LOGGING = {
    "version": 1,
    "disable_existing_loggers": False,
    "handlers": {"console": {"class": "logging.StreamHandler"}, "null": {"class": "logging.NullHandler"}},
    "loggers": {
        "httpx": {"handlers": ["null"], "propagate": False},
        "httpcore": {"handlers": ["null"], "propagate": False},
        "leads": {"handlers": ["console"], "level": "INFO", "propagate": False},
    },
}
