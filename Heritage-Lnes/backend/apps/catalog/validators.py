from django.core.exceptions import ValidationError
from django.conf import settings

ALLOWED_IMAGE_EXTS = {".jpg", ".jpeg", ".png", ".tif", ".tiff", ".webp"}
ALLOWED_DOC_EXTS = {".pdf", ".txt", ".md", ".docx", ".png", ".jpg", ".jpeg", ".tif", ".tiff", ".webp"}


def validate_upload(file, allowed_exts, max_mb=None):
    max_mb = max_mb or getattr(settings, "MAX_UPLOAD_MB", 25)
    if hasattr(file, "size") and file.size > max_mb * 1024 * 1024:
        raise ValidationError(f"File too large. Max size is {max_mb}MB.")
    name = getattr(file, "name", "")
    ext = ""
    if "." in name:
        ext = "." + name.rsplit(".", 1)[-1].lower()
    if ext not in allowed_exts:
        raise ValidationError(f"Unsupported file type '{ext}'. Allowed: {', '.join(sorted(allowed_exts))}")
