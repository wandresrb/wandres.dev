import { expect, test } from "bun:test";
import {
  DESENLACES,
  buscar,
  codigoDe,
  cumple,
  findLibrary,
  findProgram,
  guionFallback,
  guionFeature,
  guionFindLibrary,
  guionFindProgram,
  guionFound,
  guionHasHeader,
  guionOverride,
  guionPc,
  guionReproducible,
  guionTraza,
  guionVersion,
  buscarPc,
  comprobarVersion,
  fallbackPorNombre,
  hasHeader,
  visor,
  type Maquina,
  type Pedido,
} from "./meson-dependencias";

const nada: Maquina = { pkgconfig: null, cmake: null, subproyecto: null };
const zlib: Pedido = {
  nombre: "zlib",
  version: ">=1.3",
  requerida: "false",
  fallback: false,
};

test("versions compare by number, not by text", () => {
  expect(cumple("1.3.1", ">=1.3")).toBe(true);
  expect(cumple("1.2.11", ">=1.3")).toBe(false);
  expect(cumple("1.10", ">=1.9")).toBe(true);
  expect(cumple("2.0", "<2.0")).toBe(false);
  expect(cumple("9.9")).toBe(true);
});

test("the three machines of the class", () => {
  const a = buscar({ ...nada, pkgconfig: "1.3.1" }, zlib);
  expect(a.desenlace).toBe("encontrada");
  expect(a.found).toBe(true);
  expect(buscar({ ...nada, pkgconfig: "1.2.11" }, zlib).desenlace).toBe(
    "sigue",
  );
  expect(buscar(nada, zlib).found).toBe(false);
  expect(
    buscar({ ...nada, pkgconfig: "1.2.11" }, { ...zlib, requerida: "true" })
      .desenlace,
  ).toBe("error");
});

test("a version that does not fit lets the search go on", () => {
  const r = buscar({ ...nada, pkgconfig: "1.2.11", cmake: "1.3.1" }, zlib);
  expect(r.via).toBe("CMake");
  expect(r.eslabones.map((e) => e.estado)).toEqual(["rechaza", "encuentra"]);
});

test("a feature decides between the three ends", () => {
  const instalada: Maquina = { ...nada, pkgconfig: "1.3.1" };
  const disabled = buscar(instalada, { ...zlib, requerida: "disabled" });
  expect(disabled.found).toBe(false);
  expect(disabled.eslabones[0]!.estado).toBe("salta");
  expect(buscar(nada, { ...zlib, requerida: "auto" }).desenlace).toBe("sigue");
  expect(buscar(nada, { ...zlib, requerida: "enabled" }).desenlace).toBe(
    "error",
  );
});

test("the fallback only comes in when the system does not give it", () => {
  const fmt: Pedido = {
    nombre: "fmt",
    version: ">=10.0",
    requerida: "true",
    fallback: true,
  };
  expect(
    buscar({ ...nada, pkgconfig: "9.1.0", subproyecto: "10.2.1" }, fmt).via,
  ).toBe("subproyecto");
  expect(
    buscar({ ...nada, pkgconfig: "10.1.1", subproyecto: "10.2.1" }, fmt).via,
  ).toBe("pkg-config");
  expect(buscar(nada, fmt).desenlace).toBe("error");
  expect(buscar({ ...nada, subproyecto: "9.0" }, fmt).desenlace).toBe("error");
});

test("find_library knows the file, and has_headers asks for more", () => {
  expect(findLibrary({ so: true, cabecera: false }, false).found).toBe(true);
  expect(findLibrary({ so: true, cabecera: false }, true).found).toBe(false);
  expect(findLibrary({ so: false, cabecera: true }, true).found).toBe(false);
});

test("find_program stops at the first place that serves", () => {
  const r = findProgram({ maquina: "25.1", path: "3.12.4" }, ">=3.20");
  expect(r.via).toBe("archivo de máquina");
  expect(r.eslabones.length).toBe(2);
  expect(findProgram({ path: "3.12.4" }, ">=3.20").desenlace).toBe("error");
  expect(findProgram({ path: "3.12.4" }, ">=3.20", false).desenlace).toBe(
    "sigue",
  );
});

test("has_header answers with a boolean", () => {
  expect(hasHeader("sys/epoll.h", true).titulo).toBe("Devuelve true");
  expect(hasHeader("sys/event.h", false).found).toBe(false);
  expect(hasHeader("sys/event.h", false).desenlace).toBe("sigue");
});

const GUIONES = [
  guionPc,
  guionTraza,
  guionFound,
  guionVersion,
  guionFeature,
  guionFallback,
  guionOverride,
  guionFindLibrary,
  guionHasHeader,
  guionFindProgram,
  guionReproducible,
];

test("pkg-config reads PKG_CONFIG_PATH before its own folders", () => {
  expect(buscarPc("/usr", "1.3.1", null).via).toBe("pkg-config");
  const lejos = buscarPc("/opt/zlib-1.3", "1.3.1", null);
  expect(lejos.desenlace).toBe("error");
  expect(lejos.eslabones.map((e) => e.nombre)).toContain("CMake");
  const ruta = buscarPc(
    "/opt/zlib-1.3",
    "1.3.1",
    "/opt/zlib-1.3/lib/pkgconfig",
  );
  expect(ruta.found).toBe(true);
  expect(ruta.eslabones.length).toBe(1);
  expect(ruta.nota).toContain("-I/opt/zlib-1.3/include");
  expect(buscarPc("/usr", "1.2.11", null).found).toBe(false);
});

test("a macro without found() breaks the build, not the setup", () => {
  expect(visor(true, true).titulo).toBe("Compila con PNG");
  expect(visor(false, true).titulo).toBe("Compila sin PNG");
  const roto = visor(false, false);
  expect(roto.titulo).toBe("Falla al compilar");
  expect(roto.nota).toContain("meson setup pasó");
  expect(visor(true, false).found).toBe(true);
});

test("a list of versions needs every condition", () => {
  expect(comprobarVersion("1.3.1", [">=1.2", "<2.0"]).found).toBe(true);
  expect(comprobarVersion("1.1.0", [">=1.2", "<2.0"]).desenlace).toBe("error");
  const alta = comprobarVersion("2.0.1", [">=1.2", "<2.0"]);
  expect(alta.found).toBe(false);
  expect(alta.eslabones.map((e) => e.estado)).toEqual(["encuentra", "rechaza"]);
  expect(alta.nota).toContain("need '<2.0', found '2.0.1'");
});

test("a fallback by name needs the subproject to register it", () => {
  expect(fallbackPorNombre(false).desenlace).toBe("error");
  expect(fallbackPorNombre(true).via).toBe("subproyecto");
});

test("find_library knows no version", () => {
  const r = findLibrary({ so: true, cabecera: true }, true);
  expect(r.version).toBeUndefined();
  expect(r.nota).toContain("version()");
});

test("the same range builds with two versions", () => {
  const versiones = guionReproducible()
    .filter((p) => p.final)
    .map((p) => p.resultado.version);
  expect(versiones).toEqual(["1.2.13", "1.3.1"]);
});

test("no step reads a missing closing line", () => {
  for (const guion of GUIONES)
    for (const p of guion()) expect(p.texto).not.toContain("undefined");
});

test("every prediction is answered by the model", () => {
  for (const guion of GUIONES) {
    const pasos = guion();
    for (const p of pasos) {
      expect(p.visibles).toBeLessThanOrEqual(p.resultado.eslabones.length);
      if (p.predice) {
        expect(p.visibles).toBe(0);
        expect(p.final).toBe(false);
        expect(p.predice.opciones).toContain(p.predice.respuesta);
        expect(p.predice.respuesta).toBe(
          p.resultado.titulo ??
            (p.predice.opciones.includes("1.3.1")
              ? (p.resultado.version ?? "")
              : DESENLACES[p.resultado.desenlace]),
        );
      }
    }
    expect(pasos.at(-1)!.final).toBe(true);
    expect(pasos.some((p) => p.predice)).toBe(true);
  }
});

test("the code says what was asked", () => {
  const c = codigoDe({ ...zlib, fallback: true, requerida: "auto" });
  expect(c.join("\n")).toContain("version: '>=1.3'");
  expect(c.join("\n")).toContain("required: get_option('uso')");
  expect(c.join("\n")).toContain("fallback: ['zlib', 'zlib_dep']");
  expect(codigoDe({ ...zlib, requerida: "true" }).join("\n")).not.toContain(
    "required",
  );
});
