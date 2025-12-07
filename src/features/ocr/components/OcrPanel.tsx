import { forwardRef, useImperativeHandle, useRef } from 'react'
import type { ViewMode } from '@stores/ocr'
import { Alert } from '@components/Alert'
import { JsonDiffViewer } from './JsonDiffViewer'
import { formatLabel } from '../lib/labels'

type Props = {
  title: string
  viewMode: ViewMode
  onViewModeChange: (mode: ViewMode) => void
  rawJson: string
  structuredData?: unknown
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
  highlightedPaths?: string[]
  diffPaths?: Set<string>
  commonPaths?: Set<string>
  hoveredPath?: string | null
  showDifferences?: boolean
  showCommon?: boolean
  showInteractive?: boolean
  panelId?: 'ewyp' | 'wyjasnienie'
  onFieldHover?: (path: string | null) => void
  onFieldFocus?: (path: string | null) => void
}

export const OcrPanel = forwardRef<HTMLElement, Props>(function OcrPanel(
  {
    title,
    viewMode,
    onViewModeChange,
    rawJson,
    structuredData,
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
    highlightedPaths = [],
    panelId,
    diffPaths,
    commonPaths,
    hoveredPath,
    showDifferences = true,
    showCommon = true,
    showInteractive = true,
    onFieldHover,
    onFieldFocus,
  },
  ref,
) {
  const containerRef = useRef<HTMLElement | null>(null)
  useImperativeHandle(ref, () => containerRef.current as HTMLElement)

  return (
    <section className="card panel" ref={containerRef}>
      <div className="panel-header">
        <div>
          {title ? <p className="eyebrow">{title}</p> : null}
        </div>
        {hasData && (
          <div className="toggle toggle-inline">
            <button className="btn-ghost" type="button" onClick={onClear}>
              Wyczyść
            </button>
          </div>
        )}
      </div>

      {(viewMode === 'pdf' || !hasData) && (
        <div className="pdf-preview">
          {pdfUrl ? (
            <>
              <object data={pdfUrl} type="application/pdf" aria-label="Podgląd PDF" />
              <div className="toggle toggle-inline">
                <button className="btn-blue" type="button" onClick={onRunOcr} disabled={loading}>
                  {loading ? 'Przetwarzanie…' : 'Uruchom OCR'}
                </button>
                <button className="btn-ghost" type="button" onClick={() => onPdfChange(null)} disabled={loading}>
                  Usuń PDF
                </button>
              </div>
            </>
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
              <label className="btn-ghost full">
                <input
                  type="file"
                  accept="application/json"
                  className="hidden-input"
                  onChange={(e) => onJsonUpload(e.target.files?.[0] || null)}
                />
                Wgraj JSON (plik)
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
          {structuredData ? (
            <JsonDiffViewer
              data={structuredData}
              diffPaths={diffPaths ?? new Set()}
              commonPaths={commonPaths ?? new Set()}
              hoveredPath={hoveredPath ?? null}
              showDifferences={showDifferences}
              showCommon={showCommon}
              showInteractive={showInteractive}
              panelId={panelId ?? 'ewyp'}
              onPathHover={onFieldHover}
            />
          ) : rawJson ? (
            <pre>{rawJson}</pre>
          ) : null}
        </div>
      ) : viewMode === 'form' ? (
        <div className="form-view">
          {formEntries.length > 0 ? (
            <div className="grid-fields">
              {formEntries.map(([path, value]) => (
                <label
                  key={path}
                  data-field-path={path}
                  data-panel-id={panelId}
                  onMouseEnter={() => onFieldHover?.(path)}
                  onMouseLeave={() => onFieldHover?.(null)}
                  onFocus={() => onFieldFocus?.(path)}
                  onBlur={() => onFieldFocus?.(null)}
              data-field-id={path}
              className="field inline"
                >
                  <span className="label">{formatLabel(path)}</span>
              <div className="field-input-wrapper">
                <span
                  data-field-id={path}
                  className={`anchor-point ${panelId === 'ewyp' ? 'right' : 'left'} ${
                    showInteractive && hoveredPath === path ? 'hover' : showDifferences && diffPaths?.has(path)
                      ? 'diff'
                      : showCommon && commonPaths?.has(path)
                        ? 'match'
                        : ''
                  }`}
                />
                <input value={value} onChange={(e) => onFieldChange(path, e.target.value)} />
              </div>
                </label>
              ))}
            </div>
          ) : null}
        </div>
      ) : (
        <div className="form-view">
          {pdfUrl ? null : <Alert variant="info">Brak PDF – przełącz na Formularz/JSON.</Alert>}
        </div>
      )}
    </section>
  )
})

