from rest_framework import viewsets, permissions, parsers, decorators, response, status
from django.shortcuts import get_object_or_404
from .models import AIClassificationResult
from .serializers import AIClassificationResultSerializer
from .services import analyze_image
from apps.catalog.models import Artifact, ArtifactImage

class AIClassificationViewSet(viewsets.ModelViewSet):
    queryset = AIClassificationResult.objects.select_related("artifact", "image", "created_by").all()
    serializer_class = AIClassificationResultSerializer
    permission_classes = [permissions.IsAuthenticated]
    parser_classes = [parsers.MultiPartParser, parsers.FormParser, parsers.JSONParser]
    filterset_fields = ["artifact", "status"]
    ordering_fields = ["created_at"]

    def perform_create(self, serializer):
        obj = serializer.save(created_by=self.request.user, status="pending")
        self._run_analysis(obj)

    @decorators.action(detail=False, methods=["post"], url_path="analyze-upload")
    def analyze_upload(self, request):
        upload = request.FILES.get("image")
        artifact_id = request.data.get("artifact")
        if not upload:
            return response.Response({"detail": "image file is required"}, status=400)
        artifact = None
        if artifact_id:
            artifact = get_object_or_404(Artifact, pk=artifact_id)
        obj = AIClassificationResult.objects.create(
            artifact=artifact,
            uploaded_image=upload,
            created_by=request.user,
            status="pending",
        )
        self._run_analysis(obj)
        return response.Response(AIClassificationResultSerializer(obj).data, status=status.HTTP_201_CREATED)

    @decorators.action(detail=False, methods=["post"], url_path="analyze-artifact-image/(?P<image_id>[^/.]+)")
    def analyze_artifact_image(self, request, image_id=None):
        img = get_object_or_404(ArtifactImage, pk=image_id)
        obj = AIClassificationResult.objects.create(
            artifact=img.artifact,
            image=img,
            created_by=request.user,
            status="pending",
        )
        self._run_analysis(obj)
        return response.Response(AIClassificationResultSerializer(obj).data, status=status.HTTP_201_CREATED)

    def _run_analysis(self, obj):
        image_path = None
        name_hint = ""
        if obj.image and obj.image.image:
            image_path = obj.image.image.path
            name_hint = obj.image.image.name
        elif obj.uploaded_image:
            image_path = obj.uploaded_image.path
            name_hint = obj.uploaded_image.name
        if not image_path:
            obj.status = "failed"
            obj.warnings = ["No image provided."]
            obj.save()
            return
        result = analyze_image(image_path, filename_hint=name_hint)
        obj.status = result.get("status", "completed")
        obj.predicted_category = result.get("predicted_category", "")
        obj.confidence = result.get("confidence")
        obj.suggested_description = result.get("suggested_description", "")
        obj.extracted_features = result.get("extracted_features", {})
        obj.warnings = result.get("warnings", [])
        obj.model_name = result.get("model_name", "")
        # naive similarity: same category name match
        similar = []
        if obj.predicted_category and obj.predicted_category != "unclassified":
            from apps.catalog.models import Artifact
            qs = Artifact.objects.filter(category__name__icontains=obj.predicted_category)
            if obj.artifact_id:
                qs = qs.exclude(id=obj.artifact_id)
            similar = list(qs.values_list("id", flat=True)[:5])
        obj.similar_artifact_ids = similar
        obj.save()
