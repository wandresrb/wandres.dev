import { expect, test } from "bun:test";
import {
  NOMBRES_OPERACION,
  SESIONES,
  borrarPares,
  contarMovidas,
  correrCorchetes,
  elegir,
  invalida,
  partir,
  pasosEleccion,
  pasosInvalidar,
  type CapituloElegir,
  type CapituloInvalidar,
  type NombreContenedor,
  type Operacion,
} from "./cpp-invalidacion";
import { distribuirFichas } from "./cpp-fichas";

test("references survive where the program saw them survive", () => {
  const CLANG: [NombreContenedor, Operacion][] = [
    ["deque", "insertar-con-sitio"],
    ["list", "insertar-con-sitio"],
    ["map", "insertar-con-sitio"],
    ["unordered_map", "insertar-sin-sitio"],
  ];
  for (const [c, o] of CLANG) expect(invalida(c, o).referencia, c).toBe(true);
});

test("iterators follow the standard's rules", () => {
  expect(invalida("vector", "insertar-sin-sitio").referencia).toBe(false);
  expect(invalida("deque", "insertar-con-sitio").iterador).toBe(false);
  expect(invalida("unordered_map", "insertar-sin-sitio").iterador).toBe(false);
  expect(invalida("list", "borrar-otro")).toMatchObject({
    iterador: true,
    referencia: true,
  });
});

test("erasing leaves and moves what the program counted", () => {
  expect(borrarPares([1, 2, 3]).length).toBe(2);
  expect(contarMovidas(10)).toEqual({ bucle: 25, unaPasada: 5 });
  expect(contarMovidas(100)).toEqual({ bucle: 2500, unaPasada: 50 });
  expect(contarMovidas(1000)).toEqual({ bucle: 250000, unaPasada: 500 });
});

test("map operations print what the program prints", () => {
  expect(correrCorchetes()).toEqual(["0", "1", "false", "1", "false a", "z"]);
});

test("choosing reaches the answers of the worked example and its variations", () => {
  expect(elegir(SESIONES).gana).toBe("unordered_map");
  expect(elegir({ ...SESIONES, orden: true }).gana).toBe("map");
  expect(
    elegir({
      dominante: "clave",
      orden: false,
      cambiaPoco: true,
      direcciones: false,
    }).gana,
  ).toBe("flat_map");
  expect(
    elegir({
      dominante: "rango",
      orden: true,
      cambiaPoco: false,
      direcciones: false,
    }).gana,
  ).toBe("map");
  expect(
    elegir({
      dominante: "recorrer",
      orden: false,
      cambiaPoco: false,
      direcciones: false,
    }).gana,
  ).toBe("vector");
});

test("every combination has a verdict and a name", () => {
  for (const [c, ops] of Object.entries(NOMBRES_OPERACION))
    for (const o of Object.keys(ops))
      expect(
        invalida(c as NombreContenedor, o as Operacion).mueve,
      ).toBeTruthy();
  expect(
    partir("una frase más larga que treinta y ocho caracteres seguro").length,
  ).toBe(2);
});

test("every chapter asks and points at code that exists", () => {
  const capitulos = [
    ...(["reglas", "borrar", "erase-if"] as CapituloInvalidar[]).map(
      (c) => [c, pasosInvalidar(c)] as const,
    ),
    ...(["corchetes", "elegir"] as CapituloElegir[]).map(
      (c) => [c, pasosEleccion(c)] as const,
    ),
  ];
  for (const [c, { pasos, codigo }] of capitulos) {
    const preguntas = pasos.flatMap((p) => p.predice ?? []);
    expect(preguntas.length, c).toBeGreaterThan(0);
    for (const p of preguntas)
      expect(
        p.opciones.map((o) => o.id),
        c,
      ).toContain(p.respuesta);
    for (const p of pasos) {
      for (const l of p.lineas)
        expect((p.codigo ?? codigo)[l], `${c} ${l}`).toBeDefined();
      const mapa = distribuirFichas(p.foto, true);
      for (const r of mapa.fichas.values())
        expect(r.x + r.w).toBeLessThanOrEqual(mapa.ancho);
    }
  }
});
