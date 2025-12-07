import './Home.css'
import { useEffect, useMemo, useRef, useState } from 'react'
import { shallow } from 'zustand/shallow'
import { OcrPanel } from '@features/ocr/components/OcrPanel'
import { ConnectionLines } from '@features/ocr/components/ConnectionLines'
import { CardForm } from '@features/ocr/components/CardForm'
import { cardApi } from '@api/card'
import { useOcrStore } from '@stores/ocr'
import { useCompareStore } from '@stores/compare'
import { useSimilarityStore } from '@stores/similarity'
import { useUiStore } from '@stores/ui'
import { useCardStore } from '@stores/card'

export function Home() {
  const ewyp = useOcrStore((s) => s.docs.ewyp, shallow)
  const wyjasnienie = useOcrStore((s) => s.docs.wyjasnienie, shallow)
  const handlePdfChange = useOcrStore((s) => s.handlePdfChange)
  const handleOcr = useOcrStore((s) => s.handleOcr)
  const handleJsonUpload = useOcrStore((s) => s.handleJsonUpload)
  const loadServerExample = useOcrStore((s) => s.loadServerExample)
  const updateField = useOcrStore((s) => s.updateField)
  const clearAll = useOcrStore((s) => s.clearAll)
  const setViewMode = useOcrStore((s) => s.setViewMode)

  const compareResult = useCompareStore((s) => s.result)
  const compareHighlight = useCompareStore((s) => s.highlightedPaths)

  const similarityMappings = useSimilarityStore((s) => s.mappings)
  const similarityLoad = useSimilarityStore((s) => s.load)

  const globalView = useUiStore((s) => s.globalView)
  const setGlobalView = useUiStore((s) => s.setGlobalView)
  const hoveredPath = useUiStore((s) => s.hoveredPath)
  const setHoveredPath = useUiStore((s) => s.setHoveredPath)
  const compareMode = useUiStore((s) => s.compareMode)
  const setCompareMode = useUiStore((s) => s.setCompareMode)
  const showDifferences = useUiStore((s) => s.showDifferences)
  const showCommon = useUiStore((s) => s.showCommon)
  const showInteractive = useUiStore((s) => s.showInteractive)
  const toggleDifferences = useUiStore((s) => s.toggleDifferences)
  const toggleCommon = useUiStore((s) => s.toggleCommon)
  const toggleInteractive = useUiStore((s) => s.toggleInteractive)

  const showCompare = ewyp.hasData && wyjasnienie.hasData
  const canCompare = Boolean(ewyp.structuredResult && wyjasnienie.structuredResult)

  const diffPaths = useMemo(() => {
    // Najpierw z API compare
    const apiDiff = compareResult?.comparisons?.flatMap((c) => c.sciezki_roznice ?? []) ?? []
    if (apiDiff.length) return new Set<string>(apiDiff)
    // Fallback: z similarity mappings (nie-exact)
    const simDiff = similarityMappings
      .filter((m) => m.match_type !== 'exact')
      .flatMap((m) => [m.ewyp_path, m.wyjasnienie_path])
    return new Set<string>(simDiff)
  }, [compareResult?.comparisons, similarityMappings])

  const commonPaths = useMemo(() => {
    // Najpierw z API compare
    if (compareResult?.comparisons) {
      const ok = compareResult.comparisons.filter((c) => c.status === 'ZGODNE')
      const apiCommon = ok.flatMap((c) => [...(c.sciezki_ewyp || []), ...(c.sciezki_wyjasnienie || [])])
      if (apiCommon.length) return new Set<string>(apiCommon)
    }
    // Fallback: z similarity mappings exact
    const simCommon = similarityMappings
      .filter((m) => m.match_type === 'exact')
      .flatMap((m) => [m.ewyp_path, m.wyjasnienie_path])
    return new Set<string>(simCommon)
  }, [compareResult, similarityMappings])

  const activeMapping = useMemo(() => {
    if (!hoveredPath) return null
    return similarityMappings.find(
      (m) => m.ewyp_path === hoveredPath || m.wyjasnienie_path === hoveredPath,
    ) ?? null
  }, [hoveredPath, similarityMappings])

  const highlightedPaths = useMemo(() => {
    const set = new Set<string>()
    if (showDifferences) {
      diffPaths.forEach((p) => set.add(p))
    }
    if (showCommon) {
      commonPaths.forEach((p) => set.add(p))
    }
    if (showInteractive && activeMapping) {
      set.add(activeMapping.ewyp_path)
      set.add(activeMapping.wyjasnienie_path)
    }
    return Array.from(set)
  }, [showDifferences, showCommon, showInteractive, activeMapping, diffPaths, commonPaths])

  // Jedyny log: struktura skojarzeń pól (lewe -> prawe)
  useEffect(() => {
    if (!similarityMappings.length) return
    console.table(
      similarityMappings.map((m) => ({
        ewyp: m.ewyp_path,
        wyjasnienie: m.wyjasnienie_path,
        match: m.match_type,
        score: m.similarity_score,
      })),
    )
  }, [similarityMappings])

  const pdfAvailable = Boolean(ewyp.pdfUrl && wyjasnienie.pdfUrl)

  const handleGlobalViewChange = (mode: 'form' | 'json' | 'pdf') => {
    if (mode === 'pdf' && !pdfAvailable) return
    setGlobalView(mode)
    setViewMode('ewyp', mode)
    setViewMode('wyjasnienie', mode)
    if (mode !== 'form') {
      setCompareMode('json')
    }
    if (mode === 'form' && compareMode !== 'ai') {
      setCompareMode('ai')
    }
  }

  useEffect(() => {
    if (canCompare) {
      similarityLoad({
        ewyp: ewyp.structuredResult ?? ewyp.ocrData?.result,
        wyjasnienie: wyjasnienie.structuredResult ?? wyjasnienie.ocrData?.result,
      })
    }
  }, [canCompare, ewyp.structuredResult, ewyp.ocrData, wyjasnienie.structuredResult, wyjasnienie.ocrData, similarityLoad])

  const [rightPanelHover, setRightPanelHover] = useState(false)
  const [docMode, setDocMode] = useState<'zawiadomienie' | 'karta'>('zawiadomienie')
  const prefillCard = useCardStore((s) => s.prefill)
  const cardData = useCardStore((s) => s.data)

  useEffect(() => {
    if (!showInteractive) return
    if (globalView !== 'form') return
    if (rightPanelHover) return
    if (!hoveredPath) return
    const container = rightPanelRef.current
    if (!container) return
    const target = container.querySelector<HTMLElement>(`[data-field-path="${CSS.escape(hoveredPath)}"]`)
    if (!target) return
    target.scrollIntoView({ block: 'center', behavior: 'smooth' })
  }, [showInteractive, globalView, hoveredPath, rightPanelHover])

  const containerRef = useRef<HTMLDivElement>(null)
  const leftPanelRef = useRef<HTMLElement | null>(null)
  const rightPanelRef = useRef<HTMLElement | null>(null)

  // Prefill karty po przełączeniu na tryb karta, gdy są dane OCR
  useEffect(() => {
    if (docMode !== 'karta') return
    if (!ewyp.formEntries.length && !wyjasnienie.formEntries.length) return
    prefillCard({ ewypEntries: ewyp.formEntries, wyjasnienieEntries: wyjasnienie.formEntries })
  }, [docMode, ewyp.formEntries, wyjasnienie.formEntries, prefillCard])

  const [downloading, setDownloading] = useState(false)

  const handleDownloadCard = async () => {
    try {
      setDownloading(true)
      const blob = await cardApi.generatePdf(cardData)
      const url = URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = 'karta_wypadku.pdf'
      a.click()
      URL.revokeObjectURL(url)
    } catch (err) {
      console.error('Card PDF error', err)
    } finally {
      setDownloading(false)
    }
  }

  return (
    <div className="home-shell" ref={containerRef}>
      {/* Przełącznik dokumentu nad topbarem */}
      <div className="home-topbar card">
        <div className="topbar-content">
          <div className="global-view-toggle">
            <span className="label">Dokument:</span>
            <div className="segmented">
              <button
                type="button"
                className={`segment ${docMode === 'zawiadomienie' ? 'active' : ''}`}
                onClick={() => setDocMode('zawiadomienie')}
              >
                Zawiadomienie
              </button>
              <button
                type="button"
                className={`segment ${docMode === 'karta' ? 'active' : ''}`}
                onClick={() => setDocMode('karta')}
              >
                Karta wypadku
              </button>
            </div>
          </div>
        </div>
      </div>

      {docMode === 'zawiadomienie' && (
        <div className="home-topbar card">
          <div className="topbar-content">
            <div className="global-view-toggle">
              <span className="label">Widok danych:</span>
              <div className="segmented">
                <button
                  type="button"
                  className={`segment ${globalView === 'form' ? 'active' : ''}`}
                  onClick={() => handleGlobalViewChange('form')}
                >
                  Formularz
                </button>
                <button
                  type="button"
                  className={`segment ${globalView === 'json' ? 'active' : ''}`}
                  onClick={() => handleGlobalViewChange('json')}
                >
                  JSON
                </button>
                <button
                  type="button"
                  className={`segment ${globalView === 'pdf' ? 'active' : ''}`}
                  onClick={() => handleGlobalViewChange('pdf')}
                  disabled={!pdfAvailable}
                  title={pdfAvailable ? undefined : 'Brak PDF w jednym z paneli'}
                >
                  PDF
                </button>
              </div>
            </div>

            <div className="global-view-toggle">
              <span className="label">Podświetlenie:</span>
              <div className="toggle">
                <button
                  type="button"
                  className={`toggle-btn ${showDifferences ? 'active' : ''}`}
                  onClick={toggleDifferences}
                >
                  Różnice
                </button>
                <button
                  type="button"
                  className={`toggle-btn ${showCommon ? 'active' : ''}`}
                  onClick={toggleCommon}
                >
                  Wspólne
                </button>
                <button
                  type="button"
                  className={`toggle-btn ${showInteractive ? 'active' : ''}`}
                  onClick={toggleInteractive}
                >
                  Interaktywne
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {docMode === 'karta' && (
        <CardForm
          onDownload={handleDownloadCard}
          downloading={downloading}
        />
      )}

      {docMode === 'zawiadomienie' && (
        <>
          <div className="home-grid two">
            <OcrPanel
              title="EWYP"
              viewMode={ewyp.viewMode}
              onViewModeChange={(mode) => handleGlobalViewChange(mode)}
              rawJson={ewyp.rawJson}
              structuredData={ewyp.structuredResult ?? ewyp.ocrData?.result}
              formEntries={ewyp.formEntries}
              onFieldChange={(path, value) => updateField('ewyp', path, value)}
              onJsonUpload={(file) => handleJsonUpload('ewyp', file)}
              onPdfChange={(file) => handlePdfChange('ewyp', file)}
              onRunOcr={() => handleOcr('ewyp')}
              onLoadDemo={() => loadServerExample('ewyp')}
              onClear={() => clearAll('ewyp')}
              pdfUrl={ewyp.pdfUrl}
              loading={ewyp.loading}
          progress={ewyp.progress}
              error={ewyp.error}
              hasData={ewyp.hasData}
              highlightedPaths={highlightedPaths.length ? highlightedPaths : compareHighlight}
              diffPaths={diffPaths}
              commonPaths={commonPaths}
              hoveredPath={hoveredPath}
              showDifferences={showDifferences}
              showCommon={showCommon}
              showInteractive={showInteractive}
              ref={leftPanelRef}
              panelId="ewyp"
              onFieldHover={setHoveredPath}
              onFieldFocus={setHoveredPath}
            />

            <div onMouseEnter={() => setRightPanelHover(true)} onMouseLeave={() => setRightPanelHover(false)}>
              <OcrPanel
                title="Wyjaśnienie"
                viewMode={wyjasnienie.viewMode}
                onViewModeChange={(mode) => handleGlobalViewChange(mode)}
                rawJson={wyjasnienie.rawJson}
                structuredData={wyjasnienie.structuredResult ?? wyjasnienie.ocrData?.result}
                formEntries={wyjasnienie.formEntries}
                onFieldChange={(path, value) => updateField('wyjasnienie', path, value)}
                onJsonUpload={(file) => handleJsonUpload('wyjasnienie', file)}
                onPdfChange={(file) => handlePdfChange('wyjasnienie', file)}
                onRunOcr={() => handleOcr('wyjasnienie')}
                onLoadDemo={() => loadServerExample('wyjasnienie')}
                onClear={() => clearAll('wyjasnienie')}
                pdfUrl={wyjasnienie.pdfUrl}
                loading={wyjasnienie.loading}
          progress={wyjasnienie.progress}
                error={wyjasnienie.error}
                hasData={wyjasnienie.hasData}
                highlightedPaths={highlightedPaths.length ? highlightedPaths : compareHighlight}
                diffPaths={diffPaths}
                commonPaths={commonPaths}
                hoveredPath={hoveredPath}
                showDifferences={showDifferences}
                showCommon={showCommon}
                showInteractive={showInteractive}
                ref={rightPanelRef}
                panelId="wyjasnienie"
                onFieldHover={setHoveredPath}
                onFieldFocus={setHoveredPath}
              />
            </div>
          </div>

          {showCompare && (globalView === 'form' || globalView === 'json') && (
            <ConnectionLines
              sourceRef={leftPanelRef}
              targetRef={rightPanelRef}
              activeMapping={activeMapping}
              allMappings={similarityMappings}
              diffPaths={diffPaths}
              commonPaths={commonPaths}
              hoveredPath={hoveredPath}
              showDifferences={showDifferences}
              showCommon={showCommon}
              showInteractive={showInteractive}
              mode="all"
            />
          )}
        </>
      )}
    </div>
  )
}

