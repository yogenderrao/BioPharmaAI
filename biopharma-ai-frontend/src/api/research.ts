const API_BASE = 'http://127.0.0.1:8000/api/v1'

export interface QuestionOptionOut {
  id: string
  label: string
  description: string
}

export interface StageQuestionOut {
  stage_id: string
  question: string
  options: QuestionOptionOut[]
  multi_select: boolean
}

export interface ResearchStartResponse {
  session_id: string
  status: string
  current_stage: StageQuestionOut
}

export interface ResearchAnswerResponse {
  session_id: string
  stage?: StageQuestionOut
  is_complete: boolean
  summary?: Record<string, string | string[]>
}

export interface WorkspaceStatEntry {
  label: string
  value: string
}

export interface WorkspaceDiseaseOverview {
  name: string
  description: string
  stats: WorkspaceStatEntry[]
  pathways: string[]
}

export interface WorkspaceTargetRanking {
  rank: number
  name: string
  class_name: string
  mw: string
  score: number
  disease_rel: number
  druggability: number
}

export interface WorkspacePropertyEntry {
  name: string
  value: string
  pct: number
  threshold: string
}

export interface WorkspaceDrugCandidate {
  name: string
  formula: string
  properties: WorkspacePropertyEntry[]
  drug_likeness: number
  tags: string[]
}

export interface WorkspaceLiteratureEntry {
  title: string
  authors: string
  journal: string
  relevance: number
  key_finding: string
}

export interface WorkspaceAIRecommendation {
  icon: string
  title: string
  text: string
  action: string
}

export interface WorkspaceEvidenceScores {
  literature: number
  structural: number
  clinical: number
  overall: number
  summary: string
}

export interface WorkspaceContextResponse {
  session_id: string
  disease: WorkspaceDiseaseOverview
  target_rankings: WorkspaceTargetRanking[]
  drug_candidate: WorkspaceDrugCandidate
  literature: WorkspaceLiteratureEntry[]
  recommendations: WorkspaceAIRecommendation[]
  evidence: WorkspaceEvidenceScores
  analysis: string
  objective: string
  sources: string[]
  created_at: string
}

export async function fetchWorkspace(sessionId: string): Promise<WorkspaceContextResponse> {
  const res = await fetch(`${API_BASE}/research/${encodeURIComponent(sessionId)}/workspace`)
  if (!res.ok) {
    const err = await res.json().catch(() => ({ detail: `HTTP ${res.status}` }))
    throw new Error(err.detail ?? `fetchWorkspace failed: ${res.status}`)
  }
  return res.json()
}

export async function startResearch(query: string): Promise<ResearchStartResponse> {
  const res = await fetch(`${API_BASE}/research/start`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ query }),
  })
  if (!res.ok) {
    const err = await res.json().catch(() => ({ detail: `HTTP ${res.status}` }))
    throw new Error(err.detail ?? `startResearch failed: ${res.status}`)
  }
  return res.json()
}

export async function answerQuestion(
  sessionId: string,
  answers: string[],
): Promise<ResearchAnswerResponse> {
  const res = await fetch(`${API_BASE}/research/answer`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ session_id: sessionId, answers }),
  })
  if (!res.ok) {
    const err = await res.json().catch(() => ({ detail: `HTTP ${res.status}` }))
    throw new Error(err.detail ?? `answerQuestion failed: ${res.status}`)
  }
  return res.json()
}

export interface ReportSectionOut {
  id: string
  section_number: string
  title: string
  content: string
  status: string
  ai_generated: boolean
  word_count: number
  figures: string[]
  citations: string[]
}

export interface ReportGenerateResponse {
  report_id: string
  session_id: string
  title: string
  status: string
  progress: number
  sections: ReportSectionOut[]
}

export async function generateReport(sessionId: string): Promise<ReportGenerateResponse> {
  const res = await fetch(`${API_BASE}/report/generate`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ session_id: sessionId }),
  })
  if (!res.ok) {
    const err = await res.json().catch(() => ({ detail: `HTTP ${res.status}` }))
    throw new Error(err.detail ?? `generateReport failed: ${res.status}`)
  }
  return res.json()
}

export async function fetchReport(reportId: string): Promise<ReportGenerateResponse> {
  const res = await fetch(`${API_BASE}/report/${encodeURIComponent(reportId)}`)
  if (!res.ok) {
    const err = await res.json().catch(() => ({ detail: `HTTP ${res.status}` }))
    throw new Error(err.detail ?? `fetchReport failed: ${res.status}`)
  }
  return res.json()
}
