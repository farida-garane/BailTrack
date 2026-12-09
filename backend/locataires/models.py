from django.conf import settings
from django.db import models


class Locataire(models.Model):
    """Fiche locataire d'un propriétaire (CDC F3)."""

    proprietaire = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name="locataires",
    )
    nom = models.CharField("nom", max_length=150)
    telephone = models.CharField("téléphone", max_length=20, blank=True)
    date_creation = models.DateTimeField("date de création", auto_now_add=True)

    class Meta:
        verbose_name = "locataire"
        verbose_name_plural = "locataires"
        ordering = ["nom"]

    def __str__(self):
        return f"{self.nom} ({self.telephone})"
