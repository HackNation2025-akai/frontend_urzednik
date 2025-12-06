const baseUrl =
  (import.meta.env.VITE_API_BASE_URL as string | undefined)?.replace(/\/$/, '') ||
  'http://localhost:8000'

export async function fetchJson<T = unknown>(path: string): Promise<T> {
  const url = path.startsWith('http') ? path : `${baseUrl}${path.startsWith('/') ? '' : '/'}${path}`
  const response = await fetch(url, { headers: { Accept: 'application/json' } })
  if (!response.ok) {
    const text = await response.text()
    throw new Error(text || `Błąd HTTP ${response.status}`)
  }
  return (await response.json()) as T
}

export async function postForm<T>(endpoint: string, formData: FormData): Promise<T> {
  const response = await fetch(`${baseUrl}/${endpoint}`, {
    method: 'POST',
    body: formData,
  })
  if (!response.ok) {
    const text = await response.text()
    throw new Error(text || `Błąd HTTP ${response.status}`)
  }
  return response.json() as Promise<T>
}

export const apiConfig = {
  baseUrl,
}

export const swrFetcher = <T,>(path: string) => fetchJson<T>(path)

