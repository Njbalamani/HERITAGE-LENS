from django.db import models
from django.conf import settings

class ResearchProject(models.Model):
    title = models.CharField(max_length=255)
    description = models.TextField(blank=True)
    institution = models.ForeignKey("institutions.Institution", on_delete=models.SET_NULL, null=True, blank=True, related_name="research_projects")
    owner = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name="research_projects")
    collaborators = models.ManyToManyField(settings.AUTH_USER_MODEL, blank=True, related_name="collaborating_projects")
    artifacts = models.ManyToManyField("catalog.Artifact", blank=True, related_name="research_projects")
    is_private = models.BooleanField(default=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ["-updated_at"]

    def __str__(self): return self.title

class ResearchNote(models.Model):
    project = models.ForeignKey(ResearchProject, on_delete=models.CASCADE, related_name="notes")
    author = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.SET_NULL, null=True)
    title = models.CharField(max_length=255)
    content = models.TextField(blank=True)
    artifact = models.ForeignKey("catalog.Artifact", on_delete=models.SET_NULL, null=True, blank=True)
    citation = models.CharField(max_length=500, blank=True)
    attachment = models.FileField(upload_to="research/", null=True, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ["-updated_at"]
