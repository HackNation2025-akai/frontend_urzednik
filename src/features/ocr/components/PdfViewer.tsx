import { useEffect, useMemo, useRef, useState } from 'react'
import { Document, Page, pdfjs } from 'react-pdf'

const workerSrc = new URL('pdfjs-dist/build/pdf.worker.min.mjs', import.meta.url).toString()
if (!pdfjs.GlobalWorkerOptions.workerSrc) {
  pdfjs.GlobalWorkerOptions.workerSrc = workerSrc
}

type Props = {
  url: string
  busy?: boolean
  onRunOcr?: () => void
  onRemove?: () => void
}

type PageSize = { width: number; height: number }

export function PdfViewer({ url, busy = false, onRunOcr, onRemove }: Props) {
  const containerRef = useRef<HTMLDivElement | null>(null)
  const [numPages, setNumPages] = useState<number | null>(null)
  const [pageNumber, setPageNumber] = useState(1)
  const [manualScale, setManualScale] = useState(1)
  const [fitMode, setFitMode] = useState(true)
  const [pageSize, setPageSize] = useState<PageSize | null>(null)
  const [containerWidth, setContainerWidth] = useState<number | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [loadingDoc, setLoadingDoc] = useState(true)

  useEffect(() => {
    setPageNumber(1)
    setManualScale(1)
    setFitMode(true)
    setError(null)
    setLoadingDoc(true)
  }, [url])

  useEffect(() => {
    const node = containerRef.current
    if (!node) return
    const observer = new ResizeObserver((entries) => {
      const entry = entries[0]
      if (entry?.contentRect?.width) {
        setContainerWidth(entry.contentRect.width)
      }
    })
    observer.observe(node)
    return () => observer.disconnect()
  }, [])

  const fitScale = useMemo(() => {
    if (!fitMode || !pageSize || !containerWidth) return null
    return Math.max(0.1, Math.min(3, containerWidth / pageSize.width))
  }, [fitMode, pageSize, containerWidth])

  const effectiveScale = fitScale ?? manualScale

  const nextPage = () => setPageNumber((p) => Math.min(p + 1, numPages ?? p))
  const prevPage = () => setPageNumber((p) => Math.max(1, p - 1))
  const zoomIn = () => {
    setFitMode(false)
    setManualScale((v) => Math.min(3, parseFloat((v + 0.1).toFixed(2))))
  }
  const zoomOut = () => {
    setFitMode(false)
    setManualScale((v) => Math.max(0.5, parseFloat((v - 0.1).toFixed(2))))
  }
  const resetZoom = () => {
    setFitMode(false)
    setManualScale(1)
  }
  const applyFit = () => setFitMode(true)

  return (
    <div className="pdf-viewer" ref={containerRef}>
      <div className="pdf-toolbar" aria-label="Nawigacja PDF">
        <div className="toolbar-group">
          <button
            type="button"
            className="btn-ghost"
            onClick={prevPage}
            disabled={pageNumber <= 1 || !numPages}
            aria-label="Poprzednia strona"
          >
            ←
          </button>
          <span className="page-indicator">
            {numPages ? `${pageNumber} / ${numPages}` : '— / —'}
          </span>
          <button
            type="button"
            className="btn-ghost"
            onClick={nextPage}
            disabled={!numPages || pageNumber >= (numPages ?? 0)}
            aria-label="Następna strona"
          >
            →
          </button>
        </div>

        <div className="toolbar-group">
          <button type="button" className="btn-ghost" onClick={zoomOut} aria-label="Pomniejsz">
            -
          </button>
          <span className="zoom-indicator">{Math.round(effectiveScale * 100)}%</span>
          <button type="button" className="btn-ghost" onClick={zoomIn} aria-label="Powiększ">
            +
          </button>
          <button type="button" className="btn-ghost" onClick={resetZoom} aria-label="100%">
            100%
          </button>
          <button
            type="button"
            className={`btn-ghost ${fitMode ? 'active' : ''}`}
            onClick={applyFit}
            aria-label="Dopasuj do szerokości"
          >
            ↔
          </button>
        </div>

        <div className="toolbar-group">
          <button className="btn-blue" type="button" onClick={onRunOcr} disabled={busy}>
            {busy ? 'Przetwarzanie…' : 'Uruchom OCR'}
          </button>
          <button className="btn-ghost" type="button" onClick={onRemove} disabled={busy}>
            Usuń PDF
          </button>
        </div>
      </div>

      <div className="pdf-canvas">
        {loadingDoc && (
          <div className="pdf-skeleton" aria-live="polite">
            Ładowanie podglądu…
          </div>
        )}
        {error && <div className="pdf-error">Nie udało się wczytać PDF: {error}</div>}
        <Document
          file={url}
          loading=""
          onLoadSuccess={(doc) => {
            setNumPages(doc.numPages)
            setError(null)
            setLoadingDoc(false)
          }}
          onLoadError={(err) => {
            setError(err?.message ?? 'Błąd ładowania')
            setLoadingDoc(false)
          }}
          className="pdf-document"
        >
          <Page
            key={`${pageNumber}-${effectiveScale}`}
            pageNumber={pageNumber}
            scale={effectiveScale}
            loading=""
            onLoadSuccess={(page) => setPageSize({ width: page.width, height: page.height })}
            onRenderError={(err) => setError(err?.message ?? 'Błąd renderowania')}
            className="pdf-page"
          />
        </Document>
      </div>
    </div>
  )
}

