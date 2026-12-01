import type { NachweisFreieLeistung } from "@/types/nachweis";

/** Geparste Form, wie sie `parseNachweisVariantenJson` liefert (Preis in Cents). */
export function freieLeistung(patch: Partial<NachweisFreieLeistung> = {}): NachweisFreieLeistung {
  return {
    art: "leistung", descriptionDe: "Wandöffnung schließen", amount: 3, unit: "Std.", unitPrice: null,
    tage: [], unsicher: [], ...patch,
  };
}

/** Rohform der Modellantwort: Preis in Euro unter `einzelpreis`. */
export function modellLeistung({ unitPrice, ...leistung }: NachweisFreieLeistung) {
  return { ...leistung, einzelpreis: unitPrice === null ? null : unitPrice / 100 };
}

export function freieKalendernotizLeistungen(): NachweisFreieLeistung[] {
  return [
    freieLeistung({ tage: ["2026-11-09"] }),
    freieLeistung({ descriptionDe: "Fliesen verfugen", amount: 2.5, tage: ["2026-11-10"] }),
    freieLeistung({ descriptionDe: "Fugen abdichten", amount: 1, tage: ["2026-11-13"], unsicher: ["tage"] }),
    freieLeistung({ art: "material", descriptionDe: "Mauerstein 7,5 cm", amount: null, unit: null }),
    freieLeistung({ art: "anfahrt", descriptionDe: "Anfahrt", amount: 3, unit: "Fahrt", unsicher: ["menge"] }),
  ];
}

export function freieKalendernotiz() {
  return {
    variante: "frei",
    ausrichtung: "aufrecht",
    nachweis_nummer: "",
    stunden_laut_blatt: 6.5,
    leistungen: freieKalendernotizLeistungen().map(modellLeistung),
  };
}

/** Abrechnung mit notierten Einzelpreisen (Kalendernotiz: ohne Preise). */
export function freieAbrechnungLeistungen(): NachweisFreieLeistung[] {
  return [
    freieLeistung({ descriptionDe: "Baustelle einrichten", amount: 1, unit: "Pauschale", unitPrice: 30_000 }),
    freieLeistung({ descriptionDe: "Boden ausgleichen", amount: 25, unit: "m²", unitPrice: 5_000 }),
    freieLeistung({
      descriptionDe: "Sockelfliesen zuschneiden und verfugen", amount: 14, unit: null, unitPrice: 2_400, unsicher: ["preis"],
    }),
  ];
}

export function freieAbrechnung() {
  return {
    ...freieKalendernotiz(),
    stunden_laut_blatt: null,
    leistungen: freieAbrechnungLeistungen().map(modellLeistung),
  };
}
