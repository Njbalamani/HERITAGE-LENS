from rest_framework import serializers
from .models import ConservationAssessment, RestorationTask, RestorationImage

class RestorationImageSerializer(serializers.ModelSerializer):
    class Meta:
        model = RestorationImage
        fields = "__all__"
        read_only_fields = ["id", "uploaded_at"]

class RestorationTaskSerializer(serializers.ModelSerializer):
    images = RestorationImageSerializer(many=True, read_only=True)
    artifact_title = serializers.CharField(source="artifact.title", read_only=True)
    assigned_to_name = serializers.CharField(source="assigned_to.username", read_only=True)
    class Meta:
        model = RestorationTask
        fields = "__all__"
        read_only_fields = ["id", "created_at", "updated_at"]

class ConservationAssessmentSerializer(serializers.ModelSerializer):
    artifact_title = serializers.CharField(source="artifact.title", read_only=True)
    assessed_by_name = serializers.CharField(source="assessed_by.username", read_only=True)
    class Meta:
        model = ConservationAssessment
        fields = "__all__"
        read_only_fields = ["id", "created_at"]
