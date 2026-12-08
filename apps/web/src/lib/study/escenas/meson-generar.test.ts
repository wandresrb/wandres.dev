import { expect, test } from "bun:test";
import {
  BUILD_ORDEN,
  correrCarrera,
  corren,
  FASES,
  flechasDe,
  guionCarrera,
  guionFases,
  guionOrden,
  guionPaso,
  guionRestat,
  proyectoOrden,
  proyectoServidor,
  salidas,
} from "./meson-generar";

const orden = (a: readonly string[]) => [...a].sort();

test("a custom_target is one more node of the graph", () => {
  const g = proyectoServidor({ declarada: true });
  expect(salidas(g.construir())).toEqual([
    "gen",
    "errores.hpp",
    "main.o",
    "servidor",
  ]);
  expect(g.desactualizados().size).toBe(0);
});

test("the questions of the first chapter are answered by the model", () => {
  const preguntas = guionPaso().filter((p) => p.predice);
  const respuestas = preguntas.map((p) =>
    p.predice!.tipo === "marcar" ? orden(p.predice!.respuesta) : [],
  );
  expect(respuestas).toEqual([
    ["errores.hpp", "main.o", "servidor"],
    ["main.o", "servidor"],
    ["errores.hpp", "gen", "main.o", "servidor"],
  ]);
});

test("the header nobody declared makes a race", () => {
  const fallan = (j: number, primero: "generar" | "compilar") =>
    correrCarrera(false, j, primero).tareas!.some((t) => t.fallo);
  expect(fallan(1, "generar")).toBe(false);
  expect(fallan(1, "compilar")).toBe(true);
  expect(fallan(2, "generar")).toBe(true);
  expect(fallan(4, "generar")).toBe(true);
  expect(correrCarrera(false, 4, "generar").estados["main.o"]).toBe("roto");
  expect(correrCarrera(false, 4, "generar").estados["servidor"]).toBe(
    "ausente",
  );
});

test("the failure goes away on the next build", () => {
  const g = proyectoServidor({ declarada: false });
  g.construir(4);
  expect(g.construir(4).some((t) => t.fallo)).toBe(false);
  expect(g.existe("servidor")).toBe(true);
});

test("with the arrow no combination fails", () => {
  for (const j of [1, 2, 4])
    for (const primero of ["generar", "compilar"] as const)
      expect(correrCarrera(true, j, primero).tareas!.some((t) => t.fallo)).toBe(
        false,
      );
});

test("the race asks first, and the model answers", () => {
  const pasos = guionCarrera();
  for (const p of pasos.filter((x) => x.predice)) {
    const q = p.predice!;
    expect(q.tipo).toBe("elegir");
    if (q.tipo === "elegir") expect(q.respuesta).toBe("Falla main.o");
    expect(p.tareas).toEqual([]);
  }
  expect(pasos.at(-1)!.abierto).toBe(true);
});

test("a generator that compares cuts the contagion", () => {
  const pasos = guionRestat().filter((p) => p.predice);
  const marcas = pasos.map((p) =>
    p.predice!.tipo === "marcar" ? orden(p.predice!.respuesta) : [],
  );
  expect(marcas).toEqual([
    ["errores.hpp", "main.o", "servidor"],
    ["errores.hpp"],
  ]);
});

test("an output left alone by restat does not run again", () => {
  const g = proyectoServidor({ declarada: true });
  g.construir();
  g.tocar("errores.txt");
  g.construir(Infinity, { igual: ["errores.hpp"] });
  expect(g.desactualizados().size).toBe(0);
});

test("the three arrows rebuild in three ways", () => {
  const pasos = guionOrden();
  const q = pasos.filter((p) => p.predice).map((p) => p.predice!);
  const [herramienta, datos] = q;
  expect(
    herramienta!.tipo === "marcar" && orden(herramienta!.respuesta),
  ).toEqual(["app", "salida.o"]);
  expect(datos!.tipo === "marcar" && orden(datos!.respuesta)).toEqual([
    "app",
    "generado.hpp",
    "salida.o",
  ]);
  for (const p of pasos)
    for (const l of p.lineas) expect(BUILD_ORDEN[l]).toBeDefined();
});

test("each kind of arrow is drawn as what it is", () => {
  const g = proyectoOrden();
  const clases = flechasDe(g).filter((f) => f.a === "salida.o");
  expect(clases.find((f) => f.de === "herramienta")?.clase).toBe("implicita");
  expect(clases.find((f) => f.de === "generado.hpp")?.clase).toBe("orden");
  g.construir();
  const tras = flechasDe(g).find(
    (f) => f.de === "generado.hpp" && f.a === "salida.o",
  );
  expect(tras?.descubierta).toBe(true);
  expect(
    flechasDe(g).find((f) => f.de === "generado.hpp" && f.a === "otra.o")
      ?.clase,
  ).toBe("orden");
});

test("each mechanism runs in its phase", () => {
  expect(corren("setup").configure_file).toBe(1);
  expect(corren("setup").custom_target).toBe(0);
  expect(corren("compilar").configure_file).toBe(0);
  expect(corren("compilar").custom_target).toBe(1);
  expect(corren("compilar").generator).toBe(2);
  expect(corren("editar-datos").run_command).toBe(0);
  expect(FASES.generator).toBe("compilar");
  const preguntas = guionFases().filter((p) => p.predice);
  expect(preguntas[0]!.predice!.respuesta).toBe("custom_target");
  expect(preguntas[1]!.predice!.respuesta).toBe("La de configurar");
});
