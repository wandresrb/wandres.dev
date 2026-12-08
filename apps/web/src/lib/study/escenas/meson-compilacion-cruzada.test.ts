import { expect, test } from "bun:test";
import {
  AARCH64_INI,
  MESON_BUILD,
  configurar,
  desenlacePrueba,
  ejecutar,
  entraEpoll,
  guionArchivo,
  guionCapas,
  guionFallos,
  guionMaquinas,
  guionNative,
  guionNativo,
  guionPkgConfig,
  guionPreguntar,
  guionPreguntas,
  guionTarget,
  configuracion,
  ladoDe,
  FALLOS,
  NATIVOS,
  pkgConfig,
  posiciones,
  leerArchivos,
  precedencia,
  propiedad,
  puedeEjecutar,
  recorrer,
  registrada,
  resolver,
  resultado,
} from "./meson-compilacion-cruzada";

const cruza = { cruzado: true, native: true, wrapper: false };

test("a cross build runs the generator on build and the program on host", () => {
  const [gen, paleta, visor] = recorrer(cruza);
  expect(gen).toMatchObject({
    salida: "gen_paleta",
    programa: "g++",
    corre: "x86-64",
    para: "x86-64",
    resultado: "hecho",
  });
  expect(paleta).toMatchObject({
    programa: "gen_paleta",
    corre: "x86-64",
    resultado: "hecho",
  });
  expect(visor).toMatchObject({
    programa: "g++ de aarch64",
    corre: "x86-64",
    para: "aarch64",
    resultado: "hecho",
  });
});

test("without native and without a wrapper, meson setup stops before compiling", () => {
  const olvido = { ...cruza, native: false };
  expect(configurar(olvido).ok).toBe(false);
  expect(configurar(olvido).error).toContain("An exe_wrapper is needed for");
  const tramos = recorrer(olvido);
  expect(tramos[0]).toMatchObject({
    programa: "g++ de aarch64",
    para: "aarch64",
  });
  expect(tramos.every((t) => t.resultado === "sin correr")).toBe(true);
  expect(resultado(olvido)).toBe("setup");
  expect(configurar({ ...olvido, wrapper: true }).ok).toBe(true);
  expect(configurar(cruza).ok).toBe(true);
});

test("in a native build the missing native sleeps", () => {
  const tramos = recorrer({ cruzado: false, native: false, wrapper: false });
  expect(tramos.map((t) => t.resultado)).toEqual(["hecho", "hecho", "hecho"]);
  expect(tramos.every((t) => t.corre === "x86-64")).toBe(true);
  expect(resultado({ cruzado: false, native: false, wrapper: false })).toBe(
    "ninguno",
  );
});

test("an envelope runs what the laptop alone cannot", () => {
  const tramos = recorrer({ ...cruza, native: false, wrapper: true });
  expect(tramos[1]).toMatchObject({ corre: "aarch64", resultado: "hecho" });
});

test("the machines script asks, and the model answers", () => {
  const pasos = guionMaquinas();
  const preguntas = pasos.filter((p) => p.predice);
  expect(preguntas.length).toBeGreaterThanOrEqual(2);
  expect(preguntas[0]!.predice!.respuesta).toBe(
    resultado({ ...cruza, native: false }),
  );
  expect(preguntas[1]!.predice!.respuesta).toBe("ninguno");
  for (const p of pasos) {
    for (const l of p.lineas) expect(MESON_BUILD[l]).toBeDefined();
    for (const q of [p.predice].filter((x) => x !== undefined))
      expect(q.opciones.map((o) => o.id)).toContain(q.respuesta);
  }
  expect(pasos.at(-1)!.config.cruzado).toBe(false);
});

test("the machine file is read: constants, types and sections", () => {
  const m = leerArchivos(AARCH64_INI);
  expect(m.binaries!["cpp"]).toBe("/usr/bin/aarch64-linux-gnu-g++");
  expect(m.host_machine!["cpu_family"]).toBe("aarch64");
  expect(m.properties!["colores_paleta"]).toBe(256);
  expect(m.properties!["needs_exe_wrapper"]).toBeUndefined();
  expect(m["built-in options"]!["cpp_args"]).toEqual(["-march=armv8-a"]);
});

test("several files are read in order and the last one wins", () => {
  const m = leerArchivos(
    ["[properties]", "colores_paleta = 8", "otra = true"],
    ["[properties]", "colores_paleta = 32"],
  );
  expect(m.properties).toEqual({ colores_paleta: 32, otra: true });
});

test("what the project asks comes from the file", () => {
  const r = resolver(leerArchivos(AARCH64_INI));
  expect(r["host.system"]).toBe("linux");
  expect(r["test"]).toContain("qemu-aarch64-static");
  expect(resolver(undefined)["host.cpu_family"]).toBe("x86_64");
});

test("a property needs its fallback on a build without the file", () => {
  const m = leerArchivos(AARCH64_INI);
  expect(propiedad(m, "colores_paleta", 16)).toBe(256);
  expect(propiedad(undefined, "colores_paleta", 16)).toBe(16);
  expect(propiedad(undefined, "colores_paleta")).toBeUndefined();
});

test("the most explicit source wins", () => {
  expect(precedencia({ proyecto: "c++20" })).toBe("c++20");
  expect(precedencia({ proyecto: "c++20", archivo: "c++23" })).toBe("c++23");
  expect(
    precedencia({ proyecto: "c++20", archivo: "c++23", comandos: "c++17" }),
  ).toBe("c++17");
});

test("what can run here", () => {
  expect(puedeEjecutar({ cruzado: false })).toBe(true);
  expect(puedeEjecutar({ cruzado: true })).toBe(false);
  expect(puedeEjecutar({ cruzado: true, wrapper: true })).toBe(true);
  expect(puedeEjecutar({ cruzado: true, compatibles: true })).toBe(true);
  expect(
    puedeEjecutar({ cruzado: true, compatibles: true, needsExeWrapper: true }),
  ).toBe(false);
});

test("is_cross_build is the wrong question for a test", () => {
  const conQemu = { cruzado: true, wrapper: true };
  expect(registrada("puede", conQemu)).toBe(true);
  expect(registrada("no-cruza", conQemu)).toBe(false);
  expect(registrada("despiste", { cruzado: true })).toBe(true);
  expect(registrada("despiste", { cruzado: false })).toBe(false);
});

test("the file script reveals an answer per line, and asks", () => {
  const pasos = guionArchivo();
  expect(Object.keys(pasos[0]!.respuestas).length).toBe(0);
  const pregunta = pasos.find((p) => p.predice?.respuesta === "16")!;
  expect(pregunta).toBeDefined();
  const ejecutar = pasos.find((p) => p.predice?.respuesta === "no")!;
  expect(ejecutar).toBeDefined();
  for (const p of pasos) {
    for (const l of p.lineas) expect(AARCH64_INI[l]).toBeDefined();
    for (const a of p.activas) expect(p.respuestas[a]).toBeDefined();
  }
});

test("the free stage says what came out", () => {
  expect(ejecutar({ ...cruza, wrapper: true }).prueba).toBe(true);
  expect(ejecutar(cruza)).toMatchObject({ detenido: false, prueba: false });
  expect(ejecutar({ ...cruza, native: false }).detenido).toBe(true);
  expect(ejecutar({ ...cruza, cruzado: false }).prueba).toBe(true);
});

test("the board scripts ask what the model answers, and the cards land there", () => {
  const guiones = {
    fallos: guionFallos(),
    target: guionTarget(),
    preguntar: guionPreguntar(),
    native: guionNative(),
    pkgconfig: guionPkgConfig(),
    capas: guionCapas(),
    nativo: guionNativo(),
    preguntas: guionPreguntas(),
  };
  for (const [nombre, pasos] of Object.entries(guiones)) {
    expect(
      pasos.some((p) => p.predice),
      nombre,
    ).toBe(true);
    for (const [k, p] of pasos.entries()) {
      const zonas = new Set(p.zonas.map((z) => z.id));
      for (const t of p.tarjetas)
        if (t.zona !== null) expect(zonas.has(t.zona), nombre).toBe(true);
      for (const l of p.lineas) expect(p.codigo[l], nombre).toBeDefined();
      if (p.predice)
        expect(
          p.predice.opciones.map((o) => o.id),
          nombre,
        ).toContain(p.predice.respuesta);
      const activa = p.tarjetas.find((t) => t.estado === "activa");
      const siguiente = pasos[k + 1];
      if (p.predice && activa && activa.zona === null && siguiente) {
        const llegada = siguiente.tarjetas.find((t) => t.id === activa.id);
        expect(llegada?.zona, nombre).toBe(p.predice.respuesta);
      }
    }
  }
});

test("what runs during the build is build's, the rest is host's", () => {
  expect(FALLOS.map(ladoDe)).toEqual(["build", "host", "host", "host"]);
  expect(NATIVOS.map(ladoDe)).toEqual([
    "build",
    "host",
    "host",
    "build",
    "host",
  ]);
});

test("build, host and target move with whoever compiles", () => {
  const cadena = ["Linux", "Windows", "MIPS"];
  expect(posiciones(cadena)).toEqual({
    build: "Linux",
    host: "Windows",
    target: "MIPS",
  });
  expect(posiciones(cadena, 1)).toEqual({
    build: "Windows",
    host: "MIPS",
    target: undefined,
  });
});

test("asking build_machine breaks silently from a Mac", () => {
  expect(entraEpoll("build_machine", "linux-placa")).toBe(true);
  expect(entraEpoll("build_machine", "mac-placa")).toBe(false);
  expect(entraEpoll("host_machine", "mac-placa")).toBe(true);
});

test("pkg-config needs both properties to read the placa", () => {
  expect(pkgConfig({})).toMatchObject({ pc: "build", sirve: false });
  expect(pkgConfig({ libdir: true })).toMatchObject({
    pc: "host",
    cflags: "-I/usr/include",
    sirve: false,
  });
  expect(pkgConfig({ libdir: true, sysRoot: true })).toMatchObject({
    cflags: "-I/opt/placa/raiz/usr/include",
    sirve: true,
  });
});

test("a native file keeps the build native", () => {
  expect(configuracion({ nativo: true })).toMatchObject({
    cruzado: false,
    host: "clang++-21",
  });
  expect(configuracion({ nativo: true, cruzado: true })).toMatchObject({
    cruzado: true,
    build: "clang++-21",
    host: "aarch64-linux-gnu-g++",
  });
});

test("the right question guards a test; the wrong ones skip or lose it", () => {
  expect(desenlacePrueba("puede", { cruzado: true, wrapper: true })).toBe(
    "corre",
  );
  expect(desenlacePrueba("puede", { cruzado: true })).toBe("sin prueba");
  expect(desenlacePrueba("no-cruza", { cruzado: true, wrapper: true })).toBe(
    "sin prueba, podía correr",
  );
  expect(desenlacePrueba("despiste", { cruzado: true })).toBe("SKIP");
});
