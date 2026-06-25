import { create } from 'zustand'
import type { ReportSection, AISuggestion, SectionId, SectionStatus, SuggestionStatus } from '@/models/report'
import { generateReport as apiGenerateReport, fetchReport as apiFetchReport } from '@/api/research'
import type { ReportSectionOut } from '@/api/research'

export interface WorkspaceContext {
  disease: string
  objective: string
  targetProteins: string[]
  drugCandidates: string[]
  description: string
}

interface ReportState {
  sessionId: string | null
  reportId: string | null
  workspaceContext: WorkspaceContext | null
  sections: ReportSection[]
  activeSectionId: SectionId | null
  aiSuggestions: AISuggestion[]
  isGenerating: boolean
  backendReportId: string | null

  createReport: (sessionId: string, context: WorkspaceContext) => string
  loadReport: (reportId: string) => void
  generateFromBackend: (sessionId: string) => Promise<string>
  fetchFromBackend: (reportId: string) => Promise<void>
  setSections: (sections: ReportSection[]) => void
  setActiveSection: (sectionId: SectionId) => void
  updateSectionContent: (sectionId: SectionId, content: string) => void
  updateSectionStatus: (sectionId: SectionId, status: SectionStatus) => void
  addSection: (afterId: SectionId, section: ReportSection) => void
  removeSection: (sectionId: SectionId) => void
  reorderSection: (sectionId: SectionId, newIndex: number) => void
  setAISuggestions: (suggestions: AISuggestion[]) => void
  acceptSuggestion: (suggestionId: string) => void
  dismissSuggestion: (suggestionId: string) => void
  setIsGenerating: (isGenerating: boolean) => void
  resetReport: () => void
}

function mapApiSections(apiSections: ReportSectionOut[]): ReportSection[] {
  return apiSections.map((s) => ({
    id: s.id || s.section_number,
    sectionNumber: s.section_number,
    title: s.title,
    content: s.content,
    status: s.status as SectionStatus,
    aiGenerated: s.ai_generated,
    wordCount: s.word_count,
    figures: s.figures.map((f, i) => ({
      id: `${s.id}-fig-${i}`,
      label: f.startsWith('Fig: ') ? f.slice(5) : f,
      type: 'chart' as const,
    })),
    citations: s.citations.map((c, i) => ({
      id: `${s.id}-cit-${i}`,
      text: c,
      suggested: true,
    })),
    suggestions: [],
  }))
}

function makeTemplateSections(context: WorkspaceContext): ReportSection[] {
  const c = context
  const topCand = c.drugCandidates[0] ?? 'BIO-0000'
  const tList = c.targetProteins.slice(0, 3).join(', ')
  return [
    {
      id: 'exec-summary', sectionNumber: '1.', title: 'Executive Summary',
      content: `This report presents an AI-guided ${c.objective.toLowerCase()} campaign targeting ${tList} in ${c.disease}. A library of compounds was screened using a deep learning pharmacophore model integrated with molecular docking. Top candidates were identified, with ${topCand} showing the most favorable binding affinity, drug-like physicochemical properties, and a novel binding mode. Subsequent ADMET profiling and literature validation confirm ${topCand} as a promising lead for further development.`,
      status: 'ai_draft' as SectionStatus, aiGenerated: true, wordCount: 0, figures: [], citations: [], suggestions: [],
    },
    {
      id: 'disease-overview', sectionNumber: '2.', title: 'Disease Overview',
      content: `${c.disease} represents a significant global health burden. ${c.description} Understanding the molecular basis and epidemiological patterns of ${c.disease} is essential for rational drug design and therapeutic intervention.`,
      status: 'completed' as SectionStatus, aiGenerated: false, wordCount: 0, figures: [], citations: [], suggestions: [],
    },
    {
      id: 'target-analysis', sectionNumber: '3.', title: 'Target Protein Analysis',
      content: `The key target proteins identified in this analysis include ${tList}. Each target was evaluated for structural suitability, disease relevance, and druggability. ${topCand} achieved the highest composite score, warranting detailed structural and pharmacological characterization.`,
      status: 'ai_draft' as SectionStatus, aiGenerated: true, wordCount: 0, figures: [], citations: [], suggestions: [],
    },
    {
      id: 'structural-analysis', sectionNumber: '4.', title: 'Structural Analysis',
      content: '', status: 'not_started' as SectionStatus, aiGenerated: false, wordCount: 0, figures: [], citations: [], suggestions: [],
    },
    {
      id: 'drug-candidate', sectionNumber: '5.', title: `Drug Candidate Analysis: ${topCand}`,
      content: `${topCand} was identified as the top hit from the AI-guided ${c.objective.toLowerCase()} campaign targeting ${tList} in ${c.disease}. The compound exhibits favorable drug-like properties and satisfies key physicochemical criteria for lead optimization.`,
      status: 'ai_draft' as SectionStatus, aiGenerated: true, wordCount: 0, figures: [], citations: [], suggestions: [],
    },
    {
      id: 'literature', sectionNumber: '6.', title: 'Literature Intelligence',
      content: `A systematic literature search identified relevant publications on ${tList} and ${c.disease}. Highly relevant papers describe compounds with in vitro activity against the identified targets, supporting the AI-guided screening approach.`,
      status: 'completed' as SectionStatus, aiGenerated: false, wordCount: 0, figures: [], citations: [], suggestions: [],
    },
    {
      id: 'research-evidence', sectionNumber: '7.', title: 'Research Evidence',
      content: '', status: 'not_started' as SectionStatus, aiGenerated: false, wordCount: 0, figures: [], citations: [], suggestions: [],
    },
    {
      id: 'ai-recommendations', sectionNumber: '8.', title: 'AI Recommendations',
      content: '', status: 'not_started' as SectionStatus, aiGenerated: false, wordCount: 0, figures: [], citations: [], suggestions: [],
    },
    {
      id: 'references', sectionNumber: '9.', title: 'References',
      content: '', status: 'not_started' as SectionStatus, aiGenerated: false, wordCount: 0, figures: [], citations: [], suggestions: [],
    },
  ]
}

export const useReportStore = create<ReportState>((set) => ({
  sessionId: null,
  reportId: null,
  workspaceContext: null,
  sections: [],
  activeSectionId: null,
  aiSuggestions: [],
  isGenerating: false,
  backendReportId: null,

  createReport: (sessionId: string, context: WorkspaceContext) => {
    const reportId = crypto.randomUUID()

    const sections = makeTemplateSections(context)
    set({
      sessionId,
      reportId,
      workspaceContext: context,
      sections,
      activeSectionId: 'exec-summary',
      aiSuggestions: [],
      isGenerating: false,
    })

    apiGenerateReport(sessionId).then((resp) => {
      const apiSections = mapApiSections(resp.sections)
      set({
        sections: apiSections,
        backendReportId: resp.report_id,
      })
    }).catch(() => {
      // backend unavailable — keep template content
    })

    return reportId
  },

  loadReport: (reportId: string) => {
    set({ reportId, sessionId: reportId })
  },

  generateFromBackend: async (sessionId: string) => {
    const resp = await apiGenerateReport(sessionId)
    const sections = mapApiSections(resp.sections)
    set({
      sessionId,
      reportId: resp.report_id,
      backendReportId: resp.report_id,
      sections,
      activeSectionId: sections[0]?.id ?? null,
      workspaceContext: null,
    })
    return resp.report_id
  },

  fetchFromBackend: async (reportId: string) => {
    const resp = await apiFetchReport(reportId)
    const sections = mapApiSections(resp.sections)
    set({
      reportId: resp.report_id,
      sessionId: resp.session_id,
      backendReportId: resp.report_id,
      sections,
      activeSectionId: sections[0]?.id ?? null,
    })
  },

  setSections: (sections) => {
    set({
      sections,
      activeSectionId: sections[0]?.id ?? null,
    })
  },

  setActiveSection: (sectionId) => {
    set({ activeSectionId: sectionId })
  },

  updateSectionContent: (sectionId, content) => {
    set((state) => ({
      sections: state.sections.map((s) =>
        s.id === sectionId
          ? { ...s, content, wordCount: content.split(/\s+/).filter(Boolean).length }
          : s
      ),
    }))
  },

  updateSectionStatus: (sectionId, status) => {
    set((state) => ({
      sections: state.sections.map((s) =>
        s.id === sectionId ? { ...s, status } : s
      ),
    }))
  },

  addSection: (afterId, section) => {
    set((state) => {
      const idx = state.sections.findIndex((s) => s.id === afterId)
      const next = [...state.sections]
      next.splice(idx + 1, 0, section)
      return { sections: next }
    })
  },

  removeSection: (sectionId) => {
    set((state) => ({
      sections: state.sections.filter((s) => s.id !== sectionId),
      activeSectionId: state.activeSectionId === sectionId
        ? state.sections[0]?.id ?? null
        : state.activeSectionId,
    }))
  },

  reorderSection: (sectionId, newIndex) => {
    set((state) => {
      const items = [...state.sections]
      const idx = items.findIndex((s) => s.id === sectionId)
      if (idx === -1) return state
      const [item] = items.splice(idx, 1)
      items.splice(newIndex, 0, item)
      return { sections: items }
    })
  },

  setAISuggestions: (suggestions) => set({ aiSuggestions: suggestions }),

  acceptSuggestion: (suggestionId) => {
    set((state) => ({
      aiSuggestions: state.aiSuggestions.map((s) =>
        s.id === suggestionId ? { ...s, status: 'accepted' as SuggestionStatus } : s
      ),
    }))
  },

  dismissSuggestion: (suggestionId) => {
    set((state) => ({
      aiSuggestions: state.aiSuggestions.map((s) =>
        s.id === suggestionId ? { ...s, status: 'dismissed' as SuggestionStatus } : s
      ),
    }))
  },

  setIsGenerating: (isGenerating) => set({ isGenerating }),

  resetReport: () => {
    set({
      sessionId: null,
      sections: [],
      activeSectionId: null,
      aiSuggestions: [],
      isGenerating: false,
    })
  },
}))
