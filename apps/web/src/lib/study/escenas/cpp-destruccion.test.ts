import { expect, test } from "bun:test";
import {
  CONEXION,
  CODIGO_C,
  CODIGO_CPP,
  INVERTIDA,
  PAR,
  PAR_MAL,
  correr,
  guardar,
  guardarConPregunta,
  pasosDe,
  type Clase,
  type FallaGuardar,
  type VersionGuardar,
} from "./cpp-destruccion";

const salida = (c: Clase, falla?: string) =>
  correr(c, falla).pasos.at(-1)!.foto.salida;
const finalDe = (c: Clase, falla?: string) =>
  correr(c, falla).pasos.at(-1)!.foto;

test("members and bases are built and destroyed as clang prints", () => {
  expect(salida(CONEXION)).toEqual([
    "construye base",
    "construye socket",
    "construye sesion",
    "cuerpo del constructor",
    "cuerpo del destructor",
    "destruye sesion",
    "destruye socket",
    "destruye base",
  ]);
  expect(salida(CONEXION, "sesion")).toEqual([
    "construye base",
    "construye socket",
    "falla sesion",
    "destruye socket",
    "destruye base",
    "catch",
  ]);
  expect(salida(CONEXION, "socket")).toEqual([
    "construye base",
    "falla socket",
    "destruye base",
    "catch",
  ]);
  expect(salida(CONEXION, "base")).toEqual(["falla base", "catch"]);
});

test("each resource in its object survives a failing constructor; a raw one leaks", () => {
  expect(salida(PAR, "y")).toEqual([
    "abrir x",
    "abrir y falla",
    "cerrar x",
    "catch",
  ]);
  expect(finalDe(PAR, "y").abiertos).toBe(0);
  expect(salida(PAR_MAL, "y")).toEqual(["abrir x", "abrir y falla", "catch"]);
  expect(finalDe(PAR_MAL, "y").abiertos).toBe(1);
  expect(finalDe(PAR_MAL, "y").fallo?.id).toBe("fuga");
  expect(salida(PAR)).toEqual([
    "abrir x",
    "abrir y",
    "adios",
    "cerrar y",
    "cerrar x",
  ]);
  expect(salida(PAR_MAL)).toEqual([
    "abrir x",
    "abrir y",
    "cerrar x",
    "cerrar y",
  ]);
  expect(finalDe(PAR_MAL).abiertos).toBe(0);
});

test("the declaration decides, and it catches a part built too early", () => {
  const { pasos } = correr(INVERTIDA);
  expect(pasos.at(-1)!.foto.salida.slice(0, 3)).toEqual([
    "construye base",
    "construye sesion",
    "construye socket",
  ]);
  expect(pasos.some((p) => p.foto.fallo?.id === "sin-orden")).toBe(true);
  expect(correr(CONEXION).pasos.some((p) => p.foto.fallo)).toBe(false);
});

const CLANG: Record<string, string[]> = {
  "c,": "toma archivo,toma bufer,toma cerrojo,escribe,suelta cerrojo,suelta bufer,suelta archivo".split(
    ",",
  ),
  "cpp,":
    "toma archivo,toma bufer,toma cerrojo,escribe,suelta cerrojo,suelta bufer,suelta archivo".split(
      ",",
    ),
  "c,archivo": ["falla archivo"],
  "olvido,archivo": ["falla archivo"],
  "cpp,archivo": ["falla archivo", "catch"],
  "c,bufer": ["toma archivo", "falla bufer", "suelta archivo"],
  "cpp,bufer": ["toma archivo", "falla bufer", "suelta archivo", "catch"],
  "c,preparar":
    "toma archivo,toma bufer,toma cerrojo,falla preparar,suelta cerrojo,suelta bufer,suelta archivo".split(
      ",",
    ),
  "olvido,preparar":
    "toma archivo,toma bufer,toma cerrojo,falla preparar,suelta cerrojo,suelta bufer".split(
      ",",
    ),
  "cpp,preparar":
    "toma archivo,toma bufer,toma cerrojo,falla preparar,suelta cerrojo,suelta bufer,suelta archivo,catch".split(
      ",",
    ),
};

test("every path of the function prints what the compiled one prints", () => {
  for (const [clave, lineas] of Object.entries(CLANG)) {
    const [v, f] = clave.split(",") as [VersionGuardar, FallaGuardar];
    expect(guardar(v, f).pasos.at(-1)!.foto.salida, clave).toEqual(lineas);
  }
});

test("only the forgotten fclose leaks", () => {
  expect(guardar("olvido", "preparar").pasos.at(-1)!.foto).toMatchObject({
    abiertos: 1,
    fallo: { id: "fuga" },
  });
  for (const v of ["c", "cpp"] as const)
    for (const f of ["", "archivo", "bufer", "preparar"] as const)
      expect(guardar(v, f).pasos.at(-1)!.foto.abiertos, `${v},${f}`).toBe(0);
});

test("lines point at code that exists", () => {
  for (const [v, codigo] of [
    ["olvido", CODIGO_C],
    ["cpp", CODIGO_CPP],
  ] as const)
    for (const p of guardar(v, "preparar").pasos)
      for (const l of p.lineas) expect(codigo[l]).toBeDefined();
});

test("every chapter's question is answered by what the program prints", () => {
  for (const c of ["miembros", "constructor", "par"] as const) {
    const preguntas = pasosDe(c).flatMap((p) => p.predice ?? []);
    expect(preguntas.length).toBeGreaterThan(0);
    for (const p of preguntas)
      expect(p.opciones.map((o) => o.id)).toContain(p.respuesta);
  }
});

test("the lines of a class point at code that exists", () => {
  for (const c of [CONEXION, INVERTIDA, PAR, PAR_MAL])
    for (const f of [undefined, c.partes[1]!.valor ?? c.partes[1]!.nombre])
      for (const p of correr(c, f).pasos)
        for (const l of p.lineas) expect(c.codigo[l]).toBeDefined();
});

test("the question's answer is what the run ends with", () => {
  expect(
    guardarConPregunta("olvido").pasos.find((p) => p.predice)!.predice!
      .respuesta,
  ).toBe("1");
  expect(
    guardarConPregunta("cpp").pasos.find((p) => p.predice)!.predice!.respuesta,
  ).toBe("0");
});
