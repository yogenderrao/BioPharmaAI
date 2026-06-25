from datetime import datetime, timezone

from fastapi import APIRouter, HTTPException
import uuid

from app.storage.memory import store
from app.models.report import Report, ReportStatus, SectionDef, SectionStatus
from app.models.schemas import (
    ReportGenerateRequest,
    ReportGenerateResponse,
    ReportSectionOut,
)

router = APIRouter(prefix="/report", tags=["report"])


def _parse_query(query: str) -> tuple[str, str]:
    """Extract disease and target hints from a query like 'Find EGFR T790M for NSCLC'."""
    stopwords = {"find", "search", "identify", "discover", "target", "inhibit",
                 "inhibitors", "inhibitor", "drug", "new", "novel", "for", "the", "a", "an"}
    words = query.split()
    clean = [w.strip(".,;:!?") for w in words if w.lower() not in stopwords]
    # rough split: first half = target, second half = disease
    mid = len(clean) // 2
    target = " ".join(clean[:mid]) if clean else "the identified targets"
    disease = " ".join(clean[mid:]) if len(clean) > mid else target
    return disease, target


@router.post("/generate", response_model=ReportGenerateResponse, status_code=201)
def generate_report(body: ReportGenerateRequest) -> ReportGenerateResponse:
    session = store.get_session(body.session_id)
    if not session:
        raise HTTPException(status_code=404, detail="Session not found")

    context = session.context
    disease, targets = _parse_query(session.query)
    objective = context.get("define_goal_label", "Hit Discovery")
    objective = objective if isinstance(objective, str) else "Hit Discovery"

    sections = [
        SectionDef(
            section_number="1.",
            title="Executive Summary",
            content=(
                f"This report presents an AI-guided {objective.lower()} campaign targeting "
                f"{targets} in {disease}. A library of compounds was screened using a deep "
                f"learning pharmacophore model integrated with molecular docking. Top candidates "
                f"were identified and validated through literature evidence and ADMET profiling."
            ),
            status=SectionStatus.AI_DRAFT,
            ai_generated=True,
        ),
        SectionDef(
            section_number="2.",
            title="Disease Overview",
            content=(
                f"{disease} represents a significant area of unmet medical need. "
                f"Understanding the molecular basis and epidemiological patterns is "
                f"essential for rational drug design and therapeutic intervention."
            ),
            status=SectionStatus.COMPLETED,
            ai_generated=False,
        ),
        SectionDef(
            section_number="3.",
            title="Target Protein Analysis",
            content=(
                f"The key target proteins were evaluated for structural suitability, "
                f"disease relevance, and druggability. Top candidates achieved the "
                f"highest composite scores, warranting detailed characterization."
            ),
            status=SectionStatus.AI_DRAFT,
            ai_generated=True,
        ),
        SectionDef(
            section_number="4.",
            title="Structural Analysis",
            content="",
            status=SectionStatus.NOT_STARTED,
            ai_generated=False,
        ),
        SectionDef(
            section_number="5.",
            title="Drug Candidate Analysis",
            content=(
                f"Top candidate compounds were identified through the AI-guided "
                f"{objective.lower()} campaign. These compounds exhibit favorable "
                f"drug-like properties and satisfy key physicochemical criteria."
            ),
            status=SectionStatus.AI_DRAFT,
            ai_generated=True,
        ),
        SectionDef(
            section_number="6.",
            title="Literature Intelligence",
            content=(
                f"A systematic literature search identified relevant publications on "
                f"{targets} in {disease}. Highly relevant papers describe compounds "
                f"with in vitro activity against the identified targets."
            ),
            status=SectionStatus.COMPLETED,
            ai_generated=False,
        ),
        SectionDef(
            section_number="7.",
            title="Research Evidence",
            content="",
            status=SectionStatus.NOT_STARTED,
            ai_generated=False,
        ),
        SectionDef(
            section_number="8.",
            title="AI Recommendations",
            content="",
            status=SectionStatus.NOT_STARTED,
            ai_generated=False,
        ),
        SectionDef(
            section_number="9.",
            title="References",
            content="",
            status=SectionStatus.NOT_STARTED,
            ai_generated=False,
        ),
    ]

    report = Report(
        id=str(uuid.uuid4()),
        session_id=session.id,
        title=f"AI-Guided {objective} Report — {disease}",
        status=ReportStatus.GENERATED,
        sections=sections,
        generated_at=datetime.now(timezone.utc).isoformat(),
    )

    store.save_report(report)

    return ReportGenerateResponse(
        report_id=report.id,
        session_id=report.session_id,
        title=report.title,
        status=report.status.value,
        progress=report.progress,
        sections=[
            ReportSectionOut(
                section_number=s.section_number,
                title=s.title,
                content=s.content,
                status=s.status.value,
                ai_generated=s.ai_generated,
            )
            for s in report.sections
        ],
    )
