from django.urls import path, include
from rest_framework.routers import DefaultRouter
from .views import ResearchProjectViewSet, ResearchNoteViewSet

router = DefaultRouter()
router.register(r"projects", ResearchProjectViewSet, basename="research-project")
router.register(r"notes", ResearchNoteViewSet, basename="research-note")
urlpatterns = [path("", include(router.urls))]
