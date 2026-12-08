from django.db import models
from django.conf import settings

class AIClassificationResult(models.Model):
    class Status(models.TextChoices):
        PENDING = "pending", "Pending"
        COMPLETED = "completed", "Completed"
        FAILED = "failed", "Failed"
        NOT_CONFIGURED = "not_configured", "Model Not Configured"

    artifact = models.ForeignKey("catalog.Artifact", on_delete=models.CASCADE, related_name="ai_results", null=True, blank=True)
    image = models.ForeignKey("catalog.ArtifactImage", on_delete=models.SET_NULL, null=True, blank=True, related_name="ai_results")
    uploaded_image = models.ImageField(upload_to="ai_uploads/", null=True, blank=True)
    status = models.CharField(max_length=30, choices=Status.choices, default=Status.PENDING)
    predicted_category = models.CharField(max_length=200, blank=True)
    confidence = models.FloatField(null=True, blank=True)
    suggested_description = models.TextField(blank=True)
    extracted_features = models.JSONField(default=dict, blank=True)
    similar_artifact_ids = models.JSONField(default=list, blank=True)
    model_name = models.CharField(max_length=255, blank=True)
    warnings = models.JSONField(default=list, blank=True)
    notes = models.TextField(blank=True)
    created_by = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.SET_NULL, null=True)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["-created_at"]

    def __str__(self):
        return f"AI {self.id} - {self.status}"
