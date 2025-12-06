type Props = {
  leftTitle: string
  rightTitle: string
  leftFields: number
  rightFields: number
  onFocusLeft?: () => void
  onFocusRight?: () => void
}

export function ComparePanel({ leftTitle, rightTitle, leftFields, rightFields, onFocusLeft, onFocusRight }: Props) {
  return (
    <section className="card panel compare">
      <div className="panel-header">
        <div>
          <p className="eyebrow">Porównanie</p>
          <p className="muted text-sm">Oba panele załadowane — możesz sprawdzić różnice.</p>
        </div>
      </div>

      <div className="compare-grid">
        <div className="compare-card">
          <p className="label">{leftTitle}</p>
          <p className="strong">{leftFields} pól</p>
          <button className="btn-ghost" type="button" onClick={onFocusLeft}>
            Pokaż lewy
          </button>
        </div>
        <div className="compare-card">
          <p className="label">{rightTitle}</p>
          <p className="strong">{rightFields} pól</p>
          <button className="btn-ghost" type="button" onClick={onFocusRight}>
            Pokaż prawy
          </button>
        </div>
      </div>
    </section>
  )
}

