/**
 * Feste Beschriftungen der Vorlage `erhan-excel` — IMMER Deutsch. Wortlaut folgt
 * der ERHAN-Excel-Referenz; Pflichtinhalte (Belegnummer, Leistungsangabe,
 * §19-Hinweis) kommen aus den Renderdaten. Das Zahlungsziel druckt ERHAN auf
 * eigenen Wunsch nicht.
 */
export const ERHAN_LABELS = {
  telefon: "Tel.:",
  mobil: "Mobil.:",
  fax: "Fax.:",
  email: "E-Mail:",
  web: "Web:",
  den: "den",
  gueltigBis: "Gültig bis:",
  einsatzort: "Einsatzort:",
  position: "Pos.",
  leistung: "Leistung-Material",
  preis: "Preis €",
  art: "Art",
  pauschale: "Pausch",
  menge: "Menge-Arbeits\n-stunden",
  gesamt: "Gesamt -\nBetrag €",
  nettobetrag: "Nettobetrag",
  mwst: "Mwst",
  gesamtbetrag: "Gesamtbetrag",
  zwischensumme: "Zwischensumme",
  iban: "IBAN:",
  bic: "BIC:",
  stNr: "St.Nr.:",
  geschaeftsinhaber: "Geschäftsinhaber",
  seite: "Seite",
  von: "von",
} as const;

/** §13b-Hinweis nach ERHANs eigener Rechnungsvorlage (Rechtschreibung korrigiert). */
export const ERHAN_REVERSE_CHARGE = [
  "Kein Ausweis der USt nach § 13b UStG.",
  "Steuerschuldnerschaft des Leistungsempfängers",
] as const;

/**
 * Fester Schlusstext jedes ERHAN-Angebots (nur Angebote, nie Rechnungen) —
 * Wortlaut und Zeilenumbrüche nach dem ERHAN-Angebot; "" ist eine Leerzeile.
 */
export const ERHAN_QUOTE_CLOSING = [
  "Dieses Angebot ist inkl. Material (ohne Fliesen).",
  "Wir hoffen, dass Ihnen unser Angebot zusagt, und",
  "erwarten gerne Ihren Auftrag.",
  "",
  "Mit freundlichen Grüßen",
] as const;
