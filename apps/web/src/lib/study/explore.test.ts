import { expect, test } from "bun:test";
import { matches, normalize, searchText } from "./explore";

const card = {
  search: searchText({
    title: "Estructuras de datos",
    areaName: "Matemática y algoritmos",
    description: "Contratos, representaciones e invariantes.",
  }),
  area: "base",
};

test("normalize quita tildes y mayúsculas", () => {
  expect(normalize("Matemática ÁRBOL")).toBe("matematica arbol");
});

test("matches busca sin tildes en título, área y descripción", () => {
  expect(matches(card, "matematica", "todas")).toBe(true);
  expect(matches(card, "Invariantes", "todas")).toBe(true);
  expect(matches(card, "datos contratos", "todas")).toBe(true);
  expect(matches(card, "rust", "todas")).toBe(false);
});

test("matches filtra por área y una búsqueda vacía deja pasar todo", () => {
  expect(matches(card, "", "todas")).toBe(true);
  expect(matches(card, "  ", "base")).toBe(true);
  expect(matches(card, "", "lang")).toBe(false);
});

test("una ruta se encuentra por el nombre de sus subrutas", () => {
  const rust = {
    search: searchText({
      title: "Rust",
      areaName: "Lenguajes",
      description: "Ownership.",
      subrutas: ["Embebidos", "Sistemas distribuidos"],
    }),
    area: "lang",
  };
  expect(matches(rust, "embebidos", "todas")).toBe(true);
  expect(matches(rust, "distribuidos", "lang")).toBe(true);
});
