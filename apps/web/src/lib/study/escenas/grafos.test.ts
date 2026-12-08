import { describe, expect, test } from "bun:test";
import {
  Csr,
  Lista,
  Matriz,
  Red,
  ganador,
  lecturasDe,
  luzDeArista,
  luzDeVertice,
  maxAristas,
  memoriaLista,
  sumaDeGrados,
} from "./grafos";
import {
  grafoAlAzar,
  medirDensidad,
  medirEscala,
  medirLocalidad,
  memoriaGrande,
  aristasCortadas,
} from "./grafos-medidas";
import { GUIONES } from "./grafos-guiones";
import { GUIONES_COSTOS, pasosCarrera } from "./grafos-guiones-costos";
import { GUIONES_CSR } from "./grafos-guiones-csr";
import { GUIONES_MATRIZ } from "./grafos-guiones-matriz";

const CARRETERAS = [
  [0, 1],
  [0, 2],
  [1, 2],
  [2, 3],
] as const;
const VUELOS = [
  [0, 1],
  [0, 2],
  [2, 0],
  [2, 3],
] as const;

const red = (
  V: number,
  dirigido: boolean,
  aristas: readonly (readonly [number, number])[],
) => {
  const r = new Red(V, dirigido);
  for (const [u, v] of aristas) r.agregar(u, v);
  return r;
};

describe("las tres representaciones", () => {
  test("no dirigido: cada arista aparece dos veces", () => {
    const r = red(4, false, CARRETERAS);
    expect(r.lista.g).toEqual([[1, 2], [0, 2], [0, 1, 3], [2]]);
    expect(r.matriz.m).toEqual([
      [0, 1, 1, 0],
      [1, 0, 1, 0],
      [1, 1, 0, 1],
      [0, 0, 1, 0],
    ]);
    expect(r.csr.inicio).toEqual([0, 2, 4, 7, 8]);
    expect(r.csr.destinos).toEqual([1, 2, 0, 2, 0, 1, 3, 2]);
    expect(sumaDeGrados(r.foto())).toBe(2 * r.E);
    expect(memoriaLista(r.foto())).toBe(12);
  });

  test("dirigido: el ejemplo resuelto del tema", () => {
    const r = red(4, true, VUELOS);
    expect(r.csr.inicio).toEqual([0, 2, 2, 4, 4]);
    expect(r.csr.destinos).toEqual([1, 2, 0, 3]);
    expect(r.matriz.m[0]![1]).toBe(1);
    expect(r.matriz.m[1]![0]).toBe(0);
  });

  test("construir CSR con aristas en desorden sigue la traza del tema", () => {
    const { csr, traza } = Csr.construir(4, [
      [2, 0],
      [0, 2],
      [2, 3],
      [0, 1],
    ]);
    expect(csr.inicio).toEqual([0, 2, 2, 4, 4]);
    expect(csr.destinos).toEqual([2, 1, 0, 3]);
    expect(traza.conteo).toEqual([2, 0, 2, 0]);
    expect(traza.colocados.map((c) => c.pos)).toEqual([2, 0, 3, 1]);
    expect(traza.colocados.at(-1)!.libre).toEqual([2, 2, 4, 4]);
  });

  test("añadir 1→3 mueve 2 destinos y cambia 3 inicios", () => {
    const r = red(4, true, VUELOS);
    const hecho = r.csr.insertar(1, 3);
    expect(hecho).toEqual({ pos: 2, movidos: 2, cambiados: 3 });
    expect(r.csr.inicio).toEqual([0, 2, 3, 5, 5]);
    expect(r.csr.destinos).toEqual([1, 2, 3, 0, 3]);
  });

  test("olvidar inicio esconde la arista y confunde al vecino siguiente", () => {
    const bien = red(4, true, VUELOS);
    bien.csr.insertar(1, 0, false);
    expect([...bien.csr.vecinosDe(1)]).toEqual([]);
    expect([...bien.csr.vecinosDe(2)]).toEqual([0, 0]);
    expect(bien.csr.destinos).toEqual([1, 2, 0, 0, 3]);
  });

  test("quitar deja las tres de acuerdo", () => {
    const r = red(4, false, CARRETERAS);
    r.quitar(0, 2);
    expect(r.lista.g).toEqual([[1], [0, 2], [1, 3], [2]]);
    expect(r.matriz.m[0]![2]).toBe(0);
    expect(r.matriz.m[2]![0]).toBe(0);
    expect(r.csr.destinos).toEqual([1, 0, 2, 1, 3, 2]);
    expect(r.csr.inicio).toEqual([0, 1, 3, 5, 6]);
  });

  test("una sola entrada: desde el otro extremo no hay conexión", () => {
    const r = new Red(4, false, { unaEntrada: true });
    for (const [u, v] of CARRETERAS) r.agregar(u, v);
    expect(r.lista.g[3]).toEqual([]);
    expect(r.lista.g[2]).toEqual([3]);
  });

  test("la matriz al cuadrado cuenta caminos de 2 pasos", () => {
    const m = new Matriz(4);
    for (const [u, v] of VUELOS) m.poner(u, v);
    const c = m.cuadrado();
    expect(c[0]![3]).toBe(1);
    expect(c[2]![2]).toBe(1);
    expect(c[1]![3]).toBe(0);
  });

  test("Lista busca hasta encontrar", () => {
    const l = new Lista(4);
    l.agregar(2, 0);
    l.agregar(2, 1);
    l.agregar(2, 3);
    expect(l.buscar(2, 3).leidas).toHaveLength(3);
    expect(l.buscar(2, 0).leidas).toHaveLength(1);
    expect(l.buscar(2, 2).encontrada).toBe(false);
  });

  test("máximo de aristas", () => {
    expect(maxAristas(8)).toBe(28);
  });
});

describe("lo que se enciende", () => {
  test("una arista no dirigida enciende dos entradas en cada vista", () => {
    const f = red(4, false, CARRETERAS).foto();
    const l = luzDeArista(f, 0, 2);
    expect(l.lista).toEqual([
      [0, 1],
      [2, 0],
    ]);
    expect(l.matriz).toEqual([
      [0, 2],
      [2, 0],
    ]);
    expect(l.destinos).toEqual([1, 4]);
    expect(l.inicio).toEqual([0, 2]);
  });

  test("una arista dirigida enciende una sola", () => {
    const f = red(4, true, VUELOS).foto();
    const l = luzDeArista(f, 2, 3);
    expect(l.lista).toEqual([[2, 1]]);
    expect(l.matriz).toEqual([[2, 3]]);
    expect(l.destinos).toEqual([3]);
  });

  test("un vértice enciende su fila y su rango", () => {
    const f = red(4, true, VUELOS).foto();
    const l = luzDeVertice(f, 2);
    expect(l.filas).toEqual([2]);
    expect(l.matriz).toHaveLength(4);
    expect(l.inicio).toEqual([2, 3]);
    expect(l.destinos).toEqual([2, 3]);
    expect(l.aristas).toEqual(["2-0", "2-3"]);
  });
});

describe("las preguntas cuentan lo que miran", () => {
  const r = red(4, false, CARRETERAS);
  test("¿existe?", () => {
    const x = lecturasDe(r, { tipo: "existe", u: 2, v: 3 });
    expect([x.lista.length, x.matriz.length, x.csr.length]).toEqual([3, 1, 3]);
    expect(x.si).toBe(true);
    expect(ganador({ lista: 3, matriz: 1, csr: 3 })).toBe("matriz");
  });
  test("vecinos", () => {
    const x = lecturasDe(r, { tipo: "vecinos", u: 2 });
    expect([x.lista.length, x.matriz.length, x.csr.length]).toEqual([3, 4, 3]);
    expect(ganador({ lista: 3, matriz: 4, csr: 3 })).toBe("lista-csr");
  });
  test("todas las aristas", () => {
    const x = lecturasDe(r, { tipo: "todas" });
    expect([x.lista.length, x.matriz.length, x.csr.length]).toEqual([8, 16, 8]);
  });
  test("quién me apunta", () => {
    const d = red(3, true, [
      [0, 1],
      [1, 2],
      [2, 0],
      [0, 2],
    ]);
    const x = lecturasDe(d, { tipo: "entrantes", v: 2 });
    expect([x.lista.length, x.matriz.length, x.csr.length]).toEqual([4, 3, 4]);
    expect(x.vecinos).toEqual([0, 1]);
  });
  test("empate de las tres", () => {
    expect(ganador({ lista: 1, matriz: 1, csr: 1 })).toBe("empate");
  });
});

describe("medidas", () => {
  test("el grafo al azar tiene las aristas pedidas y no repite", () => {
    const a = grafoAlAzar(50, 200, 7, true);
    expect(new Set(a.map(([u, v]) => `${u}-${v}`)).size).toBe(200);
    expect(a.every(([u, v]) => u !== v)).toBe(true);
    expect(grafoAlAzar(50, 200, 7, true)).toEqual(a);
  });

  test("la densidad: la matriz no cambia y la lista crece", () => {
    const d = medirDensidad(100, [0.05, 0.5, 1]);
    expect(d[0]!.matrizByte).toBe(d[2]!.matrizByte);
    expect(d[0]!.lista).toBeLessThan(d[2]!.lista);
    expect(d[0]!.csr).toBeLessThan(d[0]!.lista);
    expect(d.every((p) => p.existeMatriz === 1)).toBe(true);
    expect(d[2]!.existeLista).toBeGreaterThan(d[0]!.existeLista);
    expect(d[1]!.vecinosMatriz).toBe(100);
  });

  test("la escala del tema, medida", () => {
    const e = medirEscala(1000, 3000);
    expect(e.memoria.matriz).toBe(1_000_000);
    expect(e.memoria.csr).toBe(4001);
    expect(e.memoria.lista).toBe(4000);
    expect(e.vecinos.lista).toBe(e.grado);
    expect(e.vecinos.matriz).toBe(1000);
    expect(e.entrantes.lista).toBe(3000);
    expect(e.entrantes.matriz).toBe(1000);
    expect(e.anadir.csrPeor).toBeGreaterThan(2900);
    expect(e.anadir.csrPeor).toBeLessThan(3000);
    expect(e.anadir.lista).toBe(1);
  });

  test("CSR falla menos que las listas repartidas", () => {
    const l = medirLocalidad();
    expect(l.csr.fallos).toBeLessThan(l.listas.fallos);
    expect(l.csr.lecturas).toBe(l.listas.lecturas);
  });

  test("memoria del ejemplo grande", () => {
    const m = memoriaGrande(10_000_000, 100_000_000);
    expect(Math.round(m.csr / 1e6)).toBe(440);
    expect(Math.round(m.lista / 1e6)).toBe(640);
  });

  test("cortar en dos deja aristas entre partes", () => {
    expect(
      aristasCortadas(
        [
          [0, 1],
          [1, 2],
          [2, 3],
        ],
        [0, 1],
      ),
    ).toEqual(["1-2"]);
  });
});

describe("los guiones", () => {
  const todos = {
    ...GUIONES,
    ...GUIONES_COSTOS,
    ...GUIONES_MATRIZ,
    ...GUIONES_CSR,
  };
  for (const [nombre, guion] of Object.entries(todos))
    for (const error of [false, true])
      test(`${nombre}${error ? " con el error" : ""}: pasos sanos`, () => {
        const pasos = guion(error);
        expect(pasos.length).toBeGreaterThan(1);
        for (const p of pasos) {
          expect(p.texto.length).toBeGreaterThan(0);
          expect(p.texto.length).toBeLessThan(230);
          if (p.predice?.opciones)
            expect(p.predice.opciones.map((o) => o.valor)).toContain(
              p.predice.respuesta,
            );
        }
        expect(pasos[0]!.predice).toBeUndefined();
      });

  test("la carrera cuenta lo mismo que las preguntas", () => {
    const r = red(4, false, CARRETERAS);
    const fin = pasosCarrera(r, { tipo: "vecinos", u: 2 }, [
      "lista",
      "matriz",
      "csr",
    ]).at(-1)!;
    expect(fin.cuenta).toEqual({ lista: 3, matriz: 4, csr: 3 });
  });

  test("la lista con el error deja al 3 sin vecinos", () => {
    const fin = GUIONES.lista!(true).at(-1)!;
    expect(fin.foto!.lista[3]).toEqual([]);
  });

  test("el precio termina en los arrays del tema", () => {
    const fin = GUIONES_CSR.precio!(false).at(-1)!;
    expect(fin.foto!.inicio).toEqual([0, 2, 3, 5, 5]);
    expect(fin.foto!.destinos).toEqual([1, 2, 3, 0, 3]);
    const mal = GUIONES_CSR.precio!(true).at(-1)!;
    expect(mal.foto!.inicio).toEqual([0, 2, 2, 4, 4]);
  });
});
