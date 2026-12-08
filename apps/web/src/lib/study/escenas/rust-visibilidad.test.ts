import { describe, expect, test } from "bun:test";
import {
  resolver,
  type ModuloDef,
  type Publicos,
  type Reexporte,
} from "./rust-visibilidad";

const modulos: ModuloDef[] = [
  {
    nombre: "texto",
    items: [
      { tipo: "fn", nombre: "palabras", firma: "" },
      { tipo: "fn", nombre: "normalizar", firma: "" },
    ],
  },
  {
    nombre: "indice",
    items: [{ tipo: "struct", nombre: "Indice", firma: "" }],
  },
];
const reexportes: Reexporte[] = [{ modulo: "indice", item: "Indice" }];
const ver = (publicos: Publicos, camino: string) => {
  const v = resolver("buscador", modulos, reexportes, publicos, camino);
  return v.ok ? "ok" : `${v.codigo}: ${v.mensaje}${v.enLib ? " (lib)" : ""}`;
};

describe("resolver", () => {
  test("da los mismos errores que rustc 1.99", () => {
    const privado = {};
    expect(ver(privado, "buscador::texto::palabras")).toBe(
      "E0603: module `texto` is private",
    );
    expect(ver({ "texto::palabras": true }, "buscador::texto::palabras")).toBe(
      "E0603: module `texto` is private",
    );
    expect(ver({ texto: true }, "buscador::texto::normalizar")).toBe(
      "E0603: function `normalizar` is private",
    );
    expect(ver({ indice: true }, "buscador::indice::Indice")).toBe(
      "E0603: struct `Indice` is private",
    );
    expect(ver(privado, "buscador::Indice")).toBe(
      "E0432: unresolved import `buscador::Indice`",
    );
    expect(
      ver({ "use indice::Indice": true }, "buscador::texto::palabras"),
    ).toBe("E0603: struct `Indice` is private (lib)");
  });

  test("un pub use abre un camino aunque el módulo sea privado", () => {
    const publicos = { "indice::Indice": true, "use indice::Indice": true };
    expect(ver(publicos, "buscador::Indice")).toBe("ok");
    expect(ver(publicos, "buscador::indice::Indice")).toBe(
      "E0603: module `indice` is private",
    );
    expect(ver({ ...publicos, indice: true }, "buscador::indice::Indice")).toBe(
      "ok",
    );
  });
});
