from rest_framework import viewsets

from .models import Logement
from .serializers import LogementSerializer
from .services import supprimer_logement


class LogementViewSet(viewsets.ModelViewSet):
    """CRUD /api/logements/ — isolé par propriétaire (CDC §3.3)."""

    serializer_class = LogementSerializer

    def get_queryset(self):
        return Logement.objects.filter(proprietaire=self.request.user)

    def perform_create(self, serializer):
        serializer.save(proprietaire=self.request.user)

    def perform_destroy(self, instance):
        supprimer_logement(instance)
