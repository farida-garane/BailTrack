from django.contrib import admin
from django.urls import include, path

from paiements.views import RecuPDFView, RetardsView, TableauDeBordView

urlpatterns = [
    path("admin/", admin.site.urls),
    path("api/comptes/", include("comptes.urls")),
    path("api/logements/", include("logements.urls")),
    path("api/locataires/", include("locataires.urls")),
    path("api/contrats/", include("contrats.urls")),
    path("api/paiements/", include("paiements.urls")),
    path("api/recus/<int:paiement_id>/", RecuPDFView.as_view(), name="recu-pdf"),
    path("api/retards/", RetardsView.as_view(), name="retards"),
    path("api/tableau-de-bord/", TableauDeBordView.as_view(), name="tableau-de-bord"),
]
