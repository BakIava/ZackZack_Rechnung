import { describe, expect, it } from "vitest";
import {
  CUSTOMER_EXTRACTION_FIELDS,
  CUSTOMER_EXTRACTION_SCHEMA,
  CUSTOMER_EXTRACTION_SYSTEM_PROMPT,
} from "./customer-extraction-contract";

describe("customer extraction contract", () => {
  it("enthält exakt die Customer-Felder und verbietet weitere Felder", () => {
    expect(Object.keys(CUSTOMER_EXTRACTION_SCHEMA.properties)).toEqual(
      CUSTOMER_EXTRACTION_FIELDS,
    );
    expect(CUSTOMER_EXTRACTION_SCHEMA.required).toEqual(
      CUSTOMER_EXTRACTION_FIELDS,
    );
    expect(CUSTOMER_EXTRACTION_SCHEMA.additionalProperties).toBe(false);
  });

  it("ordnet Vor-/Nachname bei Firmenkunden dem Ansprechpartner zu", () => {
    expect(CUSTOMER_EXTRACTION_SYSTEM_PROMPT).toContain(
      "bei Firmenkunden den Ansprechpartner",
    );
    expect(CUSTOMER_EXTRACTION_SYSTEM_PROMPT).toContain(
      "ein fehlender\n  Vorname darf niemals ergänzt werden",
    );
  });

  it("behält akademische Titel vorne im Vornamen", () => {
    expect(CUSTOMER_EXTRACTION_SYSTEM_PROMPT).toContain(
      "Akademische Titel und Grade (Dr., Dr. med., Prof., Prof. Dr., Dipl.-Ing.) bleiben\n  erhalten",
    );
    expect(CUSTOMER_EXTRACTION_SYSTEM_PROMPT).not.toContain("Anreden und Titel");
  });

  it("behält die Anrede nur, wenn kein Vorname genannt ist", () => {
    expect(CUSTOMER_EXTRACTION_SYSTEM_PROMPT).toContain(
      '"Frau Müller" ergibt firstname "Frau" und lastname "Müller"',
    );
    expect(CUSTOMER_EXTRACTION_SYSTEM_PROMPT).toContain(
      '"Herr Mehmet Kaya" ergibt firstname "Mehmet"',
    );
  });

  it("behält einen Anlass wie „Nachlass“ vor dem Personennamen", () => {
    expect(CUSTOMER_EXTRACTION_SYSTEM_PROMPT).toContain(
      'firstname "Nachlass Gerda" und lastname "Roth"',
    );
  });

  it("erfasst mehrere Personen als einen gemeinsamen Privatkunden", () => {
    expect(CUSTOMER_EXTRACTION_SYSTEM_PROMPT).toContain(
      '"Lena und Helmut Schmidt" ergibt firstname "Lena und Helmut", lastname "Schmidt"',
    );
    expect(CUSTOMER_EXTRACTION_SYSTEM_PROMPT).toContain(
      '"Familie Schneider" ergibt firstname "Familie"',
    );
  });

  it("führt Gemeinschaften wie GbR oder Kanzlei als Firmenkunden mit vollem Namen", () => {
    expect(CUSTOMER_EXTRACTION_SYSTEM_PROMPT).toContain(
      "Gemeinschaften mit eigener Bezeichnung (GbR, Erbengemeinschaft, WEG, Kanzlei,\n  Praxis) sind \"business\"",
    );
  });
});

