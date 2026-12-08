import { describe, expect, test } from "bun:test";
import {
  DESTINO,
  ORIGEN,
  RED,
  TURNOS,
  alcanzables,
  altoRed,
  arcosVivos,
  asignacionDe,
  avanzarMano,
  claveDe,
  colocarRed,
  contarCaminos,
  corteDe,
  cortes,
  cuelloDe,
  diamante,
  empujar,
  flujoDe,
  flujoMaximo,
  leerRed,
  leerTurnos,
  redDeTurnos,
  residualDe,
  revisar,
  trazarCapacidad,
  trazarCertificado,
  trazarConstruir,
  trazarCosto,
  trazarCota,
  trazarFord,
  trazarReasigna,
  trazarReglas,
  trazarVoraz,
  trazarVorazTurnos,
  valorDe,
} from "./flujo-maximo";
import type { Grafo } from "./alg-grafo";

const red = (texto: string) => {
  const l = leerRed(texto);
  if (!l.ok) throw new Error(l.error);
  return l.grafo;
};

const caminosDe = (g: Grafo, ...o: Parameters<typeof trazarFord>[1][]) =>
  trazarFord(g, o[0])
    .filter((p) => p.fase === "aplica")
    .map((p) => p.camino.join(""));

function azar(semilla: number) {
  let x = semilla;
  return (n: number) => {
    x = (x * 1103515245 + 12345) % 2147483648;
    return x % n;
  };
}

function redAlAzar(semilla: number): Grafo {
  const r = azar(semilla);
  const nombres = ["s", "a", "b", "c", "d", "t"];
  const tramos: string[] = [];
  for (const u of nombres)
    for (const v of nombres)
      if (u !== v && u !== "t" && v !== "s" && r(3) > 0)
        tramos.push(`${u}->${v} ${1 + r(9)}`);
  const lleno = [...tramos, "s->a 1", "a->t 1"]
    .filter(
      (x, k, l) => l.findIndex((y) => y.slice(0, 4) === x.slice(0, 4)) === k,
    )
    .slice(0, 12);
  return red(lleno.join(", "));
}

describe("the lesson's network", () => {
  test("the wrong order finds the three paths of the table", () => {
    const filas = trazarFord(RED).at(-1)!.filas;
    expect(filas.map((f) => f.camino.join(" → "))).toEqual([
      "s → a → b → t",
      "s → a → t",
      "s → b → a → t",
    ]);
    expect(filas.map((f) => f.cuello)).toEqual([2, 1, 1]);
    expect(filas.map((f) => f.valor)).toEqual([2, 3, 4]);
    expect(filas[2]!.retrocede).toBe(true);
  });

  test("breadth first needs two paths and no way back", () => {
    expect(caminosDe(RED, { busqueda: "anchura" })).toEqual(["sat", "sbt"]);
    expect(trazarFord(RED, { busqueda: "anchura" }).at(-1)!.valor).toBe(4);
  });

  test("the final flow is the lesson's", () => {
    const { flujo, valor } = flujoMaximo(RED);
    expect(valor).toBe(4);
    const p = trazarFord(RED).at(-1)!;
    expect(p.flujo).toEqual({
      "s|a": 3,
      "s|b": 1,
      "a|b": 1,
      "a|t": 2,
      "b|t": 2,
    });
    expect(valorDe(RED, flujo)).toBe(4);
  });

  test("the residual after two paths has the seven edges of the lesson", () => {
    const pasos = trazarFord(RED);
    const segundo = pasos.filter((p) => p.fase === "aplica")[1]!;
    const vivos = arcosVivos(RED, segundo.r)
      .map((x) => `${x.a}${x.b}${x.peso}`)
      .sort();
    expect(vivos).toEqual(
      ["as3", "sb2", "ab1", "ba2", "at1", "ta1", "tb2"].sort(),
    );
  });

  test("the third path adds 1, takes 1 away and adds 1", () => {
    const p = trazarFord(RED).filter((x) => x.fase === "aplica")[2]!;
    const cambios = Object.fromEntries(
      p.cambios.map((c) => [claveDe(c.arista), c.delta]),
    );
    expect(cambios).toEqual({ "s|b": 1, "a|b": -1, "a|t": 1 });
  });

  test("without the way back it stops at 3", () => {
    const fin = trazarFord(RED, { retroceso: false }).at(-1)!;
    expect(fin.valor).toBe(3);
    expect(fin.maximo).toBe(4);
  });
});

describe("the method", () => {
  test("every step of every run keeps both rules", () => {
    for (let k = 1; k <= 40; k += 1) {
      const g = redAlAzar(k);
      for (const busqueda of ["profundidad", "anchura"] as const)
        for (const p of trazarFord(g, { busqueda })) {
          const v = revisar(g, p.flujo);
          expect(v.excedidas).toEqual([]);
          expect(v.descuadrados).toEqual([]);
          expect(v.sale).toBe(p.valor);
          expect(v.llega).toBe(p.valor);
        }
    }
  });

  test("both searches reach the same value, and it equals the smallest cut", () => {
    for (let k = 1; k <= 40; k += 1) {
      const g = redAlAzar(k);
      const a = trazarFord(g, { busqueda: "profundidad" }).at(-1)!.valor;
      const b = trazarFord(g, { busqueda: "anchura" }).at(-1)!.valor;
      const menor = Math.min(...cortes(g).map((c) => c.capacidad));
      expect(a).toBe(b);
      expect(a).toBe(menor);
    }
  });

  test("the vertices reached at the end leave a cut worth the flow", () => {
    for (let k = 1; k <= 40; k += 1) {
      const g = redAlAzar(k);
      const { r, valor, flujo } = flujoMaximo(g);
      const lado = alcanzables(g, r);
      expect(lado).not.toContain(DESTINO);
      const c = corteDe(g, lado);
      expect(c.capacidad).toBe(valor);
      for (const x of c.cruzan) expect(flujo[claveDe(x)]).toBe(x.peso!);
      for (const x of c.regresan) expect(flujo[claveDe(x)]).toBe(0);
    }
  });

  test("two opposite pipes cancel inside one pair", () => {
    const g = red("s->a 2, a->b 2, b->a 1, b->t 2, s->b 1, a->t 1");
    expect(flujoMaximo(g).valor).toBe(3);
    const c = Math.min(...cortes(g).map((x) => x.capacidad));
    expect(c).toBe(3);
  });

  test("no way to t is a flow of 0, not a failure", () => {
    const g = red("s->a 3, b->t 2");
    expect(flujoMaximo(g).valor).toBe(0);
    expect(trazarFord(g).at(-1)!.fase).toBe("fin");
  });

  test("a path by hand runs the same update", () => {
    const pasos = trazarFord(RED);
    const inicio = pasos[0]!;
    const uno = avanzarMano(RED, inicio, ["s", "a", "b", "t"]);
    expect(uno.at(-1)!.valor).toBe(2);
    const dos = avanzarMano(RED, uno.at(-1)!, ["s", "a", "t"]);
    const tres = avanzarMano(RED, dos.at(-1)!, ["s", "b", "a", "t"]);
    expect(tres.at(-1)!.valor).toBe(4);
    expect(tres.at(-1)!.fase).toBe("fin");
    expect(tres.at(-1)!.filas.length).toBe(3);
  });

  test("a question never shows its answer, and every option list has it", () => {
    for (const p of trazarFord(RED, { preguntar: true })) {
      if (!p.pregunta) continue;
      expect(p.pregunta.opciones).toContain(p.pregunta.respuesta);
      expect(p.cuello).toBeUndefined();
      expect(p.texto).not.toContain("cuello");
    }
    const preguntas = trazarFord(RED, { preguntar: true }).filter(
      (p) => p.pregunta,
    );
    expect(preguntas.length).toBe(2);
  });

  test("whole capacities leave whole flows", () => {
    for (let k = 1; k <= 20; k += 1)
      for (const f of Object.values(flujoMaximo(redAlAzar(k)).flujo))
        expect(Number.isInteger(f)).toBe(true);
  });
});

describe("the greedy idea", () => {
  test("it gets stuck at 3, shows 4 and blames a to b", () => {
    const pasos = trazarVoraz(RED);
    const atasco = pasos.find((p) => p.fase === "atasco")!;
    expect(atasco.valor).toBe(3);
    const optimo = pasos.find((p) => p.fase === "optimo")!;
    expect(optimo.valor).toBe(4);
    const v = revisar(RED, optimo.flujo);
    expect(v.valido).toBe(true);
    expect(v.balance.a).toEqual({ entra: 3, sale: 3 });
    expect(v.balance.b).toEqual({ entra: 2, sale: 2 });
    const culpa = pasos.find((p) => p.fase === "culpa")!;
    expect(claveDe(culpa.culpa!)).toBe("a|b");
    expect(pasos.at(-1)!.fase).toBe("libre");
  });

  test("the first question is the bottleneck of the first path", () => {
    const p = trazarVoraz(RED).find((x) => x.pregunta)!;
    expect(p.pregunta!.respuesta).toBe("2");
    expect(p.camino).toEqual(["s", "a", "b", "t"]);
  });

  test("a network where it succeeds says so", () => {
    const g = red("s->a 2, a->t 2");
    const pasos = trazarVoraz(g);
    expect(pasos.some((p) => p.fase === "optimo")).toBe(false);
    expect(pasos.find((p) => p.fase === "culpa")).toBeUndefined();
  });
});

describe("the rules", () => {
  test("too much water and a vertex that keeps water are caught", () => {
    const v = revisar(RED, { "s|a": 4, "a|t": 2 });
    expect(v.excedidas.map(claveDe)).toEqual(["s|a"]);
    expect(v.descuadrados).toEqual(["a"]);
    expect(v.valido).toBe(false);
  });

  test("the walk shows each broken rule, then a valid flow", () => {
    const pasos = trazarReglas(RED);
    const capacidad = pasos.find((p) => p.fase === "capacidad")!;
    expect(revisar(RED, capacidad.flujo).excedidas.length).toBe(1);
    const conservacion = pasos.find((p) => p.fase === "conservacion")!;
    expect(revisar(RED, conservacion.flujo).descuadrados.length).toBe(1);
    const valor = pasos.find((p) => p.fase === "valor")!;
    expect(revisar(RED, valor.flujo).valido).toBe(true);
    expect(revisar(RED, valor.flujo).llega).toBeGreaterThan(0);
    expect(pasos.at(-1)!.fase).toBe("libre");
  });
});

describe("building the residual", () => {
  test("it grows edge by edge up to the whole residual", () => {
    const pasos = trazarConstruir(RED);
    const fin = pasos.at(-1)!;
    expect(arcosVivos(RED, fin.r).length).toBe(7);
    const k = pasos.findIndex((p) => p.pregunta);
    expect(pasos[k]!.pregunta!.respuesta).toBe("2");
    expect(claveDe(pasos[k]!.foco!)).toBe("a|b");
  });
});

describe("cuts", () => {
  test("the lesson's cut is worth 4 and nothing that goes back counts", () => {
    expect(corteDe(RED, ["s", "a", "b"]).capacidad).toBe(4);
    const c = corteDe(RED, ["s", "b"]);
    expect(c.capacidad).toBe(5);
    expect(c.regresan.map(claveDe)).toEqual(["a|b"]);
  });

  test("a network has 2 to the inner vertices cuts", () => {
    expect(cortes(RED).length).toBe(4);
    expect(
      cortes(RED)
        .map((c) => c.capacidad)
        .sort(),
    ).toEqual([4, 5, 5, 7]);
    expect(cortes(red("s->a 1, a->b 1, b->c 1, c->t 1")).length).toBe(8);
  });

  test("no flow step of the bound passes any cut", () => {
    for (let k = 1; k <= 20; k += 1) {
      const g = redAlAzar(k);
      const menor = Math.min(...cortes(g).map((c) => c.capacidad));
      for (const p of trazarCota(g)) expect(p.valor).toBeLessThanOrEqual(menor);
      expect(trazarCota(g).at(-1)!.valor).toBe(menor);
    }
  });

  test("the capacity walk asks the sum, then the edge that goes back", () => {
    const pasos = trazarCapacidad(RED);
    const preguntas = pasos.filter((p) => p.pregunta);
    expect(preguntas[0]!.pregunta!.respuesta).toBe("4");
    expect(preguntas[1]!.pregunta!.respuesta).toBe("No");
    expect(pasos.at(-1)!.fase).toBe("libre");
  });

  test("the certificate grows S by s, b, a and checks every crossing edge", () => {
    const pasos = trazarCertificado(RED);
    const crece = pasos.filter((p) => p.fase === "alcanza");
    expect(crece.at(-1)!.lado).toEqual(["s", "b", "a"]);
    const revisadas = pasos.filter((p) => p.fase === "revisa" && p.foco);
    expect(revisadas.map((p) => claveDe(p.foco!))).toEqual(["a|t", "b|t"]);
    expect(pasos.at(-1)!.capacidad).toBe(4);
  });
});

describe("cost", () => {
  test("the wrong choice pays with the capacities, BFS does not", () => {
    for (const C of [1, 10, 100, 1000]) {
      expect(contarCaminos(diamante(C), "peor")).toBe(2 * C);
      expect(contarCaminos(diamante(C), "anchura")).toBe(2);
    }
  });

  test("the walk counts for real and its first two paths are the zigzag", () => {
    const pasos = trazarCosto(1000);
    expect(pasos[0]!.malos).toBe(2000);
    expect(pasos[0]!.buenos).toBe(2);
    const k = pasos.findIndex((p) => p.pregunta);
    expect(pasos[k]!.pregunta!.respuesta).toBe("2000");
    expect(pasos[k]!.hasta).toBe(0);
    expect(pasos.some((p) => p.camino.join("") === "sbat")).toBe(true);
    expect(pasos.at(-1)!.hasta).toBe(pasos.at(-1)!.series[0]!.valores.length);
  });
});

describe("shifts", () => {
  const g = redDeTurnos(TURNOS);

  test("the network has the eleven pipes of the lesson", () => {
    expect(g.aristas.length).toBe(11);
    expect(g.aristas.every((x) => x.peso === 1)).toBe(true);
  });

  test("the greedy covers 2 and the flow 3", () => {
    const pasos = trazarVorazTurnos(TURNOS);
    expect(pasos.find((p) => p.fase === "cuenta")!.valor).toBe(2);
    expect(pasos.at(-1)!.maximo).toBe(3);
    expect(flujoMaximo(g).valor).toBe(3);
  });

  test("the second path sends Ana to Tuesday", () => {
    const aplicados = trazarReasigna(TURNOS).filter((p) => p.fase === "aplica");
    expect(aplicados.map((p) => p.camino.join(" "))).toEqual([
      "s Ana lun t",
      "s Beto lun Ana mar t",
      "s Cami mié t",
    ]);
    expect(aplicados[1]!.texto).toContain("Ana deja lun");
    const fin = trazarReasigna(TURNOS).at(-1)!;
    expect(fin.asignadas).toEqual([
      { persona: "Ana", turno: "mar" },
      { persona: "Beto", turno: "lun" },
      { persona: "Cami", turno: "mié" },
    ]);
  });

  test("capacities change what the numbers mean", () => {
    const doble = redDeTurnos(TURNOS, { porPersona: 2, porTurno: 2 });
    expect(flujoMaximo(doble).valor).toBe(5);
    const a = asignacionDe(TURNOS, flujoMaximo(doble).flujo);
    expect(a.length).toBe(5);
    expect(new Set(a.map((x) => `${x.persona}${x.turno}`)).size).toBe(5);
  });

  test("the text a student types", () => {
    const l = leerTurnos("Ana: lun mar; Beto: lun\nCami: mar mié");
    expect(l.ok && l.datos.personas).toEqual(["Ana", "Beto", "Cami"]);
    expect(l.ok && l.datos.turnos).toEqual(["lun", "mar", "mié"]);
    for (const malo of [
      "",
      "Ana lun",
      "Alejandra: lun",
      "Ana: lunes",
      "s: lun",
      "Ana: Ana",
      "Ana: lun; Ana: mar",
      "A: a; B: b; C: c; D: d; E: e",
      "A: a b c d e",
    ])
      expect(leerTurnos(malo).ok, malo).toBe(false);
  });
});

describe("what a student types", () => {
  test("a network needs s and t and whole positive capacities", () => {
    expect(leerRed("s->a 3, a->t 2").ok).toBe(true);
    for (const malo of ["a->t 2", "s->a 2", "s->a, a->t", "s->t 0", "s->t 99"])
      expect(leerRed(malo).ok, malo).toBe(false);
  });
});

describe("the stage", () => {
  test("nothing leaves 319 px, nor do two vertices touch", () => {
    const casos = [
      RED,
      red("s->a 1, a->b 1, b->c 1, c->d 1, d->e 1, e->f 1, f->t 1"),
      red("s->a 1, s->b 1, s->c 1, s->d 1, s->e 1, s->f 1, a->t 1, f->t 1"),
      red("s->t 5, s->a 2, a->t 2"),
      redDeTurnos(TURNOS),
      ...Array.from({ length: 20 }, (_, k) => redAlAzar(k + 1)),
    ];
    for (const g of casos) {
      const caja = { ancho: 319, alto: altoRed(g, 319), radio: 22 };
      const p = colocarRed(g, caja);
      expect(Object.keys(p).length).toBe(g.vertices.length);
      const lista = Object.values(p);
      for (const q of lista) {
        expect(q.x).toBeGreaterThanOrEqual(22);
        expect(q.x + 45).toBeLessThanOrEqual(319);
        expect(q.y - 30).toBeGreaterThanOrEqual(0);
        expect(q.y + 22).toBeLessThanOrEqual(caja.alto);
      }
      for (const a of lista)
        for (const b of lista)
          if (a !== b)
            expect(Math.hypot(a.x - b.x, a.y - b.y)).toBeGreaterThanOrEqual(46);
    }
  });

  test("s stands first and t last", () => {
    const p = colocarRed(RED, { ancho: 319, alto: 268, radio: 22 });
    expect(p[ORIGEN]!.x).toBeLessThan(p.a!.x);
    expect(p[DESTINO]!.x).toBeGreaterThan(p.b!.x);
  });
});

test("pushing keeps what the update of the lesson says", () => {
  const r = residualDe(RED);
  const c = ["s", "a", "b", "t"];
  const b = cuelloDe(r, c);
  expect(b).toBe(2);
  const nuevo = empujar(r, c, b);
  expect(nuevo["s|a"]).toBe(1);
  expect(nuevo["a|s"]).toBe(2);
  expect(flujoDe(RED, nuevo)["b|t"]).toBe(2);
});
