from django.urls import include, path
from rest_framework.routers import DefaultRouter

from .views import LogementViewSet

router = DefaultRouter()
router.register("", LogementViewSet, basename="logement")

urlpatterns = [
    path("", include(router.urls)),
]
