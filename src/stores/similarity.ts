import { create } from 'zustand'
import { fetchSimilarity } from '@api/similarity'
import type { FieldMapping, SimilarityResponse } from '@types/domain'

type SimilarityState = {
  mappings: FieldMapping[]
  unmatchedEwyp: string[]
  unmatchedWyjasnienie: string[]
  loading: boolean
  error: string | null
}

type SimilarityActions = {
  load: (params: { ewyp: unknown; wyjasnienie: unknown }) => Promise<void>
  getMappingForPath: (path: string | null) => FieldMapping | null
}

export const useSimilarityStore = create<SimilarityState & SimilarityActions>((set, get) => ({
  mappings: [],
  unmatchedEwyp: [],
  unmatchedWyjasnienie: [],
  loading: false,
  error: null,

  load: async (params) => {
    set({ loading: true, error: null })
    try {
      const data: SimilarityResponse = await fetchSimilarity(params.ewyp, params.wyjasnienie)
      set({
        mappings: data.mappings || [],
        unmatchedEwyp: data.unmatched_ewyp || [],
        unmatchedWyjasnienie: data.unmatched_wyjasnienie || [],
        loading: false,
      })
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Nieznany błąd'
      set({ error: message, loading: false })
    }
  },

  getMappingForPath: (path) => {
    if (!path) return null
    return get().mappings.find((m) => m.ewyp_path === path || m.wyjasnienie_path === path) ?? null
  },
}))

