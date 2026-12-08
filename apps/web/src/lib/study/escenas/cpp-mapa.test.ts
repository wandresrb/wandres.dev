import { expect, test } from "bun:test";
import { ANGOSTO, distribuir, type Rect } from "./cpp-mapa";
import { PROGRAMAS, pasosDe, type Capitulo } from "./cpp-objetos-y-vida";

const cruzan = (a: Rect, b: Rect) =>
  a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h;

test("no box leaves the stage or sits on another, at any width", () => {
  for (const c of Object.keys(PROGRAMAS) as Exclude<Capitulo, "libre">[])
    for (const { foto } of pasosDe(c))
      for (const angosto of [false, true]) {
        const mapa = distribuir(foto, angosto);
        const cajas = [...mapa.cajas.values()];
        for (const r of cajas) {
          expect(r.x).toBeGreaterThanOrEqual(0);
          expect(r.x + r.w).toBeLessThanOrEqual(mapa.ancho);
        }
        cajas.forEach((a, i) =>
          cajas.slice(i + 1).forEach((b) => expect(cruzan(a, b)).toBe(false)),
        );
      }
});

test("on a phone it reorganises: same size of box, one zone under another", () => {
  const foto = pasosDe("duraciones").at(-2)!.foto;
  const ancho = distribuir(foto, false);
  const angosto = distribuir(foto, true);
  expect(angosto.ancho).toBe(ANGOSTO);
  expect(new Set(angosto.zonas.map((z) => z.rect.x)).size).toBe(1);
  expect([...angosto.cajas.values()][0]!.h).toBe(
    [...ancho.cajas.values()][0]!.h,
  );
});
