from rest_framework import status, viewsets
from rest_framework.decorators import action
from rest_framework.response import Response

from .models import Contrat
from .serializers import ContratSerializer
from .services import creer_contrat, terminer_contrat


class ContratViewSet(viewsets.ModelViewSet):
    """CRUD /api/contrats/ — isolé par propriétaire (CDC §3.3)."""

    serializer_class = ContratSerializer

    def get_queryset(self):
        return (
            Contrat.objects.filter(proprietaire=self.request.user)
            .select_related("locataire", "logement")
        )

    def perform_create(self, serializer):
        serializer.instance = creer_contrat(
            proprietaire=self.request.user,
            locataire=serializer.validated_data["locataire"],
            logement=serializer.validated_data["logement"],
            date_debut=serializer.validated_data["date_debut"],
            loyer_mensuel=serializer.validated_data["loyer_mensuel"],
            delai_retard_jours=serializer.validated_data["delai_retard_jours"],
        )

    @action(detail=True, methods=["post"])
    def terminer(self, request, pk=None):
        """POST /api/contrats/{id}/terminer/ — fin du contrat, logement libre."""
        contrat = self.get_object()
        terminer_contrat(contrat)
        return Response(ContratSerializer(contrat).data, status=status.HTTP_200_OK)
