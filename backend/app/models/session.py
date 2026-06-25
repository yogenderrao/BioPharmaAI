from dataclasses import dataclass, field
from enum import StrEnum


class StageId(StrEnum):
    DEFINE_GOAL = "define_goal"
    CONFIGURE_ANALYSIS = "configure_analysis"
    SELECT_SOURCES = "select_sources"
    REVIEW_CONTEXT = "review_context"
    GENERATE = "generate"


class SessionStatus(StrEnum):
    NOT_STARTED = "not_started"
    IN_PROGRESS = "in_progress"
    COMPLETED = "completed"


@dataclass
class QuestionOption:
    id: str
    label: str
    description: str


@dataclass
class StageDef:
    id: StageId
    question: str
    options: list[QuestionOption]
    multi_select: bool = False


STAGES: list[StageDef] = [
    StageDef(
        id=StageId.DEFINE_GOAL,
        question="What is the primary goal of this research?",
        options=[
            QuestionOption("hit_discovery", "Hit Discovery", "Identify novel chemical starting points against a target of interest"),
            QuestionOption("lead_optimization", "Lead Optimization", "Improve potency, selectivity, or ADMET properties of an existing lead series"),
            QuestionOption("mechanism", "Mechanism of Action", "Elucidate the molecular mechanism of a compound or biological phenomenon"),
            QuestionOption("admet", "ADMET Profiling", "Predict absorption, distribution, metabolism, excretion, and toxicity profiles"),
        ],
    ),
    StageDef(
        id=StageId.CONFIGURE_ANALYSIS,
        question="What type of analysis should be performed?",
        options=[
            QuestionOption("virtual_screening", "Virtual Screening", "Dock large compound libraries against a protein target"),
            QuestionOption("fragment_based", "Fragment-Based Design", "Build ligands from fragment hits identified by NMR or crystallography"),
            QuestionOption("ai_de_novo", "AI De Novo Design", "Generate novel molecular structures using generative AI models"),
            QuestionOption("hit_expansion", "Hit Expansion", "Explore analog space around a confirmed hit compound"),
        ],
    ),
    StageDef(
        id=StageId.SELECT_SOURCES,
        question="Which data sources should be included?",
        options=[
            QuestionOption("pdb", "PDB", "Protein Data Bank — experimental 3D structures"),
            QuestionOption("chembl", "ChEMBL", "Bioactive molecules with drug-like properties"),
            QuestionOption("pubmed", "PubMed", "Biomedical literature and abstracts"),
            QuestionOption("clinical_trials", "ClinicalTrials.gov", "Clinical trial registrations and results"),
        ],
        multi_select=True,
    ),
    StageDef(
        id=StageId.REVIEW_CONTEXT,
        question="Review your research context before generating the workspace.",
        options=[],
    ),
    StageDef(
        id=StageId.GENERATE,
        question="Your research profile is ready. Generate your workspace to begin.",
        options=[],
    ),
]


@dataclass
class ResearchSession:
    id: str
    query: str
    status: SessionStatus
    current_stage: int
    answers: dict[str, list[str]]
    context: dict[str, str | list[str]]
    created_at: str
    updated_at: str
