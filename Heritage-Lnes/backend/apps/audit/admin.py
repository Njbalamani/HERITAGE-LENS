from django.contrib import admin
from .models import AuditLog
@admin.register(AuditLog)
class AuditLogAdmin(admin.ModelAdmin):
    list_display = ("created_at", "user", "action", "method", "path", "status_code")
    list_filter = ("action", "method", "status_code")
    search_fields = ("path", "user__username")
