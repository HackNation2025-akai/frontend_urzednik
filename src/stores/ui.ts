import { create } from 'zustand'

export type ViewModeGlobal = 'form' | 'json' | 'pdf'
export type CompareMode = 'ai' | 'json'

type UiState = {
  globalView: ViewModeGlobal
  hoveredPath: string | null
  compareMode: CompareMode
  showDifferences: boolean
  showCommon: boolean
  showInteractive: boolean
}

type UiActions = {
  setGlobalView: (mode: ViewModeGlobal) => void
  setHoveredPath: (path: string | null) => void
  setCompareMode: (mode: CompareMode) => void
  toggleDifferences: () => void
  toggleCommon: () => void
  toggleInteractive: () => void
}

export const useUiStore = create<UiState & UiActions>((set) => ({
  globalView: 'form',
  hoveredPath: null,
  compareMode: 'ai',
  showDifferences: true,
  showCommon: true,
  showInteractive: true,
  setGlobalView: (mode) => set({ globalView: mode }),
  setHoveredPath: (path) => set({ hoveredPath: path }),
  setCompareMode: (mode) => set({ compareMode: mode }),
  toggleDifferences: () => set((s) => ({ showDifferences: !s.showDifferences })),
  toggleCommon: () => set((s) => ({ showCommon: !s.showCommon })),
  toggleInteractive: () => set((s) => ({ showInteractive: !s.showInteractive })),
}))

