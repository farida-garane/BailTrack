from django.contrib.auth.base_user import BaseUserManager
from django.contrib.auth.models import AbstractBaseUser, PermissionsMixin
from django.db import models
from django.utils import timezone


class ProprietaireManager(BaseUserManager):
    """Gestionnaire pour le modèle Proprietaire (email comme identifiant)."""

    def create_user(self, email, password=None, **extra_fields):
        if not email:
            raise ValueError("L'adresse email est obligatoire.")
        email = self.normalize_email(email)
        user = self.model(email=email, **extra_fields)
        user.set_password(password)
        user.save(using=self._db)
        return user

    def create_superuser(self, email, password=None, **extra_fields):
        extra_fields.setdefault("is_staff", True)
        extra_fields.setdefault("is_superuser", True)
        extra_fields.setdefault("is_active", True)
        if extra_fields.get("is_staff") is not True:
            raise ValueError("Le superuser doit avoir is_staff=True.")
        if extra_fields.get("is_superuser") is not True:
            raise ValueError("Le superuser doit avoir is_superuser=True.")
        return self.create_user(email, password, **extra_fields)


class Proprietaire(AbstractBaseUser, PermissionsMixin):
    """Compte propriétaire — seul type d'utilisateur de BailTrack (CDC F1)."""

    nom = models.CharField("nom", max_length=150)
    email = models.EmailField("adresse email", unique=True)
    telephone = models.CharField("téléphone", max_length=20, blank=True)
    date_joined = models.DateTimeField("date d'inscription", default=timezone.now)
    is_active = models.BooleanField("actif", default=True)
    is_staff = models.BooleanField("staff", default=False)

    objects = ProprietaireManager()

    USERNAME_FIELD = "email"
    REQUIRED_FIELDS = ["nom"]

    class Meta:
        verbose_name = "propriétaire"
        verbose_name_plural = "propriétaires"

    def __str__(self):
        return f"{self.nom} ({self.email})"
