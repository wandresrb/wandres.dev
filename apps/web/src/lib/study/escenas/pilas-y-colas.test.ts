import { describe, expect, test } from "bun:test";
import {
  ColaArray,
  ColaDosPilas,
  ColaEnlazada,
  EscenaCola,
  Pizarra,
  PilaVector,
  comprobarParentesis,
  evaluarPosfija,
  guionCaso,
  guionCola,
  guionDeshacer,
  guionExtremo,
  guionLimite,
  guionParentesis,
  guionPila,
  guionPosfija,
  guionPromesa,
  guionRecursion,
  guionTrazaLlamadas,
  guionVacia,
  guionVector,
  leerValor,
  medirVaciado,
  pasosMedida,
} from "./pilas-y-colas";

describe("la pila sobre un vector", () => {
  test("the last value in is the first out", () => {
    const p = new PilaVector<number>();
    [1, 2, 3].forEach((x) => p.push(x));
    expect([p.pop(), p.pop(), p.pop()]).toEqual([3, 2, 1]);
  });

  test("a pop leaves the old value in memory, outside the length", () => {
    const p = new PilaVector<number>();
    [5, 8, 2].forEach((x) => p.push(x));
    p.pop();
    expect(p.longitud).toBe(2);
    expect(p.celdas.slice(0, 3)).toEqual([5, 8, 2]);
    p.push(9);
    expect(p.celdas.slice(0, 3)).toEqual([5, 8, 9]);
  });

  test("a full vector doubles and copies every value", () => {
    const p = new PilaVector<number>({ capacidad: 4 });
    [1, 2, 3, 4].forEach((x) => p.push(x));
    expect(p.movimientos).toBe(0);
    p.push(5);
    expect(p.capacidad).toBe(8);
    expect(p.movimientos).toBe(4);
    expect(p.tope()).toBe(5);
  });

  test("the top at position 0 keeps the promise but moves everything", () => {
    const p = new PilaVector<number>({ topeAlInicio: true, capacidad: 8 });
    [1, 2, 3, 4].forEach((x) => p.push(x));
    expect(p.movimientos).toBe(1 + 2 + 3);
    expect(p.vista()).toEqual([1, 2, 3, 4]);
    expect(p.pop()).toBe(4);
    expect(p.movimientos).toBe(6 + 3);
    expect(p.vista()).toEqual([1, 2, 3]);
  });

  test("popping an empty stack gives nothing", () => {
    const p = new PilaVector<number>();
    expect(p.pop()).toBeUndefined();
    expect(p.longitud).toBe(0);
  });

  test("without the check the length goes below zero and reads outside", () => {
    const p = new PilaVector<number>({ sinComprobar: true, fuera: 77 });
    expect(p.pop()).toBe(77);
    expect(p.longitud).toBe(-1);
    p.push(4);
    expect(p.fuera).toBe(4);
    expect(p.longitud).toBe(0);
  });
});

describe("los pasos de la pila", () => {
  test("the script of a stack ends as the stack ends", () => {
    const pasos = guionPila(
      [
        { op: "push", valor: 1 },
        { op: "push", valor: 2 },
        { op: "pop" },
        { op: "push", valor: 3 },
        { op: "pop" },
        { op: "pop" },
      ],
      "",
    );
    expect(pasos.at(-1)!.salida.map((p) => p.valor)).toEqual([2, 3, 1]);
    expect(pasos.at(-1)!.foto.pila).toEqual([]);
  });

  test("the plates are always the cells inside the length", () => {
    for (const paso of guionVector())
      expect(paso.foto.pila).toEqual(
        paso.foto.celdas.slice(0, paso.foto.longitud) as typeof paso.foto.pila,
      );
  });

  test("the class's table of the vector ends with length 1", () => {
    const fin = guionVector().at(-1)!.foto;
    expect(fin.longitud).toBe(1);
    expect(fin.celdas.slice(0, 3).map((c) => c?.valor)).toEqual([5, 8, 9]);
    expect(fin.capacidad).toBe(4);
  });

  test("a question that hides the result is answered by the stage", () => {
    const preguntas = guionPila(
      [{ op: "push", valor: 1 }, { op: "push", valor: 2 }, { op: "pop" }],
      "",
      { predecir: [2] },
    ).filter((p) => p.predice);
    expect(preguntas).toHaveLength(1);
    expect(preguntas[0]).toMatchObject({ ocultar: true, toca: "pieza" });
    const [salio] = preguntas[0]!.salida;
    expect(preguntas[0]!.predice!.respuesta).toBe(salio!.id);
  });

  test("the same operations cost more with the top at position 0", () => {
    const buena = guionExtremo(false).at(-1)!.foto;
    const mala = guionExtremo(true).at(-1)!.foto;
    expect(buena.movimientos).toBe(0);
    expect(mala.movimientos).toBeGreaterThan(0);
    expect(mala.pila).toEqual([]);
  });

  test("undo reverts the most recent change", () => {
    const pasos = guionDeshacer();
    expect(pasos.find((p) => p.fase === "pop")!.documento).toBe("hola mundo");
    expect(pasos.at(-1)!.documento).toBe("hola");
  });

  test("the promise pops down to the asked value", () => {
    const pasos = guionPromesa();
    expect(pasos.some((p) => p.alcance === "todas")).toBe(true);
    expect(pasos.at(-1)!.foto.pila.at(-1)?.valor).toBe(8);
  });

  test("the free stage refuses more than the stage can draw", () => {
    const p = new Pizarra();
    for (let i = 0; i < 8; i++) p.ejecutar({ op: "push", valor: i });
    expect(p.lleno).toBe(true);
  });

  test("free pops on an empty stack say so", () => {
    const p = new Pizarra();
    expect(p.ejecutar({ op: "pop" }).at(-1)!.fase).toBe("vacia");
  });
});

describe("los paréntesis", () => {
  test("well closed text empties the stack", () => {
    const r = comprobarParentesis("([])");
    expect(r.error).toBeUndefined();
    expect(r.pasos.at(-1)!.foto.pila).toEqual([]);
  });

  test("a closing that does not match marks its exact position", () => {
    expect(comprobarParentesis("([)]").error).toEqual({
      tipo: "no-corresponde",
      pos: 2,
    });
  });

  test("a closing too many tries to pop an empty stack", () => {
    expect(comprobarParentesis("())").error).toEqual({ tipo: "sobra", pos: 2 });
  });

  test("an opening left marks where it opened", () => {
    expect(comprobarParentesis("x(()").error).toEqual({
      tipo: "falta",
      pos: 1,
    });
  });

  test("other characters are ignored", () => {
    expect(comprobarParentesis("f(a[1]) + {b}").error).toBeUndefined();
  });

  test("the error of a step is on its step", () => {
    const { pasos } = comprobarParentesis("([)]");
    expect(pasos.at(-1)).toMatchObject({ mal: 2, fase: "no-corresponde" });
  });

  test("the class asks where it breaks, with the character as the answer", () => {
    const preguntas = guionParentesis().filter((p) => p.predice);
    expect(preguntas.map((p) => p.predice!.respuesta)).toEqual([2, 2]);
    for (const p of preguntas) expect(p.toca).toBe("cinta");
  });
});

describe("la posfija", () => {
  test("3 4 2 * + is 11", () => {
    expect(evaluarPosfija("3 4 2 * +").resultado).toBe(11);
  });

  test("the first number out is the right operand", () => {
    expect(evaluarPosfija("8 2 -").resultado).toBe(6);
  });

  test("the stack keeps a single value at the end", () => {
    const fin = evaluarPosfija("3 4 2 * +").pasos.at(-1)!;
    expect(fin.foto.pila.map((p) => p.valor)).toEqual([11]);
  });

  test("an operator without two numbers is an error at that symbol", () => {
    expect(evaluarPosfija("3 +").error).toEqual({ tipo: "falta", pos: 1 });
  });

  test("numbers left over are an error", () => {
    expect(evaluarPosfija("3 4").error?.tipo).toBe("sobra");
  });

  test("text that is not a postfix expression is refused", () => {
    expect(evaluarPosfija("3 x").error?.tipo).toBe("invalida");
  });

  test("the class has its questions", () => {
    expect(guionPosfija().filter((p) => p.predice)).toHaveLength(2);
  });
});

describe("la pila de llamadas", () => {
  test("frames leave in reverse order and the output follows", () => {
    const pasos = guionTrazaLlamadas();
    expect(pasos.at(-1)!.impreso).toEqual(["c", "fin b", "fin a"]);
    expect(pasos.at(-1)!.marcos).toEqual([]);
    expect(pasos.at(-1)!.terminados.map((m) => m.nombre)).toEqual([
      "c()",
      "b()",
      "a()",
    ]);
  });

  test("the factorial runs for real", () => {
    const pasos = guionRecursion(false);
    expect(pasos.at(-1)!.terminados.at(-1)!.devuelve).toBe(24);
    expect(Math.max(...pasos.map((p) => p.marcos.length))).toBe(4);
  });

  test("the first frame out is the deepest one, and the class asks it", () => {
    const pasos = guionRecursion(false);
    const pregunta = pasos.find((p) => p.predice)!;
    expect(pregunta.toca).toBe("marco");
    expect(pregunta.predice!.respuesta).toBe(pregunta.terminados.at(-1)!.id);
  });

  test("without a base case the stack overflows at its limit", () => {
    const fin = guionRecursion(true).at(-1)!;
    expect(fin.desborde).toBe(true);
    expect(fin.marcos.length).toBe(8);
  });
});

describe("sacar de una pila vacía", () => {
  test("returning nothing leaves the stack valid", () => {
    const fin = guionVacia("nada").at(-1)!;
    expect(fin.fase).toBe("vacia");
    expect(fin.foto.longitud).toBe(0);
  });

  test("throwing stops the run on the pop", () => {
    expect(guionVacia("error").at(-1)!.fase).toBe("error");
  });

  test("without a check it reads another datum and then overwrites it", () => {
    const pasos = guionVacia("sin-definir");
    expect(pasos.some((p) => p.foto.longitud === -1)).toBe(true);
    const fin = pasos.at(-1)!.foto;
    expect(fin.fuera?.valor).toBe(4);
    expect(fin.longitud).toBe(0);
  });
});

describe("las colas", () => {
  const llenar = <T>(
    c: { encolar(x: T): void; desencolar(): T | undefined },
    xs: T[],
  ) => {
    xs.forEach((x) => c.encolar(x));
    return xs.map(() => c.desencolar());
  };

  test("the three keep the same promise", () => {
    const xs = [1, 2, 3, 4, 5];
    expect(llenar(new ColaArray<number>(), xs)).toEqual(xs);
    expect(llenar(new ColaDosPilas<number>(), xs)).toEqual(xs);
    expect(llenar(new ColaEnlazada<number>(), xs)).toEqual(xs);
  });

  test("order holds with operations in between", () => {
    const c = new ColaDosPilas<number>();
    c.encolar(1);
    c.encolar(2);
    c.encolar(3);
    expect(c.desencolar()).toBe(1);
    c.encolar(4);
    expect(c.desencolar()).toBe(2);
    expect(c.entrada.vista()).toEqual([4]);
    expect(c.salida.vista()).toEqual([3]);
  });

  test("the array shifts every other value", () => {
    const c = new ColaArray<number>();
    [1, 2, 3].forEach((x) => c.encolar(x));
    c.desencolar();
    expect(c.movimientos).toBe(2);
  });

  test("the list moves nothing and clears its tail with the last node", () => {
    const c = new ColaEnlazada<number>();
    c.encolar(1);
    c.desencolar();
    expect(c.cabeza).toBeNull();
    expect(c.cola).toBeNull();
  });

  test("forgetting the tail loses what is enqueued next", () => {
    const c = new ColaEnlazada<number>({ olvidaCola: true });
    c.encolar(1);
    c.desencolar();
    c.encolar(2);
    expect(c.desencolar()).toBeUndefined();
  });

  test("an empty queue gives nothing", () => {
    expect(new ColaArray<number>().desencolar()).toBeUndefined();
    expect(new ColaDosPilas<number>().desencolar()).toBeUndefined();
    expect(new ColaEnlazada<number>().desencolar()).toBeUndefined();
  });
});

describe("los pasos de la cola", () => {
  test("the same input leaves in opposite orders", () => {
    const fin = guionCola("fifo").at(-1)!;
    expect(fin.foto.tipo).toBe("ambas");
    if (fin.foto.tipo !== "ambas") return;
    expect(fin.salieron.map((p) => p.valor)).toEqual([1, 2, 3, 4]);
    expect(fin.foto.salenPila.map((p) => p.valor)).toEqual([3, 2, 4, 1]);
  });

  test("the naive queue adds n − 1, n − 2, … moves", () => {
    const pasos = guionCola("ingenua");
    expect(pasos.at(-1)!.suma).toEqual([4, 3, 2, 1, 0]);
    expect(pasos.at(-1)!.movimientos).toBe(10);
  });

  test("a value shifts one cell per step, in order", () => {
    const pasos = guionCola("ingenua");
    const corre = pasos.findIndex((p) => p.fase === "corre");
    const antes = pasos[corre - 1]!.foto;
    const despues = pasos[corre]!.foto;
    if (antes.tipo !== "array" || despues.tipo !== "array")
      throw new Error("not an array");
    const valores = (celdas: typeof antes.celdas) =>
      celdas.flatMap((c) => (c ? [c.valor] : []));
    expect(antes.celdas[0]).toBeNull();
    expect(despues.celdas[0]).not.toBeNull();
    expect(valores(despues.celdas)).toEqual(valores(antes.celdas));
  });

  test("two stacks: each value makes four stops at most", () => {
    const fin = guionCola("dos-pilas").at(-1)!;
    expect(fin.salieron.map((p) => p.valor)).toEqual([1, 2, 3, 4]);
    expect(fin.salieron.every((p) => p.vida === 4)).toBe(true);
    expect(fin.movimientos).toBe(16);
    expect(fin.operaciones).toBe(8);
  });

  test("the transfer is one step per value", () => {
    const pasos = guionCola("dos-pilas");
    expect(pasos.filter((p) => p.fase === "vuelca")).toHaveLength(4);
  });

  test("the list moves no value at all", () => {
    const fin = guionCola("enlazada").at(-1)!;
    expect(fin.movimientos).toBe(0);
    if (fin.foto.tipo !== "lista") throw new Error("not a list");
    expect(fin.foto.cabeza).toBeNull();
    expect(fin.foto.cola).toBeNull();
  });

  test("the free queue loses a value when the tail is forgotten", () => {
    const e = new EscenaCola("lista", { olvidaCola: true });
    e.encolar(1);
    e.desencolar();
    e.encolar(2);
    expect(e.desencolar().some((p) => p.perdido)).toBe(true);
  });

  test("the free queue tells when it is empty", () => {
    for (const rep of ["array", "dos-pilas", "lista"] as const)
      expect(new EscenaCola(rep).desencolar().at(-1)!.fase).toBe("vacia");
  });

  test("a queue without a limit runs out of memory; with one it rejects", () => {
    const sin = guionLimite(undefined).at(-1)!;
    const con = guionLimite(4).at(-1)!;
    expect(sin.fase).toBe("agotada");
    expect(con.rechazados).toBeGreaterThan(0);
    if (con.foto.tipo !== "array") throw new Error("not an array");
    expect(con.foto.celdas.length).toBeLessThanOrEqual(4);
  });
});

describe("pila o cola", () => {
  test("undo needs a stack", () => {
    expect(guionCaso("deshacer", "pila").correcta).toBe(true);
    const cola = guionCaso("deshacer", "cola");
    expect(cola.correcta).toBe(false);
    expect(cola.pasos.at(-1)!.documento).toBe("mundo foto");
  });

  test("turns need a queue: the stack leaves the first one waiting", () => {
    expect(guionCaso("turnos", "cola").correcta).toBe(true);
    const pila = guionCaso("turnos", "pila");
    expect(pila.correcta).toBe(false);
    expect(pila.pasos.at(-1)!.salieron.map((p) => p.valor)).not.toContain(
      "Ana",
    );
  });

  test("brackets checked with a queue report a false error", () => {
    expect(guionCaso("parentesis", "pila").correcta).toBe(true);
    expect(guionCaso("parentesis", "cola").correcta).toBe(false);
  });
});

describe("la medida", () => {
  test("emptying the naive queue is the exact sum", () => {
    expect(medirVaciado(100).ingenua).toBe((100 * 99) / 2);
  });

  test("two stacks move each value once", () => {
    expect(medirVaciado(100).dosPilas).toBe(100);
  });

  test("doubling n multiplies the naive cost by about four", () => {
    const a = medirVaciado(400).ingenua;
    const b = medirVaciado(800).ingenua;
    expect(b / a).toBeGreaterThan(3.9);
    expect(b / a).toBeLessThan(4.1);
  });

  test("the steps reveal the points one at a time", () => {
    const { pasos, ns } = pasosMedida(800);
    expect(pasos.at(-1)!.hasta).toBe(ns.length);
    expect(pasos[0]!.hasta).toBe(1);
    expect(pasos.some((p) => p.predice)).toBe(true);
  });

  test("the question does not reveal its own point", () => {
    const { pasos } = pasosMedida(800);
    const i = pasos.findIndex((p) => p.predice);
    expect(pasos[i]!.ocultar).toBe(true);
    expect(pasos[i]!.hasta).toBe(pasos[i - 1]!.hasta + 1);
  });
});

test("a value typed by the student is a short integer or word", () => {
  expect(leerValor(" 42 ")).toBe(42);
  expect(leerValor("gato")).toBe("gato");
  expect(leerValor("")).toBeUndefined();
  expect(leerValor("una palabra")).toBeUndefined();
});
