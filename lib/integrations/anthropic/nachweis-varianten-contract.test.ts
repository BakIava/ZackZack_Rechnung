import { describe, expect, it } from "vitest";
import {
  freieAbrechnung,
  freieAbrechnungLeistungen,
  freieKalendernotiz,
  freieKalendernotizLeistungen,
  freieLeistung,
  modellLeistung,
} from "@/lib/documents/nachweis-frei-fixtures";
import { parseNachweisVariantenJson } from "./nachweis-varianten-contract";
import { NACHWEIS_VARIANTEN_SYSTEM_PROMPT } from "./nachweis-varianten-prompt";

const parse = (nachweis: unknown) => parseNachweisVariantenJson(JSON.stringify({ nachweis }));
const mitZeile = (zeile: unknown) => parse({ ...freieKalendernotiz(), leistungen: [zeile] });

describe("Variantenparser", () => {
  it("erhält Stunden, einzelne Tage, Maße im Text und Quellenunsicherheit", () => {
    expect(parse(freieKalendernotiz())).toEqual({
      variante: "frei",
      ausrichtung: "aufrecht",
      nummer: "",
      stundenLautBlatt: 6.5,
      leistungen: freieKalendernotizLeistungen(),
    });
  });

  it("liest mengenbasierte Positionen und explizite Pauschalen ohne Stundensumme", () => {
    expect(parse(freieAbrechnung())).toMatchObject({ leistungen: freieAbrechnungLeistungen(), stundenLautBlatt: null });
  });

  it("übernimmt notierte Einzelpreise in Euro als Cents und fehlende als null", () => {
    const zeile = modellLeistung(freieLeistung({ art: "material", amount: 2, unit: "Tube" }));
    const preis = (einzelpreis: number | null) => {
      const result = mitZeile({ ...zeile, einzelpreis });
      return result?.variante === "frei" ? result.leistungen[0].unitPrice : undefined;
    };
    expect(preis(12.8)).toBe(1280);
    expect(preis(4.8)).toBe(480);
    expect(preis(300)).toBe(30_000);
    expect(preis(null)).toBeNull();
  });

  it("lässt Preise nur mit ausdrücklich notiertem €-Zeichen lesen", () => {
    expect(NACHWEIS_VARIANTEN_SYSTEM_PROMPT).toMatch(/Zahl ohne €-Zeichen ist nie\s+ein Preis/);
    expect(NACHWEIS_VARIANTEN_SYSTEM_PROMPT).toMatch(/nur am Gesamtbetrag \("20 × 3 = 60 €"\), ist einzelpreis null/);
  });

  it("akzeptiert einen als unsicher markierten Preis", () => {
    const zeile = modellLeistung(freieLeistung({ unitPrice: 2_400, unsicher: ["menge", "preis"] }));
    expect(mitZeile(zeile)).toMatchObject({ leistungen: [{ unitPrice: 2_400, unsicher: ["menge", "preis"] }] });
  });

  it("erhält leere Leistungsliste bei reiner Gesamtsumme für die fachliche Ablehnung", () => {
    expect(parse({ ...freieKalendernotiz(), leistungen: [] })).toMatchObject({ leistungen: [], stundenLautBlatt: 6.5 });
  });

  it.each([
    { tage: ["2026-02-29"] },
    { amount: 0 },
    { amount: -1 },
    { amount: 100001 },
    { amount: "2,5" },
    { unit: "" },
    { unit: "x".repeat(31) },
    { descriptionDe: "x".repeat(201) },
    { unsicher: ["tage", "tage"] },
    { unsicher: ["summe"] },
    { einzelpreis: 0 },
    { einzelpreis: -5 },
    { einzelpreis: 0.004 },
    { einzelpreis: 1_000_001 },
    { einzelpreis: "12,80" },
    { einzelpreis: undefined },
    { unitPrice: 3000 },
    { status: "durchgestrichen" },
    { amount: 2, unit: "Pauschale" },
  ])("verwirft eine Zeile mit %j", (patch) => {
    expect(mitZeile({ ...modellLeistung(freieLeistung()), ...patch })).toBeNull();
  });

  it("verwirft kaputte Antworten und unbekannte Varianten", () => {
    expect(parseNachweisVariantenJson("{")).toBeNull();
    expect(parse({ ...freieKalendernotiz(), variante: "andere" })).toBeNull();
    expect(parse({ ...freieKalendernotiz(), kunde: "SYNTHETISCHER AUFTRAGGEBER" })).toBeNull();
    expect(parse({ ...freieKalendernotiz(), leistungen: undefined })).toBeNull();
  });
});
