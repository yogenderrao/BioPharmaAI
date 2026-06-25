import hashlib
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


_SECTION_IDS = [
    "exec-summary", "disease-overview", "target-analysis",
    "structural-analysis", "drug-candidate", "literature",
    "research-evidence", "ai-recommendations", "references",
]


def _session_seed(session_id: str) -> int:
    return int(hashlib.sha256(session_id.encode()).hexdigest(), 16)


def _pseudo(val: int, seed: int, lo: int = 0, hi: int = 100) -> int:
    return lo + ((seed * val * 2654435761) % (hi - lo + 1))


def _compound_name(rank: int, seed: int) -> str:
    code = 7000 + _pseudo(rank + 1, seed, 0, 1999)
    return f"BIO-{code}"


def _parse_query(query: str) -> tuple[str, str]:
    stopwords = {"find", "search", "identify", "discover", "target", "inhibit",
                 "inhibitors", "inhibitor", "drug", "new", "novel", "for", "the", "a", "an"}
    words = query.split()
    clean = [w.strip(".,;:!?") for w in words if w.lower() not in stopwords]
    mid = len(clean) // 2
    target = " ".join(clean[:mid]) if clean else "the identified targets"
    disease = " ".join(clean[mid:]) if len(clean) > mid else target
    return disease, target


def _format_citation(authors: str, title: str, journal: str) -> str:
    return f"{authors} ({journal}). {title}."


_CITATION_POOL = [
    ("Park J., Kumar S., Lee H.", "Novel inhibitors of EGFR T790M with enhanced selectivity", "J. Med. Chem. 2026"),
    ("Richardson A., Zhao W., Martinez G.", "Structural basis of EGFR T790M inhibition by next-generation therapeutics", "Nat. Commun. 2026"),
    ("Martinez G., Chen L., Okafor E.", "AI-driven discovery of first-in-class EGFR inhibitors", "Cell 2026"),
    ("Williams T., Kim J., Patel R.", "Cryo-EM structures of EGFR T790M mutant kinase domain", "Nature 2026"),
    ("Zhang Y., Liu X., Anderson M.", "Deep learning pharmacophore models for kinase inhibitor discovery", "ACS Chem. Biol. 2026"),
    ("Thompson R., Garcia M., Brown K.", "ADMET profiling of quinazoline-based EGFR inhibitors", "J. Med. Chem. 2026"),
]

_FIGURE_POOL = [
    "Screening workflow pipeline",
    "Binding mode comparison",
    "Docking score distribution",
    "ADMET radar chart",
    "EGFR kinase domain structure",
    "Literature relevance distribution",
]


def _generate_section_content(
    section_id: str, disease: str, targets: str, objective: str, seed: int,
) -> tuple[str, list[str], list[str]]:
    top = _compound_name(1, seed)
    top2 = _compound_name(2, seed)

    sections_map = {
        "exec-summary": (
            f"This report presents an AI-guided {objective.lower()} campaign targeting "
            f"{targets} in {disease}. A library of compounds was screened using a deep "
            f"learning pharmacophore model integrated with molecular docking. Top candidates "
            f"were identified, with {top} showing the most favorable binding affinity "
            f"and drug-like physicochemical properties. Subsequent ADMET profiling and "
            f"literature validation confirm {top} as a promising lead for further development."
        ),
        "disease-overview": (
            f"{disease} represents a significant global health burden with millions of "
            f"new cases diagnosed annually. {targets} is a key molecular target in this "
            f"condition, with alterations present in a substantial fraction of patients. "
            f"Understanding the molecular mechanisms and epidemiological patterns is "
            f"essential for rational drug design and therapeutic intervention."
        ),
        "target-analysis": (
            f"The key target proteins identified in this analysis include {targets}. "
            f"Each target was evaluated for structural suitability, disease relevance, "
            f"and druggability. {top} achieved the highest composite score, warranting "
            f"detailed structural and pharmacological characterization. "
            f"{top2} also showed promising binding characteristics."
        ),
        "structural-analysis": (
            f"Structural analysis of {targets} reveals a well-defined binding pocket "
            f"with key residues involved in inhibitor recognition. The binding mode of "
            f"{top} was analyzed using molecular docking, showing favorable interactions "
            f"with the active site. Molecular dynamics simulations confirm stable binding."
        ),
        "drug-candidate": (
            f"{top} was identified as the top hit from the AI-guided {objective.lower()} "
            f"campaign targeting {targets} in {disease}. The compound exhibits favorable "
            f"drug-like properties and satisfies key physicochemical criteria for lead "
            f"optimization. ADMET predictions indicate good oral bioavailability and a "
            f"favorable safety profile."
        ),
        "literature": (
            f"A systematic literature search identified relevant publications on {targets} "
            f"and {disease}. Highly relevant papers describe compounds with in vitro "
            f"activity against the identified targets, supporting the AI-guided screening "
            f"approach. Three key studies provide structural and pharmacological validation."
        ),
        "research-evidence": (
            f"The research evidence combines literature, structural, and clinical data "
            f"to assess confidence in the identified candidates. Literature evidence is "
            f"strong, with multiple independent studies supporting the target rationale. "
            f"Structural evidence from crystallography confirms the binding mode."
        ),
        "ai-recommendations": (
            f"Based on the analysis, the following recommendations are made: (1) Validate "
            f"{top} binding pose with independent MD simulations. (2) Synthesize 5-7 analogs "
            f"for SAR exploration. (3) Run CYP450 and hERG prediction assays. "
            f"(4) Consider combination strategies with existing therapies."
        ),
        "references": (
            f"1. {_format_citation(*_CITATION_POOL[_pseudo(1, seed, 0, len(_CITATION_POOL)-1)])}\n"
            f"2. {_format_citation(*_CITATION_POOL[_pseudo(2, seed, 0, len(_CITATION_POOL)-1)])}\n"
            f"3. {_format_citation(*_CITATION_POOL[_pseudo(3, seed, 0, len(_CITATION_POOL)-1)])}"
        ),
    }

    fig_map = {
        "exec-summary": [_FIGURE_POOL[_pseudo(1, seed, 0, len(_FIGURE_POOL)-1)]],
        "disease-overview": [_FIGURE_POOL[_pseudo(2, seed, 0, len(_FIGURE_POOL)-1)]],
        "target-analysis": [_FIGURE_POOL[_pseudo(3, seed, 0, len(_FIGURE_POOL)-1)]],
        "structural-analysis": [_FIGURE_POOL[_pseudo(4, seed, 0, len(_FIGURE_POOL)-1)]],
        "drug-candidate": [_FIGURE_POOL[_pseudo(5, seed, 0, len(_FIGURE_POOL)-1)]],
        "literature": [_FIGURE_POOL[_pseudo(6, seed, 0, len(_FIGURE_POOL)-1)]],
    }

    cit_map = {
        "exec-summary": [_CITATION_POOL[_pseudo(1, seed, 0, len(_CITATION_POOL)-1)]],
        "disease-overview": [_CITATION_POOL[_pseudo(2, seed, 0, len(_CITATION_POOL)-1)]],
        "target-analysis": [_CITATION_POOL[_pseudo(3, seed, 0, len(_CITATION_POOL)-1)]],
        "literature": [_CITATION_POOL[_pseudo(4, seed, 0, len(_CITATION_POOL)-1)]],
        "drug-candidate": [_CITATION_POOL[_pseudo(5, seed, 0, len(_CITATION_POOL)-1)]],
    }

    content = sections_map.get(section_id, "")
    figures = [f"Fig: {f}" for f in fig_map.get(section_id, [])]
    citations = [_format_citation(*c) for c in cit_map.get(section_id, [])]
    return content, figures, citations


@router.post("/generate", response_model=ReportGenerateResponse, status_code=201)
def generate_report(body: ReportGenerateRequest) -> ReportGenerateResponse:
    session = store.get_session(body.session_id)
    if not session:
        raise HTTPException(status_code=404, detail="Session not found")

    context = session.context
    disease, targets = _parse_query(session.query)
    objective = context.get("define_goal_label", "Hit Discovery")
    objective = objective if isinstance(objective, str) else "Hit Discovery"
    seed = _session_seed(session.id)

    analysis = context.get("configure_analysis_label", "Virtual Screening")
    if isinstance(analysis, list):
        analysis = analysis[0] if analysis else "Virtual Screening"
    status_map: dict[str, SectionStatus] = {
        "exec-summary": SectionStatus.AI_DRAFT,
        "disease-overview": SectionStatus.COMPLETED,
        "target-analysis": SectionStatus.AI_DRAFT,
        "structural-analysis": SectionStatus.NOT_STARTED,
        "drug-candidate": SectionStatus.AI_DRAFT,
        "literature": SectionStatus.COMPLETED,
        "research-evidence": SectionStatus.NOT_STARTED,
        "ai-recommendations": SectionStatus.NOT_STARTED,
        "references": SectionStatus.NOT_STARTED,
    }
    title_map = {
        "exec-summary": "Executive Summary",
        "disease-overview": "Disease Overview",
        "target-analysis": "Target Protein Analysis",
        "structural-analysis": "Structural Analysis",
        "drug-candidate": "Drug Candidate Analysis",
        "literature": "Literature Intelligence",
        "research-evidence": "Research Evidence",
        "ai-recommendations": "AI Recommendations",
        "references": "References",
    }

    sections: list[SectionDef] = []
    section_enrichments: list[tuple[str, list[str], list[str]]] = []
    for i, sid in enumerate(_SECTION_IDS):
        content, figures, citations = _generate_section_content(sid, disease, targets, objective, seed)
        wc = len(content.split()) if content else 0
        sec = SectionDef(
            section_number=f"{i + 1}.",
            title=title_map[sid],
            content=content,
            status=status_map[sid],
            ai_generated=(sid in ("exec-summary", "target-analysis", "structural-analysis", "drug-candidate", "ai-recommendations")),
        )
        sec.word_count = wc
        sections.append(sec)
        section_enrichments.append((sid, figures, citations))

    report = Report(
        id=str(uuid.uuid4()),
        session_id=session.id,
        title=f"AI-Guided {analysis} Report — {disease}",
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
                id=sid,
                section_number=s.section_number,
                title=s.title,
                content=s.content,
                status=s.status.value,
                ai_generated=s.ai_generated,
                word_count=s.word_count,
                figures=figures,
                citations=citations,
            )
            for s, (sid, figures, citations) in zip(sections, section_enrichments)
        ],
    )


@router.get("/{report_id}", response_model=ReportGenerateResponse)
def get_report(report_id: str) -> ReportGenerateResponse:
    report = store.get_report(report_id)
    if not report:
        raise HTTPException(status_code=404, detail="Report not found")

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
                word_count=s.word_count,
            )
            for s in report.sections
        ],
    )
