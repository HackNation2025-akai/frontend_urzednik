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

export function formatLabel(path: string): string {
  if (overrides[path]) return overrides[path]
  return path
    .split('.')
    .map((seg) => humanizeSegment(seg))
    .join(' · ')
}

