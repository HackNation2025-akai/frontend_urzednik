import { formatLabel } from '../lib/labels'

type Props = {
  ewypFields: [string, string][]
  wyjasnienieFields: [string, string][]
  differences: Set<string>
}

export function FormDiffViewer({ ewypFields, wyjasnienieFields, differences }: Props) {
  const ewypMap = new Map(ewypFields)
  const wyjMap = new Map(wyjasnienieFields)
  const allPaths = [...new Set([...ewypMap.keys(), ...wyjMap.keys()])]

  return (
    <div className="form-diff-grid">
      <div className="form-diff-header">
        <span>Pole</span>
        <span>EWYP</span>
        <span>Wyjaśnienie</span>
      </div>
      {allPaths.map((path) => {
        const isDiff = differences.has(path)
        const ewypVal = ewypMap.get(path) ?? '—'
        const wyjVal = wyjMap.get(path) ?? '—'
        return (
          <div key={path} className={`form-diff-row ${isDiff ? 'mismatch' : 'match'}`}>
            <span className="path">{formatLabel(path)}</span>
            <span className="value">{ewypVal}</span>
            <span className="value">{wyjVal}</span>
          </div>
        )
      })}
    </div>
  )
}

