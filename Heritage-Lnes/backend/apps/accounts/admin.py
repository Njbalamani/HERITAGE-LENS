from django.contrib import admin
from django.contrib.auth.admin import UserAdmin as BaseUserAdmin
from .models import User

@admin.register(User)
class UserAdmin(BaseUserAdmin):
    fieldsets = BaseUserAdmin.fieldsets + (("HeritageLens", {"fields": ("role", "institution", "title", "bio")}),)
    list_display = ("username", "email", "role", "institution", "is_staff")
    list_filter = ("role", "is_staff")
