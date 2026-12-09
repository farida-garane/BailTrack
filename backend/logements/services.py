from django.core.exceptions import ValidationError

from .models import Logement


def creer_logement(proprietaire, reference, adresse="", loyer_mensuel=0):
    """Règle métier F2 : un logement naît toujours « libre »."""
    return Logement.objects.create(
        proprietaire=proprietaire,
        reference=reference,
        adresse=adresse,
        loyer_mensuel=loyer_mensuel,
        statut=Logement.Statut.LIBRE,
    )


def supprimer_logement(logement):
    """Un logement occupé par un contrat actif ne peut pas être supprimé."""
    from contrats.models import Contrat

    if Contrat.objects.filter(
        logement=logement, date_fin__isnull=True
    ).exists():
        raise ValidationError(
            "Impossible de supprimer un logement ayant un contrat actif."
        )
    logement.delete()
