import { expect, test } from "@playwright/test";

test("the first attempt sets the score, with no repeat awards or stale share card", async ({ page }) => {
  await page.addInitScript(() => {
    const now = new Date().toISOString();
    localStorage.setItem("coachfi-consent-v1", JSON.stringify({
      version: "2026-05-10", acceptedAt: now, termsAccepted: true, privacyAccepted: true,
      optional: { aiCoach: false, voice: false, leaderboard: false, blockchain: false },
    }));
    localStorage.setItem("coachfi-mode-v1", JSON.stringify({ mode: "adult", selectedAt: now, adultConfirmedAt: now }));
    localStorage.setItem("coachfi-user", JSON.stringify({ name: "QA", goal: "testing", setupDone: true }));
    localStorage.setItem("coachfi-locale-v1", "en");
    sessionStorage.setItem("coachfi-notif-dismissed", "1");
  });
  await page.goto("/quiz?topic=mindset");
  const main = page.getByRole("main");
  const click = (name: string) => main.getByRole("button", { name, exact: true }).click();
  async function answer(question: string, value: string) {
    await main.locator(`input[name="${question}"][value="${value}"]`).check();
    await click("Submit answer");
  }
  const balance = () => page.evaluate(() => Number(localStorage.getItem("coachfi-tokens")));
  await answer("net-worth", "A");
  await click("Try again");
  await answer("net-worth", "B");
  expect(await balance()).toBe(0);
  await click("Next question");
  await answer("lifestyle-inflation", "C");
  const earned = await balance();
  expect(earned).toBeGreaterThan(0);
  await click("Next question");
  await answer("pay-yourself-first", "A");
  const score = main.getByText(/You scored 33 \/ 100/);
  await expect(score).toBeVisible();
  await click("Restart");
  await expect(score).toHaveCount(0);
  await page.reload();
  await answer("net-worth", "A");
  await click("Next question");
  await answer("lifestyle-inflation", "C");
  expect(await balance()).toBe(earned);
});
