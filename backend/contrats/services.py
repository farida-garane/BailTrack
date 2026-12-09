from django.utils import timezone
from rest_framework.exceptions import ValidationError

from logements.models import Logement
from locataires.models import Locataire

from .models import Contrat


def creer_contrat(
    proprietaire,
    locataire,
    logement,
    date_debut,
    loyer_mensuel,
    delai_retard_jours,
):
    """Règles métier F4 :
    - locataire et logement doivent appartenir au propriétaire ;
    - le logement doit être libre ;
    - un logement occupé devient « occupe ».
    """
    if locataire.proprietaire_id != proprietaire.id:
        raise ValidationError({"locataire": "Ce locataire n'appartient pas à ce compte."})
    if logement.proprietaire_id != proprietaire.id:
        raise ValidationError({"logement": "Ce logement n'appartient pas à ce compte."})
    if logement.statut == Logement.Statut.OCCUPE or Contrat.objects.filter(
        logement=logement, date_fin__isnull=True
    ).exists():
        raise ValidationError({"logement": "Ce logement est déjà occupé."})

    contrat = Contrat.objects.create(
        proprietaire=proprietaire,
        locataire=locataire,
        logement=logement,
        date_debut=date_debut,
        loyer_mensuel=loyer_mensuel,
        delai_retard_jours=delai_retard_jours,
    )
    logement.statut = Logement.Statut.OCCUPE
    logement.save(update_fields=["statut"])
    return contrat


def terminer_contrat(contrat):
    """Met fin au contrat : le logement redevient libre (CDC F4)."""
    if not contrat.est_actif:
        raise ValidationError("Ce contrat est déjà terminé.")
    contrat.date_fin = timezone.localdate()
    contrat.save(update_fields=["date_fin"])
    contrat.logement.statut = Logement.Statut.LIBRE
    contrat.logement.save(update_fields=["statut"])
    return contrat
