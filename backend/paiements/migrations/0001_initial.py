# Generated manually for the Paiement model.

import django.db.models.deletion
from django.conf import settings
from django.db import migrations, models


class Migration(migrations.Migration):

    initial = True

    dependencies = [
        ("comptes", "0001_initial"),
        ("contrats", "0001_initial"),
    ]

    operations = [
        migrations.CreateModel(
            name="Paiement",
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
                ("montant", models.DecimalField(decimal_places=0, max_digits=12, verbose_name="montant")),
                ("date", models.DateField(verbose_name="date du paiement")),
                (
                    "moyen_paiement",
                    models.CharField(
                        choices=[
                            ("orange_money", "Orange Money"),
                            ("moov_money", "Moov Money"),
                            ("wave", "Wave"),
                            ("virement", "Virement"),
                            ("especes", "Espèces"),
                        ],
                        max_length=20,
                        verbose_name="moyen de paiement",
                    ),
                ),
                ("date_creation", models.DateTimeField(auto_now_add=True, verbose_name="date de création")),
                (
                    "contrat",
                    models.ForeignKey(
                        on_delete=django.db.models.deletion.CASCADE,
                        related_name="paiements",
                        to="contrats.contrat",
                    ),
                ),
                (
                    "proprietaire",
                    models.ForeignKey(
                        on_delete=django.db.models.deletion.CASCADE,
                        related_name="paiements",
                        to=settings.AUTH_USER_MODEL,
                    ),
                ),
            ],
            options={
                "verbose_name": "paiement",
                "verbose_name_plural": "paiements",
                "ordering": ["-date", "-id"],
            },
        ),
    ]
