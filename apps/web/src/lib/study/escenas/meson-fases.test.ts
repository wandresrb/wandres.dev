import { expect, test } from "bun:test";
import {
  CAMBIOS,
  MESON_BUILD,
  configurar,
  guion,
  montado,
  probar,
  taller,
} from "./meson-fases";

test("configuring decides and compiling obeys: setup builds nothing", () => {
  const { d } = montado();
  expect(d.contenido()).toContain("build.ninja");
  expect(d.contenido()).not.toContain("saludo");
  const r = d.compilar();
  expect(r.reconfiguro).toBe(false);
  expect(r.comandos.length).toBe(3);
  expect(d.contenido()).toContain("saludo");
  expect(d.compilar().comandos).toEqual([]);
});

test("each row of the table is what the model does", () => {
  const salidas = Object.fromEntries(CAMBIOS.map((c) => [c.id, probar(c)]));
  expect(salidas).toEqual({
    fuente: "compilar",
    cabecera: "compilar",
    "sin-listar": "nada",
    listar: "reconfigura",
    opciones: "nada",
    cxx: "otro-directorio",
  });
});

test("a source recompiles one object, a header everyone who includes it", () => {
  const uno = montado();
  uno.d.compilar();
  uno.p.tocar("saludo.cpp");
  expect(uno.d.compilar().comandos.length).toBe(2);
  const dos = montado();
  dos.d.compilar();
  dos.p.tocar("saludo.hpp");
  expect(dos.d.compilar().comandos.length).toBe(3);
});

test("default_options reconfigures, and the stored value does not move", () => {
  const { p, d } = montado();
  d.compilar();
  p.cambiarDefault("c++20");
  const r = d.compilar();
  expect(r.reconfiguro).toBe(true);
  expect(r.comandos).toEqual([]);
  expect(d.std).toBe("c++23");
  expect(d.opcion("cpp_std", "c++20")).toBe(true);
  expect(d.compilar().comandos.length).toBe(3);
});

test("CXX is read when configuring, and only a new directory sees it", () => {
  const { p, d } = montado();
  d.compilar();
  p.cxx = "clang++";
  expect(d.compilar().comandos).toEqual([]);
  expect(d.cxx).toBe("c++");
  const nuevo = configurar(p, "build-clang");
  expect(nuevo.cxx).toBe("clang++");
  expect(nuevo.compilar().comandos[0]).toContain("clang++");
});

test("two directories on one tree do not step on each other", () => {
  const { p } = montado();
  const debug = configurar(p, "build-debug", "debug");
  const release = configurar(p, "build-release", "release");
  debug.compilar();
  release.compilar();
  p.tocar("saludo.cpp");
  expect(debug.compilar().comandos.length).toBe(2);
  expect(debug.compilar().comandos).toEqual([]);
  const enLaOtra = release.compilar().comandos;
  expect(enLaOtra.length).toBe(2);
  expect(enLaOtra[0]).toContain("-O3");
});

test("the changes chapter asks first, and the model holds the answer", () => {
  const pasos = guion("cambios");
  const preguntas = pasos.filter((p) => p.predice);
  expect(preguntas.length).toBe(CAMBIOS.length);
  preguntas.forEach((p, i) =>
    expect(p.predice!.respuesta).toBe(probar(CAMBIOS[i]!)),
  );
});

test("a failure belongs to the phase that ran it", () => {
  const preguntas = guion("fallo").filter((p) => p.predice);
  expect(preguntas.map((p) => p.predice!.respuesta)).toEqual([
    "configurar",
    "configurar",
    "compilar",
    "compilar",
  ]);
});

test("the history makes the split appear with Autotools", () => {
  const pasos = guion("historia");
  const decide = (nombre: string) =>
    pasos.find((p) => p.herramienta === nombre)!.vista.decide;
  expect(decide("Make")).toBeUndefined();
  expect(decide("Autotools")?.nombre).toBe("./configure");
  expect(decide("Meson")?.nombre).toBe("meson setup");
});

test("every scripted line exists", () => {
  for (const c of [
    "historia",
    "fases",
    "cambios",
    "directorios",
    "fallo",
  ] as const)
    for (const p of guion(c))
      for (const l of p.lineas) expect(p.codigo[l]).toBeDefined();
  expect(MESON_BUILD.length).toBeGreaterThan(3);
});

test("the free stage starts compiled", () => {
  const t = taller();
  expect(t.d.compilar().comandos).toEqual([]);
});
