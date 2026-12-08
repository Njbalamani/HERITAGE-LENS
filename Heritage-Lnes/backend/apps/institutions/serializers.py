from rest_framework import serializers
from .models import Institution, Department, Collection

class DepartmentSerializer(serializers.ModelSerializer):
    class Meta:
        model = Department
        fields = "__all__"

class CollectionSerializer(serializers.ModelSerializer):
    institution_name = serializers.CharField(source="institution.name", read_only=True)
    department_name = serializers.CharField(source="department.name", read_only=True)
    class Meta:
        model = Collection
        fields = "__all__"

class InstitutionSerializer(serializers.ModelSerializer):
    departments = DepartmentSerializer(many=True, read_only=True)
    collections_count = serializers.IntegerField(source="collections.count", read_only=True)
    class Meta:
        model = Institution
        fields = "__all__"
