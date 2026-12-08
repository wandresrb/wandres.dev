import { expect, test } from "bun:test";
import {
  Cabecera,
  TOTAL,
  ciclos,
  duelo,
  filas,
  guion,
  objetosRehechos,
  totales,
  turnosCambiado,
  turnosTodo,
  turnosConfigurar,
  type Capitulo,
} from "./meson-cuenta";

const CAPITULOS: Capitulo[] = ["trescientos", "cabecera", "make", "momentos"];

test("rebuilding everything costs the sources plus the link, the rest only what changed", () => {
  expect(turnosTodo()).toBe(TOTAL + 1);
  expect(turnosCambiado(1)).toBe(2);
  expect(turnosCambiado(10)).toBe(11);
  expect(turnosCambiado(0)).toBe(0);
});

test("a header edit makes old exactly the objects that include it", () => {
  const c = new Cabecera();
  expect(c.viejos()).toEqual([]);
  c.editar();
  expect(c.viejos()).toEqual(["main.cpp", "red.cpp", "disco.cpp"]);
  c.recompilar("main.cpp");
  c.recompilar("red.cpp");
  expect(c.viejos()).toEqual(["disco.cpp"]);
  expect(c.enlaza()).toBe(true);
  expect(c.veredicto()).toBe("falla-al-ejecutar");
  c.recompilar("disco.cpp");
  expect(c.veredicto()).toBe("funciona");
});

test("Make misses an unlisted header and a change of flags, Ninja does not", () => {
  const { t, make, meson } = duelo();
  t.tocar("saludo.hpp");
  make.construir();
  meson.construir();
  expect(make.rehechos).toEqual(["saludo.cpp"]);
  expect(meson.rehechos).toEqual(["main.cpp", "saludo.cpp"]);
  expect(make.viejo("main.cpp")).toBe(true);
  expect(meson.viejo("main.cpp")).toBe(false);

  make.listar("main.cpp", "saludo.hpp");
  t.tocar("saludo.hpp");
  make.construir();
  expect(make.rehechos).toEqual(["main.cpp", "saludo.cpp"]);

  t.banderas = "-O2";
  expect(make.construir()).toEqual([]);
  expect(filas(make).every((f) => f.viejo)).toBe(true);
  expect(meson.construir().length).toBe(3);
  expect(filas(meson).every((f) => !f.viejo)).toBe(true);
});

test("configuring is asked once and the totals are the model's, not invented", () => {
  const hechos = ciclos();
  expect(hechos.length).toBe(6);
  expect(hechos.every((c) => !c.reconfiguro)).toBe(true);
  expect(hechos.map((c) => c.comandos)).toEqual([3, 2, 3, 2, 2, 3]);
  const t = totales(hechos);
  expect(t.compilar).toBe(15);
  expect(t.unaVez).toBe(turnosConfigurar + 15);
  expect(t.siempre).toBe(turnosConfigurar * 6 + 15);
});

test("every prediction has its answer among the options and comes from the model", () => {
  for (const cap of CAPITULOS) {
    const pasos = guion(cap);
    expect(pasos.length).toBeGreaterThan(3);
    expect(pasos.some((p) => p.predice)).toBe(true);
    for (const p of pasos) {
      if (!p.predice) continue;
      expect(p.predice.opciones.map((o) => o.id)).toContain(
        p.predice.respuesta,
      );
    }
  }
  const respuestas = (cap: Capitulo) =>
    guion(cap)
      .filter((p) => p.predice)
      .map((p) => p.predice!.respuesta);
  expect(respuestas("trescientos")).toEqual(["2"]);
  expect(respuestas("cabecera")).toEqual(["3", "falla"]);
  expect(respuestas("make")).toEqual(["saludo", "ninguno"]);
  expect(respuestas("momentos")).toEqual(["ninguna"]);
  expect(objetosRehechos(["main.cpp", "saludo.cpp"])).toBe("ambos");
});
