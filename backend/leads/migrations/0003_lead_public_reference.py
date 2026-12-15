import secrets

from django.db import migrations, models


def backfill_public_references(apps, schema_editor):
    lead_model = apps.get_model("leads", "Lead")
    leads = lead_model.objects.using(schema_editor.connection.alias)
    alphabet = "23456789ABCDEFGHJKMNPQRSTUVWXYZ"
    allocated = set()
    pending = leads.filter(public_reference__isnull=True).order_by("pk").only("pk")
    while batch := list(pending[:500]):
        for lead in batch:
            while True:
                code = "".join(secrets.choice(alphabet) for _ in range(8))
                reference = f"FS-{code[:4]}-{code[4:]}"
                if reference not in allocated:
                    break
            allocated.add(reference)
            lead.public_reference = reference
        leads.bulk_update(batch, ["public_reference"])


class Migration(migrations.Migration):
    dependencies = [("leads", "0002_notificationjob_application_and_more")]

    operations = [
        migrations.AddField(
            model_name="lead",
            name="public_reference",
            field=models.CharField(editable=False, max_length=12, null=True, unique=True),
        ),
        migrations.RunPython(backfill_public_references, migrations.RunPython.noop),
        migrations.AlterField(
            model_name="lead",
            name="public_reference",
            field=models.CharField(editable=False, max_length=12, unique=True),
        ),
    ]
