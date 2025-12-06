import { type ViewMode } from '../hooks/useOcr'

type Props = {
  viewMode: ViewMode
  onViewModeChange: (mode: ViewMode) => void
  rawJson: string
  formEntries: [string, string][]
  onFieldChange: (path: string, value: string) => void
  onJsonUpload: (file: File | null) => void
}

export function OcrRightPanel({
  viewMode,
  onViewModeChange,
  rawJson,
  formEntries,
  onFieldChange,
  onJsonUpload,
}: Props) {
  return (
    <section className="card panel right">
      <div className="panel-header">
        <div>
          <p className="eyebrow">Panel prawy</p>
          <h2>JSON / formularz</h2>
        </div>
        <div className="toggle">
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
      </div>

      <div className="actions">
        <label className="btn-ghost">
          <input
            type="file"
            accept="application/json"
            className="hidden-input"
            onChange={(e) => onJsonUpload(e.target.files?.[0] || null)}
          />
          Załaduj JSON
        </label>
      </div>

      {viewMode === 'json' ? (
        <div className="json-view">
          {rawJson ? <pre>{rawJson}</pre> : <p className="muted">Brak danych OCR.</p>}
        </div>
      ) : (
        <div className="form-view">
          {formEntries.length === 0 ? (
            <p className="muted">Brak pól do wyświetlenia.</p>
          ) : (
            <div className="grid-fields">
              {formEntries.map(([path, value]) => (
                <label key={path} className="field inline">
                  <span className="label">{path}</span>
                  <input value={value} onChange={(e) => onFieldChange(path, e.target.value)} />
                </label>
              ))}
            </div>
          )}
        </div>
      )}
    </section>
  )
}

