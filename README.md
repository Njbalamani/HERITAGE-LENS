# HERITAGE-LENS

**AI-Powered Cultural Heritage Preservation & Digital Museum Intelligence Platform**

HeritageLens helps museums, archives, and cultural institutions digitize collections, manage provenance and conservation workflows, run assistive AI/OCR, and publish public exhibitions responsibly.

## Project Preview
- **Staff workspace:** dashboard, catalog, AI classification, OCR digitization, provenance, conservation, exhibitions, research, analytics, audit logs.
- **Public portal:** published exhibitions and public artifact records.
- **API:** Django REST API with JWT auth and Swagger docs.

## Feature Highlights
- Artifact cataloguing with images/documents and metadata.
- Assistive AI image analysis (with explicit human-verification warnings).
- OCR/document digitization pipeline with transparent status/warnings.
- Provenance & acquisition traceability.
- Conservation assessments and restoration task tracking.
- Curated digital exhibitions and public portal.
- Research workspace, analytics dashboard, audit logging.

## Technology Stack
- **Frontend:** React, TypeScript, Vite, Tailwind CSS
- **Backend:** Django, Django REST Framework, SimpleJWT
- **Database:** SQLite (dev) / PostgreSQL (prod)
- **AI/OCR:** Pillow/ImageStat heuristics, pytesseract/pdf2image (optional)
- **Docs:** drf-spectacular (OpenAPI/Swagger)

## Architecture Overview
```mermaid
flowchart LR
  A[React Frontend] --> B[Django REST API]
  B --> C[(Database)]
  B --> D[(Media Files)]
  B --> E[AI Assistive Service]
  B --> F[OCR Service]
  B --> G[Audit Logs]
```

Detailed diagrams: [`Heritage-Lnes/docs/images/`](Heritage-Lnes/docs/images/)

## Repository Structure
```text
HERITAGE-LENS/
??? Heritage-Lnes/                # Complete application source
?   ??? backend/                  # Django/DRF API
?   ??? frontend/                 # React/Vite app
?   ??? docs/images/              # Architecture/flow diagrams
?   ??? .env.example
?   ??? README.md                 # Full technical documentation
?   ??? LICENSE
??? README.md                     # This landing page
??? LICENSE
```

## Quick Start
```bash
# Backend
cd Heritage-Lnes/backend
pip install -r requirements.txt
python manage.py migrate
python manage.py seed_demo
python manage.py runserver

# Frontend (new terminal)
cd Heritage-Lnes/frontend
npm install
npm run dev
```

## Technical Documentation
See the full technical guide: [`Heritage-Lnes/README.md`](Heritage-Lnes/README.md)

## Author
**N J Bala Manikantan**

## License
MIT - see [`LICENSE`](LICENSE).
