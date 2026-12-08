import io
import os
from typing import Dict, Any
from PIL import Image, ImageStat
from django.conf import settings

# This module provides a safe, transparent image analysis workflow.
# It does NOT claim to determine age or authenticity from an image alone.

KEYWORD_CATEGORIES = {
    "coin": ["coin", "numismatic"],
    "manuscript": ["manuscript", "document", "page", "script"],
    "painting": ["painting", "portrait", "canvas"],
    "sculpture": ["sculpture", "statue", "bust"],
    "ceramic": ["ceramic", "pottery", "vase"],
    "photograph": ["photo", "photograph"],
}


def _infer_category_from_name(name: str) -> str:
    n = (name or "").lower()
    for cat, keys in KEYWORD_CATEGORIES.items():
        if any(k in n for k in keys):
            return cat
    return ""


def analyze_image(image_path: str, filename_hint: str = "") -> Dict[str, Any]:
    """Return lightweight visual features and a heuristic suggestion.

    If a real classifier model is configured, this function reports that configuration
    status but does not fabricate a model prediction.
    """
    result = {
        "status": "completed",
        "predicted_category": "",
        "confidence": None,
        "suggested_description": "",
        "extracted_features": {},
        "warnings": [
            "AI output is an assistive suggestion and requires expert verification.",
            "This system does not determine artifact age or historical authenticity from images alone."
        ],
        "model_name": settings.AI_MODEL_NAME or "heuristic-baseline-v1",
    }
    try:
        with Image.open(image_path) as img:
            img = img.convert("RGB")
            w, h = img.size
            stat = ImageStat.Stat(img)
            mean = stat.mean
            stddev = stat.stddev
            aspect = round(w / h, 3) if h else None
            brightness = round(sum(mean) / 3, 2)
            contrast = round(sum(stddev) / 3, 2)
            # simple edge density proxy using grayscale variance
            gray = img.convert("L").resize((256, 256))
            gstat = ImageStat.Stat(gray)
            edge_proxy = round(gstat.stddev[0], 2)
            result["extracted_features"] = {
                "width": w,
                "height": h,
                "aspect_ratio": aspect,
                "mean_rgb": [round(v, 2) for v in mean],
                "brightness": brightness,
                "contrast": contrast,
                "edge_density_proxy": edge_proxy,
            }
            hinted = _infer_category_from_name(filename_hint)
            if hinted:
                result["predicted_category"] = hinted
                result["confidence"] = 0.42
                result["suggested_description"] = (
                    f"Image suggests a possible {hinted} based on filename/context cues and basic visual properties. "
                    f"Recorded visual profile: {w}x{h}px, brightness {brightness}, contrast {contrast}. "
                    "Confirm category, period, and provenance through expert review."
                )
            else:
                result["predicted_category"] = "unclassified"
                result["confidence"] = 0.18
                result["suggested_description"] = (
                    f"Visual profile recorded ({w}x{h}px, brightness {brightness}, contrast {contrast}). "
                    "No reliable category could be inferred automatically. Please assign a category and verify metadata manually."
                )
            if settings.AI_MODEL_NAME:
                result["warnings"].append(
                    f"Configured model '{settings.AI_MODEL_NAME}' is not loaded in this environment; heuristic baseline was used."
                )
                result["status"] = "not_configured"
    except Exception as e:
        result["status"] = "failed"
        result["warnings"].append(f"Image analysis failed: {e}")
    return result
