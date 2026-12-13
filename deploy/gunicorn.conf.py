import os

bind = "127.0.0.1:8000"
workers = int(os.getenv("GUNICORN_WORKERS", "2"))
threads = 4
timeout = 30
graceful_timeout = 20
limit_request_line = 4096
limit_request_fields = 60
accesslog = "-"
errorlog = "-"
# Use the path, not the query string, to avoid recording admin searches or customer information.
access_log_format = '%(h)s "%(m)s %(U)s" %(s)s %(L)s'
forwarded_allow_ips = "127.0.0.1"
