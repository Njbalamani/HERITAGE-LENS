from rest_framework import serializers
from .models import ProvenanceRecord, AcquisitionRecord

class ProvenanceRecordSerializer(serializers.ModelSerializer):
    artifact_title = serializers.CharField(source="artifact.title", read_only=True)
    created_by_name = serializers.CharField(source="created_by.username", read_only=True)
    class Meta:
        model = ProvenanceRecord
        fields = "__all__"
        read_only_fields = ["id", "created_by", "created_at"]

class AcquisitionRecordSerializer(serializers.ModelSerializer):
    artifact_title = serializers.CharField(source="artifact.title", read_only=True)
    class Meta:
        model = AcquisitionRecord
        fields = "__all__"
        read_only_fields = ["id", "created_at"]
