import { useEffect, useRef, useState } from 'react'

type Props = {
  url: string
  busy?: boolean
  onRunOcr?: () => void
  onRemove?: () => void
}

type PageSize = { width: number; height: number }

export function PdfViewer({ url, busy = false, onRunOcr, onRemove }: Props) {
  const containerRef = useRef<HTMLDivElement | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [loadingDoc, setLoadingDoc] = useState(true)

  useEffect(() => {
    setError(null)
    setLoadingDoc(true)
  }, [url])

  return (
    <div className="pdf-viewer" ref={containerRef}>
      <div className="pdf-toolbar" aria-label="Nawigacja PDF">
        <div className="toolbar-group">
          <button className="btn-blue" type="button" onClick={onRunOcr} disabled={busy}>
            {busy ? 'Przetwarzanie…' : 'Uruchom OCR'}
          </button>
          <button className="btn-ghost" type="button" onClick={onRemove} disabled={busy}>
            Usuń PDF
          </button>
          <a className="btn-ghost" href={url} target="_blank" rel="noreferrer">
            Otwórz w nowej karcie
          </a>
        </div>
      </div>

      <div className="pdf-canvas">
        {loadingDoc && (
          <div className="pdf-skeleton" aria-live="polite">
            Ładowanie podglądu…
          </div>
        )}
        {error && <div className="pdf-error">Nie udało się wczytać PDF: {error}</div>}
        {!error && (
          <object
            data={url}
            type="application/pdf"
            aria-label="Podgląd PDF"
            onLoad={() => setLoadingDoc(false)}
            onError={() => {
              setLoadingDoc(false)
              setError('Nie udało się wczytać PDF w przeglądarce.')
            }}
            style={{ width: '100%', height: '100%', display: 'block' }}
          >
            <iframe
              src={url}
              title="Podgląd PDF"
              style={{ width: '100%', height: '100%', display: 'block' }}
              onLoad={() => setLoadingDoc(false)}
              onError={() => {
                setLoadingDoc(false)
                setError('Przeglądarka nie obsługuje podglądu PDF.')
              }}
            />
          </object>
        )}
      </div>
    </div>
  )
}

