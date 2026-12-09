from django.utils import timezone
from rest_framework import serializers

from contrats.models import Contrat

from .models import Paiement


class PaiementSerializer(serializers.ModelSerializer):
    contrat = serializers.PrimaryKeyRelatedField(queryset=Contrat.objects.all())
    locataire_nom = serializers.CharField(
        source="contrat.locataire.nom", read_only=True
    )
    logement_reference = serializers.CharField(
        source="contrat.logement.reference", read_only=True
    )
    date = serializers.DateField(default=timezone.localdate)

    class Meta:
        model = Paiement
        fields = [
            "id",
            "contrat",
            "locataire_nom",
            "logement_reference",
            "montant",
            "date",
            "moyen_paiement",
            "date_creation",
        ]
        read_only_fields = ["id", "date_creation"]
