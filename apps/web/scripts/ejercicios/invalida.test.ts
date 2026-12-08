import { describe, expect, test } from "bun:test";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { invalidaGate } from "./invalida";

const H1 = "a".repeat(64);
const H2 = "b".repeat(64);

function problema(invalida: string[] = []) {
  const lista = invalida.length
    ? `invalida:\n${invalida.map((l) => `  - ${l}`).join("\n")}\n`
    : "";
  return `id: ej\nversion: 1\n${lista}`;
}

const CASOS = `{ parte: casos-publicos, hash: ${H1}, motivo: casos-incompletos }`;
const ENUNCIADO = `{ parte: enunciado@b, hash: ${H2}, motivo: enunciado-ambiguo }`;

function repo(inicial: Record<string, string | null>) {
  const root = mkdtempSync(join(tmpdir(), "curriculum-invalida-"));
  const run = (...args: string[]) => {
    const r = Bun.spawnSync(["git", "-C", root, ...args]);
    if (r.exitCode !== 0) throw new Error(r.stderr.toString());
    return r.stdout.toString().trim();
  };
  const escribe = (cambios: Record<string, string | null>) => {
    for (const [path, texto] of Object.entries(cambios)) {
      if (texto === null) rmSync(join(root, path), { force: true });
      else {
        mkdirSync(dirname(join(root, path)), { recursive: true });
        writeFileSync(join(root, path), texto);
      }
    }
    run("add", "-A");
    run("-c", "user.name=t", "-c", "user.email=t@t", "commit", "-qm", "c");
  };
  run("init", "-q");
  escribe({ README: "x", ...inicial });
  const base = run("rev-parse", "HEAD");
  return { root, base, escribe };
}

describe("invalida en problema.yaml", () => {
  test("sin cambios en exercises pasa", () => {
    const r = repo({ "exercises/ej/problema.yaml": problema() });
    r.escribe({ README: "y" });
    expect(invalidaGate(r.base, r.root)).toEqual([]);
  });
  test("una entrada de main que se conserva pasa", () => {
    const r = repo({ "exercises/ej/problema.yaml": problema([CASOS]) });
    r.escribe({ "exercises/ej/problema.yaml": problema([CASOS]) + "x: 1\n" });
    expect(invalidaGate(r.base, r.root)).toEqual([]);
  });
  test("borrar una entrada de main falla", () => {
    const r = repo({
      "exercises/ej/problema.yaml": problema([CASOS, ENUNCIADO]),
    });
    r.escribe({ "exercises/ej/problema.yaml": problema([ENUNCIADO]) });
    const errores = invalidaGate(r.base, r.root);
    expect(errores).toHaveLength(1);
    expect(errores[0]).toContain("casos-publicos");
  });
  test("cambiar el hash de una entrada de main falla", () => {
    const r = repo({ "exercises/ej/problema.yaml": problema([CASOS]) });
    r.escribe({
      "exercises/ej/problema.yaml": problema([CASOS.replace(H1, H2)]),
    });
    expect(invalidaGate(r.base, r.root)[0]).toContain("no se borra");
  });
  test("reordenar o reescribir en bloque la misma entrada pasa", () => {
    const r = repo({
      "exercises/ej/problema.yaml": problema([CASOS, ENUNCIADO]),
    });
    r.escribe({
      "exercises/ej/problema.yaml": problema([ENUNCIADO, CASOS]),
    });
    expect(invalidaGate(r.base, r.root)).toEqual([]);
  });
  test("borrar el problema.yaml con entradas falla", () => {
    const r = repo({ "exercises/ej/problema.yaml": problema([CASOS]) });
    r.escribe({ "exercises/ej/problema.yaml": null });
    expect(invalidaGate(r.base, r.root)).toHaveLength(1);
  });
  test("agregar casos-* sin equivocada falla", () => {
    const r = repo({ "exercises/ej/problema.yaml": problema() });
    r.escribe({ "exercises/ej/problema.yaml": problema([CASOS]) });
    const errores = invalidaGate(r.base, r.root);
    expect(errores).toHaveLength(1);
    expect(errores[0]).toContain("equivocada");
  });
  test("agregar casos-* con una equivocada nueva pasa", () => {
    const r = repo({ "exercises/ej/problema.yaml": problema() });
    r.escribe({
      "exercises/ej/problema.yaml": problema([CASOS]),
      "exercises/ej/autor/rust/equivocadas/mala.rs": "x",
    });
    expect(invalidaGate(r.base, r.root)).toEqual([]);
  });
  test("agregar casos-ocultos de una variante exige equivocada", () => {
    const r = repo({ "exercises/ej/problema.yaml": problema() });
    r.escribe({
      "exercises/ej/problema.yaml": problema([
        `{ parte: casos-ocultos@b, hash: ${H1}, motivo: casos-incompletos }`,
      ]),
    });
    expect(invalidaGate(r.base, r.root)).toHaveLength(1);
  });
  test("una equivocada que ya existía no cuenta", () => {
    const r = repo({
      "exercises/ej/problema.yaml": problema(),
      "exercises/ej/autor/rust/equivocadas/vieja.rs": "x",
    });
    r.escribe({ "exercises/ej/problema.yaml": problema([CASOS]) });
    expect(invalidaGate(r.base, r.root)).toHaveLength(1);
  });
  test("una equivocada de otro ejercicio no cuenta", () => {
    const r = repo({
      "exercises/ej/problema.yaml": problema(),
      "exercises/otro/problema.yaml": problema(),
    });
    r.escribe({
      "exercises/ej/problema.yaml": problema([CASOS]),
      "exercises/otro/autor/rust/equivocadas/mala.rs": "x",
    });
    expect(invalidaGate(r.base, r.root)).toHaveLength(1);
  });
  test("agregar enunciado-ambiguo no exige equivocada", () => {
    const r = repo({ "exercises/ej/problema.yaml": problema() });
    r.escribe({ "exercises/ej/problema.yaml": problema([ENUNCIADO]) });
    expect(invalidaGate(r.base, r.root)).toEqual([]);
  });
  test("un ejercicio nuevo con invalida y equivocada pasa", () => {
    const r = repo({});
    r.escribe({
      "exercises/nuevo/problema.yaml": problema([CASOS]),
      "exercises/nuevo/autor/cpp/equivocadas/mala.hpp": "x",
    });
    expect(invalidaGate(r.base, r.root)).toEqual([]);
  });
});
