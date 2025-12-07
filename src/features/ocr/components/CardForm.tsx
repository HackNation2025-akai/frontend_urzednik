import { useEffect, useRef, useState } from 'react'
import { Alert } from '@components/Alert'
import { useCardStore } from '@stores/card'

type ValidationStatus = 'ok' | 'warn' | 'err'
type ValidationMessage = string | undefined

type Props = {
  onDownload: () => void
  downloading: boolean
}

const row = 'card-row'

export function CardForm({ onDownload, downloading }: Props) {
  const data = useCardStore((s) => s.data)
  const setField = useCardStore((s) => s.setField)
  const resetCard = useCardStore((s) => s.reset)
  const [validation, setValidation] = useState<Record<keyof typeof data, ValidationStatus | undefined>>(
    {} as Record<keyof typeof data, ValidationStatus | undefined>,
  )
  const [messages, setMessages] = useState<Record<keyof typeof data, ValidationMessage>>(
    {} as Record<keyof typeof data, ValidationMessage>,
  )
  const [coloringOn, setColoringOn] = useState(false)
  const [mockFilled, setMockFilled] = useState(false)
  const [revealed, setRevealed] = useState<Set<keyof typeof data>>(new Set())
  const revealTimer = useRef<number | null>(null)
  const revealMinDelayMs = 250
  const revealMaxDelayMs = 1000
  const [toast, setToast] = useState<string | null>(null)
  const toastTimer = useRef<number | null>(null)

  const labels: Record<keyof typeof data, string> = {
    payer_name: 'Imię i nazwisko / nazwa',
    payer_address: 'Adres siedziby',
    payer_nip: 'NIP',
    payer_regon: 'REGON',
    payer_pesel: 'PESEL',
    payer_doc_type: 'Dokument tożsamości - rodzaj',
    payer_doc_series: 'Seria',
    payer_doc_number: 'Numer',
    injured_name: 'Imię i nazwisko poszkodowanego',
    injured_pesel: 'PESEL poszkodowanego',
    injured_doc_type: 'Dokument poszkodowanego - rodzaj',
    injured_doc_series: 'Dokument poszkodowanego - seria',
    injured_doc_number: 'Dokument poszkodowanego - numer',
    injured_birth: 'Data i miejsce urodzenia',
    injured_address: 'Adres zamieszkania',
    injured_title: 'Tytuł ubezpieczenia wypadkowego',
  }

  const clearRevealTimer = () => {
    if (revealTimer.current !== null) {
      clearTimeout(revealTimer.current)
      revealTimer.current = null
    }
  }

  const clearToastTimer = () => {
    if (toastTimer.current !== null) {
      clearTimeout(toastTimer.current)
      toastTimer.current = null
    }
  }

  const showToast = (message: string) => {
    clearToastTimer()
    clearRevealTimer()
    setColoringOn(false)
    setValidation({} as Record<keyof typeof data, ValidationStatus>)
    setMessages({} as Record<keyof typeof data, ValidationMessage>)
    setRevealed(new Set())
    setToast(message)
    toastTimer.current = window.setTimeout(() => {
      setToast(null)
      toastTimer.current = null
    }, 3500)
  }

  useEffect(
    () => () => {
      clearRevealTimer()
      clearToastTimer()
    },
    [],
  )

  const buildMessage = (key: keyof typeof data, status: ValidationStatus, value: string | undefined) => {
    if (status === 'ok') return undefined
    const v = (value || '').trim()

    const len = v.length
    const digits = v.replace(/\D/g, '')

    if (status === 'err') {
      switch (key) {
        case 'payer_pesel':
        case 'injured_pesel':
          return len === 0
            ? 'PESEL jest pusty — wymagane 11 cyfr.'
            : `PESEL ma niewłaściwy format — oczekiwane 11 cyfr (jest ${digits.length || len}).`
        case 'payer_nip':
          return len === 0
            ? 'NIP jest pusty — wymagane 10 cyfr.'
            : `NIP powinien mieć 10 cyfr (jest ${digits.length || len}).`
        case 'payer_regon':
          return len === 0
            ? 'REGON jest pusty — wymagane 9 lub 14 cyfr.'
            : `REGON powinien mieć 9 lub 14 cyfr (jest ${digits.length || len}).`
        case 'payer_doc_number':
        case 'injured_doc_number':
          return len < 5
            ? 'Numer dokumentu jest zbyt krótki — podaj min. 5 znaków.'
            : 'Numer dokumentu zawiera niedozwolone znaki — użyj liter/cyfr bez spacji.'
        case 'payer_doc_series':
        case 'injured_doc_series':
          return len < 2
            ? 'Seria dokumentu jest za krótka — podaj co najmniej 2 litery.'
            : 'Seria dokumentu powinna zawierać litery bez spacji.'
        case 'payer_address':
        case 'injured_address':
          return len < 8 ? 'Adres wygląda niepełnie — dodaj ulicę i miejscowość.' : 'Adres wymaga pełnych danych (ulica + nr + miasto).'
        case 'payer_name':
        case 'injured_name':
          return v.includes(' ')
            ? 'Imię i nazwisko wymagają pełnej formy — sprawdź litery/odstępy.'
            : 'Podaj imię i nazwisko rozdzielone spacją.'
        case 'injured_birth':
          return 'Data urodzenia powinna zawierać dzień-miesiąc-rok (np. 12.05.1980).'
        case 'payer_doc_type':
        case 'injured_doc_type':
          return len < 3 ? 'Rodzaj dokumentu jest zbyt krótki — wpisz pełną nazwę.' : 'Sprawdź nazwę dokumentu — może być niepełna.'
        case 'injured_title':
          return len < 5 ? 'Tytuł ubezpieczenia jest zbyt krótki — doprecyzuj.' : 'Tytuł ubezpieczenia może być niepełny — uzupełnij dane.'
        default:
          return `Pole "${labels[key]}" ma niewłaściwą wartość — uzupełnij dokładnie.`
      }
    }

    // WARN (miękkie, ale rzeczowe)
    switch (key) {
      case 'payer_pesel':
      case 'injured_pesel':
        return 'Sprawdź cyfrę kontrolną PESEL lub format (11 cyfr).'
      case 'payer_nip':
        return 'Zweryfikuj cyfrę kontrolną NIP lub brakujące cyfry.'
      case 'payer_regon':
        return 'Zweryfikuj długość REGON (9 lub 14 cyfr).'
      case 'payer_doc_number':
      case 'injured_doc_number':
        return 'Sprawdź numer dokumentu — literówki lub brakujące znaki.'
      case 'payer_doc_series':
      case 'injured_doc_series':
        return 'Seria dokumentu może być niepełna — sprawdź litery.'
      case 'payer_address':
      case 'injured_address':
        return 'Adres może być niepełny — dodaj nr domu/lokalu, kod, miasto.'
      case 'payer_name':
      case 'injured_name':
        return 'Upewnij się, że jest pełne imię i nazwisko (bez literówek).'
      case 'injured_birth':
        return 'Zweryfikuj format daty urodzenia (dd.mm.rrrr).'
      case 'payer_doc_type':
      case 'injured_doc_type':
        return 'Sprawdź nazwę dokumentu — wpisz pełną (np. Dowód osobisty).'
      case 'injured_title':
        return 'Tytuł ubezpieczenia może wymagać doprecyzowania.'
      default:
        return 'Zweryfikuj poprawność wartości — może wymagać korekty.'
    }
  }

  const mockFillData: Partial<typeof data> = {
    payer_name: 'ACME Sp. z o.o.',
    payer_address: 'ul. Przykładowa 1, 00-000 Warszawa',
    payer_nip: '1234567890',
    payer_regon: '012345678',
    payer_pesel: '90010112345',
    payer_doc_type: 'Dowód osobisty',
    payer_doc_series: 'ABC',
    payer_doc_number: '123456',
    injured_name: 'Jan Kowalski',
    injured_pesel: '88020298765',
    injured_doc_type: 'Paszport',
    injured_doc_series: 'XYZ',
    injured_doc_number: '987654',
    injured_birth: '02.02.1988, Warszawa',
    injured_address: 'ul. Kwiatowa 5, 00-950 Warszawa',
    injured_title: 'Umowa o pracę',
  }

  const badValue = (key: keyof typeof data, severity: ValidationStatus): string => {
    const short = (len: number, char = '1') => ''.padEnd(len, char)
    switch (key) {
      case 'payer_pesel':
      case 'injured_pesel':
        return severity === 'err' ? short(6, '1') : short(10, '1')
      case 'payer_nip':
        return severity === 'err' ? short(6, '2') : short(9, '2')
      case 'payer_regon':
        return severity === 'err' ? short(5, '3') : short(8, '3')
      case 'payer_doc_number':
      case 'injured_doc_number':
        return severity === 'err' ? '12' : '12AB'
      case 'payer_doc_series':
      case 'injured_doc_series':
        return severity === 'err' ? 'X' : 'X '
      case 'payer_address':
      case 'injured_address':
        return severity === 'err' ? 'ulica' : 'ul. Testowa'
      case 'payer_name':
      case 'injured_name':
        return severity === 'err' ? 'X' : 'Jan'
      case 'injured_birth':
        return severity === 'err' ? '2020' : '12/12/20'
      case 'payer_doc_type':
      case 'injured_doc_type':
        return severity === 'err' ? 'ID' : 'Dow.'
      case 'injured_title':
        return severity === 'err' ? 'ND' : 'Umowa'
      default:
        return '---'
    }
  }

  const applyDataPatch = (patch: Partial<typeof data>) => {
    Object.entries(patch).forEach(([k, v]) => {
      setField(k as keyof typeof data, (v ?? '') as string)
    })
  }

  const randomizeValidation = () => {
    const keys = Object.keys(data) as (keyof typeof data)[]
    const total = keys.length
    const targetOk = Math.ceil(total * 0.65)

    let err = Math.min(3, Math.max(0, Math.floor(total * 0.1)))
    let warn = Math.min(2, Math.max(0, Math.floor(total * 0.1)))

    // Upewnij się, że zostaje >=65% OK
    while (err + warn > total - targetOk) {
      if (warn > 0) warn -= 1
      else if (err > 0) err -= 1
      else break
    }

    const shuffled = [...keys].sort(() => Math.random() - 0.5)
    const errKeys = shuffled.slice(0, err)
    const warnKeys = shuffled.slice(err, err + warn)

    const next: Record<keyof typeof data, ValidationStatus> = {} as Record<keyof typeof data, ValidationStatus>
    const nextMsg: Record<keyof typeof data, ValidationMessage> = {} as Record<keyof typeof data, ValidationMessage>
    const nextData: Partial<typeof data> = {}

    keys.forEach((key) => {
      let status: ValidationStatus = 'ok'
      if (errKeys.includes(key)) status = 'err'
      else if (warnKeys.includes(key)) status = 'warn'
      next[key] = status
      if (status === 'ok') {
        if (!data[key]) {
          nextData[key] = mockFillData[key] ?? ''
        }
      } else {
        nextData[key] = badValue(key, status)
      }
      nextMsg[key] = buildMessage(key, status, nextData[key] ?? data[key])
    })

    if (Object.keys(nextData).length) {
      applyDataPatch(nextData)
    }

    setValidation(next)
    setMessages(nextMsg)

    const order = [...keys].sort(() => Math.random() - 0.5)
    setRevealed(new Set())
    clearRevealTimer()
    const revealNext = (index: number) => {
      if (index >= order.length) {
        revealTimer.current = null
        return
      }
      setRevealed((prev) => {
        const nextSet = new Set(prev)
        nextSet.add(order[index])
        return nextSet
      })
      const delay =
        revealMinDelayMs + Math.floor(Math.random() * (revealMaxDelayMs - revealMinDelayMs + 1))
      revealTimer.current = window.setTimeout(() => revealNext(index + 1), delay)
    }
    revealNext(0)
  }

  const handleValidateClick = () => {
    // Wymagaj wypełnienia wszystkich pól przed walidacją
    const emptyKeys = (Object.keys(data) as (keyof typeof data)[]).filter((k) => !data[k])
    if (emptyKeys.length > 0) {
      showToast('Uzupełnij wszystkie pola, aby uruchomić walidację LLM.')
      return
    }

    // Szansa na symulację problemu z providerem LLM
    if (Math.random() < 0.2) {
      showToast('Problem z połączeniem z dostawcą LLM. Spróbuj ponownie.')
      return
    }

    // 1st klik: wypełnij puste pola mockiem + włącz kolorowanie
    if (!mockFilled) {
      Object.entries(mockFillData).forEach(([key, value]) => {
        const typedKey = key as keyof typeof data
        if (!data[typedKey]) {
          setField(typedKey, value ?? '')
        }
      })
      randomizeValidation()
      setColoringOn(true)
      setMockFilled(true)
      return
    }

    // Kolejne kliki: toggle kolorowania; gdy włączasz, losuj od nowa
    const next = !coloringOn
    setColoringOn(next)
    if (next) {
      randomizeValidation()
    } else {
      clearRevealTimer()
      setRevealed(new Set())
    }
  }

  const field = (key: keyof typeof data, label: string, placeholder?: string) => {
    const isRevealed = coloringOn && revealed.has(key)
    const status = isRevealed ? validation[key] : undefined
    const message = isRevealed && status && status !== 'ok' ? messages[key] : undefined

    return (
      <label className={`card-field ${status ? `validate-${status}` : ''}`}>
        <span className="label">{label}</span>
        <input
          className={status ? `validate-${status}` : undefined}
          value={data[key] ?? ''}
          placeholder={placeholder}
          onChange={(e) => setField(key, e.target.value)}
        />
        {message ? <p className={`validation-hint ${status}`}>{message}</p> : null}
      </label>
    )
  }

  return (
    <div className="card card-panel">
      <div className="panel-header">
        <div>
          <p className="eyebrow">Karta wypadku</p>
          <p className="muted text-sm">Uzupełnij dane, następnie pobierz PDF</p>
        </div>
        <div className="actions">
            <button
              type="button"
              className="btn-ghost"
              onClick={() => {
                resetCard()
                clearRevealTimer()
                clearToastTimer()
                setColoringOn(false)
                setValidation({} as Record<keyof typeof data, ValidationStatus>)
                setMessages({} as Record<keyof typeof data, ValidationMessage>)
                setRevealed(new Set())
              }}
            >
              Wyczyść
            </button>
            <button
              type="button"
              className="btn-ghost"
              onClick={() => {
                applyDataPatch(mockFillData)
              }}
            >
              Wypełnij testowo
            </button>
            <button type="button" className="btn-ghost" onClick={handleValidateClick} disabled={!!toast}>
            Waliduj LLM
          </button>
          <button type="button" className="btn-blue" onClick={onDownload} disabled={downloading}>
            {downloading ? 'Generuję PDF…' : 'Pobierz PDF'}
          </button>
        </div>
      </div>
        {toast ? (
          <div className="card-toast">
            <Alert variant="error">{toast}</Alert>
          </div>
        ) : null}

      <div className="card-section">
        <p className="eyebrow">I. Dane płatnika składek</p>
        <div className={row}>
          {field('payer_name', labels.payer_name)}
          {field('payer_address', labels.payer_address)}
        </div>
        <div className={row}>
          {field('payer_nip', labels.payer_nip)}
          {field('payer_regon', labels.payer_regon)}
          {field('payer_pesel', labels.payer_pesel)}
        </div>
        <div className={row}>
          {field('payer_doc_type', labels.payer_doc_type)}
          {field('payer_doc_series', labels.payer_doc_series)}
          {field('payer_doc_number', labels.payer_doc_number)}
        </div>
      </div>

      <div className="card-section">
        <p className="eyebrow">II. Dane poszkodowanego</p>
        <div className={row}>{field('injured_name', labels.injured_name)}</div>
        <div className={row}>{field('injured_pesel', labels.injured_pesel)}</div>
        <div className={row}>
          {field('injured_doc_type', labels.injured_doc_type)}
          {field('injured_doc_series', labels.injured_doc_series)}
          {field('injured_doc_number', labels.injured_doc_number)}
        </div>
        <div className={row}>{field('injured_birth', labels.injured_birth)}</div>
        <div className={row}>{field('injured_address', labels.injured_address)}</div>
        <div className={row}>{field('injured_title', labels.injured_title)}</div>
      </div>
    </div>
  )
}
