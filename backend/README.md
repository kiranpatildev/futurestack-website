# FutureStack lead backend

The public Next.js export and Django are independent. The contact form sends one JSON request. Django saves the lead, activity entry and Telegram job in a single PostgreSQL transaction. The worker delivers jobs separately, and Django Admin is the CRM. Product demos continue to use sample data in the browser.

## Local development

From the repository root:

~~~sh
python -m venv backend/.venv
# POSIX
source backend/.venv/bin/activate
# PowerShell equivalent
# .\backend\.venv\Scripts\Activate.ps1
python -m pip install -r backend/requirements.txt
python backend/manage.py migrate
python backend/manage.py createsuperuser
python backend/manage.py runserver 127.0.0.1:8000
~~~

In a second terminal run `npm ci` and `npm run dev`. The Next.js development server defaults to the Django API at `http://127.0.0.1:8000`. Use the public sample values in the root `.env.example` if building the static frontend for a local API. Add the chosen frontend origin to `CORS_ALLOWED_ORIGINS` when serving it on a different port. Django Admin is at [localhost:8000/admin/](http://127.0.0.1:8000/admin/).

The default development database is SQLite. To use PostgreSQL locally, create a PostgreSQL database at the configured host and copy `backend/.env.example` to `backend/.env`. Set the `DB_*` values, then run the migrations. PostgreSQL is required for the notification worker and concurrency tests. The local site key and secret are Cloudflare’s official invisible test credentials. [Turnstile test credentials](https://developers.cloudflare.com/turnstile/troubleshooting/testing/)

~~~sh
python backend/manage.py test leads
python backend/manage.py makemigrations --check --dry-run
~~~

The test suite mocks Telegram and Turnstile. With PostgreSQL, it also runs concurrent duplicate-submission and notification-claim tests. The database user needs permission to create a test database. For a local notification smoke test with a private test group, set the Telegram environment values and run `python backend/manage.py send_telegram_notifications --once`.

## API contract

| Method | Path | Purpose |
| --- | --- | --- |
| POST | `/api/v1/enquiries/` | Submit a general or product enquiry |
| POST | `/api/v1/demo-requests/` | Request a demo |
| GET | `/api/v1/health/` | Check that the lead database is reachable |

Send JSON with `name`, `organization`, `email`, `phone`, `interest`, `message`, `website`, and `turnstile_token`. Phone, interest, and the empty honeypot field `website` are optional. The interest slug must come from `shared/lead-topics.json`. Send a random UUIDv4 in the `Idempotency-Key` header and reuse it for retries of the same submission. Use a fresh Turnstile token for every attempt, with widget action `enquiry` or `demo` for the matching endpoint.

A new lead returns HTTP 201. A successful replay of the same key and payload returns HTTP 200 with the same reference. Reusing a key for a different submission returns HTTP 409. Field errors return HTTP 400 and may include `error.fields`. Rate limiting returns HTTP 429. Unavailable dependencies return HTTP 503. Public responses never include submitted contact details.

~~~json
{"ok":true,"data":{"reference":"FS-<reference>"}}
~~~

~~~json
{"ok":false,"error":{"code":"invalid_input","message":"Check the highlighted fields.","fields":{"email":["Enter a valid email address."]}}}
~~~

## FutureStack Console

Open `/admin/` with an existing Django staff account. The overview links to filtered records in workspaces the account can view. Enquiries in progress are contacted, scheduled for a demo, at proposal, or negotiating. Applications awaiting review have New status. Active job openings use the same deadline rule as the public job listing. Notification totals reflect the same lead and recruitment permissions as the notification list.

The Console uses Django's existing admin routes, forms, actions and permission model. Candidates' PDFs are opened from private, permission-checked downloads. For a Console-only release on the VPS, run `python backend/manage.py collectstatic --noinput` using the existing deployment environment, then restart `futurestack-web`. The stylesheet, logo and font are served under the existing `/django-static/` location. This release has no database migrations, new settings, or frontend build step.

To run the Console regression tests locally, use `python backend/manage.py test futurestack.console`. Include `leads recruitment` to exercise the existing operational workflows.

Give staff model permissions through a Django group. Use `view_lead` for read-only access and `change_lead` for assignment, follow-ups and status updates. Add `view_leadnote`, `add_leadnote`, and `view_leadactivity` as appropriate. Give `export_lead` only to users authorized to download customer information. CSV export escapes cells that spreadsheet apps could interpret as formulas. For Telegram operations, combine `view_notificationjob` with `retry_notificationjob` for users authorized to requeue failures. Manage user accounts and groups separately through Django’s built-in admin.

Reserve Django’s user and group management permissions for administrators authorized to grant full site access.

Notes and activity are append-only through Django Admin. The queue processes one locked job at a time per worker using `SELECT … FOR UPDATE SKIP LOCKED`. Transient failures use exponential backoff, with Telegram’s retry delay honored on a 429. The worker gives up after eight attempts or a permanent error. Telegram delivery is at least once. A crash between Telegram accepting the message and PostgreSQL committing its delivery record can produce a second alert for the same reference. [Telegram Bot API](https://core.telegram.org/bots/api)

## Ubuntu deployment

The provided templates assume the repository lives at `/srv/futurestack`, with a dedicated `futurestack` service account. Install PostgreSQL, Nginx, Python 3.12 or later, Python venv support, and Node.js supported by the frontend. Create a PostgreSQL application database and a non-superuser login that owns it. Keep PostgreSQL on a private interface, and keep Gunicorn listening on loopback.

1. Put production settings from `backend/.env.example` in `/etc/futurestack/backend.env` with owner `root:futurestack` and mode `0640`. Set a strong `DJANGO_SECRET_KEY`, the explicit `DJANGO_ALLOWED_HOSTS`, the HTTPS `PUBLIC_SITE_ORIGIN`, PostgreSQL credentials and the production Turnstile settings. Set the bot token and private group chat ID for the worker. Leave CORS and CSRF trusted origins empty on a same-origin deployment. Use `DB_SSLMODE=verify-full` and configure trusted CA roots if the database is remote.
2. Build the frontend from the repository root using `npm ci` and `npm run build` with `NEXT_PUBLIC_API_ORIGIN` empty and `NEXT_PUBLIC_TURNSTILE_SITE_KEY` set to the production public site key. Next.js embeds both settings at build time. The result is served from `/srv/futurestack/out`.
3. Create `backend/.venv` and install `backend/requirements.txt`. In a deployment shell export the protected settings file and set `DJANGO_SETTINGS_MODULE=futurestack.settings.production`. Use the virtual environment’s Python to run `backend/manage.py migrate`, `backend/manage.py collectstatic --noinput`, `backend/manage.py createsuperuser`, and `backend/manage.py check --deploy`. The deployment account needs write access to the checkout and static output. The service user needs read access to these files.
4. Install `deploy/systemd/futurestack-web.service` and `deploy/systemd/futurestack-telegram.service` in `/etc/systemd/system/`. Reload systemd and run `systemctl enable --now futurestack-web futurestack-telegram`. Use `journalctl -u futurestack-web -u futurestack-telegram` to inspect service logs.
5. Copy the Nginx proxy snippet to `/etc/nginx/snippets/futurestack-proxy.conf`. Replace the example host and certificate paths in `deploy/nginx/futurestack.conf`, install it in `sites-available`, and enable it. Install a valid origin certificate, run `nginx -t`, and reload Nginx. Use Cloudflare Full (strict) TLS. Set Nginx real IP handling to trust Cloudflare’s published proxy ranges using `set_real_ip_from` and `real_ip_header CF-Connecting-IP`. Keep the allowlist current. The proxy overwrites the forwarded headers that Django trusts. [Cloudflare original visitor IP configuration](https://developers.cloudflare.com/support/troubleshooting/restoring-visitor-ips/restoring-original-visitor-ips/)
6. Check `/api/v1/health/` and `/admin/`. Submit a clearly labeled test enquiry and demo request, then confirm the lead, its Telegram delivery record and the private group alert. Verify the admin link from an authorized account. Review the contact-form privacy notice and complete the organization’s broader privacy and retention policy before accepting real enquiries.

HSTS applies to the configured website. Django’s deployment check reports `W005` and `W021` for optional subdomain enforcement and browser preloading. Evaluate both across the real domain before enabling them in Django and Nginx. [Django deployment checklist](https://docs.djangoproject.com/en/5.2/howto/deployment/checklist/)

### Telegram and Turnstile setup

Create a Telegram bot with BotFather. Add it to the private FutureStack group with permission to post, send a command in that group, and read the corresponding `message.chat.id` using the Bot API’s `getUpdates` method (for a bot configured without a webhook). Use a private shell and keep the token out of URLs shared with other people, shell history, application logs and screenshots. Store only the private values in the service environment file. [Telegram Bot API](https://core.telegram.org/bots/api)

Create an **Invisible** Turnstile widget and allow only the website hostnames. Configure the public site key in the frontend build and configure `TURNSTILE_SECRET` and `TURNSTILE_HOSTNAMES` in Django. The form loads the widget only on submit. Include Cloudflare’s privacy addendum link in the site privacy policy. [Cloudflare widget setup](https://developers.cloudflare.com/turnstile/concepts/widget/)

## Recruitment

Run the Django migrations and deploy the updated Nginx configuration before publishing recruitment. Only the application endpoint accepts a larger request body. The other API endpoints keep their 32 KiB limit.

- In Django Admin, create a **Job** as a draft, enter the approved job details and set its status to **Open**. Django serves `/careers/roles/<slug>/` as HTML with a unique title and canonical URL. It serves the active role sitemap at `/careers-sitemap.xml`. Drafts, closed roles and positions past their deadline leave the listing and stop accepting new applications. Jobs publish without a frontend rebuild. The normal `npm run build` generates `out/career-chrome.json` from the shared website header, footer and styles for Django to reuse.
- Give recruiters only the permissions they need. `view_candidateapplication` grants application access, `change_candidateapplication` grants status updates, `view_candidatenote` and `add_candidatenote` grant note access, and `download_resume` separately authorizes the private PDF download. The PDF is stored in PostgreSQL and served as an attachment through Django Admin. `RECRUITMENT_RESUME_LIMIT_MIB` defaults to 5 and supports 1–10 MiB. File signatures and cross-reference structure are checked. Scan downloads before review, since the site has no malware scanner.
- `/careers/apply/` accepts expressions of interest even when no jobs are published. The **Recruitment settings** record in Django Admin controls whether intake is open. Give the responsible recruiter permission to add and change this record. A saved record supersedes `RECRUITMENT_GENERAL_APPLICATIONS`, which defaults to `true`. The Candidate applications list filters by department, employment preference and status for both general and job-specific applications.
- Set `RECRUITMENT_RETENTION_DAYS` before intake. Its default is 180 and the setting applies to new applications. The Telegram worker removes expired applications and related records during maintenance. If the worker is disabled, schedule `python backend/manage.py purge_expired_applications` daily. Align backups and recruiter download handling with the approved retention schedule. Verify the public recruitment notice before accepting real applications.
- Set `TELEGRAM_RECRUITMENT_CHAT_ID` in the protected service environment and grant the existing bot access to that private chat. Recruitment uses the same token and worker. Alerts contain only a reference, the role or application type, the submission time and an admin link. Without a recruitment chat ID, those alerts stay queued while lead alerts continue. Restart the Telegram service when changing chat settings.
- Verify `/api/v1/recruitment/jobs/`, an open position and a sample application with a synthetic PDF after deployment. Check the applicant reference, recruiter permissions and alert routing before opening intake. Development can use the existing Cloudflare test widget and a temporary test database.

For a same-origin local preview, run the Django development server, leave `RECRUITMENT_FRONTEND_ORIGIN` blank and set `PREVIEW_API_ORIGIN=http://127.0.0.1:8000` when running `npm run preview`. With no site key configured, loopback previews use Cloudflare’s test widget and Django development settings supply the matching test secret. Public deployments use the configured production key pair. [Cloudflare test keys](https://developers.cloudflare.com/turnstile/troubleshooting/testing/)

### Back up and restore

Use an account authorized to back up the database and keep backups encrypted and access-controlled. Store them outside the public web root. Prefer a protected PostgreSQL password file over passwords in the command line.

~~~sh
pg_dump --format=custom --file=/secure-backups/futurestack.dump futurestack
createdb futurestack_restore
pg_restore --exit-on-error --single-transaction --no-owner --dbname=futurestack_restore /secure-backups/futurestack.dump
~~~

Restore and validate into a separate database first. For production recovery, stop both services and identify queued jobs that may have already been delivered after the backup. Verify data and settings before switching the application to the restored database and restarting the worker. Protect backups and CSV exports with the same access restrictions as the lead database.
