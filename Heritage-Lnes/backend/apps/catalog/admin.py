from django.contrib import admin
from .models import Artifact, ArtifactCategory, ArtifactImage, ArtifactDocument
admin.site.register(Artifact)
admin.site.register(ArtifactCategory)
admin.site.register(ArtifactImage)
admin.site.register(ArtifactDocument)
