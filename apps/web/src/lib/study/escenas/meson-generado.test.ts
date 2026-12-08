import { expect, test } from "bun:test";
import {
  CANDIDATAS,
  ENTRADAS_GENERATOR,
  SALIDAS_REGLA,
  SOLA,
  expandir,
  generarEncabezado,
  guionArrobas,
  guionGenerator,
  guionProblema,
  guionSalidas,
  ordenes,
  procesar,
  salidaValida,
  vecesFooCpp,
} from "./meson-generado";

const algunos = (n: number) => CANDIDATAS.slice(0, n);

test("every prediction has its answer among its options", () => {
  for (const g of [
    guionProblema(),
    guionArrobas(),
    guionSalidas(),
    guionGenerator(),
  ])
    for (const p of g)
      if (p.predice) expect(p.predice.opciones).toContain(p.predice.respuesta);
});

test("the header is the one the program of the class writes", () => {
  expect(generarEncabezado(algunos(3)).join("\n")).toBe(
    [
      "#pragma once",
      "enum class Error {",
      "    NO_ENCONTRADO,",
      "    PROHIBIDO,",
      "    OCUPADO,",
      "};",
      "inline int numero(Error e) {",
      "    switch (e) {",
      "        case Error::NO_ENCONTRADO: return 404;",
      "        case Error::PROHIBIDO: return 403;",
      "        case Error::OCUPADO: return 503;",
      "    }",
      "    return 0;",
      "}",
    ].join("\n"),
  );
});

test("a header copied by hand is out of date after the text changes", () => {
  const p = guionProblema()[1]!;
  expect(p.enTexto.length).toBe(4);
  expect(p.aMano.length).toBe(3);
  expect(p.predice!.respuesta).toBe("3");
  expect(generarEncabezado(p.enTexto).join("\n")).toContain("TIMEOUT");
  expect(generarEncabezado(p.aMano).join("\n")).not.toContain("TIMEOUT");
});

test("one input and one output expand as Meson wrote them", () => {
  expect(expandir(SOLA)).toEqual({
    ok: true,
    comando: ["../errores.txt", "errores.hpp"],
    sinPasar: [],
  });
});

test("every substitution of the table", () => {
  const r = expandir({
    ...SOLA,
    elementos: [
      "@BASENAME@",
      "@PLAINNAME@",
      "@OUTDIR@",
      "@CURRENT_SOURCE_DIR@",
      "@INPUT0@",
      "@OUTPUT0@",
    ],
  });
  expect(r).toEqual({
    ok: true,
    comando: [
      "errores",
      "errores.txt",
      ".",
      "../",
      "../errores.txt",
      "errores.hpp",
    ],
    sinPasar: [],
  });
});

test("with two inputs @INPUT@ is two arguments, and @OUTPUT1@ needs two outputs", () => {
  const dos = { ...SOLA, entradas: ["errores.txt", "extra.txt"] };
  expect(expandir({ ...dos, elementos: ["@INPUT@"] })).toMatchObject({
    comando: ["../errores.txt", "../extra.txt"],
  });
  expect(
    expandir({
      ...SOLA,
      salidas: ["a.hpp", "b.hpp"],
      elementos: ["@OUTPUT0@", "@OUTPUT1@"],
    }),
  ).toMatchObject({ ok: true, comando: ["a.hpp", "b.hpp"] });
});

test("Meson's own errors, word for word", () => {
  const dos = { ...SOLA, entradas: ["errores.txt", "extra.txt"] };
  const dosSal = { ...SOLA, salidas: ["a.hpp", "b.hpp"] };
  const error = (ll: Parameters<typeof expandir>[0]) => {
    const r = expandir(ll);
    return r.ok ? undefined : r.error;
  };
  expect(error({ ...dos, elementos: ["--archivo=@INPUT@"] })).toBe(
    "ERROR: Command has '@INPUT@' as part of a string and more than one input file",
  );
  expect(error({ ...dosSal, elementos: ["--salida=@OUTPUT@"] })).toBe(
    "ERROR: Command has '@OUTPUT@' as part of a string and more than one output file",
  );
  expect(error({ ...SOLA, elementos: ["@OUTPUT1@"] })).toBe(
    "ERROR: Command cannot have '@OUTPUT1@' since there are only 1 outputs",
  );
  expect(error({ ...SOLA, elementos: ["@INPUT1@"] })).toBe(
    "ERROR: Command cannot have '@INPUT1@' since there are only 1 inputs",
  );
  expect(error({ ...dos, elementos: ["@PLAINNAME@"] })).toBe(
    "ERROR: Command cannot have '@PLAINNAME@' when there is more than one input file",
  );
  expect(error({ ...dos, elementos: ["@BASENAME@"] })).toBe(
    "ERROR: Command cannot have '@BASENAME@' when there is more than one input file",
  );
  expect(error({ ...SOLA, elementos: ["--archivo=@INPUT@"] })).toBeUndefined();
});

test("@INPUT0@ leaves the second input as a dependency nobody passes", () => {
  const dos = { ...SOLA, entradas: ["errores.txt", "extra.txt"] };
  expect(expandir({ ...dos, elementos: ["@INPUT0@", "@OUTPUT@"] })).toEqual({
    ok: true,
    comando: ["../errores.txt", "errores.hpp"],
    sinPasar: ["extra.txt"],
  });
});

test("an output cannot name a folder", () => {
  expect(salidaValida("sub/a.hpp")).toBe(
    "ERROR: custom_target keyword argument \"output\" Output 'sub/a.hpp' must not contain a path segment.",
  );
  expect(salidaValida("a.hpp")).toBeUndefined();
});

test("a target that receives the whole custom_target compiles its .cpp too", () => {
  expect(ordenes("par").length).toBe(6);
  expect(ordenes("par[1]").length).toBe(5);
  expect(vecesFooCpp("par")).toBe(2);
  expect(vecesFooCpp("par[1]")).toBe(1);
  expect(guionSalidas().find((p) => p.predice)!.predice!.respuesta).toBe("2");
});

test("generator writes each output of the template for each input", () => {
  const r = procesar(SALIDAS_REGLA.base, ENTRADAS_GENERATOR.slice(0, 2));
  expect(r).toEqual({
    ok: true,
    archivos: [
      "app.p/uno.pb.cc",
      "app.p/uno.pb.h",
      "app.p/dos.pb.cc",
      "app.p/dos.pb.h",
    ],
  });
  expect(guionGenerator().find((p) => p.predice)!.predice!.respuesta).toBe("6");
});

test("generator refuses an output without @BASENAME@ or @PLAINNAME@", () => {
  expect(procesar(SALIDAS_REGLA.fijo, ENTRADAS_GENERATOR)).toEqual({
    ok: false,
    error:
      'ERROR: Every element of "output" must contain @BASENAME@ or @PLAINNAME@.',
  });
});
