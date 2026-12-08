from django.contrib import admin
from .models import ConservationAssessment, RestorationTask, RestorationImage
admin.site.register(ConservationAssessment)
admin.site.register(RestorationTask)
admin.site.register(RestorationImage)
