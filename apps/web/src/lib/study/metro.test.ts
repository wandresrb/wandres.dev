import { expect, test } from "bun:test";
import { areasDeLineas, estadoDeUnidades, metroDe } from "./metro";
import type { Subruta } from "./subrutas";

const unit = (number: number, ids: string[]) => ({
  number,
  title: `Unidad ${number}`,
  lessons: ids.map((id) => ({ id, title: id, href: `/${id}` })),
});
const units = [unit(0, ["a", "b"]), unit(1, ["c"]), unit(2, ["d", "e"])];
const view = {
  done: 3,
  total: 5,
  states: { a: "done", b: "done", c: "done", d: "current" } as const,
  current: { id: "d", title: "d", href: "/d" },
  reviewDue: 0,
  resume: {},
};

test("estadoDeUnidades marca hechas, la que está en curso y las pendientes", () => {
  expect(estadoDeUnidades(units, view)).toEqual(["hecha", "hecha", "en-curso"]);
  expect(estadoDeUnidades(units, undefined)).toEqual([
    "pendiente",
    "pendiente",
    "pendiente",
  ]);
});

const cruzan = (
  [a, b]: [number, number][],
  [c, d]: [number, number][],
): boolean => {
  const o = (p: number[], q: number[], r: number[]) =>
    Math.sign(
      (q[0]! - p[0]!) * (r[1]! - p[1]!) - (q[1]! - p[1]!) * (r[0]! - p[0]!),
    );
  return o(a!, b!, c!) * o(a!, b!, d!) < 0 && o(c!, d!, a!) * o(c!, d!, b!) < 0;
};

const subruta = (
  id: string,
  sale_de?: number,
  tipo: Subruta["tipo"] = "especialidad",
): Subruta => ({
  id,
  titulo: id,
  descripcion: id,
  tipo,
  estado: "planeada",
  ...(sale_de === undefined ? {} : { sale_de }),
});

test("metroDe pone el core en una línea y cada ruta sale de su estación", () => {
  const metro = metroDe(
    units,
    [
      subruta("r-a", 0),
      subruta("r-b", 1),
      subruta("r-c", undefined, "herramienta"),
    ],
    view,
  );
  expect(metro.core.estaciones).toHaveLength(3);
  expect(new Set(metro.core.estaciones.map((e) => e.y)).size).toBe(1);
  expect(metro.core.hasta).toBe(metro.core.estaciones[2]!.x);
  for (const r of metro.ramales) {
    const [inicio] = r.trazo;
    const estacion = metro.core.estaciones[r.origen]!;
    expect(inicio![1]).toBe(estacion.y);
    expect(Math.abs(inicio![0] - estacion.x)).toBeLessThan(40);
  }
  expect(metro.ramales.find((r) => r.id === "r-c")!.origen).toBe(2);
  expect(new Set(metro.ramales.map((r) => r.sentido))).toEqual(
    new Set(["izquierda", "vertical", "derecha"]),
  );
  expect(metro.core.transbordos.map((t) => t.indice)).toEqual([0, 1, 2]);
});

test("un ramal pone sus temas sobre su línea antes de la terminal", () => {
  const metro = metroDe(
    units,
    [{ ...subruta("r-x", 1), temas: ["uno", "dos"], proyecto: "algo" }],
    view,
  );
  const r = metro.ramales[0]!;
  expect(r.origen).toBe(1);
  expect(r.estaciones.map((e) => e.titulo)).toEqual(["uno", "dos"]);
  for (const e of r.estaciones) {
    if (r.sentido === "vertical") expect(e.x).toBe(r.fin.x);
    else expect(e.y).toBe(r.fin.y);
    expect(e.x !== r.fin.x || e.y !== r.fin.y).toBe(true);
  }
  expect(r.proyecto).toBe("algo");
});

test("ninguna línea cruza a otra y todas giran a 45°", () => {
  const muchas = Array.from({ length: 14 }, (_, i) => subruta(`r-${i}`, i % 3));
  const metro = metroDe(units, muchas, view);
  const tramos = metro.ramales.map((r) => {
    const p = r.trazo;
    return p
      .slice(1)
      .map((q, k) => [p[k]!, q] as [[number, number], [number, number]]);
  });
  for (const t of tramos)
    for (const [a, b] of t) {
      const dx = Math.abs(b[0] - a[0]);
      const dy = Math.abs(b[1] - a[1]);
      expect(dx === 0 || dy === 0 || dx === dy).toBe(true);
    }
  for (let i = 0; i < tramos.length; i++)
    for (let j = i + 1; j < tramos.length; j++)
      for (const a of tramos[i]!)
        for (const b of tramos[j]!) expect(cruzan(a, b)).toBe(false);
  expect(metro.ramales.some((r) => r.sentido === "vertical")).toBe(true);
  expect(new Set(metro.ramales.map((r) => r.numero)).size).toBe(14);
  const alturas = metro.ramales.map((r) =>
    r.sentido === "vertical"
      ? `${r.lado}${r.fin.x}`
      : `${r.lado}${r.sentido}${r.fin.y}`,
  );
  expect(new Set(alturas).size).toBe(metro.ramales.length);
});

test("cada línea toma el área de la ruta que retoma, evitando la del core", () => {
  const areas = new Map([
    ["c", "lang"],
    ["redes", "sys"],
    ["tauri", "plat"],
  ]);
  const lineas = areasDeLineas(
    [
      { ...subruta("r-a"), retoma: ["c", "redes"] },
      { ...subruta("r-b"), retoma: ["c"] },
      { ...subruta("r-c", undefined, "herramienta"), ruta: "tauri" },
      subruta("r-d"),
    ],
    "lang",
    areas,
    ["base", "lang", "sys", "plat"],
  );
  expect(lineas).toEqual({
    "r-a": "sys",
    "r-b": "lang",
    "r-c": "plat",
    "r-d": "base",
  });
});
