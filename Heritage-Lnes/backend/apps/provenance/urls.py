from django.urls import path, include
from rest_framework.routers import DefaultRouter
from .views import ProvenanceRecordViewSet, AcquisitionRecordViewSet

router = DefaultRouter()
router.register(r"records", ProvenanceRecordViewSet, basename="provenance-record")
router.register(r"acquisitions", AcquisitionRecordViewSet, basename="acquisition")
urlpatterns = [path("", include(router.urls))]
