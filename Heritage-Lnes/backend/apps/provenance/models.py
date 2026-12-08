from django.db import models
from django.conf import settings

class ProvenanceRecord(models.Model):
    class EventType(models.TextChoices):
        DISCOVERY = "discovery", "Discovery"
        ACQUISITION = "acquisition", "Acquisition"
        OWNERSHIP = "ownership", "Ownership"
        TRANSFER = "transfer", "Institution Transfer"
        EXHIBITION = "exhibition", "Exhibition"
        CONSERVATION = "conservation", "Conservation"
        DOCUMENTATION = "documentation", "Documentation Update"
        LOAN = "loan", "Loan"
        RETURN = "return", "Return"
        OTHER = "other", "Other"

    artifact = models.ForeignKey("catalog.Artifact", on_delete=models.CASCADE, related_name="provenance_records")
    event_type = models.CharField(max_length=30, choices=EventType.choices)
    event_date = models.DateField(null=True, blank=True)
    event_date_text = models.CharField(max_length=120, blank=True, help_text="Use when exact date is unknown.")
    from_entity = models.CharField(max_length=255, blank=True)
    to_entity = models.CharField(max_length=255, blank=True)
    location = models.CharField(max_length=255, blank=True)
    description = models.TextField(blank=True)
    source_reference = models.CharField(max_length=500, blank=True, help_text="Citation or source document reference.")
    is_verified = models.BooleanField(default=False)
    created_by = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.SET_NULL, null=True)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["event_date", "created_at"]

    def __str__(self):
        return f"{self.artifact_id} {self.event_type}"

class AcquisitionRecord(models.Model):
    artifact = models.OneToOneField("catalog.Artifact", on_delete=models.CASCADE, related_name="acquisition")
    method = models.CharField(max_length=120, blank=True)  # donation, purchase, transfer, excavation etc.
    acquisition_date = models.DateField(null=True, blank=True)
    source = models.CharField(max_length=255, blank=True)
    price_amount = models.DecimalField(max_digits=12, decimal_places=2, null=True, blank=True)
    currency = models.CharField(max_length=10, blank=True)
    legal_notes = models.TextField(blank=True)
    documentation = models.FileField(upload_to="acquisitions/", null=True, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"Acquisition {self.artifact_id}"
