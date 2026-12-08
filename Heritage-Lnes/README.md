# HeritageLens (Technical Documentation)

> AI-Powered Cultural Heritage Preservation & Digital Museum Intelligence Platform  
> Author: **N J Bala Manikantan** | License: **MIT**

## 1. Problem Statement
Cultural institutions manage artifacts, provenance evidence, conservation records, and public exhibitions across fragmented systems. This creates risks of data loss, weak traceability, poor collaboration, and limited public access. HeritageLens provides a unified digital platform for cataloguing, preservation workflows, research, and responsible AI-assisted support.

## 2. Objectives
- Digitally catalogue artifacts with structured metadata and media.
- Preserve provenance and acquisition history with traceable records.
- Support conservation assessment and restoration task workflows.
- Digitize documents using OCR with transparent uncertainty handling.
- Provide assistive AI image analysis (non-authoritative, human-verified).
- Publish curated public exhibitions while protecting internal records.
- Enable research workspaces, analytics, and auditability.

## 3. Solution Overview
HeritageLens is a full-stack web application:
- **Backend:** Django + Django REST Framework + JWT auth + SQLite/PostgreSQL.
- **Frontend:** React + TypeScript + Vite + Tailwind CSS.
- **AI/OCR:** Pillow-based visual feature extraction + heuristic/category cues; Tesseract/pdf2image OCR when available.
- **Security:** role-aware access patterns, file validation, audit logging middleware, public read-only exposure for published/public records.

## 4. Detailed Features
### Catalog & Collections
- Institution/department/collection management (`backend/apps/institutions`).
- Artifact CRUD, categories, images, documents (`backend/apps/catalog`).
- Search/filter by status, condition, metadata.
- File validation (allowed extensions, max upload size).

### AI-Assisted Classification (Assistive Only)
- Upload image or analyze existing artifact image (`/api/ai/classifications/analyze-upload/`).
- Extracts visual features (size, brightness, contrast, edge-density proxy).
- Produces suggestion + confidence + warnings.
- Explicitly does **not** determine age/authenticity from image alone.

### Digitization & OCR
- OCR job creation from uploaded document/image (`/api/documents/ocr-jobs/`).
- Supports image OCR, PDF OCR (when poppler/pdf2image+tesseract configured), and direct text read.
- Stores extracted text, summary, warnings, status (`completed/not_configured/failed`).

### Provenance & Acquisition
- Provenance timeline records (discovery/acquisition/transfer/exhibition/etc.).
- Acquisition records with legal/documentation fields.
- Public read, authenticated write.

### Conservation & Restoration
- Conservation assessments (condition, severity, recommendations).
- Restoration tasks (assignment, status, treatment plan, approval notes).
- Before/after/progress images.

### Exhibitions & Public Portal
- Exhibition curation and publish action.
- Public portal shows only public/published exhibitions and public artifacts from public institutions.
- Embedded portal view inside staff app.

### Research Workspace
- Private/shared project records, notes, citations, artifact links.

### Analytics & Audit
- Dashboard metrics: totals, condition distribution, category/status, recent artifacts, growth.
- Audit log middleware records mutating API actions; admin-visible audit log API.

### Authentication & Roles
- JWT token/refresh (`/api/auth/token/`).
- Roles: admin, curator, archivist, researcher, conservator, public.
- Profile endpoint (`/api/accounts/me/`).

## 5. Technology Stack
| Layer | Technology | Purpose |
|---|---|---|
| Frontend | React 18, TypeScript, Vite | SPA UI |
| Styling | Tailwind CSS | Consistent design system |
| Charts/Icons | Recharts, Lucide | Analytics visuals/icons |
| API Client | Axios | HTTP + token refresh |
| Backend | Django 5, DRF | REST API/business logic |
| Auth | SimpleJWT | Token authentication |
| DB | SQLite (dev default) / PostgreSQL | Persistence |
| Media | Django media/static + Pillow | File/image handling |
| OCR | pytesseract, pdf2image (optional) | Document text extraction |
| AI | Pillow/ImageStat heuristic baseline | Assistive visual analysis |
| Docs | drf-spectacular | OpenAPI/Swagger |
| Tasks | Celery/Redis (configurable) | Async-ready config |

## 6. System Architecture
See `docs/images/system-architecture.mmd` (Mermaid) and `docs/images/system-architecture.svg`.

```mermaid
flowchart LR
  U[Users: Admin/Curator/Researcher/Public] --> FE[React + Vite Frontend]
  FE -->|JWT/REST| API[Django REST API]
  API --> AUTH[Auth & RBAC]
  API --> CAT[Catalog/Institutions]
  API --> PROV[Provenance/Conservation/Exhibitions/Research]
  API --> AI[AI Engine Service]
  API --> OCR[OCR Service]
  API --> AUD[Audit Middleware/Logs]
  API --> DB[(SQLite/PostgreSQL)]
  API --> MEDIA[(Media Storage)]
  OCR --> TESS[Tesseract/pdf2image optional]
  AI --> PIL[Pillow/ImageStat]
```

## 7. Application Workflow
See `docs/images/application-workflow.mmd`.

```mermaid
flowchart TD
  A[Login / Public Visit] --> B{Role}
  B -->|Staff| C[Manage Catalog & Collections]
  C --> D[Upload Images/Documents]
  D --> E[Run AI Assistive Analysis]
  D --> F[Run OCR Extraction]
  C --> G[Record Provenance/Acquisition]
  C --> H[Conservation Assessment/Tasks]
  C --> I[Curate Exhibition]
  I --> J[Publish Public Exhibition]
  B -->|Researcher| K[Research Projects & Notes]
  B -->|Public| L[Browse Public Portal]
  E --> M[Expert Verification]
  F --> M
  M --> N[Trusted Record / Audit Trail]
```

## 8. Data Flow
See `docs/images/data-flow.mmd`.

```mermaid
flowchart LR
  User -->|artifact/media input| Frontend
  Frontend -->|API request + JWT| Backend
  Backend -->|validate & persist| DB[(Database)]
  Backend -->|store files| Media[(Media)]
  Backend -->|image features| AI[AI Heuristic Service]
  Backend -->|text extraction| OCR[OCR Service]
  AI -->|suggestion+warnings| Backend
  OCR -->|text+warnings| Backend
  Backend -->|audit entry| Audit[(AuditLog)]
  Backend -->|JSON response| Frontend
  Frontend -->|dashboard/portal view| User
```

## 9. Module Descriptions
- `accounts`: custom user, roles, registration/profile/users APIs.
- `institutions`: institution/department/collection models & APIs.
- `catalog`: artifacts, categories, images, documents, search/filter.
- `ai_engine`: AIClassificationResult + heuristic image analysis service.
- `documents`: OCRJob + OCR processing service.
- `provenance`: provenance events and acquisition records.
- `conservation`: assessments, restoration tasks/images.
- `exhibitions`: exhibitions and exhibition-artifact curation/publication.
- `research`: projects and notes.
- `analytics`: dashboard aggregate endpoint.
- `audit`: audit log model/middleware/API.

## 10. Database Design
See `docs/images/er-diagram.mmd`.

Key relations:
- Institution 1-N Departments/Collections/Exhibitions/Artifacts.
- Artifact 1-N Images/Documents/OCRJobs/Provenance/Assessments/Tasks/AIResults.
- Exhibition N-N Artifact via ExhibitionArtifact.
- ResearchProject N-N Artifact and 1-N ResearchNotes.
- User creates/owns records across modules; AuditLog references user.

## 11. Installation
### Prerequisites
- Python 3.11+ (tested with 3.13 in workspace)
- Node.js 18+ (tested with Node 24)
- Optional: Tesseract OCR + Poppler (for image/PDF OCR), PostgreSQL, Redis

### Backend
```bash
cd Heritage-Lnes/backend
python -m venv .venv
# Windows: .venv\Scripts\activate
pip install -r requirements.txt
copy ..\.env.example .env   # optional; defaults work for local sqlite
python manage.py migrate
python manage.py seed_demo
python manage.py runserver
```

### Frontend
```bash
cd Heritage-Lnes/frontend
npm install
npm run dev
```
Frontend runs on `http://localhost:5173` and proxies `/api` and `/media` to `http://localhost:8000` (see `vite.config.ts`).

## 12. Configuration
Use `Heritage-Lnes/.env.example` (copy to `.env` in backend or project root as supported by settings).
Important variables: `SECRET_KEY`, `DEBUG`, `DB_*`, `CORS_ALLOWED_ORIGINS`, `MEDIA_ROOT`, `MAX_UPLOAD_MB`, `OCR_ENABLED`, `TESSERACT_CMD`, `AI_MODEL_NAME`.

## 13. Execution
- API: `http://localhost:8000/api/`
- Swagger: `http://localhost:8000/api/docs/`
- Frontend: `http://localhost:5173/`
- Demo users (after `seed_demo`): `admin/AdminPass123!`, `curator/CuratorPass123!`, `researcher/ResearchPass123!`

## 14. Testing
```bash
cd Heritage-Lnes/backend
python manage.py test
```
Frontend build check:
```bash
cd Heritage-Lnes/frontend
npm run build
```

## 15. Deployment
- Backend: set `DEBUG=False`, strong `SECRET_KEY`, PostgreSQL, allowed hosts/CORS, static/media serving (WhiteNoise/Gunicorn/Nginx).
- Frontend: `npm run build` and serve `dist/` behind reverse proxy; route `/api` and `/media` to backend.
- See `docs/images/deployment-architecture.mmd`.

## 16. API Documentation
- OpenAPI schema: `/api/schema/`
- Swagger UI: `/api/docs/`
- Main endpoints: `/api/auth/token/`, `/api/accounts/`, `/api/institutions/`, `/api/catalog/`, `/api/ai/`, `/api/documents/`, `/api/provenance/`, `/api/conservation/`, `/api/exhibitions/`, `/api/research/`, `/api/analytics/dashboard/`, `/api/audit/logs/`.

## 17. Security
- JWT authentication; role-based access controls.
- Public endpoints limited to safe/public data.
- Upload extension/size validation.
- Audit logging for mutating API actions.
- CORS configured via env.
- No secrets committed; use `.env`.
- AI/OCR outputs include warnings and require human verification.

## 18. Future Enhancements
- Production-grade object storage (S3/Azure Blob) and CDN.
- Real ML model training/inference pipeline with versioned models.
- Multilingual OCR/translation workflows.
- Fine-grained object-level permissions and approval workflows.
- Full CI/CD, containerization, and monitoring.
