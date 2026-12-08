from django.urls import path, include
from rest_framework.routers import DefaultRouter
from .views import InstitutionViewSet, DepartmentViewSet, CollectionViewSet

router = DefaultRouter()
router.register(r"institutions", InstitutionViewSet, basename="institution")
router.register(r"departments", DepartmentViewSet, basename="department")
router.register(r"collections", CollectionViewSet, basename="collection")

urlpatterns = [path("", include(router.urls))]
