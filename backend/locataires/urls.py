from django.urls import include, path
from rest_framework.routers import DefaultRouter

from .views import LocataireViewSet

router = DefaultRouter()
router.register("", LocataireViewSet, basename="locataire")

urlpatterns = [
    path("", include(router.urls)),
]
