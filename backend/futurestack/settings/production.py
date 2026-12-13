from urllib.parse import urlsplit

from .base import *  # noqa: F403

DEBUG = False
SECRET_KEY = required("DJANGO_SECRET_KEY")  # noqa: F405
if len(SECRET_KEY) < 50 or len(set(SECRET_KEY)) < 5:
    raise ImproperlyConfigured("Use a strong, randomly generated DJANGO_SECRET_KEY")  # noqa: F405
ALLOWED_HOSTS = env_list("DJANGO_ALLOWED_HOSTS")  # noqa: F405
if not ALLOWED_HOSTS or "*" in ALLOWED_HOSTS:
    raise ImproperlyConfigured("List the production hostnames in DJANGO_ALLOWED_HOSTS")  # noqa: F405
TURNSTILE_SECRET = required("TURNSTILE_SECRET")  # noqa: F405
if not TURNSTILE_HOSTNAMES or TURNSTILE_SECRET.endswith("0000000000000AA"):  # noqa: F405
    raise ImproperlyConfigured("Configure the production Turnstile secret and hostnames")  # noqa: F405
PUBLIC_SITE_ORIGIN = required("PUBLIC_SITE_ORIGIN").rstrip("/")  # noqa: F405
origin = urlsplit(PUBLIC_SITE_ORIGIN)
if (
    origin.scheme != "https" or not origin.hostname
    or origin.path or origin.query or origin.fragment or origin.username is not None
):
    raise ImproperlyConfigured("PUBLIC_SITE_ORIGIN must be an HTTPS origin without a path")  # noqa: F405

DATABASES = {"default": postgres()}  # noqa: F405
TRUST_PROXY_IP = True
SECURE_PROXY_SSL_HEADER = ("HTTP_X_FORWARDED_PROTO", "https")
SECURE_SSL_REDIRECT = True
SECURE_HSTS_SECONDS = 31536000
SESSION_COOKIE_SECURE = True
CSRF_COOKIE_SECURE = True
SESSION_COOKIE_AGE = 8 * 60 * 60
SESSION_EXPIRE_AT_BROWSER_CLOSE = True
