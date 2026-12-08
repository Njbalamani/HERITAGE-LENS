from django.urls import path, include
from rest_framework.routers import DefaultRouter
from .views import AIClassificationViewSet

router = DefaultRouter()
router.register(r"classifications", AIClassificationViewSet, basename="ai-classification")

urlpatterns = [path("", include(router.urls))]
