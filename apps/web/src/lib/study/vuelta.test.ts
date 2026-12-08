import { expect, test } from "bun:test";
import {
  buildVueltaMap,
  resolveVuelta,
  type VueltaPage,
  type VueltaTema,
} from "./vuelta";

const pages: VueltaPage[] = [
  {
    slug: "heap-en-array",
    lessonId: "estructuras-datos/n6-heap-en-array",
    href: "/datastructures/heap-en-array/phenomenon",
    topic: {
      href: "/datastructures/heap-en-array",
      moments: ["phenomenon", "layers"],
      vuelveA: { "heap-binario": "layers" },
    },
  },
  {
    slug: "subir-bajar-construir",
    lessonId: "estructuras-datos/n6-subir-bajar-construir",
    href: "/datastructures/subir-bajar-construir/phenomenon",
    topic: {
      href: "/datastructures/subir-bajar-construir",
      moments: ["phenomenon", "layers", "walkthrough"],
      vuelveA: { "subir-y-bajar": "layers" },
    },
  },
  {
    slug: "n1-array",
    lessonId: "estructuras-datos/n1-array",
    href: "/datastructures/n1-array",
  },
];
const pasadas = [
  { tema: "heap-en-array", concepto: "heap-binario" },
  { tema: "subir-bajar-construir", concepto: "subir-y-bajar" },
  { tema: "subir-bajar-construir", concepto: "construir-heap" },
  { tema: "array", concepto: "acceso-por-indice" },
  { tema: "no-existe", concepto: "huerfano" },
];
const map = buildVueltaMap(pasadas, pages, ["heap-escribe-min-heap"]);

test("concepto conocido: redirige a la lección del tema que lo explica", () => {
  expect(resolveVuelta(map, "heap-escribe-min-heap", "subir-y-bajar")).toEqual({
    kind: "redirect",
    href: "/datastructures/subir-bajar-construir/layers",
  });
  expect(resolveVuelta(map, "heap-escribe-min-heap", "heap-binario")).toEqual({
    kind: "redirect",
    href: "/datastructures/heap-en-array/layers",
  });
  expect(
    resolveVuelta(map, "heap-escribe-min-heap", "acceso-por-indice"),
  ).toEqual({ kind: "redirect", href: "/datastructures/n1-array" });
});

test("concepto desconocido o sin lección: mensaje, no redirección", () => {
  expect(resolveVuelta(map, "heap-escribe-min-heap", "nada")).toEqual({
    kind: "unknown-concept",
  });
  expect(resolveVuelta(map, "heap-escribe-min-heap", "huerfano")).toEqual({
    kind: "unknown-concept",
  });
  expect(resolveVuelta(map, "heap-escribe-min-heap", null)).toEqual({
    kind: "unknown-concept",
  });
});

test("problema desconocido: mensaje aunque el concepto exista", () => {
  expect(resolveVuelta(map, "otro-problema", "subir-y-bajar")).toEqual({
    kind: "unknown-problem",
  });
  expect(resolveVuelta(map, null, "subir-y-bajar")).toEqual({
    kind: "unknown-problem",
  });
});

test("la URL incluye el momento; sin entrada va al primer momento", () => {
  const r = resolveVuelta(map, "heap-escribe-min-heap", "subir-y-bajar");
  expect(r).toEqual({
    kind: "redirect",
    href: "/datastructures/subir-bajar-construir/layers",
  });
  expect(resolveVuelta(map, "heap-escribe-min-heap", "construir-heap")).toEqual(
    {
      kind: "redirect",
      href: "/datastructures/subir-bajar-construir/phenomenon",
    },
  );
});

test("un vuelve-a.json inválido falla el build", () => {
  const bad = (vuelveA: Record<string, string>) => [
    { ...pages[0]!, topic: { ...pages[0]!.topic!, vuelveA } },
    ...pages.slice(1),
  ];
  expect(() =>
    buildVueltaMap(pasadas, bad({ "heap-binario": "no-existe" }), []),
  ).toThrow("no existe");
  expect(() =>
    buildVueltaMap(pasadas, bad({ "subir-y-bajar": "layers" }), []),
  ).toThrow("no es un concepto de este tema");
});

for (const name of ["constructor", "toString", "__proto__", "hasOwnProperty"]) {
  test(`«${name}» como concepto o como problema es desconocido, no una redirección`, () => {
    expect(resolveVuelta(map, "heap-escribe-min-heap", name)).toEqual({
      kind: "unknown-concept",
    });
    expect(resolveVuelta(map, name, "heap-binario")).toEqual({
      kind: "unknown-problem",
    });
  });
}

test("un href que no empieza por «/» no es una redirección", () => {
  const bad = { problems: ["p"], concepts: { c: "https://evil.example" } };
  expect(resolveVuelta(bad, "p", "c")).toEqual({ kind: "unknown-concept" });
});

const heapV3: VueltaTema = {
  slug: "heap",
  href: "/datastructures/heap",
  secciones: [
    { id: "heap-binario", etapa: "teoria", concepto: "heap-binario" },
    { id: "subir-y-bajar", etapa: "teoria", concepto: "subir-y-bajar" },
    {
      id: "practica-subir-y-bajar",
      etapa: "practica",
      concepto: "subir-y-bajar",
    },
  ],
};

test("tema v3: el concepto va a la sección de teoría de la página del tema", () => {
  const m = buildVueltaMap(
    [
      { tema: "heap", concepto: "heap-binario" },
      { tema: "heap", concepto: "subir-y-bajar" },
      ...pasadas,
    ],
    pages,
    ["heap-escribe-min-heap"],
    [heapV3],
  );
  expect(m.concepts["subir-y-bajar"]).toBe(
    "/datastructures/heap#subir-y-bajar",
  );
  expect(m.concepts["heap-binario"]).toBe("/datastructures/heap#heap-binario");
  expect(m.concepts["construir-heap"]).toBe(
    "/datastructures/subir-bajar-construir/phenomenon",
  );
});

test("tema v3: gana a una lección con el mismo nombre", () => {
  const m = buildVueltaMap(
    [{ tema: "heap-en-array", concepto: "heap-binario" }],
    [{ slug: "heap-en-array", lessonId: "x/n6-heap-en-array", href: "/x" }],
    [],
    [{ ...heapV3, slug: "heap-en-array" }],
  );
  expect(m.concepts["heap-binario"]).toBe("/datastructures/heap#heap-binario");
});

test("tema v3 sin sección de teoría para el concepto: falla el build", () => {
  expect(() =>
    buildVueltaMap(
      [{ tema: "heap", concepto: "construir-heap" }],
      [],
      [],
      [heapV3],
    ),
  ).toThrow("construir-heap");
  expect(() =>
    buildVueltaMap(
      [{ tema: "heap", concepto: "cola" }],
      [],
      [],
      [
        {
          ...heapV3,
          secciones: [{ id: "p", etapa: "practica", concepto: "cola" }],
        },
      ],
    ),
  ).toThrow();
});

test("vuelve-a.json de la versión A: un concepto que cubre un tema v3 no rompe y va al tema v3", () => {
  const m = buildVueltaMap(
    [{ tema: "heap", concepto: "heap-binario" }],
    [pages[0]!],
    [],
    [heapV3],
  );
  expect(m.concepts["heap-binario"]).toBe("/datastructures/heap#heap-binario");
});

test("vuelve-a.json de la versión A: un concepto que nadie cubre sigue fallando", () => {
  expect(() =>
    buildVueltaMap(
      [{ tema: "heap", concepto: "otro" }],
      [pages[0]!],
      [],
      [heapV3],
    ),
  ).toThrow("heap-binario");
});
