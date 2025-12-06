import type { ViewMode } from '../hooks/useOcr'
import { Alert } from '../../../components/Alert'
import { formatLabel } from '../lib/labels'

type Props = {
  title: string
  description?: string
  viewMode: ViewMode
  onViewModeChange: (mode: ViewMode) => void
  rawJson: string
  formEntries: [string, string][]
  onFieldChange: (path: string, value: string) => void
  onJsonUpload: (file: File | null) => void
  onPdfChange: (file: File | null) => void
  onRunOcr: () => void
  onLoadDemo: () => void
  onClear: () => void
  pdfUrl: string | null
  loading: boolean
  error: string | null
  hasData: boolean
}

export function OcrPanel({
  title,
  description,
  viewMode,
  onViewModeChange,
  rawJson,
  formEntries,
  onFieldChange,
  onJsonUpload,
  onPdfChange,
  onRunOcr,
  onLoadDemo,
  onClear,
  pdfUrl,
  loading,
  error,
  hasData,
}: Props) {
  return (
    <section className="card panel">
      <div className="panel-header">
        <div>
          {title ? <p className="eyebrow">{title}</p> : null}
          {description ? <p className="muted text-sm">{description}</p> : null}
        </div>
        {hasData && (
          <div className="toggle toggle-inline">
            <button className="btn-ghost" type="button" onClick={onClear}>
              Wyczyść
            </button>
            <button
              className={`btn-ghost ${viewMode === 'form' ? 'active' : ''}`}
              type="button"
              onClick={() => onViewModeChange('form')}
            >
              Formularz
            </button>
            <button
              className={`btn-ghost ${viewMode === 'json' ? 'active' : ''}`}
              type="button"
              onClick={() => onViewModeChange('json')}
            >
              JSON
            </button>
          </div>
        )}
      </div>

      {(pdfUrl || !hasData) && (
        <div className="pdf-preview">
          {pdfUrl ? (
            <object data={pdfUrl} type="application/pdf" aria-label="Podgląd PDF" />
          ) : (
            <div className="empty-center">
              <label className="btn-ghost full">
                <input
                  type="file"
                  accept="application/pdf"
                  className="hidden-input"
                  onChange={(e) => onPdfChange(e.target.files?.[0] || null)}
                />
                Wgraj PDF
              </label>
              <button className="btn-blue full" type="button" onClick={onLoadDemo}>
                Wgraj JSON (demo z serwera)
              </button>
            </div>
          )}
        </div>
      )}

      {loading && <Alert variant="info">Trwa przetwarzanie…</Alert>}
      {error ? <Alert variant="error">{error}</Alert> : null}

      {viewMode === 'json' ? (
        <div className="json-view">
          {rawJson ? <pre>{rawJson}</pre> : null}
        </div>
      ) : (
        <div className="form-view">
          {formEntries.length > 0 ? (
            <div className="grid-fields">
              {formEntries.map(([path, value]) => (
                <label key={path} className="field inline">
                  <span className="label">{formatLabel(path)}</span>
                  <input value={value} onChange={(e) => onFieldChange(path, e.target.value)} />
                </label>
              ))}
            </div>
          ) : null}
        </div>
      )}
    </section>
  )
}

