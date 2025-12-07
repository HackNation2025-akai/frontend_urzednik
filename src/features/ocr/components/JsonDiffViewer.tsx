import { useMemo } from 'react'
import { formatLabelShort } from '../lib/labels'

type Props = {
  data: unknown
  diffPaths: Set<string>
  commonPaths: Set<string>
  hoveredPath: string | null
  showDifferences?: boolean
  showCommon?: boolean
  showInteractive?: boolean
  panelId: 'ewyp' | 'wyjasnienie'
  onPathHover?: (path: string | null) => void
}

type JsonNodeProps = {
  value: unknown
  path: string
  label?: string
  level: number
  panelId: 'ewyp' | 'wyjasnienie'
  diffPaths: Set<string>
  commonPaths: Set<string>
  hoveredPath: string | null
  showDifferences: boolean
  showCommon: boolean
  showInteractive: boolean
  onPathHover?: (path: string | null) => void
}

const INDENT = 14

function formatPrimitive(value: unknown): string {
  if (typeof value === 'string') return JSON.stringify(value)
  if (value === null) return 'null'
  return String(value)
}

function buildClassNames(
  path: string,
  diffPaths: Set<string>,
  commonPaths: Set<string>,
  hoveredPath: string | null,
  showDifferences: boolean,
  showCommon: boolean,
  showInteractive: boolean,
) {
  const classes = []
  if (showDifferences && diffPaths.has(path)) classes.push('json-node-diff')
  if (showCommon && commonPaths.has(path)) classes.push('json-node-common')
  if (showInteractive && hoveredPath && hoveredPath === path) classes.push('json-node-hover')
  return classes.join(' ')
}

function JsonNode({
  value,
  path,
  label,
  level,
  panelId,
  diffPaths,
  commonPaths,
  hoveredPath,
  showDifferences,
  showCommon,
  showInteractive,
  onPathHover,
}: JsonNodeProps) {
  const className = buildClassNames(path, diffPaths, commonPaths, hoveredPath, showDifferences, showCommon, showInteractive)
  const handleEnter = () => onPathHover?.(path)
  const handleLeave = () => onPathHover?.(null)
  const labelText = label ? formatLabelShort(path ? `${path}.${label}` : label) : undefined

  if (Array.isArray(value)) {
    return (
      <div 
        className={`json-node-group ${className}`}
        style={{ paddingLeft: level * INDENT }}
        data-field-path={path || undefined}
        data-field-id={path || undefined}
        data-panel-id={panelId}
        onMouseEnter={handleEnter}
        onMouseLeave={handleLeave}
      >
        {labelText ? <span className="json-key">{labelText}: </span> : null}
        <span className="json-brace">[</span>
        {value.length === 0 ? <span className="json-empty"> (puste)</span> : null}
        {value.map((item, idx) => {
          const nextPath = path ? `${path}[${idx}]` : `[${idx}]`
          return (
            <JsonNode
              key={nextPath}
              value={item}
              path={nextPath}
              label={undefined}
              level={level + 1}
              panelId={panelId}
              diffPaths={diffPaths}
              commonPaths={commonPaths}
              hoveredPath={hoveredPath}
              showDifferences={showDifferences}
              showCommon={showCommon}
              showInteractive={showInteractive}
              onPathHover={onPathHover}
            />
          )
        })}
        <span className="json-brace">]</span>
      </div>
    )
  }

  if (value && typeof value === 'object') {
    const entries = Object.entries(value as Record<string, unknown>)
    return (
      <div 
        className={`json-node-group ${className}`}
        style={{ paddingLeft: level * INDENT }}
        data-field-path={path || undefined}
        data-panel-id={panelId}
        onMouseEnter={handleEnter}
        onMouseLeave={handleLeave}
      >
        <span
          className={`anchor-point ${panelId === 'ewyp' ? 'right' : 'left'} ${
            showInteractive && hoveredPath === path ? 'hover' : showDifferences && diffPaths.has(path)
              ? 'diff'
              : showCommon && commonPaths.has(path)
                ? 'match'
                : ''
          }`}
        />
        {labelText ? <span className="json-key">{labelText}: </span> : null}
        <span className="json-brace">{'{'}</span>
        {entries.length === 0 ? <span className="json-empty"> (puste)</span> : null}
        {entries.map(([key, val]) => {
          const nextPath = path ? `${path}.${key}` : key
          return (
            <JsonNode
              key={nextPath}
              value={val}
              path={nextPath}
              label={key}
              level={level + 1}
              panelId={panelId}
              diffPaths={diffPaths}
              commonPaths={commonPaths}
              hoveredPath={hoveredPath}
              showDifferences={showDifferences}
              showCommon={showCommon}
              showInteractive={showInteractive}
              onPathHover={onPathHover}
            />
          )
        })}
        <span className="json-brace">{'}'}</span>
      </div>
    )
  }

  return (
    <div
      className={`json-node-row ${className}`}
      data-field-path={path}
      data-field-id={path}
      data-panel-id={panelId}
      style={{ paddingLeft: level * INDENT }}
      onMouseEnter={handleEnter}
      onMouseLeave={handleLeave}
    >
      <span
        className={`anchor-point ${panelId === 'ewyp' ? 'right' : 'left'} ${
          showInteractive && hoveredPath === path ? 'hover' : showDifferences && diffPaths.has(path)
            ? 'diff'
            : showCommon && commonPaths.has(path)
              ? 'match'
              : ''
        }`}
      />
      {label ? <span className="json-key">{label}: </span> : null}
      <span className="json-primitive">{formatPrimitive(value)}</span>
      <span className="json-path">{path}</span>
    </div>
  )
}

export function JsonDiffViewer({
  data,
  diffPaths,
  commonPaths,
  hoveredPath,
  panelId,
  showDifferences = true,
  showCommon = true,
  showInteractive = true,
  onPathHover,
}: Props) {
  const prepared = useMemo(() => data ?? {}, [data])

  return (
    <div className="json-diff-tree">
      <JsonNode
        value={prepared}
        path=""
        level={0}
        panelId={panelId}
        diffPaths={diffPaths}
        commonPaths={commonPaths}
        hoveredPath={hoveredPath}
        showDifferences={showDifferences}
        showCommon={showCommon}
        showInteractive={showInteractive}
        onPathHover={onPathHover}
      />
    </div>
  )
}

