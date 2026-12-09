# Generated manually for the Logement model.

import django.db.models.deletion
from django.conf import settings
from django.db import migrations, models


class Migration(migrations.Migration):

    initial = True

    dependencies = [
        ("comptes", "0001_initial"),
    ]

    operations = [
        migrations.CreateModel(
            name="Logement",
            fields=[
                (
                    "id",
                    models.BigAutoField(
                        auto_created=True,
                        primary_key=True,
                        serialize=False,
                        verbose_name="ID",
                    ),
                ),
                ("reference", models.CharField(max_length=100, verbose_name="référence")),
                ("adresse", models.CharField(blank=True, max_length=255, verbose_name="adresse ou quartier")),
                (
                    "loyer_mensuel",
                    models.DecimalField(decimal_places=0, max_digits=12, verbose_name="loyer mensuel"),
                ),
                (
                    "statut",
                    models.CharField(
                        choices=[("libre", "Libre"), ("occupe", "Occupé")],
                        default="libre",
                        max_length=10,
                        verbose_name="statut",
                    ),
                ),
                (
                    "date_creation",
                    models.DateTimeField(auto_now_add=True, verbose_name="date de création"),
                ),
                (
                    "proprietaire",
                    models.ForeignKey(
                        on_delete=django.db.models.deletion.CASCADE,
                        related_name="logements",
                        to=settings.AUTH_USER_MODEL,
                    ),
                ),
            ],
            options={
                "verbose_name": "logement",
                "verbose_name_plural": "logements",
                "ordering": ["reference"],
            },
        ),
    ]
