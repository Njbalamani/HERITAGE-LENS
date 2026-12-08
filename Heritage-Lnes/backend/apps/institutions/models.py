from django.db import models

class Institution(models.Model):
    class Types(models.TextChoices):
        MUSEUM = "museum", "Museum"
        ARCHIVE = "archive", "Archive"
        LIBRARY = "library", "Library"
        UNIVERSITY = "university", "University"
        CULTURAL_CENTER = "cultural_center", "Cultural Center"

    name = models.CharField(max_length=255, unique=True)
    slug = models.SlugField(max_length=255, unique=True)
    type = models.CharField(max_length=40, choices=Types.choices, default=Types.MUSEUM)
    description = models.TextField(blank=True)
    location = models.CharField(max_length=255, blank=True)
    website = models.URLField(blank=True)
    contact_email = models.EmailField(blank=True)
    established_year = models.PositiveIntegerField(null=True, blank=True)
    is_public = models.BooleanField(default=True)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["name"]

    def __str__(self):
        return self.name

class Department(models.Model):
    institution = models.ForeignKey(Institution, on_delete=models.CASCADE, related_name="departments")
    name = models.CharField(max_length=200)
    description = models.TextField(blank=True)
    head_name = models.CharField(max_length=200, blank=True)

    class Meta:
        unique_together = ("institution", "name")
        ordering = ["name"]

    def __str__(self):
        return f"{self.institution.name} - {self.name}"

class Collection(models.Model):
    institution = models.ForeignKey(Institution, on_delete=models.CASCADE, related_name="collections")
    department = models.ForeignKey(Department, on_delete=models.SET_NULL, null=True, blank=True, related_name="collections")
    name = models.CharField(max_length=200)
    description = models.TextField(blank=True)
    is_public = models.BooleanField(default=False)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        unique_together = ("institution", "name")
        ordering = ["name"]

    def __str__(self):
        return self.name
