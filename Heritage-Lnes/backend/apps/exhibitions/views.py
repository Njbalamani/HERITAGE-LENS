
from rest_framework.permissions import BasePermission, SAFE_METHODS

class IsAuthenticatedOrReadOnly(BasePermission):
    def has_permission(self, request, view):
        if request.method in SAFE_METHODS:
            return True
        return bool(request.user and request.user.is_authenticated)

from rest_framework import viewsets, permissions, decorators, response
from django.db.models import Q
from .models import Exhibition, ExhibitionArtifact
from .serializers import ExhibitionSerializer, ExhibitionArtifactSerializer

class ExhibitionViewSet(viewsets.ModelViewSet):
    queryset = Exhibition.objects.select_related("institution", "created_by").prefetch_related("exhibition_artifacts__artifact__images").all()
    serializer_class = ExhibitionSerializer
    permission_classes = [IsAuthenticatedOrReadOnly]
    filterset_fields = ["institution", "status", "is_public"]
    search_fields = ["title", "summary", "description"]

    def get_queryset(self):
        qs = super().get_queryset()
        user = self.request.user
        if not user.is_authenticated or getattr(user, "role", "") == "public":
            return qs.filter(is_public=True, status="published", institution__is_public=True)
        if user.is_staff or getattr(user, "role", "") == "admin":
            return qs
        if getattr(user, "institution_id", None):
            return qs.filter(Q(institution_id=user.institution_id) | Q(is_public=True, status="published"))
        return qs.filter(is_public=True, status="published")

    def perform_create(self, serializer):
        serializer.save(created_by=self.request.user if self.request.user.is_authenticated else None)

    @decorators.action(detail=True, methods=["post"])
    def publish(self, request, pk=None):
        ex = self.get_object()
        ex.status = "published"
        ex.is_public = True
        ex.save(update_fields=["status", "is_public"])
        return response.Response(ExhibitionSerializer(ex, context={"request": request}).data)

class ExhibitionArtifactViewSet(viewsets.ModelViewSet):
    queryset = ExhibitionArtifact.objects.select_related("exhibition", "artifact").all()
    serializer_class = ExhibitionArtifactSerializer
    permission_classes = [permissions.IsAuthenticated]
    filterset_fields = ["exhibition", "artifact"]
