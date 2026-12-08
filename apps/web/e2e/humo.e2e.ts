import { expect, test } from "@playwright/test";

test("la portada carga sin errores y con su CSP", async ({ page }) => {
  const fallos: string[] = [];
  page.on("console", (m) => m.type() === "error" && fallos.push(m.text()));
  page.on("pageerror", (e) => fallos.push(e.message));

  await page.goto("/");
  await expect(page.locator("h1").first()).toBeVisible();
  await expect(
    page.locator('meta[http-equiv="content-security-policy"]'),
  ).toHaveAttribute("content", /script-src/);
  expect(fallos).toEqual([]);
});
