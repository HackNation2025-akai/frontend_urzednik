import { postJson } from './client'
import type { SimilarityResponse } from '@types/domain'

export async function fetchSimilarity(ewyp: unknown, wyjasnienie: unknown): Promise<SimilarityResponse> {
  return postJson<SimilarityResponse>('similarity', { ewyp, wyjasnienie })
}

