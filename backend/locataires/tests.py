from django.contrib.auth import get_user_model
from django.test import TestCase
from rest_framework.test import APIClient

from .models import Locataire

Proprietaire = get_user_model()


class LocatairesAPITests(TestCase):
    def setUp(self):
        self.client = APIClient()
        self.proprio_a = Proprietaire.objects.create_user(
            nom="Proprio A", email="a@example.com", password="motdepasse123"
        )
        self.proprio_b = Proprietaire.objects.create_user(
            nom="Proprio B", email="b@example.com", password="motdepasse123"
        )
        self.locataire_a = Locataire.objects.create(
            proprietaire=self.proprio_a, nom="M. Kaboré", telephone="+22670000001"
        )
        self.client.force_authenticate(user=self.proprio_a)

    def test_liste_contient_uniquement_ses_locataires(self):
        response = self.client.get("/api/locataires/")
        self.assertEqual(response.status_code, 200)
        self.assertEqual(len(response.data["results"]), 1)
        self.assertEqual(response.data["results"][0]["nom"], "M. Kaboré")

    def test_isolation_proprietaires(self):
        """CDC §3.3 : le proprio B ne voit ni ne modifie le locataire de A."""
        self.client.force_authenticate(user=self.proprio_b)
        liste = self.client.get("/api/locataires/")
        self.assertEqual(len(liste.data["results"]), 0)

        detail = self.client.get(f"/api/locataires/{self.locataire_a.id}/")
        self.assertEqual(detail.status_code, 404)

        modif = self.client.patch(
            f"/api/locataires/{self.locataire_a.id}/", {"nom": "Hack"}, format="json"
        )
        self.assertEqual(modif.status_code, 404)

    def test_creation_rattache_au_proprietaire_connecte(self):
        response = self.client.post(
            "/api/locataires/",
            {"nom": "Mme Sawadogo", "telephone": "+22670000002"},
            format="json",
        )
        self.assertEqual(response.status_code, 201)
        locataire = Locataire.objects.get(id=response.data["id"])
        self.assertEqual(locataire.proprietaire, self.proprio_a)
