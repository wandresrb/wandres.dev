import { describe, expect, test } from "bun:test";
import { normalizar, problemasDelEjercicio, revisar } from "./analisis";

describe("normalizar", () => {
  test("quita espacios salvo entre dos palabras", () => {
    expect(normalizar("let  mut x =\n  5 ;")).toBe("let mut x=5;");
    expect(normalizar("fn main ( ) {\n}")).toBe("fn main(){}");
  });

  test("quita comentarios de línea y de bloque, también anidados", () => {
    expect(normalizar("let x = 1; // uno\nlet y = 2;")).toBe(
      "let x=1;let y=2;",
    );
    expect(normalizar("let /* a /* b */ c */ x = 1;")).toBe("let x=1;");
  });

  test("respeta el texto de las cadenas", () => {
    expect(normalizar('println!("a  // b");')).toBe('println!("a  // b");');
    expect(normalizar('let s = "di \\"hola\\"" ;')).toBe(
      'let s="di \\"hola\\"";',
    );
  });

  test("separa palabras que quedaron juntas tras un comentario", () => {
    expect(normalizar("let/* */x = 1;")).toBe("let x=1;");
  });
});

describe("revisar", () => {
  const reglas = [
    { contiene: "let t = s;", mensaje: "Falta mover s a t." },
    { contiene: "___", ausente: true, mensaje: "Todavía queda el hueco." },
  ];

  test("pasa con cualquier espaciado", () => {
    expect(revisar("let t=s;", reglas)).toEqual({ bien: true });
    expect(revisar("let   t =\n s ;", reglas)).toEqual({ bien: true });
  });

  test("devuelve el mensaje de la primera regla que falla", () => {
    expect(revisar("let t = ___;", reglas)).toEqual({
      bien: false,
      mensaje: "Falta mover s a t.",
    });
  });

  test("una regla ausente falla si el texto aparece", () => {
    expect(revisar("let t = s; ___", reglas)).toEqual({
      bien: false,
      mensaje: "Todavía queda el hueco.",
    });
  });

  test("un comentario no cuenta como código", () => {
    expect(revisar("// let t = s;", reglas).bien).toBe(false);
  });

  test("una lista de alternativas pasa si aparece cualquiera", () => {
    const crear = [
      {
        contiene: ['String::from("hola")', '"hola".to_string()'],
        mensaje: "Falta crear el String.",
      },
    ];
    expect(revisar('let m = String::from( "hola" );', crear).bien).toBe(true);
    expect(revisar('let m = "hola".to_string();', crear).bien).toBe(true);
    expect(revisar('let m = "hola";', crear)).toEqual({
      bien: false,
      mensaje: "Falta crear el String.",
    });
  });

  test("una lista ausente falla si aparece cualquiera", () => {
    const sinCopia = [
      {
        contiene: ["clone()", "to_owned()"],
        ausente: true,
        mensaje: "Sin copias.",
      },
    ];
    expect(revisar("let t = s;", sinCopia).bien).toBe(true);
    expect(revisar("let t = s.to_owned();", sinCopia).bien).toBe(false);
  });
});

describe("problemasDelEjercicio", () => {
  const base = {
    inicio: "let t = ___;",
    solucion: "let t = s;",
    reglas: [{ contiene: "let t = s;", mensaje: "Falta mover s a t." }],
  };

  test("un ejercicio bien armado no tiene problemas", () => {
    expect(problemasDelEjercicio(base)).toEqual([]);
  });

  test("avisa si la solución no pasa o si el inicio ya pasa", () => {
    expect(
      problemasDelEjercicio({ ...base, solucion: "let t = x;" }),
    ).toHaveLength(1);
    expect(
      problemasDelEjercicio({ ...base, inicio: "let t = s;" }),
    ).toHaveLength(1);
  });

  test("avisa de alternativas vacías", () => {
    expect(
      problemasDelEjercicio({
        ...base,
        reglas: [{ contiene: [], mensaje: "x" }],
      }),
    ).toEqual(["La regla 1 tiene una alternativa vacía."]);
    expect(
      problemasDelEjercicio({
        ...base,
        reglas: [{ contiene: ["let t = s;", " // nada"], mensaje: "x" }],
      }),
    ).toEqual(["La regla 1 tiene una alternativa vacía."]);
  });
});
