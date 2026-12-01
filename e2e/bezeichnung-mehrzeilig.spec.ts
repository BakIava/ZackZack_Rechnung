import { expect, test } from "@playwright/test";

const LANG = "Malerarbeiten im Treppenhaus: Wände und Decken spachteln, grundieren und zweimal deckend streichen, inklusive Abdeckarbeiten und Endreinigung";

test("Bezeichnung wächst mit dem Text und erlaubt Zeilenumbrüche", async ({ page }) => {
  await page.goto("/de/nachweis-test");
  await page.getByRole("tab", { name: "Freie Position" }).click();
  const feld = page.locator("#ff-label");
  await expect(page.getByLabel("Bezeichnung")).toBeVisible();

  await feld.fill("Abdeckarbeiten");
  const kurz = await feld.evaluate((element) => element.getBoundingClientRect().height);
  await feld.fill(LANG);
  const lang = await feld.evaluate((element) => element.getBoundingClientRect().height);
  expect(lang).toBeGreaterThan(kurz * 1.5);
  // Der ganze Text ist sichtbar, kein Scrollen im Feld.
  expect(await feld.evaluate((element) => element.scrollHeight - element.clientHeight)).toBeLessThanOrEqual(1);

  await feld.fill("Erste Zeile");
  await feld.press("End");
  await feld.press("Enter");
  await feld.pressSequentially("Zweite Zeile");
  await expect(feld).toHaveValue("Erste Zeile\nZweite Zeile");
});

test("Lange Bezeichnung auf Arabisch bei 360 px ohne Überlauf", async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 740 });
  await page.goto("/ar/nachweis-test");
  await page.getByRole("tab", { name: "بند حر" }).click();
  const feld = page.locator("#ff-label");
  await feld.fill(LANG);
  expect(await feld.evaluate((element) => element.scrollWidth - element.clientWidth)).toBeLessThanOrEqual(1);
  expect(await page.locator(".dmodal-body").evaluate((element) => element.scrollWidth - element.clientWidth))
    .toBeLessThanOrEqual(1);
  expect(await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth))
    .toBeLessThanOrEqual(1);
});
