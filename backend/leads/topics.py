import json
from pathlib import Path

TOPICS = json.loads(
    (Path(__file__).resolve().parents[2] / "shared" / "lead-topics.json").read_text(encoding="utf-8")
)
TOPIC_CHOICES = [("", "General enquiry"), *TOPICS.items()]
