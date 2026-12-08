
from rest_framework.permissions import BasePermission, SAFE_METHODS

class IsAuthenticatedOrReadOnly(BasePermission):
    def has_permission(self, request, view):
        if request.method in SAFE_METHODS:
            return True
        return bool(request.user and request.user.is_authenticated)

from rest_framework import viewsets, permissions, decorators, response
from .models import Institution, Department, Collection
from .serializers import InstitutionSerializer, DepartmentSerializer, CollectionSerializer

class IsAdminOrReadOnly(permissions.BasePermission):
    def has_permission(self, request, view):
        if request.method in permissions.SAFE_METHODS:
            return True
        user = request.user
        return user.is_authenticated and (user.is_staff or getattr(user, "role", "") == "admin")

class InstitutionViewSet(viewsets.ModelViewSet):
    queryset = Institution.objects.all().prefetch_related("departments", "collections")
    serializer_class = InstitutionSerializer
    permission_classes = [IsAdminOrReadOnly]
    filterset_fields = ["type", "is_public"]
    search_fields = ["name", "location", "description"]
    ordering_fields = ["name", "created_at"]

class DepartmentViewSet(viewsets.ModelViewSet):
    queryset = Department.objects.select_related("institution").all()
    serializer_class = DepartmentSerializer
    permission_classes = [IsAuthenticatedOrReadOnly]
    filterset_fields = ["institution"]
    search_fields = ["name", "description"]

    def get_queryset(self):
        qs = super().get_queryset()
        user = self.request.user
        if not user.is_authenticated:
            return qs.none()
        if user.is_staff or getattr(user, "role", "") == "admin":
            return qs
        if user.institution_id:
            return qs.filter(institution_id=user.institution_id)
        return qs.none()

class CollectionViewSet(viewsets.ModelViewSet):
    queryset = Collection.objects.select_related("institution", "department").all()
    serializer_class = CollectionSerializer
    permission_classes = [IsAuthenticatedOrReadOnly]
    filterset_fields = ["institution", "department", "is_public"]
    search_fields = ["name", "description"]

    def get_queryset(self):
        qs = super().get_queryset()
        user = self.request.user
        if not user.is_authenticated or getattr(user, "role", "") == "public":
            return qs.filter(is_public=True, institution__is_public=True)
        if user.is_staff or getattr(user, "role", "") == "admin":
            return qs
        if getattr(user, "institution_id", None):
            return qs.filter(institution_id=user.institution_id) | qs.filter(is_public=True, institution__is_public=True)
        return qs.filter(is_public=True, institution__is_public=True)
