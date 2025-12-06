import { ENDPOINTS, type ViewMode } from '../hooks/useOcr'
import { ocrApi } from '../../../api/ocr'
import { Alert } from '../../../components/Alert'

type Props = {
  endpoint: string
  onEndpointChange: (value: string) => void
  templateJson: string
  onTemplateChange: (value: string) => void
  onOcr: () => void
  onClear: () => void
  onPdfChange: (file: File | null) => void
  onLoadExample: (kind: 'ewyp' | 'wyjasnienie') => void
  pdfUrl: string | null
  loading: boolean
  error: string | null
  ocrReady: boolean
  viewMode: ViewMode
}

export function OcrLeftPanel({
  endpoint,
  onEndpointChange,
  templateJson,
  onTemplateChange,
  onOcr,
  onClear,
  onPdfChange,
  onLoadExample,
  pdfUrl,
  loading,
  error,
  ocrReady,
  viewMode,
}: Props) {
  return (
    <section className="card panel left">
      <div className="panel-header">
        <div>
          <p className="eyebrow">Panel lewy</p>
          <h2>PDF + akcje OCR</h2>
        </div>
        <span className="muted text-sm">{loading ? 'OCR…' : ocrReady ? 'Gotowe' : 'Oczekiwanie'}</span>
      </div>

      <div className="field">
        <label htmlFor="endpoint">Endpoint</label>
        <select id="endpoint" value={endpoint} onChange={(e) => onEndpointChange(e.target.value)}>
          {ENDPOINTS.map((item) => (
            <option key={item.value} value={item.value}>
              {item.label}
            </option>
          ))}
        </select>
      </div>

      <div className="field">
        <label htmlFor="file">Plik PDF</label>
        <input
          id="file"
          type="file"
          accept="application/pdf"
          onChange={(e) => onPdfChange(e.target.files?.[0] || null)}
        />
        <p className="help">Akceptowane: application/pdf</p>
      </div>

      <div className="field">
        <label htmlFor="template">Opcjonalny JSON (treść)</label>
        <textarea
          id="template"
          value={templateJson}
          onChange={(e) => onTemplateChange(e.target.value)}
          placeholder="Wklej przykładowy JSON, aby wymusić schemat"
          rows={6}
        />
      </div>

      <div className="actions">
        <button className="primary" type="button" onClick={onOcr} disabled={loading}>
          {loading ? 'Wysyłanie…' : 'Wyślij do OCR'}
        </button>
        <button className="btn-ghost" type="button" onClick={onClear}>
          Wyczyść
        </button>
      </div>

      <div className="actions">
        <button className="btn-ghost" type="button" onClick={() => onLoadExample('ewyp')}>
          Załaduj przykład EWYP (serwer)
        </button>
        <button className="btn-ghost" type="button" onClick={() => onLoadExample('wyjasnienie')}>
          Załaduj przykład Wyjaśnienie (serwer)
        </button>
      </div>

      <div className="pdf-preview">
        {pdfUrl ? (
          <object data={pdfUrl} type="application/pdf" aria-label="Podgląd PDF" />
        ) : (
          <p className="muted center">Brak pliku. Wgraj PDF, aby zobaczyć podgląd.</p>
        )}
      </div>

      <div>
        {loading && <Alert variant="info">Trwa przetwarzanie…</Alert>}
        {error && <Alert variant="error">{error}</Alert>}
        {!loading && !error && !ocrReady && <p className="muted">Wyślij PDF, aby zobaczyć wynik.</p>}
        {!loading && !error && ocrReady && (
          <p className="muted">Wynik gotowy — aktualny widok: {viewMode === 'form' ? 'Formularz' : 'JSON'}.</p>
        )}
      </div>

      <div className="meta">
        <p className="eyebrow">Parametry</p>
        <ul>
          <li>POST {ocrApi.baseUrl}/ocr*</li>
          <li>multipart/form-data (file, template_json)</li>
          <li>zwrot: result + pages_raw</li>
        </ul>
      </div>
    </section>
  )
}

