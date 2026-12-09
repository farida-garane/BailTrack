from django.contrib import admin
from django.contrib.auth.admin import UserAdmin

from .models import Proprietaire


@admin.register(Proprietaire)
class ProprietaireAdmin(UserAdmin):
    fieldsets = (
        (None, {"fields": ("email", "password")}),
        ("Informations personnelles", {"fields": ("nom", "telephone")}),
        (
            "Permissions",
            {
                "fields": (
                    "is_active",
                    "is_staff",
                    "is_superuser",
                    "groups",
                    "user_permissions",
                )
            },
        ),
        ("Dates", {"fields": ("last_login", "date_joined")}),
    )
    add_fieldsets = (
        (
            None,
            {
                "classes": ("wide",),
                "fields": ("email", "nom", "telephone", "password1", "password2"),
            },
        ),
    )
    list_display = ("email", "nom", "telephone", "is_staff", "is_active")
    list_filter = ("is_staff", "is_active", "is_superuser")
    search_fields = ("email", "nom", "telephone")
    ordering = ("email",)
