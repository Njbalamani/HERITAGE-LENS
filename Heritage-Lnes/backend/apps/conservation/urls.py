from django.urls import path, include
from rest_framework.routers import DefaultRouter
from .views import ConservationAssessmentViewSet, RestorationTaskViewSet, RestorationImageViewSet

router = DefaultRouter()
router.register(r"assessments", ConservationAssessmentViewSet, basename="assessment")
router.register(r"tasks", RestorationTaskViewSet, basename="restoration-task")
router.register(r"images", RestorationImageViewSet, basename="restoration-image")
urlpatterns = [path("", include(router.urls))]
