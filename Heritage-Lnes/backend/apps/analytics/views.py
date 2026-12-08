from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated
from django.db.models import Count
from django.utils import timezone
from apps.catalog.models import Artifact
from apps.conservation.models import RestorationTask, ConservationAssessment
from apps.exhibitions.models import Exhibition
from apps.documents.models import OCRJob
from apps.research.models import ResearchProject

class DashboardStatsView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        user = request.user
        artifacts = Artifact.objects.all()
        tasks = RestorationTask.objects.all()
        exhibitions = Exhibition.objects.all()
        ocr = OCRJob.objects.all()
        research = ResearchProject.objects.all()
        if not (user.is_staff or getattr(user, "role", "") == "admin") and getattr(user, "institution_id", None):
            artifacts = artifacts.filter(institution_id=user.institution_id)
            tasks = tasks.filter(artifact__institution_id=user.institution_id)
            exhibitions = exhibitions.filter(institution_id=user.institution_id)
            ocr = ocr.filter(artifact__institution_id=user.institution_id)
            research = research.filter(institution_id=user.institution_id)

        total_artifacts = artifacts.count()
        digitized = artifacts.filter(images__isnull=False).distinct().count()
        pending_conservation = tasks.exclude(status__in=["completed", "cancelled"]).count()
        published_exhibitions = exhibitions.filter(status="published").count()
        ocr_completed = ocr.filter(status="completed").count()
        ocr_total = ocr.count()

        by_condition = list(artifacts.values("condition").annotate(count=Count("id")).order_by("condition"))
        by_category = list(artifacts.values("category__name").annotate(count=Count("id")).order_by("-count")[:8])
        by_status = list(artifacts.values("status").annotate(count=Count("id")).order_by("status"))

        # collection growth (last 6 months by created_at month)
        from django.db.models.functions import TruncMonth
        growth = (
            artifacts.annotate(month=TruncMonth("created_at"))
            .values("month")
            .annotate(count=Count("id"))
            .order_by("month")
        )
        growth_data = [
            {"month": g["month"].strftime("%Y-%m") if g["month"] else "unknown", "count": g["count"]}
            for g in growth
        ][-12:]

        recent_artifacts = list(
            artifacts.order_by("-created_at").values("id", "title", "accession_number", "status", "created_at")[:5]
        )

        data = {
            "totals": {
                "artifacts": total_artifacts,
                "digitized_collections": digitized,
                "pending_conservation_tasks": pending_conservation,
                "published_exhibitions": published_exhibitions,
                "ocr_jobs_total": ocr_total,
                "ocr_jobs_completed": ocr_completed,
                "research_projects": research.count(),
            },
            "artifact_condition_distribution": by_condition,
            "artifacts_by_category": [{"name": (x["category__name"] or "Uncategorized"), "count": x["count"]} for x in by_category],
            "artifacts_by_status": by_status,
            "collection_growth": growth_data,
            "recent_artifacts": recent_artifacts,
            "generated_at": timezone.now(),
        }
        return Response(data)
