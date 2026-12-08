from django.urls import path, include
from rest_framework.routers import DefaultRouter
from .views import ExhibitionViewSet, ExhibitionArtifactViewSet

router = DefaultRouter()
router.register(r"exhibitions", ExhibitionViewSet, basename="exhibition")
router.register(r"items", ExhibitionArtifactViewSet, basename="exhibition-item")
urlpatterns = [path("", include(router.urls))]
