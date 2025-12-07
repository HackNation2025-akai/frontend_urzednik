const baseUrl =
  (import.meta.env.VITE_API_BASE_URL as string | undefined)?.replace(/\/$/, '') ||
  'http://localhost:8000'

export class ApiError extends Error {
  status: number
  payload?: unknown
  constructor(message: string, status: number, payload?: unknown) {
    super(message)
    this.name = 'ApiError'
    this.status = status
    this.payload = payload
  }
}

async function handleResponse<T>(response: Response): Promise<T> {
  if (response.ok) {
    try {
      return (await response.json()) as T
    } catch {
      return undefined as T
    }
  }
  let payload: unknown = null
  let message = `Błąd HTTP ${response.status}`
  try {
    payload = await response.json()
    const detail = (payload as { detail?: string })?.detail
    if (detail) message = detail
  } catch {
    try {
      message = (await response.text()) || message
    } catch {
      /* ignore */
    }
  }
  // log diagnostically
  console.error('API error', { status: response.status, message, payload })
  throw new ApiError(message, response.status, payload)
}

export async function fetchJson<T = unknown>(path: string): Promise<T> {
  const url = path.startsWith('http') ? path : `${baseUrl}${path.startsWith('/') ? '' : '/'}${path}`
  const response = await fetch(url, { headers: { Accept: 'application/json' } })
  return handleResponse<T>(response)
}

export async function postForm<T>(endpoint: string, formData: FormData): Promise<T> {
  const response = await fetch(`${baseUrl}/${endpoint}`, {
    method: 'POST',
    body: formData,
  })
  return handleResponse<T>(response)
}

export async function postJson<T>(endpoint: string, payload: unknown): Promise<T> {
  const response = await fetch(`${baseUrl}/${endpoint}`, {
    method: 'POST',
    headers: {
      Accept: 'application/json',
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(payload),
  })
  return handleResponse<T>(response)
}

export const apiConfig = {
  baseUrl,
}

export const swrFetcher = <T,>(path: string) => fetchJson<T>(path)

