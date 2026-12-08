import { describe, expect, test } from "bun:test";
import { debugDe, parseEntero, type TipoEntero } from "./rust-parse-entero";

const casos: [string, TipoEntero, string][] = [
  ["42", "u32", "Ok(42)"],
  ["+7", "u8", "Ok(7)"],
  ["0042", "i32", "Ok(42)"],
  ["-7", "i32", "Ok(-7)"],
  ["-7", "u32", "Err(ParseIntError { kind: InvalidDigit })"],
  ["-0", "u8", "Err(ParseIntError { kind: InvalidDigit })"],
  [" 42", "i32", "Err(ParseIntError { kind: InvalidDigit })"],
  ["3.5", "u32", "Err(ParseIntError { kind: InvalidDigit })"],
  ["٣", "u32", "Err(ParseIntError { kind: InvalidDigit })"],
  ["", "u8", "Err(ParseIntError { kind: Empty })"],
  ["-", "i32", "Err(ParseIntError { kind: InvalidDigit })"],
  ["+", "u8", "Err(ParseIntError { kind: InvalidDigit })"],
  ["255", "u8", "Ok(255)"],
  ["256", "u8", "Err(ParseIntError { kind: PosOverflow })"],
  ["999a", "u8", "Err(ParseIntError { kind: PosOverflow })"],
  ["4294967296", "u32", "Err(ParseIntError { kind: PosOverflow })"],
  ["-2147483648", "i32", "Ok(-2147483648)"],
  ["-2147483649", "i32", "Err(ParseIntError { kind: NegOverflow })"],
  ["-99999999999", "u8", "Err(ParseIntError { kind: InvalidDigit })"],
];

describe("parseEntero", () => {
  test("devuelve lo mismo que str::parse de Rust 1.99", () => {
    for (const [texto, tipo, esperado] of casos)
      expect([texto, tipo, debugDe(parseEntero(texto, tipo))]).toEqual([
        texto,
        tipo,
        esperado,
      ]);
  });
});
