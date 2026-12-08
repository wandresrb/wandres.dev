import { expect, test } from "@playwright/test";
import { construida, seleccion } from "./catalogo";
import { recorrer } from "./clase";

const TODOS = [
  { ancho: 375, alto: 812 },
  { ancho: 1440, alto: 900 },
];
const pedidos = process.env.E2E_ANCHOS?.split(",").map(Number);
const ANCHOS = pedidos ? TODOS.filter((a) => pedidos.includes(a.ancho)) : TODOS;

for (const clase of seleccion()) {
  for (const { ancho, alto } of ANCHOS) {
    test(`${clase.ruta}/${clase.slug} a ${ancho}px`, async ({ page }) => {
      expect(
        construida(clase),
        `${clase.href} no está en el build: corre \`bun run build\``,
      ).toBe(true);
      await page.setViewportSize({ width: ancho, height: alto });
      await page.emulateMedia({ reducedMotion: "reduce" });
      const { pasos, hallazgos } = await recorrer(page, clase.href);
      test.info().annotations.push({
        type: "pasos",
        description: String(pasos.length),
      });
      const unicos = [...new Set(hallazgos.map((h) => `[${h.paso}] ${h.que}`))];
      expect(unicos, unicos.join("\n")).toEqual([]);
    });
  }
}
