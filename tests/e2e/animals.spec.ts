import { test, expect } from "@playwright/test";

test("kids can choose all four characters and stash a nut without a conversation", async ({page}) => {
  await page.setViewportSize({width:390,height:844});
  const requests: string[] = [];
  page.on("request", r => { if (/api\/(chat|tts|mila-token)/.test(r.url())) requests.push(r.url()); });
  await page.goto("/play");
  const button = (name:string) => page.getByRole("button",{name,exact:true});
  await button("Accept required").click();
  await button("Enter Kids Mode").click();
  for (const animal of ["Bee","Beaver","Camel","Squirrel"]) {
    await button(animal).click();
    await expect(button(animal)).toHaveAttribute("aria-pressed","true");
  }
  await button("Play").click();
  await expect(page.getByText("1/3", {exact:true})).toBeVisible({timeout:8000});
  await button("Stash it").click();
  await expect(page.getByText("1/8", {exact:true})).toBeVisible();
  await button("Pause").click();
  await expect(button("Resume")).toBeVisible();
  await button("Resume").click();
  await page.keyboard.press("ArrowRight");
  await page.keyboard.press("Escape");
  await expect(button("Resume")).toBeVisible();
  expect(requests).toEqual([]);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);
});
