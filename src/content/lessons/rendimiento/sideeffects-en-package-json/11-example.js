// prueba-humo.spec.js — ejecutar contra el build de produccion servido
test('los elementos personalizados estan registrados', async ({ page }) => {
await page.goto('/');
const definidos = await page.evaluate(() =>
    ['mi-boton', 'mi-modal', 'mi-tabla'].map((n) => [n, !!customElements.get(n)])
);
for (const [nombre, ok] of definidos) expect(ok, nombre).toBe(true);
});
