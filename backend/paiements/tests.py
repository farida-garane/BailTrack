from datetime import date, timedelta

from django.contrib.auth import get_user_model
from django.test import TestCase
from django.utils import timezone
from rest_framework.test import APIClient

from contrats.models import Contrat
from logements.models import Logement
from locataires.models import Locataire

from .models import Paiement

Proprietaire = get_user_model()


class PaiementsAPITests(TestCase):
    def setUp(self):
        self.client = APIClient()
        self.proprio_a = Proprietaire.objects.create_user(
            nom="Proprio A", email="a@example.com", password="motdepasse123"
        )
        self.proprio_b = Proprietaire.objects.create_user(
            nom="Proprio B", email="b@example.com", password="motdepasse123"
        )
        self.locataire = Locataire.objects.create(
            proprietaire=self.proprio_a, nom="M. Kaboré", telephone="+22670000001"
        )
        self.logement = Logement.objects.create(
            proprietaire=self.proprio_a, reference="Maison Zogona", loyer_mensuel=75000
        )
        self.contrat = Contrat.objects.create(
            proprietaire=self.proprio_a,
            locataire=self.locataire,
            logement=self.logement,
            date_debut=date(2026, 1, 1),
            loyer_mensuel=75000,
            delai_retard_jours=5,
        )
        self.client.force_authenticate(user=self.proprio_a)

    def test_creation_paiement(self):
        response = self.client.post(
            "/api/paiements/",
            {
                "contrat": self.contrat.id,
                "montant": 75000,
                "moyen_paiement": "orange_money",
            },
            format="json",
        )
        self.assertEqual(response.status_code, 201)
        paiement = Paiement.objects.get(id=response.data["id"])
        self.assertEqual(paiement.proprietaire, self.proprio_a)
        self.assertEqual(str(paiement.date), str(timezone.localdate()))

    def test_contrat_d_un_autre_proprietaire_refuse(self):
        contrat_b = Contrat.objects.create(
            proprietaire=self.proprio_b,
            locataire=Locataire.objects.create(proprietaire=self.proprio_b, nom="X"),
            logement=Logement.objects.create(
                proprietaire=self.proprio_b, reference="Y", loyer_mensuel=1
            ),
            date_debut=date(2026, 1, 1),
            loyer_mensuel=1,
            delai_retard_jours=5,
        )
        response = self.client.post(
            "/api/paiements/",
            {"contrat": contrat_b.id, "montant": 1, "moyen_paiement": "wave"},
            format="json",
        )
        self.assertEqual(response.status_code, 400)

    def test_historique_filtre_par_locataire(self):
        self.client.post(
            "/api/paiements/",
            {"contrat": self.contrat.id, "montant": 75000, "moyen_paiement": "wave"},
            format="json",
        )
        response = self.client.get(f"/api/paiements/?locataire={self.locataire.id}")
        self.assertEqual(response.status_code, 200)
        self.assertEqual(len(response.data["results"]), 1)
        response = self.client.get("/api/paiements/?locataire=999999")
        self.assertEqual(len(response.data["results"]), 0)

    def test_isolation_proprietaires(self):
        paiement = Paiement.objects.create(
            proprietaire=self.proprio_a,
            contrat=self.contrat,
            montant=75000,
            date=timezone.localdate(),
            moyen_paiement="especes",
        )
        self.client.force_authenticate(user=self.proprio_b)
        response = self.client.get(f"/api/paiements/{paiement.id}/")
        self.assertEqual(response.status_code, 404)

    def test_retards_detecte_mois_impayes(self):
        # Contrat démarré il y a 2 mois, aucun paiement → au moins 1 mois en retard
        debut = timezone.localdate() - timedelta(days=65)
        self.contrat.date_debut = debut
        self.contrat.save()
        response = self.client.get("/api/retards/")
        self.assertEqual(response.status_code, 200)
        self.assertEqual(len(response.data), 1)
        self.assertEqual(response.data[0]["locataire"], "M. Kaboré")
        self.assertGreater(response.data[0]["montant_total_du"], 0)

    def test_recu_pdf_retourne_un_pdf(self):
        paiement = Paiement.objects.create(
            proprietaire=self.proprio_a,
            contrat=self.contrat,
            montant=75000,
            date=timezone.localdate(),
            moyen_paiement="orange_money",
        )
        response = self.client.get(f"/api/recus/{paiement.id}/")
        self.assertEqual(response.status_code, 200)
        self.assertEqual(response["Content-Type"], "application/pdf")
        self.assertTrue(response.content.startswith(b"%PDF"))

    def test_tableau_de_bord(self):
        response = self.client.get("/api/tableau-de-bord/")
        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.data["logements"]["total"], 1)
        self.assertIn("loyers_recus_ce_mois", response.data)
        self.assertIn("loyers_en_retard", response.data)
