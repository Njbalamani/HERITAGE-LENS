from django.db import models
from django.conf import settings

class Exhibition(models.Model):
    class Status(models.TextChoices):
        DRAFT = "draft", "Draft"
        SCHEDULED = "scheduled", "Scheduled"
        PUBLISHED = "published", "Published"
        ARCHIVED = "archived", "Archived"

    institution = models.ForeignKey("institutions.Institution", on_delete=models.CASCADE, related_name="exhibitions")
    title = models.CharField(max_length=255)
    slug = models.SlugField(max_length=255)
    summary = models.TextField(blank=True)
    description = models.TextField(blank=True)
    curator_notes = models.TextField(blank=True)
    cover_image = models.ImageField(upload_to="exhibitions/", null=True, blank=True)
    status = models.CharField(max_length=20, choices=Status.choices, default=Status.DRAFT)
    is_public = models.BooleanField(default=False)
    start_date = models.DateField(null=True, blank=True)
    end_date = models.DateField(null=True, blank=True)
    created_by = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.SET_NULL, null=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        unique_together = ("institution", "slug")
        ordering = ["-created_at"]

    def __str__(self):
        return self.title

class ExhibitionArtifact(models.Model):
    exhibition = models.ForeignKey(Exhibition, on_delete=models.CASCADE, related_name="exhibition_artifacts")
    artifact = models.ForeignKey("catalog.Artifact", on_delete=models.CASCADE, related_name="exhibition_items")
    order = models.PositiveIntegerField(default=0)
    narrative = models.TextField(blank=True)

    class Meta:
        unique_together = ("exhibition", "artifact")
        ordering = ["order", "id"]
