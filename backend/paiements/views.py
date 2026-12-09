from django.http import HttpResponse
from django.shortcuts import get_object_or_404
from rest_framework import mixins, status, viewsets
from rest_framework.response import Response
from rest_framework.views import APIView

from .models import Paiement
from .serializers import PaiementSerializer
from .services import (
    calculer_retards,
    creer_paiement,
    generer_recu_pdf,
    tableau_de_bord,
)


class PaiementViewSet(
    mixins.CreateModelMixin,
    mixins.ListModelMixin,
    mixins.RetrieveModelMixin,
    viewsets.GenericViewSet,
):
    """POST/GET /api/paiements/ — historique filtrable par contrat ou locataire (CDC F5)."""

    serializer_class = PaiementSerializer

    def get_queryset(self):
        qs = Paiement.objects.filter(proprietaire=self.request.user).select_related(
            "contrat__locataire", "contrat__logement"
        )
        contrat_id = self.request.query_params.get("contrat")
        locataire_id = self.request.query_params.get("locataire")
        if contrat_id:
            qs = qs.filter(contrat_id=contrat_id)
        if locataire_id:
            qs = qs.filter(contrat__locataire_id=locataire_id)
        return qs

    def perform_create(self, serializer):
        serializer.instance = creer_paiement(
            proprietaire=self.request.user,
            contrat=serializer.validated_data["contrat"],
            montant=serializer.validated_data["montant"],
            date_paiement=serializer.validated_data["date"],
            moyen_paiement=serializer.validated_data["moyen_paiement"],
        )


class RetardsView(APIView):
    """GET /api/retards/ — locataires en retard (CDC F6)."""

    def get(self, request):
        return Response(calculer_retards(request.user))


class TableauDeBordView(APIView):
    """GET /api/tableau-de-bord/ — statistiques du propriétaire (CDC F8)."""

    def get(self, request):
        return Response(tableau_de_bord(request.user))


class RecuPDFView(APIView):
    """GET /api/recus/{paiement_id}/ — reçu PDF à remettre au locataire (CDC F7)."""

    def get(self, request, paiement_id):
        paiement = get_object_or_404(
            Paiement.objects.select_related(
                "contrat__locataire", "contrat__logement", "proprietaire"
            ),
            id=paiement_id,
            proprietaire=request.user,
        )
        pdf = generer_recu_pdf(paiement)
        reponse = HttpResponse(pdf, content_type="application/pdf")
        reponse["Content-Disposition"] = (
            f'attachment; filename="recu-paiement-{paiement.id}.pdf"'
        )
        return reponse
