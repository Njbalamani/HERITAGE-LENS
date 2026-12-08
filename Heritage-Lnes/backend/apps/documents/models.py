from django.db import models
from django.conf import settings

class OCRJob(models.Model):
    class Status(models.TextChoices):
        PENDING = "pending", "Pending"
        PROCESSING = "processing", "Processing"
        COMPLETED = "completed", "Completed"
        FAILED = "failed", "Failed"
        NOT_CONFIGURED = "not_configured", "OCR Not Configured"

    artifact = models.ForeignKey("catalog.Artifact", on_delete=models.CASCADE, related_name="ocr_jobs", null=True, blank=True)
    uploaded_by = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.SET_NULL, null=True)
    title = models.CharField(max_length=255)
    source_file = models.FileField(upload_to="documents/ocr/")
    language_hint = models.CharField(max_length=50, blank=True)
    detected_language = models.CharField(max_length=50, blank=True)
    status = models.CharField(max_length=30, choices=Status.choices, default=Status.PENDING)
    extracted_text = models.TextField(blank=True)
    summary = models.TextField(blank=True)
    confidence_note = models.CharField(max_length=255, blank=True)
    warnings = models.JSONField(default=list, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ["-created_at"]

    def __str__(self):
        return f"OCR {self.id} - {self.title}"
