// Typy domenowe używane w API i store'ach

export type ComparisonStatus = 'ZGODNE' | 'NIEZGODNE' | 'NIEJASNE' | 'BRAK DANYCH' | 'ERROR' | string

export type ComparisonCategory = {
  kategoria: string
  status: ComparisonStatus
  waga_waznosci?: number
  wyjasnienie?: string
  roznice: string[]
  sciezki_ewyp: string[]
  sciezki_wyjasnienie: string[]
  sciezki_roznice?: string[]
}

export type CompareResponse = {
  comparisons: ComparisonCategory[]
}

export type FieldMapping = {
  ewyp_id?: string
  wyjasnienie_id?: string
  ewyp_path: string
  wyjasnienie_path: string
  similarity_score: number
  match_type: 'exact' | 'value_match' | 'name_match' | 'fuzzy' | string
  ewyp_value?: string
  wyjasnienie_value?: string
}

export type SimilarityResponse = {
  mappings: FieldMapping[]
  unmatched_ewyp: string[]
  unmatched_wyjasnienie: string[]
}

export type OcrResponse = {
  result?: unknown
  pages_raw?: unknown
  detail?: string
}

export type ExampleResponse = {
  example: unknown
}

