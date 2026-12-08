import { expect, test } from "bun:test";
import {
  CARPETAS,
  DEFENSAS,
  FALLOS,
  PROGRAMA,
  cazador,
  choque,
  guionCarpetas,
  guionDefensas,
  guionEnlace,
  juzgar,
  linea,
  type IdDefensa,
  COMPILADORES,
  ENTORNO_TEST,
  GUIONES_TABLERO,
  TODAS_GCC,
  banderaLto,
  banderasAviso,
  buscarCompilacion,
  compilarConPch,
  compilarTipo,
  conCache,
  correrSanitizado,
  elegirEstandar,
  gruposUnity,
  juzgarWerror,
  objetivosHerramientas,
  recompilaUnity,
  FUENTES_UNITY,
} from "./meson-cpp-con-meson";

const fase = (id: IdDefensa) => DEFENSAS.find((d) => d.id === id)!.fases;

test("each option reaches the phases the topic says", () => {
  expect(fase("std")).toEqual(["compilar"]);
  expect(fase("w3")).toEqual(["compilar"]);
  expect(fase("werror")).toEqual(["compilar"]);
  expect(fase("ndebug")).toEqual(["compilar"]);
  expect(fase("asan")).toEqual(["compilar", "enlazar"]);
  expect(fase("tsan")).toEqual(["compilar", "enlazar"]);
  expect(fase("lto")).toEqual(["compilar", "enlazar"]);
  expect(fase("lundef")).toEqual(["enlazar"]);
});

test("the warning levels add up as in the topic's table", () => {
  expect(linea({ activas: ["w1"] }).compilar).toContain("-Wall");
  const tres = linea({ activas: ["w3"] }).compilar;
  for (const b of ["-Wall", "-Wextra", "-Wpedantic"]) expect(tres).toContain(b);
});

test("sanitizers travel in one flag, to both lines", () => {
  const l = linea({ activas: ["asan", "ubsan"] });
  expect(l.compilar).toContain("-fsanitize=address,undefined");
  expect(l.enlazar).toContain("-fsanitize=address,undefined");
});

test("nothing active: the program compiles and every fault is silent", () => {
  const j = juzgar({ activas: [] });
  expect(j.detenido).toBeUndefined();
  expect(Object.values(j.fallos).every((e) => e === "calla")).toBe(true);
});

test("a warning warns, and werror stops the compilation", () => {
  expect(juzgar({ activas: ["w1"] }).fallos["sin-inicializar"]).toBe("aviso");
  const j = juzgar({ activas: ["w1", "werror"] });
  expect(j.fallos["sin-inicializar"]).toBe("error");
  expect(j.detenido).toBe("compilar");
  expect(j.fallos["tras-liberar"]).toBe("sin correr");
});

test("cpp_args reaches the objects and not the linker: the link fails", () => {
  const s = { activas: [], cppArgs: ["-fsanitize=address"] };
  const l = linea(s);
  expect(l.compilar).toContain("-fsanitize=address");
  expect(l.enlazar).not.toContain("-fsanitize=address");
  expect(l.faltan).toEqual(["-fsanitize=address"]);
  const j = juzgar(s);
  expect(j.detenido).toBe("enlazar");
  expect(j.fallos["fuera-de-limites"]).toBe("sin correr");
});

test("ASan and TSan do not combine", () => {
  expect(choque({ activas: ["asan", "tsan"] })).toBeDefined();
  expect(choque({ activas: ["ubsan", "asan"] })).toBeUndefined();
  expect(juzgar({ activas: ["asan", "tsan"] }).detenido).toBe("configurar");
});

test("each sanitizer catches what the topic says", () => {
  const f = juzgar({ activas: ["asan"] }).fallos;
  expect(f["fuera-de-limites"]).toBe("cazado");
  expect(f["tras-liberar"]).toBe("cazado");
  expect(f["desborde"]).toBe("calla");
  expect(juzgar({ activas: ["ubsan"] }).fallos["desborde"]).toBe("cazado");
  expect(juzgar({ activas: ["tsan"] }).fallos["carrera"]).toBe("cazado");
  expect(juzgar({ activas: ["lto"] }).fallos["odr"]).toBe("quiza");
});

test("the three folders of the topic are independent configurations", () => {
  expect(CARPETAS.map((c) => c.id)).toEqual([
    "build/",
    "build-asan/",
    "build-rel/",
  ]);
  const rel = linea(CARPETAS[2]!.seleccion);
  expect(rel.compilar).toContain("-O3");
  expect(rel.enlazar).toContain("-flto=auto");
});

test("every prediction's answer is the model's", () => {
  const defensas = guionDefensas();
  const fases = defensas.find((p) => p.predice?.pregunta.includes("línea"))!;
  expect(fases.predice!.respuesta).toBe("las dos");
  const ub = defensas.find((p) => p.predice?.pregunta.includes("undefined"))!;
  expect(ub.predice!.respuesta).toBe(
    FALLOS.find((f) => f.id === "desborde")!.nombre,
  );
  expect(guionEnlace()[0]!.predice!.respuesta).toBe("Al enlazar");
  const carpetas = guionCarpetas().find((p) => p.predice)!;
  expect(carpetas.predice!.opciones).toContain(carpetas.predice!.respuesta);
  for (const g of [defensas, guionEnlace(), guionCarpetas()])
    for (const p of g) {
      for (const l of p.lineas) expect((p.codigo ?? PROGRAMA)[l]).toBeDefined();
      if (p.predice) expect(p.predice.opciones).toContain(p.predice.respuesta);
    }
});

test("a card names who caught its fault", () => {
  expect(cazador({ activas: ["asan"] }, "tras-liberar")).toBe("ASan");
  expect(cazador({ activas: ["w3"] }, "sin-inicializar")).toBeUndefined();
});

const compilador = (id: string) => COMPILADORES.find((c) => c.id === id)!;

test("cpp_std: each compiler takes what Meson lists for it", () => {
  expect(elegirEstandar(compilador("gcc13"), "c++23").banderas).toEqual([
    "-std=c++23",
  ]);
  expect(elegirEstandar(compilador("gcc10"), "c++23").valor).toBeUndefined();
  expect(elegirEstandar(compilador("msvc"), "c++23").valor).toBeUndefined();
  expect(elegirEstandar(compilador("msvc"), "gnu++23").valor).toBeUndefined();
  expect(elegirEstandar(compilador("gcc13"), "gnu++23").banderas).toEqual([
    "-std=gnu++23",
  ]);
});

test("cpp_std: a list falls back from left to right", () => {
  expect(elegirEstandar(compilador("gcc10"), "c++23,c++20").valor).toBe(
    "c++20",
  );
  expect(elegirEstandar(compilador("msvc"), "c++23,c++20").banderas).toEqual([
    "/std:c++20",
    "/permissive-",
  ]);
  expect(elegirEstandar(compilador("gcc13"), "c++26,c++23").valor).toBe(
    "c++23",
  );
  expect(elegirEstandar(compilador("clang18"), "c++26").valor).toBe("c++26");
});

test("warning levels give the flags build.ninja showed", () => {
  expect(banderasAviso("0", "gcc")).toEqual([]);
  expect(banderasAviso("3", "gcc")).toEqual([
    "-Wall",
    "-Winvalid-pch",
    "-Wextra",
    "-Wpedantic",
  ]);
  expect(banderasAviso("everything", "clang")).toEqual(["-Weverything"]);
  expect(TODAS_GCC).toBe(93);
});

test("werror stops on any warning that counts, and is_system silences one", () => {
  const ninja = (c: Parameters<typeof juzgarWerror>[0]) =>
    juzgarWerror(c).find((k) => k.id === "build")!.estado;
  expect(ninja({ werror: false, sistema: false, arreglado: false })).toBe(
    "aviso",
  );
  expect(ninja({ werror: true, sistema: true, arreglado: false })).toBe("mal");
  expect(ninja({ werror: true, sistema: true, arreglado: true })).toBe("bien");
  expect(ninja({ werror: true, sistema: false, arreglado: true })).toBe("mal");
});

test("UBSan only sees instrumented code, and only meson test aborts", () => {
  expect(
    correrSanitizado({ como: "cpp_args", via: "meson test" }).imprime,
  ).toBe(false);
  const directo = correrSanitizado({ como: "b_sanitize", via: "directo" });
  expect(directo.imprime).toBe(true);
  expect(directo.aborta).toBe(false);
  expect(
    correrSanitizado({ como: "b_sanitize", via: "meson test" }).aborta,
  ).toBe(true);
  expect(Object.keys(ENTORNO_TEST)).not.toContain("TSAN_OPTIONS");
});

test("release keeps assert unless b_ndebug says otherwise", () => {
  expect(compilarTipo("release", "false").assert).toBe(true);
  expect(compilarTipo("release", "false").banderas).toEqual([
    "-D_GLIBCXX_ASSERTIONS=1",
    "-O3",
  ]);
  expect(compilarTipo("release", "if-release").banderas).toContain("-DNDEBUG");
  expect(compilarTipo("debug", "if-release").assert).toBe(true);
  expect(compilarTipo("minsize", "false").banderas).toEqual([
    "-D_GLIBCXX_ASSERTIONS=1",
    "-Os",
    "-g",
  ]);
  expect(compilarTipo("plain", "false").banderas).toEqual([
    "-D_GLIBCXX_ASSERTIONS=1",
  ]);
});

test("LTO flags as Meson wrote them", () => {
  expect(banderaLto("gcc")).toBe("-flto=auto");
  expect(banderaLto("gcc", "thin")).toBe("-flto=auto");
  expect(banderaLto("gcc", "default", 4)).toBe("-flto=4");
  expect(banderaLto("clang")).toBe("-flto");
  expect(banderaLto("clang", "thin")).toBe("-flto=thin");
});

test("the cache returns the same input, and only that", () => {
  const cache = new Set<string>();
  const e = { archivo: "a.cpp", contenido: "v1", banderas: "-O0" };
  expect(conCache(cache, [e])[0]!.acierta).toBe(false);
  expect(conCache(cache, [e])[0]!.acierta).toBe(true);
  expect(conCache(cache, [{ ...e, banderas: "-O3" }])[0]!.acierta).toBe(false);
});

test("without the precompiled header, a file that never included vector fails", () => {
  const ninja = (pch: boolean) =>
    compilarConPch(pch, false).find((c) => c.id === "ninja")!.estado;
  expect(ninja(true)).toBe("bien");
  expect(ninja(false)).toBe("mal");
});

test("unity groups of four, as Meson made app-unity0 and app-unity1", () => {
  expect(gruposUnity(FUENTES_UNITY, 4)).toEqual([
    ["main.cpp", "a.cpp", "b.cpp", "c.cpp"],
    ["d.cpp", "e.cpp", "f.cpp"],
  ]);
  expect(recompilaUnity(FUENTES_UNITY, 4, "c.cpp")).toHaveLength(4);
  expect(recompilaUnity(FUENTES_UNITY, 4, "e.cpp")).toHaveLength(3);
});

test("clangd finds build/ and not build-asan/", () => {
  expect(
    buscarCompilacion("proyecto/src/main.cpp", ["proyecto/build"]).encontrado,
  ).toBe("proyecto/build/");
  expect(
    buscarCompilacion("proyecto/src/main.cpp", ["proyecto/build-asan"])
      .encontrado,
  ).toBeUndefined();
  expect(
    objetivosHerramientas({ clangFormat: true, clangTidy: false }),
  ).toEqual(["clang-format", "clang-format-check"]);
});

test("every board chapter: answers come from the model, and lines exist", () => {
  for (const [nombre, guion] of Object.entries(GUIONES_TABLERO)) {
    const pasos = guion();
    expect(pasos.length, nombre).toBeGreaterThan(1);
    expect(
      pasos.some((p) => p.predice),
      nombre,
    ).toBe(true);
    for (const p of pasos) {
      expect(p.cajas.length, nombre).toBeGreaterThan(0);
      for (const l of p.lineas) expect(p.codigo[l], nombre).toBeDefined();
      if (p.predice) expect(p.predice.opciones).toContain(p.predice.respuesta);
    }
  }
  const msvc = GUIONES_TABLERO.estandar()[0]!.predice!;
  expect(msvc.respuesta).toBe("Se detiene al configurar");
  expect(GUIONES_TABLERO.respaldo()[0]!.predice!.respuesta).toBe("-std=c++20");
  expect(GUIONES_TABLERO.objetivos()[0]!.predice!.respuesta).toBe(
    "Solo heredado",
  );
  expect(GUIONES_TABLERO.avisos()[2]!.predice!.respuesta).toBe("-Wpedantic");
  expect(GUIONES_TABLERO.werror()[1]!.predice!.respuesta).toBe(
    "Deja de contar",
  );
  const san = GUIONES_TABLERO.sanitizar();
  expect(san[1]!.predice!.respuesta).toBe("0");
  expect(san[2]!.predice!.respuesta).toBe("FAIL");
  expect(GUIONES_TABLERO.optimizar()[0]!.predice!.respuesta).toBe(
    "Sí, sigue activo",
  );
  expect(GUIONES_TABLERO.lto()[1]!.predice!.respuesta).toBe("-flto=auto");
  expect(GUIONES_TABLERO.cache()[2]!.predice!.respuesta).toBe("0");
  expect(GUIONES_TABLERO.pch()[0]!.predice!.respuesta).toBe("No");
  expect(GUIONES_TABLERO.unity()[1]!.predice!.respuesta).toBe("4");
  expect(GUIONES_TABLERO.editor()[0]!.predice!.respuesta).toBe("No");
});

test("a prediction never shows its answer on stage", () => {
  const san = GUIONES_TABLERO.sanitizar()[1]!;
  expect(san.cajas.find((c) => c.id === "salida")!.valor).toBe("?");
  const opt = GUIONES_TABLERO.optimizar()[0]!;
  expect(opt.cajas.find((c) => c.id === "release")!.valor).toBe("?");
});
