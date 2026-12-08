
from rest_framework.permissions import BasePermission, SAFE_METHODS

class IsAuthenticatedOrReadOnly(BasePermission):
    def has_permission(self, request, view):
        if request.method in SAFE_METHODS:
            return True
        return bool(request.user and request.user.is_authenticated)

from rest_framework import viewsets, permissions
from .models import ProvenanceRecord, AcquisitionRecord
from .serializers import ProvenanceRecordSerializer, AcquisitionRecordSerializer

class ProvenanceRecordViewSet(viewsets.ModelViewSet):
    queryset = ProvenanceRecord.objects.select_related("artifact", "created_by").all()
    serializer_class = ProvenanceRecordSerializer
    permission_classes = [IsAuthenticatedOrReadOnly]
    filterset_fields = ["artifact", "event_type", "is_verified"]
    search_fields = ["description", "from_entity", "to_entity", "location", "source_reference"]
    ordering_fields = ["event_date", "created_at"]

    def perform_create(self, serializer):
        serializer.save(created_by=self.request.user if self.request.user.is_authenticated else None)

class AcquisitionRecordViewSet(viewsets.ModelViewSet):
    queryset = AcquisitionRecord.objects.select_related("artifact").all()
    serializer_class = AcquisitionRecordSerializer
    permission_classes = [permissions.IsAuthenticated]
    filterset_fields = ["artifact", "method"]
