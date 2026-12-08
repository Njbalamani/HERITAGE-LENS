from django.core.management.base import BaseCommand
from django.contrib.auth import get_user_model
from django.utils import timezone
from django.utils.text import slugify
from apps.institutions.models import Institution, Department, Collection
from apps.catalog.models import ArtifactCategory, Artifact, ArtifactImage
from apps.provenance.models import ProvenanceRecord, AcquisitionRecord
from apps.conservation.models import ConservationAssessment, RestorationTask
from apps.exhibitions.models import Exhibition, ExhibitionArtifact
from apps.research.models import ResearchProject, ResearchNote
from apps.documents.models import OCRJob
from datetime import date

class Command(BaseCommand):
    help = "Seed demonstration data for HeritageLens (clearly labelled as sample data)."

    def handle(self, *args, **options):
        User = get_user_model()
        inst, _ = Institution.objects.get_or_create(
            slug="heritagelens-demo-museum",
            defaults=dict(
                name="HeritageLens Demo Museum (Sample)",
                type="museum",
                description="Demonstration institution record for HeritageLens. Not a real museum.",
                location="Sample City",
                website="https://example.org",
                contact_email="demo@example.org",
                established_year=2026,
                is_public=True,
            ),
        )
        dept, _ = Department.objects.get_or_create(institution=inst, name="Collections & Conservation", defaults={"description":"Sample department"})
        col, _ = Collection.objects.get_or_create(institution=inst, name="Demo Collection: Material Culture", defaults={"department":dept, "description":"Clearly labelled demonstration collection.", "is_public":True})

        admin, created = User.objects.get_or_create(username="admin", defaults={"email":"admin@example.org","role":"admin","is_staff":True,"is_superuser":True,"institution":inst})
        if created:
            admin.set_password("AdminPass123!")
            admin.save()
        curator, created = User.objects.get_or_create(username="curator", defaults={"email":"curator@example.org","role":"curator","institution":inst,"first_name":"Casey","last_name":"Curator"})
        if created:
            curator.set_password("CuratorPass123!")
            curator.save()
        researcher, created = User.objects.get_or_create(username="researcher", defaults={"email":"researcher@example.org","role":"researcher","institution":inst,"first_name":"Riley","last_name":"Researcher"})
        if created:
            researcher.set_password("ResearchPass123!")
            researcher.save()

        cats = {}
        for name in ["Ceramics", "Manuscript", "Painting", "Sculpture", "Coin", "Photograph"]:
            cats[name], _ = ArtifactCategory.objects.get_or_create(name=name)

        samples = [
            dict(accession_number="DEMO-CER-001", title="Sample Ceramic Vessel (Demonstration)", category="Ceramics", estimated_period="Period unknown (sample record)", origin_location="Origin not specified (sample)", cultural_classification="Demonstration cultural classification", material="Clay (sample)", dimensions="H 25 cm (sample)", condition="good", status="catalogued", description="Clearly labelled demonstration artifact record used to test catalog features. No historical claims are made."),
            dict(accession_number="DEMO-MAN-001", title="Sample Manuscript Page (Demonstration)", category="Manuscript", estimated_period="Date not verified (sample record)", origin_location="Origin not specified (sample)", cultural_classification="Demonstration", material="Ink on paper (sample)", dimensions="30 x 20 cm (sample)", condition="fair", status="catalogued", description="Demonstration manuscript record for OCR and document workflows. Content is not a historical source."),
            dict(accession_number="DEMO-PNT-001", title="Sample Painting Record (Demonstration)", category="Painting", estimated_period="Period unknown (sample record)", origin_location="Origin not specified (sample)", cultural_classification="Demonstration", material="Pigment on canvas (sample)", dimensions="60 x 40 cm (sample)", condition="excellent", status="on_display", description="Demonstration painting record for exhibition and catalog UI testing."),
            dict(accession_number="DEMO-SCL-001", title="Sample Sculpture Record (Demonstration)", category="Sculpture", estimated_period="Period unknown (sample record)", origin_location="Origin not specified (sample)", cultural_classification="Demonstration", material="Stone (sample)", dimensions="H 40 cm (sample)", condition="poor", status="in_conservation", description="Demonstration sculpture record used to test conservation workflows."),
        ]

        created_objs = []
        for s in samples:
            obj, _ = Artifact.objects.get_or_create(
                institution=inst,
                accession_number=s["accession_number"],
                defaults=dict(
                    collection=col,
                    category=cats[s["category"]],
                    title=s["title"],
                    description=s["description"],
                    estimated_period=s["estimated_period"],
                    origin_location=s["origin_location"],
                    cultural_classification=s["cultural_classification"],
                    material=s["material"],
                    dimensions=s["dimensions"],
                    discovery_info="No discovery claim. Demonstration record only.",
                    current_location="Demo Storage / Gallery",
                    condition=s["condition"],
                    status=s["status"],
                    is_public=True,
                    created_by=curator,
                ),
            )
            created_objs.append(obj)

        # Provenance - clearly labelled as demonstration, not real historical ownership.
        for obj in created_objs:
            ProvenanceRecord.objects.get_or_create(
                artifact=obj,
                event_type="documentation",
                event_date_text="Demo date",
                description="Demonstration provenance entry. Not a historical ownership record.",
                source_reference="Internal demo seed data (not a historical source).",
                is_verified=False,
                defaults={"created_by": curator},
            )
            AcquisitionRecord.objects.get_or_create(
                artifact=obj,
                defaults=dict(method="demo entry", source="Demonstration data", legal_notes="Sample record only; no legal/acquisition claim."),
            )

        # Conservation sample
        sculpture = Artifact.objects.get(accession_number="DEMO-SCL-001")
        assessment, _ = ConservationAssessment.objects.get_or_create(
            artifact=sculpture,
            assessment_date=date.today(),
            defaults=dict(
                assessed_by=curator,
                condition_summary="Demonstration assessment: visible surface wear noted for workflow testing.",
                damage_type="Surface wear (sample)",
                severity="medium",
                recommendations="Demonstration recommendation: schedule condition review by a conservator.",
                ai_damage_notes="No AI diagnosis performed. Any AI observation must be reviewed by a conservation specialist.",
            )
        )
        RestorationTask.objects.get_or_create(
            artifact=sculpture,
            assessment=assessment,
            title="Demo Conservation Review",
            defaults=dict(description="Demonstration restoration task.", treatment_plan="Sample plan; specialist review required.", status="requested", assigned_to=curator),
        )

        # Exhibition
        ex, _ = Exhibition.objects.get_or_create(
            institution=inst,
            slug="demo-digital-exhibition",
            defaults=dict(
                title="Demo Digital Exhibition (Sample)",
                summary="A clearly labelled demonstration exhibition.",
                description="This exhibition contains sample records for platform testing and does not represent curated historical claims.",
                curator_notes="Demo only.",
                status="published",
                is_public=True,
                created_by=curator,
            )
        )
        for i, obj in enumerate(created_objs[:3]):
            ExhibitionArtifact.objects.get_or_create(exhibition=ex, artifact=obj, defaults={"order": i, "narrative":"Demonstration narrative label."})

        # Research
        proj, _ = ResearchProject.objects.get_or_create(
            title="Demo Research Project",
            owner=researcher,
            defaults=dict(description="Sample research workspace project.", institution=inst, is_private=True),
        )
        proj.artifacts.set(created_objs[:2])
        ResearchNote.objects.get_or_create(project=proj, title="Demo note", defaults=dict(author=researcher, content="Sample research note. Not a scholarly citation.", citation="Demo citation placeholder."))

        # OCR sample job record (no file) is skipped; OCR is created via upload.
        self.stdout.write(self.style.SUCCESS("Seed data created."))
        self.stdout.write("Demo users: admin/AdminPass123!, curator/CuratorPass123!, researcher/ResearchPass123!")
