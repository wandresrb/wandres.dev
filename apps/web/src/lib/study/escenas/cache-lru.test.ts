import { describe, expect, test } from "bun:test";
import {
  CAB,
  CacheLru,
  FIN,
  guionCache,
  leer,
  poner,
  type Foto,
} from "./cache-lru";
import {
  CLAVES_BUCLE,
  costoHeap,
  costoJuntas,
  costoSoloLista,
  costoSoloTabla,
  desigual,
  enBucle,
  medirArranque,
  medirBucle,
  medirPoliticas,
  medirRecorrido,
  medirTamano,
  politicaFifo,
  politicaLru,
  politicaMru,
  politicaMuestra,
  politicaReloj,
  politicaSegmentos,
  ponerPorBytes,
  reparto,
  tasa,
} from "./cache-lru-medidas";
import { azar } from "./sondeo-medidas";

const claves = (f: Foto) =>
  f.lista.map((id) => f.nodos.find((n) => n.id === id)!.clave);

function enlacesSanos(f: Foto) {
  const ida = [CAB, ...f.lista, FIN];
  const porId = new Map(f.nodos.map((n) => [n.id, n]));
  expect(f.cabSig).toBe(ida[1]!);
  expect(f.finAnt).toBe(ida.at(-2)!);
  f.lista.forEach((id, i) => {
    expect(porId.get(id)!.ant).toBe(ida[i]!);
    expect(porId.get(id)!.sig).toBe(ida[i + 2]!);
  });
}

describe("la caché LRU", () => {
  test("la secuencia del tema, operación por operación", () => {
    const c = new CacheLru({ capacidad: 2 });
    const fin = (o: Parameters<CacheLru["ejecutar"]>[0]) =>
      c.ejecutar(o).at(-1)!;
    expect(claves(fin(poner(1, "a")).foto)).toEqual([1]);
    expect(claves(fin(poner(2, "b")).foto)).toEqual([2, 1]);
    const lectura = fin(leer(1));
    expect(lectura.resultado).toBe("a");
    expect(claves(lectura.foto)).toEqual([1, 2]);
    const pasos = c.ejecutar(poner(3, "c"));
    expect(pasos.some((p) => p.fase === "elige")).toBe(true);
    expect(claves(pasos.at(-1)!.foto)).toEqual([3, 1]);
    expect(fin(leer(2)).resultado).toBe("nada");
    expect(claves(fin(poner(1, "z")).foto)).toEqual([1, 3]);
    expect(fin(leer(1)).resultado).toBe("z");
    expect(c.aciertos).toBe(2);
    expect(c.fallos).toBe(1);
  });

  test("coincide con una referencia ingenua en 5000 operaciones al azar", () => {
    const r = azar(5);
    const c = new CacheLru({ capacidad: 5 });
    let referencia: { clave: number; valor: string }[] = [];
    for (let i = 0; i < 5000; i++) {
      const clave = Math.floor(r() * 12);
      const hallado = referencia.find((e) => e.clave === clave);
      if (r() < 0.5) {
        const final = c.ejecutar(leer(clave)).at(-1)!;
        expect(final.resultado).toBe(hallado?.valor ?? "nada");
        if (hallado)
          referencia = [hallado, ...referencia.filter((e) => e !== hallado)];
      } else {
        const valor = String(i);
        const final = c.ejecutar(poner(clave, valor)).at(-1)!;
        referencia = [
          { clave, valor },
          ...referencia.filter((e) => e.clave !== clave),
        ].slice(0, 5);
        expect(final.chequeo.nodos).toBe(referencia.length);
      }
      const f = c.foto();
      expect(claves(f)).toEqual(referencia.map((e) => e.clave));
      enlacesSanos(f);
      const q = c.chequeo();
      expect(q.coinciden && q.cabe && q.orden).toBe(true);
    }
  });

  test("escribe los mismos punteros con 3 claves que con 100 000", () => {
    expect(costoJuntas(3)).toBe(6);
    expect(costoJuntas(100_000)).toBe(6);
  });

  test("mover por punteros: seis escrituras, una a una", () => {
    const { pasos } = guionCache(
      { capacidad: 3, detalle: true },
      [poner("c", 3), poner("b", 2), poner("a", 1), leer("b")],
      "",
    );
    const escrituras = pasos.filter((p) => p.fase === "escribe");
    expect(escrituras.map((p) => p.linea)).toEqual([0, 1, 2, 3, 4, 5]);
    expect(escrituras.map((p) => p.escrituras)).toEqual([1, 2, 3, 4, 5, 6]);
    expect(escrituras[0]!.foto.suelto).toBeDefined();
    expect(escrituras[0]!.foto.orden).toHaveLength(3);
    expect(escrituras[0]!.foto.lista).toHaveLength(2);
    expect(escrituras[5]!.foto.suelto).toBeUndefined();
    expect(claves(escrituras[5]!.foto)).toEqual(["b", "a", "c"]);
    enlacesSanos(escrituras[5]!.foto);
  });

  test("pide tocar el nodo que sale", () => {
    const { pasos } = guionCache(
      { capacidad: 2, predecirSale: [3] },
      [poner(1, "a"), poner(2, "b"), leer(1), poner(3, "c")],
      "",
    );
    const q = pasos.find((p) => p.predice)!;
    expect(q.fase).toBe("elige");
    expect(q.predice!.respuesta).toBe(2);
  });

  test("caduca: la copia vieja sale de las dos estructuras", () => {
    const c = new CacheLru({ capacidad: 2, ttl: 10 });
    c.ejecutar(poner(1, "a"));
    expect(c.ejecutar(leer(1)).at(-1)!.resultado).toBe("a");
    c.avanzar(10);
    const final = c.ejecutar(leer(1)).at(-1)!;
    expect(final.fase).toBe("caduca");
    expect(final.resultado).toBe("nada");
    expect(final.foto.tabla).toHaveLength(0);
    expect(final.foto.lista).toHaveLength(0);
  });
});

describe("los errores", () => {
  const OPS = [poner(1, "a"), poner(2, "b"), leer(1), poner(3, "c")];

  test("olvidar la tabla deja una entrada a un nodo muerto", () => {
    const c = new CacheLru({ capacidad: 2, errores: { olvidarTabla: true } });
    OPS.forEach((o) => c.ejecutar(o));
    const q = c.chequeo();
    expect(q.entradas).toBe(3);
    expect(q.nodos).toBe(2);
    expect(q.coinciden).toBe(false);
    expect(q.cabe).toBe(false);
    const pasos = c.ejecutar(leer(2));
    expect(pasos.some((p) => p.fase === "resucita")).toBe(true);
    expect(pasos.at(-1)!.resultado).toBe("b");
    expect(c.foto().lista).toHaveLength(3);
  });

  test("olvidar la tabla hace que la caché deje de expulsar", () => {
    const c = new CacheLru({ capacidad: 2, errores: { olvidarTabla: true } });
    OPS.forEach((o) => c.ejecutar(o));
    for (const k of [4, 5, 6]) c.ejecutar(poner(k, "x"));
    expect(c.foto().lista).toHaveLength(5);
  });

  test("no mover al leer pierde la clave que se acaba de leer", () => {
    const c = new CacheLru({ capacidad: 2, errores: { noMover: true } });
    OPS.forEach((o) => c.ejecutar(o));
    expect(c.ejecutar(leer(1)).at(-1)!.resultado).toBe("nada");
    expect(c.ejecutar(leer(2)).at(-1)!.resultado).toBe("b");
  });

  test("no mover rompe el orden, no el acuerdo entre estructuras", () => {
    const c = new CacheLru({ capacidad: 3, errores: { noMover: true } });
    [poner(1, "a"), poner(2, "b"), leer(1)].forEach((o) => c.ejecutar(o));
    const q = c.chequeo();
    expect(q.coinciden).toBe(true);
    expect(q.orden).toBe(false);
  });
});

describe("las políticas", () => {
  const SECUENCIA = [1, 2, 1, 3, 1, 2];

  test("LRU acierta 2 y FIFO 1 en la secuencia del tema", () => {
    expect(tasa(politicaLru(2), SECUENCIA) * 6).toBeCloseTo(2);
    expect(tasa(politicaFifo(2), SECUENCIA) * 6).toBeCloseTo(1);
  });

  test("todas las políticas respetan su capacidad", () => {
    const lecturas = desigual(500, 5000, 3);
    const lru = tasa(politicaLru(50), lecturas);
    for (const p of [
      politicaFifo,
      politicaMru,
      politicaSegmentos,
      politicaMuestra,
      politicaReloj,
    ]) {
      const t = tasa(p(50), lecturas);
      expect(t).toBeGreaterThan(0.05);
      expect(t).toBeLessThan(0.8);
    }
    expect(lru).toBeGreaterThan(0.2);
  });

  test("un bucle mayor que la caché hunde a LRU y no a MRU", () => {
    const lecturas = enBucle(4, 400);
    expect(tasa(politicaLru(3), lecturas)).toBe(0);
    expect(tasa(politicaMru(3), lecturas)).toBeGreaterThan(0.4);
  });
});

describe("las medidas", () => {
  test("bucle: 0 % hasta que la caché cubre el bucle", () => {
    const c = [CLAVES_BUCLE - 1, CLAVES_BUCLE];
    const m = medirBucle(c);
    expect(m.lru[0]).toBe(0);
    expect(m.lru[1]).toBeGreaterThan(0.9);
    expect(m.mru[0]).toBeGreaterThan(0.9);
  });

  test("popularidad desigual: una caché pequeña ya captura mucho", () => {
    const m = medirTamano([100, 200, 400]);
    expect(m.desigual[0]).toBeGreaterThan(m.uniforme[0]! * 3);
    const primero = m.desigual[1]! - m.desigual[0]!;
    const segundo = m.desigual[2]! - m.desigual[1]!;
    expect(m.desigual[1]!).toBeGreaterThan(m.desigual[0]!);
    expect(segundo).toBeLessThan(primero * 1.5);
    expect(m.arriba).toBeGreaterThan(0.6);
    expect(reparto([0, 0, 0, 1], 10)).toBeCloseTo(0.75);
  });

  test("un informe hunde a LRU y deja en pie a la de segmentos", () => {
    const m = medirRecorrido();
    const [desde] = m.informe;
    expect(m.lru[desde + 1]!).toBeLessThan(m.lru[desde - 1]! * 0.7);
    expect(m.segmentos[desde + 1]!).toBeGreaterThan(m.lru[desde + 1]! * 1.5);
    expect(m.lru.at(-1)!).toBeGreaterThan(0.45);
  });

  test("la de segmentos gana mientras corre el informe", () => {
    const m = medirPoliticas();
    const de = (n: string) => m.find((p) => p.nombre === n)!.tasa;
    expect(de("LRU por segmentos")).toBeGreaterThan(de("LRU exacto"));
    expect(Math.abs(de("LRU aproximado") - de("LRU exacto"))).toBeLessThan(
      0.06,
    );
  });

  test("tras reiniciar, la base recibe todo de golpe", () => {
    const m = medirArranque(16, 8);
    expect(m[8]!).toBeGreaterThan(m[7]! * 1.5);
    expect(m[15]!).toBeLessThan(m[8]!);
  });

  test("los costos de cada estructura sola se cuentan de verdad", () => {
    expect(costoSoloTabla(1000)).toBe(1000);
    expect(costoSoloLista(1000)).toBe(1000);
    expect(costoHeap(1023)).toBeGreaterThanOrEqual(8);
    expect(costoHeap(1023)).toBeLessThanOrEqual(10);
  });

  test("por bytes, una clave grande expulsa a varias", () => {
    const dentro = [
      { clave: "a", mb: 2 },
      { clave: "b", mb: 2 },
      { clave: "c", mb: 2 },
    ];
    const r = ponerPorBytes(dentro, { clave: "d", mb: 5 }, 8);
    expect(r.salen.map((b) => b.clave)).toEqual(["c", "b"]);
    expect(r.dentro.map((b) => b.clave)).toEqual(["d", "a"]);
  });
});
