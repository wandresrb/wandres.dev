test('el clientRouter navega sin recarga dura', async ({ page }) => {
  await page.goto('/');
  await page.evaluate(() => ((window as any).__vivo = true));
  await page.getByRole('link', { name: 'Blog' }).click();
  await expect(page).toHaveURL(/\/blog/);
  const sobrevivio = await page.evaluate(() => (window as any).__vivo === true);
  expect(sobrevivio).toBe(true);
});
