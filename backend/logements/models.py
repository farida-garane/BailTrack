from django.conf import settings
from django.db import models


class Logement(models.Model):
    """Fiche logement d'un propriétaire (CDC F2)."""

    class Statut(models.TextChoices):
        LIBRE = "libre", "Libre"
        OCCUPE = "occupe", "Occupé"

    proprietaire = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name="logements",
    )
    reference = models.CharField("référence", max_length=100)
    adresse = models.CharField("adresse ou quartier", max_length=255, blank=True)
    loyer_mensuel = models.DecimalField(
        "loyer mensuel", max_digits=12, decimal_places=0
    )
    statut = models.CharField(
        "statut", max_length=10, choices=Statut.choices, default=Statut.LIBRE
    )
    date_creation = models.DateTimeField("date de création", auto_now_add=True)

    class Meta:
        verbose_name = "logement"
        verbose_name_plural = "logements"
        ordering = ["reference"]

    def __str__(self):
        return f"{self.reference} ({self.get_statut_display()})"
