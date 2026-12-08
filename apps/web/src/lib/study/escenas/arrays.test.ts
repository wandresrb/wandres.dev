import { describe, expect, test } from "bun:test";
import {
  ArrayEnMemoria,
  Bloque,
  BloqueNarrado,
  Memoria,
  accesoC,
  accesoRust,
  arrayDeValores,
  direccionPixel,
  guionBorrar,
  guionError,
  guionExtremo,
  guionFuera,
  guionInsertar,
  guionLeer,
  guionLista,
  guionPosicion,
  guionReferencias,
  guionRejilla,
  guionSecuencia,
  guionSinLongitud,
  guionSwap,
  guionTira,
  guionTotal,
  listaEnMemoria,
  movidosPorPosicion,
  pasosFuera,
  pasosLectura,
  pasosPixel,
  pasosReferencia,
  sensor,
  tiraDe,
  totalDeSecuencia,
  type Pieza,
} from "./arrays";

const piezas = (p: { cintas: { piezas: Pieza[] }[] }, k = 0) =>
  p.cintas[k]!.piezas;

describe("la memoria de la escena", () => {
  test("a value spans its bytes, and reading gives back what was written", () => {
    const mem = new Memoria(64);
    mem.escribir(8, "i32", 300);
    expect(mem.leer(8, "i32")).toBe(300);
    expect([mem.byte(8), mem.byte(9), mem.byte(10), mem.byte(11)]).toEqual([
      44, 1, 0, 0,
    ]);
    mem.escribir(16, "f64", 21.5);
    expect(mem.leer(16, "f64")).toBe(21.5);
  });

  test("the address is base + i × size, for both types", () => {
    const a = arrayDeValores(1000, "i32", [10, 20, 30, 40, 50]);
    expect(a.direccion(3)).toBe(1012);
    expect(a.leer(3)).toBe(40);
    const r = new ArrayEnMemoria(new Memoria(3000), 2000, "f64", 6);
    expect([0, 1, 5].map((i) => r.direccion(i))).toEqual([2000, 2008, 2040]);
    expect(2000 + 1000 * 8).toBe(10_000);
  });

  test("reading costs the same at any position of a million values", () => {
    const s = sensor();
    expect(s.longitud).toBe(1_000_000);
    const cerca = accesoC(s, 3);
    const lejos = accesoC(s, 734_219);
    expect(cerca.operaciones).toBe(3);
    expect(lejos.operaciones).toBe(3);
    expect(lejos.direccion).toBe(2000 + 734_219 * 8);
    expect(lejos.valor).toBe(s.leer(734_219));
  });

  test("C reads what is there and Rust stops, two operations later", () => {
    const final = guionFuera().at(-1)!;
    expect(final.programa).toBe("rust");
    const a = arrayDeValores(1000, "i32", [10, 20, 30, 40, 50], 2000);
    a.mem.escribir(1400, "i32", 4821);
    expect(accesoC(a, 100)).toMatchObject({ valor: 4821, operaciones: 3 });
    expect(accesoRust(a, 100)).toMatchObject({
      detenido: true,
      operaciones: 2,
    });
    expect(accesoRust(a, 4)).toMatchObject({ valor: 50, operaciones: 5 });
    expect(accesoRust(a, 5).detenido).toBe(true);
  });

  test("a far position folds what lies between, and counts it", () => {
    const pasos = pasosLectura(sensor(), 734_219);
    const tira = piezas(pasos.at(-1)!);
    const pliegue = tira.find((p) => p.pliegue);
    expect(pliegue?.omitidos).toBe(734_219 - 3);
    expect(tira.find((p) => p.id === "c734219")).toMatchObject({
      tono: "foco",
      dir: 2000 + 734_219 * 8,
    });
  });

  test("every jump lands on a piece of the stage", () => {
    const pasos = [
      ...guionTira(),
      ...guionLeer(),
      ...guionRejilla(),
      ...guionFuera(),
      ...guionLista(),
      ...guionReferencias(),
      ...[6, 7, 8, 150].flatMap((i) => pasosFuera("c", i)),
    ];
    for (const p of pasos) {
      const ids = p.cintas.flatMap((c) => c.piezas.map((q) => q.id));
      for (const s of p.saltos) {
        expect(ids).toContain(s.desde);
        expect(ids).toContain(s.hasta);
      }
      expect(new Set(ids).size).toBe(ids.length);
    }
  });

  test("a fold only appears when it hides something", () => {
    const a = arrayDeValores(1000, "i32", [10, 20, 30, 40, 50], 2048);
    for (const foco of [5, 6, 7]) {
      const pliegue = tiraDe(a, { foco }).piezas.find((p) => p.pliegue);
      expect(pliegue).toBeUndefined();
    }
    const cerca = tiraDe(sensor(), { foco: 2 }).piezas;
    expect(cerca.some((p) => p.pliegue)).toBe(false);
  });

  test("the array alone shows all its values", () => {
    const a = arrayDeValores(1000, "i32", [1, 2, 3, 4, 5, 6, 7, 8]);
    const ids = tiraDe(a, { soloArray: true }).piezas.map((p) => p.id);
    expect(ids).toEqual(["c0", "c1", "c2", "c3", "c4", "c5", "c6", "c7"]);
  });

  test("memory alone does not say how many values are in use", () => {
    const pasos = guionSinLongitud();
    const pregunta = pasos.find((p) => p.predice)!;
    expect(pregunta.estaciones.map((e) => e.nombre)).not.toContain("longitud");
    const final = pasos.at(-1)!;
    expect(final.estaciones.find((e) => e.nombre === "longitud")?.valor).toBe(
      "6",
    );
    expect(piezas(final).map((p) => p.valor)).toEqual([
      "5",
      "8",
      "13",
      "21",
      "34",
      "55",
      "7",
      "40",
    ]);
    expect(
      piezas(final)
        .slice(6)
        .every((p) => p.tono === "ajena"),
    ).toBe(true);
  });

  test("a near position folds nothing, and the jump leaves the base", () => {
    const a = arrayDeValores(1000, "i32", [10, 20, 30, 40, 50]);
    const pasos = pasosLectura(a, 3);
    expect(pasos.map((p) => p.fase)).toEqual([
      "mira",
      "multiplica",
      "suma",
      "lee",
    ]);
    const final = pasos.at(-1)!;
    expect(piezas(final).some((p) => p.pliegue)).toBe(false);
    expect(final.saltos).toEqual([
      { id: "s0", desde: "c0", hasta: "c3", vivo: true },
    ]);
    expect(final.accesos.at(-1)).toMatchObject({
      operaciones: 3,
      recorrer: 3,
      direccion: 1012,
    });
  });

  test("a question hides its answer on the stage", () => {
    for (const p of [
      ...guionTira(),
      ...guionLeer(),
      ...guionRejilla(),
      ...guionFuera(),
      ...guionLista(),
      ...guionReferencias(),
    ]) {
      if (!p.predice) continue;
      const texto = JSON.stringify({
        e: p.estaciones.map((s) => s.valor),
        c: p.cintas.map((c) =>
          c.piezas
            .filter((x) => x.tono === "foco")
            .map((x) => [x.dir, x.valor]),
        ),
      });
      expect(texto, p.predice.enunciado).not.toContain(
        `"${String(p.predice.respuesta)}"`,
      );
      expect(p.saltos.filter((s) => s.vivo)).toEqual([]);
    }
  });

  test("every question's answer is one of its options", () => {
    for (const p of [
      ...guionTira(),
      ...guionLeer(),
      ...guionRejilla(),
      ...guionFuera(),
      ...guionLista(),
      ...guionReferencias(),
    ]) {
      if (!p.predice) continue;
      const valores = p.predice.opciones!.map((o) => o.valor);
      expect(valores).toContain(p.predice.respuesta);
      expect(new Set(valores).size).toBe(valores.length);
    }
  });

  test("a pixel's address follows its row, in the class's numbers", () => {
    expect(direccionPixel(5000, 6, 4, 2, 3)).toEqual({
      saltadas: 12,
      posicion: 15,
      bytes: 60,
      direccion: 5060,
    });
    expect(direccionPixel(0, 1920, 4, 2, 3)).toMatchObject({
      posicion: 3843,
      bytes: 15_372,
    });
    const final = pasosPixel(1, 2).at(-1)!;
    expect(final.rejilla?.foco).toEqual({ f: 1, c: 2 });
    expect(final.rejilla?.posicion).toBe(8);
    expect(guionRejilla()[0]!.rejilla?.aplanada).toBe(false);
    expect(guionRejilla()[1]!.rejilla?.aplanada).toBe(true);
  });

  test("the list walks its real links and the array jumps", () => {
    const l = listaEnMemoria([10, 20, 30, 40, 50, 60, 70, 80]);
    expect(l.leer(0)).toMatchObject({ valor: 10, saltos: 0 });
    expect(l.leer(3)).toMatchObject({ valor: 40, saltos: 3 });
    expect(l.leer(7)).toMatchObject({ valor: 80, saltos: 7 });
    const final = guionLista().at(-1)!;
    expect(final.conteo).toEqual({
      arrayLecturas: 3,
      arraySaltos: 0,
      listaLecturas: 3,
      listaSaltos: 10,
    });
  });

  test("uneven values break the sum, and references restore it", () => {
    const enLinea = pasosReferencia("linea", 2);
    expect(enLinea.at(-1)!.leido).toBe("l");
    const ref = pasosReferencia("referencias", 2).at(-1)!;
    expect(ref.leido).toBe("elefante");
    expect(ref.saltos.filter((s) => s.vivo)).toHaveLength(1);
    expect(guionReferencias().some((p) => p.fase === "cae-mal")).toBe(true);
  });

  test("the C/Rust stage names the neighbour it reads", () => {
    const c = pasosFuera("c", 100).at(-1)!;
    expect(c.leido).toBe("4821");
    expect(piezas(c).find((p) => p.dir === 1400)?.rotulo).toBe("clave");
    const rust = pasosFuera("rust", 100).at(-1)!;
    expect(rust.fase).toBe("detiene");
    expect(rust.leido).toBeUndefined();
    expect(pasosFuera("rust", 2).at(-1)!.leido).toBe("30");
  });
});

describe("el bloque de la escena", () => {
  test("inserting shifts n − i values from the end", () => {
    const b = new Bloque(8, [5, 8, 13, 21, 34, 55]);
    const orden: number[] = [];
    const movidos = b.insertar(2, 9, { ver: (c) => orden.push(c.desde) });
    expect(movidos).toBe(4);
    expect(orden).toEqual([5, 4, 3, 2]);
    expect(b.valores()).toEqual([5, 8, 9, 13, 21, 34, 55]);
  });

  test("copying forwards loses the 13 and the 21", () => {
    const b = new Bloque(5, [5, 8, 13, 21]);
    b.insertar(1, 9, { adelante: true });
    expect(b.valores()).toEqual([5, 9, 8, 8, 8]);
  });

  test("deleting shifts n − i − 1 values from the start", () => {
    const b = new Bloque(8, [5, 8, 13, 21, 34, 55]);
    const orden: number[] = [];
    expect(b.borrar(2, { ver: (c) => orden.push(c.desde) })).toBe(3);
    expect(orden).toEqual([3, 4, 5]);
    expect(b.valores()).toEqual([5, 8, 21, 34, 55]);
  });

  test("swap_remove moves one value and gives up the order", () => {
    const b = new Bloque(5, [5, 8, 13, 21, 34]);
    expect(b.swapRemove(1)).toBe(1);
    expect(b.valores()).toEqual([5, 34, 13, 21]);
    expect(b.swapRemove(3)).toBe(0);
    expect(b.valores()).toEqual([5, 34, 13]);
  });

  test("the end costs nothing, and a full block refuses", () => {
    const b = new Bloque(3, [1, 2]);
    expect(b.insertar(2, 3)).toBe(0);
    expect(b.borrar(2)).toBe(0);
    expect(b.insertar(2, 3)).toBe(0);
    expect(b.insertar(0, 9)).toBeUndefined();
    expect(b.valores()).toEqual([1, 2, 3]);
  });

  test("the steps end on what the block holds", () => {
    const n = new BloqueNarrado(8, [5, 8, 13, 21, 34, 55]);
    const pasos = n.ejecutar({ op: "insertar", i: 2, x: 9 });
    const final = pasos.at(-1)!;
    expect(final.movidos).toBe(4);
    expect(
      final.foto.celdas.slice(0, final.foto.longitud).map((c) => c?.valor),
    ).toEqual([5, 8, 9, 13, 21, 34, 55]);
    expect(pasos.filter((p) => p.fase === "copia")).toHaveLength(4);
    expect(pasos.find((p) => p.fase === "copia")).toMatchObject({
      desde: 5,
      hacia: 6,
    });
  });

  test("a copy leaves a stale value behind, in the real memory too", () => {
    const n = new BloqueNarrado(8, [5, 8, 13]);
    const copia = n
      .ejecutar({ op: "insertar", i: 0, x: 1 })
      .find((p) => p.fase === "copia")!;
    expect(copia.foto.celdas[2]).toMatchObject({ valor: 13, viejo: true });
    expect(copia.foto.celdas[3]).toMatchObject({ valor: 13 });
  });

  test("the guided insertion asks how many and which goes first", () => {
    const pasos = guionInsertar();
    const preguntas = pasos.flatMap((p) => (p.predice ? [p.predice] : []));
    expect(preguntas.map((p) => p.respuesta)).toEqual([4, 5]);
    expect(pasos.at(-1)!.movidos).toBe(4);
  });

  test("the error's trace names what it lost", () => {
    const pasos = guionError(true);
    expect(pasos.at(-1)!.perdidos).toEqual([13, 21]);
    expect(pasos.at(-1)!.foto.celdas.map((c) => c?.valor)).toEqual([
      5, 9, 8, 8, 8,
    ]);
    expect(guionError(false).at(-1)!.perdidos).toEqual([]);
  });

  test("the guided deletion and the shortcut count their moves", () => {
    expect(guionBorrar().at(-1)!.movidos).toBe(3);
    expect(guionBorrar().flatMap((p) => p.predice?.respuesta ?? [])).toEqual([
      3, 3,
    ]);
    expect(guionSwap().at(-1)!.movidos).toBe(1);
  });

  test("the sequence of the class adds up to 8", () => {
    const final = guionSecuencia().at(-1)!;
    expect(final.bitacora.map((f) => f.mueve)).toEqual([3, 1, 4, 0, 0]);
    expect(final.bitacora.map((f) => f.array)).toEqual([
      "5, 10, 20, 30",
      "5, 10, 20, 25, 30",
      "10, 20, 25, 30",
      "10, 20, 25, 30, 40",
      "10, 20, 25, 30",
    ]);
  });

  test("taking from the far end costs nothing", () => {
    const final = guionExtremo().at(-1)!;
    const mueve = final.bitacora.map((f) => f.mueve);
    expect(mueve).toEqual([4, 3, 2, 1, 0, 0, 0, 0, 0, 0]);
  });
});

describe("lo que se mide", () => {
  test("each position moves n − i, and deleting one less", () => {
    expect(movidosPorPosicion(4, "insertar")).toEqual([4, 3, 2, 1, 0]);
    expect(movidosPorPosicion(4, "borrar")).toEqual([3, 2, 1, 0]);
  });

  test("three insertions at the start move 3, at the end 0", () => {
    expect(totalDeSecuencia("inicio", 3).at(-1)).toBe(3);
    expect(totalDeSecuencia("final", 3).at(-1)).toBe(0);
    expect(totalDeSecuencia("inicio", 5).at(-1)).toBe(10);
    expect(totalDeSecuencia("inicio", 7).at(-1)).toBe(21);
  });

  test("the total grows with the square, and random is half of it", () => {
    const inicio = totalDeSecuencia("inicio", 2000);
    expect(inicio[1999]! / inicio[999]!).toBeGreaterThan(3.9);
    expect(inicio[1999]! / inicio[999]!).toBeLessThan(4.1);
    const azar = totalDeSecuencia("azar", 2000).at(-1)!;
    expect(azar / inicio.at(-1)!).toBeGreaterThan(0.45);
    expect(azar / inicio.at(-1)!).toBeLessThan(0.55);
    expect(totalDeSecuencia("azar", 2000)).toEqual(
      totalDeSecuencia("azar", 2000),
    );
  });

  test("the guided charts stop on their questions without the answer", () => {
    for (const p of [...guionPosicion(), ...guionTotal()]) {
      if (!p.predice) continue;
      expect(p.predice.opciones!.map((o) => o.valor)).toContain(
        p.predice.respuesta,
      );
    }
    const pos = guionPosicion();
    const pregunta = pos.find((p) => p.predice)!;
    expect(pregunta.hasta).toBeLessThanOrEqual(pregunta.pos);
  });
});
