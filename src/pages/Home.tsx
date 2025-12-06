import './Home.css'
import { OcrPanel } from '../features/ocr/components/OcrPanel'
import { ComparePanel } from '../features/ocr/components/ComparePanel'
import { useOcrState } from '../features/ocr/hooks/useOcr'

export function Home() {
  const ewyp = useOcrState({ endpoint: 'ocr/ewyp', demoKind: 'ewyp' })
  const wyjasnienie = useOcrState({ endpoint: 'ocr/wyjasnienie', demoKind: 'wyjasnienie' })
  const showCompare = ewyp.hasData && wyjasnienie.hasData

  return (
    <div className={`home ${showCompare ? 'three-panel' : 'two-panel'}`}>
      <OcrPanel
        title="EWYP"
        description={ewyp.hasData ? "Wgraj PDF lub użyj danych demo (schemat EWYP)" : undefined}
        viewMode={ewyp.viewMode}
        onViewModeChange={ewyp.setViewMode}
        rawJson={ewyp.rawJson}
        formEntries={ewyp.formEntries}
        onFieldChange={ewyp.updateField}
        onJsonUpload={ewyp.handleJsonUpload}
        onPdfChange={ewyp.handlePdfChange}
        onRunOcr={ewyp.handleOcr}
        onLoadDemo={() => ewyp.loadServerExample()}
        onClear={ewyp.clearAll}
        pdfUrl={ewyp.pdfUrl}
        loading={ewyp.loading}
        error={ewyp.error}
        hasData={ewyp.hasData}
      />

      {showCompare && (
        <ComparePanel
          leftTitle="EWYP"
          rightTitle="Wyjaśnienie"
          leftFields={ewyp.formEntries.length}
          rightFields={wyjasnienie.formEntries.length}
          onFocusLeft={() => ewyp.setViewMode('form')}
          onFocusRight={() => wyjasnienie.setViewMode('form')}
        />
      )}

      <OcrPanel
        title="Wyjaśnienie"
        description={wyjasnienie.hasData ? "Wgraj PDF lub użyj danych demo (schemat wyjaśnienie)" : undefined}
        viewMode={wyjasnienie.viewMode}
        onViewModeChange={wyjasnienie.setViewMode}
        rawJson={wyjasnienie.rawJson}
        formEntries={wyjasnienie.formEntries}
        onFieldChange={wyjasnienie.updateField}
        onJsonUpload={wyjasnienie.handleJsonUpload}
        onPdfChange={wyjasnienie.handlePdfChange}
        onRunOcr={wyjasnienie.handleOcr}
        onLoadDemo={() => wyjasnienie.loadServerExample()}
        onClear={wyjasnienie.clearAll}
        pdfUrl={wyjasnienie.pdfUrl}
        loading={wyjasnienie.loading}
        error={wyjasnienie.error}
        hasData={wyjasnienie.hasData}
      />
    </div>
  )
}

