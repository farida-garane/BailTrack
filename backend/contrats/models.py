from django.conf import settings
from django.db import models


class Contrat(models.Model):
    """Contrat de location : un locataire + un logement + loyer + délai de retard (CDC F4)."""

    proprietaire = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name="contrats",
    )
    locataire = models.ForeignKey(
        "locataires.Locataire",
        on_delete=models.CASCADE,
        related_name="contrats",
    )
    logement = models.ForeignKey(
        "logements.Logement",
        on_delete=models.CASCADE,
        related_name="contrats",
    )
    date_debut = models.DateField("date de début")
    date_fin = models.DateField("date de fin", null=True, blank=True)
    loyer_mensuel = models.DecimalField(
        "loyer mensuel", max_digits=12, decimal_places=0
    )
    delai_retard_jours = models.PositiveIntegerField(
        "délai de retard (jours)",
        help_text="Ex : 5 = le locataire est en retard à partir du 6 de chaque mois.",
    )
    date_creation = models.DateTimeField("date de création", auto_now_add=True)

    class Meta:
        verbose_name = "contrat"
        verbose_name_plural = "contrats"
        ordering = ["-date_debut", "id"]

    @property
    def est_actif(self):
        return self.date_fin is None

    def __str__(self):
        return f"{self.locataire} → {self.logement} ({self.date_debut})"
