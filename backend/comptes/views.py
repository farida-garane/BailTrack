from rest_framework import generics, permissions, status
from rest_framework.response import Response
from rest_framework_simplejwt.views import TokenObtainPairView

from .serializers import InscriptionSerializer, JetonSerializer, ProfilSerializer


class InscriptionView(generics.CreateAPIView):
    """POST /api/comptes/inscription/ — création de compte (public)."""

    serializer_class = InscriptionSerializer
    permission_classes = [permissions.AllowAny]

    def create(self, request, *args, **kwargs):
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        proprietaire = serializer.save()
        return Response(
            {
                "message": "Compte créé avec succès.",
                "proprietaire": ProfilSerializer(proprietaire).data,
            },
            status=status.HTTP_201_CREATED,
        )


class ConnexionView(TokenObtainPairView):
    """POST /api/comptes/connexion/ — login JWT (email ou téléphone)."""

    serializer_class = JetonSerializer
    permission_classes = [permissions.AllowAny]


class ProfilView(generics.RetrieveUpdateAPIView):
    """GET/PATCH /api/comptes/profil/ — profil du propriétaire connecté."""

    serializer_class = ProfilSerializer

    def get_object(self):
        return self.request.user
