import hashlib
from datetime import datetime, timezone

from fastapi import APIRouter, HTTPException
import uuid

from app.storage.memory import store
from app.models.session import ResearchSession, SessionStatus, STAGES, StageId
from app.models.schemas import (
    ResearchStartRequest,
    ResearchStartResponse,
    ResearchAnswerRequest,
    ResearchAnswerResponse,
    StageQuestionOut,
    QuestionOptionOut,
    WorkspaceContextResponse,
    WorkspaceDiseaseOverview,
    WorkspaceTargetRanking,
    WorkspaceDrugCandidate,
    WorkspacePropertyEntry,
    WorkspaceStatEntry,
    WorkspaceLiteratureEntry,
    WorkspaceAIRecommendation,
    WorkspaceEvidenceScores,
)

router = APIRouter(prefix="/research", tags=["research"])


def _option_out(o: object) -> QuestionOptionOut:
    return QuestionOptionOut(id=o.id, label=o.label, description=o.description)


def _stage_out(stage_idx: int) -> StageQuestionOut | None:
    if stage_idx < 0 or stage_idx >= len(STAGES):
        return None
    s = STAGES[stage_idx]
    return StageQuestionOut(
        stage_id=s.id.value,
        question=s.question,
        options=[_option_out(o) for o in s.options],
        multi_select=s.multi_select,
    )


@router.post("/start", response_model=ResearchStartResponse, status_code=201)
def start_research(body: ResearchStartRequest) -> ResearchStartResponse:
    session_id = str(uuid.uuid4())
    now = datetime.now(timezone.utc).isoformat()

    session = ResearchSession(
        id=session_id,
        query=body.query,
        status=SessionStatus.IN_PROGRESS,
        current_stage=0,
        answers={},
        context={"query": body.query},
        created_at=now,
        updated_at=now,
    )
    store.save_session(session)

    return ResearchStartResponse(
        session_id=session_id,
        status=session.status.value,
        current_stage=_stage_out(0),
    )


@router.post("/answer", response_model=ResearchAnswerResponse)
def answer_question(body: ResearchAnswerRequest) -> ResearchAnswerResponse:
    session = store.get_session(body.session_id)
    if not session:
        raise HTTPException(status_code=404, detail="Session not found")

    stage_idx = session.current_stage
    if stage_idx >= len(STAGES):
        raise HTTPException(status_code=400, detail="All questions already answered")

    current = STAGES[stage_idx]
    session.answers[current.id.value] = body.answers
    session.context[current.id.value] = (
        body.answers if current.multi_select else body.answers[0]
    )

    option_map = {o.id: o.label for o in current.options}
    if current.multi_select:
        labels = [option_map.get(a, a) for a in body.answers]
        session.context[f"{current.id.value}_label"] = labels
    else:
        session.context[f"{current.id.value}_label"] = option_map.get(body.answers[0], body.answers[0])

    session.current_stage = stage_idx + 1
    session.updated_at = datetime.now(timezone.utc).isoformat()

    # ── REVIEW_CONTEXT stage: return summary ──────────────────────────
    if current.id == StageId.REVIEW_CONTEXT:
        session.status = SessionStatus.COMPLETED
        store.save_session(session)
        return ResearchAnswerResponse(
            session_id=session.id,
            is_complete=True,
            summary=dict(session.context),
        )

    # ── GENERATE stage: final ─────────────────────────────────────────
    if current.id == StageId.GENERATE:
        session.status = SessionStatus.COMPLETED
        store.save_session(session)
        return ResearchAnswerResponse(
            session_id=session.id,
            is_complete=True,
            summary=dict(session.context),
        )

    # ── Next stage ────────────────────────────────────────────────────
    store.save_session(session)
    return ResearchAnswerResponse(
        session_id=session.id,
        stage=_stage_out(session.current_stage),
    )


# ── Workspace Context Generation ──────────────────────────────────────


_CHEM_CLASSES = [
    "Quinazoline", "Pyrimidine", "Aminopyrimidine",
    "Pyrrolopyrimidine", "Triazolopyrazine", "Imidazopyridine",
    "Pyrazolopyrimidine", "Quinoline", "Isoquinoline", "Phthalazine",
]

_PROPERTY_TEMPLATES: list[dict] = [
    {"name": "Mol. Weight", "threshold": "< 500 Da"},
    {"name": "logP", "threshold": "≤ 5"},
    {"name": "HBA", "threshold": "≤ 10"},
    {"name": "HBD", "threshold": "≤ 5"},
    {"name": "TPSA", "threshold": "< 140 Å²"},
]

_AUTHOR_POOL = [
    "Park J., Kumar S., Lee H.",
    "Richardson A., Zhao W., Martinez G.",
    "Martinez G., Chen L., Okafor E.",
    "Williams T., Kim J., Patel R.",
    "Zhang Y., Liu X., Anderson M.",
    "Thompson R., Garcia M., Brown K.",
]

_JOURNAL_POOL = [
    "J. Med. Chem. 2026",
    "Nat. Commun. 2026",
    "Cell 2026",
    "Science 2026",
    "Nature 2026",
    "ACS Chem. Biol. 2026",
]

_RECOMMENDATION_TEMPLATES = [
    {"icon": "⚠️", "title": "Validate binding pose", "action": "Run validation"},
    {"icon": "📈", "title": "SAR exploration suggested", "action": "Configure library"},
    {"icon": "📄", "title": "Cite relevant literature", "action": "Add to report"},
    {"icon": "🧪", "title": "ADMET prediction ready", "action": "Run ADMET"},
]


def _parse_query(query: str) -> tuple[str, str]:
    stopwords = {"find", "search", "identify", "discover", "target", "inhibit",
                 "inhibitors", "inhibitor", "drug", "new", "novel", "for", "the", "a", "an"}
    words = query.split()
    clean = [w.strip(".,;:!?") for w in words if w.lower() not in stopwords]
    mid = len(clean) // 2
    target = " ".join(clean[:mid]) if clean else "the identified targets"
    disease = " ".join(clean[mid:]) if len(clean) > mid else target
    return disease, target


def _session_seed(session_id: str) -> int:
    return int(hashlib.sha256(session_id.encode()).hexdigest(), 16)


def _pseudo(val: int, seed: int, lo: int = 0, hi: int = 100) -> int:
    """Deterministic pseudo-random integer in [lo, hi]."""
    return lo + ((seed * val * 2654435761) % (hi - lo + 1))


def _compound_name(rank: int, seed: int) -> str:
    code = 7000 + _pseudo(rank + 1, seed, 0, 1999)
    return f"BIO-{code}"


def _generate_disease_data(disease: str, target: str, seed: int) -> WorkspaceDiseaseOverview:
    stat_templates = [
        ("Annual Cases", ["1.8M", "2.1M", "0.9M", "3.2M", "1.2M"]),
        ("5-Year Survival", ["19%", "12%", "65%", "8%", "42%"]),
        ("Target Prevalence", ["50–60%", "30–45%", "70–80%", "15–25%", "55–70%"]),
        ("Mutation in Resistance", ["60%", "40%", "75%", "25%", "50%"]),
    ]
    idx = _pseudo(1, seed, 0, len(stat_templates) - 1)
    stats = [
        WorkspaceStatEntry(label=label, value=values[_pseudo(i + 1, seed, 0, len(values) - 1)])
        for i, (label, values) in enumerate(stat_templates)
    ]

    pathway_pool = [
        [f"{target} → RAS → RAF → MEK → ERK", "PI3K → AKT → mTOR", "JAK → STAT3", "PLCγ → PKC"],
        ["Wnt → β-catenin → TCF/LEF", "Hedgehog → Gli", "Notch → CSL", "TGFβ → SMAD"],
        ["MAPK → p38 → MK2", "NF-κB → IKK", "cAMP → PKA → CREB", "Ca²⁺ → Calcineurin → NFAT"],
        ["RTK → GRB2 → SOS → RAS", "FAK → Src → Paxillin", "Rho → ROCK → MLC", "mTORC1 → S6K → S6"],
    ]
    pw_idx = _pseudo(2, seed, 0, len(pathway_pool) - 1)
    pathways = pathway_pool[pw_idx]

    return WorkspaceDiseaseOverview(
        name=disease,
        description=(
            f"{disease} represents a significant global health burden. {target} is a key molecular target "
            f"in this condition, with alterations present in a substantial fraction of patients. "
            f"Understanding the molecular mechanisms and epidemiological patterns is essential "
            f"for rational drug design and therapeutic intervention."
        ),
        stats=stats,
        pathways=pathways,
    )


def _generate_target_rankings(target: str, seed: int) -> list[WorkspaceTargetRanking]:
    desc_prefixes = [
        f"High-confidence hit targeting {target}",
        f"Promising candidate against {target}",
        f"Selective binder to {target} active site",
        f"Allosteric modulator of {target}",
        f"Fragment-based lead targeting {target}",
    ]
    rankings = []
    for rank in range(1, 6):
        t_seed = seed + rank
        name = _compound_name(rank, seed)
        rankings.append(WorkspaceTargetRanking(
            rank=rank,
            name=name,
            class_name=_CHEM_CLASSES[_pseudo(rank + 3, seed, 0, len(_CHEM_CLASSES) - 1)],
            mw=f"{_pseudo(rank + 5, seed, 420, 540) / 10:.1f}",
            score=100 - _pseudo(rank, t_seed, 0, 25),
            disease_rel=100 - _pseudo(rank + 1, t_seed, 0, 30),
            druggability=100 - _pseudo(rank + 2, t_seed, 5, 25),
            description=desc_prefixes[_pseudo(rank + 4, seed, 0, len(desc_prefixes) - 1)],
        ))
    return rankings


def _generate_drug_candidate(top: WorkspaceTargetRanking, seed: int) -> WorkspaceDrugCandidate:
    prop_values: list[dict] = [
        {"value": f"{_pseudo(1, seed, 420, 540) / 10:.1f} Da", "pct": _pseudo(2, seed, 45, 80)},
        {"value": f"{_pseudo(3, seed, 10, 50) / 10:.1f}", "pct": _pseudo(4, seed, 40, 75)},
        {"value": str(_pseudo(5, seed, 3, 10)), "pct": _pseudo(6, seed, 35, 70)},
        {"value": str(_pseudo(7, seed, 1, 5)), "pct": _pseudo(8, seed, 25, 55)},
        {"value": f"{_pseudo(9, seed, 60, 130)} Å²", "pct": _pseudo(10, seed, 40, 75)},
    ]
    properties = [
        WorkspacePropertyEntry(name=t["name"], value=pv["value"], pct=pv["pct"], threshold=t["threshold"])
        for t, pv in zip(_PROPERTY_TEMPLATES, prop_values)
    ]
    lipinski_ok = _pseudo(16, seed, 0, 1)
    lead_like = _pseudo(17, seed, 0, 1)
    pains_alerts = _pseudo(18, seed, 0, 2)
    tags = [
        "Lipinski OK" if lipinski_ok else "Lipinski: 1 violation",
        "Lead-like" if lead_like else "Non-lead",
        f"PAINS: {pains_alerts} alert{'s' if pains_alerts != 1 else ''}",
    ]
    return WorkspaceDrugCandidate(
        name=top.name,
        formula=f"C{_pseudo(11, seed, 20, 36)}H{_pseudo(12, seed, 20, 40)}"
                f"{_choice(['FN', 'ClN', 'N', 'FNO'], seed)}{_pseudo(13, seed, 2, 6)}O{_pseudo(14, seed, 1, 4)}",
        properties=properties,
        drug_likeness=_pseudo(15, seed, 65, 95),
        tags=tags,
    )


def _choice(options: list[str], seed: int) -> str:
    return options[_pseudo(99, seed, 0, len(options) - 1)]


def _generate_literature(target: str, disease: str, seed: int) -> list[WorkspaceLiteratureEntry]:
    titles = [
        f"Novel inhibitors of {target} with enhanced selectivity for {disease} therapy",
        f"Structural basis of {target} inhibition by next-generation targeted therapeutics",
        f"AI-driven discovery of first-in-class {target} inhibitors with novel binding modes",
    ]
    findings = [
        f"Identified lead compounds with IC50 < 10 nM against {target}; >30x selectivity over wild-type",
        f"Cryo-EM structures reveal novel binding mode exploiting conformational flexibility in {target}",
        f"Deep learning pharmacophore model screened compound library; high hit rate validated",
    ]
    return [
        WorkspaceLiteratureEntry(
            title=titles[i],
            authors=_AUTHOR_POOL[_pseudo(i + 1, seed + i, 0, len(_AUTHOR_POOL) - 1)],
            journal=_JOURNAL_POOL[_pseudo(i + 2, seed + i, 0, len(_JOURNAL_POOL) - 1)],
            relevance=95 - _pseudo(i + 3, seed + i, 0, 15),
            key_finding=findings[i],
        )
        for i in range(3)
    ]


def _generate_recommendations(top_candidate: str, seed: int) -> list[WorkspaceAIRecommendation]:
    texts = [
        f"{top_candidate} docking score requires validation with independent MD simulations to confirm stable binding in the target pocket.",
        f"Synthesize 5-7 analogs with substitutions at key positions to explore the binding pocket topology.",
        f"Highly relevant papers identified showing similar scaffolds with in vitro activity against the target.",
        f"{top_candidate} passes Lipinski rules. Run CYP450 and hERG prediction before synthesis prioritization.",
    ]
    return [
        WorkspaceAIRecommendation(
            icon=rec["icon"],
            title=rec["title"],
            text=texts[i].replace("{top}", top_candidate),
            action=rec["action"],
        )
        for i, rec in enumerate(_RECOMMENDATION_TEMPLATES)
    ]


def _generate_evidence(seed: int) -> WorkspaceEvidenceScores:
    lit = _pseudo(1, seed, 60, 95)
    struct = _pseudo(2, seed, 55, 90)
    clin = _pseudo(3, seed, 40, 80)
    overall = (lit + struct + clin) // 3
    if overall >= 80:
        summary = "High confidence. Strong evidence across all domains with robust literature and structural support."
    elif overall >= 65:
        summary = "Moderate-to-high confidence. Literature support is strong, but clinical evidence is limited to early-stage trials."
    elif overall >= 50:
        summary = "Moderate confidence. Further experimental validation is recommended to strengthen findings."
    else:
        summary = "Low confidence. Preliminary findings require substantial additional evidence."
    return WorkspaceEvidenceScores(
        literature=lit,
        structural=struct,
        clinical=clin,
        overall=overall,
        summary=summary,
    )


# ── Workspace Endpoint ────────────────────────────────────────────────


@router.get("/{session_id}/workspace", response_model=WorkspaceContextResponse)
def get_workspace_context(session_id: str) -> WorkspaceContextResponse:
    session = store.get_session(session_id)
    if not session:
        raise HTTPException(status_code=404, detail="Session not found")

    context = session.context
    disease, target = _parse_query(session.query)

    objective = context.get("define_goal_label", "Hit Discovery")
    if isinstance(objective, list):
        objective = objective[0] if objective else "Hit Discovery"

    analysis = context.get("configure_analysis_label", "Virtual Screening")
    if isinstance(analysis, list):
        analysis = analysis[0] if analysis else "Virtual Screening"

    sources_raw = context.get("select_sources_label", ["PDB"])
    if isinstance(sources_raw, str):
        sources = [sources_raw]
    else:
        sources = sources_raw

    seed = _session_seed(session.id)

    rankings = _generate_target_rankings(target, seed)
    top = rankings[0]

    return WorkspaceContextResponse(
        session_id=session.id,
        disease=_generate_disease_data(disease, target, seed),
        target_rankings=rankings,
        drug_candidate=_generate_drug_candidate(top, seed),
        literature=_generate_literature(target, disease, seed),
        recommendations=_generate_recommendations(top.name, seed),
        evidence=_generate_evidence(seed),
        analysis=analysis,
        objective=objective,
        sources=sources,
        created_at=session.created_at,
    )
