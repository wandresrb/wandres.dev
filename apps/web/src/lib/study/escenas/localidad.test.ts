import { describe, expect, test } from "bun:test";
import {
  BYTES_ENTERO,
  Cache,
  enFila,
  fallosDeMatrizGrande,
  fallosRecorriendo,
  insertarEnOrden,
  nodosDispersos,
  pasadas,
  porColumnas,
  porFilas,
  simular,
  tiempoNs,
} from "./localidad";
import { carreraMapas, carreraMatriz, guionCampos } from "./localidad-carreras";
import { CAPITULOS_LINEAS, guionLibre, guionLineas } from "./localidad-guiones";
import {
  CAPITULOS_MEDIDA,
  guionMedida,
  serieSalto,
  serieTamano,
  tablaRegistros,
} from "./localidad-medidas";

const CHICA = { bytesLinea: 64, lineas: 4 };

function fallosIngenuos(direcciones: readonly number[], lineas: number) {
  let dentro: number[] = [];
  let fallos = 0;
  for (const d of direcciones) {
    const l = Math.floor(d / 64);
    if (!dentro.includes(l)) fallos++;
    dentro = [...dentro.filter((x) => x !== l), l].slice(-lineas);
  }
  return fallos;
}

describe("la caché", () => {
  test("a miss brings the whole line, so its neighbours hit", () => {
    const c = new Cache(CHICA);
    expect(c.leer(20).acierto).toBe(false);
    expect(c.leer(36).acierto).toBe(true);
    expect(c.leer(63).acierto).toBe(true);
    expect(c.leer(64).acierto).toBe(false);
    expect(c.aciertos).toBe(2);
    expect(c.fallos).toBe(2);
  });

  test("the least recently used line leaves, not the oldest arrival", () => {
    const c = new Cache({ bytesLinea: 64, lineas: 2 });
    c.leer(0);
    c.leer(64);
    c.leer(0);
    const l = c.leer(128);
    expect(l.expulsada).toBe(1);
    expect(l.hueco).toBe(1);
    expect(c.foto().huecos).toEqual([0, 2]);
    expect(c.leer(0).acierto).toBe(true);
    expect(c.leer(64).acierto).toBe(false);
  });

  test("it agrees with the plain version on an arbitrary trace", () => {
    const traza: number[] = [];
    let x = 17;
    for (let i = 0; i < 3000; i++) {
      x = (x * 1103515245 + 12345) % 2147483648;
      traza.push(x % 2048);
    }
    for (const lineas of [1, 2, 4, 8, 16]) {
      const cuenta = simular(traza, { bytesLinea: 64, lineas });
      expect(cuenta.fallos).toBe(fallosIngenuos(traza, lineas));
      expect(cuenta.aciertos + cuenta.fallos).toBe(traza.length);
    }
  });

  test("it never holds more lines than it has room for", () => {
    const c = new Cache(CHICA);
    for (let d = 0; d < 4096; d += 8) {
      c.leer((d * 7) % 4096);
      const dentro = c.foto().huecos.filter((h) => h !== null);
      expect(dentro.length).toBeLessThanOrEqual(4);
      expect(new Set(dentro).size).toBe(dentro.length);
    }
  });

  test("the next to leave is only named when it is full", () => {
    const c = new Cache(CHICA);
    c.leer(0);
    expect(c.foto().proxima).toBeUndefined();
    for (const d of [64, 128, 192]) c.leer(d);
    expect(c.foto().proxima).toBe(0);
  });
});

describe("contar líneas", () => {
  test("an array of ints misses once per line", () => {
    for (const [n, fallos] of [
      [1000, 63],
      [1600, 100],
      [1_000_000, 62_500],
    ] as const) {
      expect(simular(enFila(n, BYTES_ENTERO), CHICA).fallos).toBe(fallos);
      expect(fallosRecorriendo(n, BYTES_ENTERO)).toBe(fallos);
    }
  });

  test("objects of 64 bytes miss on every read", () => {
    expect(simular(enFila(500, 64), CHICA).fallos).toBe(500);
  });

  test("scattered nodes miss on every jump", () => {
    const nodos = nodosDispersos(1000, 7);
    expect(new Set(nodos.map((d) => Math.floor(d / 64))).size).toBe(1000);
    expect(simular(nodos, CHICA).fallos).toBeGreaterThan(995);
  });

  test("the estimate is the hits plus 100 per miss", () => {
    expect(tiempoNs(937, 63)).toBe(7237);
  });

  test("rows miss one in 8, columns all of them", () => {
    expect(simular(porFilas(8, 8), CHICA).fallos).toBe(8);
    expect(simular(porColumnas(8, 8), CHICA).fallos).toBe(64);
    const grande = { bytesLinea: 64, lineas: 512 };
    expect(simular(porFilas(1000, 8), grande).fallos).toBe(
      fallosDeMatrizGrande().filas,
    );
    expect(simular(porColumnas(1000, 8), grande).fallos).toBe(
      fallosDeMatrizGrande().columnas,
    );
  });

  test("a second pass over what fits costs nothing, over what does not, all", () => {
    const cabe = [...enFila(4, 64)];
    expect(pasadas(cabe, CHICA, 2).map((c) => c.fallos)).toEqual([4, 0]);
    const noCabe = [...enFila(5, 64)];
    expect(pasadas(noCabe, CHICA, 2).map((c) => c.fallos)).toEqual([5, 5]);
  });
});

describe("insertar en orden", () => {
  test("both end up sorted, and the list spends its time arriving", () => {
    const config = { bytesLinea: 64, lineas: 32 };
    const lista = insertarEnOrden("lista", 200, 8, config);
    const vector = insertarEnOrden("vector", 200, 8, config);
    expect(lista.valores).toEqual(vector.valores);
    expect(lista.valores).toEqual([...lista.valores].sort((a, b) => a - b));
    expect(lista.llegar.ns).toBeGreaterThan(lista.sitio.ns * 10);
    expect(lista.ns).toBeGreaterThan(vector.ns * 4);
  });

  test("with huge values moving takes over and the vector loses", () => {
    const config = { bytesLinea: 64, lineas: 32 };
    const lista = insertarEnOrden("lista", 200, 256, config);
    const vector = insertarEnOrden("vector", 200, 256, config);
    expect(vector.ns).toBeGreaterThan(lista.ns);
    expect(vector.sitio.ns).toBeGreaterThan(vector.llegar.ns);
  });
});

describe("medidas", () => {
  test("misses double with the jump until each read has its own line", () => {
    const fallos = serieSalto(64).map((p) => p.fallos);
    expect(fallos.slice(0, 5)).toEqual([64, 128, 256, 512, 1024]);
    expect(fallos.slice(4).every((f) => f === 1024)).toBe(true);
  });

  test("the second pass jumps when the array stops fitting", () => {
    const serie = serieTamano(16);
    const cabe = serie.filter((p) => p.bytes <= 2048);
    const noCabe = serie.filter((p) => p.bytes > 2048);
    expect(cabe.every((p) => p.porCien === 0)).toBe(true);
    expect(noCabe.every((p) => p.porCien === 100)).toBe(true);
  });

  test("a bigger record costs more misses until it fills the line", () => {
    expect(tablaRegistros().map((f) => f.fallos)).toEqual([125, 1000, 1000]);
  });
});

describe("guiones", () => {
  test("every stage script ends with its counts consistent", () => {
    for (const c of CAPITULOS_LINEAS) {
      const pasos = guionLineas(c);
      expect(pasos.length).toBeGreaterThan(3);
      expect(pasos.some((p) => p.predice)).toBe(true);
      for (const p of pasos) {
        const dentro = p.foto.huecos.filter((h) => h !== null);
        expect(dentro.length).toBeLessThanOrEqual(p.config.lineas);
      }
    }
  });

  test("the walk of 80 ints counts 5 misses", () => {
    const conLectura = guionLineas("contar").filter((p) => p.lectura);
    expect(conLectura.at(-1)!.fallos).toBe(5);
    expect(conLectura.at(-1)!.aciertos).toBe(75);
  });

  test("a chosen answer sits on a step the script can reach", () => {
    for (const c of CAPITULOS_MEDIDA) {
      for (const p of guionMedida(c)) {
        const q = p.predice;
        if (q?.opciones)
          expect(q.opciones.map((o) => o.valor)).toContain(q.respuesta);
      }
    }
  });

  test("rows and columns race to their real counts", () => {
    const final = carreraMatriz().at(-1)!;
    expect(final.filas.fallos).toBe(8);
    expect(final.columnas.fallos).toBe(64);
  });

  test("the array and the list take the same steps and not the same misses", () => {
    const pasos = carreraMapas();
    const carrera = pasos.filter((p) => p.lista.visitados === 32);
    expect(carrera[0]!.array.visitados).toBe(32);
    expect(carrera[0]!.array.fallos).toBe(4);
    expect(carrera[0]!.lista.fallos).toBe(32);
  });

  test("the hot field in its own array misses a third as much", () => {
    const final = guionCampos()
      .filter((p) => p.aos.leidas === 24)
      .at(0)!;
    expect(final.aos.fallos).toBe(9);
    expect(final.soa.fallos).toBe(3);
  });

  test("the free run counts both passes on its own", () => {
    const r = guionLibre({
      salto: 1,
      bytesLinea: 64,
      lineas: 4,
      enteros: 48,
    });
    expect(r.primera.fallos).toBe(3);
    expect(r.segunda.fallos).toBe(0);
    expect(r.pasos.at(-1)!.fallos).toBe(3);
  });
});
