import { expect, test } from "bun:test";
import {
  GrafoBuild,
  proyectoApp,
  type Archivo,
  type Regla,
} from "./meson-grafo";

const compilado = () => {
  const g = proyectoApp();
  g.construir();
  return g;
};
const rehechas = (g: GrafoBuild) => [...g.desactualizados().keys()].sort();

test("a clean graph has nothing to do, and the first build does everything", () => {
  const g = proyectoApp();
  expect(rehechas(g)).toEqual(["app", "main.o", "otro.o", "util.o"]);
  expect(g.construir().length).toBe(4);
  expect(rehechas(g)).toEqual([]);
  expect(g.construir()).toEqual([]);
});

test("editing a source redoes its object and the link, nothing else", () => {
  const g = compilado();
  g.tocar("util.cpp");
  const fuera = g.desactualizados();
  expect(fuera.get("util.o")).toBe("entrada más nueva");
  expect(fuera.get("app")).toBe("entrada se rehace");
  expect(fuera.has("main.o")).toBe(false);
  expect(g.construir().map((t) => t.salida)).toEqual(["util.o", "app"]);
});

test("headers enter the graph through the depfile, after the first build", () => {
  const g = proyectoApp();
  expect(g.descubiertas("main.o")).toEqual([]);
  g.tocar("util.hpp");
  expect(g.desactualizados().get("main.o")).toBe("no existe");
  g.construir();
  expect(g.descubiertas("main.o")).toEqual(["util.hpp"]);
  expect(g.descubiertas("otro.o")).toEqual([]);
  g.tocar("util.hpp");
  expect(rehechas(g)).toEqual(["app", "main.o", "util.o"]);
});

test("a changed command rebuilds with every date in order", () => {
  const g = compilado();
  g.cambiarComando("cxx", "c++ -std=c++23 -Wall -O2");
  const fuera = g.desactualizados();
  expect(fuera.get("main.o")).toBe("comando cambió");
  expect(fuera.get("otro.o")).toBe("comando cambió");
  expect(fuera.get("app")).toBe("entrada se rehace");
});

test("asking for one target builds only what it needs", () => {
  const g = new GrafoBuild(
    [
      { id: "a.cpp", clase: "fuente" },
      { id: "b.cpp", clase: "fuente" },
      { id: "a", clase: "programa" },
      { id: "b", clase: "programa" },
    ],
    [
      { salida: "a", regla: "x", comando: "c", entradas: ["a.cpp"] },
      { salida: "b", regla: "x", comando: "c", entradas: ["b.cpp"] },
    ],
  );
  expect(g.construir(Infinity, { objetivo: "a" }).map((t) => t.salida)).toEqual(
    ["a"],
  );
  expect(g.existe("b")).toBe(false);
});

test("the schedule respects the arrows and the number of cores", () => {
  const ancho = compilado();
  ancho.tocar("main.cpp");
  ancho.tocar("util.cpp");
  ancho.tocar("otro.cpp");
  const libre = ancho.construir(Infinity);
  expect(Math.max(...libre.map((t) => t.fin))).toBe(2);
  const uno = proyectoApp().construir(1);
  expect(Math.max(...uno.map((t) => t.fin))).toBe(4);
  expect(new Set(uno.map((t) => t.inicio)).size).toBe(4);
  const dos = proyectoApp().construir(2);
  expect(Math.max(...dos.map((t) => t.fin))).toBe(3);
  const enlace = dos.find((t) => t.salida === "app")!;
  for (const t of dos.filter((x) => x.salida !== "app"))
    expect(t.fin).toBeLessThanOrEqual(enlace.inicio);
});

const generado = (conFlecha: boolean, restat = false) => {
  const archivos: Archivo[] = [
    { id: "gen", clase: "herramienta" },
    { id: "tabla.hpp", clase: "generado" },
    { id: "main.cpp", clase: "fuente" },
    { id: "main.o", clase: "objeto" },
  ];
  const reglas: Regla[] = [
    {
      salida: "tabla.hpp",
      regla: "gen",
      comando: "gen",
      entradas: ["gen"],
      restat,
    },
    {
      salida: "main.o",
      regla: "cxx",
      comando: "c++",
      entradas: ["main.cpp"],
      lee: ["tabla.hpp"],
      ...(conFlecha ? { orden: ["tabla.hpp"] } : {}),
    },
  ];
  return new GrafoBuild(archivos, reglas);
};

test("without its arrow, a generated header loses the race", () => {
  const roto = generado(false).construir(2);
  expect(roto.find((t) => t.salida === "main.o")?.fallo).toBe("tabla.hpp");
  const bien = generado(true).construir(2);
  expect(bien.every((t) => t.fallo === undefined)).toBe(true);
  expect(bien.find((t) => t.salida === "main.o")?.inicio).toBe(1);
});

test("an order-only dependency waits, but its change alone rebuilds nothing", () => {
  const archivos: Archivo[] = [
    { id: "h", clase: "generado" },
    { id: "f", clase: "fuente" },
    { id: "s", clase: "fuente" },
    { id: "o", clase: "objeto" },
  ];
  const g = new GrafoBuild(archivos, [
    { salida: "h", regla: "gen", comando: "g", entradas: ["f"] },
    { salida: "o", regla: "cxx", comando: "c", entradas: ["s"], orden: ["h"] },
  ]);
  g.construir();
  g.tocar("f");
  expect([...g.desactualizados().keys()]).toEqual(["h"]);
});

test("restat cuts the contagion when the output came out the same", () => {
  const sin = new GrafoBuild(
    [
      { id: "gen", clase: "herramienta" },
      { id: "t", clase: "generado" },
      { id: "o", clase: "objeto" },
    ],
    [
      {
        salida: "t",
        regla: "gen",
        comando: "g",
        entradas: ["gen"],
        restat: true,
      },
      { salida: "o", regla: "cxx", comando: "c", entradas: ["t"] },
    ],
  );
  sin.construir();
  sin.tocar("gen");
  expect([...sin.desactualizados().keys()]).toEqual(["t", "o"]);
  const hechas = sin.construir(Infinity, { igual: ["t"] });
  expect(hechas.map((t) => t.salida)).toEqual(["t"]);
  expect(hechas[0]!.igual).toBe(true);
});

test("a cycle is refused", () => {
  expect(
    () =>
      new GrafoBuild(
        [
          { id: "a", clase: "objeto" },
          { id: "b", clase: "objeto" },
        ],
        [
          { salida: "a", regla: "x", comando: "c", entradas: ["b"] },
          { salida: "b", regla: "x", comando: "c", entradas: ["a"] },
        ],
      ),
  ).toThrow("ciclo");
});
