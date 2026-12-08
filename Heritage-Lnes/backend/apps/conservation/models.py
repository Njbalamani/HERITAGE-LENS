from django.db import models
from django.conf import settings

class ConservationAssessment(models.Model):
    class Severity(models.TextChoices):
        LOW = "low", "Low"
        MEDIUM = "medium", "Medium"
        HIGH = "high", "High"
        CRITICAL = "critical", "Critical"

    artifact = models.ForeignKey("catalog.Artifact", on_delete=models.CASCADE, related_name="assessments")
    assessed_by = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.SET_NULL, null=True)
    assessment_date = models.DateField()
    condition_summary = models.TextField()
    damage_type = models.CharField(max_length=255, blank=True)
    severity = models.CharField(max_length=20, choices=Severity.choices, default=Severity.LOW)
    recommendations = models.TextField(blank=True)
    ai_damage_notes = models.TextField(blank=True, help_text="Optional AI-assisted visual observations; not a specialist diagnosis.")
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["-assessment_date", "-created_at"]

class RestorationTask(models.Model):
    class Status(models.TextChoices):
        REQUESTED = "requested", "Requested"
        APPROVED = "approved", "Approved"
        IN_PROGRESS = "in_progress", "In Progress"
        ON_HOLD = "on_hold", "On Hold"
        COMPLETED = "completed", "Completed"
        CANCELLED = "cancelled", "Cancelled"

    artifact = models.ForeignKey("catalog.Artifact", on_delete=models.CASCADE, related_name="restoration_tasks")
    assessment = models.ForeignKey(ConservationAssessment, on_delete=models.SET_NULL, null=True, blank=True, related_name="tasks")
    title = models.CharField(max_length=255)
    description = models.TextField(blank=True)
    treatment_plan = models.TextField(blank=True)
    materials_used = models.TextField(blank=True)
    assigned_to = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.SET_NULL, null=True, blank=True, related_name="restoration_tasks")
    status = models.CharField(max_length=30, choices=Status.choices, default=Status.REQUESTED)
    scheduled_date = models.DateField(null=True, blank=True)
    completed_date = models.DateField(null=True, blank=True)
    expert_approval = models.BooleanField(default=False)
    approval_notes = models.TextField(blank=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ["-created_at"]

class RestorationImage(models.Model):
    class Phase(models.TextChoices):
        BEFORE = "before", "Before"
        AFTER = "after", "After"
        PROGRESS = "progress", "Progress"

    task = models.ForeignKey(RestorationTask, on_delete=models.CASCADE, related_name="images")
    image = models.ImageField(upload_to="restoration/")
    phase = models.CharField(max_length=20, choices=Phase.choices, default=Phase.PROGRESS)
    caption = models.CharField(max_length=255, blank=True)
    uploaded_at = models.DateTimeField(auto_now_add=True)
