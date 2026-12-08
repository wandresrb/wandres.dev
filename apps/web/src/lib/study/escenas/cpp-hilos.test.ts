import { describe, expect, test } from "bun:test";
import {
  BANCOS,
  CAPITULOS_HILOS,
  CORRIDAS_O0,
  CORRIDAS_O1,
  MILLON,
  PARAR_REAL,
  TSAN_REAL,
  colaEntera,
  colaPartida,
  contador,
  contadorAtomico,
  contadorConCerrojo,
  dosConsumidores,
  fundido,
  logrosDe,
  moverEntero,
  moverPartido,
  ordenes,
  resultados,
  transferencias,
  transferenciasEnOrden,
  transferenciasJuntas,
  type CapituloHilos,
  type IdBanco,
} from "./cpp-hilos";

describe("los órdenes del modelo", () => {
  test("three steps each give twenty orders, and only two keep both", () => {
    const r = resultados(contador);
    expect(r.total).toBe(20);
    expect(r.cuenta.get(43)).toBe(2);
    expect(r.cuenta.get(42)).toBe(18);
  });

  test("a lock and an atomic leave only the right total", () => {
    expect([...resultados(contadorConCerrojo).cuenta.keys()]).toEqual([43]);
    expect([...resultados(contadorAtomico).cuenta.keys()]).toEqual([43]);
  });

  test("the fused loop still loses, in the same orders", () => {
    const r = resultados(fundido);
    expect(r.cuenta.get(2 * MILLON)).toBe(2);
    expect(r.cuenta.get(MILLON)).toBe(18);
  });
});

test("the real runs agree with what the class says about them", () => {
  for (const c of CORRIDAS_O0) expect(Number(c)).toBeLessThan(2 * MILLON);
  expect(new Set(CORRIDAS_O0).size).toBe(4);
  expect(new Set(CORRIDAS_O1)).toEqual(new Set([String(2 * MILLON)]));
});

describe("el registro de ThreadSanitizer", () => {
  const corrido = (crear: typeof contador, orden: string) => {
    const m = crear();
    for (const h of orden) m.paso(h);
    return m;
  };

  test("it flags the write that clang's run flagged, with a right total", () => {
    const m = corrido(contador, "aaabbb");
    expect(m.valor("cuenta")).toBe(43);
    expect(m.conflictos.some((c) => c.escribe && c.escribioAntes)).toBe(true);
    expect(TSAN_REAL[1]).toContain("Write of size 4");
    expect(TSAN_REAL[3]).toContain("Previous write");
    expect(TSAN_REAL.at(-2)).toBe("2000");
  });

  test("a lock orders every access in every run", () => {
    for (const { m } of ordenes(contadorConCerrojo))
      expect(m.conflictos).toEqual([]);
    for (const { m } of ordenes(contadorAtomico))
      expect(m.conflictos).toEqual([]);
  });

  test("a check then act has no data race, and still fails", () => {
    const fallan = ordenes(colaPartida).filter(({ m }) => m.fallo);
    expect(fallan.length).toBeGreaterThan(0);
    for (const { m } of fallan) expect(m.conflictos).toEqual([]);
    expect(ordenes(colaEntera).filter(({ m }) => m.fallo)).toEqual([]);
  });
});

test("the invariant holds only inside one critical section", () => {
  expect(ordenes(moverPartido).some(({ m }) => m.fallo)).toBe(true);
  expect(ordenes(moverEntero).some(({ m }) => m.fallo)).toBe(false);
  for (const { m } of ordenes(moverPartido)) expect(m.conflictos).toEqual([]);
});

test("two locks jam only when taken one by one in opposite order", () => {
  const atascos = (crear: typeof transferencias) =>
    ordenes(crear).filter(({ m }) => m.fallo?.id === "parados").length;
  expect(atascos(transferencias)).toBeGreaterThan(0);
  expect(atascos(transferenciasEnOrden)).toBe(0);
  expect(atascos(transferenciasJuntas)).toBe(0);
});

test("the loop saves what the if breaks", () => {
  const ifs = "aaabbbbbcccccaa";
  const m = dosConsumidores({ bucle: false });
  for (const h of ifs) if (m.listos().includes(h)) m.paso(h);
  expect(m.fallo?.id).toBe("vacia");
  const conFalloBucle = ordenes(() => dosConsumidores({ bucle: true })).filter(
    ({ m: k }) => k.fallo?.id === "vacia",
  );
  expect(conFalloBucle).toEqual([]);
});

test("request_stop wakes wait with false", () => {
  const ultimo = CAPITULOS_HILOS.parar().at(-1)!;
  expect(ultimo.foto.salida).toEqual([PARAR_REAL]);
});

test("every chapter ends where it says, and its answers are real", () => {
  for (const id of Object.keys(CAPITULOS_HILOS) as CapituloHilos[]) {
    const pasos = CAPITULOS_HILOS[id]();
    expect(pasos.length, id).toBeGreaterThan(0);
    for (const p of pasos) {
      if (!p.predice) continue;
      expect(
        p.predice.opciones.map((o) => o.id),
        `${id}: ${p.predice.pregunta}`,
      ).toContain(p.predice.respuesta);
    }
    for (const p of pasos)
      for (const l of p.lineas)
        expect(l, id).toBeLessThan(p.codigo?.length ?? 0 + 1);
  }
});

test("the chapters that fail end in the failure they promise", () => {
  const fallo = (c: CapituloHilos) =>
    CAPITULOS_HILOS[c]().at(-1)!.foto.fallo?.id;
  expect(fallo("sin-join")).toBe("terminate");
  expect(fallo("excepcion-hilo")).toBe("excepcion");
  expect(fallo("comprobar")).toBe("vacia");
  expect(fallo("invariante")).toBe("invariante");
  expect(fallo("interbloqueo")).toBe("parados");
  expect(fallo("con-if")).toBe("vacia");
  expect(fallo("aviso-1")).toBe("dormidos");
  expect(fallo("sin-cerrojo")).toBe("dormidos");
  expect(fallo("cerrar-todos")).toBeUndefined();
});

test("the benches mark what the run gave", () => {
  const correr = (b: IdBanco, orden: string) => {
    const m = BANCOS[b].crear();
    for (const h of orden) m.paso(h);
    return logrosDe(b, m);
  };
  expect(correr("contador", "ababab")).toEqual(["pierde"]);
  expect(correr("contador", "aaabbb")).toEqual(["salva"]);
  expect(correr("transferir", "ab")).toEqual(["atasca"]);
  expect(correr("transferir", "aaaaabbbbb")).toEqual(["esquiva"]);
});

test("readers share the lock and the writer waits for them", () => {
  const pasos = CAPITULOS_HILOS.lectores();
  expect(
    pasos.filter((p) => p.predice).map((p) => p.predice!.respuesta),
  ).toEqual(["si", "no"]);
});

test("a semaphore lets in two and holds the third", () => {
  const pasos = CAPITULOS_HILOS.semaforo();
  expect(pasos.find((p) => p.predice)!.predice!.respuesta).toBe("espera");
  expect(pasos.at(-1)!.foto.fallo).toBeUndefined();
});
