import { apiConfig, fetchJson, postForm } from './client'

export type OcrEndpoint = 'ocr' | 'ocr/ewyp' | 'ocr/wyjasnienie'

export type OcrResponse = {
  result?: unknown
  pages_raw?: unknown
  detail?: string
}

export type ExampleResponse = {
  example: unknown
}

export async function sendOcrRequest(params: {
  endpoint: OcrEndpoint
  file: File
  templateJson?: string
}): Promise<OcrResponse> {
  const formData = new FormData()
  formData.append('file', params.file)
  if (params.templateJson?.trim()) {
    formData.append('template_json', params.templateJson.trim())
  }
  return postForm<OcrResponse>(params.endpoint, formData)
}

export const ocrApi = {
  send: sendOcrRequest,
  baseUrl: apiConfig.baseUrl,
  fetchExample: (kind: 'ewyp' | 'wyjasnienie') =>
    fetchJson<ExampleResponse>(`/debug/example/${kind}`),
}

