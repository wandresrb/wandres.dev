import { describe, expect, it } from "bun:test";
import { METRO, Skiplist } from "./skiplist";
import type { PasoSkip } from "./skiplist-foto";
import {
  guionAtajos,
  guionBuscar,
  guionEficiente,
  guionProblema,
  guionVias,
} from "./skiplist-guiones";
import {
  guionCifras,
  guionGarantias,
  guionPuesto,
  guionRango,
} from "./skiplist-guiones-garantias";
import {
  SEMILLA_CLASE,
  guionBorrar,
  guionForma,
  guionMoneda,
  guionOrden,
} from "./skiplist-guiones-moneda";
import {
  guionComparacion,
  guionConcurrencia,
  guionContada,
  guionLlevar,
  guionAzar,
  guionRompe,
  guionUsos,
  listaAtacada,
} from "./skiplist-guiones-resumen";
import {
  borrarLibre,
  buscarLibre,
  insertarLibre,
  listaLibre,
} from "./skiplist-libre";
import {
  medirChoques,
  medirCorridas,
  medirForma,
  medirInsercion,
  medirNivelesPerfectos,
  medirNodosTocados,
  medirOrden,
  medirPorNivel,
  medirTorreMayor,
  peorSemilla,
} from "./skiplist-medidas";
import { azar } from "./sondeo-medidas";

const metro = () => Skiplist.conAlturas(METRO);

describe("Skiplist", () => {
  it("guarda las claves en orden con cualquier orden de llegada", () => {
    const s = new Skiplist({ semilla: 3 });
    const r = azar(1);
    const claves = new Set<number>();
    for (let i = 0; i < 300; i++) {
      const c = Math.floor(r() * 500);
      s.insertar(c);
      claves.add(c);
    }
    expect(s.claves()).toEqual([...claves].sort((a, b) => a - b));
    expect(s.verificar()).toBe(true);
  });

  it("sigue la búsqueda de 45 de la lección", () => {
    const b = metro().buscar(45);
    expect(b.encontrada).toBe(false);
    expect(b.final).toBe(40);
    expect(b.saltos).toBe(2);
    expect(b.porNivel).toEqual([1, 0, 1]);
    expect(b.decisiones.map((d) => d.accion)).toEqual([
      "avanza",
      "baja",
      "baja",
      "avanza",
      "baja",
    ]);
  });

  it("encuentra todas las claves y ninguna que no esté", () => {
    const s = new Skiplist({ semilla: 9 });
    for (let c = 0; c < 200; c += 2) s.insertar(c);
    for (let c = 0; c < 200; c++)
      expect(s.buscar(c).encontrada).toBe(c % 2 === 0);
  });

  it("no encuentra casi nada si no baja", () => {
    const s = metro();
    const b = s.buscar(40, { hasta: s.nivel });
    expect(b.encontrada).toBe(false);
    expect(b.final).toBe(30);
    expect(s.buscar(30, { hasta: s.nivel }).encontrada).toBe(true);
  });

  it("solo por abajo es una lista: visita cada clave anterior", () => {
    expect(metro().buscar(60, { desde: 0 }).saltos).toBe(7);
  });

  it("inserta 25 como en el ejemplo de la lección", () => {
    const s = metro();
    const i = s.insertar(25, 1);
    expect(i.nuevo).toBe(true);
    expect(i.previos).toEqual([20, 10, null]);
    expect(i.escrituras.map((e) => [e.nivel, e.de, e.a])).toEqual([
      [0, 25, 30],
      [0, 20, 25],
      [1, 25, 30],
      [1, 10, 25],
    ]);
    expect(s.enlaces(1).map((e) => e.a)).toEqual([10, 25, 30, 50, null]);
    expect(s.enlaces(2).map((e) => e.a)).toEqual([30, null]);
    expect(s.verificar()).toBe(true);
  });

  it("una clave repetida no cambia nada", () => {
    const s = metro();
    const i = s.insertar(30);
    expect(i.nuevo).toBe(false);
    expect(s.n).toBe(7);
    expect(i.escrituras).toEqual([]);
  });

  it("la altura sale de contar caras seguidas", () => {
    const tiros = [true, true, false, false];
    const s = new Skiplist({ moneda: () => tiros.shift()! });
    expect(s.insertar(1).tiros).toEqual([true, true, false]);
    expect(s.torres()).toEqual([{ clave: 1, altura: 2 }]);
    expect(s.insertar(2).tiros).toEqual([false]);
    expect(s.nivel).toBe(2);
  });

  it("borrar quita la torre de cada nivel y baja la cabecera", () => {
    const s = metro();
    const b = s.borrar(30);
    expect(b.estaba).toBe(true);
    expect(b.previos).toEqual([20, 10, null]);
    expect(b.escrituras.map((e) => [e.nivel, e.de, e.a])).toEqual([
      [2, null, null],
      [1, 10, 50],
      [0, 20, 40],
    ]);
    expect(s.nivel).toBe(1);
    expect(s.claves()).toEqual([5, 10, 20, 40, 50, 60]);
    expect(s.verificar()).toBe(true);
    expect(s.borrar(31).estaba).toBe(false);
  });

  it("recorre un rango por el nivel 0", () => {
    const r = metro().rango(20, 50);
    expect(r.claves).toEqual([20, 30, 40, 50]);
    expect(r.camino).toEqual([20, 30, 40, 50, 60]);
    expect(metro().rango(21, 39).claves).toEqual([30]);
  });

  it("suma los anchos de los enlaces para saber el puesto", () => {
    const s = metro();
    const p = s.puesto(40);
    expect(p.puesto).toBe(5);
    expect(p.tramos.map((t) => t.ancho)).toEqual([4, 1]);
    expect(s.claves().map((c) => s.puesto(c).puesto)).toEqual([
      1, 2, 3, 4, 5, 6, 7,
    ]);
  });

  it("los anchos cuentan las claves que salta cada enlace", () => {
    const anchos = metro()
      .enlaces(1)
      .map((e) => e.ancho);
    expect(anchos).toEqual([2, 2, 2, 2]);
  });

  it("una búsqueda sobre una inserción a medias sigue acertando", () => {
    const s = new Skiplist({ semilla: 5 });
    for (let c = 0; c < 64; c += 2) s.insertar(c);
    const claves = s.claves();
    let vistas = 0;
    s.insertar(33, 3, () => {
      vistas++;
      for (const c of claves) expect(s.buscar(c).encontrada).toBe(true);
    });
    expect(vistas).toBe(8);
  });

  it("cuenta dos escrituras por nivel de la torre", () => {
    expect(metro().insertar(25, 2).escrituras).toHaveLength(6);
  });

  it("rechaza una clave que no es un entero", () => {
    expect(() => metro().insertar(1.5)).toThrow();
  });
});

describe("medidas", () => {
  it("cada nivel perfecto parte el viaje por la mitad", () => {
    const m = medirNivelesPerfectos(1023, 6);
    for (let k = 1; k < 5; k++)
      expect(m[k]!.saltos / m[k - 1]!.saltos).toBeLessThan(0.6);
  });

  it("el orden creciente tuerce al árbol y no a la skiplist", () => {
    const [m] = medirOrden([1000], 7);
    expect(m!.arbol).toBeGreaterThan(400);
    expect(m!.lista).toBeLessThan(30);
  });

  it("cada nivel tiene cerca de la mitad de torres", () => {
    const { conteo, esperado, enlaces } = medirForma(1024, 7);
    for (let k = 0; k < 4; k++)
      expect(Math.abs(conteo[k]! - esperado[k]!)).toBeLessThan(
        esperado[k]! / 5,
      );
    expect(enlaces).toBeGreaterThan(1.8);
    expect(enlaces).toBeLessThan(2.2);
  });

  it("cada nivel cuesta alrededor de un salto", () => {
    const m = medirPorNivel(1024, 500, 7);
    expect(m.total / m.niveles).toBeLessThan(2);
  });

  it("las corridas se juntan y la peor existe", () => {
    const c = medirCorridas(256, 200);
    expect(c.cuenta.reduce((a, b) => a + b, 0)).toBe(200);
    expect(c.peor).toBeGreaterThan(c.mediana);
    expect(c.peor).toBeLessThan(64);
  });

  it("la peor semilla es mucho peor que la mediana", () => {
    const m = peorSemilla(32, 500);
    expect(m.saltos).toBeGreaterThan(2 * m.mediana);
  });

  it("un millón de claves levanta una torre cerca del nivel 20", () => {
    const h = medirTorreMayor(1_000_000, 1);
    expect(h).toBeGreaterThan(15);
    expect(h).toBeLessThan(32);
  });

  it("dos inserciones casi nunca escriben el mismo enlace", () => {
    const m = medirChoques(1024, 200, 5);
    expect(m.choques).toBeLessThan(0.05);
    expect(m.escrituras).toBeGreaterThan(3);
    expect(m.escrituras).toBeLessThan(5);
  });

  it("insertar escribe unos 4 enlaces", () => {
    const m = medirInsercion(1000, 5);
    expect(m.escrituras).toBeGreaterThan(3.5);
    expect(m.escrituras).toBeLessThan(4.5);
    expect(m.rotaciones).toBeGreaterThan(0);
  });

  it("un árbol de nodos anchos visita menos nodos", () => {
    const m = medirNodosTocados(100_000, 5);
    expect(m.b).toBeLessThan(m.lista / 2);
  });
});

describe("guiones", () => {
  const GUIONES: Record<string, () => PasoSkip[]> = {
    guionProblema,
    guionVias,
    guionBuscar,
    guionAtajos,
    guionEficiente,
    guionMoneda,
    guionOrden,
    guionForma,
    guionBorrar,
    guionGarantias,
    guionCifras,
    guionPuesto,
    guionConcurrencia,
    guionComparacion,
    guionUsos,
    guionContada,
    guionLlevar,
    rango: () => guionRango(20, 50),
    guionRompe,
    azar: () => guionAzar(false),
    azarPorClave: () => guionAzar(true),
  };

  for (const [nombre, guion] of Object.entries(GUIONES))
    it(`${nombre} dibuja o mide en cada paso y su respuesta es una opción`, () => {
      for (const p of guion()) {
        expect(
          Boolean(
            p.foto ||
            p.medida ||
            p.filas ||
            p.tabla ||
            p.tarjetas ||
            p.comparativa,
          ),
        ).toBe(true);
        expect(p.codigo?.length).toBeGreaterThan(0);
        expect(p.texto).not.toMatch(/undefined|NaN|\*\*/);
        if (p.predice?.opciones)
          expect(p.predice.opciones.map((o) => o.valor)).toContain(
            p.predice.respuesta,
          );
        if (!p.foto) continue;
        const columnas = new Set(p.foto.torres.map((t) => t.clave));
        for (const e of p.foto.enlaces) {
          if (e.de !== null) expect(columnas.has(e.de)).toBe(true);
          if (e.a !== null) expect(columnas.has(e.a)).toBe(true);
        }
      }
    });

  it("la semilla de la clase da las monedas de la lección", () => {
    const s = Skiplist.conAlturas(METRO, { semilla: SEMILLA_CLASE });
    expect(s.insertar(25).tiros).toEqual([true, false]);
    expect(s.insertar(45).tiros).toEqual([true, true, true, false]);
    expect(s.insertar(70).tiros).toEqual([false]);
  });

  it("la búsqueda de 45 pide decidir y termina en 40", () => {
    const pasos = guionBuscar();
    expect(pasos.filter((p) => p.predice).length).toBe(5);
    expect(pasos.at(-1)!.foto!.tren).toEqual({ en: 40, nivel: 0 });
  });

  it("la altura por clave convierte las impares en una lista", () => {
    expect(listaAtacada(true).nivel).toBe(0);
    expect(listaAtacada(false).nivel).toBeGreaterThan(0);
  });

  it("la lista libre inserta, busca y borra sobre la misma estructura", () => {
    const s = listaLibre([8, 15, 23], "media", 3);
    expect(insertarLibre(s, 30).pasos.length).toBeGreaterThan(2);
    expect(s.claves()).toEqual([8, 15, 23, 30]);
    expect(buscarLibre(s, 30, false).busqueda.encontrada).toBe(true);
    expect(borrarLibre(s, 30).estaba).toBe(true);
    expect(borrarLibre(s, 30).estaba).toBe(false);
    expect(s.verificar()).toBe(true);
  });

  it("sin bajar puede negar una clave que está", () => {
    const s = listaLibre([8, 15, 23, 31, 42, 56, 64, 77], "media", 3);
    const negadas = s
      .claves()
      .filter((c) => !buscarLibre(s, c, true).busqueda.encontrada);
    expect(negadas.length).toBeGreaterThan(0);
  });

  it("la moneda siempre en cruz deja una lista", () => {
    expect(listaLibre([1, 2, 3, 4], "cruz", 1).nivel).toBe(0);
  });
});
