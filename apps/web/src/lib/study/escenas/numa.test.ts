import { describe, expect, test } from "bun:test";
import {
  COSTOS,
  Maquina,
  MAQUINA,
  TablaParticionada,
  correr,
  type Op,
} from "./numa";

import type { PasoN } from "./numa-foto";
import {
  guionLejos,
  guionNuma,
  guionProblema,
  guionToque,
} from "./numa-guiones";
import {
  guionDecidir,
  guionLlevar,
  guionMedir,
  guionRompe,
  guionUsos,
} from "./numa-guiones-cierre";
import { guionEscribir, guionFalso, guionRebote } from "./numa-guiones-lineas";
import {
  guionContador,
  guionCuando,
  guionGrafica,
  guionPrecio,
  guionTabla,
} from "./numa-guiones-particion";

const LINEA = 64;
const nsDe = (ciclos: number) => ciclos * COSTOS.ns;

function coherente(m: Maquina, linea: number) {
  const copias = m.copiasDe(linea);
  const duenos = copias.filter(([, e]) => e === "M" || e === "E");
  if (duenos.length) expect(copias.length).toBe(1);
  for (const [n] of copias) expect(m.caches[n]!.foto().huecos).toContain(linea);
}

describe("la distancia", () => {
  test("los costos de memoria son los 80 y 140 ns del tema", () => {
    const m = new Maquina(MAQUINA);
    m.colocar(0, 0);
    expect(m.leer(0, 0).costo).toBe(COSTOS.memoria);
    expect(nsDe(m.leer(4, LINEA * 8).costo)).toBeCloseTo(140);
    expect(nsDe(COSTOS.memoria)).toBeCloseTo(80);
  });

  test("leer otra vez no sale de la caché", () => {
    const m = new Maquina(MAQUINA);
    m.leer(0, 0);
    const a = m.leer(0, 8);
    expect(a.fuente).toBe("cache");
    expect(a.costo).toBe(COSTOS.cache);
  });

  test("el acceso remoto cruza el enlace y el local no", () => {
    const m = new Maquina(MAQUINA);
    m.colocar(0, 0);
    expect(m.leer(1, 0).cruza).toBe(false);
    m.colocar(1, 0);
    expect(m.leer(5, 4096).cruza).toBe(true);
    expect(m.cruces).toBe(1);
  });

  test("el enlace atiende de uno en uno: la cola se ve como espera", () => {
    const m = new Maquina(MAQUINA);
    m.colocar(0, 0);
    const a = m.leer(4, 0);
    const b = m.leer(5, 64);
    expect(a.espera).toBe(0);
    expect(b.espera).toBe(COSTOS.ocupaEnlace);
  });
});

describe("primer toque", () => {
  test("la página queda en el zócalo del hilo que la toca primero", () => {
    const m = new Maquina(MAQUINA);
    m.escribir(5, 4096 * 3);
    expect(m.zocaloDePagina(3)).toBe(1);
    m.escribir(0, 4096 * 3 + 8);
    expect(m.zocaloDePagina(3)).toBe(1);
  });

  test("reservar no coloca nada", () => {
    const m = new Maquina(MAQUINA);
    expect(m.zocaloDePagina(0)).toBeUndefined();
  });
});

describe("coherencia", () => {
  test("el único lector la tiene en exclusiva y el segundo la comparte", () => {
    const m = new Maquina(MAQUINA);
    m.leer(0, 0);
    expect(m.estadoDe(0, 0)).toBe("E");
    m.leer(1, 0);
    expect(m.estadoDe(0, 0)).toBe("S");
    expect(m.estadoDe(1, 0)).toBe("S");
  });

  test("escribir sobre la exclusiva no molesta a nadie", () => {
    const m = new Maquina(MAQUINA);
    m.leer(0, 0);
    const a = m.escribir(0, 0);
    expect(a.costo).toBe(COSTOS.cache);
    expect(m.estadoDe(0, 0)).toBe("M");
  });

  test("escribir invalida las copias de los demás", () => {
    const m = new Maquina(MAQUINA);
    for (const n of [0, 1, 2, 3]) m.leer(n, 0);
    const a = m.escribir(0, 0);
    expect(a.invalidados).toEqual([1, 2, 3]);
    expect(m.estadoDe(0, 0)).toBe("M");
    expect(m.estadoDe(1, 0)).toBe("I");
    coherente(m, 0);
  });

  test("una línea que rebota cuesta lo mismo cada vez", () => {
    const m = new Maquina(MAQUINA);
    m.escribir(0, 0);
    const costos = [1, 0, 1, 0].map((n) => m.escribir(n, 0).costo);
    expect(new Set(costos)).toEqual(new Set([COSTOS.vecino]));
    expect(m.rebotes).toBe(4);
  });

  test("entre zócalos el rebote paga además el enlace", () => {
    const m = new Maquina(MAQUINA);
    m.escribir(0, 0);
    expect(m.escribir(4, 0).costo).toBe(COSTOS.vecino + COSTOS.enlace);
  });

  test("una lectura de la línea modificada de otro no invalida", () => {
    const m = new Maquina(MAQUINA);
    m.escribir(0, 0);
    const a = m.leer(1, 0);
    expect(a.fuente).toBe("vecino");
    expect(a.origen).toBe(0);
    expect(m.estadoDe(0, 0)).toBe("S");
    expect(m.rebotes).toBe(0);
  });

  test("una expulsión de la caché suelta la copia", () => {
    const m = new Maquina({ ...MAQUINA, lineasCache: 2 });
    m.escribir(0, 0);
    m.leer(0, LINEA);
    m.leer(0, LINEA * 2);
    expect(m.copiasDe(0)).toEqual([]);
    expect(m.leer(1, 0).fuente).toBe("memoria");
  });

  test("la invariante aguanta una mezcla al azar", () => {
    const m = new Maquina({ ...MAQUINA, lineasCache: 3 });
    let s = 7;
    const azar = (n: number) => {
      s = (s * 1103515245 + 12345) & 0x7fffffff;
      return (s >>> 8) % n;
    };
    for (let k = 0; k < 4000; k++) {
      const linea = azar(6);
      const n = azar(8);
      if (azar(2)) m.leer(n, linea * LINEA);
      else m.escribir(n, linea * LINEA);
      coherente(m, linea);
    }
  });
});

describe("el tiempo", () => {
  function* contar(n: number, veces: number): Generator<Op> {
    for (let k = 0; k < veces; k++) {
      yield { t: "sumar", d: 0, atomica: true };
      yield { t: "hecho" };
      yield { t: "pensar", c: 10 + n };
    }
  }

  test("ninguna suma se pierde, por mucho que rebote la línea", () => {
    const m = new Maquina(MAQUINA);
    correr(
      m,
      Array.from({ length: 8 }, (_, n) => contar(n, 50)),
    );
    expect(m.valor(0)).toBe(400);
    expect(m.hechas).toBe(400);
  });

  test("una línea sirve a un núcleo cada vez", () => {
    const m = new Maquina(MAQUINA);
    m.escribir(0, 0);
    const a = m.escribir(1, 0);
    const b = m.escribir(2, 0);
    expect(b.inicio).toBe(a.fin);
  });

  test("la ventana corta los programas sin fin", () => {
    function* sinFin(): Generator<Op> {
      for (;;) yield { t: "pensar", c: 100 };
    }
    const m = new Maquina(MAQUINA);
    correr(m, [sinFin(), sinFin()], 1000);
    expect(Math.min(...m.relojes.slice(0, 2))).toBeGreaterThanOrEqual(1000);
  });
});

describe("tabla particionada", () => {
  const CLAVES = { ana: 13, luis: 6, eva: 8, sol: 11, mar: 22 };

  test("cada clave cae siempre en la misma partición", () => {
    const t = new TablaParticionada(4, CLAVES);
    expect(t.particionDe("ana")).toBe(1);
    expect(t.particionDe("luis")).toBe(2);
    expect(t.particionDe("eva")).toBe(0);
    expect(t.particionDe("sol")).toBe(3);
    expect(t.particionDe("mar")).toBe(2);
  });

  test("guarda y lee como una sola tabla", () => {
    const t = new TablaParticionada(4, CLAVES);
    t.poner("ana", 1);
    t.poner("mar", 2);
    expect(t.leer("ana")).toBe(1);
    expect(t.leer("mar")).toBe(2);
    expect(t.leer("luis")).toBeUndefined();
    expect(t.tamanos()).toEqual([0, 1, 1, 0]);
  });
});

describe("guiones de la clase", () => {
  const GUIONES: Record<string, () => PasoN[]> = {
    problema: guionProblema,
    numa: guionNuma,
    lejos: guionLejos,
    toque: () => guionToque(true),
    toqueBien: () => guionToque(false),
    rebote: guionRebote,
    escribir: guionEscribir,
    falso: () => guionFalso(false),
    falsoSeparado: () => guionFalso(true),
    contador: guionContador,
    tabla: guionTabla,
    precio: guionPrecio,
    cuando: guionCuando,
    grafica: guionGrafica,
    medir: guionMedir,
    decidir: guionDecidir,
    rompe: guionRompe,
    usos: guionUsos,
    llevar: guionLlevar,
  };

  for (const [nombre, guion] of Object.entries(GUIONES))
    test(`${nombre}: cada pregunta tiene su respuesta y no la dibuja`, () => {
      const pasos = guion();
      expect(pasos.length).toBeGreaterThan(0);
      for (const p of pasos) {
        expect(p.texto).not.toMatch(/undefined|NaN/);
        if (!p.predice) continue;
        expect(p.predice.opciones?.map((o) => o.valor)).toContain(
          p.predice.respuesta,
        );
        expect(p.foto?.viajes ?? []).toEqual([]);
      }
    });

  const rebotes = (p: PasoN[], titulo: string) =>
    p
      .flatMap((x) => x.tarjetas ?? [])
      .find((c) => c.titulo === titulo)
      ?.filas.find(([k]) => k === "rebotes")?.[1];

  test("separar los contadores desploma los rebotes", () => {
    const pasos = guionFalso(true);
    expect(rebotes(pasos, "En la misma línea")).toBe("1.999");
    expect(rebotes(pasos, "Cada uno en su línea")).toBe("0");
    expect(rebotes(guionFalso(false), "Cada uno en su línea")).toBeUndefined();
  });

  test("con el error toda la tabla acaba en un zócalo, sin él se reparte", () => {
    const enZocalo = (p: PasoN[], z: number) =>
      p.at(-1)!.foto!.paginas.filter((g) => g.zocalo === z).length;
    expect(enZocalo(guionToque(true), 0)).toBe(8);
    expect(enZocalo(guionToque(false), 0)).toBe(4);
    expect(enZocalo(guionToque(false), 1)).toBe(4);
  });

  test("un interruptor siempre tiene dónde caer", () => {
    for (const g of [guionToque(true), guionFalso(false)])
      expect(g.findIndex((p) => p.resumen)).toBeGreaterThan(0);
  });
});
