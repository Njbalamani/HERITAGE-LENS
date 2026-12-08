from rest_framework import viewsets, permissions, decorators, response, parsers
from .models import ConservationAssessment, RestorationTask, RestorationImage
from .serializers import ConservationAssessmentSerializer, RestorationTaskSerializer, RestorationImageSerializer

class ConservationAssessmentViewSet(viewsets.ModelViewSet):
    queryset = ConservationAssessment.objects.select_related("artifact", "assessed_by").all()
    serializer_class = ConservationAssessmentSerializer
    permission_classes = [permissions.IsAuthenticated]
    filterset_fields = ["artifact", "severity", "assessed_by"]
    search_fields = ["condition_summary", "damage_type", "recommendations"]

    def perform_create(self, serializer):
        serializer.save(assessed_by=self.request.user)

class RestorationTaskViewSet(viewsets.ModelViewSet):
    queryset = RestorationTask.objects.select_related("artifact", "assessment", "assigned_to").prefetch_related("images").all()
    serializer_class = RestorationTaskSerializer
    permission_classes = [permissions.IsAuthenticated]
    filterset_fields = ["artifact", "status", "assigned_to", "expert_approval"]
    search_fields = ["title", "description", "treatment_plan"]

    @decorators.action(detail=True, methods=["post"], parser_classes=[parsers.MultiPartParser, parsers.FormParser])
    def upload_image(self, request, pk=None):
        task = self.get_object()
        serializer = RestorationImageSerializer(data={**request.data, "task": task.id})
        serializer.is_valid(raise_exception=True)
        serializer.save(task=task)
        return response.Response(serializer.data, status=201)

class RestorationImageViewSet(viewsets.ModelViewSet):
    queryset = RestorationImage.objects.select_related("task").all()
    serializer_class = RestorationImageSerializer
    permission_classes = [permissions.IsAuthenticated]
