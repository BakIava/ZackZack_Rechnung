import { describe, expect, it } from "vitest";
import { buildDocumentRenderData } from "@/lib/pdf/render-data";
import { FIXTURES, renderPages, text, type PdfText } from "@/lib/pdf/test-support/erhan-excel";
import { ERHAN_QUOTE_CLOSING, ERHAN_REVERSE_CHARGE } from "./erhan-excel-labels";
import { erhanIsReverseCharge, erhanNotesLines, erhanShowsTaxRows, erhanSummaryShift } from "./erhan-excel-layout";
import { ERHAN_GEOMETRY, ERHAN_ROW } from "./erhan-excel.styles";

const data = (name: string) => buildDocumentRenderData(FIXTURES[name], null);
const find = (page: PdfText[], str: string) => page.find((item) => item.str === str)!;

describe("erhan-excel – §13b bei regulär besteuerten Belegen mit nur 0-%-Positionen", () => {
  it("Wortlaut nach ERHANs Rechnungsvorlage, korrigiert", () => {
    expect(ERHAN_REVERSE_CHARGE).toEqual([
      "Kein Ausweis der USt nach § 13b UStG.",
      "Steuerschuldnerschaft des Leistungsempfängers",
    ]);
  });

  it("erkennt §13b nur ohne §19, mit Positionen und wenn alle 0 % tragen", () => {
    const reverse = data("reverse-charge");
    expect(erhanIsReverseCharge(reverse)).toBe(true);
    expect(erhanIsReverseCharge(data("quote-reverse-charge"))).toBe(true);
    expect(erhanIsReverseCharge(data("single-vat"))).toBe(false);
    expect(erhanIsReverseCharge(data("k19"))).toBe(false);
    expect(erhanIsReverseCharge(data("quote-k19"))).toBe(false);
    const mixed = { ...reverse, items: [...reverse.items, { ...reverse.items[0], taxRate: 19 as const }] };
    expect(erhanIsReverseCharge(mixed)).toBe(false);
    expect(erhanIsReverseCharge({ ...reverse, items: [] })).toBe(false);
  });

  it("Hinweiszeilen und Summen: wie bei §19 nur der Gesamtbetrag", () => {
    const invoice = data("reverse-charge");
    const quote = data("quote-reverse-charge");
    expect(erhanShowsTaxRows(invoice)).toBe(false);
    expect(erhanShowsTaxRows(data("single-vat"))).toBe(true);
    expect(erhanNotesLines(invoice)).toEqual([...ERHAN_REVERSE_CHARGE]);
    expect(erhanNotesLines(quote)).toEqual([...ERHAN_REVERSE_CHARGE, ...ERHAN_QUOTE_CLOSING]);
    expect(erhanSummaryShift(invoice)).toBe(0);
    expect(erhanSummaryShift(quote)).toBe(2 * ERHAN_ROW);
  });

  it("Rechnung: §13b-Hinweis unter dem Gesamtbetrag, ohne Netto-, Mwst- und §19-Zeile", async () => {
    const page = (await renderPages("reverse-charge")).pages[0];
    const all = text(page);
    expect(all).toContain("Gesamtbetrag");
    expect(all).toContain("440,00 €");
    expect(all).not.toContain("Nettobetrag");
    expect(all).not.toContain("Mwst");
    expect(all).not.toContain("§ 19");
    expect(all).not.toContain("Mit freundlichen Grüßen");
    const total = find(page, "Gesamtbetrag");
    const [hinweis, schuldner] = ERHAN_REVERSE_CHARGE.map((str) => find(page, str));
    expect(hinweis.baseline).toBeGreaterThan(total.baseline);
    expect(hinweis.x).toBeCloseTo(ERHAN_GEOMETRY.left, 0);
    expect(schuldner.baseline - hinweis.baseline).toBeCloseTo(ERHAN_ROW, 0);
    expect(all).not.toContain("Zahlbar");
  }, 60_000);

  it("Angebot: §13b-Hinweis über dem Schlusstext, alles oberhalb der Fußzeile", async () => {
    const page = (await renderPages("quote-reverse-charge")).pages[0];
    const schuldner = find(page, ERHAN_REVERSE_CHARGE[1]);
    const material = find(page, ERHAN_QUOTE_CLOSING[0]);
    expect(material.baseline - schuldner.baseline).toBeCloseTo(ERHAN_ROW, 0);
    expect(find(page, "Mit freundlichen Grüßen").baseline).toBeLessThan(ERHAN_GEOMETRY.gridBottom + 2);
    expect(find(page, "Gesamtbetrag").baseline).toBeLessThan(find(page, ERHAN_REVERSE_CHARGE[0]).baseline);
  }, 60_000);
});
