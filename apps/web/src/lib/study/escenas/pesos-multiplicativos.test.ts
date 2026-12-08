import { describe, expect, test } from "bun:test";
import {
  COTA_FACTOR,
  EJEMPLO,
  cotaArrepentimiento,
  cotaErrores,
  correr,
  fraccion,
  jugarHedge,
  leerBits,
  leerRondas,
  trazarApuesta,
  trazarArrepentimiento,
  trazarBalanza,
  trazarBoost,
  trazarCota,
  trazarCuidado,
  trazarCuna,
  trazarDuelo,
  trazarLider,
  trazarPiedra,
  trazarRonda,
  trazarSuave,
  trazarTecho,
  type Bit,
  type Ronda,
} from "./pesos-multiplicativos";

const azar = (semilla: number) => {
  let s = semilla;
  return () => {
    s = (s * 1103515245 + 12345) & 0x7fffffff;
    return s / 0x7fffffff;
  };
};
const rondasAl = (semilla: number, n: number, T: number): Ronda[] => {
  const r = azar(semilla);
  return Array.from({ length: T }, () => ({
    p: Array.from({ length: n }, () => (r() < 0.5 ? 0 : 1) as Bit),
    y: (r() < 0.5 ? 0 : 1) as Bit,
  }));
};

describe("la mayoría ponderada", () => {
  test("reproduce el ejemplo resuelto del texto, ronda por ronda", () => {
    const v = correr(EJEMPLO);
    expect(v.map((r) => [r.S1, r.S0])).toEqual([
      [2, 1],
      [1.5, 1],
      [1.25, 0.5],
      [1.25, 0.25],
      [0.125, 1.25],
      [0.625, 0.125],
    ]);
    expect(v.map((r) => r.predice)).toEqual([1, 1, 1, 1, 0, 1]);
    expect(v.map((r) => r.falla)).toEqual([
      false,
      true,
      false,
      false,
      true,
      true,
    ]);
    const fin = v.at(-1)!;
    expect(fin.despues).toEqual([0.0625, 0.25, 0.125]);
    expect(fin.errores).toEqual([4, 2, 3]);
    expect(fin.m).toBe(3);
  });

  test("el empate va a favor de 1", () => {
    const v = correr([{ p: [1, 0], y: 0 }]);
    expect(v[0]!.predice).toBe(1);
  });

  test("cumple la cota con cualquier entrada, y W nunca sube", () => {
    for (let s = 1; s < 40; s += 1) {
      const n = 2 + (s % 4);
      const v = correr(rondasAl(s, n, 60));
      const fin = v.at(-1)!;
      const k = Math.min(...fin.errores);
      expect(fin.m).toBeLessThanOrEqual(cotaErrores(n, k).cota + 1e-9);
      for (const r of v) {
        const antes = r.antes.reduce((a, b) => a + b, 0);
        const luego = r.despues.reduce((a, b) => a + b, 0);
        expect(luego).toBeLessThanOrEqual(antes);
        if (r.falla) expect(luego).toBeLessThanOrEqual(0.75 * antes + 1e-12);
      }
    }
  });

  test("castigar al que discrepa hunde a quien tenía razón", () => {
    const rondas: Ronda[] = Array.from({ length: 6 }, () => ({
      p: [0, 0, 1] as Bit[],
      y: 1 as Bit,
    }));
    expect(correr(rondas).at(-1)!.m).toBe(1);
    const mal = correr(rondas, "discrepa").at(-1)!;
    expect(mal.m).toBe(6);
    expect(Math.min(...mal.errores)).toBe(0);
  });

  test("expulsar deja el peso en cero para siempre", () => {
    const fin = correr(EJEMPLO, "expulsa").at(-1)!;
    expect(fin.despues.every((w) => w === 0)).toBe(true);
  });

  test("la escena recorre las rondas y pregunta sin mostrar la respuesta", () => {
    const pasos = trazarBalanza(EJEMPLO, "realidad", {
      preguntar: true,
      detalle: 2,
    });
    expect(pasos.at(-1)!.fase).toBe("fin");
    expect(pasos.at(-1)!.w).toEqual([0.0625, 0.25, 0.125]);
    expect(pasos.at(-1)!.m).toBe(3);
    const preguntas = pasos.filter((p) => p.pregunta);
    expect(preguntas.length).toBeGreaterThanOrEqual(2);
    for (const p of preguntas) {
      expect(p.pregunta!.opciones).toContain(p.pregunta!.respuesta);
      if (p.fase === "dicen") expect(p.predice).toBeUndefined();
      if (p.fase === "revela") expect(p.castigados).toBeUndefined();
    }
  });
});

describe("leer los datos de la persona", () => {
  test("rondas: dígitos de cada experto y la respuesta real al final", () => {
    const l = leerRondas("1101, 1010 0111");
    expect(l.ok).toBe(true);
    if (l.ok) expect(l.rondas[1]).toEqual({ p: [1, 0, 1], y: 0 });
  });

  test("rechaza lo que no es una secuencia", () => {
    expect(leerRondas("12").ok).toBe(false);
    expect(leerRondas("110 1101").ok).toBe(false);
    expect(leerRondas("1").ok).toBe(false);
    expect(leerRondas("11011 10101").ok).toBe(false);
    expect(leerRondas(Array(9).fill("1101").join(" ")).ok).toBe(false);
  });

  test("bits sueltos o pegados", () => {
    const a = leerBits("1 0, 1");
    const b = leerBits("101");
    expect(a).toEqual({ ok: true, bits: [1, 0, 1] });
    expect(b).toEqual({ ok: true, bits: [1, 0, 1] });
    expect(leerBits("1 2").ok).toBe(false);
    expect(leerBits("").ok).toBe(false);
  });
});

describe("las fracciones que se leen", () => {
  test("potencias de dos y lo demás", () => {
    expect(fraccion(1)).toBe("1");
    expect(fraccion(0.5)).toBe("½");
    expect(fraccion(0.125)).toBe("⅛");
    expect(fraccion(0.0625)).toBe("1/16");
    expect(fraccion(0)).toBe("0");
  });
});

describe("seguir al líder", () => {
  test("reproduce la tabla: fallas todas y cada experto la mitad", () => {
    const pasos = trazarLider(undefined, 4);
    const fin = pasos.at(-1)!;
    expect(fin.historia.map((h) => [h.tuya, h.y])).toEqual([
      [1, 0],
      [0, 1],
      [1, 0],
      [0, 1],
    ]);
    expect(fin.m).toBe(4);
    expect(fin.errores).toEqual([2, 2]);
  });

  test("con una secuencia propia cuenta lo que pasó de verdad", () => {
    const fin = trazarLider([1, 1, 1, 1]).at(-1)!;
    expect(fin.m).toBe(0);
    expect(fin.errores).toEqual([0, 4]);
  });

  test("contra cualquier regla el adversario gana todas", () => {
    const decisiones: Bit[] = [1, 1, 0, 1, 0, 0];
    const fin = trazarApuesta(decisiones, 6).at(-1)!;
    expect(fin.fase).toBe("fin");
    expect(fin.m).toBe(6);
    expect(Math.min(...fin.errores)).toBeLessThanOrEqual(3);
  });

  test("la apuesta se detiene en la decisión que falta", () => {
    const pasos = trazarApuesta([1], 6);
    expect(pasos.at(-1)!.fase).toBe("decide");
    expect(pasos.at(-1)!.pregunta).toBeDefined();
    expect(pasos.filter((p) => p.pregunta).length).toBe(1);
  });
});

describe("el techo y el suelo de W", () => {
  test("W queda entre el peso del mejor y n × (3/4)^m", () => {
    for (const p of trazarTecho(EJEMPLO)) {
      expect(p.W).toBeLessThanOrEqual(p.techo + 1e-12);
      expect(p.W).toBeGreaterThanOrEqual(0.5 ** p.kMejor - 1e-12);
    }
    const fin = trazarTecho(EJEMPLO).at(-1)!;
    expect(fin.W).toBe(0.4375);
    expect(fin.mejor).toBe(1);
  });

  test("cada error del algoritmo se lleva al menos un cuarto de W", () => {
    const pasos = trazarTecho(EJEMPLO).filter(
      (p) => p.fase === "corta" && p.algFalla,
    );
    expect(pasos.length).toBe(3);
    for (const p of pasos)
      expect(p.W).toBeLessThanOrEqual(0.75 * p.antes! + 1e-12);
  });

  test("la cuña se cierra en la cota del texto", () => {
    const pasos = trazarCuna(EJEMPLO);
    const fin = pasos.at(-1)!;
    expect(fin.cota).toBeCloseTo(8.64, 2);
    expect(fin.puntos.at(-1)!.m).toBe(3);
    for (const q of fin.puntos) {
      const techo = Math.log2(3) - q.m * Math.log2(4 / 3);
      expect(q.l).toBeLessThanOrEqual(techo + 1e-9);
      expect(q.l).toBeGreaterThanOrEqual(-2 - 1e-9);
    }
  });

  test("la cota de los números del texto y de los ejercicios", () => {
    expect(COTA_FACTOR).toBeCloseTo(2.41, 2);
    expect(cotaErrores(1000, 0).cota).toBeCloseTo(24, 0);
    expect(cotaErrores(8, 10).cota).toBeCloseTo(31.3, 1);
    expect(trazarCota(1000, 10).at(-1)!.cota).toBeCloseTo(
      cotaErrores(1000, 10).cota,
    );
  });

  test("un castigo suave baja la constante hacia 2 y sube el precio de n", () => {
    const pasos = trazarSuave(EJEMPLO);
    const coef = pasos.map((p) => p.coef);
    expect(coef[0]).toBeCloseTo(2.41, 2);
    expect(coef.at(-1)!).toBeLessThan(2.02);
    for (let i = 1; i < coef.length; i += 1) {
      expect(coef[i]!).toBeLessThan(coef[i - 1]!);
      expect(pasos[i]!.precio).toBeGreaterThan(pasos[i - 1]!.precio);
    }
    expect(trazarSuave(EJEMPLO, 0.2).at(-1)!.eps).toBe(0.2);
  });
});

describe("el sorteo", () => {
  test("la ronda del texto: 4/7, 2/7, 1/7 y W de 1,75 a 1,125", () => {
    const pasos = trazarRonda();
    const fin = pasos.at(-1)!;
    expect(pasos[0]!.tiras[0]!.segs.map((s) => s.valor)).toEqual([
      1, 0.5, 0.25,
    ]);
    expect(fin.tiras[0]!.segs.map((s) => s.valor)).toEqual([0.5, 0.5, 0.125]);
    const sorteo = pasos.find((p) => p.fase === "sortea")!;
    expect(sorteo.medido!).toBeCloseTo(5 / 7, 1);
  });

  test("contra el dado, el adversario no gana todas", () => {
    const fin = trazarDuelo(undefined, 12).at(-1)!;
    expect(fin.M!).toBeLessThan(9);
    expect(fin.k!).toBe(6);
    expect(fin.M!).toBeLessThanOrEqual(1.5 * fin.k! + Math.log(2) / 0.5 + 1e-9);
  });

  test("con una secuencia propia, F es la fracción que falló", () => {
    const pasos = trazarDuelo([0, 0]);
    const fin = pasos.at(-1)!;
    expect(fin.M!).toBeCloseTo(0.5 + 1 / 3);
  });

  test("Hedge cumple la cota en cada escenario y no depende de normalizar", () => {
    for (const e of ["adversario", "uno-bueno", "nadie", "cambia"] as const) {
      for (const T of [100, 800]) {
        const eps = Math.sqrt(Math.log(8) / T);
        const j = jugarHedge(e, 8, T, eps, 7);
        expect(j.M).toBeLessThanOrEqual(
          (1 + eps) * j.k + Math.log(8) / eps + 1e-9,
        );
        expect(j.tocados).toBe(8 * T);
        if (e === "adversario") continue;
        const sin = jugarHedge(e, 8, T, eps, 7, { normalizar: false });
        expect(Math.abs(sin.M - j.M)).toBeLessThan(1e-6);
      }
    }
  });

  test("el arrepentimiento medido cabe en la cota y por ronda tiende a cero", () => {
    const pasos = trazarArrepentimiento("adversario", 16, "total");
    const med = pasos.at(-1)!.curva!.series[0]!.valores as number[];
    const cot = pasos.at(-1)!.curva!.series[1]!.valores as number[];
    med.forEach((v, i) => expect(v).toBeLessThanOrEqual(cot[i]!));
    expect(med.at(-1)!).toBeGreaterThan(med[0]!);
    const por = trazarArrepentimiento("adversario", 16, "por-ronda").at(-1)!
      .curva!.series[0]!.valores as number[];
    expect(por.at(-1)!).toBeLessThan(por[0]! / 4);
  });

  test("el número del texto: mil expertos y un millón de rondas", () => {
    expect(cotaArrepentimiento(1000, 1e6)).toBeCloseTo(5257, 0);
  });

  test("si nadie es bueno, igualar al mejor sigue siendo malo", () => {
    const j = jugarHedge("nadie", 8, 2000, 0.05, 3);
    expect(j.M / 2000).toBeGreaterThan(0.45);
    expect(j.k / 2000).toBeGreaterThan(0.44);
  });

  test("si la realidad cambia, el suelo reacciona antes", () => {
    const pasos = trazarCuidado();
    const fin = pasos.at(-1)!;
    expect(fin.reaccion!.sin).toBeNull();
    expect(fin.reaccion!.con).not.toBeNull();
    expect(fin.reaccion!.con!).toBeLessThan(200);
    expect(pasos[0]!.curva!.forma).toBe("barras");
  });

  test("el boosting sube el peso de lo mal clasificado y acaba acertando", () => {
    const pasos = trazarBoost();
    const fin = pasos.at(-1)!;
    expect(fin.erroresVoto).toBe(0);
    const corta = pasos.find((p) => p.fase === "sube")!;
    const antes = pasos[pasos.indexOf(corta) - 1]!.tiras[0]!.segs;
    corta.tiras[0]!.segs.forEach((s, i) => {
      if (antes[i]!.falla) expect(s.valor).toBeGreaterThan(antes[i]!.valor);
      else expect(s.valor).toBeLessThan(antes[i]!.valor);
    });
  });

  test("dos Hedge en piedra, papel o tijera se acercan a un tercio", () => {
    const pasos = trazarPiedra();
    const fin = pasos.at(-1)!;
    expect(fin.brecha!).toBeLessThan(pasos[0]!.brecha!);
    expect(fin.brecha!).toBeLessThan(0.05);
  });
});
