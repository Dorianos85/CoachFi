import { expect, test } from "@playwright/test";

test("story offers narration with separate voice consent and plays the current Polish line", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.addInitScript(() => {
    const now = new Date().toISOString();
    localStorage.setItem("coachfi-locale-v1", "pl");
    localStorage.setItem("coachfi-mode-v1", JSON.stringify({ mode: "adult", selectedAt: now, adultConfirmedAt: now }));
    localStorage.setItem("coachfi-user", JSON.stringify({ name: "QA", goal: "", setupDone: true }));
    localStorage.setItem("coachfi-consent-v1", JSON.stringify({
      version: "2026-05-10", acceptedAt: now, termsAccepted: true, privacyAccepted: true,
      optional: { aiCoach: false, voice: false, leaderboard: false, blockchain: false },
    }));
    class TestAudio {
      volume = 1;
      onended: (() => void) | null = null;
      onerror: (() => void) | null = null;
      play() { return Promise.resolve(); }
      pause() {}
    }
    Object.defineProperty(window, "Audio", { configurable: true, value: TestAudio });
  });
  const read: Array<{ text: string; locale: string }> = [];
  await page.route("**/api/tts", route => {
    read.push(route.request().postDataJSON());
    return route.fulfill({ contentType: "audio/mpeg", body: Buffer.from([73, 68, 51, 4, 0, 0]) });
  });

  await page.goto("/stories");
  await page.getByRole("button", { name: "Włącz głos Mili" }).click();
  const dialog = page.getByRole("dialog");
  await dialog.getByRole("switch", { name: "Głos ElevenLabs" }).click();
  await dialog.getByRole("button", { name: "Zapisz ustawienia" }).click();
  const listen = page.getByRole("button", { name: /Posłuchaj Mili/ });
  await expect(listen).toBeVisible();
  expect(read).toEqual([]);
  await listen.click();
  await expect(listen).toHaveAttribute("aria-pressed", "true");
  expect(read[0]).toMatchObject({ locale: "pl", text: expect.stringContaining("Pod sceną") });
  await page.getByRole("button", { name: /Na trawie/ }).click();
  await expect(listen).toHaveAttribute("aria-pressed", "false");
  await listen.click();
  await expect(listen).toHaveAttribute("aria-pressed", "true");
  expect(read).toHaveLength(2);
  expect(read[1].text).not.toBe(read[0].text);
});
