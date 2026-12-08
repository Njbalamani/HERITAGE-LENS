from rest_framework import serializers
from .models import ResearchProject, ResearchNote

class ResearchNoteSerializer(serializers.ModelSerializer):
    author_name = serializers.CharField(source="author.username", read_only=True)
    class Meta:
        model = ResearchNote
        fields = "__all__"
        read_only_fields = ["id", "author", "created_at", "updated_at"]

class ResearchProjectSerializer(serializers.ModelSerializer):
    notes = ResearchNoteSerializer(many=True, read_only=True)
    owner_name = serializers.CharField(source="owner.username", read_only=True)
    institution_name = serializers.CharField(source="institution.name", read_only=True)
    class Meta:
        model = ResearchProject
        fields = "__all__"
        read_only_fields = ["id", "owner", "created_at", "updated_at"]
