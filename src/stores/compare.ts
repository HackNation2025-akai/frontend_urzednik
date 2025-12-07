import { create } from 'zustand'
import { sendCompareRequest } from '@api/compare'
import type { CompareResponse, ComparisonCategory } from '@types/domain'

type CompareState = {
  result: CompareResponse | null
  loading: boolean
  error: string | null
  highlightedPaths: string[]
}

type CompareActions = {
  runCompare: (params: { ewyp: unknown; wyjasnienie: unknown }) => Promise<void>
  highlightCategory: (item: ComparisonCategory) => void
  clearHighlights: () => void
}

export const useCompareStore = create<CompareState & CompareActions>((set) => ({
  result: null,
  loading: false,
  error: null,
  highlightedPaths: [],

  runCompare: async (params) => {
    set({ loading: true, error: null })
    try {
      const data = await sendCompareRequest(params.ewyp, params.wyjasnienie)
      set({ result: data, highlightedPaths: [], loading: false })
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Nieznany błąd'
      set({ error: message, loading: false })
    }
  },

  highlightCategory: (item) => {
    const paths = item.sciezki_roznice?.length ? item.sciezki_roznice : []
    set({ highlightedPaths: paths })
  },

  clearHighlights: () => set({ highlightedPaths: [] }),
}))

