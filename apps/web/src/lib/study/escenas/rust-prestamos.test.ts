import { describe, expect, test } from "bun:test";
import { choque, lugares, mover, vidas, type Linea } from "./rust-prestamos";

const declarar: Linea = { codigo: 'let mut s = String::from("hola");' };
const crearR: Linea = {
  codigo: "let r = &s;",
  presta: [{ ref: "r", modo: "lee", texto: "&s" }],
};
const usarR: Linea = {
  codigo: 'println!("{r}");',
  usa: [{ ref: "r", texto: "r" }],
  movible: true,
};
const crecer: Linea = {
  codigo: 's.push_str(" mundo");',
  dueno: { modo: "escribe", texto: "s.push_str" },
};
const leerS: Linea = {
  codigo: 'println!("{s}");',
  dueno: { modo: "lee", texto: "s" },
};

describe("vidas", () => {
  test("un préstamo vive hasta su último uso", () => {
    expect(vidas([declarar, crearR, usarR, crecer, leerS])).toEqual([
      { ref: "r", modo: "lee", desde: 1, hasta: 2 },
    ]);
  });
  test("un préstamo sin uso vive solo en su línea", () => {
    const llamada: Linea = {
      codigo: "let n = largo(&s);",
      presta: [{ ref: "&s", modo: "lee", texto: "&s" }],
    };
    expect(vidas([declarar, llamada, crecer])).toEqual([
      { ref: "&s", modo: "lee", desde: 1, hasta: 1 },
    ]);
  });
});

describe("choque", () => {
  test("leer antes de escribir compila", () => {
    expect(choque([declarar, crearR, usarR, crecer, leerS])).toBeUndefined();
  });
  test("escribir mientras otro lee es E0502 en la línea que escribe", () => {
    const c = choque([declarar, crearR, crecer, usarR, leerS]);
    expect(c).toMatchObject({
      linea: 2,
      codigo: "E0502",
      con: { ref: "r", hasta: 3 },
    });
  });
  test("dos préstamos para escribir a la vez son E0499", () => {
    const a: Linea = {
      codigo: "let a = &mut s;",
      presta: [{ ref: "a", modo: "escribe", texto: "&mut s" }],
    };
    const b: Linea = {
      codigo: "let b = &mut s;",
      presta: [{ ref: "b", modo: "escribe", texto: "&mut s" }],
    };
    const usaA: Linea = {
      codigo: 'a.push_str("!");',
      usa: [{ ref: "a", texto: "a" }],
    };
    const usaB: Linea = {
      codigo: 'b.push_str("?");',
      usa: [{ ref: "b", texto: "b" }],
    };
    expect(choque([declarar, a, b, usaA, usaB])).toMatchObject({
      linea: 2,
      codigo: "E0499",
    });
    expect(choque([declarar, a, usaA, b, usaB, leerS])).toBeUndefined();
  });
  test("muchos que leen no chocan", () => {
    const a: Linea = {
      codigo: "let a = &s;",
      presta: [{ ref: "a", modo: "lee", texto: "&s" }],
    };
    const b: Linea = {
      codigo: "let b = &s;",
      presta: [{ ref: "b", modo: "lee", texto: "&s" }],
    };
    const usa: Linea = {
      codigo: 'println!("{a} y {b}");',
      usa: [
        { ref: "a", texto: "a" },
        { ref: "b", texto: "b" },
      ],
    };
    expect(choque([declarar, a, b, usa])).toBeUndefined();
  });
  test("prestar para escribir y para leer en la misma llamada es E0502", () => {
    const llamada: Linea = {
      codigo: "repetir_en(&mut eco, &eco);",
      presta: [
        { ref: "destino", modo: "escribe", texto: "&mut eco" },
        { ref: "origen", modo: "lee", texto: "&eco" },
      ],
    };
    expect(choque([declarar, llamada])).toMatchObject({
      linea: 1,
      texto: "&eco",
      codigo: "E0502",
    });
  });
  test("el dueño no puede leer mientras hay un &mut vivo", () => {
    const r: Linea = {
      codigo: "let r = &mut s;",
      presta: [{ ref: "r", modo: "escribe", texto: "&mut s" }],
    };
    const usa: Linea = {
      codigo: 'r.push_str("!");',
      usa: [{ ref: "r", texto: "r" }],
    };
    expect(choque([declarar, r, leerS, usa])).toMatchObject({
      linea: 2,
      codigo: "E0502",
    });
    expect(choque([declarar, r, usa, leerS])).toBeUndefined();
  });
});

describe("lugares", () => {
  test("la línea que usa r no sube por encima de donde nace r", () => {
    expect(lugares([declarar, crearR, usarR, crecer, leerS], 2)).toEqual([
      2, 3, 4,
    ]);
  });
  test("mover la deja en su nuevo lugar", () => {
    expect(mover(["a", "b", "c", "d"], 1, 3)).toEqual(["a", "c", "d", "b"]);
  });
});
