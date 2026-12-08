import { expect, test } from "bun:test";
import {
  CAPITULOS_PEGAR,
  MATES,
  POCOS_ARGUMENTOS,
  correrCaja,
  preprocesar,
  programaCaja,
  type CapituloPegar,
} from "./cpp-pegar";
import { distribuirFichas } from "./cpp-fichas";

test("pasting gives what clang's preprocessor gives", () => {
  expect(preprocesar(MATES, "a.cpp").lineas).toEqual([
    "int doble(int x);",
    "int recorta(int x);",
    "int main() { return recorta(doble(100)); }",
  ]);
});

test("a macro after the header leaves the header alone", () => {
  const r = preprocesar(programaCaja("despues"), "orden.cpp");
  expect(r.errores).toEqual([]);
  expect(r.lineas).toEqual([
    "struct Caja {",
    "    int max() const { return 16; }",
    "    int tope() const { return max(); }",
    "};",
    "int main() { return ((Caja{}.tope()) > (1) ? (Caja{}.tope()) : (1)); }",
  ]);
});

test("a macro before the header breaks it, with clang's two errors", () => {
  const r = preprocesar(programaCaja("antes"), "orden.cpp");
  expect(r.errores).toEqual([POCOS_ARGUMENTOS, POCOS_ARGUMENTOS]);
  expect(r.lineas).toEqual([
    "struct Caja {",
    "    int max const { return 16; }",
    "    int tope() const { return max; }",
    "};",
    "int main() { return ((Caja{}.tope()) > (1) ? (Caja{}.tope()) : (1)); }",
  ]);
});

test("every chapter asks and points at code that exists", () => {
  for (const c of Object.keys(CAPITULOS_PEGAR) as CapituloPegar[]) {
    const { pasos, codigo } = CAPITULOS_PEGAR[c]();
    expect(
      pasos.some((p) => p.predice),
      c,
    ).toBe(true);
    for (const p of pasos) {
      if (p.predice)
        expect(
          p.predice.opciones.map((o) => o.id),
          c,
        ).toContain(p.predice.respuesta);
      for (const l of p.lineas) expect(codigo[l], c).toBeDefined();
      for (const a of [false, true])
        expect(distribuirFichas(p.foto, a).alto).toBeGreaterThan(0);
    }
  }
});

test("the student's order decides, and the failure says which command", () => {
  expect(correrCaja("antes", false).pasos.at(-1)!.foto.fallo?.norma).toContain(
    "-DANTES",
  );
  expect(correrCaja("despues", false).pasos.at(-1)!.foto.fallo).toBeUndefined();
});
