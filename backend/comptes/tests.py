from django.contrib.auth import get_user_model
from django.test import TestCase
from rest_framework.test import APIClient

Proprietaire = get_user_model()


class ComptesAPITests(TestCase):
    def setUp(self):
        self.client = APIClient()
        self.inscription_url = "/api/comptes/inscription/"
        self.connexion_url = "/api/comptes/connexion/"

    def _creer_compte(self, **kwargs):
        data = {
            "nom": "Test Proprietaire",
            "email": "test@example.com",
            "telephone": "+22670000000",
            "password": "motdepasse123",
            "password_confirm": "motdepasse123",
        }
        data.update(kwargs)
        return self.client.post(self.inscription_url, data, format="json")

    def test_inscription_cree_le_compte(self):
        response = self._creer_compte()
        self.assertEqual(response.status_code, 201)
        self.assertTrue(Proprietaire.objects.filter(email="test@example.com").exists())

    def test_inscription_mots_de_passe_differents(self):
        response = self._creer_compte(password_confirm="autre")
        self.assertEqual(response.status_code, 400)

    def test_connexion_email_retourne_jwt(self):
        self._creer_compte()
        response = self.client.post(
            self.connexion_url,
            {"email": "test@example.com", "password": "motdepasse123"},
            format="json",
        )
        self.assertEqual(response.status_code, 200)
        self.assertIn("access", response.data)
        self.assertIn("refresh", response.data)

    def test_connexion_telephone_retourne_jwt(self):
        self._creer_compte()
        response = self.client.post(
            self.connexion_url,
            {"email": "+22670000000", "password": "motdepasse123"},
            format="json",
        )
        self.assertEqual(response.status_code, 200)
        self.assertIn("access", response.data)

    def test_profil_exige_authentification(self):
        response = self.client.get("/api/comptes/profil/")
        self.assertEqual(response.status_code, 401)

    def test_profil_retourne_le_proprietaire_connecte(self):
        self._creer_compte()
        login = self.client.post(
            self.connexion_url,
            {"email": "test@example.com", "password": "motdepasse123"},
            format="json",
        )
        self.client.credentials(HTTP_AUTHORIZATION=f"Bearer {login.data['access']}")
        response = self.client.get("/api/comptes/profil/")
        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.data["email"], "test@example.com")
