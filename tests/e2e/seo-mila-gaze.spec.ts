import { expect, test } from "@playwright/test";

const pl = "/pl/jak-nauczyc-dziecko-oszczedzania";
const en = "/en/teaching-kids-to-save";

test("public pages and both languages of the guide are readable without JavaScript", async ({ browser, baseURL }) => {
  const page = await browser.newPage({ javaScriptEnabled: false, viewport: { width: 390, height: 844 } });
  try {
    for (const path of ["/", "/learn", "/kids", "/play", "/stories", pl, en]) {
      const response = await page.goto(baseURL + path);
      expect(response?.ok()).toBe(true);
      await expect(page.locator("main h1")).toBeVisible();
      await expect(page.locator('link[rel="canonical"]')).toHaveAttribute("href", "https://coachfiai.com" + (path === "/" ? "" : path));
      await expect(page.locator('meta[property="og:image"]')).toHaveAttribute("content", "https://coachfiai.com/coach-fi-preview.jpg");
    }
    await expect(page.locator('link[hreflang="pl"]')).toHaveAttribute("href", "https://coachfiai.com" + pl);
    await expect(page.getByRole("link", { name: "Polski" })).toHaveAttribute("href", pl);
    await page.getByRole("link", { name: "Polski" }).click();
    await expect(page.getByRole("heading", { name: "Jak nauczyć dziecko oszczędzania?" })).toBeVisible();
    await expect(page.locator('link[hreflang="en"]')).toHaveAttribute("href", "https://coachfiai.com" + en);
    const article = JSON.parse((await page.locator('script[type="application/ld+json"]').textContent())!);
    expect(article).toMatchObject({ "@type": "Article", inLanguage: "pl", mainEntityOfPage: "https://coachfiai.com" + pl });
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);
  } finally { await page.close(); }
});

test("discovery files link public pages and private screens send noindex", async ({ request }) => {
  const robots = await request.get("/robots.txt");
  expect(await robots.text()).toContain("Sitemap: https://coachfiai.com/sitemap.xml");
  const sitemap = await request.get("/sitemap.xml");
  const xml = await sitemap.text();
  expect(xml).toContain("<loc>https://coachfiai.com" + pl + "</loc>");
  expect(xml).toContain('hreflang="en" href="https://coachfiai.com' + en + '"');
  expect(xml).not.toContain("/health-check");
  for (const path of ["/health-check", "/coach", "/achievement", "/learn/money-mindset"]) {
    expect((await request.get(path)).headers()["x-robots-tag"]).toContain("noindex");
  }
  expect((await request.get("/coach-fi-preview.jpg")).headers()["content-type"]).toBe("image/jpeg");
});

test("Mila follows the mouse and recenters on pointer exit or reduced motion", async ({ page }) => {
  await page.setViewportSize({ width: 1366, height: 844 });
  await page.goto(pl);
  const eyes = page.locator("[data-mila-eyes]");
  const x = () => eyes.evaluate(node => new DOMMatrix(getComputedStyle(node).transform).m41);
  // Repeat the movement while the server-rendered figure hydrates.
  await expect.poll(async () => {
    await page.mouse.move(30, 240);
    await page.mouse.move(28, 240);
    return x();
  }).toBeLessThan(-2);
  await page.mouse.move(1340, 240);
  await expect.poll(x).toBeGreaterThan(2);
  await page.locator("html").dispatchEvent("pointerleave", { pointerType: "mouse" });
  await expect.poll(x).toBe(0);
  await page.mouse.move(28, 240);
  await expect.poll(x).toBeLessThan(-2);
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.mouse.move(1340, 240);
  await expect.poll(x).toBe(0);
});
