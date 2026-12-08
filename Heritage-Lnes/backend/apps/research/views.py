from rest_framework import viewsets, permissions
from django.db.models import Q
from .models import ResearchProject, ResearchNote
from .serializers import ResearchProjectSerializer, ResearchNoteSerializer

class ResearchProjectViewSet(viewsets.ModelViewSet):
    queryset = ResearchProject.objects.select_related("owner", "institution").prefetch_related("collaborators", "artifacts", "notes").all()
    serializer_class = ResearchProjectSerializer
    permission_classes = [permissions.IsAuthenticated]
    filterset_fields = ["institution", "is_private", "owner"]
    search_fields = ["title", "description"]

    def get_queryset(self):
        user = self.request.user
        qs = super().get_queryset()
        if user.is_staff or getattr(user, "role", "") == "admin":
            return qs
        return qs.filter(Q(owner=user) | Q(collaborators=user) | Q(is_private=False, institution_id=user.institution_id)).distinct()

    def perform_create(self, serializer):
        serializer.save(owner=self.request.user)

class ResearchNoteViewSet(viewsets.ModelViewSet):
    queryset = ResearchNote.objects.select_related("project", "author", "artifact").all()
    serializer_class = ResearchNoteSerializer
    permission_classes = [permissions.IsAuthenticated]
    filterset_fields = ["project", "artifact", "author"]
    search_fields = ["title", "content", "citation"]

    def get_queryset(self):
        user = self.request.user
        qs = super().get_queryset()
        if user.is_staff or getattr(user, "role", "") == "admin":
            return qs
        return qs.filter(Q(project__owner=user) | Q(project__collaborators=user) | Q(project__is_private=False)).distinct()

    def perform_create(self, serializer):
        serializer.save(author=self.request.user)
