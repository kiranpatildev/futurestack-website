import os

from .base import *  # noqa: F403

DEBUG = True
SECRET_KEY = os.getenv("DJANGO_SECRET_KEY", "development-only-futurestack-key")
ALLOWED_HOSTS = env_list("DJANGO_ALLOWED_HOSTS", "localhost,127.0.0.1,[::1]")  # noqa: F405
CORS_ALLOWED_ORIGINS = env_list("CORS_ALLOWED_ORIGINS", "http://localhost:3000,http://127.0.0.1:3000")  # noqa: F405
TURNSTILE_SECRET = TURNSTILE_SECRET or TURNSTILE_TEST_SECRET  # noqa: F405
RECRUITMENT_FRONTEND_ORIGIN = os.getenv("RECRUITMENT_FRONTEND_ORIGIN", "http://127.0.0.1:3000").rstrip("/")
DATABASES = {"default": postgres() if os.getenv("DB_NAME") else {  # noqa: F405
    "ENGINE": "django.db.backends.sqlite3", "NAME": BASE_DIR / "db.sqlite3",  # noqa: F405
}}
