import { expect, test } from "bun:test";
import {
  FIRMAS,
  colapsar,
  deducirT,
  esReenvio,
  guardarDos,
  pasosDe,
  pasosLibre,
  salidaDe,
  viajar,
  type Arg,
  type Capitulo,
  type Forma,
} from "./cpp-reenvio";

const CLANG: Record<string, string> = {
  "valor lvalue": "copia copia",
  "valor rvalue": "copia",
  "valor const": "copia copia",
  "const lvalue": "copia",
  "const rvalue": "copia",
  "const const": "copia",
  "mal lvalue": "copia",
  "mal rvalue": "copia",
  "mal const": "copia",
  "bien lvalue": "copia",
  "bien rvalue": "mueve",
  "bien const": "copia",
  "fijo rvalue": "mueve",
};

test("every function and argument prints what the compiled one prints", () => {
  for (const [clave, linea] of Object.entries(CLANG)) {
    const [f, a] = clave.split(" ") as [Forma, Arg];
    expect(salidaDe(viajar(f, a)).join(" "), clave).toBe(linea);
  }
});

test("a fixed rvalue reference refuses an lvalue, as clang does", () => {
  expect(viajar("fijo", "lvalue").error).toBe(
    "no matching function for call to 'fijo'",
  );
});

test("T is what clang deduces, and T&& collapses as clang says", () => {
  const CLANG_T: [Arg, string, boolean][] = [
    ["lvalue", "R&", true],
    ["rvalue", "R", false],
    ["const", "const R&", true],
  ];
  for (const [a, t, esLvalue] of CLANG_T) {
    expect(deducirT(a)).toBe(t);
    expect(colapsar(t).endsWith("&&")).toBe(!esLvalue);
  }
  expect(colapsar("R&&")).toBe("R&&");
});

test("forwarding references are the signatures clang lets an lvalue into", () => {
  const rechaza = ["g", "k", "meter", "fijar"];
  for (const f of FIRMAS)
    expect(esReenvio(f), f.id).toBe(!rechaza.includes(f.id));
});

test("forwarding twice empties the second, measured with libc++", () => {
  expect(guardarDos("lvalue", 41)).toEqual({ a: 41, b: 41 });
  expect(guardarDos("rvalue", 42)).toEqual({ a: 42, b: 0 });
});

test("every chapter asks and points at code that exists", () => {
  const capitulos: Capitulo[] = [
    "ingenuas",
    "colapso",
    "senales",
    "forward",
    "dos-veces",
  ];
  for (const c of capitulos) {
    const { pasos, codigo } = pasosDe(c);
    const preguntas = pasos.flatMap((p) => p.predice ?? []);
    expect(preguntas.length, c).toBeGreaterThan(0);
    for (const p of preguntas)
      expect(
        p.opciones.map((o) => o.id),
        c,
      ).toContain(p.respuesta);
    for (const p of pasos)
      for (const l of p.lineas)
        expect((p.codigo ?? codigo)[l], `${c} ${l}`).toBeDefined();
  }
});

test("the free chapter runs every combination", () => {
  for (const f of ["valor", "const", "fijo", "mal", "bien"] as const)
    for (const a of ["lvalue", "rvalue", "const"] as const)
      expect(pasosLibre(f, a).length).toBeGreaterThan(1);
});
