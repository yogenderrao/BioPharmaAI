from app.models.session import ResearchSession
from app.models.report import Report


class InMemoryStore:
    def __init__(self) -> None:
        self._sessions: dict[str, ResearchSession] = {}
        self._reports: dict[str, Report] = {}

    # ── Sessions ──────────────────────────────────────────────────────

    def save_session(self, session: ResearchSession) -> None:
        self._sessions[session.id] = session

    def get_session(self, session_id: str) -> ResearchSession | None:
        return self._sessions.get(session_id)

    def delete_session(self, session_id: str) -> None:
        self._sessions.pop(session_id, None)

    # ── Reports ───────────────────────────────────────────────────────

    def save_report(self, report: Report) -> None:
        self._reports[report.id] = report

    def get_report(self, report_id: str) -> Report | None:
        return self._reports.get(report_id)

    def get_reports_for_session(self, session_id: str) -> list[Report]:
        return [r for r in self._reports.values() if r.session_id == session_id]


store = InMemoryStore()
