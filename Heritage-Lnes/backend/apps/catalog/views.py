
from rest_framework.permissions import BasePermission, SAFE_METHODS

class IsAuthenticatedOrReadOnly(BasePermission):
    def has_permission(self, request, view):
        if request.method in SAFE_METHODS:
            return True
        return bool(request.user and request.user.is_authenticated)

from rest_framework import viewsets, permissions, decorators, response, parsers
from django.db.models import Q
from .models import Artifact, ArtifactCategory, ArtifactImage, ArtifactDocument
from .serializers import ArtifactSerializer, ArtifactCategorySerializer, ArtifactImageSerializer, ArtifactDocumentSerializer

class ArtifactCategoryViewSet(viewsets.ModelViewSet):
    queryset = ArtifactCategory.objects.all().order_by("name")
    serializer_class = ArtifactCategorySerializer
    permission_classes = [IsAuthenticatedOrReadOnly]
    search_fields = ["name"]

class ArtifactViewSet(viewsets.ModelViewSet):
    queryset = Artifact.objects.select_related("institution", "collection", "category", "created_by").prefetch_related("images", "documents").all()
    serializer_class = ArtifactSerializer
    permission_classes = [IsAuthenticatedOrReadOnly]
    filterset_fields = ["institution", "collection", "category", "status", "condition", "is_public"]
    search_fields = ["title", "accession_number", "description", "estimated_period", "origin_location", "material", "cultural_classification"]
    ordering_fields = ["created_at", "title", "estimated_period"]

    def get_queryset(self):
        qs = super().get_queryset()
        user = self.request.user
        q = self.request.query_params.get("q")
        if q:
            qs = qs.filter(
                Q(title__icontains=q) | Q(accession_number__icontains=q) | Q(description__icontains=q) |
                Q(estimated_period__icontains=q) | Q(origin_location__icontains=q) | Q(material__icontains=q)
            )
        if not user.is_authenticated or getattr(user, "role", "") == "public":
            return qs.filter(is_public=True, institution__is_public=True)
        if user.is_staff or getattr(user, "role", "") == "admin":
            return qs
        if getattr(user, "institution_id", None):
            return qs.filter(Q(institution_id=user.institution_id) | Q(is_public=True))
        return qs.filter(is_public=True)

    def perform_create(self, serializer):
        serializer.save(created_by=self.request.user if self.request.user.is_authenticated else None)

    @decorators.action(detail=True, methods=["post"], parser_classes=[parsers.MultiPartParser, parsers.FormParser])
    def upload_image(self, request, pk=None):
        artifact = self.get_object()
        serializer = ArtifactImageSerializer(data={**request.data, "artifact": artifact.id})
        serializer.is_valid(raise_exception=True)
        serializer.save(artifact=artifact)
        return response.Response(serializer.data, status=201)

    @decorators.action(detail=True, methods=["post"], parser_classes=[parsers.MultiPartParser, parsers.FormParser])
    def upload_document(self, request, pk=None):
        artifact = self.get_object()
        serializer = ArtifactDocumentSerializer(data={**request.data, "artifact": artifact.id})
        serializer.is_valid(raise_exception=True)
        serializer.save(artifact=artifact)
        return response.Response(serializer.data, status=201)

class ArtifactImageViewSet(viewsets.ModelViewSet):
    queryset = ArtifactImage.objects.select_related("artifact").all()
    serializer_class = ArtifactImageSerializer
    permission_classes = [permissions.IsAuthenticated]

class ArtifactDocumentViewSet(viewsets.ModelViewSet):
    queryset = ArtifactDocument.objects.select_related("artifact").all()
    serializer_class = ArtifactDocumentSerializer
    permission_classes = [permissions.IsAuthenticated]
