from rest_framework import serializers
from .models import OCRJob

class OCRJobSerializer(serializers.ModelSerializer):
    uploaded_by_name = serializers.CharField(source="uploaded_by.username", read_only=True)
    artifact_title = serializers.CharField(source="artifact.title", read_only=True)
    class Meta:
        model = OCRJob
        fields = "__all__"
        read_only_fields = ["id", "status", "extracted_text", "summary", "detected_language", "confidence_note", "warnings", "created_at", "updated_at", "uploaded_by"]
