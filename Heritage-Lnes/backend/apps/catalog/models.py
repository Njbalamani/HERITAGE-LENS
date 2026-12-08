from django.db import models
from django.conf import settings
from django.core.exceptions import ValidationError

ALLOWED_IMAGE_EXTS = {".jpg", ".jpeg", ".png", ".tif", ".tiff", ".webp"}
ALLOWED_DOC_EXTS = {".pdf", ".txt", ".md", ".docx", ".png", ".jpg", ".jpeg", ".tif", ".tiff", ".webp"}

def _validate_ext(file, allowed_exts):
    max_mb = getattr(settings, "MAX_UPLOAD_MB", 25)
    if hasattr(file, "size") and file.size > max_mb * 1024 * 1024:
        raise ValidationError(f"File too large. Max size is {max_mb}MB.")
    name = getattr(file, "name", "") or ""
    ext = ("." + name.rsplit(".", 1)[-1].lower()) if "." in name else ""
    if ext not in allowed_exts:
        raise ValidationError(f"Unsupported file type '{ext}'.")

def validate_image_file(file):
    _validate_ext(file, ALLOWED_IMAGE_EXTS)

def validate_artifact_doc_file(file):
    _validate_ext(file, ALLOWED_DOC_EXTS)

class ArtifactCategory(models.Model):
    name = models.CharField(max_length=120, unique=True)
    description = models.TextField(blank=True)
    def __str__(self): return self.name

class Artifact(models.Model):
    class Condition(models.TextChoices):
        EXCELLENT = "excellent", "Excellent"
        GOOD = "good", "Good"
        FAIR = "fair", "Fair"
        POOR = "poor", "Poor"
        CRITICAL = "critical", "Critical"

    class Status(models.TextChoices):
        DRAFT = "draft", "Draft"
        CATALOGUED = "catalogued", "Catalogued"
        ON_DISPLAY = "on_display", "On Display"
        IN_CONSERVATION = "in_conservation", "In Conservation"
        ARCHIVED = "archived", "Archived"

    institution = models.ForeignKey("institutions.Institution", on_delete=models.CASCADE, related_name="artifacts")
    collection = models.ForeignKey("institutions.Collection", on_delete=models.SET_NULL, null=True, blank=True, related_name="artifacts")
    category = models.ForeignKey(ArtifactCategory, on_delete=models.SET_NULL, null=True, blank=True, related_name="artifacts")
    accession_number = models.CharField(max_length=100)
    title = models.CharField(max_length=255)
    description = models.TextField(blank=True)
    estimated_period = models.CharField(max_length=120, blank=True, help_text="Expert-provided estimated period; not AI-determined.")
    origin_location = models.CharField(max_length=255, blank=True)
    cultural_classification = models.CharField(max_length=255, blank=True)
    material = models.CharField(max_length=255, blank=True)
    dimensions = models.CharField(max_length=255, blank=True)
    discovery_info = models.TextField(blank=True)
    current_location = models.CharField(max_length=255, blank=True)
    condition = models.CharField(max_length=20, choices=Condition.choices, default=Condition.GOOD)
    status = models.CharField(max_length=30, choices=Status.choices, default=Status.DRAFT)
    is_public = models.BooleanField(default=False)
    created_by = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.SET_NULL, null=True, related_name="created_artifacts")
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        unique_together = ("institution", "accession_number")
        ordering = ["-created_at"]
        indexes = [models.Index(fields=["accession_number"]), models.Index(fields=["estimated_period"]), models.Index(fields=["status"])]

    def __str__(self):
        return f"{self.accession_number} - {self.title}"

def artifact_image_path(instance, filename):
    return f"artifacts/{instance.artifact_id}/images/{filename}"

class ArtifactImage(models.Model):
    artifact = models.ForeignKey(Artifact, on_delete=models.CASCADE, related_name="images")
    image = models.ImageField(upload_to=artifact_image_path, validators=[validate_image_file])
    caption = models.CharField(max_length=255, blank=True)
    is_primary = models.BooleanField(default=False)
    uploaded_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["-is_primary", "-uploaded_at"]

def artifact_doc_path(instance, filename):
    return f"artifacts/{instance.artifact_id}/documents/{filename}"

class ArtifactDocument(models.Model):
    artifact = models.ForeignKey(Artifact, on_delete=models.CASCADE, related_name="documents")
    file = models.FileField(upload_to=artifact_doc_path, validators=[validate_artifact_doc_file])
    title = models.CharField(max_length=255)
    document_type = models.CharField(max_length=100, blank=True)
    uploaded_at = models.DateTimeField(auto_now_add=True)
