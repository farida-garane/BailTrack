from django.contrib.auth import get_user_model

Proprietaire = get_user_model()


def creer_proprietaire(nom, email, telephone="", password=None):
    """Règle métier F1 : un email correspond à un seul compte propriétaire."""
    return Proprietaire.objects.create_user(
        nom=nom,
        email=email,
        telephone=telephone,
        password=password,
    )
