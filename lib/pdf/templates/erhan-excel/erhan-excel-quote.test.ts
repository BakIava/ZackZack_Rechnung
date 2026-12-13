import { describe, expect, it } from "vitest";
import { buildDocumentRenderData } from "@/lib/pdf/render-data";
import { FIXTURES, renderPages, text, type PdfText } from "@/lib/pdf/test-support/erhan-excel";
import { ERHAN_QUOTE_CLOSING } from "./erhan-excel-labels";
import { erhanNotesLines, erhanSummaryShift } from "./erhan-excel-layout";
import { ERHAN_GEOMETRY, ERHAN_ROW } from "./erhan-excel.styles";

const CLOSING_TEXT = ERHAN_QUOTE_CLOSING.filter(Boolean);
const K19_HINWEIS = "Gemäß § 19 UStG wird keine Umsatzsteuer berechnet.";

const find = (page: PdfText[], str: string) => page.find((item) => item.str === str)!;

describe("erhan-excel – Schlusstext nur bei Angeboten", () => {
  it("Wortlaut des ERHAN-Angebots, korrigiert, mit Leerzeile vor dem Gruß", () => {
    expect(ERHAN_QUOTE_CLOSING).toEqual([
      "Dieses Angebot ist inkl. Material (ohne Fliesen).",
      "Wir hoffen, dass Ihnen unser Angebot zusagt, und",
      "erwarten gerne Ihren Auftrag.",
      "",
      "Mit freundlichen Grüßen",
    ]);
  });

  it("Hinweiszeilen: Angebote enden mit dem Schlusstext, Rechnungen nie", () => {
    const quote = buildDocumentRenderData(FIXTURES.quote, null);
    const quoteK19 = buildDocumentRenderData(FIXTURES["quote-k19"], null);
    const invoice = buildDocumentRenderData(FIXTURES["single-vat"], null);
    expect(erhanNotesLines(quote)).toEqual([...ERHAN_QUOTE_CLOSING]);
    expect(erhanNotesLines(quoteK19)).toEqual([K19_HINWEIS, ...ERHAN_QUOTE_CLOSING]);
    expect(erhanNotesLines(invoice)).toEqual([invoice.payment.termsText]);
    expect(erhanSummaryShift(quote)).toBe(0);
    expect(erhanSummaryShift(quoteK19)).toBe(ERHAN_ROW);
    expect(erhanSummaryShift(invoice)).toBe(0);
  });

  it("Angebot: Schlusstext linksbündig unter den Summen, Gruß zwei Rasterzeilen tiefer", async () => {
    const page = (await renderPages("quote")).pages[0];
    const total = find(page, "Gesamtbetrag");
    const lines = CLOSING_TEXT.map((str) => find(page, str));
    lines.forEach((line) => {
      expect(line).toBeDefined();
      expect(line.baseline).toBeGreaterThan(total.baseline);
      expect(line.x).toBeCloseTo(ERHAN_GEOMETRY.left, 0);
    });
    const [material, hoffen, auftrag, gruss] = lines;
    expect(hoffen.baseline - material.baseline).toBeCloseTo(ERHAN_ROW, 0);
    expect(auftrag.baseline - hoffen.baseline).toBeCloseTo(ERHAN_ROW, 0);
    expect(gruss.baseline - auftrag.baseline).toBeCloseTo(2 * ERHAN_ROW, 0);
  }, 60_000);

  it.each(["single-vat", "k19"])("%s: Rechnungen tragen keinen Angebots-Schlusstext", async (name) => {
    const all = (await renderPages(name)).pages.map(text).join(" ");
    expect(all).not.toContain("Wir hoffen");
    expect(all).not.toContain("Mit freundlichen Grüßen");
    expect(all).not.toContain("ohne Fliesen");
  }, 60_000);

  it("§19-Angebot: Hinweis über dem Schlusstext, Summen eine Rasterzeile höher", async () => {
    const quote = (await renderPages("quote")).pages[0];
    const page = (await renderPages("quote-k19")).pages[0];
    const hinweis = find(page, K19_HINWEIS);
    const material = find(page, CLOSING_TEXT[0]);
    expect(material.baseline - hinweis.baseline).toBeCloseTo(ERHAN_ROW, 0);
    expect(find(page, "Gesamtbetrag").baseline)
      .toBeCloseTo(find(quote, "Gesamtbetrag").baseline - ERHAN_ROW, 0);
    expect(find(page, "Mit freundlichen Grüßen").baseline).toBeLessThan(ERHAN_GEOMETRY.gridBottom + 2);
  }, 60_000);
});
