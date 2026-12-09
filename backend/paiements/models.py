from django.conf import settings
from django.db import models


class Paiement(models.Model):
    """Paiement de loyer rattaché à un contrat (CDC F5)."""

    class MoyenPaiement(models.TextChoices):
        ORANGE_MONEY = "orange_money", "Orange Money"
        MOOV_MONEY = "moov_money", "Moov Money"
        WAVE = "wave", "Wave"
        VIREMENT = "virement", "Virement"
        ESPECES = "especes", "Espèces"

    proprietaire = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name="paiements",
    )
    contrat = models.ForeignKey(
        "contrats.Contrat",
        on_delete=models.CASCADE,
        related_name="paiements",
    )
    montant = models.DecimalField("montant", max_digits=12, decimal_places=0)
    date = models.DateField("date du paiement")
    moyen_paiement = models.CharField(
        "moyen de paiement",
        max_length=20,
        choices=MoyenPaiement.choices,
    )
    date_creation = models.DateTimeField("date de création", auto_now_add=True)

    class Meta:
        verbose_name = "paiement"
        verbose_name_plural = "paiements"
        ordering = ["-date", "-id"]

    def __str__(self):
        return f"{self.montant} FCFA — {self.contrat} ({self.date})"
