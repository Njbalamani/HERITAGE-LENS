from django.db import models
from django.contrib.auth.models import AbstractUser

class User(AbstractUser):
    class Roles(models.TextChoices):
        ADMIN = "admin", "Administrator"
        CURATOR = "curator", "Curator"
        ARCHIVIST = "archivist", "Archivist"
        RESEARCHER = "researcher", "Researcher"
        CONSERVATOR = "conservator", "Conservator"
        PUBLIC = "public", "Public Viewer"

    role = models.CharField(max_length=20, choices=Roles.choices, default=Roles.PUBLIC)
    institution = models.ForeignKey(
        "institutions.Institution", null=True, blank=True, on_delete=models.SET_NULL, related_name="users"
    )
    title = models.CharField(max_length=120, blank=True)
    bio = models.TextField(blank=True)

    def __str__(self):
        return f"{self.username} ({self.role})"
