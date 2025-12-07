const overrides: Record<string, string> = {
  'dokument.nazwa': 'Nazwa dokumentu',
  'dokument.data_sporzadzenia': 'Data sporządzenia',
  'dokument.miejscowosc': 'Miejscowość',
  'dane_poszkodowanego.PESEL': 'PESEL poszkodowanego',
  'dane_poszkodowanego.dokument_tozsamosci.typ_dokumentu': 'Typ dokumentu tożsamości',
  'dane_poszkodowanego.dokument_tozsamosci.seria_dokumentu': 'Seria dokumentu',
  'dane_poszkodowanego.dokument_tozsamosci.numer_dokumentu': 'Numer dokumentu',
  'dane_poszkodowanego.imie': 'Imię',
  'dane_poszkodowanego.nazwisko': 'Nazwisko',
  'dane_poszkodowanego.data_urodzenia': 'Data urodzenia',
  'dane_poszkodowanego.miejsce_urodzenia': 'Miejsce urodzenia',
  'dane_poszkodowanego.numer_telefonu': 'Telefon',
  'dane_poszkodowanego.email': 'Email',
  'dane_poszkodowanego.adres_zamieszkania.ulica': 'Ulica (zamieszkanie)',
  'dane_poszkodowanego.adres_zamieszkania.numer_domu': 'Nr domu (zamieszkanie)',
  'dane_poszkodowanego.adres_zamieszkania.numer_lokalu': 'Nr lokalu (zamieszkanie)',
  'dane_poszkodowanego.adres_zamieszkania.kod_pocztowy': 'Kod pocztowy (zamieszkanie)',
  'dane_poszkodowanego.adres_zamieszkania.miejscowosc': 'Miejscowość (zamieszkanie)',
  'dane_poszkodowanego.adres_zamieszkania.kraj': 'Kraj (zamieszkanie)',
  'dane_poszkodowanego.adres_do_korespondencji.typ': 'Typ adresu korespondencji',
  'dane_poszkodowanego.adres_do_korespondencji.ulica': 'Ulica (korespondencja)',
  'dane_poszkodowanego.adres_do_korespondencji.numer_domu': 'Nr domu (korespondencja)',
  'dane_poszkodowanego.adres_do_korespondencji.numer_lokalu': 'Nr lokalu (korespondencja)',
  'dane_poszkodowanego.adres_do_korespondencji.kod_pocztowy': 'Kod pocztowy (korespondencja)',
  'dane_poszkodowanego.adres_do_korespondencji.miejscowosc': 'Miejscowość (korespondencja)',
  'dane_poszkodowanego.adres_do_korespondencji.kraj': 'Kraj (korespondencja)',
  'dane_osoby_zawiadamiajacej.PESEL': 'PESEL zawiadamiającego',
  'dane_osoby_zawiadamiajacej.imie': 'Imię zawiadamiającego',
  'dane_osoby_zawiadamiajacej.nazwisko': 'Nazwisko zawiadamiającego',
  'dane_osoby_zawiadamiajacej.numer_telefonu': 'Telefon zawiadamiającego',
  'dane_osoby_zawiadamiajacej.data_urodzenia': 'Data urodzenia zawiadamiającego',
  'dane_osoby_zawiadamiajacej.dokument_tozsamosci.typ_dokumentu': 'Typ dokumentu (zawiadamiający)',
  'dane_osoby_zawiadamiajacej.dokument_tozsamosci.seria_dokumentu': 'Seria dokumentu (zawiadamiający)',
  'dane_osoby_zawiadamiajacej.dokument_tozsamosci.numer_dokumentu': 'Numer dokumentu (zawiadamiający)',
  'informacje_o_wypadku.data_wypadku': 'Data wypadku',
  'informacje_o_wypadku.godzina_wypadku': 'Godzina wypadku',
  'informacje_o_wypadku.miejsce_wypadku': 'Miejsce wypadku',
  'informacje_o_wypadku.planowna_godzina_ropoczecia_pracy': 'Planowana godz. rozpoczęcia pracy',
  'informacje_o_wypadku.planowna_godzina_zakonczenia_pracy': 'Planowana godz. zakończenia pracy',
  'informacje_o_wypadku.rodzaj_doznanych_urazow': 'Rodzaj urazów',
  'informacje_o_wypadku.okolicznosci_wypadku': 'Okoliczności wypadku',
  'informacje_o_wypadku.pomoc_medyczna.czy_udzielono': 'Czy udzielono pomocy medycznej',
  'informacje_o_wypadku.pomoc_medyczna.placowka_medyczna.nazwa': 'Placówka medyczna – nazwa',
  'informacje_o_wypadku.pomoc_medyczna.placowka_medyczna.adres.ulica': 'Placówka – ulica',
  'informacje_o_wypadku.pomoc_medyczna.placowka_medyczna.adres.numer_domu': 'Placówka – nr domu',
  'informacje_o_wypadku.pomoc_medyczna.placowka_medyczna.adres.kod_pocztowy': 'Placówka – kod pocztowy',
  'informacje_o_wypadku.pomoc_medyczna.placowka_medyczna.adres.miejscowosc': 'Placówka – miejscowość',
  'informacje_o_wypadku.organ_prowdzacy_postepowanie.nazwa_organu': 'Organ prowadzący postępowanie',
  'informacje_o_wypadku.maszyny.obsluga_maszyn': 'Obsługa maszyn',
  'informacje_o_wypadku.maszyny.czy_sprawne': 'Maszyny sprawne',
  'informacje_o_wypadku.maszyny.czy_uzywane_zgodnie_z_przeznaczeniem': 'Maszyny używane zgodnie z przeznaczeniem',
  'informacje_o_wypadku.maszyny.czy_posiada_atest': 'Maszyny z atestem',
  'informacje_o_wypadku.maszyny.czy_urzadzenie_wpisane_do_środka_trwalego': 'Maszyna wpisana do środków trwałych',
  'swiadkowie_wypadku[0].imie': 'Świadek 1 – imię',
  'swiadkowie_wypadku[0].nazwisko': 'Świadek 1 – nazwisko',
  'swiadkowie_wypadku[1].imie': 'Świadek 2 – imię',
  'swiadkowie_wypadku[1].nazwisko': 'Świadek 2 – nazwisko',
  'swiadkowie_wypadku[2].imie': 'Świadek 3 – imię',
  'swiadkowie_wypadku[2].nazwisko': 'Świadek 3 – nazwisko',
}

function humanizeSegment(segment: string): string {
  return segment
    .replace(/_/g, ' ')
    .replace(/\b\w/g, (m) => m.toUpperCase())
    .trim()
}

const aliases: Record<string, string> = {
  // główne sekcje
  szczegoly_wypadku: 'Szczegóły wypadku',
  'szczegoly_wypadku.warunki_pracy_i_bhp': 'BHP',
  'szczegoly_wypadku.adres_wypadku': 'Adres wypadku',
  'szczegoly_wypadku.warunki_pracy_i_bhp.maszyny': 'Maszyny',
  'szczegoly_wypadku.warunki_pracy_i_bhp.zabezpieczenia_bhp': 'Zabezpieczenia BHP',
  'szczegoly_wypadku.warunki_pracy_i_bhp.asekuracja_w_pracy': 'Asekuracja',
  'szczegoly_wypadku.warunki_pracy_i_bhp.przestrzeganie_procedur_bhp': 'Procedury BHP',
  'szczegoly_wypadku.warunki_pracy_i_bhp.przygotowanie_do_wykonywania_czynnosci': 'Przygotowanie do pracy',
  'szczegoly_wypadku.warunki_pracy_i_bhp.szkolenia_bhp': 'Szkolenia BHP',
  'szczegoly_wypadku.warunki_pracy_i_bhp.trzezwosc': 'Trzeźwość',
  'szczegoly_wypadku.warunki_pracy_i_bhp.czynnosci_wyjasniajace_przez_organy': 'Czynności organów',
  'szczegoly_wypadku.warunki_pracy_i_bhp.pierwsza_pomoc': 'Pierwsza pomoc',
  'szczegoly_wypadku.warunki_pracy_i_bhp.asekuracja_w_pracy.obowiazek_pracy_2_osoby': 'Praca 2 os.',
  'szczegoly_wypadku.warunki_pracy_i_bhp.trzezwosc.trzezwosc_w_chwili_wypadku': 'Badanie trzeźwości',
  'dane_poszkodowanego.adres_zamieszkania': 'Adres poszkodowanego',
  'dane_poszkodowanego.dokument_tozsamosci': 'Dokument poszkodowanego',
}

function longestAlias(path: string): { label: string; rest: string[] } | null {
  const segments = path.split('.')
  for (let i = segments.length; i > 0; i--) {
    const prefix = segments.slice(0, i).join('.')
    if (aliases[prefix]) {
      return { label: aliases[prefix], rest: segments.slice(i) }
    }
  }
  return null
}

function truncateLabel(label: string, max = 40): string {
  if (label.length <= max) return label
  return `${label.slice(0, max - 1)}…`
}

export function formatLabelShort(path: string): string {
  if (!path) return ''
  if (overrides[path]) return overrides[path]

  const aliasHit = longestAlias(path)
  const segments = path.split('.')
  let parts: string[] = []

  if (aliasHit) {
    parts.push(aliasHit.label)
    // we bierzemy ostatni segment (lub dwa jeśli są), żeby nie było zbyt długo
    const tail = aliasHit.rest.slice(-2)
    parts = parts.concat(tail.map(humanizeSegment))
  } else {
    const tail = segments.slice(-2)
    parts = tail.map(humanizeSegment)
  }

  const label = parts.join(' · ').trim()
  return truncateLabel(label)
}

export function formatLabel(path: string): string {
  if (overrides[path]) return overrides[path]
  return path
    .split('.')
    .map((seg) => humanizeSegment(seg))
    .join(' · ')
}

