import { leerAristas, type Arista, type Grafo } from "./alg-grafo";
import type { PasoDeEscena } from "./alg-pregunta";
import { miles } from "./bfs";
import { dijkstraConFijados, num } from "./caminos-con-negativos";

function fijo(texto: string): Grafo {
  const l = leerAristas(texto, { dirigido: true, pesos: "si" });
  if (!l.ok) throw new Error(l.error);
  return l.grafo;
}

type Celdas = Record<string, readonly [number, number]>;

export const TEXTO_EJEMPLO = "0->1 3, 0->3 7, 1->2 -2, 2->0 2, 2->3 1, 3->1 4";
export const EJEMPLO = fijo(TEXTO_EJEMPLO);
export const REJILLA_EJEMPLO: Celdas = {
  0: [0, 2],
  1: [2, 0],
  2: [2, 1.25],
  3: [4, 2],
};

export const TEXTO_CAMBIADO = "0->1 3, 0->2 7, 1->3 -2, 3->0 2, 3->2 1, 2->1 4";
export const EJEMPLO_CAMBIADO = fijo(TEXTO_CAMBIADO);
export const REJILLA_CAMBIADO: Celdas = {
  0: [0, 2],
  1: [2, 0],
  3: [2, 1.25],
  2: [4, 2],
};

export const TEXTO_CICLO = "0->1 3, 1->2 -2, 2->0 -2, 2->3 1";
export const CICLO_MENOS = fijo(TEXTO_CICLO);
export const REJILLA_CICLO: Celdas = {
  0: [0, 0],
  1: [2, 0],
  2: [2, 2],
  3: [0, 2],
};
export const TEXTO_LEJOS = "0->1 2, 2->3 1, 3->4 -3, 4->2 1";
export const CICLO_LEJOS = fijo(TEXTO_LEJOS);
export const REJILLA_LEJOS: Celdas = {
  0: [0, 0],
  1: [0, 2],
  2: [2, 0],
  3: [4, 0],
  4: [3, 2],
};

export const ANILLO = fijo("0->1 2, 1->2 1, 2->3 3, 3->4 1, 4->5 2, 5->0 1");
export const REJILLA_ANILLO: Celdas = {
  0: [1, 0],
  1: [3, 0],
  2: [4, 1],
  3: [3, 2],
  4: [1, 2],
  5: [0, 1],
};

export const TEXTO_DEPENDENCIAS = "a->b, b->c, c->d, b->d, e->c";
export const DEPENDENCIAS = (() => {
  const l = leerAristas(TEXTO_DEPENDENCIAS, { dirigido: true, pesos: "no" });
  if (!l.ok) throw new Error(l.error);
  return l.grafo;
})();
export const REJILLA_DEPENDENCIAS: Celdas = {
  a: [0, 0],
  b: [2, 0],
  c: [2, 2],
  d: [4, 1],
  e: [0, 2],
};

export type Valor = number | null;
export type Matriz = readonly (readonly Valor[])[];
export type Celda = readonly [number, number];

export const ver = (x: Valor | undefined) =>
  x === null || x === undefined ? "∞" : num(x);

const pesoDe = (a: Arista) => a.peso ?? 1;
const copia = (m: Matriz): Valor[][] => m.map((f) => [...f]);
const igual = (a: Matriz, b: Matriz) =>
  a.every((f, i) => f.every((v, j) => v === b[i]![j]));

const nombre = (g: Grafo, i: number) => g.vertices[i]!;
const celdaDe = (g: Grafo, i: number, j: number) =>
  `d[${nombre(g, i)}][${nombre(g, j)}]`;
const sigDe = (g: Grafo, i: number, j: number) =>
  `siguiente[${nombre(g, i)}][${nombre(g, j)}]`;

const lista = (cosas: readonly string[]) =>
  cosas.length < 2
    ? (cosas[0] ?? "")
    : `${cosas.slice(0, -1).join(", ")} y ${cosas.at(-1)}`;

const suma = (x: number, y: number) =>
  y < 0 ? `${num(x)} − ${-y}` : `${num(x)} + ${y}`;

const enOrden = (opciones: readonly string[]) =>
  [...new Set(opciones)].sort((a, b) =>
    a.localeCompare(b, "es", { numeric: true }),
  );

export function matrizDe(g: Grafo): Valor[][] {
  const lugar = new Map(g.vertices.map((v, i) => [v, i]));
  const d = g.vertices.map(
    (_, i) => g.vertices.map((_, j) => (i === j ? 0 : null)) as Valor[],
  );
  for (const a of g.aristas) d[lugar.get(a.a)!]![lugar.get(a.b)!] = pesoDe(a);
  return d;
}

export function siguienteDe(g: Grafo): Valor[][] {
  const lugar = new Map(g.vertices.map((v, i) => [v, i]));
  const s = g.vertices.map(() => g.vertices.map(() => null) as Valor[]);
  for (const a of g.aristas)
    s[lugar.get(a.a)!]![lugar.get(a.b)!] = lugar.get(a.b)!;
  return s;
}

function relajar(
  d: Valor[][],
  sig: Valor[][],
  i: number,
  j: number,
  k: number,
) {
  const [ik, kj] = [d[i]![k] ?? null, d[k]![j] ?? null];
  if (ik === null || kj === null) return false;
  const nuevo = ik + kj;
  const ij = d[i]![j] ?? null;
  if (ij !== null && nuevo >= ij) return false;
  d[i]![j] = nuevo;
  sig[i]![j] = sig[i]![k] ?? null;
  return true;
}

export interface Foto {
  d: Matriz;
  sig: Matriz;
}

const ordenNatural = (g: Grafo) => g.vertices.map((_, k) => k);

export function floyd(g: Grafo, orden: readonly number[] = ordenNatural(g)) {
  const n = g.vertices.length;
  const d = matrizDe(g);
  const sig = siguienteDe(g);
  const fotos: Foto[] = [{ d: copia(d), sig: copia(sig) }];
  const cambios: Celda[][] = [];
  for (const k of orden) {
    const cambiadas: Celda[] = [];
    for (let i = 0; i < n; i += 1)
      for (let j = 0; j < n; j += 1)
        if (relajar(d, sig, i, j, k)) cambiadas.push([i, j]);
    fotos.push({ d: copia(d), sig: copia(sig) });
    cambios.push(cambiadas);
  }
  return { d, sig, fotos, cambios };
}

export function floydDosMatrices(g: Grafo): Matriz[] {
  const n = g.vertices.length;
  const fotos: Matriz[] = [matrizDe(g)];
  for (let k = 0; k < n; k += 1) {
    const viejo = fotos[k]!;
    const nuevo = copia(viejo);
    for (let i = 0; i < n; i += 1)
      for (let j = 0; j < n; j += 1) {
        const [ik, kj] = [viejo[i]![k] ?? null, viejo[k]![j] ?? null];
        if (ik === null || kj === null) continue;
        const ij = viejo[i]![j] ?? null;
        if (ij === null || ik + kj < ij) nuevo[i]![j] = ik + kj;
      }
    fotos.push(nuevo);
  }
  return fotos;
}

export function floydOrdenMalo(g: Grafo) {
  const n = g.vertices.length;
  const d = matrizDe(g);
  const sig = siguienteDe(g);
  const vistas = new Map<string, Matriz>();
  const cambios: Celda[] = [];
  for (let i = 0; i < n; i += 1)
    for (let j = 0; j < n; j += 1) {
      vistas.set(`${i},${j}`, copia(d));
      let cambio = false;
      for (let k = 0; k < n; k += 1)
        if (relajar(d, sig, i, j, k)) cambio = true;
      if (cambio) cambios.push([i, j]);
    }
  return { d, sig, vistas, cambios };
}

export function camino(sig: Matriz, i: number, j: number): number[] | null {
  if (i === j) return [i];
  const ruta = [i];
  let u = i;
  while (u !== j) {
    const v = sig[u]![j] ?? null;
    if (v === null || ruta.length > sig.length) return null;
    ruta.push(v);
    u = v;
  }
  return ruta;
}

const nombres = (g: Grafo, ruta: readonly number[] | null) =>
  (ruta ?? []).map((v) => nombre(g, v));

const pesoEntre = (d: Matriz, u: number, v: number) => d[u]![v] ?? 0;

export function mejorConIntermedios(g: Grafo, k: number): Valor[][] {
  const n = g.vertices.length;
  const w = matrizDe(g);
  const mejor: Valor[][] = g.vertices.map(() => g.vertices.map(() => null));
  for (let i = 0; i < n; i += 1) {
    mejor[i]![i] = 0;
    const visto = new Set([i]);
    const andar = (u: number, peso: number) => {
      for (let v = 0; v < n; v += 1) {
        const c = w[u]![v] ?? null;
        if (c === null || visto.has(v)) continue;
        const actual = mejor[i]![v] ?? null;
        if (actual === null || peso + c < actual) mejor[i]![v] = peso + c;
        if (v < k) {
          visto.add(v);
          andar(v, peso + c);
          visto.delete(v);
        }
      }
    };
    andar(i, 0);
  }
  return mejor;
}

export function cicloNegativo(g: Grafo): string[] | null {
  const n = g.vertices.length;
  const w = matrizDe(g);
  let mejor: { peso: number; ruta: number[] } | null = null;
  for (let s = 0; s < n; s += 1) {
    const andar = (u: number, peso: number, ruta: number[]) => {
      for (let v = s; v < n; v += 1) {
        const c = w[u]![v] ?? null;
        if (c === null) continue;
        if (v === s) {
          if (u !== s && peso + c < 0 && (!mejor || peso + c < mejor.peso))
            mejor = { peso: peso + c, ruta };
        } else if (!ruta.includes(v)) {
          andar(v, peso + c, [...ruta, v]);
        }
      }
    };
    andar(s, 0, [s]);
  }
  const hallado = mejor as { peso: number; ruta: number[] } | null;
  return hallado ? nombres(g, hallado.ruta) : null;
}

export function porAristas(g: Grafo): Matriz[] {
  const n = g.vertices.length;
  const w = matrizDe(g);
  const filas: Matriz[] = [w];
  for (let m = 2; m < n; m += 1) {
    const antes = filas.at(-1)!;
    const nueva = copia(antes);
    for (let i = 0; i < n; i += 1)
      for (let j = 0; j < n; j += 1)
        for (let l = 0; l < n; l += 1) {
          const [a, b] = [antes[i]![l] ?? null, w[l]![j] ?? null];
          if (a === null || b === null) continue;
          const actual = nueva[i]![j] ?? null;
          if (actual === null || a + b < actual) nueva[i]![j] = a + b;
        }
    filas.push(nueva);
  }
  return filas;
}

export function clausura(g: Grafo, rondas?: number): Valor[][] {
  const n = g.vertices.length;
  const r: Valor[][] = matrizDe(g).map((f) =>
    f.map((v) => (v === null ? null : 1)),
  );
  for (let k = 0; k < (rondas ?? n); k += 1)
    for (let i = 0; i < n; i += 1)
      for (let j = 0; j < n; j += 1) if (r[i]![k] && r[k]![j]) r[i]![j] = 1;
  return r;
}

export interface DatoTablero {
  nombre: string;
  valor: string;
  activa?: boolean;
}

export interface VueloCelda {
  desde: Celda;
  texto: string;
}

export interface PasoTablero extends PasoDeEscena {
  fase: string;
  clave: string;
  d: Matriz;
  formato: "peso" | "vertice" | "alcanza";
  ocultas: readonly Celda[];
  k: number | null;
  permitidos: readonly number[] | null;
  prohibir: boolean;
  foco?: string | undefined;
  celda?: Celda | undefined;
  lee: readonly Celda[];
  cambiadas: readonly Celda[];
  malas: readonly Celda[];
  filasFuera: readonly number[];
  columnasFuera: readonly number[];
  diagonal: boolean;
  ruta: readonly string[];
  rutaNueva: readonly string[];
  mejora?: boolean | undefined;
  ciclo: readonly string[];
  vuelos: readonly VueloCelda[];
  miradas: number;
  datos: readonly DatoTablero[];
}

function tablero(
  d: Matriz,
  resto: Partial<PasoTablero> & { fase: string; texto: string },
): PasoTablero {
  return {
    clave: resto.fase,
    d: copia(d),
    formato: "peso",
    ocultas: [],
    k: null,
    permitidos: null,
    prohibir: false,
    lee: [],
    cambiadas: [],
    malas: [],
    filasFuera: [],
    columnasFuera: [],
    diagonal: false,
    ruta: [],
    rutaNueva: [],
    ciclo: [],
    vuelos: [],
    miradas: 0,
    datos: [],
    ...resto,
  };
}

const todas = (g: Grafo): Celda[] =>
  g.vertices.flatMap((_, i) => g.vertices.map((_, j) => [i, j] as Celda));

const LARGO_DATO = 11;

const verPermitidos = (g: Grafo, p: readonly number[]) => {
  if (!p.length) return "ninguno";
  const texto = p.map((v) => nombre(g, v)).join(", ");
  return texto.length > LARGO_DATO ? `${p.length} vértices` : texto;
};

const opcionesCuenta = (c: number) =>
  [c - 1, c, c + 1, c + 2]
    .filter((x) => x >= 0)
    .map(String)
    .slice(0, 4);

export function trazarFilas(g: Grafo): PasoTablero[] {
  const n = g.vertices.length;
  const verdad = floyd(g).d;
  const d: Valor[][] = g.vertices.map(() => g.vertices.map(() => null));
  const ocultas = (desde: number) => todas(g).filter(([i]) => i >= desde);
  const pasos: PasoTablero[] = [
    tablero(d, {
      fase: "inicio",
      clave: "para",
      ocultas: ocultas(0),
      texto: `Queremos una tabla con ${n * n} celdas: la distancia de cada vértice a cada vértice. Cada fila es lo que sale de un vértice.`,
      datos: [
        { nombre: "Corridas de Dijkstra", valor: "0" },
        { nombre: "Aristas miradas", valor: "0" },
      ],
    }),
  ];
  let miradas = 0;
  const malas: Celda[] = [];
  g.vertices.forEach((s, i) => {
    const r = dijkstraConFijados(g, s);
    miradas += r.miradas;
    d[i] = g.vertices.map((v) => r.d[v] ?? null);
    const nuevas = g.vertices.flatMap((_, j) =>
      d[i]![j] === verdad[i]![j] ? [] : [[i, j] as Celda],
    );
    malas.push(...nuevas);
    const datos = [
      {
        nombre: "Corridas de Dijkstra",
        valor: `${i + 1} de ${n}`,
        activa: true,
      },
      { nombre: "Aristas miradas", valor: String(miradas) },
    ];
    pasos.push(
      tablero(d, {
        fase: "fila",
        clave: "corre",
        ocultas: ocultas(i + 1),
        foco: s,
        malas: [...malas],
        texto: nuevas.length
          ? `Dijkstra desde el ${s} escribe ${celdaDe(g, ...(nuevas[0] as [number, number]))} = ${ver(d[nuevas[0]![0]]![nuevas[0]![1]])}. La distancia real es ${ver(verdad[nuevas[0]![0]]![nuevas[0]![1]])}: la arista negativa llegó tarde, y no avisó.`
          : `Dijkstra desde el ${s} escribe la fila ${s}: ${d[i]!.map(ver).join(", ")}.`,
        datos,
      }),
    );
    if (i === 0 && n > 1)
      pasos.push(
        tablero(d, {
          fase: "predice",
          clave: "para",
          ocultas: ocultas(1),
          foco: s,
          malas: [...malas],
          texto: "Una corrida llenó una fila.",
          datos,
          pregunta: {
            texto: `La tabla tiene ${n} filas. ¿Cuántas corridas hacen falta en total?`,
            opciones: enOrden(["1", String(n), String(n * n)]),
            respuesta: String(n),
            pista: "Cada corrida sale de un solo vértice y llena su fila.",
          },
        }),
      );
  });
  pasos.push(
    tablero(d, {
      fase: "fin",
      clave: "fin",
      malas,
      texto: malas.length
        ? `${n} corridas llenaron la tabla, con ${malas.length === 1 ? "una celda equivocada" : `${malas.length} celdas equivocadas`}. Con pesos negativos, Dijkstra no sirve.`
        : `${n} corridas llenaron la tabla. Aquí acertó, pero con pesos negativos Dijkstra no da ninguna garantía. Prueba el otro grafo.`,
      datos: [
        { nombre: "Corridas de Dijkstra", valor: String(n) },
        { nombre: "Aristas miradas", valor: String(miradas) },
      ],
    }),
  );
  return pasos;
}

export function trazarMatriz(g: Grafo): PasoTablero[] {
  const final = matrizDe(g);
  const lugar = new Map(g.vertices.map((v, i) => [v, i]));
  const vista = new Set<string>();
  const ocultas = () => todas(g).filter(([i, j]) => !vista.has(`${i},${j}`));
  const cuantas = (filas: number) => [
    { nombre: "Celdas escritas", valor: `${vista.size} de ${filas}` },
  ];
  const celdas = g.vertices.length ** 2;
  const pasos: PasoTablero[] = [
    tablero(final, {
      fase: "inicio",
      clave: "crear",
      ocultas: ocultas(),
      texto:
        "Una fila por cada vértice de salida y una columna por cada vértice de llegada. d[i][j] es la celda de la fila i y la columna j.",
      datos: cuantas(celdas),
    }),
  ];
  g.vertices.forEach((_, i) => vista.add(`${i},${i}`));
  pasos.push(
    tablero(final, {
      fase: "diagonal",
      clave: "diagonal",
      ocultas: ocultas(),
      diagonal: true,
      texto:
        "De un vértice a sí mismo no hay que recorrer nada: la diagonal vale 0.",
      datos: cuantas(celdas),
    }),
  );
  g.aristas.forEach((a, k) => {
    const [i, j] = [lugar.get(a.a)!, lugar.get(a.b)!];
    if (k === 1) {
      const raro =
        (i + 1) % g.vertices.length === j
          ? (j + 1) % g.vertices.length
          : (i + 1) % g.vertices.length;
      pasos.push(
        tablero(final, {
          fase: "predice",
          clave: "arista",
          ocultas: ocultas(),
          rutaNueva: [a.a, a.b],
          texto: `La arista ${a.a} → ${a.b} pesa ${num(pesoDe(a))}.`,
          datos: cuantas(celdas),
          pregunta: {
            texto: `La arista ${a.a} → ${a.b} pesa ${num(pesoDe(a))}. ¿En qué celda va?`,
            opciones: enOrden([
              celdaDe(g, i, j),
              celdaDe(g, j, i),
              celdaDe(g, i, raro),
            ]),
            respuesta: celdaDe(g, i, j),
            pista: "La fila es de donde sale; la columna, adonde llega.",
          },
        }),
      );
    }
    vista.add(`${i},${j}`);
    pasos.push(
      tablero(final, {
        fase: "arista",
        clave: "arista",
        celda: [i, j],
        ocultas: ocultas(),
        rutaNueva: [a.a, a.b],
        texto: `La arista ${a.a} → ${a.b} pesa ${num(pesoDe(a))}: ${celdaDe(g, i, j)} = ${num(pesoDe(a))}.`,
        datos: cuantas(celdas),
      }),
    );
  });
  const huecos = ocultas().length;
  todas(g).forEach(([i, j]) => vista.add(`${i},${j}`));
  pasos.push(
    tablero(final, {
      fase: "fin",
      clave: "nada",
      texto: `Quedan ${huecos} celdas sin arista. Valen ∞, que quiere decir «todavía no conozco camino». En código, nada.`,
      datos: cuantas(celdas),
    }),
  );
  return pasos;
}

export function trazarPermitidos(
  g: Grafo,
  i: number,
  j: number,
): PasoTablero[] {
  const n = g.vertices.length;
  const { fotos } = floyd(g);
  const pasos: PasoTablero[] = [];
  for (let k = 0; k <= n; k += 1) {
    const f = fotos[k]!;
    const valor = f.d[i]![j] ?? null;
    const ruta = camino(f.sig, i, j);
    const permitidos = ordenNatural(g).slice(0, k);
    const medio = (ruta ?? []).slice(1, -1).map((v) => nombre(g, v));
    const antes = k > 0 ? (fotos[k - 1]!.d[i]![j] ?? null) : valor;
    const datos = [
      { nombre: "En medio se permite", valor: verPermitidos(g, permitidos) },
      {
        nombre: `d_${k}[${nombre(g, i)}][${nombre(g, j)}]`,
        valor: ver(valor),
        activa: valor !== antes,
      },
      {
        nombre: "Camino",
        valor: ruta ? nombres(g, ruta).join(", ") : "ninguno",
      },
    ];
    const comun = {
      permitidos,
      prohibir: true,
      celda: [i, j] as Celda,
      ruta: nombres(g, ruta),
      datos,
    };
    if (k > 0 && valor !== antes) {
      const previa = fotos[k - 1]!;
      const rutaAntes = camino(previa.sig, i, j);
      pasos.push(
        tablero(previa.d, {
          ...comun,
          fase: "predice",
          clave: "def",
          permitidos: permitidos.slice(0, -1),
          ruta: nombres(g, rutaAntes),
          datos: [
            {
              nombre: "En medio se permite",
              valor: verPermitidos(g, permitidos.slice(0, -1)),
            },
            {
              nombre: `d_${k - 1}[${nombre(g, i)}][${nombre(g, j)}]`,
              valor: ver(antes),
            },
            {
              nombre: "Camino",
              valor: rutaAntes ? nombres(g, rutaAntes).join(", ") : "ninguno",
            },
          ],
          texto: `Viene el ${nombre(g, k - 1)}.`,
          pregunta: {
            texto: `Ahora también se permite pasar por el ${nombre(g, k - 1)}. ¿Baja ${celdaDe(g, i, j)}?`,
            opciones: ["Sí", "No"],
            respuesta: "Sí",
            pista: "Busca en el grafo un camino que use ese vértice en medio.",
          },
        }),
      );
    }
    pasos.push(
      tablero(f.d, {
        ...comun,
        fase: "permite",
        clave: "def",
        texto:
          k === 0
            ? `d_0 no permite ningún intermedio: solo aristas directas. ${celdaDe(g, i, j)} vale ${ver(valor)}.`
            : `Con k = ${k} se permiten los vértices menores que ${k}. ${
                valor !== antes
                  ? `${celdaDe(g, i, j)} baja de ${ver(antes)} a ${ver(valor)}${medio.length ? `, pasando por ${lista(medio)}` : ""}.`
                  : `${celdaDe(g, i, j)} sigue en ${ver(valor)}.`
              }${k === n ? " Todos los vértices están permitidos: esta es la respuesta." : ""}`,
      }),
    );
  }
  return pasos;
}

export function trazarDosCasos(
  g: Grafo,
  i: number,
  j: number,
  k: number,
): PasoTablero[] {
  const { fotos } = floyd(g);
  const { d, sig } = fotos[k]!;
  const despues = fotos[k + 1]!;
  const [ij, ik, kj] = [d[i]![j] ?? null, d[i]![k] ?? null, d[k]![j] ?? null];
  const sinK = nombres(g, camino(sig, i, j));
  const [vi, vj, vk] = [nombre(g, i), nombre(g, j), nombre(g, k)];
  const permitidos = ordenNatural(g).slice(0, k);
  const comun = { k, permitidos, celda: [i, j] as Celda, prohibir: true };
  const datos = (oferta: string) => [
    { nombre: `Sin el ${vk}`, valor: ver(ij) },
    { nombre: `Por el ${vk}`, valor: oferta },
  ];
  const oculto = "?";
  const pasos: PasoTablero[] = [
    tablero(d, {
      ...comun,
      fase: "sin",
      clave: "sin",
      ruta: sinK,
      datos: datos(oculto),
      texto: `Primer caso: el camino no pasa por el ${vk}. Entonces ya estaba contado: es lo que hay en ${celdaDe(g, i, j)}, ${ver(ij)}.`,
    }),
  ];
  const final = despues.d;
  if (i === k || j === k) {
    pasos.push(
      tablero(final, {
        ...comun,
        fase: "queda",
        clave: "formula",
        lee: [
          [i, k],
          [k, j],
        ],
        ruta: sinK,
        datos: datos(ver(ij)),
        texto: `Esta celda está en la fila o la columna del ${vk}, y un camino que ya sale o llega por él no gana nada: ${ver(ij)} se queda igual. Elige otra celda.`,
      }),
    );
    return pasos;
  }
  if (ik === null || kj === null) {
    pasos.push(
      tablero(final, {
        ...comun,
        fase: "queda",
        clave: "formula",
        lee: [
          [i, k],
          [k, j],
        ],
        ruta: sinK,
        datos: datos("∞"),
        texto: `Segundo caso: pasar por el ${vk}. Pero ${ik === null ? celdaDe(g, i, k) : celdaDe(g, k, j)} es ∞: con lo permitido hasta ahora, ese trozo no existe. La celda se queda en ${ver(ij)}.`,
      }),
    );
    return pasos;
  }
  const oferta = ik + kj;
  const conK = [
    ...nombres(g, camino(sig, i, k)),
    ...nombres(g, camino(sig, k, j)).slice(1),
  ];
  const vuelos = [
    { desde: [i, k] as Celda, texto: num(ik) },
    { desde: [k, j] as Celda, texto: num(kj) },
  ];
  pasos.push(
    tablero(d, {
      ...comun,
      fase: "con",
      clave: "con",
      lee: [
        [i, k],
        [k, j],
      ],
      ruta: sinK,
      rutaNueva: conK,
      vuelos,
      datos: datos(num(oferta)),
      texto: `Segundo caso: pasa por el ${vk}. Se parte en dos trozos: de ${vi} a ${vk}, y de ${vk} a ${vj}. ${suma(ik, kj)} = ${num(oferta)}.`,
    }),
  );
  if (ij !== oferta)
    pasos.push(
      tablero(d, {
        ...comun,
        fase: "predice",
        clave: "formula",
        lee: [
          [i, k],
          [k, j],
        ],
        ruta: sinK,
        rutaNueva: conK,
        datos: datos(num(oferta)),
        texto: "Quedan dos candidatos.",
        pregunta: {
          texto: `¿Con qué se queda ${celdaDe(g, i, j)}?`,
          opciones: enOrden([ver(ij), num(oferta)]),
          respuesta: ij === null || oferta < ij ? num(oferta) : ver(ij),
          pista:
            "Buscamos el camino de menor peso; ∞ pierde contra cualquier número.",
        },
      }),
    );
  const gana = ij === null || oferta < ij;
  pasos.push(
    tablero(final, {
      ...comun,
      fase: "queda",
      clave: "formula",
      lee: [
        [i, k],
        [k, j],
      ],
      ruta: sinK,
      rutaNueva: conK,
      mejora: gana,
      cambiadas: gana ? [[i, j]] : [],
      datos: datos(num(oferta)),
      texto: gana
        ? `Gana pasar por el ${vk}: ${celdaDe(g, i, j)} queda en ${num(oferta)}.`
        : `Pasar por el ${vk} no mejora: ${celdaDe(g, i, j)} queda en ${ver(ij)}.`,
    }),
  );
  return pasos;
}

const MUCHAS = 5;

export type Detalle = "celdas" | "mejoras" | "vuelta" | "nada";

export interface OpcionesFloyd {
  orden?: readonly number[];
  detalle?: (k: number) => Detalle;
  preguntar?: (k: number) => boolean;
  diagonal?: boolean;
  cierre?: string;
}

const verFinal = (g: Grafo, d: Matriz, miradas: number) => {
  const n = g.vertices.length;
  const negativa = d.findIndex((f, i) => (f[i] ?? 0) < 0);
  return negativa >= 0
    ? `Terminó, y ${celdaDe(g, negativa, negativa)} = ${ver(d[negativa]![negativa])}: la diagonal avisa de un ciclo negativo.`
    : `Terminó: ${n} × ${n} × ${n} = ${miradas} celdas miradas, y la diagonal sigue en ceros. Esta es la matriz final.`;
};

export function trazarFloyd(g: Grafo, op: OpcionesFloyd = {}): PasoTablero[] {
  const {
    orden = ordenNatural(g),
    detalle = () => "celdas",
    preguntar = () => false,
    diagonal = false,
  } = op;
  const n = g.vertices.length;
  const d = matrizDe(g);
  const sig = siguienteDe(g);
  const pasos: PasoTablero[] = [];
  let miradas = 0;
  const hechos: number[] = [];
  const base = (k: number, celda: string, valor: string, activa = false) => [
    { nombre: "k", valor: nombre(g, k) },
    { nombre: "En medio se permite", valor: verPermitidos(g, [...hechos, k]) },
    { nombre: celda, valor, activa },
    { nombre: "Celdas miradas", valor: String(miradas) },
  ];
  if (detalle(orden[0] ?? 0) !== "nada")
    pasos.push(
      tablero(d, {
        fase: "inicio",
        clave: "inicio",
        diagonal,
        permitidos: [],
        texto:
          "La matriz empieza con las aristas directas: ningún vértice se puede usar en medio.",
        datos: [
          { nombre: "k", valor: "—" },
          { nombre: "En medio se permite", valor: "ninguno" },
          { nombre: "Celdas miradas", valor: "0" },
        ],
      }),
    );
  for (const k of orden) {
    const modo = detalle(k);
    const permitidos = [...hechos, k];
    const filasFuera = ordenNatural(g).filter((i) => d[i]![k] === null);
    const columnasFuera = ordenNatural(g).filter((j) => d[k]![j] === null);
    const comun = { k, permitidos, filasFuera, columnasFuera, diagonal };
    if (modo !== "nada" && preguntar(k)) {
      const prueba = copia(d);
      const otra = copia(sig);
      let cuantas = 0;
      for (let i = 0; i < n; i += 1)
        for (let j = 0; j < n; j += 1)
          if (relajar(prueba, otra, i, j, k)) cuantas += 1;
      pasos.push(
        tablero(d, {
          ...comun,
          fase: "antes",
          clave: "k",
          texto: `Viene k = ${nombre(g, k)}.`,
          datos: base(k, "Celda", "—"),
          pregunta: {
            texto: `Con k = ${nombre(g, k)}, ¿cuántas celdas van a mejorar?`,
            opciones: opcionesCuenta(cuantas),
            respuesta: String(cuantas),
            pista: `Prueba d[i][${nombre(g, k)}] + d[${nombre(g, k)}][j] en las filas y columnas que no están apagadas.`,
          },
        }),
      );
    }
    if (modo === "celdas" || modo === "mejoras" || modo === "vuelta")
      pasos.push(
        tablero(d, {
          ...comun,
          fase: "entra",
          clave: "k",
          texto: `Entra k = ${nombre(g, k)}: ya se puede pasar por él. Todo se lee de su fila y su columna, la cruz. Lo apagado tiene ∞ en la cruz y no puede mejorar.`,
          datos: base(k, "Celda", "—"),
        }),
      );
    const cambiadas: Celda[] = [];
    for (let i = 0; i < n; i += 1)
      for (let j = 0; j < n; j += 1) {
        miradas += 1;
        const [ij, ik, kj] = [
          d[i]![j] ?? null,
          d[i]![k] ?? null,
          d[k]![j] ?? null,
        ];
        if (ik === null || kj === null) continue;
        const dentro = i !== k && j !== k;
        const ruta = nombres(g, camino(sig, i, j));
        const rutaNueva = [
          ...nombres(g, camino(sig, i, k)),
          ...nombres(g, camino(sig, k, j)).slice(1),
        ];
        const mejora = relajar(d, sig, i, j, k);
        if (mejora) cambiadas.push([i, j]);
        const oferta = ik + kj;
        const cuenta = `${suma(ik, kj)} = ${num(oferta)}`;
        const quiero = mejora
          ? dentro && (modo === "celdas" || modo === "mejoras")
          : dentro && modo === "celdas";
        if (quiero)
          pasos.push(
            tablero(d, {
              ...comun,
              fase: mejora ? "mejora" : "no-mejora",
              clave: mejora ? "escribe" : "compara",
              celda: [i, j],
              lee: [
                [i, k],
                [k, j],
              ],
              cambiadas: [...cambiadas],
              ruta,
              rutaNueva,
              mejora,
              vuelos: [
                { desde: [i, k], texto: num(ik) },
                { desde: [k, j], texto: num(kj) },
              ],
              texto: mejora
                ? `${celdaDe(g, i, j)}: ${cuenta}, mejor que ${ver(ij)}.`
                : `${celdaDe(g, i, j)}: ${cuenta}, no mejora a ${ver(ij)}.`,
              datos: base(
                k,
                celdaDe(g, i, j),
                mejora ? `${ver(ij)} → ${num(oferta)}` : `queda ${ver(ij)}`,
                mejora,
              ),
            }),
          );
      }
    if (modo !== "nada")
      pasos.push(
        tablero(d, {
          ...comun,
          fase: "cierra",
          clave: "k",
          cambiadas,
          filasFuera: [],
          columnasFuera: [],
          texto: cambiadas.length
            ? `La vuelta de k = ${nombre(g, k)} cambió ${
                cambiadas.length > MUCHAS
                  ? `${cambiadas.length} celdas`
                  : lista(cambiadas.map(([i, j]) => celdaDe(g, i, j)))
              }.`
            : `La vuelta de k = ${nombre(g, k)} no mejoró ninguna celda: pasar por él no acorta nada.`,
          datos: base(
            k,
            "Celdas que mejoraron",
            String(cambiadas.length),
            cambiadas.length > 0,
          ),
        }),
      );
    hechos.push(k);
  }
  pasos.push(
    tablero(d, {
      fase: "fin",
      clave: "fin",
      diagonal,
      permitidos: [...hechos],
      texto: op.cierre ?? verFinal(g, d, miradas),
      miradas,
      datos: [
        { nombre: "En medio se permite", valor: verPermitidos(g, hechos) },
        { nombre: "Celdas miradas", valor: String(miradas) },
      ],
    }),
  );
  return pasos;
}

export function trazarVuelta(g: Grafo, k: number): PasoTablero[] {
  return trazarFloyd(g, {
    detalle: (x) => (x === k ? "celdas" : "nada"),
  }).filter((p) => p.k === k);
}

export function trazarCruz(g: Grafo, k: number): PasoTablero[] {
  const { fotos, cambios } = floyd(g);
  const { d } = fotos[k]!;
  const vk = nombre(g, k);
  const n = g.vertices.length;
  const fila = ordenNatural(g).find((j) => j !== k && d[k]![j] !== null) ?? k;
  const col = ordenNatural(g).find((i) => i !== k && d[i]![k] !== null) ?? k;
  const v = d[k]![fila] ?? 0;
  const w = d[col]![k] ?? 0;
  const permitidos = ordenNatural(g).slice(0, k + 1);
  const comun = { k, permitidos };
  const cruz = n + n - 1;
  const pasos: PasoTablero[] = [
    tablero(d, {
      ...comun,
      fase: "entra",
      clave: "k",
      texto: `La fórmula habla de dos matrices, la de antes y la de después, y el programa escribe sobre una sola. Mientras entra k = ${vk}, lee su fila y su columna: ${cruz} celdas.`,
      datos: [
        { nombre: "k", valor: vk },
        { nombre: `d[${vk}][${vk}]`, valor: ver(d[k]![k]) },
      ],
    }),
    tablero(d, {
      ...comun,
      fase: "predice",
      clave: "fila",
      celda: [k, fila],
      texto: "Mira una celda de la cruz.",
      datos: [
        { nombre: "k", valor: vk },
        { nombre: `d[${vk}][${vk}]`, valor: ver(d[k]![k]) },
      ],
      pregunta: {
        texto: `${celdaDe(g, k, fila)} vale ${num(v)} y d[${vk}][${vk}] vale 0. ¿Cuánto da d[${vk}][${vk}] + ${celdaDe(g, k, fila)}?`,
        opciones: enOrden([num(v), "0", num(2 * v)]),
        respuesta: num(v),
        pista: "Sumar 0 deja el número igual.",
      },
    }),
    tablero(d, {
      ...comun,
      fase: "fila",
      clave: "fila",
      celda: [k, fila],
      lee: [[k, k]],
      texto: `Da lo mismo que ya había: ${num(v)}. En la fila del ${vk}, la cuenta se compara con ella misma y nada mejora.`,
      datos: [
        { nombre: "Oferta", valor: `0 + ${ver(v)}`.replace("+ −", "− ") },
        { nombre: "Tenía", valor: num(v) },
      ],
    }),
    tablero(d, {
      ...comun,
      fase: "columna",
      clave: "columna",
      celda: [col, k],
      lee: [[k, k]],
      texto: `En la columna pasa igual: ${celdaDe(g, col, k)} + 0 = ${num(w)}.`,
      datos: [
        { nombre: "Oferta", valor: `${num(w)} + 0` },
        { nombre: "Tenía", valor: num(w) },
      ],
    }),
    tablero(fotos[k + 1]!.d, {
      ...comun,
      fase: "fin",
      clave: "fin",
      cambiadas: cambios[k]!,
      texto: `La vuelta terminó. ${
        cambios[k]!.length
          ? `Cambió ${cambios[k]!.length === 1 ? "1 celda" : `${cambios[k]!.length} celdas`}`
          : "No cambió ninguna celda"
      }, ninguna en la cruz. Lo que se lee vale lo mismo antes y después de escribir, y por eso basta una matriz.`,
      datos: [
        { nombre: "Celdas de la cruz que cambiaron", valor: "0" },
        {
          nombre: "¿Igual que con dos matrices?",
          valor: igual(fotos[k + 1]!.d, floydDosMatrices(g)[k + 1]!)
            ? "Sí"
            : "No",
        },
      ],
    }),
  ];
  return pasos;
}

export function trazarOrdenMalo(g: Grafo): PasoTablero[] {
  const n = g.vertices.length;
  const verdad = floyd(g).d;
  const inicial = matrizDe(g);
  const { d, vistas, cambios } = floydOrdenMalo(g);
  const hechas: Celda[] = [];
  const datos = (cuenta: string) => [
    { nombre: "Por fuera", valor: "i" },
    { nombre: "Celdas calculadas", valor: cuenta },
  ];
  const pasos: PasoTablero[] = [
    tablero(inicial, {
      fase: "inicio",
      clave: "inicio",
      texto: `Aquí i va por fuera y k por dentro. Cada celda se calcula una sola vez, de la ${celdaDe(g, 0, 0)} a la ${celdaDe(g, n - 1, n - 1)}, y no se vuelve a tocar.`,
      datos: datos("0"),
    }),
  ];
  const vista = copia(inicial);
  for (const [i, j] of cambios) {
    const antes = vista[i]![j] ?? null;
    vista[i]![j] = d[i]![j] ?? null;
    hechas.push([i, j]);
    pasos.push(
      tablero(vista, {
        fase: "celda",
        clave: "celda",
        celda: [i, j],
        cambiadas: [...hechas],
        texto: `Para ${celdaDe(g, i, j)}, prueba todos los k una vez, con lo que hay escrito ahora: pasa de ${ver(antes)} a ${ver(d[i]![j])}.`,
        datos: datos(String(i * n + j + 1)),
      }),
    );
  }
  const malas = todas(g).filter(([i, j]) => d[i]![j] !== verdad[i]![j]);
  const prediccion = pasos.at(-1)!;
  pasos.push({
    ...prediccion,
    fase: "predice",
    clave: "fin",
    texto: "Devuelve esta matriz, sin ningún aviso.",
    pregunta: {
      texto: "¿Esta matriz es la correcta?",
      opciones: ["Sí", "No"],
      respuesta: malas.length ? "No" : "Sí",
      pista: "Prueba con el grafo una celda grande: ¿hay un camino más barato?",
    },
  });
  const primera = malas[0];
  if (!primera) {
    pasos.push(
      tablero(d, {
        fase: "fin",
        clave: "fin",
        texto:
          "Coincide con la correcta, y aun así el programa está mal: este grafo tuvo sus vértices en un orden que lo salvó. Prueba el otro.",
        datos: datos(String(n * n)),
      }),
    );
    return pasos;
  }
  const [i, j] = primera;
  const visto = vistas.get(`${i},${j}`)!;
  const t = verdad[i]![j]!;
  const k = ordenNatural(g).find(
    (x) =>
      x !== i &&
      x !== j &&
      verdad[i]![x] !== null &&
      verdad[x]![j] !== null &&
      verdad[i]![x]! + verdad[x]![j]! === t,
  )!;
  const tarde: Celda = visto[i]![k] !== verdad[i]![k] ? [i, k] : [k, j];
  pasos.push(
    tablero(d, {
      fase: "fin",
      clave: "fin",
      celda: [i, j],
      malas,
      lee: [tarde],
      texto: `${celdaDe(g, i, j)} debería valer ${ver(t)} y quedó en ${ver(d[i]![j])}. Al calcularla, ${celdaDe(g, ...(tarde as [number, number]))} todavía valía ${ver(visto[tarde[0]]![tarde[1]])}: esa celda se llena después, y ${celdaDe(g, i, j)} ya no vuelve a mirar.`,
      datos: [
        { nombre: "Por fuera", valor: "i" },
        {
          nombre: "Celdas equivocadas",
          valor: String(malas.length),
          activa: true,
        },
      ],
    }),
  );
  return pasos;
}

export function trazarSiguiente(g: Grafo): PasoTablero[] {
  const n = g.vertices.length;
  const d = matrizDe(g);
  const sig = siguienteDe(g);
  let preguntado = false;
  const pasos: PasoTablero[] = [
    tablero(sig, {
      fase: "inicio",
      clave: "inicio",
      formato: "vertice",
      texto:
        "Esta segunda matriz guarda el primer vértice después de i en el mejor camino hacia j. Empieza con cada arista: siguiente[u][v] = v.",
      datos: [
        { nombre: "k", valor: "—" },
        { nombre: "Celdas que cambiaron", valor: "0" },
      ],
    }),
  ];
  const cambiadas: Celda[] = [];
  for (let k = 0; k < n; k += 1)
    for (let i = 0; i < n; i += 1)
      for (let j = 0; j < n; j += 1) {
        const [ij, ik, kj] = [
          d[i]![j] ?? null,
          d[i]![k] ?? null,
          d[k]![j] ?? null,
        ];
        const copiado = sig[i]![k] ?? null;
        const ruta = nombres(g, camino(sig, i, j));
        const rutaNueva = [
          ...nombres(g, camino(sig, i, k)),
          ...nombres(g, camino(sig, k, j)).slice(1),
        ];
        if (ik === null || kj === null) continue;
        if (ij !== null && ik + kj >= ij) continue;
        const comun = {
          k,
          formato: "vertice" as const,
          celda: [i, j] as Celda,
          lee: [[i, k]] as Celda[],
          ruta,
          rutaNueva,
        };
        const datos = [
          { nombre: "k", valor: nombre(g, k) },
          {
            nombre: celdaDe(g, i, j),
            valor: `${ver(ij)} → ${num(ik + kj)}`,
            activa: true,
          },
        ];
        if (!preguntado && copiado !== k) {
          preguntado = true;
          pasos.push(
            tablero(sig, {
              ...comun,
              fase: "predice",
              clave: "copia",
              cambiadas: [...cambiadas],
              datos,
              texto: `${celdaDe(g, i, j)} mejora pasando por el ${nombre(g, k)}.`,
              pregunta: {
                texto: `${celdaDe(g, i, j)} mejora con k = ${nombre(g, k)}. ¿Qué vale ahora ${sigDe(g, i, j)}?`,
                opciones: enOrden([
                  nombre(g, k),
                  nombre(g, j),
                  nombre(g, copiado ?? k),
                ]),
                respuesta: nombre(g, copiado ?? k),
                pista: `El camino hacia el ${nombre(g, j)} ahora empieza como el camino hacia el ${nombre(g, k)}: lee ${sigDe(g, i, k)}.`,
              },
            }),
          );
        }
        d[i]![j] = ik + kj;
        sig[i]![j] = copiado;
        cambiadas.push([i, j]);
        pasos.push(
          tablero(sig, {
            ...comun,
            fase: "copia",
            clave: "copia",
            mejora: true,
            cambiadas: [...cambiadas],
            vuelos: [{ desde: [i, k], texto: nombre(g, copiado ?? k) }],
            datos,
            texto: `${celdaDe(g, i, j)} mejora con k = ${nombre(g, k)}, así que el camino empieza como el camino hacia el ${nombre(g, k)}: ${sigDe(g, i, j)} ← ${sigDe(g, i, k)} = ${nombre(g, copiado ?? k)}.`,
          }),
        );
      }
  pasos.push(
    tablero(sig, {
      fase: "fin",
      clave: "fin",
      formato: "vertice",
      cambiadas,
      texto:
        "Terminó. Cada celda guarda solo el primer paso: el resto del camino está en otras filas.",
      datos: [
        { nombre: "k", valor: "—" },
        { nombre: "Celdas que cambiaron", valor: String(cambiadas.length) },
      ],
    }),
  );
  return pasos;
}

export function trazarCamino(g: Grafo, i: number, j: number): PasoTablero[] {
  const { d, sig } = floyd(g);
  const ruta = camino(sig, i, j);
  const [vi, vj] = [nombre(g, i), nombre(g, j)];
  const comun = { formato: "vertice" as const };
  const datos = (actual: string, tramo: readonly string[]) => [
    { nombre: "Estás en", valor: actual },
    { nombre: "Camino", valor: tramo.join(", ") },
    { nombre: celdaDe(g, i, j), valor: ver(d[i]![j]) },
  ];
  const pasos: PasoTablero[] = [
    tablero(sig, {
      ...comun,
      fase: "inicio",
      clave: "inicio",
      celda: [i, j],
      foco: vi,
      ruta: [vi],
      datos: datos(vi, [vi]),
      texto: `d[${vi}][${vj}] vale ${ver(d[i]![j])}: da el peso, no la ruta. Para leer la ruta, se empieza en ${vi} y se salta.`,
    }),
  ];
  if (!ruta) {
    pasos.push(
      tablero(sig, {
        ...comun,
        fase: "fin",
        clave: "fin",
        celda: [i, j],
        datos: datos(vi, [vi]),
        texto: `${sigDe(g, i, j)} está vacía: del ${vi} no se llega al ${vj}.`,
      }),
    );
    return pasos;
  }
  const w = matrizDe(g);
  const tramos = ruta.slice(1).map((v, t) => pesoEntre(w, ruta[t]!, v));
  for (let t = 0; t < ruta.length - 1; t += 1) {
    const u = ruta[t]!;
    const v = ruta[t + 1]!;
    const hasta = nombres(g, ruta.slice(0, t + 1));
    if (t === 1)
      pasos.push(
        tablero(sig, {
          ...comun,
          fase: "predice",
          clave: "salta",
          foco: nombre(g, u),
          ruta: hasta,
          datos: datos(nombre(g, u), hasta),
          texto: `Estás en el ${nombre(g, u)}.`,
          pregunta: {
            texto: `Estás en el ${nombre(g, u)} y vas al ${vj}. ¿Qué celda lees?`,
            opciones: enOrden([sigDe(g, u, j), sigDe(g, i, j), sigDe(g, j, u)]),
            respuesta: sigDe(g, u, j),
            pista:
              "La fila es donde estás ahora; la columna no cambia: es el destino.",
          },
        }),
      );
    const ahora = nombres(g, ruta.slice(0, t + 2));
    pasos.push(
      tablero(sig, {
        ...comun,
        fase: "salta",
        clave: "salta",
        celda: [u, j],
        foco: nombre(g, v),
        ruta: ahora,
        datos: datos(nombre(g, v), ahora),
        texto: `${sigDe(g, u, j)} = ${nombre(g, v)}. Saltas al ${nombre(g, v)}.`,
      }),
    );
  }
  const cuenta = tramos.reduce(
    (s, x, t) => (t === 0 ? num(x) : suma2(s, x)),
    "",
  );
  const directa = w[i]![j] ?? null;
  pasos.push(
    tablero(sig, {
      ...comun,
      fase: "fin",
      clave: "fin",
      foco: vj,
      ruta: nombres(g, ruta),
      datos: datos(vj, nombres(g, ruta)),
      texto:
        ruta.length < 2
          ? `Ya estás: el camino de un vértice a sí mismo no tiene aristas.`
          : `Llegaste. ${nombres(g, ruta).join(", ")} pesa ${tramos.length > 1 ? `${cuenta} = ` : ""}${ver(d[i]![j])}, lo que dice la matriz.${
              directa !== null && directa !== d[i]![j]
                ? ` La arista directa pesaba ${num(directa)}.`
                : ""
            }`,
    }),
  );
  return pasos;
}

const suma2 = (texto: string, y: number) =>
  y < 0 ? `${texto} − ${-y}` : `${texto} + ${y}`;

export function trazarRenumerar(
  g: Grafo,
  orden: readonly number[],
): PasoTablero[] {
  const propio = floyd(g, orden);
  const { d, cambios } = propio;
  const natural = floyd(g);
  const pasos = trazarFloyd(g, { orden, detalle: () => "vuelta" });
  const fin = pasos.pop()!;
  const veces = cambios.map((c) => c.length).join(", ");
  const veces0 = natural.cambios.map((c) => c.length).join(", ");
  const distinto = !natural.fotos.every((f, t) =>
    igual(f.d, propio.fotos[t]!.d),
  );
  const ultima = pasos.findLastIndex((p) => p.fase === "entra");
  pasos.splice(ultima, 0, {
    ...pasos[ultima]!,
    fase: "predice",
    texto: "Falta la última vuelta.",
    pregunta: {
      texto: `En el orden ${orden.map((k) => nombre(g, k)).join(", ")}, ¿la matriz final será distinta de la del orden natural?`,
      opciones: ["Sí", "No"],
      respuesta: igual(d, natural.d) ? "No" : "Sí",
      pista:
        "La prueba solo pide que cada vértice entre una vez, en cualquier turno.",
    },
  });
  pasos.push({
    ...fin,
    texto: `La matriz final es la misma. Las celdas que mejoró cada vuelta fueron ${veces}, y en el orden natural ${veces0}: ${distinto ? "las intermedias cambian" : "aquí las intermedias coinciden"}, el final no.`,
    datos: [
      { nombre: "Orden", valor: orden.map((k) => nombre(g, k)).join(", ") },
      {
        nombre: "¿Igual que en orden natural?",
        valor: igual(d, natural.d) ? "Sí" : "No",
      },
    ],
  });
  return pasos;
}

export type LecturaOrden =
  { ok: true; orden: number[] } | { ok: false; error: string };

export function leerOrden(texto: string, n: number): LecturaOrden {
  const pide = `Escribe cada vértice del 0 al ${n - 1} una vez.`;
  const trozos = texto.split(/[\s,;]+/).filter(Boolean);
  if (trozos.length !== n || trozos.some((t) => !/^\d+$/.test(t)))
    return { ok: false, error: pide };
  const orden = trozos.map(Number);
  if (new Set(orden).size !== n || orden.some((k) => k >= n))
    return { ok: false, error: pide };
  return { ok: true, orden };
}

export function trazarDiagonal(g: Grafo): PasoTablero[] {
  const n = g.vertices.length;
  const pasos = trazarFloyd(g, { detalle: () => "vuelta", diagonal: true });
  pasos.pop();
  const { d } = floyd(g);
  const datos = (visto: number, menor: Valor) => [
    { nombre: "Diagonal leída", valor: `${visto} de ${n}` },
    { nombre: "Menor valor", valor: ver(menor) },
  ];
  const ciclo = cicloNegativo(g);
  const negativa = ordenNatural(g).find((i) => (d[i]![i] ?? 0) < 0);
  pasos.push(
    tablero(d, {
      fase: "predice",
      clave: "diagonal",
      diagonal: true,
      texto: "Terminaron las vueltas. Falta mirar la diagonal.",
      datos: datos(0, 0),
      pregunta: {
        texto: "Mira la diagonal. ¿Hay un ciclo negativo?",
        opciones: ["Sí", "No"],
        respuesta: negativa === undefined ? "No" : "Sí",
        pista:
          "Una celda de la diagonal bajo 0 es un camino de un vértice a sí mismo que pesa menos que nada.",
      },
    }),
  );
  if (negativa === undefined) {
    pasos.push(
      tablero(d, {
        fase: "fin",
        clave: "fin",
        diagonal: true,
        texto: g.aristas.some((a) => pesoDe(a) < 0)
          ? "La diagonal sigue en ceros. Este grafo tiene aristas negativas y ningún ciclo que reste: la matriz es válida."
          : "La diagonal sigue en ceros: la matriz es válida.",
        datos: datos(n, 0),
      }),
    );
    return pasos;
  }
  const vi = nombre(g, negativa);
  const pesoCiclo = ciclo
    ? ciclo.reduce((s, u, t) => {
        const v = ciclo[(t + 1) % ciclo.length]!;
        return s + pesoDe(g.aristas.find((a) => a.a === u && a.b === v)!);
      }, 0)
    : 0;
  pasos.push(
    tablero(d, {
      fase: "ciclo",
      clave: "avisa",
      diagonal: true,
      celda: [negativa, negativa],
      ciclo: ciclo ?? [],
      malas: [[negativa, negativa]],
      texto: `${celdaDe(g, negativa, negativa)} = ${ver(d[negativa]![negativa])}: del ${vi} al ${vi} hay un camino que pesa menos que 0. Es el ciclo ${[...(ciclo ?? []), ciclo?.[0] ?? ""].join(" → ")}, que suma ${num(pesoCiclo)}.`,
      datos: datos(negativa + 1, d[negativa]![negativa] ?? 0),
    }),
  );
  const otra = copia(d);
  const sig = copia(floyd(g).sig);
  for (let k = 0; k < n; k += 1)
    for (let i = 0; i < n; i += 1)
      for (let j = 0; j < n; j += 1) relajar(otra, sig, i, j, k);
  const cambiadas = todas(g).filter(([i, j]) => otra[i]![j] !== d[i]![j]);
  pasos.push(
    tablero(otra, {
      fase: "otra-vuelta",
      clave: "fin",
      diagonal: true,
      ciclo: ciclo ?? [],
      cambiadas,
      texto: `Con un ciclo así, el resto de la matriz no significa nada. Otra pasada por todos los k bajó ${cambiadas.length} celdas más: cada vuelta al ciclo abarata los caminos.`,
      datos: [
        {
          nombre: "Celdas que volvieron a bajar",
          valor: String(cambiadas.length),
        },
        {
          nombre: "Menor valor",
          valor: ver(Math.min(...otra.flat().map((v) => v ?? 0))),
        },
      ],
    }),
  );
  return pasos;
}

const cuantasCoinciden = (a: Matriz, b: Matriz) =>
  a.flat().filter((v, t) => v === b.flat()[t]).length;

export function trazarInvariante(g: Grafo): PasoTablero[] {
  const n = g.vertices.length;
  const { fotos, cambios } = floyd(g);
  return fotos.map((f, k) => {
    const permitidos = ordenNatural(g).slice(0, k);
    const aparte = mejorConIntermedios(g, k);
    const parte =
      k === 0
        ? "Inicio. Sin intermedios, los únicos caminos son las aristas, y eso tiene la matriz."
        : k === n
          ? "Salida. Con k = n todos los vértices están permitidos: d es la distancia real."
          : `Conservación. Tras la vuelta anterior, cada celda vale lo mismo que el mejor camino con intermedios menores que ${k}.`;
    return tablero(f.d, {
      fase: k === 0 ? "inicio" : k === n ? "salida" : "conserva",
      clave: k === 0 ? "inicio" : k === n ? "fin" : "k",
      permitidos,
      prohibir: true,
      cambiadas: k > 0 ? cambios[k - 1]! : [],
      texto: parte,
      datos: [
        { nombre: "k", valor: String(k) },
        { nombre: "En medio se permite", valor: verPermitidos(g, permitidos) },
        {
          nombre: "Celdas iguales a la fuerza bruta",
          valor: `${cuantasCoinciden(f.d, aparte)} de ${n * n}`,
        },
      ],
    });
  });
}

export function trazarLlenado(g: Grafo): PasoTablero[] {
  const n = g.vertices.length;
  const { fotos, cambios } = floyd(g);
  const llenas = (d: Matriz) => d.flat().filter((v) => v !== null).length;
  return fotos.map((f, t) => {
    const datos = [
      {
        nombre: "Celdas con número",
        valor: `${llenas(f.d)} de ${n * n}`,
        activa: t > 0,
      },
      { nombre: "Aristas en la entrada", valor: String(g.aristas.length) },
    ];
    return tablero(f.d, {
      fase: t === 0 ? "inicio" : t === n ? "fin" : "cierra",
      clave: t === 0 ? "inicio" : t === n ? "fin" : "k",
      k: t > 0 ? t - 1 : null,
      cambiadas: t > 0 ? cambios[t - 1]! : [],
      datos,
      texto:
        t === 0
          ? `Hay ${g.aristas.length} aristas y la diagonal: ${llenas(f.d)} celdas con número de ${n * n}. Las otras ${n * n - llenas(f.d)} están vacías.`
          : t === n
            ? `El resultado ocupa las ${n * n} celdas. La lista de aristas ahorraba espacio en la entrada, pero no en la salida.`
            : `Con k = ${t - 1}, ${cambios[t - 1]!.length === 1 ? "1 celda se llenó o mejoró" : `${cambios[t - 1]!.length} celdas se llenaron o mejoraron`}.`,
    });
  });
}

export function trazarSubproblemas(
  g: Grafo,
  modo: "vertices" | "aristas",
): PasoTablero[] {
  const n = g.vertices.length;
  const { d: final, fotos } = floyd(g);
  const matrices = modo === "vertices" ? fotos.map((f) => f.d) : porAristas(g);
  return matrices.map((d, t) => {
    const antes = t > 0 ? matrices[t - 1]! : d;
    const cambiadas = todas(g).filter(([i, j]) => d[i]![j] !== antes[i]![j]);
    const listas = cuantasCoinciden(d, final);
    return tablero(d, {
      fase: modo,
      clave: modo,
      cambiadas,
      ...(modo === "vertices"
        ? { permitidos: ordenNatural(g).slice(0, t), prohibir: true }
        : {}),
      texto:
        modo === "vertices"
          ? t === 0
            ? "Floyd-Warshall pregunta: ¿qué vértices se permiten en medio? Empieza con ninguno."
            : `Con los vértices menores que ${t} en medio: ${listas} de ${n * n} celdas ya tienen su valor final.`
          : t === 0
            ? "Bellman-Ford pregunta: ¿cuántas aristas puede usar el camino? Empieza con una."
            : `Con hasta ${t + 1} aristas: ${listas} de ${n * n} celdas ya tienen su valor final.`,
      datos: [
        modo === "vertices"
          ? {
              nombre: "En medio se permite",
              valor: verPermitidos(g, ordenNatural(g).slice(0, t)),
            }
          : { nombre: "Aristas como máximo", valor: String(t + 1) },
        { nombre: "Celdas ya finales", valor: `${listas} de ${n * n}` },
      ],
    });
  });
}

export function trazarClausura(g: Grafo): PasoTablero[] {
  const n = g.vertices.length;
  const pasos: PasoTablero[] = [];
  const cuantas = (m: Matriz) => m.flat().filter((v) => v !== null).length;
  for (let t = 0; t <= n; t += 1) {
    const d = clausura(g, t);
    const antes = t > 0 ? clausura(g, t - 1) : d;
    const cambiadas = todas(g).filter(([i, j]) => d[i]![j] !== antes[i]![j]);
    pasos.push(
      tablero(d, {
        fase: t === 0 ? "inicio" : t === n ? "fin" : "cierra",
        clave: t === 0 ? "inicio" : "k",
        formato: "alcanza",
        k: t > 0 ? t - 1 : null,
        permitidos: ordenNatural(g).slice(0, t),
        cambiadas,
        texto:
          t === 0
            ? "Sin pesos, cada celda dice sí o no: ¿se llega de i a j? La suma se vuelve «y», y quedarse con el menor se vuelve «o»."
            : `${
                cambiadas.length
                  ? `Con k = ${nombre(g, t - 1)}, se descubre ${lista(cambiadas.map(([i, j]) => `${nombre(g, i)} → ${nombre(g, j)}`))}.`
                  : `Con k = ${nombre(g, t - 1)}, no se descubre nada nuevo.`
              }${t === n ? ` Terminó: ${cuantas(d)} pares conectados, sin un solo peso.` : ""}`,
        datos: [
          {
            nombre: "Pares conectados",
            valor: `${cuantas(d)} de ${n * n}`,
            activa: cambiadas.length > 0,
          },
          { nombre: "k", valor: t > 0 ? nombre(g, t - 1) : "—" },
        ],
      }),
    );
  }
  return pasos;
}

function azar(semilla: number) {
  let x = semilla;
  return () => {
    x = (x * 1664525 + 1013904223) % 4294967296;
    return x / 4294967296;
  };
}

interface Tramo {
  u: number;
  v: number;
  w: number;
}

function grafoAzar(V: number, E: number, semilla: number): Tramo[] {
  const r = azar(semilla);
  const pares: [number, number][] = [];
  for (let u = 0; u < V; u += 1)
    for (let v = 0; v < V; v += 1) if (u !== v) pares.push([u, v]);
  for (let k = pares.length - 1; k > 0; k -= 1) {
    const t = Math.floor(r() * (k + 1));
    [pares[k], pares[t]] = [pares[t]!, pares[k]!];
  }
  return pares
    .slice(0, E)
    .map(([u, v]) => ({ u, v, w: 1 + Math.floor(r() * 99) }));
}

function pasosFloyd(V: number, tramos: readonly Tramo[]) {
  const d: number[][] = Array.from({ length: V }, () =>
    Array<number>(V).fill(Infinity),
  );
  for (let i = 0; i < V; i += 1) d[i]![i] = 0;
  for (const { u, v, w } of tramos) d[u]![v] = w;
  let pasos = 0;
  for (let k = 0; k < V; k += 1)
    for (let i = 0; i < V; i += 1)
      for (let j = 0; j < V; j += 1) {
        pasos += 1;
        const c = d[i]![k]! + d[k]![j]!;
        if (c < d[i]![j]!) d[i]![j] = c;
      }
  return pasos;
}

const techoLog = (V: number) => {
  let k = 0;
  for (let p = 1; p < V; p *= 2) k += 1;
  return k;
};

function pasosDijkstra(V: number, tramos: readonly Tramo[]) {
  const salen: Tramo[][] = Array.from({ length: V }, () => []);
  for (const t of tramos) salen[t.u]!.push(t);
  const log = Math.max(1, techoLog(V));
  let pasos = 0;
  for (let s = 0; s < V; s += 1) {
    const d = Array<number>(V).fill(Infinity);
    d[s] = 0;
    const monton: [number, number][] = [[0, s]];
    const meter = (par: [number, number]) => {
      pasos += log;
      let k = monton.push(par) - 1;
      while (k > 0) {
        const p = (k - 1) >> 1;
        if (monton[p]![0] <= monton[k]![0]) break;
        [monton[p], monton[k]] = [monton[k]!, monton[p]!];
        k = p;
      }
    };
    const sacar = () => {
      pasos += log;
      const cima = monton[0]!;
      const ultimo = monton.pop()!;
      if (monton.length) {
        monton[0] = ultimo;
        let k = 0;
        for (;;) {
          const [a, b] = [2 * k + 1, 2 * k + 2];
          let m = k;
          if (a < monton.length && monton[a]![0] < monton[m]![0]) m = a;
          if (b < monton.length && monton[b]![0] < monton[m]![0]) m = b;
          if (m === k) break;
          [monton[m], monton[k]] = [monton[k]!, monton[m]!];
          k = m;
        }
      }
      return cima;
    };
    while (monton.length) {
      const [du, u] = sacar();
      if (du > d[u]!) continue;
      for (const { v, w } of salen[u]!) {
        pasos += 1;
        if (du + w < d[v]!) {
          d[v] = du + w;
          meter([du + w, v]);
        }
      }
    }
  }
  return pasos;
}

const CUBO = [10, 20, 40, 80];
const SEMILLA = 2026;

export interface FilaCubo {
  V: number;
  disperso: number;
  denso: number;
}

export const medirCubo = (marcas: readonly number[] = CUBO): FilaCubo[] =>
  marcas.map((V) => ({
    V,
    disperso: pasosFloyd(V, grafoAzar(V, 3 * V, SEMILLA)),
    denso: pasosFloyd(V, grafoAzar(V, V * (V - 1), SEMILLA)),
  }));

const FRACCIONES = [0.05, 0.1, 0.2, 0.4, 0.7, 1];

export interface FilaDensidad {
  E: number;
  floyd: number;
  dijkstra: number;
}

export const medirDensidad = (V: number): FilaDensidad[] =>
  FRACCIONES.map((f) => {
    const E = Math.round(f * V * (V - 1));
    const tramos = grafoAzar(V, E, SEMILLA);
    return {
      E,
      floyd: pasosFloyd(V, tramos),
      dijkstra: pasosDijkstra(V, tramos),
    };
  });

export interface SerieGrafica {
  nombre: string;
  valores: readonly number[];
  tono: "heroe" | "base" | "referencia";
}

export interface PasoGrafica extends PasoDeEscena {
  clave: string;
  forma: "linea" | "barras";
  marcas: readonly string[];
  ejeX: string;
  ejeY: string;
  series: readonly SerieGrafica[];
  hasta: number;
  log?: boolean;
  datos: readonly DatoTablero[];
}

const pregrafica = (
  marcas: readonly string[],
  series: readonly SerieGrafica[],
  ejeX: string,
) => ({
  forma: "linea" as const,
  marcas,
  series,
  ejeX,
  ejeY: "Pasos",
});

export function trazarCubo(marcas: readonly number[] = CUBO): PasoGrafica[] {
  const filas = medirCubo(marcas);
  const base = pregrafica(
    filas.map((f) => String(f.V)),
    [
      {
        nombre: "Grafo denso",
        valores: filas.map((f) => f.denso),
        tono: "heroe",
      },
      {
        nombre: "Grafo disperso",
        valores: filas.map((f) => f.disperso),
        tono: "referencia",
      },
    ],
    "Vértices V",
  );
  const datos = (k: number) => [
    { nombre: "V", valor: String(filas[k]!.V) },
    { nombre: "Pasos medidos", valor: miles(filas[k]!.denso) },
  ];
  const pasos: PasoGrafica[] = [];
  filas.forEach((f, k) => {
    if (k === 1)
      pasos.push({
        ...base,
        clave: "cuenta",
        hasta: 1,
        datos: datos(0),
        texto: "Cada paso es una vuelta del bucle de adentro.",
        pregunta: {
          texto: `Con V = ${filas[0]!.V} fueron ${miles(filas[0]!.denso)} pasos. Si V se duplica, ¿cuánto crecen?`,
          opciones: ["× 2", "× 4", "× 8"],
          respuesta: `× ${filas[1]!.denso / filas[0]!.denso}`,
          pista: "Los tres bucles dan el doble de vueltas.",
        },
      });
    pasos.push({
      ...base,
      clave: "cuenta",
      hasta: k + 1,
      datos: datos(k),
      texto:
        k === 0
          ? `Con V = ${f.V}, ${miles(f.denso)} pasos: ${f.V} × ${f.V} × ${f.V}.`
          : k === filas.length - 1
            ? `Con V = ${f.V}, ${miles(f.denso)}. Grafo disperso o denso da igual: los bucles no miran las aristas. Son V³ pasos en todos los casos.`
            : `Con V = ${f.V}, ${miles(f.denso)} pasos.`,
    });
  });
  return pasos;
}

export function trazarDensidad(V: number): PasoGrafica[] {
  const filas = medirDensidad(V);
  const base = pregrafica(
    filas.map((f) => miles(f.E)),
    [
      {
        nombre: "Floyd-Warshall",
        valores: filas.map((f) => f.floyd),
        tono: "referencia",
      },
      {
        nombre: "Dijkstra desde cada vértice",
        valores: filas.map((f) => f.dijkstra),
        tono: "heroe",
      },
    ],
    "Aristas E",
  );
  const datos = (k: number) => [
    { nombre: "Aristas", valor: miles(filas[k]!.E) },
    { nombre: "Floyd-Warshall", valor: miles(filas[k]!.floyd) },
    { nombre: "Dijkstra × V", valor: miles(filas[k]!.dijkstra) },
  ];
  const ultimo = filas.length - 1;
  const lleno = filas[ultimo]!;
  const quien = (f: FilaDensidad) =>
    f.dijkstra < f.floyd ? "Dijkstra" : "Floyd-Warshall";
  const pasos: PasoGrafica[] = filas.map((f, k) => ({
    ...base,
    clave: "mide",
    hasta: k + 1,
    datos: datos(k),
    texto: `Con ${miles(f.E)} aristas, gana ${quien(f)}.`,
  }));
  pasos.splice(ultimo, 0, {
    ...base,
    clave: "mide",
    hasta: ultimo,
    datos: datos(ultimo - 1),
    texto: "Falta el grafo lleno.",
    pregunta: {
      texto: `Con las ${miles(lleno.E)} aristas posibles, ¿cuál gana?`,
      opciones: ["Dijkstra desde cada vértice", "Floyd-Warshall"],
      respuesta:
        lleno.dijkstra < lleno.floyd
          ? "Dijkstra desde cada vértice"
          : "Floyd-Warshall",
      pista:
        "Floyd-Warshall no se mueve; Dijkstra paga cada arista en cada corrida.",
    },
  });
  pasos[pasos.length - 1] = {
    ...pasos.at(-1)!,
    texto: `La línea de Floyd-Warshall no se mueve de ${miles(lleno.floyd)}. Dijkstra sube con cada arista, y con el grafo lleno gana ${quien(lleno)}. Lo decide la densidad.`,
  };
  return pasos;
}

export function cuenta(V: number, E: number) {
  const log = techoLog(V);
  return {
    log,
    floyd: V ** 3,
    dijkstra: V * (V + E) * log,
    bellman: V * V * E,
  };
}

export function trazarCuenta(V: number, E: number): PasoGrafica[] {
  const c = cuenta(V, E);
  const marcas = ["Floyd-Warshall", "Dijkstra", "Bellman-Ford"];
  const base = {
    forma: "barras" as const,
    marcas,
    series: [
      {
        nombre: "Pasos",
        valores: [c.floyd, c.dijkstra, c.bellman],
        tono: "heroe" as const,
      },
    ],
    ejeX: "Algoritmo desde cada vértice",
    ejeY: "Pasos (cuenta)",
    log: true,
  };
  const datos = (visibles: number) =>
    [
      { nombre: "Floyd-Warshall, V³", valor: miles(c.floyd) },
      { nombre: `Dijkstra, V · (V + E) · ${c.log}`, valor: miles(c.dijkstra) },
      { nombre: "Bellman-Ford, V² · E", valor: miles(c.bellman) },
    ].slice(0, visibles);
  const gana = c.dijkstra < c.floyd ? "Dijkstra" : "Floyd-Warshall";
  return [
    {
      ...base,
      clave: "floyd",
      hasta: 1,
      datos: datos(1),
      texto: `Con V = ${miles(V)}, Floyd-Warshall cuesta ${miles(c.floyd)} pasos, sea cual sea E.`,
    },
    {
      ...base,
      clave: "dijkstra",
      hasta: 2,
      datos: datos(2),
      texto: `Dijkstra desde cada vértice, contando cada operación del heap como ${c.log} pasos: ${miles(V)} · ${miles(V + E)} · ${c.log} = ${miles(c.dijkstra)}.`,
    },
    {
      ...base,
      clave: "bellman",
      hasta: 3,
      datos: datos(3),
      texto: `Con pesos negativos, Dijkstra no entra, y la alternativa es Bellman-Ford desde cada vértice: ${miles(c.bellman)}.`,
    },
    {
      ...base,
      clave: "fin",
      hasta: 3,
      datos: datos(3),
      texto: `Con pesos no negativos gana ${gana}. Con negativos gana ${c.bellman < c.floyd ? "Bellman-Ford" : "Floyd-Warshall"}.`,
    },
  ];
}
