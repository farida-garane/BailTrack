from django.contrib.auth import get_user_model
from django.test import TestCase
from rest_framework.test import APIClient

from logements.models import Logement
from locataires.models import Locataire

from .models import Contrat

Proprietaire = get_user_model()


class ContratsAPITests(TestCase):
    def setUp(self):
        self.client = APIClient()
        self.proprio_a = Proprietaire.objects.create_user(
            nom="Proprio A", email="a@example.com", password="motdepasse123"
        )
        self.proprio_b = Proprietaire.objects.create_user(
            nom="Proprio B", email="b@example.com", password="motdepasse123"
        )
        self.locataire = Locataire.objects.create(
            proprietaire=self.proprio_a, nom="M. Kaboré"
        )
        self.logement = Logement.objects.create(
            proprietaire=self.proprio_a,
            reference="Maison Zogona",
            loyer_mensuel=75000,
        )
        self.client.force_authenticate(user=self.proprio_a)

    def _payload_contrat(self, **kwargs):
        data = {
            "locataire": self.locataire.id,
            "logement": self.logement.id,
            "date_debut": "2026-01-01",
            "loyer_mensuel": 75000,
            "delai_retard_jours": 5,
        }
        data.update(kwargs)
        return data

    def test_creation_contrat_rend_le_logement_occupe(self):
        response = self.client.post("/api/contrats/", self._payload_contrat(), format="json")
        self.assertEqual(response.status_code, 201)
        self.logement.refresh_from_db()
        self.assertEqual(self.logement.statut, Logement.Statut.OCCUPE)

    def test_double_contrat_sur_logement_occupe_refuse(self):
        self.client.post("/api/contrats/", self._payload_contrat(), format="json")
        autre_locataire = Locataire.objects.create(
            proprietaire=self.proprio_a, nom="Autre"
        )
        response = self.client.post(
            "/api/contrats/",
            self._payload_contrat(locataire=autre_locataire.id),
            format="json",
        )
        self.assertEqual(response.status_code, 400)

    def test_terminer_contrat_rend_le_logement_libre(self):
        creation = self.client.post(
            "/api/contrats/", self._payload_contrat(), format="json"
        )
        contrat_id = creation.data["id"]
        response = self.client.post(f"/api/contrats/{contrat_id}/terminer/")
        self.assertEqual(response.status_code, 200)
        self.assertFalse(response.data["est_actif"])
        self.logement.refresh_from_db()
        self.assertEqual(self.logement.statut, Logement.Statut.LIBRE)

    def test_isolation_proprietaires(self):
        creation = self.client.post(
            "/api/contrats/", self._payload_contrat(), format="json"
        )
        contrat_id = creation.data["id"]
        self.client.force_authenticate(user=self.proprio_b)
        response = self.client.get(f"/api/contrats/{contrat_id}/")
        self.assertEqual(response.status_code, 404)

    def test_locataire_d_un_autre_proprietaire_refuse(self):
        locataire_b = Locataire.objects.create(
            proprietaire=self.proprio_b, nom="Locataire B"
        )
        response = self.client.post(
            "/api/contrats/",
            self._payload_contrat(locataire=locataire_b.id),
            format="json",
        )
        self.assertEqual(response.status_code, 400)
