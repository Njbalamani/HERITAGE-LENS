import os
from django.conf import settings

def run_ocr(file_path: str, language_hint: str = ""):
    """Best-effort OCR. Preserves source file; returns uncertain results transparently."""
    result = {
        "status": "completed",
        "extracted_text": "",
        "detected_language": language_hint or "unknown",
        "summary": "",
        "confidence_note": "OCR confidence not formally scored; review required.",
        "warnings": [
            "OCR output may contain errors. Preserve and consult the original source document.",
        ],
    }
    ext = os.path.splitext(file_path)[1].lower()
    try:
        try:
            import pytesseract
            from PIL import Image
        except Exception as e:
            result["status"] = "not_configured"
            result["warnings"].append(f"OCR dependencies not available: {e}")
            result["summary"] = "OCR engine not configured. Source document was stored successfully."
            return result

        if settings.TESSERACT_CMD:
            pytesseract.pytesseract.tesseract_cmd = settings.TESSERACT_CMD

        text = ""
        if ext in [".png", ".jpg", ".jpeg", ".tif", ".tiff", ".bmp", ".webp"]:
            with Image.open(file_path) as img:
                text = pytesseract.image_to_string(img)
        elif ext == ".pdf":
            try:
                from pdf2image import convert_from_path
                pages = convert_from_path(file_path, dpi=200)
                texts = []
                for i, page in enumerate(pages[:10]):
                    texts.append(pytesseract.image_to_string(page))
                text = "\n".join(texts)
                if len(pages) > 10:
                    result["warnings"].append("Only first 10 PDF pages were processed in this run.")
            except Exception as e:
                result["status"] = "not_configured"
                result["warnings"].append(f"PDF OCR requires poppler/pdf2image setup: {e}")
                result["summary"] = "PDF stored. OCR could not process it in this environment."
                return result
        elif ext in [".txt", ".md"]:
            with open(file_path, "r", encoding="utf-8", errors="ignore") as f:
                text = f.read()
            result["confidence_note"] = "Text file read directly (no OCR)."
        else:
            result["status"] = "failed"
            result["warnings"].append(f"Unsupported file type for OCR: {ext}")
            return result

        cleaned = (text or "").strip()
        result["extracted_text"] = cleaned
        if cleaned:
            snippet = cleaned[:400].replace("\n", " ").strip()
            result["summary"] = f"Extracted text preview: {snippet}{'...' if len(cleaned) > 400 else ''}"
        else:
            result["summary"] = "No readable text was extracted. The source may be handwritten, low-quality, or require manual transcription."
            result["warnings"].append("Empty OCR result; manual review recommended.")
    except Exception as e:
        result["status"] = "failed"
        result["warnings"].append(f"OCR failed: {e}")
    return result
