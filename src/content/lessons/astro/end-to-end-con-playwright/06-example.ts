test('el contador reacciona una vez hidratado', async ({ page }) => {
  await page.goto('/contador');
  const boton = page.getByRole('button', { name: /sumar/ });
  await expect(boton).toHaveText('sumar 0');
  await boton.click();
  await expect(boton).toHaveText('sumar 1');
});
