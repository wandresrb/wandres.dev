import { describe, expect, test } from "bun:test";
import { mkdirSync, mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import plan from "./fixtures/plan-publicador.json";
import {
  archivosFijados,
  esPublico,
  leerRunners,
  manifestHash,
  planEjercicio,
  versionHash,
} from "../src/lib/ejercicios/version";

const curriculo = join(import.meta.dir, "../src/curriculum");
const runners = leerRunners(curriculo);

describe("versionHash", () => {
  test("vector dorado de la API", () => {
    expect(
      versionHash({
        "problema.yaml": "id: ejemplo\nconceptos: ñ\n",
        "enunciado.es.md": "# Título\n\nTexto con tildes: áéíóú.\n",
        "casos/publicos.json": '{"modo":"session","casos":[]}\n',
        "variantes/b/enunciado.es.md": "Otra superficie\n",
      }),
    ).toBe("5398c596342844e4f2791fd0faa90c06f3e6dacdc41e581170db03efbfc630f4");
  });

  test("vector dorado con código inicial", () => {
    expect(
      versionHash({
        "problema.yaml": "id: ejemplo\n",
        "enunciado.es.md": "Hola\n",
        "casos/publicos.json": '{"modo":"session","casos":[]}\n',
        "inicio/src/lib.rs": "pub fn f() {}\n",
        "variantes/b/inicio/src/lib.rs": "pub fn g() {}\n",
      }),
    ).toBe("cc96357c6cd7c5edc70728aa3fa7e822946bf0751e86007f95ce52beb6962788");
  });
});

describe("esPublico", () => {
  test("acepta y rechaza las rutas del formato", () => {
    for (const ruta of [
      "problema.yaml",
      "enunciado.es.md",
      "casos/publicos.json",
      "casos/prueba.json",
      "variantes/b/enunciado.es.md",
      "inicio/src/lib.rs",
      "variantes/b/inicio/src/lib.rs",
      "variantes/b/casos/publicos.json",
      "tests/public.rs",
      "variantes/b/tests/public.rs",
    ]) {
      expect(esPublico(ruta)).toBe(true);
    }
    for (const ruta of [
      "autor/rust/solucion.rs",
      "casos/ocultos.json",
      "variantes/b/casos/prueba.json",
      "enunciado.md",
      "variantes/B/enunciado.es.md",
      "inicio",
      "inicio/",
      "inicio/../autor/x.rs",
      "inicio/src/a b.rs",
      "tests",
      "tests/",
    ]) {
      expect(esPublico(ruta)).toBe(false);
    }
  });
});

describe("archivosFijados", () => {
  test("fija el runner al final de problema.yaml", () => {
    const dir = mkdtempSync(join(tmpdir(), "ejercicio-"));
    writeFileSync(
      join(dir, "problema.yaml"),
      "id: x\nperfiles: [rust-cargo-v1]",
    );
    writeFileSync(join(dir, "enunciado.es.md"), "hola\n");
    mkdirSync(join(dir, "autor"));
    writeFileSync(join(dir, "autor/solucion.rs"), "secreto\n");
    const archivos = archivosFijados(dir, runners);
    const fijo = runners.get("rust-cargo-v1")!;
    expect([...archivos.keys()]).toEqual(
      expect.arrayContaining(["problema.yaml", "enunciado.es.md"]),
    );
    expect(archivos.size).toBe(2);
    expect(archivos.get("problema.yaml")).toBe(
      `id: x\nperfiles: [rust-cargo-v1]\nrunner: { id: rust-cargo-v1, repo: ${fijo.repo}, commit: ${fijo.commit} }\n`,
    );
  });
});

describe("plan del publicador", () => {
  const ids = Object.keys(plan);

  test("el fixture trae los 179 ejercicios", () => {
    expect(ids.length).toBe(179);
  });

  for (const id of ids) {
    test(id, () => {
      const esperado = plan[id as keyof typeof plan];
      const obtenido = planEjercicio(join(curriculo, "exercises", id), runners);
      expect(obtenido).toEqual(esperado);
      expect(manifestHash(obtenido.partes)).toBe(esperado.manifiesto);
    });
  }
});
