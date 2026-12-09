from django.contrib.auth import get_user_model
from rest_framework import serializers
from rest_framework_simplejwt.serializers import TokenObtainPairSerializer

Proprietaire = get_user_model()


class InscriptionSerializer(serializers.ModelSerializer):
    """Création d'un compte propriétaire (CDC F1 : nom, email/téléphone, mot de passe)."""

    password = serializers.CharField(write_only=True, min_length=8)
    password_confirm = serializers.CharField(write_only=True)

    class Meta:
        model = Proprietaire
        fields = ["nom", "email", "telephone", "password", "password_confirm"]

    def validate(self, attrs):
        if attrs["password"] != attrs["password_confirm"]:
            raise serializers.ValidationError(
                {"password_confirm": "Les deux mots de passe ne correspondent pas."}
            )
        return attrs

    def create(self, validated_data):
        validated_data.pop("password_confirm")
        return Proprietaire.objects.create_user(**validated_data)


class ProfilSerializer(serializers.ModelSerializer):
    class Meta:
        model = Proprietaire
        fields = ["id", "nom", "email", "telephone", "date_joined"]
        read_only_fields = ["id", "date_joined"]


class JetonSerializer(TokenObtainPairSerializer):
    """Login JWT : accepte l'email OU le téléphone comme identifiant."""

    username_field = Proprietaire.USERNAME_FIELD

    def validate(self, attrs):
        identifiant = attrs.get(self.username_field)
        if identifiant and "@" not in identifiant:
            try:
                proprietaire = Proprietaire.objects.get(telephone=identifiant)
                attrs[self.username_field] = proprietaire.email
            except Proprietaire.DoesNotExist:
                pass
        return super().validate(attrs)
