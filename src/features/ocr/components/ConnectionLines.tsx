import { useLayoutEffect, useMemo, useRef, useState, useEffect } from 'react'
import type { FieldMapping } from '@types/domain'

type Props = {
  sourceRef: React.RefObject<HTMLElement | null>
  targetRef: React.RefObject<HTMLElement | null>
  activeMapping: FieldMapping | null
  allMappings: FieldMapping[]
  diffPaths: Set<string>
  commonPaths: Set<string>
  hoveredPath: string | null
  showDifferences?: boolean
  showCommon?: boolean
  showInteractive?: boolean
  mode: 'single' | 'all'
}

type Point = { x: number; y: number }
type OverlayBox = { left: number; top: number; width: number; height: number }

function getCenter(el: HTMLElement | null): Point | null {
  if (!el) return null
  const rect = el.getBoundingClientRect()
  return { x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 }
}

function isInViewport(el: HTMLElement | null) {
  if (!el) return false
  const rect = el.getBoundingClientRect()
  const vw = document.documentElement.clientWidth
  const vh = document.documentElement.clientHeight
  return rect.bottom >= 0 && rect.top <= vh && rect.right >= 0 && rect.left <= vw
}

function getElementByPath(container: HTMLElement | null, path: string): HTMLElement | null {
  if (!container) return null
  return container.querySelector<HTMLElement>(`[data-field-path="${CSS.escape(path)}"]`)
}

function getElementById(container: HTMLElement | null, id: string | undefined | null): HTMLElement | null {
  if (!container || !id) return null
  return container.querySelector<HTMLElement>(`[data-field-id="${CSS.escape(id)}"]`)
}

function buildBezierPath(a: Point, b: Point) {
  const dx = Math.abs(b.x - a.x)
  const cx1 = a.x + dx * 0.25
  const cy1 = a.y
  const cx2 = b.x - dx * 0.25
  const cy2 = b.y
  return `M ${a.x},${a.y} C ${cx1},${cy1} ${cx2},${cy2} ${b.x},${b.y}`
}

type PathState = { d: string; key: string; isDiff: boolean; isCommon: boolean; isHover: boolean }

export function ConnectionLines({
  sourceRef,
  targetRef,
  activeMapping,
  allMappings,
  diffPaths,
  commonPaths,
  hoveredPath,
  showDifferences = true,
  showCommon = true,
  showInteractive = true,
  mode,
}: Props) {
  const svgRef = useRef<SVGSVGElement>(null)
  const [paths, setPaths] = useState<PathState[]>([])
  const [mounted, setMounted] = useState(false)
  const [overlayBox, setOverlayBox] = useState<OverlayBox | null>(null)

  // Opóźnione montowanie - czekamy aż DOM będzie gotowy
  useEffect(() => {
    const timer = setTimeout(() => setMounted(true), 100)
    return () => clearTimeout(timer)
  }, [])

  const mappingsToRender = useMemo(() => {
    if (mode === 'single') return activeMapping ? [activeMapping] : []
    return allMappings
  }, [mode, activeMapping, allMappings])

  useLayoutEffect(() => {
    if (!mounted) return

    const updatePaths = () => {
      const srcEl = sourceRef.current
      const tgtEl = targetRef.current
      
      if (!srcEl || !tgtEl) {
        console.warn('ConnectionLines: missing source or target ref')
        setPaths([])
        return
      }

      // obszar rysowania to union bounding box obu paneli (współrzędne viewport)
      const rectA = srcEl.getBoundingClientRect()
      const rectB = tgtEl.getBoundingClientRect()
      const left = Math.min(rectA.left, rectB.left)
      const top = Math.min(rectA.top, rectB.top)
      const right = Math.max(rectA.right, rectB.right)
      const bottom = Math.max(rectA.bottom, rectB.bottom)
      const overlay: OverlayBox = { left, top, width: right - left, height: bottom - top }
      setOverlayBox(overlay)

      const next: PathState[] = []
      mappingsToRender.forEach((m: FieldMapping, idx: number) => {
        const leftField = getElementById(srcEl, m.ewyp_id) ?? getElementByPath(srcEl, m.ewyp_path)
        const rightField = getElementById(tgtEl, m.wyjasnienie_id) ?? getElementByPath(tgtEl, m.wyjasnienie_path)
        const leftAnchor = leftField?.querySelector<HTMLElement>('.anchor-point')
        const rightAnchor = rightField?.querySelector<HTMLElement>('.anchor-point')
        if (!isInViewport(leftAnchor ?? leftField) || !isInViewport(rightAnchor ?? rightField)) {
          return
        }
        const p1Abs = getCenter(leftAnchor ?? leftField)
        const p2Abs = getCenter(rightAnchor ?? rightField)
        if (!overlay) return
        const p1 = p1Abs ? { x: p1Abs.x - overlay.left, y: p1Abs.y - overlay.top } : null
        const p2 = p2Abs ? { x: p2Abs.x - overlay.left, y: p2Abs.y - overlay.top } : null
        
        if (!p1 || !p2) return
        const d = buildBezierPath(p1, p2)
        
        const isExactMatch = m.match_type === 'exact'
        const supportDiff = diffPaths.has(m.ewyp_path) || diffPaths.has(m.wyjasnienie_path)
        const supportCommon = commonPaths.has(m.ewyp_path) || commonPaths.has(m.wyjasnienie_path)

        // Klasyfikacja oparta głównie na match_type:
        // exact => common (zielone), reszta => diff (czerwone)
        // Zbiory diff/common używane tylko jako wsparcie (nie nadpisują match_type).
        const rawCommon = isExactMatch || supportCommon
        const rawDiff = !isExactMatch || supportDiff
        const rawHover = hoveredPath === m.ewyp_path || hoveredPath === m.wyjasnienie_path

        // Finalne wartości - z flagami widoczności
        const isDiff = showDifferences && rawDiff && !rawCommon
        const isCommon = showCommon && rawCommon && !isDiff
        const isHover = showInteractive && rawHover

        next.push({
          d,
          key: `${m.ewyp_path}->${m.wyjasnienie_path}`,
          isDiff,
          isCommon,
          isHover,
        })
      })
      setPaths(next)
    }

    updatePaths()
    const srcEl = sourceRef.current
    const tgtEl = targetRef.current

    if (!srcEl || !tgtEl) {
      console.warn('ConnectionLines: missing source/target for scroll listeners')
      return
    }

    window.addEventListener('scroll', updatePaths, { passive: true })
    window.addEventListener('resize', updatePaths)

    // nasłuchiwanie na scroll wewnątrz paneli (form/json)
    const srcScrollable = srcEl.querySelector<HTMLElement>('.form-view, .json-view') ?? srcEl
    const tgtScrollable = tgtEl.querySelector<HTMLElement>('.form-view, .json-view') ?? tgtEl
    srcScrollable.addEventListener('scroll', updatePaths, { passive: true })
    tgtScrollable.addEventListener('scroll', updatePaths, { passive: true })

    // Dodatkowe przeliczenie po krótkim opóźnieniu (na wypadek layoutu)
    const recalcTimer = setTimeout(updatePaths, 200)
    
    return () => {
      window.removeEventListener('scroll', updatePaths)
      window.removeEventListener('resize', updatePaths)
      srcScrollable.removeEventListener('scroll', updatePaths)
      tgtScrollable.removeEventListener('scroll', updatePaths)
      clearTimeout(recalcTimer)
    }
  }, [mounted, mappingsToRender, sourceRef, targetRef, diffPaths, commonPaths, hoveredPath, showDifferences, showCommon, showInteractive])

  if (!paths.length || !overlayBox) return null

  // Buduj klasy bez zbędnych spacji
  const buildClass = (p: PathState) => {
    const classes = ['connection-line', 'animated']
    if (p.isHover) classes.push('hover')
    else if (p.isDiff) classes.push('diff')
    else if (p.isCommon) classes.push('match')
    return classes.join(' ')
  }

  return (
    <svg
      ref={svgRef}
      className="connection-overlay"
      width={overlayBox.width}
      height={overlayBox.height}
      style={{ left: overlayBox.left, top: overlayBox.top }}
      preserveAspectRatio="none"
    >
      {paths.map((p: PathState) => (
        <path
          key={p.key}
          className={buildClass(p)}
          d={p.d}
        />
      ))}
    </svg>
  )
}

