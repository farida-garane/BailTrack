from django.contrib import admin

from .models import Paiement


@admin.register(Paiement)
class PaiementAdmin(admin.ModelAdmin):
    list_display = (
        "contrat",
        "proprietaire",
        "montant",
        "date",
        "moyen_paiement",
    )
    list_filter = ("moyen_paiement", "date")
    search_fields = ("contrat__locataire__nom", "contrat__logement__reference")
