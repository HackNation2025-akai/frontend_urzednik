import { useEffect, useMemo, useState } from 'react'
import { ocrApi, type OcrEndpoint, type OcrResponse } from '../../../api/ocr'

export type ViewMode = 'json' | 'form'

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

export function useOcrState(options: { endpoint: OcrEndpoint; demoKind: 'ewyp' | 'wyjasnienie' }) {
  const { endpoint, demoKind } = options
  const [file, setFile] = useState<File | null>(null)
  const [pdfUrl, setPdfUrl] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [ocrData, setOcrData] = useState<OcrResponse | null>(null)
  const [rawJson, setRawJson] = useState<string>('')
  const [formFields, setFormFields] = useState<Record<string, string>>({})
  const [viewMode, setViewMode] = useState<ViewMode>('json')

  useEffect(() => {
    return () => {
      if (pdfUrl) URL.revokeObjectURL(pdfUrl)
    }
  }, [pdfUrl])

  useEffect(() => {
    if (!ocrData?.result) {
      setRawJson('')
      setFormFields({})
      return
    }
    try {
      setRawJson(JSON.stringify(ocrData.result, null, 2))
    } catch {
      setRawJson(String(ocrData.result))
    }
    const flat = flattenToFields(pickFirst(ocrData.result))
    const next: Record<string, string> = {}
    flat.forEach((f) => {
      next[f.path] = f.value
    })
    setFormFields(next)
  }, [ocrData])

  const handlePdfChange = (nextFile: File | null) => {
    if (pdfUrl) URL.revokeObjectURL(pdfUrl)
    setFile(nextFile)
    setOcrData(null)
    setRawJson('')
    setFormFields({})
    if (nextFile) {
      setPdfUrl(URL.createObjectURL(nextFile))
    } else {
      setPdfUrl(null)
    }
  }

  const handleOcr = async () => {
    if (!file) {
      setError('Dołącz plik PDF.')
      return
    }
    setLoading(true)
    setError(null)
    try {
      const data = await ocrApi.send({ endpoint, file })
      setOcrData(data)
      setViewMode('form')
      console.info('OCR response', data)
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Nieznany błąd'
      setError(message)
      console.error('OCR error', err)
    } finally {
      setLoading(false)
    }
  }

  const handleJsonUpload = async (jsonFile: File | null) => {
    if (!jsonFile) return
    const text = await jsonFile.text()
    try {
      const parsed = JSON.parse(text)
      setRawJson(JSON.stringify(parsed, null, 2))
      const flat = flattenToFields(pickFirst(parsed))
      const next: Record<string, string> = {}
      flat.forEach((f) => {
        next[f.path] = f.value
      })
      setFormFields(next)
      setViewMode('form')
      setError(null)
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Nie udało się sparsować JSON'
      setError(message)
    }
  }

  const formEntries = useMemo(() => Object.entries(formFields), [formFields])

  const updateField = (path: string, value: string) => {
    setFormFields((prev) => ({ ...prev, [path]: value }))
  }

  const loadServerExample = async (kind?: 'ewyp' | 'wyjasnienie') => {
    const targetKind = kind ?? demoKind
    try {
      const data = await ocrApi.fetchExample(targetKind)
      if (!data?.example) {
        setError(null)
        return
      }
      setRawJson(JSON.stringify(data.example, null, 2))
      const flat = flattenToFields(pickFirst(data.example))
      const next: Record<string, string> = {}
      flat.forEach((f) => {
        next[f.path] = f.value
      })
      setFormFields(next)
      setViewMode('form')
      setError(null)
    } catch (err) {
      setError(null)
      throw err
    }
  }

  const clearAll = () => {
    if (pdfUrl) URL.revokeObjectURL(pdfUrl)
    setFile(null)
    setPdfUrl(null)
    setOcrData(null)
    setRawJson('')
    setFormFields({})
    setError(null)
    setViewMode('json')
  }

  const hasData = Boolean(pdfUrl || rawJson || formEntries.length)

  return {
    file,
    pdfUrl,
    loading,
    error,
    ocrData,
    rawJson,
    viewMode,
    setViewMode,
    formEntries,
    updateField,
    loadServerExample,
    clearAll,
    handlePdfChange,
    handleOcr,
    handleJsonUpload,
    hasData,
  }
}

