import { expect, test } from "bun:test";
import { cambiar, comando, destino, LISTAR } from "./flags";

test("builds the upsert for a known flag", () => {
  expect(cambiar("ejemplo", "on")).toContain("VALUES ('ejemplo', 1,");
  expect(cambiar("ejemplo", "off")).toContain("VALUES ('ejemplo', 0,");
  expect(cambiar("ejemplo", "on")).toContain("ON CONFLICT(name) DO UPDATE");
});

test("rejects unknown flags and values", () => {
  expect(() => cambiar("otro", "on")).toThrow("flag desconocido");
  expect(() => cambiar("ejemplo'; DROP TABLE user; --", "on")).toThrow(
    "flag desconocido",
  );
  expect(() => cambiar("ejemplo", "1")).toThrow("valor inválido");
});

test("maps each environment to its D1", () => {
  expect(destino("local")).toEqual(["--local"]);
  expect(destino("staging")).toEqual([
    "--remote",
    "--config",
    "wrangler.preview-migrations.toml",
  ]);
  expect(destino("produccion")).toEqual(["--remote"]);
  expect(() => destino("prod")).toThrow("entorno desconocido");
});

test("parses the commands of the recipes", () => {
  expect(comando(["ver", "staging"])).toEqual({
    sql: LISTAR,
    entorno: "staging",
  });
  expect(comando(["cambiar", "ejemplo", "off", "local"]).entorno).toBe("local");
  expect(() => comando(["cambiar", "ejemplo"])).toThrow("uso:");
});
