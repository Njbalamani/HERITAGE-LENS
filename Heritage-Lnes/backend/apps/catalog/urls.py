from django.urls import path, include
from rest_framework.routers import DefaultRouter
from .views import ArtifactViewSet, ArtifactCategoryViewSet, ArtifactImageViewSet, ArtifactDocumentViewSet

router = DefaultRouter()
router.register(r"artifacts", ArtifactViewSet, basename="artifact")
router.register(r"categories", ArtifactCategoryViewSet, basename="artifact-category")
router.register(r"images", ArtifactImageViewSet, basename="artifact-image")
router.register(r"artifact-documents", ArtifactDocumentViewSet, basename="artifact-document")

urlpatterns = [path("", include(router.urls))]
