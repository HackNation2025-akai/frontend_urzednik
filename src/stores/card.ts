import { create } from 'zustand'
import type { AccidentCard } from '@types/card'

type PrefillSource = {
  ewypEntries: [string, string][]
  wyjasnienieEntries: [string, string][]
}

type CardState = {
  data: AccidentCard
}

type CardActions = {
  setField: (key: keyof AccidentCard, value: string) => void
  prefill: (source: PrefillSource) => void
  reset: () => void
}

const emptyCard: AccidentCard = {
  payer_name: '',
  payer_address: '',
  payer_nip: '',
  payer_regon: '',
  payer_pesel: '',
  payer_doc_type: '',
  payer_doc_series: '',
  payer_doc_number: '',
  injured_name: '',
  injured_pesel: '',
  injured_doc_type: '',
  injured_doc_series: '',
  injured_doc_number: '',
  injured_birth: '',
  injured_address: '',
  injured_title: '',
}

function toMap(entries: [string, string][]) {
  const map = new Map<string, string>()
  entries.forEach(([p, v]) => map.set(p, v))
  return map
}

function pick(map: Map<string, string>, paths: string[]): string {
  for (const p of paths) {
    const v = map.get(p)
    if (v !== undefined) return v
  }
  return ''
}

function buildName(map: Map<string, string>, firstPath: string, lastPath: string) {
  const first = map.get(firstPath) || ''
  const last = map.get(lastPath) || ''
  return `${first} ${last}`.trim()
}

export const useCardStore = create<CardState & CardActions>((set) => ({
  data: { ...emptyCard },

  setField: (key, value) =>
    set((s) => ({
      data: {
        ...s.data,
        [key]: value,
      },
    })),

  prefill: ({ ewypEntries, wyjasnienieEntries }) =>
    set((s) => {
      const left = toMap(ewypEntries)
      const right = toMap(wyjasnienieEntries)

      const data: AccidentCard = {
        // Płatnik (luźne mapowanie z ewyp)
        payer_name: pick(left, ['dokument.nazwa', 'dane_platnika.nazwa', 'dane_platnika.nazwa_platnika']),
        payer_address: pick(left, [
          'dokument.adres_siedziby',
          'dane_platnika.adres',
          'dokument.adres',
          'dane_poszkodowanego.adres_zamieszkania.ulica',
        ]),
        payer_nip: pick(left, ['dokument.nip', 'dane_platnika.nip']),
        payer_regon: pick(left, ['dokument.regon', 'dane_platnika.regon']),
        payer_pesel: pick(left, ['dokument.pesel', 'dane_platnika.pesel']),
        payer_doc_type: pick(left, ['dokument_tozsamosci.typ_dokumentu']),
        payer_doc_series: pick(left, ['dokument_tozsamosci.seria_dokumentu']),
        payer_doc_number: pick(left, ['dokument_tozsamosci.numer_dokumentu']),

        // Poszkodowany (z obu, preferuj wyjaśnienie)
        injured_name:
          buildName(right, 'dane_poszkodowanego.imie', 'dane_poszkodowanego.nazwisko') ||
          buildName(left, 'dane_poszkodowanego.imie', 'dane_poszkodowanego.nazwisko'),
        injured_pesel: pick(right, ['dane_poszkodowanego.PESEL']) || pick(left, ['dane_poszkodowanego.PESEL']),
        injured_doc_type:
          pick(right, ['dane_poszkodowanego.dokument_tozsamosci.typ_dokumentu']) ||
          pick(left, ['dane_poszkodowanego.dokument_tozsamosci.typ_dokumentu']),
        injured_doc_series:
          pick(right, ['dane_poszkodowanego.dokument_tozsamosci.seria_dokumentu']) ||
          pick(left, ['dane_poszkodowanego.dokument_tozsamosci.seria_dokumentu']),
        injured_doc_number:
          pick(right, ['dane_poszkodowanego.dokument_tozsamosci.numer_dokumentu']) ||
          pick(left, ['dane_poszkodowanego.dokument_tozsamosci.numer_dokumentu']),
        injured_birth:
          pick(right, ['dane_poszkodowanego.data_urodzenia']) || pick(left, ['dane_poszkodowanego.data_urodzenia']),
        injured_address:
          pick(right, [
            'dane_poszkodowanego.adres_zamieszkania.ulica',
            'dane_poszkodowanego.adres_zamieszkania.miejscowosc',
          ]) ||
          pick(left, [
            'dane_poszkodowanego.adres_zamieszkania.ulica',
            'dane_poszkodowanego.adres_zamieszkania.miejscowosc',
          ]),
        injured_title:
          pick(right, ['tytul_ubezpieczenia_wypadkowego', 'dane_poszkodowanego.tytul_ubezpieczenia']) ||
          pick(left, ['tytul_ubezpieczenia_wypadkowego', 'dane_poszkodowanego.tytul_ubezpieczenia']),
      }

      return { data: { ...s.data, ...data } }
    }),

  reset: () => set({ data: { ...emptyCard } }),
}))
