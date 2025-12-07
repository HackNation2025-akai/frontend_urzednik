import { create } from 'zustand'
import { ocrApi } from '@api/ocr'
import type { OcrEndpoint } from '@api/ocr'
import type { OcrResponse } from '@types/domain'

export type OcrKind = 'ewyp' | 'wyjasnienie'
export type ViewMode = 'json' | 'form' | 'pdf'

type FlatField = { path: string; value: string }

function flattenToFields(value: unknown, prefix = ''): FlatField[] {
  if (value === null || value === undefined) return []
  if (Array.isArray(value)) {
    return value.flatMap((item, index) =>
      flattenToFields(item, prefix ? `${prefix}[${index}]` : `[${index}]`),
    )
  }
  if (typeof value === 'object') {
    return Object.entries(value as Record<string, unknown>).flatMap(([key, val]) =>
      flattenToFields(val, prefix ? `${prefix}.${key}` : key),
    )
  }
  return [{ path: prefix || 'value', value: String(value ?? '') }]
}

function pickFirst(result: unknown) {
  if (Array.isArray(result)) return result[0] ?? null
  return result
}

type OcrDocState = {
  file: File | null
  pdfUrl: string | null
  loading: boolean
  progress: number
  error: string | null
  rawJson: string
  formEntries: [string, string][]
  structuredResult: unknown
  ocrData: OcrResponse | null
  viewMode: ViewMode
  hasData: boolean
}

type OcrState = {
  docs: Record<OcrKind, OcrDocState>
}

type OcrActions = {
  setViewMode: (kind: OcrKind, mode: ViewMode) => void
  handlePdfChange: (kind: OcrKind, file: File | null) => void
  handleOcr: (kind: OcrKind) => Promise<void>
  handleJsonUpload: (kind: OcrKind, file: File | null) => Promise<void>
  loadServerExample: (kind: OcrKind) => Promise<void>
  updateField: (kind: OcrKind, path: string, value: string) => void
  clearAll: (kind: OcrKind) => void
}

const endpointMap: Record<OcrKind, OcrEndpoint> = {
  ewyp: 'ocr/ewyp',
  wyjasnienie: 'ocr/wyjasnienie',
}

const emptyDocState: OcrDocState = {
  file: null,
  pdfUrl: null,
  loading: false,
  progress: 0,
  error: null,
  rawJson: '',
  formEntries: [],
  structuredResult: null,
  ocrData: null,
  viewMode: 'json',
  hasData: false,
}

function buildDocStateFromResult(result: unknown, pdfUrl: string | null): Partial<OcrDocState> {
  const picked = pickFirst(result)
  const rawJson = safeStringify(result)
  const flat = flattenToFields(picked)
  const entries = flat.map((f) => [f.path, f.value] as [string, string])
  return {
    structuredResult: picked,
    rawJson,
    formEntries: entries,
    hasData: Boolean(pdfUrl || rawJson || entries.length),
    viewMode: pdfUrl ? 'pdf' : 'form',
  }
}

function safeStringify(value: unknown): string {
  try {
    return JSON.stringify(value, null, 2)
  } catch {
    return String(value)
  }
}

// Lekka randomizacja danych przykładowych (symuluje różne przypadki z serwera)
function mutateExample(example: any): any {
  if (!example || typeof example !== 'object') return example
  const copy = Array.isArray(example) ? [...example] : { ...example }

  const bumpString = (val: any) => {
    if (typeof val !== 'string') return val
    const suffix = Math.floor(Math.random() * 90 + 10) // 10-99
    return `${val} ${suffix}`
  }

  const bumpNumberLike = (val: any) => {
    if (typeof val === 'number') return val + Math.floor(Math.random() * 3)
    if (typeof val === 'string' && /^\d{5,}$/.test(val)) {
      const n = Number(val)
      if (!Number.isNaN(n)) return String(n + Math.floor(Math.random() * 3))
    }
    return val
  }

  const mutateNode = (node: any) => {
    if (Array.isArray(node)) return node.map(mutateNode)
    if (node && typeof node === 'object') {
      const out: any = {}
      for (const [k, v] of Object.entries(node)) {
        if (typeof v === 'string') {
          if (k.toLowerCase().includes('adres') || k.toLowerCase().includes('nazwa') || k.toLowerCase().includes('imie')) {
            out[k] = bumpString(v)
          } else if (k.toLowerCase().includes('pesel') || k.toLowerCase().includes('nip') || k.toLowerCase().includes('regon')) {
            out[k] = bumpNumberLike(v)
          } else {
            out[k] = v
          }
        } else {
          out[k] = mutateNode(v)
        }
      }
      return out
    }
    return node
  }

  return mutateNode(copy)
}

export const useOcrStore = create<OcrState & OcrActions>((set, get) => ({
  docs: {
    ewyp: { ...emptyDocState },
    wyjasnienie: { ...emptyDocState },
  },

  setViewMode: (kind, mode) =>
    set((state) => ({
      docs: {
        ...state.docs,
        [kind]: { ...state.docs[kind], viewMode: mode },
      },
    })),

  handlePdfChange: (kind, file) =>
    set((state) => {
      const prevUrl = state.docs[kind].pdfUrl
      if (prevUrl) URL.revokeObjectURL(prevUrl)
      const nextUrl = file ? URL.createObjectURL(file) : null
      const hasData = Boolean(nextUrl || state.docs[kind].rawJson || state.docs[kind].formEntries.length)
      return {
        docs: {
          ...state.docs,
          [kind]: {
            ...state.docs[kind],
            file,
            pdfUrl: nextUrl,
            ocrData: null,
            rawJson: file ? state.docs[kind].rawJson : '',
            formEntries: file ? state.docs[kind].formEntries : [],
            structuredResult: file ? state.docs[kind].structuredResult : null,
            hasData,
            viewMode: file ? 'pdf' : state.docs[kind].viewMode,
            error: null,
            progress: 0,
          },
        },
      }
    }),

  handleOcr: async (kind) => {
    const state = get()
    const file = state.docs[kind].file
    if (!file) {
      set((s) => ({
        docs: {
          ...s.docs,
          [kind]: { ...s.docs[kind], error: 'Dołącz plik PDF.' },
        },
      }))
      return
    }
    set((s) => ({
      docs: {
        ...s.docs,
          [kind]: { ...s.docs[kind], loading: true, progress: 10, error: null, viewMode: 'pdf' },
      },
    }))
    try {
      // Mock: pobierz przykład i lekko zrandomizuj, po czym symuluj postęp
      const data = await ocrApi.fetchExample(kind)
      const randomized = data?.example ? mutateExample(data.example) : null

      await new Promise<void>((resolve) => {
        const steps = [30, 55, 75, 100]
        steps.forEach((p, idx) => {
          setTimeout(() => {
            set((s) => ({
              docs: {
                ...s.docs,
                [kind]: { ...s.docs[kind], progress: p },
              },
            }))
            if (idx === steps.length - 1) resolve()
          }, 250 + idx * 250)
        })
      })

      const docUpdate = randomized ? buildDocStateFromResult(randomized, get().docs[kind].pdfUrl) : {}
      set((s) => ({
        docs: {
          ...s.docs,
          [kind]: {
            ...s.docs[kind],
            ...docUpdate,
            ocrData: data ?? null,
            loading: false,
            error: randomized ? null : 'Brak danych z serwera',
            viewMode: 'form',
            progress: 100,
          },
        },
      }))
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Nieznany błąd'
      set((s) => ({
        docs: {
          ...s.docs,
          [kind]: { ...s.docs[kind], loading: false, error: message, progress: 0 },
        },
      }))
      console.error('OCR error', err)
    }
  },

  handleJsonUpload: async (kind, jsonFile) => {
    if (!jsonFile) return
    const text = await jsonFile.text()
    try {
      const parsed = JSON.parse(text)
      const docUpdate = buildDocStateFromResult(parsed, get().docs[kind].pdfUrl)
      set((s) => ({
        docs: {
          ...s.docs,
          [kind]: {
            ...s.docs[kind],
            ...docUpdate,
            error: null,
          },
        },
      }))
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Nie udało się sparsować JSON'
      set((s) => ({
        docs: {
          ...s.docs,
          [kind]: { ...s.docs[kind], error: message },
        },
      }))
    }
  },

  loadServerExample: async (kind) => {
    try {
      const data = await ocrApi.fetchExample(kind)
      if (!data?.example) {
        set((s) => ({
          docs: {
            ...s.docs,
            [kind]: { ...s.docs[kind], error: null },
          },
        }))
        return
      }
      const randomized = mutateExample(data.example)
      const docUpdate = buildDocStateFromResult(randomized, get().docs[kind].pdfUrl)
      set((s) => ({
        docs: {
          ...s.docs,
          [kind]: {
            ...s.docs[kind],
            ...docUpdate,
            error: null,
          },
        },
      }))
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Nie udało się pobrać przykładu'
      set((s) => ({
        docs: {
          ...s.docs,
          [kind]: { ...s.docs[kind], error: message },
        },
      }))
    }
  },

  updateField: (kind, path, value) =>
    set((s) => {
      const entries = s.docs[kind].formEntries
      const next = entries.map(([p, v]) => (p === path ? [p, value] : [p, v])) as [string, string][]
      if (!entries.find(([p]) => p === path)) {
        next.push([path, value])
      }
      return {
        docs: {
          ...s.docs,
          [kind]: {
            ...s.docs[kind],
            formEntries: next,
            hasData: true,
          },
        },
      }
    }),

  clearAll: (kind) =>
    set((s) => {
      const prevUrl = s.docs[kind].pdfUrl
      if (prevUrl) URL.revokeObjectURL(prevUrl)
      return {
        docs: {
          ...s.docs,
          [kind]: {
            ...emptyDocState,
          },
        },
      }
    }),
}))

