from django.utils.deprecation import MiddlewareMixin
from .models import AuditLog

class AuditLogMiddleware(MiddlewareMixin):
    def process_response(self, request, response):
        try:
            path = request.path or ""
            if not path.startswith("/api/"):
                return response
            if path.startswith("/api/docs") or path.startswith("/api/schema") or path.startswith("/api/auth/token"):
                return response
            method = request.method.upper()
            action_map = {"POST": "CREATE", "PUT": "UPDATE", "PATCH": "UPDATE", "DELETE": "DELETE", "GET": "VIEW"}
            action = action_map.get(method, method)
            # Log mutating actions; skip noisy reads except audit endpoint.
            if method == "GET" and not path.startswith("/api/audit"):
                return response
            user = getattr(request, "user", None)
            if user is not None and not getattr(user, "is_authenticated", False):
                user = None
            ip = request.META.get("HTTP_X_FORWARDED_FOR", "").split(",")[0].strip() or request.META.get("REMOTE_ADDR")
            AuditLog.objects.create(
                user=user,
                action=action,
                method=method,
                path=path[:500],
                status_code=getattr(response, "status_code", 0) or 0,
                ip_address=ip or None,
                user_agent=(request.META.get("HTTP_USER_AGENT", "") or "")[:1000],
                metadata={"query": request.META.get("QUERY_STRING", "")[:500]},
            )
        except Exception:
            pass
        return response
