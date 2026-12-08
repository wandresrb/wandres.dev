import { expect, test } from "bun:test";
import {
  CASOS,
  CONSUMIDORES,
  CRITERIOS,
  EMULADORES,
  QEMU,
  SPECIFIC_SS,
  TRADUCCION,
  aplicarSs,
  camposPunto,
  cambio,
  comprobar,
  configH,
  configurarObra,
  formatear,
  guionAbi,
  guionCasos,
  guionComodines,
  guionComparar,
  guionConjuntos,
  guionFachada,
  guionFormat,
  guionFrenos,
  guionTrampas,
  guionTraducir,
  lineaDe,
  mesonPara,
  ninjaObra,
  FASES,
  FIGURAS_ROTO,
  INICIAL,
  aplicar,
  archivo,
  banderasDe,
  correr,
  evaluar,
  guionMetodo,
  guionMigrar,
  guionOrganizar,
  lectura,
  tamanoPunto,
} from "./meson-proyectos-reales";

test("the figuras project fails in the topic's order, one error at a time", () => {
  const vistos: string[] = [];
  let e = INICIAL;
  for (let s = correr(e); s; s = correr(e)) {
    vistos.push(`${s.fase}:${s.id}`);
    e = aplicar(e, s.id);
  }
  expect(vistos).toEqual([
    "configurar:orden",
    "compilar:incluye",
    "compilar:estandar",
    "ejecutar:abi",
  ]);
});

test("the last fault has no error: only the flags tell", () => {
  const e = { ...INICIAL, orden: true, incluye: true, estandar: true };
  expect(correr(e)!.mensaje).toEqual([]);
  expect(banderasDe(e, "figuras")).toContain("-DFIGURAS_DOBLE");
  expect(banderasDe(e, "demo")).not.toContain("-DFIGURAS_DOBLE");
  expect(tamanoPunto(e, "figuras")).toBe(16);
  expect(tamanoPunto(e, "demo")).toBe(8);
  const arreglado = aplicar(e, "abi");
  expect(tamanoPunto(arreglado, "demo")).toBe(16);
  expect(correr(arreglado)).toBeUndefined();
});

test("a dependency without link_with fails at the linker", () => {
  expect(correr(FIGURAS_ROTO)).toMatchObject({ fase: "enlazar", id: "enlaza" });
});

test("the build file changes with each fix", () => {
  const antes = archivo(INICIAL).map((l) => l.texto);
  expect(antes.indexOf("subdir('demo')")).toBeLessThan(
    antes.findIndex((l) => l.startsWith("figuras_dep")),
  );
  const despues = archivo({
    ...INICIAL,
    orden: true,
    abi: true,
    incluye: true,
  }).map((l) => l.texto);
  expect(despues.indexOf("subdir('demo')")).toBeGreaterThan(
    despues.findIndex((l) => l.startsWith("figuras_dep")),
  );
  expect(despues).toContain("  compile_args: abi,");
});

test("the method walks each fault: phase, then where to look, then the fix", () => {
  const pasos = guionMetodo();
  const preguntas = pasos.flatMap((p) => (p.predice ? [p.predice] : []));
  expect(preguntas.length).toBe(15);
  expect(preguntas[0]!.respuesta).toBe("Configurar");
  expect(preguntas[1]!.respuesta).toBe(FASES[0]!.mirar);
  for (const q of preguntas) expect(q.opciones).toContain(q.respuesta);
  const fases = new Set(pasos.flatMap((p) => (p.fase ? [p.fase] : [])));
  expect(fases.size).toBe(4);
  for (const p of pasos) {
    const lineas = archivo(p.figuras);
    for (const l of p.lineas) expect(lineas[l]).toBeDefined();
  }
});

test("subdir shares one scope: order is part of the program", () => {
  const bien = evaluar(["red", "src", "pruebas"]);
  expect(bien.error).toBeUndefined();
  expect(bien.ambito).toContain("texto_dep");
  const mal = evaluar(["pruebas", "red", "src"]);
  expect(mal.error).toEqual({ carpeta: "pruebas", variable: "texto_dep" });
  expect(mal.ambito).not.toContain("texto_dep");
});

test("deleting the folder silences the symptom and loses the tests", () => {
  const r = evaluar(["red", "src"]);
  expect(r.error).toBeUndefined();
  expect(r.pruebas).toBe(false);
  expect(evaluar(["red", "src", "pruebas"]).pruebas).toBe(true);
});

test("the organize script asks where it stops, and the model answers", () => {
  const pasos = guionOrganizar();
  const q = pasos.find((p) => p.predice)!;
  expect(q.predice!.respuesta).toBe("pruebas/meson.build");
  expect(q.predice!.opciones).toContain(q.predice!.respuesta);
});

test("without a measurable pain the topic says not to migrate", () => {
  expect(lectura(["cmake"]).sinDolor).toBe(true);
  const l = lectura(["dolor", "perfil", "cmake"]);
  expect(l.sinDolor).toBe(false);
  expect(l.favor.length).toBe(2);
  expect(l.contra.length).toBe(1);
  expect(CRITERIOS.every((c) => c.texto.length > 0)).toBe(true);
});

test("the migration script answers from the reading", () => {
  const pasos = guionMigrar();
  const q = pasos.find((p) => p.predice)!;
  expect(q.predice!.opciones).toContain(q.predice!.respuesta);
  expect(q.predice!.respuesta).toContain("dolor");
});

test("every card chapter answers its predictions from its model", () => {
  for (const guion of [
    guionCasos,
    guionFachada,
    guionComodines,
    guionConjuntos,
    guionFormat,
    guionAbi,
    guionComparar,
    guionTrampas,
    guionTraducir,
  ]) {
    const pasos = guion();
    expect(
      pasos.some((p) => p.predice),
      guion.name,
    ).toBe(true);
    for (const p of pasos) {
      if (p.predice) expect(p.predice.opciones).toContain(p.predice.respuesta);
      for (const k of p.activas ?? []) expect(p.codigo[k]).toBeDefined();
      expect(p.columnas.every((c) => c.cartas.length > 0)).toBe(true);
    }
  }
});

test("PostgreSQL adds before it retires, and keeps Autoconf", () => {
  const [pg] = CASOS;
  expect(cambio(pg!.etapas[0]!, pg!.etapas[1]!)).toEqual({
    anade: ["Meson"],
    retira: [],
  });
  expect(cambio(pg!.etapas[1]!, pg!.etapas[2]!).retira).toEqual(["MSVC"]);
  const q = guionCasos().filter((p) => p.predice);
  expect(q.map((p) => p.predice!.respuesta)).toEqual(["Añade Meson", "MSVC"]);
});

test("QEMU's configure hands over to meson setup, and make to ninja", () => {
  expect(QEMU.map((c) => c.llama)).toEqual(["meson setup", "ninja"]);
  const q = guionFachada().find((p) => p.predice)!;
  expect(q.predice!.respuesta).toBe("meson setup");
});

test("an ls at configure time misses a new file; a list does not", () => {
  const disco = ["a.cpp", "b.cpp"];
  const ls = ninjaObra({
    ...configurarObra("ls", disco),
    disco: [...disco, "c.cpp"],
  });
  expect(ls.regenera).toBe(false);
  expect(ls.build).not.toContain("c.cpp");
  const lista = ninjaObra({
    ...configurarObra("lista", disco),
    disco: [...disco, "c.cpp"],
    lista: [...disco, "c.cpp"],
    editado: true,
  });
  expect(lista.regenera).toBe(true);
  expect(lista.build).toContain("c.cpp");
  const q = guionComodines().filter((p) => p.predice);
  expect(q.map((p) => p.predice!.respuesta)).toEqual(["No", "Sí"]);
});

test("a source set keeps the files whose symbol is true, strictly", () => {
  expect(aplicarSs(SPECIFIC_SS, EMULADORES.x86_64!)).toEqual({
    archivos: ["comun.c", "kvm.c", "tcg.c", "x86.c"],
  });
  expect(aplicarSs(SPECIFIC_SS, EMULADORES.aarch64!)).toEqual({
    archivos: ["comun.c", "tcg.c", "arm.c"],
  });
  expect(aplicarSs(SPECIFIC_SS, { CONFIG_KVM: true })).toEqual({
    error: "ERROR: Entry CONFIG_TCG not in configuration dictionary.",
  });
});

test("meson format: one line if it fits, else one per line with a comma", () => {
  expect(formatear("fuentes", ["red.cpp", "main.cpp", "texto.cpp"])).toEqual([
    "fuentes = files('red.cpp', 'main.cpp', 'texto.cpp')",
  ]);
  const largo = formatear("fuentes", [
    "red.cpp",
    "main.cpp",
    "texto.cpp",
    "geometria.cpp",
    "interfaz.cpp",
    "archivo.cpp",
  ]);
  expect(largo[0]).toBe("fuentes = files(");
  expect(largo[1]).toBe("    'red.cpp',");
  expect(largo.at(-1)).toBe(")");
  expect(formatear("f", ["b.c", "a.c"], true)).toEqual([
    "f = files('a.c', 'b.c')",
  ]);
  expect(comprobar(["x"], ["x"])).toBe(0);
  expect(comprobar(["x "], ["x"])).toBe(1);
});

test("the ABI chapter: 16 bytes for the library, 8 for demo", () => {
  const e = { ...INICIAL, orden: true, incluye: true, estandar: true };
  expect(camposPunto(e, "figuras")).toEqual([
    { nombre: "x", desde: 0, hasta: 7 },
    { nombre: "y", desde: 8, hasta: 15 },
  ]);
  expect(camposPunto(e, "demo")[1]).toEqual({
    nombre: "y",
    desde: 4,
    hasta: 7,
  });
  expect(guionAbi().find((p) => p.predice)!.predice!.respuesta).toBe("8");
});

test("copying the flag fixes one user; compile_args fixes them all", () => {
  expect(lineaDe("copiar", "demo").tamano).toBe(16);
  expect(lineaDe("copiar", "otro").tamano).toBe(8);
  for (const o of CONSUMIDORES)
    expect(lineaDe("dependencia", o).tamano).toBe(16);
  expect(guionComparar().find((p) => p.predice)!.predice!.respuesta).toBe("8");
});

test("a number by hand does not follow the option", () => {
  expect(configH(8)).toEqual([
    "#define MAX_HILOS 8",
    "#define MAX_HILOS_A_MANO 4",
  ]);
  expect(guionTrampas().find((p) => p.predice)!.predice!.respuesta).toBe("4");
});

test("from Autotools, CLEANFILES and EXTRA_DIST are no longer needed", () => {
  expect(TRADUCCION.filter((t) => !t.meson).map((t) => t.autotools)).toEqual([
    "CLEANFILES",
    "EXTRA_DIST",
  ]);
  const q = guionTraducir().filter((p) => p.predice);
  expect(q.map((p) => p.predice!.respuesta)).toEqual([
    "configure_file()",
    "Sobra",
  ]);
});

test("with Python 3.9 only the 1.11 series runs", () => {
  expect(mesonPara("3.9")).toBe("1.11");
  expect(mesonPara("3.12")).toBe("1.12");
  expect(mesonPara("3.6")).toBeUndefined();
  const pasos = guionFrenos();
  const q = pasos.find((p) => p.predice)!;
  expect(q.predice!.respuesta).toBe("1.11");
  expect(q.predice!.opciones).toContain(q.predice!.respuesta);
  for (const p of pasos)
    for (const s of p.senales)
      expect(CRITERIOS.some((c) => c.id === s)).toBe(true);
});
