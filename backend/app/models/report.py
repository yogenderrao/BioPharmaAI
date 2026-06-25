from dataclasses import dataclass, field
from enum import StrEnum


class SectionStatus(StrEnum):
    NOT_STARTED = "not_started"
    AI_DRAFT = "ai_draft"
    COMPLETED = "completed"


class ReportStatus(StrEnum):
    DRAFT = "draft"
    GENERATED = "generated"


@dataclass
class SectionDef:
    section_number: str
    title: str
    content: str
    status: SectionStatus
    ai_generated: bool
    word_count: int = 0


@dataclass
class Report:
    id: str
    session_id: str
    title: str
    status: ReportStatus
    sections: list[SectionDef]
    generated_at: str

    @property
    def progress(self) -> int:
        done = sum(1 for s in self.sections if s.status in (SectionStatus.COMPLETED, SectionStatus.AI_DRAFT))
        return round(done / len(self.sections) * 100) if self.sections else 0
