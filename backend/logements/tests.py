from django.contrib.auth import get_user_model
from django.test import TestCase
from rest_framework.test import APIClient

from .models import Logement

Proprietaire = get_user_model()


class LogementsAPITests(TestCase):
    def setUp(self):
        self.client = APIClient()
        self.proprio_a = Proprietaire.objects.create_user(
            nom="Proprio A", email="a@example.com", password="motdepasse123"
        )
        self.proprio_b = Proprietaire.objects.create_user(
            nom="Proprio B", email="b@example.com", password="motdepasse123"
        )
        self.logement_a = Logement.objects.create(
            proprietaire=self.proprio_a,
            reference="Maison Zogona",
            adresse="Zogona",
            loyer_mensuel=75000,
        )
        self.client.force_authenticate(user=self.proprio_a)

    def test_liste_contient_uniquement_ses_logements(self):
        response = self.client.get("/api/logements/")
        self.assertEqual(response.status_code, 200)
        self.assertEqual(len(response.data["results"]), 1)
        self.assertEqual(response.data["results"][0]["reference"], "Maison Zogona")

    def test_isolation_proprietaires(self):
        """CDC §3.3 : le proprio B ne voit ni ne modifie le logement de A."""
        self.client.force_authenticate(user=self.proprio_b)
        liste = self.client.get("/api/logements/")
        self.assertEqual(len(liste.data["results"]), 0)

        detail = self.client.get(f"/api/logements/{self.logement_a.id}/")
        self.assertEqual(detail.status_code, 404)

        modif = self.client.patch(
            f"/api/logements/{self.logement_a.id}/", {"reference": "Hack"}, format="json"
        )
        self.assertEqual(modif.status_code, 404)

    def test_creation_rattache_au_proprietaire_connecte(self):
        response = self.client.post(
            "/api/logements/",
            {
                "reference": "Studio Kounadi",
                "adresse": "Kounadi",
                "loyer_mensuel": 50000,
            },
            format="json",
        )
        self.assertEqual(response.status_code, 201)
        logement = Logement.objects.get(id=response.data["id"])
        self.assertEqual(logement.proprietaire, self.proprio_a)
        self.assertEqual(logement.statut, Logement.Statut.LIBRE)
