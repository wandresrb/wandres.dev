import { describe, expect, test } from "bun:test";
import {
  Maquina,
  azar,
  buscar,
  cadena,
  contar,
  enumerar,
  reproducir,
  type Caso,
} from "./sin-bloqueo";
import {
  aba,
  anilloSpsc,
  casSuelto,
  bandera,
  contador,
  pilaPush,
  pilaSana,
  veredictoAba,
} from "./sin-bloqueo-casos";
import {
  guionCambio,
  guionCandado,
  guionCarrera,
  guionPila,
  guionProblema,
  guionReintento,
} from "./sin-bloqueo-guiones";
import {
  guionOrden,
  guionProgreso,
  guionReclamar,
} from "./sin-bloqueo-guiones-trampas";
import { guionSpsc } from "./sin-bloqueo-guiones-costos";
import { JUEGO_LIBRE, RETOS, logrosDe } from "./sin-bloqueo-libre";
import { medir, promedio } from "./sin-bloqueo-medidas";

const final = (caso: Caso, traza: string) => reproducir(caso, traza);
const c = (m: Maquina) => m.mem.celdas["c"];
const valores = (m: Maquina) => cadena(m.mem).map((d) => m.mem.nodos[d]!.valor);

describe("contador sin coordinación", () => {
  test("uno detrás del otro da 2", () => {
    expect(c(final(contador("suelto"), "AAABBB"))).toBe(2);
  });

  test("los dos leen 0 y se pierde un incremento", () => {
    expect(c(final(contador("suelto"), "ABABAB"))).toBe(1);
  });

  test("de 20 intercalaciones solo 2 dan bien", () => {
    const hojas = enumerar(contador("suelto"), (m) =>
      c(m) === 2 ? "bien" : "falla",
    );
    expect(hojas).toHaveLength(20);
    expect(hojas.filter((h) => h.veredicto === "bien")).toHaveLength(2);
  });
});

describe("candado", () => {
  test("B no puede entrar mientras A lo tiene", () => {
    const m = final(contador("candado"), "A");
    expect(m.puede(1)).toBe(false);
    expect(m.motivo(1)).toContain("candado");
  });

  test("si A se detiene dentro, nadie avanza", () => {
    const m = final(contador("candado"), "A");
    expect(m.vivos()).toEqual([0]);
  });

  test("toda intercalación da 2", () => {
    const hojas = enumerar(contador("candado"), (m) => String(c(m)));
    expect(new Set(hojas.map((h) => h.veredicto))).toEqual(new Set(["2"]));
  });
});

describe("CAS", () => {
  test("escribe solo si encuentra lo que esperaba", () => {
    expect(casSuelto(5, 5, 6)).toEqual({ acierta: true, memoria: 6 });
    expect(casSuelto(6, 5, 6)).toEqual({ acierta: false, memoria: 6 });
  });

  test("el CAS de B falla si A publicó después de que B leyera", () => {
    const m = final(contador("cas"), "ABAB");
    expect(m.hilos[1]!.fallos).toBe(1);
    expect(c(m)).toBe(1);
    expect(m.terminado()).toBe(false);
  });

  test("B reintenta y el resultado es correcto", () => {
    const m = final(contador("cas"), "ABABBB");
    expect(m.terminado()).toBe(true);
    expect(c(m)).toBe(2);
  });

  test("ninguna intercalación pierde un incremento", () => {
    const hojas = enumerar(contador("cas"), (m) => String(c(m)));
    expect(new Set(hojas.map((h) => h.veredicto))).toEqual(new Set(["2"]));
  });

  test("cada CAS fallido sigue a un éxito ajeno desde que se leyó", () => {
    const caso = contador("cas", { vecesA: 2, vecesB: 2 });
    const ir = (m: Maquina) => {
      for (const i of m.vivos()) {
        const antes = m.hilos[1 - i]!.exitos;
        const leido = m.leidoEn[i] ?? 0;
        const n = m.copia();
        n.paso(i);
        if (n.ultimo?.cas === false) {
          expect(antes).toBeGreaterThan(leido);
        }
        ir(n);
      }
    };
    ir(new Maquina(caso));
  });

  test("un hilo solo termina aunque el otro no reciba turnos", () => {
    const m = final(contador("cas"), "BB");
    expect(m.hilos[1]!.fin).toBe(true);
    expect(m.hilos[0]!.fin).toBe(false);
  });
});

describe("pila", () => {
  test("sin CAS, el cruce pierde un push sin ningún error", () => {
    const m = final(pilaPush("suelto"), "AABBAB");
    expect(valores(m)).toEqual([2, 3]);
    expect(pilaSana(m, [3, 1, 2]).perdidos).toEqual([1]);
  });

  test("con CAS, el mismo cruce falla y reintenta", () => {
    const fin = final(pilaPush("cas"), "ABABABAB" + "BBBB");
    expect(fin.terminado()).toBe(true);
    expect(fin.hilos[1]!.fallos).toBe(1);
    expect(valores(fin).sort()).toEqual([1, 2, 3]);
  });

  test("ninguna intercalación pierde un nodo con CAS", () => {
    const hojas = enumerar(pilaPush("cas"), (m) =>
      pilaSana(m, [3, 1, 2]).sana ? "bien" : "falla",
    );
    expect(hojas.length).toBeGreaterThan(20);
    expect(hojas.every((h) => h.veredicto === "bien")).toBe(true);
  });

  test("el orden final depende del cruce y los dos valen", () => {
    const hojas = enumerar(pilaPush("cas"), (m) => valores(m).join(","));
    expect(new Set(hojas.map((h) => h.veredicto))).toEqual(
      new Set(["1,2,3", "2,1,3"]),
    );
  });
});

describe("ABA", () => {
  const cruce = (caso: Caso) => {
    const m = new Maquina(caso);
    m.paso(0);
    m.paso(0);
    while (m.puede(1)) m.paso(1);
    while (m.puede(0)) m.paso(0);
    return m;
  };

  test("la dirección liberada se reutiliza", () => {
    const m = cruce(aba("nada"));
    expect(m.mem.historia.slice(0, 4)).toEqual([100, 200, 300, 100]);
  });

  test("el CAS acierta sobre una pila que ya cambió y la rompe", () => {
    const m = cruce(aba("nada"));
    expect(m.hilos[0]!.fallos).toBe(0);
    expect(m.mem.celdas["cabeza"]).toBe(200);
    expect(m.mem.nodos[200]!.libre).toBe(true);
    expect(veredictoAba(m)).toBe("rota");
  });

  test("con etiqueta el CAS falla, reintenta y la pila queda sana", () => {
    const m = cruce(aba("version"));
    expect(m.hilos[0]!.fallos).toBe(1);
    expect(veredictoAba(m)).toBe("bien");
  });

  test("apartando lo liberado la dirección no vuelve mientras alguien mira", () => {
    const m = cruce(aba("apartar"));
    expect(m.mem.historia).not.toEqual([100, 200, 300, 100]);
    expect(m.hilos[0]!.fallos).toBe(1);
    expect(veredictoAba(m)).toBe("bien");
  });

  test("entre muchas intercalaciones, muy pocas rompen la pila", () => {
    const { conteo } = contar(aba("nada"), veredictoAba);
    const total = Object.values(conteo).reduce((a, b) => a + b, 0);
    expect(total).toBeGreaterThan(100000);
    expect(conteo["rota"]).toBeGreaterThan(0);
    expect(conteo["rota"]! / total).toBeLessThan(0.001);
  });

  test("con etiqueta ninguna intercalación rompe la pila", () => {
    expect(contar(aba("version"), veredictoAba).conteo["rota"]).toBeUndefined();
  });

  test("la etiqueta no evita leer memoria liberada; apartarla, sí", () => {
    expect(
      contar(aba("version"), veredictoAba).conteo["liberada"],
    ).toBeGreaterThan(0);
    expect(contar(aba("apartar"), veredictoAba).conteo).toEqual({
      bien: expect.any(Number),
    });
  });

  test("contar da lo mismo que enumerar una a una", () => {
    const caso = contador("cas", { vecesA: 2, vecesB: 2 });
    const juzgar = (m: Maquina) => String(m.hilos[0]!.fallos);
    const a: Record<string, number> = {};
    for (const h of enumerar(caso, juzgar))
      a[h.veredicto] = (a[h.veredicto] ?? 0) + 1;
    expect(contar(caso, juzgar).conteo).toEqual(a);
  });

  test("cien pruebas al azar son deterministas por semilla", () => {
    const a = azar(aba("nada"), veredictoAba, 100, 7);
    const b = azar(aba("nada"), veredictoAba, 100, 7);
    expect(a).toEqual(b);
    expect(a.conteo["bien"]).toBeGreaterThan(0);
  });
});

describe("orden de la memoria", () => {
  test("con las escrituras reordenadas se ve la bandera sin el dato", () => {
    const traza = buscar(
      bandera("relajado"),
      (m) => m.hilos[1]!.regs["x"] === 0,
    );
    expect(traza).toBeDefined();
  });

  test("con Release y Acquire nunca", () => {
    const hojas = enumerar(bandera("release"), (m) =>
      String(m.hilos[1]!.regs["x"]),
    );
    expect(new Set(hojas.map((h) => h.veredicto))).toEqual(new Set(["42"]));
  });
});

describe("cola de un productor y un consumidor", () => {
  test("toda intercalación entrega todo y en orden", () => {
    const hojas = enumerar(anilloSpsc(2, 3), (m) =>
      m.mem.salidas["B"]!.join(","),
    );
    expect(new Set(hojas.map((h) => h.veredicto))).toEqual(new Set(["1,2,3"]));
  });

  test("lleno, el productor espera; vacío, el consumidor espera", () => {
    const caso = anilloSpsc(2, 3);
    expect(new Maquina(caso).puede(1)).toBe(false);
    const m = final(caso, "AAAAAA");
    expect(m.puede(0)).toBe(false);
    expect(m.motivo(0)).toContain("lleno");
  });

  test("nadie repite nada: no hay CAS", () => {
    const m = final(anilloSpsc(2, 3), "AAABBBAAABBBAAABBB");
    expect(m.terminado()).toBe(true);
    expect(m.hilos[0]!.fallos + m.hilos[1]!.fallos).toBe(0);
  });
});

describe("medidas simuladas", () => {
  test("un hilo solo nunca reintenta", () => {
    expect(medir({ hilos: 1 }).fallos).toBe(0);
  });

  test("más hilos y menos trabajo privado, más reintentos", () => {
    const r = (hilos: number, trabajo: number) =>
      promedio({ hilos, trabajo }).reintentos;
    expect(r(8, 0)).toBeGreaterThan(r(2, 0));
    expect(r(8, 0)).toBeGreaterThan(r(8, 50));
  });

  test("con la línea gratis gana CAS; si cuesta moverla, el candado", () => {
    const c = (modo: "cas" | "candado", rebote: number) =>
      promedio({ modo, hilos: 16, rebote }).caudal;
    expect(c("cas", 0)).toBeGreaterThan(c("candado", 0));
    expect(c("candado", 5)).toBeGreaterThan(c("cas", 5));
  });

  test("esperar antes de repetir reduce los reintentos", () => {
    const r = (espera: boolean) => promedio({ hilos: 16, espera }).reintentos;
    expect(r(true)).toBeLessThan(r(false) / 4);
  });
});

describe("lo que el estudiante debe conseguir", () => {
  const guiones = [
    guionProblema,
    guionPila,
    guionCandado,
    guionCarrera,
    guionReintento,
    guionProgreso,
    guionOrden,
    guionReclamar,
    guionSpsc,
  ];

  test("cada meta de cada capítulo tiene un reparto que la alcanza", () => {
    for (const g of guiones)
      for (const paso of g())
        for (const modo of paso.juego?.modos ?? []) {
          const traza = buscar(modo.caso(), modo.meta);
          expect(traza, modo.id).toBeString();
          expect(traza, modo.id).not.toBe("");
        }
  });

  test("el CAS abierto solo escribe si coincide", () => {
    expect(guionCambio().at(-1)!.cambio!.abierto).toBe(true);
    expect(casSuelto(6, 6, 7)).toEqual({ acierta: true, memoria: 7 });
    expect(casSuelto(6, 5, 7)).toEqual({ acierta: false, memoria: 6 });
  });
});

describe("capítulo libre", () => {
  const caso = (id: string) =>
    JUEGO_LIBRE.modos.find((m) => m.id === id)!.caso();

  test("cada reto se puede lograr y su máquina lo reconoce", () => {
    for (const r of RETOS) {
      const traza = buscar(caso(r.modo), r.meta);
      expect(traza, r.id).toBeString();
      expect(logrosDe(r.modo, reproducir(caso(r.modo), traza!))).toContain(
        r.id,
      );
    }
  });

  test("nada se logra sin haber dado un turno", () => {
    for (const m of JUEGO_LIBRE.modos)
      expect(logrosDe(m.id, new Maquina(m.caso()))).toEqual([]);
  });

  test("con la etiqueta, el cruce del ABA no se puede lograr como ABA", () => {
    const rota = buscar(
      caso("etiqueta"),
      (m) => m.terminado() && veredictoAba(m) === "rota",
    );
    expect(rota).toBeUndefined();
  }, 30_000);
});
