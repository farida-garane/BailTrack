from django.contrib import admin

from .models import Logement


@admin.register(Logement)
class LogementAdmin(admin.ModelAdmin):
    list_display = ("reference", "proprietaire", "adresse", "loyer_mensuel", "statut")
    list_filter = ("statut",)
    search_fields = ("reference", "adresse")
