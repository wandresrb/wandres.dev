import { expect, test } from "bun:test";
import { distribuirFichas } from "./cpp-fichas";
import {
  CAMBIOS,
  CAPITULOS_GRAFO,
  CICLO,
  CUATRO,
  FUENTES,
  SIN_CICLO,
  escanear,
  importadores,
  ordenar,
  probarCambio,
  probarGrafo,
  recompila,
  type CapituloGrafo,
} from "./cpp-grafo-modulos";
import {
  CAPITULOS_MODULOS,
  DECLARACIONES,
  FORMAS_INICIO,
  aceptaBmi,
  juzgarInicio,
  probarFrontera,
  puedeImportar,
  ve,
  type CapituloModulos,
} from "./cpp-modulos";
import type { Capitulo } from "./cpp-mesa";

function revisar(nombre: string, { pasos, codigo }: Capitulo) {
  expect(
    pasos.some((p) => p.predice),
    nombre,
  ).toBe(true);
  for (const p of pasos) {
    if (p.predice)
      expect(
        p.predice.opciones.map((o) => o.id),
        `${nombre}: ${p.predice.pregunta}`,
      ).toContain(p.predice.respuesta);
    for (const l of p.lineas)
      expect((p.codigo ?? codigo)[l], `${nombre}: ${p.texto}`).toBeDefined();
    for (const a of [false, true])
      expect(distribuirFichas(p.foto, a).alto).toBeGreaterThan(0);
  }
}

test("every chapter asks and points at code that exists", () => {
  for (const c of Object.keys(CAPITULOS_MODULOS) as CapituloModulos[])
    revisar(c, CAPITULOS_MODULOS[c]());
  for (const c of Object.keys(CAPITULOS_GRAFO) as CapituloGrafo[])
    revisar(c, CAPITULOS_GRAFO[c]());
});

test("only what is exported crosses, and never a macro", () => {
  expect(DECLARACIONES.filter(ve).map((d) => d.nombre)).toEqual([
    "hipotenusa",
    "Punto",
  ]);
});

test("a global fragment is the only place for an include", () => {
  expect(juzgarInicio(FORMAS_INICIO.A)).toBe("invalida");
  expect(juzgarInicio(FORMAS_INICIO.B)).toBe("unida");
  expect(juzgarInicio(FORMAS_INICIO.C)).toBe("fragmento");
});

test("partitions stay inside, and a BMI needs the same flags", () => {
  expect(puedeImportar("app", "red:protocolo")).toBe(false);
  expect(puedeImportar("red", "red:protocolo")).toBe(true);
  expect(puedeImportar("app", "red")).toBe(true);
  expect(aceptaBmi("c++20", "c++23")).toBe(false);
});

test("the order respects every arrow", () => {
  expect(ordenar(CUATRO).rondas.flat()).toEqual([
    "texto",
    "protocolo",
    "red",
    "app",
  ]);
  const diamante = { a: ["b", "c"], b: ["d"], c: ["d"], d: [] };
  expect(ordenar(diamante).rondas).toEqual([["d"], ["b", "c"], ["a"]]);
  expect(ordenar(CICLO)).toEqual({ rondas: [], atascados: ["a", "b"] });
  expect(ordenar(SIN_CICLO).atascados).toEqual([]);
});

test("a change travels up only when it changes the BMI", () => {
  expect(recompila(CUATRO, "red", "cuerpo")).toEqual(["red"]);
  expect(recompila(CUATRO, "protocolo", "interfaz")).toEqual([
    "protocolo",
    "red",
    "app",
  ]);
  expect(recompila(CUATRO, "texto", "plantilla").length).toBe(4);
  expect(importadores(CUATRO, "app")).toEqual(["app"]);
  expect(CAMBIOS.length).toBe(3);
});

test("a scan needs the preprocessor", () => {
  const red = FUENTES[0]!;
  expect(escanear(red, [])).toEqual({ provee: "red", necesita: ["protocolo"] });
  expect(escanear(red, ["CON_TLS"]).necesita).toEqual(["tls", "protocolo"]);
});

test("the free chapters reach their challenges", () => {
  const p = { hipotenusa: true, cuadrado: false } as const;
  expect([...probarFrontera({ ...p, usa: "cuadrado" }).logros]).toEqual([]);
  expect(
    probarFrontera({ ...p, usa: "cuadrado" }).pasos.at(-1)!.foto.fallo?.norma,
  ).toBe("[module.interface]");
  expect(
    probarFrontera({ ...p, cuadrado: true, usa: "cuadrado" }).logros.has(
      "abre",
    ),
  ).toBe(true);
  expect(
    probarFrontera({ ...p, hipotenusa: false, usa: "hipotenusa" }).logros.has(
      "cierra",
    ),
  ).toBe(true);
  expect(probarFrontera({ ...p, usa: "SOLO_AQUI" }).logros.has("macro")).toBe(
    true,
  );
  expect(probarGrafo(CICLO).logros.has("ciclo")).toBe(true);
  expect(probarGrafo({ a: [], b: ["a"] }).logros.has("plano")).toBe(true);
  expect(probarCambio(CUATRO, "texto", "interfaz").logros.has("todos")).toBe(
    true,
  );
  expect(probarCambio(CUATRO, "app", "interfaz").logros.has("nadie")).toBe(
    true,
  );
  expect(probarCambio(CICLO, "a", "interfaz").logros.size).toBe(0);
});
