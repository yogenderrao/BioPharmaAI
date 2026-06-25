import { create } from 'zustand'
import type { ResearchSession, SessionId, SessionStatus, ReportStatus } from '@/models/session'

interface SessionState {
  sessions: Map<SessionId, ResearchSession>
  activeSessionId: SessionId | null
  isCreatingSession: boolean

  createSession: (query: string) => SessionId
  loadSession: (id: SessionId) => void
  archiveSession: (id: SessionId) => void
  deleteSession: (id: SessionId) => void
  setActiveSession: (id: SessionId | null) => void
  updateSessionStatus: (id: SessionId, status: SessionStatus) => void
  updateReportStatus: (id: SessionId, status: ReportStatus) => void
}

export const useSessionStore = create<SessionState>((set, get) => ({
  sessions: new Map(),
  activeSessionId: null,
  isCreatingSession: false,

  createSession: (query: string) => {
    const id = crypto.randomUUID()
    const session: ResearchSession = {
      id,
      title: query.slice(0, 60),
      query,
      status: 'draft',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      objective: {
        type: 'discovery',
        targetName: '',
        targetClass: 'kinase',
        therapeuticArea: '',
        method: 'virtual_screening',
      },
      interviewContext: {},
      reportStatus: 'not_started',
    }
    set((state) => {
      const next = new Map(state.sessions)
      next.set(id, session)
      return { sessions: next, activeSessionId: id, isCreatingSession: false }
    })
    return id
  },

  loadSession: (id: SessionId) => {
    const session = get().sessions.get(id)
    if (session) {
      set({ activeSessionId: id })
    }
  },

  archiveSession: (id: SessionId) => {
    set((state) => {
      const next = new Map(state.sessions)
      const existing = next.get(id)
      if (existing) {
        next.set(id, { ...existing, status: 'archived', updatedAt: new Date().toISOString() })
      }
      return { sessions: next }
    })
  },

  deleteSession: (id: SessionId) => {
    set((state) => {
      const next = new Map(state.sessions)
      next.delete(id)
      return {
        sessions: next,
        activeSessionId: state.activeSessionId === id ? null : state.activeSessionId,
      }
    })
  },

  setActiveSession: (id: SessionId | null) => {
    set({ activeSessionId: id })
  },

  updateSessionStatus: (id: SessionId, status: SessionStatus) => {
    set((state) => {
      const next = new Map(state.sessions)
      const existing = next.get(id)
      if (existing) {
        next.set(id, { ...existing, status, updatedAt: new Date().toISOString() })
      }
      return { sessions: next }
    })
  },

  updateReportStatus: (id: SessionId, status: ReportStatus) => {
    set((state) => {
      const next = new Map(state.sessions)
      const existing = next.get(id)
      if (existing) {
        next.set(id, { ...existing, reportStatus: status, updatedAt: new Date().toISOString() })
      }
      return { sessions: next }
    })
  },
}))
