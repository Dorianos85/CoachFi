import { expect, test } from "@playwright/test";

test("a voice session outage offers dictation and spoken replies in Mila’s chat", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.addInitScript(() => {
    const now = new Date().toISOString();
    localStorage.setItem("coachfi-locale-v1", "pl");
    localStorage.setItem("coachfi-mode-v1", JSON.stringify({ mode: "adult", selectedAt: now, adultConfirmedAt: now }));
    localStorage.setItem("coachfi-user", JSON.stringify({ name: "QA", goal: "", setupDone: true }));
    localStorage.setItem("coachfi-consent-v1", JSON.stringify({
      version: "2026-05-10", acceptedAt: now, termsAccepted: true, privacyAccepted: true,
      optional: { aiCoach: true, voice: true, leaderboard: false, blockchain: false },
    }));
    class TestRecognition {
      onstart?: () => void;
      onresult?: (event: unknown) => void;
      onend?: () => void;
      start() {
        this.onstart?.();
        this.onresult?.({ results: [[{ transcript: "Jak odłożyć pieniądze na latawiec?" }]] });
        this.onend?.();
      }
      stop() { this.onend?.(); }
      abort() { this.onend?.(); }
    }
    class TestAudio {
      play() { return Promise.resolve(); }
      pause() {}
    }
    Object.defineProperty(window, "SpeechRecognition", { configurable: true, value: TestRecognition });
    Object.defineProperty(window, "Audio", { configurable: true, value: TestAudio });
  });
  const reply = "Ustal cenę latawca i odkładaj małą kwotę co tydzień.";
  const voice: { text: string; locale: string }[] = [];
  await page.route("**/api/mila-token", route => route.fulfill({ status: 503, json: { error: "Mila voice unavailable" } }));
  await page.route("**/api/chat", route => {
    expect(route.request().postDataJSON().message).toContain("latawiec");
    return route.fulfill({ contentType: "text/plain", body: reply });
  });
  await page.route("**/api/tts", route => {
    voice.push(route.request().postDataJSON());
    return route.fulfill({ contentType: "audio/mpeg", body: Buffer.from([73, 68, 51, 4, 0, 0]) });
  });

  await page.goto("/stories");
  await page.getByTestId("mila-launcher").click();
  await page.getByRole("link", { name: "Rozmawiaj w czacie Mili" }).click();
  await expect(page.getByText(/Przeglądarka przepisze je na tekst/)).toBeVisible();
  expect(voice).toEqual([]);
  await page.getByRole("button", { name: "Mów do Mili" }).click();
  await expect(page.getByText(reply, { exact: true })).toBeVisible();
  await expect.poll(() => voice).toEqual([{ text: reply, locale: "pl" }]);
});
