import { useMemo, useState } from 'react'
import type { CompareResponse, ComparisonCategory } from '@types/domain'
import { Alert } from '@components/Alert'
import { JsonDiffViewer } from './JsonDiffViewer'
import { FormDiffViewer } from './FormDiffViewer'

type TabKey = 'ai' | 'json' | 'form'
type HighlightMode = 'differences' | 'common' | 'interactive'
type CompareMode = 'ai' | 'json'

type FormDiffData = {
  ewypFields: [string, string][]
  wyjasnienieFields: [string, string][]
  differences: Set<string>
}

type Props = {
  compareResult: CompareResponse | null
  loading: boolean
  error: string | null
  onCompare: () => void
  onSelectCategory: (item: ComparisonCategory) => void
  diffJson?: { before: unknown; after: unknown }
  formDiff?: FormDiffData
  disabled?: boolean
  highlightMode: HighlightMode
  onHighlightModeChange: (mode: HighlightMode) => void
  compareMode: CompareMode
}

function StatusBadge({ status }: { status: string | undefined }) {
  const normalized = (status || '').toUpperCase()
  const variant =
    normalized === 'ZGODNE'
      ? 'success'
      : normalized === 'NIEZGODNE'
        ? 'danger'
        : normalized === 'NIEJASNE'
          ? 'warning'
          : 'muted'
  return <span className={`status-badge ${variant}`}>{status || 'BRAK'}</span>
}

export function ComparePanel({
  compareResult,
  loading,
  error,
  onCompare,
  onSelectCategory,
  diffJson,
  formDiff,
  disabled,
  highlightMode,
  onHighlightModeChange,
  compareMode,
}: Props) {
  const [tab, setTab] = useState<TabKey>('ai')
  const [selected, setSelected] = useState<ComparisonCategory | null>(null)

  const comparisons = useMemo(
    () => compareResult?.comparisons ?? [],
    [compareResult?.comparisons],
  )
  const total = comparisons.length

  const hasJson = Boolean(diffJson?.before && diffJson?.after)
  const hasForm = Boolean(formDiff)

  const mismatchCount = useMemo(
    () => comparisons.filter((c) => c.status === 'NIEZGODNE').length,
    [comparisons],
  )

  return (
    <section className="card panel compare">
      <div className="panel-header">
        <div>
          <p className="eyebrow">Porównanie</p>
          <p className="muted text-sm">Wynik AI + widok diff JSON/Formularz</p>
        </div>
        <div className="actions">
          {compareMode === 'ai' && (
            <button className="primary" type="button" onClick={onCompare} disabled={loading || disabled}>
              {loading ? 'Porównuję…' : 'Porównaj'}
            </button>
          )}
        </div>
      </div>

      <div className="compare-summary">
        <span className="muted text-sm">Kategorii: {total || '—'}</span>
        <span className="muted text-sm">Niezgodne: {mismatchCount || '—'}</span>
        <div className="mode-toggle">
          <button
            className={`btn-ghost ${highlightMode === 'differences' ? 'active' : ''}`}
            type="button"
            onClick={() => onHighlightModeChange('differences')}
          >
            Różnice
          </button>
          <button
            className={`btn-ghost ${highlightMode === 'common' ? 'active' : ''}`}
            type="button"
            onClick={() => onHighlightModeChange('common')}
          >
            Wspólne
          </button>
          <button
            className={`btn-ghost ${highlightMode === 'interactive' ? 'active' : ''}`}
            type="button"
            onClick={() => onHighlightModeChange('interactive')}
          >
            Interaktywny
          </button>
        </div>
      </div>

      {compareMode === 'ai' ? (
        <div className="tabs">
          <button className={`btn-ghost ${tab === 'ai' ? 'active' : ''}`} type="button" onClick={() => setTab('ai')}>
            Analiza AI
          </button>
          <button
            className={`btn-ghost ${tab === 'json' ? 'active' : ''}`}
            type="button"
            onClick={() => setTab('json')}
            disabled={!hasJson}
          >
            Diff JSON
          </button>
          <button
            className={`btn-ghost ${tab === 'form' ? 'active' : ''}`}
            type="button"
            onClick={() => setTab('form')}
            disabled={!hasForm}
          >
            Diff Formularz
          </button>
        </div>
      ) : (
        <div className="tabs">
          <button className="btn-ghost active" type="button" disabled>
            Diff JSON
          </button>
        </div>
      )}

      {error ? <Alert variant="error">{error}</Alert> : null}

      {compareMode === 'ai' && tab === 'ai' && (
        <div className="table">
          <div className="table-head">
            <span>Kategoria</span>
            <span>Status</span>
            <span>Waga</span>
            <span>Wyjaśnienie</span>
          </div>
          <div className="table-body">
            {comparisons.length === 0 ? (
              <p className="muted">Brak danych do porównania.</p>
            ) : (
              comparisons.map((item) => (
                <button
                  key={item.kategoria}
                  type="button"
                  className="table-row"
                  onClick={() => {
                    setSelected(item)
                    onSelectCategory(item)
                  }}
                >
                  <span className="strong">{item.kategoria}</span>
                  <StatusBadge status={item.status} />
                  <span>{item.waga_waznosci ?? '—'}</span>
                  <span className="muted text-sm">{item.wyjasnienie || '—'}</span>
                </button>
              ))
            )}
          </div>

          {selected && (
            <div className="compare-details">
              <p className="strong">{selected.kategoria}</p>
              <p className="muted text-sm">{selected.wyjasnienie || 'Brak wyjaśnienia'}</p>
              <div className="roznice">
                <p className="label">Różnice</p>
                {selected.roznice?.length ? (
                  <ul>
                    {selected.roznice.map((diff, idx) => (
                      <li key={idx}>{diff}</li>
                    ))}
                  </ul>
                ) : (
                  <p className="muted text-sm">Brak różnic.</p>
                )}
              </div>
            </div>
          )}
        </div>
      )}

      {tab === 'json' && (
        <div className="json-diff-view">
          {hasJson && diffJson ? (
            <JsonDiffViewer before={diffJson.before} after={diffJson.after} />
          ) : (
            <p className="muted">Brak danych JSON do wyświetlenia.</p>
          )}
        </div>
      )}

      {compareMode === 'ai' && tab === 'form' && (
        <div className="form-diff-view">
          {formDiff ? (
            <FormDiffViewer
              ewypFields={formDiff.ewypFields}
              wyjasnienieFields={formDiff.wyjasnienieFields}
              differences={formDiff.differences}
            />
          ) : (
            <p className="muted">Brak danych formularza do wyświetlenia.</p>
          )}
        </div>
      )}
    </section>
  )
}

