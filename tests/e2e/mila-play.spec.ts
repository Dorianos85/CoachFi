import { expect, test } from "@playwright/test";

test("a new Polish player can lose, recover and practice without AI", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.addInitScript(() => localStorage.setItem("coachfi-locale-v1", "pl"));
  const button = (name: RegExp) => page.getByRole("button", { name }).click({ timeout: 10000 });
  await page.goto("/stories");
  await button(/Akceptuj wymagane/i);
  await page.getByText(/Mam 18 lat/).click();
  await button(/Wejdź w tryb dorosły/);
  await button(/Pomiń/);
  await expect(page.getByRole("heading", { name: "Koncert pod gwiazdami" })).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);
  async function concert(ticket: RegExp) {
    await button(ticket);
    await button(/Co dalej/);
    await button(/Biorę opaskę/);
    await button(/Co dalej/);
    await button(/Kupuję kaczą/);
  }
  await concert(/Pod samą sceną/);
  await expect(page.getByText("Brakuje 40 zł")).toBeVisible();
  await button(/Zagraj ponownie/);
  await concert(/Na trawie/);
  await expect(page.getByText("Mamy to!")).toBeVisible();
  await expect(page.getByText("11 / 9")).toBeVisible();
  await page.getByRole("link", { name: /Przećwicz z Milą/ }).click();
  const draft = page.getByRole("textbox").first();
  await expect(draft).toHaveValue(/koncert/);
  await draft.press("Enter");
  await button(/^30 zł$/);
  await expect(page.getByText(/W punkt!/)).toBeVisible();
});
