from .models import Locataire


def creer_locataire(proprietaire, nom, telephone=""):
    """Règle métier F3 : un locataire appartient toujours à un propriétaire."""
    return Locataire.objects.create(
        proprietaire=proprietaire,
        nom=nom,
        telephone=telephone,
    )
