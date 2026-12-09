from rest_framework import viewsets

from .models import Locataire
from .serializers import LocataireSerializer


class LocataireViewSet(viewsets.ModelViewSet):
    """CRUD /api/locataires/ — isolé par propriétaire (CDC §3.3)."""

    serializer_class = LocataireSerializer

    def get_queryset(self):
        return Locataire.objects.filter(proprietaire=self.request.user)

    def perform_create(self, serializer):
        serializer.save(proprietaire=self.request.user)
