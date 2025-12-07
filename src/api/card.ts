import type { AccidentCard } from '@types/card'
import { apiConfig } from './client'

export const cardApi = {
  async generatePdf(data: AccidentCard): Promise<Blob> {
    const resp = await fetch(`${apiConfig.baseUrl}/wypadek/karta/pdf`, {
      method: 'POST',
      headers: {
        Accept: 'application/pdf',
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(data),
    })
    if (!resp.ok) {
      const text = await resp.text().catch(() => '')
      throw new Error(text || `Błąd generowania PDF (${resp.status})`)
    }
    return await resp.blob()
  },
}
