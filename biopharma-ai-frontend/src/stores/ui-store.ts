import { create } from 'zustand'

export type ScreenId = 'home' | 'interview' | 'workspace' | 'report' | 'about';

export type ToastType = 'info' | 'success' | 'warning' | 'error';

export interface Toast {
  id: string;
  message: string;
  type: ToastType;
  duration?: number;
}

interface UIState {
  sidebarCollapsed: boolean
  activeScreen: ScreenId
  toasts: Toast[]
  globalSearchQuery: string
  isSearchOverlayOpen: boolean

  setActiveScreen: (screen: ScreenId) => void
  toggleSidebar: () => void
  setSidebarCollapsed: (collapsed: boolean) => void
  showToast: (message: string, type: ToastType, duration?: number) => void
  dismissToast: (id: string) => void
  setSearchQuery: (query: string) => void
  setSearchOverlayOpen: (open: boolean) => void
}

export const useUIStore = create<UIState>((set) => ({
  sidebarCollapsed: false,
  activeScreen: 'home',
  toasts: [],
  globalSearchQuery: '',
  isSearchOverlayOpen: false,

  setActiveScreen: (screen) => set({ activeScreen: screen }),

  toggleSidebar: () => set((state) => ({ sidebarCollapsed: !state.sidebarCollapsed })),

  setSidebarCollapsed: (collapsed) => set({ sidebarCollapsed: collapsed }),

  showToast: (message, type, duration = 4000) => {
    const id = crypto.randomUUID()
    set((state) => ({
      toasts: [...state.toasts, { id, message, type, duration }],
    }))
    if (duration > 0) {
      setTimeout(() => {
        set((state) => ({
          toasts: state.toasts.filter((t) => t.id !== id),
        }))
      }, duration)
    }
  },

  dismissToast: (id) => {
    set((state) => ({
      toasts: state.toasts.filter((t) => t.id !== id),
    }))
  },

  setSearchQuery: (query) => set({ globalSearchQuery: query }),

  setSearchOverlayOpen: (open) => set({ isSearchOverlayOpen: open }),
}))
