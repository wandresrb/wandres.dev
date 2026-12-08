import { expect, test } from "bun:test";
import {
  BUILD_NINJA,
  POR_DEFECTO,
  comandoDe,
  consultar,
  guion,
  guionParalelo,
  proyectoDos,
  proyectoMeson,
  taller,
  type Capitulo,
} from "./meson-ninja";

test("the graph appears one build line at a time", () => {
  const pasos = guion("grafo");
  expect(pasos[0]!.flechas.length).toBe(0);
  expect(pasos.at(-1)!.flechas.length).toBe(6);
  expect(pasos.at(-1)!.ocultos).toEqual(["util.hpp"]);
  for (const p of pasos)
    for (const l of p.lineas) expect(BUILD_NINJA[l]).toBeDefined();
});

test("the contagion asks first, and its answer is what the model decided", () => {
  const pasos = guion("contagio");
  const pregunta = pasos.find((p) => p.predice)!;
  expect([...pregunta.predice!.respuesta].sort()).toEqual(["app", "util.o"]);
  expect(pregunta.estados["util.o"]).toBe("listo");
  const flags = pasos.at(-1)!;
  expect(flags.estados["main.o"]).toBe("sucio");
  expect(flags.estados["otro.o"]).toBe("sucio");
});

test("the header has no arrows until the compiler reports them", () => {
  const pasos = guion("cabeceras");
  const punteadas = (i: number) =>
    pasos[i]!.flechas.filter((f) => f.descubierta).map((f) => f.a);
  expect(punteadas(0)).toEqual([]);
  expect(punteadas(2).sort()).toEqual(["main.o", "util.o"]);
  const pregunta = pasos.find((p) => p.predice)!;
  expect([...pregunta.predice!.respuesta].sort()).toEqual([
    "app",
    "main.o",
    "util.o",
  ]);
});

test("more cores help until only the link is left", () => {
  const turnos = (j: number) => guionParalelo(j).at(-1)!.ahora;
  expect(turnos(1)).toBe(4);
  expect(turnos(2)).toBe(3);
  expect(turnos(4)).toBe(2);
  expect(turnos(16)).toBe(2);
});

test("while it runs, no object is both done and waiting", () => {
  const pasos = guionParalelo(2);
  expect(pasos[0]!.estados["app"]).toBe("ausente");
  expect(pasos.at(-1)!.estados["app"]).toBe("hecho");
  expect(Object.values(pasos[0]!.estados)).toContain("corriendo");
});

test("the free stage starts built", () => {
  expect(taller().desactualizados().size).toBe(0);
});

test("the queries answer in Ninja's own format", () => {
  const g = taller();
  expect(consultar(g, "targets")).toEqual(["app: link"]);
  expect(consultar(g, "query", "util.o")).toEqual([
    "util.o:",
    "  input: cxx",
    "    util.cpp",
    "  outputs:",
    "    app",
  ]);
  expect(consultar(g, "query", "app")).toEqual([
    "app:",
    "  input: link",
    "    main.o",
    "    util.o",
    "    otro.o",
    "  outputs:",
  ]);
  expect(consultar(g, "commands", "app")).toEqual([
    "c++ -std=c++23 -Wall -MD -MF main.o.d -c main.cpp -o main.o",
    "c++ -std=c++23 -Wall -MD -MF util.o.d -c util.cpp -o util.o",
    "c++ -std=c++23 -Wall -MD -MF otro.o.d -c otro.cpp -o otro.o",
    "c++ main.o util.o otro.o -o app",
  ]);
  expect(comandoDe(g, "otro.o")).toBe(
    "c++ -std=c++23 -Wall -MD -MF otro.o.d -c otro.cpp -o otro.o",
  );
});

test("deps lists the sources and the headers the compiler reported", () => {
  expect(consultar(taller(), "deps")).toEqual([
    "main.o: #deps 2",
    "    main.cpp",
    "    util.hpp",
    "util.o: #deps 2",
    "    util.cpp",
    "    util.hpp",
  ]);
});

test("asking for one target builds it and what it needs, nothing else", () => {
  const g = proyectoDos();
  const porDefecto = POR_DEFECTO.flatMap((o) => [
    ...g.desactualizados(o).keys(),
  ]);
  expect(porDefecto.sort()).toEqual(["main.o", "saludo", "util.o"]);
  POR_DEFECTO.forEach((o) => g.construir(Infinity, { objetivo: o }));
  expect(g.existe("banco")).toBe(false);
  expect(g.existe("banco.o")).toBe(false);
  expect([...g.desactualizados("banco").keys()].sort()).toEqual([
    "banco",
    "banco.o",
  ]);
  g.construir(Infinity, { objetivo: "banco" });
  expect(g.desactualizados().size).toBe(0);
});

test("a newer meson.build makes build.ninja the only old output, until it is read again", () => {
  const g = proyectoMeson();
  g.construir();
  g.tocar("meson.build");
  expect([...g.desactualizados().keys()]).toEqual(["build.ninja"]);
  g.construir(1, { objetivo: "build.ninja" });
  expect(g.desactualizados().size).toBe(0);
  g.cambiarComando("cxx", "c++ -std=c++23 -Wall -O1");
  expect([...g.desactualizados().keys()].sort()).toEqual([
    "app",
    "main.o",
    "otro.o",
    "util.o",
  ]);
});

test("the new chapters ask what the model decided", () => {
  const respuestas = (c: Capitulo) =>
    guion(c)
      .filter((p) => p.predice)
      .map((p) => [...p.predice!.respuesta].sort());
  expect(respuestas("leer")).toEqual([["app"]]);
  expect(respuestas("subgrafo")).toEqual([
    ["main.o", "saludo", "util.o"],
    ["banco", "banco.o"],
  ]);
  expect(respuestas("preguntar")).toEqual([["app", "util.cpp"]]);
  expect(respuestas("regenera")).toEqual([["build.ninja"]]);
  for (const c of ["leer", "subgrafo", "preguntar", "regenera"] as const)
    for (const p of guion(c)) {
      const codigo = p.codigo ?? BUILD_NINJA;
      for (const l of p.lineas) expect(codigo[l]).toBeDefined();
    }
});
