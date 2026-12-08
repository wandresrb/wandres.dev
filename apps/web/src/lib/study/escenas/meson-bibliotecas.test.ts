import { expect, test } from "bun:test";
import {
  BIBLIOTECA_FILTROS,
  FALLOS,
  INCLUDES,
  arranca,
  buscar,
  copiados,
  exportados,
  guionCabeceras,
  guionCambios,
  guionFallos,
  guionLibrary,
  guionTipos,
  guionVersion,
  guionVisibilidad,
  guionWhole,
  nombresCompartida,
  produce,
  proyectoMotor,
  registrados,
  rehacer,
  resolverCabeceras,
} from "./meson-bibliotecas";

const respuestasOk = (
  pasos: readonly {
    predice?: { opciones: readonly string[]; respuesta: string };
  }[],
) =>
  pasos.every(
    (p) => !p.predice || p.predice.opciones.includes(p.predice.respuesta),
  );

test("a static library is copied in, a shared one must be on disk", () => {
  expect(arranca("static_library", false)).toBe(true);
  expect(arranca("shared_library", false)).toBe(false);
  expect(arranca("shared_library", true)).toBe(true);
});

test("the answer of every prediction is one of its options", () => {
  for (const g of [
    guionTipos(),
    guionVersion(),
    guionLibrary(),
    guionCabeceras(),
    guionFallos(),
    guionWhole(),
    guionVisibilidad(),
    guionCambios(),
  ])
    expect(respuestasOk(g)).toBe(true);
});

test("the tipos prediction names the program that stops", () => {
  const p = guionTipos().find((x) => x.predice)!;
  expect(p.predice!.respuesta).toBe("El de la compartida");
});

test("names of a shared library on macOS", () => {
  const n = (v: object) => nombresCompartida("a", "macos", v).real;
  expect(n({})).toBe("liba.dylib");
  expect(n({ version: "1.4.2" })).toBe("liba.1.dylib");
  expect(n({ soversion: "3" })).toBe("liba.3.dylib");
  expect(n({ version: "1.4.2", soversion: "" })).toBe("liba.dylib");
  expect(nombresCompartida("b", "macos", { version: "1.4.2" }).enlaces).toEqual(
    [["libb.dylib", "libb.1.dylib"]],
  );
});

test("names of a shared library on Linux", () => {
  expect(nombresCompartida("motor", "linux", {})).toEqual({
    real: "libmotor.so",
    enlaces: [],
  });
  expect(nombresCompartida("motor", "linux", { version: "1.4.2" })).toEqual({
    real: "libmotor.so.1.4.2",
    enlaces: [
      ["libmotor.so.1", "libmotor.so.1.4.2"],
      ["libmotor.so", "libmotor.so.1"],
    ],
  });
  expect(
    nombresCompartida("motor", "linux", { version: "2.0.0", soversion: "2" })
      .enlaces[0],
  ).toEqual(["libmotor.so.2", "libmotor.so.2.0.0"]);
  expect(nombresCompartida("motor", "linux", { soversion: "3" })).toEqual({
    real: "libmotor.so.3",
    enlaces: [["libmotor.so", "libmotor.so.3"]],
  });
});

test("library() follows default_library, the other two calls do not", () => {
  expect(produce("library", "shared")).toEqual(["compartida"]);
  expect(produce("library", "static")).toEqual(["estática"]);
  expect(produce("library", "both")).toEqual(["compartida", "estática"]);
  expect(produce("static_library", "shared")).toEqual(["estática"]);
  expect(produce("shared_library", "static")).toEqual(["compartida"]);
});

test("without saying anything library() builds the shared one", () => {
  const p = guionLibrary()[0]!;
  expect(p.predice!.respuesta).toBe("compartida");
});

test("a header next to the file is found, one in include/ needs the path", () => {
  const [app, motor, interno] = INCLUDES;
  expect(buscar(app!, []).hallado).toBeUndefined();
  expect(buscar(app!, ["include"]).hallado).toBe("include/motor/motor.hpp");
  expect(buscar(motor!, []).hallado).toBeUndefined();
  expect(buscar(interno!, [], false).hallado).toBe("src/interno.hpp");
});

test("each target receives the include_directories it was given", () => {
  const r = resolverCabeceras({ app: true, motor: false });
  expect(r.map((b) => b.hallado !== undefined)).toEqual([true, false, true]);
  const todo = resolverCabeceras({ app: true, motor: true });
  expect(todo.every((b) => b.hallado !== undefined)).toBe(true);
});

test("every fault falls in the phase the story says", () => {
  expect(FALLOS.map((f) => f.fase)).toEqual([
    "compilar",
    "enlazar",
    "ejecutar",
  ]);
  expect(guionFallos().length).toBe(6);
});

test("link_with copies only what the program needs; link_whole all", () => {
  expect(copiados(BIBLIOTECA_FILTROS, "link_with")).toEqual(["registro.o"]);
  expect(copiados(BIBLIOTECA_FILTROS, "link_whole")).toEqual([
    "registro.o",
    "gris.o",
    "desenfoque.o",
  ]);
  expect(registrados(BIBLIOTECA_FILTROS, "link_with")).toEqual([]);
  expect(registrados(BIBLIOTECA_FILTROS, "link_whole")).toEqual([
    "gris",
    "desenfoque",
  ]);
});

test("an object someone does need is copied even with link_with", () => {
  const objetos = [
    ...BIBLIOTECA_FILTROS,
    { nombre: "azul.o", define: ["azul"], necesita: [], registra: "azul" },
  ];
  expect(copiados(objetos, "link_with", ["filtros", "azul"])).toContain(
    "azul.o",
  );
});

test("hidden exports only what the code marks, and static never leaves", () => {
  expect(exportados("por defecto", [])).toEqual([
    "area",
    "perimetro",
    "auxiliar",
  ]);
  expect(exportados("hidden", ["area"])).toEqual(["area"]);
  expect(exportados("hidden", ["cuadrado"])).toEqual([]);
});

test("what Ninja redoes in the project of the class", () => {
  const cuantos = (c: "cpp" | "hpp" | "bandera") =>
    rehacer(proyectoMotor(), c).sort();
  expect(cuantos("cpp")).toEqual(["app", "libmotor.a", "motor.o"]);
  expect(cuantos("hpp")).toEqual(["app", "app.o", "libmotor.a", "motor.o"]);
  expect(cuantos("bandera")).toEqual(["app", "app.o"]);
});

test("the graph answers the question of each edit", () => {
  const pasos = guionCambios().filter((p) => p.predice);
  expect(pasos.map((p) => p.predice!.respuesta)).toEqual(["3", "4", "2"]);
});
