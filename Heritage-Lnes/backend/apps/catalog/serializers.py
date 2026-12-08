from rest_framework import serializers
from .models import Artifact, ArtifactCategory, ArtifactImage, ArtifactDocument

class ArtifactImageSerializer(serializers.ModelSerializer):
    class Meta:
        model = ArtifactImage
        fields = ["id", "artifact", "image", "caption", "is_primary", "uploaded_at"]
        read_only_fields = ["id", "uploaded_at"]

class ArtifactDocumentSerializer(serializers.ModelSerializer):
    class Meta:
        model = ArtifactDocument
        fields = ["id", "artifact", "file", "title", "document_type", "uploaded_at"]
        read_only_fields = ["id", "uploaded_at"]

class ArtifactCategorySerializer(serializers.ModelSerializer):
    class Meta:
        model = ArtifactCategory
        fields = "__all__"

class ArtifactSerializer(serializers.ModelSerializer):
    images = ArtifactImageSerializer(many=True, read_only=True)
    documents = ArtifactDocumentSerializer(many=True, read_only=True)
    institution_name = serializers.CharField(source="institution.name", read_only=True)
    collection_name = serializers.CharField(source="collection.name", read_only=True)
    category_name = serializers.CharField(source="category.name", read_only=True)
    created_by_name = serializers.CharField(source="created_by.username", read_only=True)

    class Meta:
        model = Artifact
        fields = "__all__"
        read_only_fields = ["id", "created_by", "created_at", "updated_at"]
