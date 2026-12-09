from rest_framework import serializers

from .models import Logement


class LogementSerializer(serializers.ModelSerializer):
    """Le propriétaire est toujours déduit du token JWT, jamais du client."""

    class Meta:
        model = Logement
        fields = [
            "id",
            "reference",
            "adresse",
            "loyer_mensuel",
            "statut",
            "date_creation",
        ]
        read_only_fields = ["id", "statut", "date_creation"]
