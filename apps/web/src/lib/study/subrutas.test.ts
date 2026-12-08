import { expect, test } from "bun:test";
import { parseSubrutas } from "./subrutas";

const yaml = (subrutas: string) =>
  `ruta: rust\npasadas: []\nsubrutas:\n${subrutas}`;

test("lee especialidades y herramientas de la ruta", () => {
  const subrutas = parseSubrutas(
    "rust",
    yaml(
      `  - { id: rust-embebidos, titulo: "Embebidos", tipo: especialidad, estado: planeada, descripcion: "no_std." }\n` +
        `  - { id: rust-tauri, titulo: "Tauri", tipo: herramienta, estado: publicada, ruta: tauri, descripcion: "Escritorio." }`,
    ),
  );
  expect(subrutas.map((s) => [s.id, s.tipo, s.ruta])).toEqual([
    ["rust-embebidos", "especialidad", undefined],
    ["rust-tauri", "herramienta", "tauri"],
  ]);
});

test("una ruta sin subrutas no tiene ninguna", () => {
  expect(parseSubrutas("rust", "ruta: rust\npasadas: []\n")).toEqual([]);
});

test("rechaza una subruta de otra ruta o una especialidad que lleva a otra ruta", () => {
  expect(() =>
    parseSubrutas(
      "rust",
      yaml(
        `  - { id: cpp-x, titulo: "X", tipo: especialidad, estado: planeada, descripcion: "x" }`,
      ),
    ),
  ).toThrow("fuera de la ruta");
  expect(() =>
    parseSubrutas(
      "rust",
      yaml(
        `  - { id: rust-x, titulo: "X", tipo: especialidad, estado: planeada, ruta: tauri, descripcion: "x" }`,
      ),
    ),
  ).toThrow("solo una herramienta");
});
