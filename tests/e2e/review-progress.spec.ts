import { expect, test } from "@playwright/test";
import { allQuestionIds } from "../../lib/allQuestions";

test("the last due card shows the saved date and Review again reaches All caught up", async ({ page }) => {
  await page.addInitScript(ids => {
    const now = new Date().toISOString();
    localStorage.setItem("coachfi-consent-v1", JSON.stringify({
      version: "2026-05-10", acceptedAt: now, termsAccepted: true, privacyAccepted: true,
      optional: { aiCoach: false, voice: false, leaderboard: false, blockchain: false },
    }));
    localStorage.setItem("coachfi-mode-v1", JSON.stringify({ mode: "adult", selectedAt: now, adultConfirmedAt: now }));
    localStorage.setItem("coachfi-user", JSON.stringify({ name: "QA", goal: "testing", setupDone: true }));
    sessionStorage.setItem("coachfi-notif-dismissed", "1");
    localStorage.setItem("coachfi-srs", JSON.stringify(ids.map(id => ({
      id, interval: 1, repetitions: 1, easeFactor: 2.6,
      nextReview: id === "net-worth" ? now.slice(0, 10) : "2099-01-01",
    }))));
  }, allQuestionIds);
  await page.goto("/review");
  const main = page.getByRole("main");
  await main.getByRole("button", { name: /Total assets minus total liabilities/ }).click();
  await main.getByRole("button", { name: "Check answer" }).click();
  await expect(main.getByText("Next review: in 6 days")).toBeVisible();
  await main.getByRole("button", { name: "Finish session" }).click();
  await main.getByRole("button", { name: "Review again" }).click();
  await expect(main.getByText("All caught up!")).toBeVisible();
});
