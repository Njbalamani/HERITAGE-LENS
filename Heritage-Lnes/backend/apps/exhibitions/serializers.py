from rest_framework import serializers
from .models import Exhibition, ExhibitionArtifact

class ExhibitionArtifactSerializer(serializers.ModelSerializer):
    artifact_title = serializers.CharField(source="artifact.title", read_only=True)
    artifact_image = serializers.SerializerMethodField()
    artifact_period = serializers.CharField(source="artifact.estimated_period", read_only=True)

    class Meta:
        model = ExhibitionArtifact
        fields = "__all__"

    def get_artifact_image(self, obj):
        img = obj.artifact.images.filter(is_primary=True).first() or obj.artifact.images.first()
        if not img:
            return None
        request = self.context.get("request")
        url = img.image.url
        return request.build_absolute_uri(url) if request else url

class ExhibitionSerializer(serializers.ModelSerializer):
    exhibition_artifacts = ExhibitionArtifactSerializer(many=True, read_only=True)
    institution_name = serializers.CharField(source="institution.name", read_only=True)
    created_by_name = serializers.CharField(source="created_by.username", read_only=True)

    class Meta:
        model = Exhibition
        fields = "__all__"
        read_only_fields = ["id", "created_by", "created_at", "updated_at"]
