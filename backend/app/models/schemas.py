from datetime import datetime, timezone

from pydantic import BaseModel, Field


class HealthResponse(BaseModel):
    status: str = "ok"
    version: str = "0.1.0"
    timestamp: str = Field(default_factory=lambda: datetime.now(timezone.utc).isoformat())


class ResearchStartRequest(BaseModel):
    query: str = Field(..., min_length=1, max_length=1000, description="Initial research query")


class QuestionOptionOut(BaseModel):
    id: str
    label: str
    description: str


class StageQuestionOut(BaseModel):
    stage_id: str
    question: str
    options: list[QuestionOptionOut]
    multi_select: bool = False


class ResearchStartResponse(BaseModel):
    session_id: str
    status: str
    current_stage: StageQuestionOut


class ResearchAnswerRequest(BaseModel):
    session_id: str
    answers: list[str] = Field(..., min_length=1)


class ResearchAnswerResponse(BaseModel):
    session_id: str
    stage: StageQuestionOut | None = None
    is_complete: bool = False
    summary: dict[str, str | list[str]] | None = None


class ReportGenerateRequest(BaseModel):
    session_id: str


class ReportSectionOut(BaseModel):
    id: str = ""
    section_number: str
    title: str
    content: str
    status: str
    ai_generated: bool
    word_count: int = 0
    figures: list[str] = Field(default_factory=list)
    citations: list[str] = Field(default_factory=list)


class ReportGenerateResponse(BaseModel):
    report_id: str
    session_id: str
    title: str
    status: str
    progress: int
    sections: list[ReportSectionOut]


class ErrorResponse(BaseModel):
    detail: str


# ── Workspace Context ──────────────────────────────────────────────────


class WorkspaceStatEntry(BaseModel):
    label: str
    value: str


class WorkspaceDiseaseOverview(BaseModel):
    name: str
    description: str
    stats: list[WorkspaceStatEntry]
    pathways: list[str]


class WorkspaceTargetRanking(BaseModel):
    rank: int
    name: str
    class_name: str
    mw: str
    score: int
    disease_rel: int
    druggability: int
    description: str


class WorkspacePropertyEntry(BaseModel):
    name: str
    value: str
    pct: int
    threshold: str


class WorkspaceDrugCandidate(BaseModel):
    name: str
    formula: str
    properties: list[WorkspacePropertyEntry]
    drug_likeness: int
    tags: list[str] = Field(default_factory=list)


class WorkspaceLiteratureEntry(BaseModel):
    title: str
    authors: str
    journal: str
    relevance: int
    key_finding: str


class WorkspaceAIRecommendation(BaseModel):
    icon: str
    title: str
    text: str
    action: str


class WorkspaceEvidenceScores(BaseModel):
    literature: int
    structural: int
    clinical: int
    overall: int
    summary: str = "Moderate-to-high confidence based on combined evidence."


class WorkspaceContextResponse(BaseModel):
    session_id: str
    disease: WorkspaceDiseaseOverview
    target_rankings: list[WorkspaceTargetRanking]
    drug_candidate: WorkspaceDrugCandidate
    literature: list[WorkspaceLiteratureEntry]
    recommendations: list[WorkspaceAIRecommendation]
    evidence: WorkspaceEvidenceScores
    analysis: str
    objective: str
    sources: list[str]
    created_at: str
