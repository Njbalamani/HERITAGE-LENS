from rest_framework import serializers
from .models import AIClassificationResult

class AIClassificationResultSerializer(serializers.ModelSerializer):
    artifact_title = serializers.CharField(source="artifact.title", read_only=True)
    created_by_name = serializers.CharField(source="created_by.username", read_only=True)

    class Meta:
        model = AIClassificationResult
        fields = "__all__"
        read_only_fields = ["id", "status", "predicted_category", "confidence", "suggested_description", "extracted_features", "similar_artifact_ids", "model_name", "warnings", "created_by", "created_at"]
