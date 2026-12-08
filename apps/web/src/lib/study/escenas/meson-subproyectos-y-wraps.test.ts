import { expect, test } from "bun:test";
import {
  BYTES,
  CASOS,
  ESPERADO,
  ETAPAS,
  MODOS,
  PROYECTOS,
  RAIZ,
  WRAP,
  configurar,
  guionModos,
  guionSubproyecto,
  guionWrap,
  guionHash,
  guionVentana,
  guionOpciones,
  guionOverride,
  guionProvide,
  guionParches,
  guionGit,
  guionPromocion,
  guionFmt,
  aceptaDependencies,
  bibliotecaPorDefecto,
  origen,
  porNombre,
  extraer,
  ZLIB_ORIGINAL,
  ZLIB_PARCHE,
  clonar,
  promover,
  cumple,
  RESULTADOS,
  type PasoLamina,
  hashJuguete,
  puedeArgumentosGlobales,
  recorrer,
  valorOpcion,
  type Caso,
} from "./meson-subproyectos-y-wraps";

const base: Caso = {
  modo: "default",
  sistema: false,
  extraido: false,
  enCache: false,
  bytes: BYTES,
};

test("two subprojects that ask for the same third share one copy", () => {
  const { llamadas, carpetas } = configurar(PROYECTOS, RAIZ);
  expect(carpetas).toEqual(["texto", "base", "red"]);
  const aBase = llamadas.filter((l) => l.nombre === "base");
  expect(aBase.map((l) => [l.por, l.primera])).toEqual([
    ["texto", true],
    ["red", false],
  ]);
});

test("only the main project may set global arguments", () => {
  expect(puedeArgumentosGlobales("mi-app", RAIZ)).toBe(true);
  expect(puedeArgumentosGlobales("texto", RAIZ)).toBe(false);
});

test("an option of a subproject is its own, and defaults only count once", () => {
  expect(valorOpcion({ declarado: false, principal: true })).toBe(false);
  expect(valorOpcion({ declarado: false, defaultOptions: true })).toBe(true);
  expect(valorOpcion({ declarado: false, linea: true })).toBe(true);
  expect(
    valorOpcion({ declarado: false, guardado: true, defaultOptions: false }),
  ).toBe(true);
  expect(valorOpcion({ declarado: false, guardado: true, linea: false })).toBe(
    false,
  );
});

test("the chapter on subprojects asks what the model answers", () => {
  const pasos = guionSubproyecto();
  const preguntas = pasos.filter((p) => p.predice);
  expect(preguntas.length).toBe(2);
  for (const p of preguntas)
    expect(p.predice!.opciones).toContain(p.predice!.respuesta);
  expect(preguntas[0]!.predice!.respuesta).toContain("Una");
  expect(pasos.at(-1)!.carpetas).toEqual(["texto", "base", "red"]);
});

test("the toy hash is stable, and any changed byte breaks the check", () => {
  expect(hashJuguete([])).toBe("811c9dc5");
  expect(ESPERADO).toHaveLength(8);
  expect(recorrer(base).fin).toBe("descargado");
  BYTES.forEach((b, k) => {
    const bytes = BYTES.map((x, n) => (n === k ? (b + 1) % 256 : x));
    const r = recorrer({ ...base, bytes });
    expect(r.fin, `byte ${k}`).toBe("hash");
    expect(r.etapas.find((e) => e.id === "comprobar")!.estado).toBe("sucio");
    expect(r.etapas.find((e) => e.id === "extraer")!.estado).toBe("ausente");
  });
});

test("the walk is in the order of the topic, and each mode is what it says", () => {
  expect(recorrer(base).etapas.map((e) => e.id)).toEqual(
    ETAPAS.map((e) => e.id),
  );
  const fin = (c: Partial<Caso>) => recorrer({ ...base, ...c }).fin;
  expect(fin({ sistema: true })).toBe("sistema");
  expect(fin({ extraido: true })).toBe("extraido");
  expect(fin({ modo: "nofallback" })).toBe("sin-reserva");
  expect(fin({ modo: "nofallback", extraido: true })).toBe("sin-reserva");
  expect(fin({ modo: "nofallback", sistema: true })).toBe("sistema");
  expect(fin({ modo: "nodownload" })).toBe("sin-red");
  expect(fin({ modo: "nodownload", extraido: true })).toBe("extraido");
  expect(fin({ modo: "nodownload", enCache: true })).toBe("descargado");
  expect(fin({ modo: "nodownload", sistema: true })).toBe("sistema");
  expect(fin({ modo: "forcefallback", sistema: true })).toBe("descargado");
  expect(fin({ modo: "nopromote" })).toBe("descargado");
  expect(MODOS).toContain("nopromote");
});

test("only a walk that downloads touches the network", () => {
  expect(recorrer(base).red).toBe(true);
  expect(recorrer({ ...base, enCache: true }).red).toBe(false);
  expect(recorrer({ ...base, sistema: true }).red).toBe(false);
  expect(recorrer({ ...base, modo: "nodownload" }).red).toBe(false);
});

test("the wrap chapter walks every stage, and checks lines that exist", () => {
  const pasos = guionWrap();
  expect(pasos.at(-1)!.etapas).toBe(ETAPAS.length);
  expect(pasos.some((p) => p.predice)).toBe(false);
  for (const p of pasos)
    for (const l of p.lineas) expect(WRAP[l]).toBeDefined();
});

test("the hash chapter stops for a byte, then asks", () => {
  const pasos = guionHash();
  const k = pasos.findIndex((p) => p.predice && "byte" in p.predice);
  expect(k).toBeGreaterThan(0);
  const pregunta = pasos[k + 1]!.predice!;
  expect("respuesta" in pregunta && pregunta.respuesta).toContain("detiene");
  for (const p of pasos)
    for (const l of p.lineas) expect(WRAP[l]).toBeDefined();
});

test("every prediction on modes is the model's answer", () => {
  const pasos = guionModos();
  const preguntas = pasos.filter((p) => p.predice);
  expect(preguntas.length).toBe(CASOS.filter((c) => c.pregunta).length);
  for (const p of preguntas) {
    expect(p.predice!.opciones).toContain(p.predice!.respuesta);
    expect(p.mostrar).toBe(false);
  }
});

test("the cache step also stops at the check", () => {
  const ultimo = guionHash().at(-1)!;
  expect(ultimo.cache).toBe(true);
  expect(ultimo.texto).toContain("se comprueba igual");
});

test("a version that does not fit counts as missing", () => {
  expect(cumple("10.2.1", ">=10.0")).toBe(true);
  expect(cumple("9.1.0", ">=10.0")).toBe(false);
  const fin = (sistema: string | null, modo: Caso["modo"] = "default") =>
    recorrer({ ...base, modo, version: { sistema, pide: ">=10.0" } }).fin;
  expect(fin("10.2.1")).toBe("sistema");
  expect(fin("9.1.0")).toBe("descargado");
  expect(fin(null)).toBe("descargado");
  expect(fin("10.2.1", "forcefallback")).toBe("descargado");
  const pasos = guionFmt();
  const preguntas = pasos.filter((p) => p.predice);
  expect(preguntas.map((p) => p.predice!.respuesta)).toEqual([
    RESULTADOS.sistema,
    RESULTADOS.descargado,
    RESULTADOS.descargado,
    RESULTADOS.descargado,
  ]);
  const extraer = recorrer(pasos[3]!.caso).etapas.find(
    (e) => e.id === "extraer",
  );
  expect(extraer!.nota).toBe("fmt-10.2.1/");
});

function bienFormado(pasos: readonly PasoLamina[]) {
  expect(pasos.length).toBeGreaterThan(2);
  expect(pasos.some((p) => p.predice)).toBe(true);
  for (const p of pasos) {
    if (p.predice) expect(p.predice.opciones).toContain(p.predice.respuesta);
    for (const l of p.activas) expect(p.codigo[l]).toBeDefined();
    expect(p.columnas.length).toBeGreaterThan(0);
  }
}

test("every board chapter is well formed", () => {
  for (const g of [
    guionVentana,
    guionOpciones,
    guionOverride,
    guionProvide,
    guionParches,
    guionGit,
    guionPromocion,
  ])
    bienFormado(g());
});

test("dependencies: takes dependency objects only, whatever their name", () => {
  expect(aceptaDependencies("subproyecto")).toBe(false);
  expect(aceptaDependencies("dependencia")).toBe(true);
  expect(aceptaDependencies("biblioteca")).toBe(false);
  const respuestas = guionVentana()
    .filter((p) => p.predice)
    .map((p) => p.predice!.respuesta);
  expect(respuestas).toEqual([
    "Error al configurar",
    "Entra: es un objeto de dependencia",
    "Error al configurar",
  ]);
});

test("a subproject's options are its own, and library() is shared by default", () => {
  expect(bibliotecaPorDefecto()).toBe("shared");
  expect(bibliotecaPorDefecto("static")).toBe("static");
  const respuestas = guionOpciones()
    .filter((p) => p.predice)
    .map((p) => p.predice!.respuesta);
  expect(respuestas).toEqual(["false", "shared", "true"]);
});

test("subproject() always takes the copy; dependency asks the system first", () => {
  expect(origen("subproject", true)).toBe("copia");
  expect(origen("fallback", true)).toBe("sistema");
  expect(origen("fallback", false)).toBe("copia");
  expect(origen("nombre", true)).toBe("sistema");
});

test("a wrap provides by name, if the subproject hands the name over", () => {
  const w = (entrega: "override" | "variable" | "nada") => [
    { archivo: "texto.wrap", provee: ["texto"], entrega },
  ];
  const req = { nombre: "texto", requerida: true };
  expect(porNombre(w("override"), req)).toEqual({
    wrap: "texto.wrap",
    fin: "encontrada",
  });
  expect(porNombre(w("variable"), req).fin).toBe("encontrada");
  expect(porNombre(w("nada"), req).fin).toBe("error");
  expect(porNombre(w("override"), { ...req, nombre: "otra" }).fin).toBe(
    "error",
  );
  expect(porNombre(w("override"), { ...req, requerida: false })).toEqual({
    fin: "sigue",
  });
  expect(
    porNombre(w("override"), {
      ...req,
      requerida: false,
      allowFallback: true,
    }).fin,
  ).toBe("encontrada");
});

test("a patch adds files on top, and only meson.build makes it buildable", () => {
  expect(extraer(ZLIB_ORIGINAL, null).construible).toBe(false);
  const con = extraer(ZLIB_ORIGINAL, ZLIB_PARCHE);
  expect(con.construible).toBe(true);
  expect(con.archivos.filter((a) => a.de === "original").length).toBe(
    ZLIB_ORIGINAL.length,
  );
});

test("a branch moves under a wrap, a commit does not", () => {
  expect(clonar("main", 1)).not.toBe(clonar("main", 3));
  expect(clonar("v1.4.0", 1)).toBe(clonar("v1.4.0", 3));
  expect(clonar("a1f3c07", 3)).toBe("a1f3c07");
  const respuestas = guionGit()
    .filter((p) => p.predice)
    .map((p) => p.predice!.respuesta);
  expect(respuestas).toEqual(["Otro distinto", "El mismo que Ana"]);
});

test("a nested wrap is promoted, yours wins, and nopromote stops", () => {
  expect(promover({ modo: "default", propio: false })).toEqual({
    usa: "c 1.0, de a",
    redireccion: true,
  });
  expect(promover({ modo: "nopromote", propio: false }).usa).toBeNull();
  expect(promover({ modo: "default", propio: true }).usa).toBe("c 2.0, tuyo");
  const respuestas = guionPromocion()
    .filter((p) => p.predice)
    .map((p) => p.predice!.respuesta);
  expect(respuestas).toEqual([
    "Usa el c.wrap de a",
    "Error: no hay c",
    "Usa el tuyo",
  ]);
});
