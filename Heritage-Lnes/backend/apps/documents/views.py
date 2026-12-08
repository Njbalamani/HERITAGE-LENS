from rest_framework import viewsets, permissions, parsers, decorators, response
from .models import OCRJob
from .serializers import OCRJobSerializer
from .services import run_ocr

class OCRJobViewSet(viewsets.ModelViewSet):
    queryset = OCRJob.objects.select_related("artifact", "uploaded_by").all()
    serializer_class = OCRJobSerializer
    permission_classes = [permissions.IsAuthenticated]
    parser_classes = [parsers.MultiPartParser, parsers.FormParser, parsers.JSONParser]
    filterset_fields = ["artifact", "status"]
    search_fields = ["title", "extracted_text", "summary"]

    def perform_create(self, serializer):
        obj = serializer.save(uploaded_by=self.request.user, status="processing")
        result = run_ocr(obj.source_file.path, obj.language_hint)
        obj.status = result["status"]
        obj.extracted_text = result["extracted_text"]
        obj.detected_language = result.get("detected_language", "")
        obj.summary = result.get("summary", "")
        obj.confidence_note = result.get("confidence_note", "")
        obj.warnings = result.get("warnings", [])
        obj.save()

    @decorators.action(detail=True, methods=["post"])
    def rerun(self, request, pk=None):
        obj = self.get_object()
        obj.status = "processing"
        obj.save(update_fields=["status"])
        result = run_ocr(obj.source_file.path, obj.language_hint)
        obj.status = result["status"]
        obj.extracted_text = result["extracted_text"]
        obj.detected_language = result.get("detected_language", "")
        obj.summary = result.get("summary", "")
        obj.confidence_note = result.get("confidence_note", "")
        obj.warnings = result.get("warnings", [])
        obj.save()
        return response.Response(OCRJobSerializer(obj).data)
