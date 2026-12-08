import { expect, test } from "bun:test";
import {
  BANCO_INICIAL,
  Directorio,
  compilacion,
  comandosPorCambio,
  correrBanco,
  guionCapas,
  guionNdebug,
  guionPlantilla,
  guionRecorrido,
  llegaHasta,
  quienGana,
  rama,
  sustituir,
  ESTACIONES,
} from "./meson-opciones";

test("the strongest place with a value wins", () => {
  expect(quienGana({ value: 25 })).toEqual({ capa: "value", valor: 25 });
  expect(quienGana({ value: 25, defecto: 40 }).valor).toBe(40);
  expect(quienGana({ value: 25, defecto: 40, maquina: 60 }).valor).toBe(60);
  expect(
    quienGana({ value: 25, defecto: 40, maquina: 60, comando: 80 }).valor,
  ).toBe(80);
});

test("a build directory keeps what it decided", () => {
  const d = new Directorio({ value: 25, defecto: 40 });
  d.setup();
  expect(d.valor).toBe(40);
  d.editarDefecto(60);
  expect(d.compilar()).toBe(40);
  d.configurar(70);
  expect(d.valor).toBe(70);
});

test("wipe reads the defaults again and keeps what setup was given", () => {
  const sinNada = new Directorio({ value: 25, defecto: 40 });
  sinNada.setup();
  sinNada.editarDefecto(60);
  sinNada.wipe();
  expect(sinNada.valor).toBe(60);
  const conComando = new Directorio({ value: 25, defecto: 40 });
  conComando.setup(80);
  conComando.editarDefecto(60);
  conComando.wipe();
  expect(conComando.valor).toBe(80);
});

test("every question about the stack is answered by the model", () => {
  const pasos = guionCapas();
  const preguntas = pasos.filter((p) => p.predice);
  expect(preguntas.length).toBe(3);
  for (const p of preguntas.slice(0, 2))
    expect(p.predice!.respuesta).toBe(String(quienGana(p.capas).valor));
  expect(preguntas[2]!.predice!.respuesta).toBe("40");
  for (const p of preguntas)
    expect(p.predice!.opciones).toContain(p.predice!.respuesta);
  expect(pasos.some((p) => p.abierto)).toBe(true);
});

test("release keeps the assert until b_ndebug says otherwise", () => {
  expect(compilacion("release", "false").assertVivo).toBe(true);
  expect(compilacion("release", "if-release").assertVivo).toBe(false);
  expect(compilacion("debug", "if-release").assertVivo).toBe(true);
  expect(compilacion("debug", "true").assertVivo).toBe(false);
  expect(compilacion("release", "if-release").banderas).toEqual([
    "-O3",
    "-DNDEBUG",
  ]);
  expect(compilacion("debug", "false").banderas).toEqual(["-O0", "-g"]);
  expect(compilacion("plain", "false").banderas).toEqual([]);
  expect(compilacion("minsize", "false").banderas).toEqual(["-Os", "-g"]);
});

test("if-release also covers plain, as Meson's source does", () => {
  expect(compilacion("plain", "if-release").ndebug).toBe(true);
  expect(compilacion("debugoptimized", "if-release").ndebug).toBe(false);
  expect(compilacion("minsize", "if-release").ndebug).toBe(false);
});

test("the question about the assert is answered by the model", () => {
  const p = guionNdebug().find((x) => x.predice)!;
  const c = compilacion(p.buildtype, p.bNdebug);
  expect(p.predice!.respuesta).toBe(c.assertVivo ? "Sigue vivo" : "Desaparece");
});

test("each value writes the line the class says", () => {
  const conf = (metodo: "set" | "set_quoted" | "set10", valor: never) => ({
    N: { metodo, valor },
  });
  const def = "#mesondefine N";
  expect(sustituir(def, conf("set", 25 as never))).toBe("#define N 25");
  expect(sustituir(def, conf("set_quoted", "es" as never))).toBe(
    '#define N "es"',
  );
  expect(sustituir(def, conf("set", "es" as never))).toBe("#define N es");
  expect(sustituir(def, conf("set", true as never))).toBe("#define N");
  expect(sustituir(def, conf("set", false as never))).toBe("#undef N");
  expect(sustituir(def, conf("set10", true as never))).toBe("#define N 1");
  expect(sustituir(def, conf("set10", false as never))).toBe("#define N 0");
  expect(sustituir(def, {})).toBe("/* #undef N */");
  expect(
    sustituir('#define V "@VERSION@"', {
      VERSION: { metodo: "set", valor: "1.2.0" },
    }),
  ).toBe('#define V "1.2.0"');
});

test("mixing the two styles fails without a word", () => {
  expect(rama("ifdef", ["#define M 0"], "M")).toBe("entra");
  expect(rama("if", ["#define M 0"], "M")).toBe("no entra");
  expect(rama("ifdef", ["#undef M"], "M")).toBe("no entra");
  expect(rama("if", ["#undef M"], "M")).toBe("no entra");
  expect(rama("ifdef", ["/* #undef M */"], "M")).toBe("no entra");
  expect(rama("if", ["#define M"], "M")).toBe("no compila");
});

test("the bench prints what the class's program prints", () => {
  expect(
    correrBanco({ ...BANCO_INICIAL, idioma: "en", maximo: 50 }).imprime,
  ).toBe("1.2.0 en 50");
  expect(correrBanco({ ...BANCO_INICIAL, metodoIdioma: "set" }).compila).toBe(
    false,
  );
  expect(
    correrBanco({
      ...BANCO_INICIAL,
      metodoMetricas: "set10",
      metricas: false,
    }).metricas,
  ).toBe("entra");
});

test("the questions about the template are answered by the model", () => {
  for (const p of guionPlantilla().filter((x) => x.predice)) {
    const r = correrBanco(p.banco);
    expect([...r.salida, r.metricas]).toContain(p.predice!.respuesta);
    expect(p.predice!.opciones).toContain(p.predice!.respuesta);
  }
});

test("a value out of bounds stops at the declaration", () => {
  expect(llegaHasta(50)).toBe("programa");
  expect(llegaHasta(150)).toBe("declaracion");
  const pasos = guionRecorrido();
  const p = pasos.find((x) => x.predice)!;
  const estacion = ESTACIONES.find((e) => e.id === llegaHasta(p.valor))!;
  expect(p.predice!.respuesta).toBe(estacion.nombre);
  expect(pasos.at(-1)!.rechazado).toBe(true);
});

test("a header recompiles less than a flag, on the real graph", () => {
  expect(comandosPorCambio()).toEqual({ bandera: 4, cabecera: 3 });
});
