from rest_framework.permissions import BasePermission, SAFE_METHODS

ROLE_ADMIN = "admin"
ROLE_CURATOR = "curator"
ROLE_ARCHIVIST = "archivist"
ROLE_RESEARCHER = "researcher"
ROLE_CONSERVATOR = "conservator"
ROLE_PUBLIC = "public"


def has_role(user, *roles):
    return bool(user and user.is_authenticated and (user.is_staff or getattr(user, "role", None) in roles))


class IsAdmin(BasePermission):
    def has_permission(self, request, view):
        return has_role(request.user, ROLE_ADMIN)

class IsStaffOrReadOnly(BasePermission):
    def has_permission(self, request, view):
        if request.method in SAFE_METHODS:
            return True
        return has_role(request.user, ROLE_ADMIN, ROLE_CURATOR, ROLE_ARCHIVIST, ROLE_CONSERVATOR)

class IsCollectionManager(BasePermission):
    def has_permission(self, request, view):
        if request.method in SAFE_METHODS:
            return True
        return has_role(request.user, ROLE_ADMIN, ROLE_CURATOR, ROLE_ARCHIVIST)

class IsConservationStaff(BasePermission):
    def has_permission(self, request, view):
        if request.method in SAFE_METHODS:
            return True
        return has_role(request.user, ROLE_ADMIN, ROLE_CONSERVATOR, ROLE_CURATOR)

class IsResearcherOrStaff(BasePermission):
    def has_permission(self, request, view):
        if request.method in SAFE_METHODS:
            return has_role(request.user, ROLE_ADMIN, ROLE_CURATOR, ROLE_ARCHIVIST, ROLE_RESEARCHER, ROLE_CONSERVATOR)
        return has_role(request.user, ROLE_ADMIN, ROLE_RESEARCHER, ROLE_CURATOR)
