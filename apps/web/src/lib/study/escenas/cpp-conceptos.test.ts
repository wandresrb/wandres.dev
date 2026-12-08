import { expect, test } from "bun:test";
import {
  AMBIGUA,
  CONCEPTOS,
  CONJUNTOS,
  DESCRIBE,
  DESCRIBE_REPETIDA,
  F,
  H_NOMBRA,
  H_REPETIDA,
  MEDIBLE,
  ORDENABLE,
  SIN_IGUAL_T1,
  SOLO_COMPILA,
  esContenedor,
  pasosSfinae,
  sustituye,
  TIPOS,
  comprobar,
  correrLlamada,
  correrRaro,
  pasosConcepto,
  pasosDescribe,
  pasosRequisito,
  pasosSobrecarga,
  resolver,
  resolverPersona,
  subsume,
  tipo,
  type CapituloConcepto,
  type CapituloSobrecarga,
  type ConceptoSimple,
} from "./cpp-conceptos";
import { distribuirFichas } from "./cpp-fichas";

test("overloads run as clang runs them", () => {
  const CLANG: [string, string][] = [
    ["int", "con signo"],
    ["unsigned", "integral"],
    ["double", "general"],
    ["long", "con signo"],
    ["bool", "integral"],
  ];
  for (const [t, da] of CLANG)
    expect(resolver(F, tipo(t)).gana?.da, t).toBe(da);
});

test("a piece has an identity: repeating it is ambiguous, naming it is not", () => {
  expect(resolver(H_REPETIDA, tipo("int")).ambigua).toBe(true);
  expect(AMBIGUA("h")).toBe("call to 'h' is ambiguous");
  expect(resolver(H_NOMBRA, tipo("int")).gana?.da).toBe("2");
});

test("describe says what the compiled program says", () => {
  expect(pasosDescribe().salida).toEqual([
    "entero",
    "numero",
    "otro",
    "contenedor",
    "otro",
  ]);
});

test("two alternatives need only one piece in common", () => {
  const entero = DESCRIBE.sobrecargas[0]!.restriccion;
  const numero = DESCRIBE.sobrecargas[1]!.restriccion;
  expect(subsume(entero, numero)).toBe(true);
  expect(subsume(numero, entero)).toBe(false);
  expect(resolver(DESCRIBE_REPETIDA, tipo("int")).ambigua).toBe(true);
});

test("any constraint beats none", () => {
  const [general, integral] = F.sobrecargas;
  expect(subsume(integral!.restriccion, general!.restriccion)).toBe(true);
  expect(subsume(general!.restriccion, integral!.restriccion)).toBe(false);
});

test("the requirement gives the copy back", () => {
  expect(resolverPersona(false)).toBe("plantilla");
  expect(resolverPersona(true)).toBe("copia");
});

test("concepts accept what the static_asserts accept", () => {
  const CLANG: [ConceptoSimple, string, boolean][] = [
    [ORDENABLE, "int", true],
    [ORDENABLE, "std::string", true],
    [ORDENABLE, "Sin", false],
    [ORDENABLE, "Vacio", false],
    [SOLO_COMPILA, "Vacio", true],
    [SOLO_COMPILA, "Sin", false],
    [MEDIBLE, "A", true],
    [MEDIBLE, "B", false],
    [MEDIBLE, "C", false],
  ];
  for (const [c, t, si] of CLANG) {
    const tipoC = c.tipos.find((x) => x.nombre === t)!;
    expect(comprobar(tipoC, c.requisito).cumple, `${c.nombre} ${t}`).toBe(si);
  }
});

test("Raro prints what the program prints", () => {
  expect(correrRaro()).toEqual(["2", "1"]);
});

test("the body fails in clang's words", () => {
  expect(SIN_IGUAL_T1).toBe(
    "invalid operands to binary expression ('const T1' and 'const T1')",
  );
});

test("every chapter asks, and its answer comes from the model", () => {
  const capitulos = [
    ...(["f", "piezas", "describe", "persona"] as CapituloSobrecarga[]).map(
      (c) => [c, pasosSobrecarga(c)] as const,
    ),
    ...(["ordenable", "medible", "raro", "cuerpo"] as CapituloConcepto[]).map(
      (c) => [c, pasosRequisito(c)] as const,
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

test("the free chapters run every combination", () => {
  for (const c of CONJUNTOS)
    for (const t of TIPOS)
      expect(correrLlamada(c, t).pasos.length).toBeGreaterThan(1);
  for (const c of CONCEPTOS)
    expect(pasosConcepto(c).length).toBe(c.tipos.length);
});

test("the concept judges each type as the compiled asserts do", () => {
  expect(esContenedor("std::vector<int>")).toBe(true);
  for (const t of ["int", "SinTam", "Corto"])
    expect(esContenedor(t)).toBe(false);
});

test("a failed substitution discards the template in silence", () => {
  expect(sustituye("int")).toBe(true);
  expect(sustituye("double")).toBe(false);
  expect(pasosSfinae().at(-1)!.foto.fallo?.titulo).toBe(
    "no matching function for call to 'doble'",
  );
});
