// e2e/home.spec.ts
import { test, expect } from '@playwright/test';

test('la home muestra el titulo principal', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByRole('heading', { level: 1 }))
    .toHaveText('Astro 7');
  await page.getByRole('link', { name: 'Blog' }).click();
  await expect(page).toHaveURL(/\/blog/);
});
