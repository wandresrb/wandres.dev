import { expect, test } from "bun:test";
import {
  CASOS_UB,
  CONSTEVAL_NO,
  NO_ASIGNA,
  NO_CONSTANTE,
  NO_STRING,
  SIN_INICIAL,
  mascara,
  pasosConsteval,
  correrMemoria,
  correrSuma,
  crc32,
  crearTabla,
  dondeCorre,
  hex,
  instanciar,
  juzgar,
  pasosDe,
  type Capitulo,
} from "./cpp-calculo";
import { distribuirFichas } from "./cpp-fichas";

test("the table and the checksum are what the compiler calculated", () => {
  const t = crearTabla();
  const CLANG: Record<number, string> = {
    0: "0x00000000",
    1: "0x77073096",
    2: "0xee0e612c",
    128: "0xedb88320",
    255: "0x2d02ef8d",
  };
  for (const [i, v] of Object.entries(CLANG))
    expect(hex(t[Number(i)]!)).toBe(v);
  expect(hex(crc32("123456789"))).toBe("0xcbf43926");
});

test("suma_hasta adds what the exercise says", () => {
  expect(correrSuma(4).s).toBe(10);
});

test("the place of use decides", () => {
  expect(dondeCorre("variable-constexpr", true)).toBe("compilacion");
  expect(dondeCorre("variable-normal", true)).toBe("sin-garantia");
  expect(dondeCorre("variable-normal", false)).toBe("ejecucion");
  expect(dondeCorre("variable-constexpr", false)).toBe("error");
  expect(NO_CONSTANTE("y")).toBe(
    "constexpr variable 'y' must be initialized by a constant expression",
  );
});

test("each word lets through what clang lets through", () => {
  expect(
    juzgar({ palabra: "const", valor: "leer()", cambia: false }),
  ).toBeUndefined();
  expect(juzgar({ palabra: "constexpr", valor: "leer()", cambia: false })).toBe(
    "constexpr variable 'n' must be initialized by a constant expression",
  );
  expect(juzgar({ palabra: "constinit", valor: "leer()", cambia: false })).toBe(
    SIN_INICIAL,
  );
  expect(SIN_INICIAL).toBe("variable does not have a constant initializer");
  expect(
    juzgar({ palabra: "constinit", valor: "0", cambia: true }),
  ).toBeUndefined();
  expect(juzgar({ palabra: "constexpr", valor: "0", cambia: true })).toBe(
    NO_ASIGNA,
  );
  expect(juzgar({ palabra: "const", valor: "0", cambia: true })).toBe(
    "cannot assign to variable 'n' with const-qualified type 'const int'",
  );
  expect(CONSTEVAL_NO).toBe(
    "call to consteval function 'mascara' is not a constant expression",
  );
});

test("the interpreter refuses undefined behaviour in clang's words", () => {
  expect(CASOS_UB.indice().nota).toBe(
    "cannot refer to element 7 of array of 3 elements in a constant expression",
  );
  expect(CASOS_UB.division().nota).toBe("division by zero");
  expect(CASOS_UB.desborde().nota).toBe(
    "value 2147483648 is outside the range of representable values of type 'int'",
  );
  expect(CASOS_UB.bien().valor).toBe(3);
});

test("memory must not outlive the evaluation", () => {
  const r = correrMemoria();
  expect(r.suma).toBe(6);
  expect(r.nota).toBe(
    "pointer to subobject of heap-allocated object is not a constant expression",
  );
});

test("a plain if instantiates both branches", () => {
  expect(instanciar(false, true).error).toBe(true);
  expect(instanciar(true, true).error).toBe(false);
  expect(instanciar(true, false).error).toBe(false);
  expect(NO_STRING).toContain(
    "no matching conversion for functional-style cast",
  );
});

const CAPITULOS: Capitulo[] = [
  "evaluador",
  "tabla",
  "frontera",
  "palabras",
  "ub",
  "memoria",
  "if",
];

test("every chapter asks, and its answers come from running it", () => {
  for (const c of CAPITULOS) {
    const { pasos, codigo } = pasosDe(c);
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

test("consteval computes at compile time or does not compile", () => {
  expect(mascara(4)).toBe(15);
  const fin = pasosConsteval().at(-1)!.foto;
  expect(fin.salida).toEqual(["15"]);
  expect(fin.fallo?.titulo).toBe(CONSTEVAL_NO);
});
