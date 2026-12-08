import { describe, expect, test } from "bun:test";
import {
  Almacen,
  Historial,
  arbolDe,
  leerPorRegistro,
  medirBasura,
  medirCamino,
  medirComparar,
  medirDispersion,
  medirMemoria,
  publicar,
} from "./persistente";
import { plano, type FotoP } from "./persistente-foto";
import {
  CUENTAS,
  guionCamino,
  guionEjemplo,
  guionEscala,
  guionObvios,
  guionProblema,
  guionSitio,
} from "./persistente-guiones";
import {
  guionDeshacer,
  guionLiberar,
  guionRompe,
  guionSeguro,
  guionUsos,
} from "./persistente-guiones-vida";
import { Laboratorio } from "./persistente-libre";

function base() {
  const a = new Almacen();
  return { a, v1: arbolDe(a, CUENTAS) };
}

describe("copia de camino", () => {
  test("cambiar un valor copia solo el camino y la versión vieja no cambia", () => {
    const { a, v1 } = base();
    const antes = a.contenido(v1);
    const op = a.cambiar(v1, 6, 20);
    expect(op.creados.length).toBe(3);
    expect(a.contenido(v1)).toEqual(antes);
    expect(a.contenido(op.raiz).find(([c]) => c === 6)).toEqual([6, 20]);
    expect(a.vivos).toBe(8);
  });

  test("insertar 7 crea 4 nodos y comparte 1 y 10", () => {
    const { a, v1 } = base();
    const op = a.insertar(v1, 7, 35);
    expect(op.creados.length).toBe(4);
    expect(a.vivos).toBe(9);
    const de1 = a.alcanzables(v1);
    const de2 = a.alcanzables(op.raiz);
    const comunes = [...de1].filter((id) => de2.has(id));
    expect(comunes.map((id) => a.nodo(id).clave).sort((x, y) => x - y)).toEqual(
      [1, 10],
    );
    expect(a.buscar(v1, 7).encontrado).toBe(false);
    expect(a.buscar(op.raiz, 7).encontrado).toBe(true);
  });

  test("ningún nodo existente se escribe al crear una versión", () => {
    const { a, v1 } = base();
    const ids = a.enOrden(v1);
    const foto = ids.map((id) => ({ ...a.nodo(id), rc: 0 }));
    a.insertar(v1, 7, 35);
    a.cambiar(v1, 1, 99);
    expect(ids.map((id) => ({ ...a.nodo(id), rc: 0 }))).toEqual(foto);
  });

  test("una clave que falta o el mismo valor no crean nada", () => {
    const { a, v1 } = base();
    expect(a.cambiar(v1, 99, 1).creados).toEqual([]);
    expect(a.cambiar(v1, 6, 50).creados).toEqual([]);
    expect(a.cambiar(v1, 6, 50).raiz).toBe(v1);
  });
});

describe("contadores de referencias", () => {
  test("soltar v1 libera 8, 3 y 6, y v2 sigue entera", () => {
    const { a, v1 } = base();
    const v2 = publicar(a, a.insertar(v1, 7, 35));
    const claves = a.contenido(v2);
    const libres = new Map(a.enOrden(v1).map((id) => [id, a.nodo(id).clave]));
    const eventos = a.soltar(v1);
    expect(
      eventos
        .filter((e) => e.libre)
        .map((e) => libres.get(e.id))
        .sort((x, y) => x! - y!),
    ).toEqual([3, 6, 8]);
    expect(a.vivos).toBe(6);
    expect(a.contenido(v2)).toEqual(claves);
  });

  test("soltar la última versión deja el almacén vacío", () => {
    const { a, v1 } = base();
    const v2 = publicar(a, a.cambiar(v1, 6, 1));
    a.soltar(v1);
    a.soltar(v2);
    expect(a.vivos).toBe(0);
  });
});

describe("lo que rompe", () => {
  test("escribir en un nodo compartido cambia las dos versiones", () => {
    const { a, v1 } = base();
    const v2 = publicar(a, a.insertar(v1, 7, 35));
    a.escribirEnSitio(v2, 10, 99);
    expect(a.contenido(v1).at(-1)).toEqual([10, 99]);
  });

  test("un lector ve un total falso en sitio y el verdadero con versiones", () => {
    const { a, v1 } = base();
    const sitio = a.leerConEscritor(v1, 1, () => {
      a.escribirEnSitio(v1, 1, 20);
      a.escribirEnSitio(v1, 10, 25);
    });
    expect(sitio.at(-1)!.total).toBe(170);
    const b = base();
    const versiones = b.a.leerConEscritor(b.v1, 1, () => {
      const r = b.a.cambiar(b.v1, 1, 20).raiz;
      b.a.cambiar(r, 10, 25);
    });
    expect(versiones.at(-1)!.total).toBe(160);
  });

  test("un árbol degenerado copia todo", () => {
    const a = new Almacen();
    const v = arbolDe(
      a,
      [1, 2, 3, 4, 5, 6].map((c) => [c, c]),
    );
    expect(a.cambiar(v, 6, 0).creados.length).toBe(6);
  });
});

describe("deshacer y comparar", () => {
  test("deshacer no crea nodos y rehacer vuelve", () => {
    const { a, v1 } = base();
    const h = new Historial(a, v1);
    h.aplicar((r) => a.cambiar(r, 6, 20));
    const creados = a.creados;
    expect(h.deshacer()).toBe(true);
    expect(h.raiz).toBe(v1);
    expect(h.deshacer()).toBe(false);
    expect(h.rehacer()).toBe(true);
    expect(a.creados).toBe(creados);
  });

  test("comparar salta lo compartido y encuentra la diferencia", () => {
    const { a, v1 } = base();
    const v2 = publicar(a, a.cambiar(v1, 6, 20));
    const c = a.comparar(v1, v2);
    expect(c.distintas.length).toBe(1);
    expect(c.saltados).toBe(2);
    expect(a.comparar(v1, v1).comparaciones).toBe(1);
  });

  test("el registro repite tantos cambios como la versión pedida", () => {
    const r = leerPorRegistro(
      [[1, 0]],
      [
        [1, 5],
        [1, 6],
      ],
      1,
    );
    expect(r.aplicados).toBe(1);
    expect(r.estado.get(1)).toBe(5);
  });
});

describe("medidas", () => {
  test("los nodos copiados crecen como la altura", () => {
    const m = medirCamino([7, 1023, 65535]);
    expect(m.map((x) => x.altura)).toEqual([3, 10, 16]);
    m.forEach((x) => expect(x.copiados).toBeLessThanOrEqual(x.altura));
  });

  test("la memoria con versiones queda muy por debajo de la copia total", () => {
    const m = medirMemoria(1023, 100);
    expect(m.conVersiones).toBeLessThanOrEqual(1023 + 100 * 10);
    expect(m.conVersiones).toBeLessThan(m.copiaTotal / 10);
  });

  test("la localidad empeora y la basura sube y cae", () => {
    const d = medirDispersion(1023, 1000);
    expect(d.trasCambios).toBeGreaterThan(d.sinCambios);
    const b = medirBasura(1023, 60, 20);
    expect(b.pendientes.length).toBe(60);
    expect(b.pendientes[20]!).toBeLessThan(b.pendientes[19]!);
    expect(medirComparar(1023).comparaciones).toBeLessThan(100);
  });
});

function sinSolape(f: FotoP, angosto: boolean) {
  const p = plano(f, angosto);
  const porFila = new Map<number, number[]>();
  for (const n of f.nodos) {
    const { x } = p.pos.get(n.id)!;
    porFila.set(n.fila, [...(porFila.get(n.fila) ?? []), x]);
    expect(x).toBeGreaterThanOrEqual(0);
    expect(x).toBeLessThanOrEqual(p.ancho);
  }
  for (const xs of porFila.values()) {
    const orden = [...xs].sort((u, v) => u - v);
    for (let k = 1; k < orden.length; k++)
      expect(orden[k]! - orden[k - 1]!).toBeGreaterThan(p.w * 0.6);
  }
}

describe("guiones", () => {
  const guiones = {
    problema: guionProblema,
    errorSi: () => guionSitio(true),
    errorNo: () => guionSitio(false),
    obvios: guionObvios,
    camino: guionCamino,
    escala: guionEscala,
    ejemplo: guionEjemplo,
    liberar: guionLiberar,
    seguro: guionSeguro,
    deshacer: guionDeshacer,
    rompe: guionRompe,
    usos: guionUsos,
  };
  for (const [nombre, g] of Object.entries(guiones))
    test(`${nombre}: cada paso se dibuja, pregunta con respuesta y cabe`, () => {
      for (const p of g()) {
        expect(p.texto.length).toBeGreaterThan(0);
        expect(p.texto).not.toContain("**");
        expect(p.texto).not.toContain("`");
        expect(p.foto || p.medida || p.tabla || p.tarjetas).toBeTruthy();
        if (p.predice?.opciones)
          expect(
            p.predice.opciones.some((o) => o.valor === p.predice!.respuesta),
          ).toBe(true);
        if (p.foto) {
          sinSolape(p.foto, true);
          sinSolape(p.foto, false);
        }
      }
    });

  test("el guion de liberar cuenta lo mismo que el almacén", () => {
    const g = guionLiberar();
    expect(g.at(-1)!.datos![1]!.valor).toBe("6");
    expect(g.at(-1)!.datos![0]!.valor).toBe("3");
  });
});

describe("laboratorio", () => {
  test("los nodos se comparten, se liberan y el error corrompe", () => {
    const l = new Laboratorio();
    expect(l.cambiar(10, 16).copiados).toBe(2);
    expect(l.insertar(7, 1).copiados).toBe(4);
    expect(l.maxCompartido).toBe(3);
    expect(l.cambiar(99, 1).aviso).toBeTruthy();
    const e = l.escribirEnSitio(1, 77);
    expect(e.corrompidas).toBe(2);
    expect(l.soltar("v1").liberados).toBeGreaterThan(0);
    expect(l.cuantas).toBe(2);
  });

  test("un escenario lleno de versiones sigue sin solaparse", () => {
    const l = new Laboratorio();
    for (const [c, v] of [
      [6, 1],
      [6, 2],
      [1, 3],
      [10, 4],
    ] as const)
      l.cambiar(c, v);
    const f = l.apertura("").foto!;
    sinSolape(f, true);
    sinSolape(f, false);
  });
});
