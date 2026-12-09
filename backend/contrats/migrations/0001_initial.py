# Generated manually for the Contrat model.

import django.db.models.deletion
from django.conf import settings
from django.db import migrations, models


class Migration(migrations.Migration):

    initial = True

    dependencies = [
        ("comptes", "0001_initial"),
        ("locataires", "0001_initial"),
        ("logements", "0001_initial"),
    ]

    operations = [
        migrations.CreateModel(
            name="Contrat",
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
                ("date_debut", models.DateField(verbose_name="date de début")),
                ("date_fin", models.DateField(blank=True, null=True, verbose_name="date de fin")),
                (
                    "loyer_mensuel",
                    models.DecimalField(decimal_places=0, max_digits=12, verbose_name="loyer mensuel"),
                ),
                (
                    "delai_retard_jours",
                    models.PositiveIntegerField(
                        help_text="Ex : 5 = le locataire est en retard à partir du 6 de chaque mois.",
                        verbose_name="délai de retard (jours)",
                    ),
                ),
                ("date_creation", models.DateTimeField(auto_now_add=True, verbose_name="date de création")),
                (
                    "locataire",
                    models.ForeignKey(
                        on_delete=django.db.models.deletion.CASCADE,
                        related_name="contrats",
                        to="locataires.locataire",
                    ),
                ),
                (
                    "logement",
                    models.ForeignKey(
                        on_delete=django.db.models.deletion.CASCADE,
                        related_name="contrats",
                        to="logements.logement",
                    ),
                ),
                (
                    "proprietaire",
                    models.ForeignKey(
                        on_delete=django.db.models.deletion.CASCADE,
                        related_name="contrats",
                        to=settings.AUTH_USER_MODEL,
                    ),
                ),
            ],
            options={
                "verbose_name": "contrat",
                "verbose_name_plural": "contrats",
                "ordering": ["-date_debut", "id"],
            },
        ),
    ]
