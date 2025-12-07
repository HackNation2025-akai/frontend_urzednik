import { postJson } from './client'
import type { CompareResponse } from '@types/domain'

export async function sendCompareRequest(ewyp: unknown, wyjasnienie: unknown): Promise<CompareResponse> {
  return postJson<CompareResponse>('compare', { ewyp, wyjasnienie })
}

