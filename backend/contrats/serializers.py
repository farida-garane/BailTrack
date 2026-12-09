from rest_framework import serializers

from logements.models import Logement
from locataires.models import Locataire

from .models import Contrat


class ContratSerializer(serializers.ModelSerializer):
    locataire = serializers.PrimaryKeyRelatedField(queryset=Locataire.objects.all())
    logement = serializers.PrimaryKeyRelatedField(queryset=Logement.objects.all())
    locataire_nom = serializers.CharField(source="locataire.nom", read_only=True)
    logement_reference = serializers.CharField(
        source="logement.reference", read_only=True
    )

    class Meta:
        model = Contrat
        fields = [
            "id",
            "locataire",
            "logement",
            "locataire_nom",
            "logement_reference",
            "date_debut",
            "date_fin",
            "loyer_mensuel",
            "delai_retard_jours",
            "est_actif",
            "date_creation",
        ]
        read_only_fields = ["id", "date_fin", "est_actif", "date_creation"]
