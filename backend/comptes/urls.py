from django.urls import path
from rest_framework_simplejwt.views import TokenRefreshView

from .views import ConnexionView, InscriptionView, ProfilView

urlpatterns = [
    path("inscription/", InscriptionView.as_view(), name="inscription"),
    path("connexion/", ConnexionView.as_view(), name="connexion"),
    path("jeton/actualiser/", TokenRefreshView.as_view(), name="jeton-actualiser"),
    path("profil/", ProfilView.as_view(), name="profil"),
]
