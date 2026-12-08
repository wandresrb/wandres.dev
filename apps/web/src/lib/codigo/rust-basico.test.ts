import { describe, expect, test } from "bun:test";
import { ejecutar, salidaDeRustc } from "./rust-basico";

const ticket = `fn main() {
    let placa = "KXT-482";
    let tarifa = 3000;
    let horas = 4;
    let total = tarifa * horas;
    println!("Placa: {placa}");
    println!("Horas: {horas}");
    println!("A pagar: {total}");
}`;

describe("ejecutar", () => {
  test("corre let, println! y cuentas con enteros", () => {
    expect(ejecutar(ticket)).toEqual({
      compila: true,
      salida: ["Placa: KXT-482", "Horas: 4", "A pagar: 12000"],
    });
  });

  test("respeta la precedencia, los paréntesis y {} con argumentos", () => {
    const r = ejecutar(`fn main() {
    let a = 2 + 3 * 4;
    println!("{} {}", a, (2 + 3) * 4);
    print!("sin salto");
    println!(" {{a}}");
}`);
    expect(r).toEqual({ compila: true, salida: ["14 20", "sin salto {a}"] });
  });

  test("let mut deja cambiar la variable", () => {
    const r = ejecutar(`fn main() {
    let mut puntos = 10;
    puntos = puntos + 5;
    puntos += 1;
    println!("Puntos: {puntos}");
}`);
    expect(r).toEqual({ compila: true, salida: ["Puntos: 16"] });
  });

  test("un nombre que no existe es E0425 con la sugerencia de rustc", () => {
    const r = ejecutar(`fn main() {
    let turno = 41;
    println!("Siguiente: {trno}");
}`);
    expect(r.compila).toBe(false);
    if (r.compila !== false) return;
    expect(r.errores).toEqual([
      {
        codigo: "E0425",
        mensaje: "cannot find value `trno` in this scope",
        linea: 3,
        columna: 27,
        largo: 4,
        etiqueta: undefined,
        ayuda: "a local variable with a similar name exists: `turno`",
      },
    ]);
  });

  test("asignar a una variable sin mut es E0384, y solo si no hay E0425", () => {
    const solo = ejecutar(`fn main() {
    let total = 3;
    total = total + 1;
    println!("{total}");
}`);
    expect(solo.compila === false && solo.errores.map((e) => e.codigo)).toEqual(
      ["E0384"],
    );
    const ambos = ejecutar(`fn main() {
    let turno = 41;
    turno = turno + 1;
    println!("{trno}");
}`);
    expect(
      ambos.compila === false && ambos.errores.map((e) => e.codigo),
    ).toEqual(["E0425"]);
  });

  test("sumar un texto y un número no compila", () => {
    const r = ejecutar(`fn main() {
    let a = "4";
    let b = a + 1;
}`);
    expect(r.compila === false && r.errores[0]?.codigo).toBe("E0369");
  });

  test("sustituye literales enteros y textos, no lo que está dentro de un texto", () => {
    const r = ejecutar(ticket, {
      enteros: { "3000": 2500, "4": 3 },
      textos: { "KXT-482": "MBR-115" },
    });
    expect(r).toEqual({
      compila: true,
      salida: ["Placa: MBR-115", "Horas: 3", "A pagar: 7500"],
    });
    const fijo = ejecutar(
      `fn main() {
    println!("A pagar: 12000");
}`,
      { enteros: { "3000": 2500 } },
    );
    expect(fijo).toEqual({ compila: true, salida: ["A pagar: 12000"] });
  });

  test("dividir por cero y el desborde de i32 hacen panic", () => {
    const cero = ejecutar(`fn main() {
    println!("antes");
    let a = 1 / 0;
}`);
    expect(cero.compila && cero.salida).toEqual(["antes"]);
    expect(cero.compila && cero.panico).toContain("attempt to divide by zero");
    const grande = ejecutar(`fn main() {
    let a = 2000000000 * 2;
}`);
    expect(grande.compila && grande.panico).toContain("multiply with overflow");
    const ancho = ejecutar(`fn main() {
    let a: i64 = 2000000000 * 2;
    println!("{a}");
}`);
    expect(ancho).toEqual({ compila: true, salida: ["4000000000"] });
  });

  test("un error de sintaxis no compila, como en rustc", () => {
    const r = ejecutar(`fn main() {
    let a = 1
    println!("{a}");
}`);
    expect(r.compila === false && r.errores[0]).toMatchObject({
      codigo: "",
      mensaje: "expected `;`, found `println`",
      linea: 3,
    });
    const comillas = ejecutar(`fn main() {
    println!("hola);
}`);
    expect(comillas.compila === false && comillas.errores[0]?.codigo).toBe(
      "E0765",
    );
  });

  test("lo que la clase no enseña se reporta sin inventar un error de rustc", () => {
    const r = ejecutar(`fn main() {
    if true { println!("x"); }
}`);
    expect(r.compila).toBeNull();
    expect(ejecutar("fn doble() {}\nfn main() {}").compila).toBeNull();
    const sinMain = ejecutar("fn otra() {}");
    expect(sinMain.compila === false && sinMain.errores[0]?.codigo).toBe(
      "E0601",
    );
  });
});

describe("salidaDeRustc", () => {
  test("arma el bloque de error como rustc", () => {
    const codigo = `fn main() {
    let turno = 41;
    println!("Siguiente: {trno}");
}`;
    const r = ejecutar(codigo);
    if (r.compila !== false) throw new Error("debía fallar");
    expect(salidaDeRustc(codigo, r.errores)).toEqual([
      "error[E0425]: cannot find value `trno` in this scope",
      " --> src/main.rs:3:27",
      "  |",
      '3 |     println!("Siguiente: {trno}");',
      "  |                           ^^^^ help: a local variable with a similar name exists: `turno`",
      "",
      "error: could not compile due to 1 previous error",
    ]);
  });
});
