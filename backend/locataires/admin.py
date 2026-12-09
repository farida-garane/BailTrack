from django.contrib import admin

from .models import Locataire


@admin.register(Locataire)
class LocataireAdmin(admin.ModelAdmin):
    list_display = ("nom", "proprietaire", "telephone", "date_creation")
    search_fields = ("nom", "telephone")
