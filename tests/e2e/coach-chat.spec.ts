import { expect, test } from "@playwright/test";

test("mission drafts are opt-in and local puzzles never become AI history", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.addInitScript(() => {
    const now = new Date().toISOString();
    localStorage.setItem("coachfi-consent-v1", JSON.stringify({
      version: "2026-05-10", acceptedAt: now, termsAccepted: true, privacyAccepted: true,
      optional: { aiCoach: false, voice: false, leaderboard: false, blockchain: false },
    }));
    localStorage.setItem("coachfi-mode-v1", JSON.stringify({ mode: "adult", selectedAt: now, adultConfirmedAt: now }));
    localStorage.setItem("coachfi-user", JSON.stringify({ name: "QA", goal: "testing", setupDone: true }));
  });
  const requests: unknown[] = [];
  await page.route("**/api/chat", async (route) => {
    requests.push(route.request().postDataJSON());
    const predefined = requests.length === 1;
    await route.fulfill({
      contentType: "text/plain",
      headers: { "X-CoachFI-Provider": predefined ? "fallback" : "test" },
      body: predefined ? "Generic server fallback" : "Live answer for this test",
    });
  });
  await page.goto("/coach?mission=trip");
  const input = page.getByPlaceholder("Ask Mila anything about money...");
  await expect(input).toHaveValue(/budget for a trip/);
  await input.press("Enter");
  await page.getByRole("button", { name: "$40", exact: true }).click();
  await expect(page.getByText(/Nailed it!/)).toBeVisible();
  expect(requests).toEqual([]);
  await page.getByRole("button", { name: "Change consent" }).click();
  const settings = page.getByRole("dialog");
  await settings.getByRole("switch", { name: "AI Coach Mila" }).click();
  await settings.getByRole("button", { name: "Save settings" }).click();
  await input.fill("Test fallback");
  await input.press("Enter");
  await expect(page.getByText(/AI chat is currently unavailable/)).toBeVisible();
  await expect(page.getByText("Generic server fallback")).toHaveCount(0);
  await input.fill("Test live");
  await input.press("Enter");
  await expect(page.getByText("Live answer for this test")).toBeVisible();
  expect(requests).toEqual([
    { locale: "en", message: "Test fallback", history: [] },
    { locale: "en", message: "Test live", history: [] },
  ]);
});
