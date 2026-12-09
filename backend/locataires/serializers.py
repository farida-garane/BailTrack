from rest_framework import serializers

from .models import Locataire


class LocataireSerializer(serializers.ModelSerializer):
    """Inclut les contrats et paiements du locataire (CDC F3)."""

    contrats = serializers.SerializerMethodField()
    paiements = serializers.SerializerMethodField()

    class Meta:
        model = Locataire
        fields = ["id", "nom", "telephone", "contrats", "paiements", "date_creation"]
        read_only_fields = ["id", "contrats", "paiements", "date_creation"]

    def get_contrats(self, locataire):
        try:
            from contrats.models import Contrat
        except ImportError:
            return []

        return list(
            Contrat.objects.filter(locataire=locataire).values(
                "id", "logement__reference", "date_debut", "date_fin", "loyer_mensuel"
            )
        )

    def get_paiements(self, locataire):
        try:
            from paiements.models import Paiement
        except ImportError:
            return []

        return list(
            Paiement.objects.filter(contrat__locataire=locataire).values(
                "id", "montant", "date", "moyen_paiement", "contrat__logement__reference"
            )
        )
