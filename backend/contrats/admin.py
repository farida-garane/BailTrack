from django.contrib import admin

from .models import Contrat


@admin.register(Contrat)
class ContratAdmin(admin.ModelAdmin):
    list_display = (
        "locataire",
        "logement",
        "proprietaire",
        "date_debut",
        "date_fin",
        "loyer_mensuel",
        "delai_retard_jours",
    )
    list_filter = ("date_fin",)
    search_fields = ("locataire__nom", "logement__reference")
