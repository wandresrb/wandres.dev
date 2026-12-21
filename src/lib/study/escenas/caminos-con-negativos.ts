import {
  colocar,
  colocarRejilla,
  comparar,
  leerAristas,
  listaDeAdyacencia,
  type Arista,
  type Caja,
  type Grafo,
  type Posiciones,
} from "./alg-grafo";
import type { PasoDeEscena, Pregunta } from "./alg-pregunta";
import { caminosSimples, miles } from "./bfs";
import { ordenPorDfs } from "./orden-topologico";

function fijo(texto: string): Grafo {
  const l = leerAristas(texto, { dirigido: true, pesos: "si" });
  if (!l.ok) throw new Error(l.error);
  return l.grafo;
}

type Celdas = Record<string, readonly [number, number]>;

export const TRAMPA = fijo("0->1 2, 0->2 5, 2->1 -4");
export const REJILLA_TRAMPA: Celdas = { 0: [0, 1], 1: [2, 1], 2: [1, 0] };

export const SUMA = fijo("0->1 1, 1->2 1, 2->3 -3, 0->3 0");
export const REJILLA_SUMA: Celdas = {
  0: [0, 1],
  1: [1, 0],
  2: [3, 0],
  3: [3, 1],
};

export const RESUELTO = fijo(
  "0->1 6, 0->2 7, 1->3 5, 2->1 -3, 2->3 8, 3->4 -2, 1->4 9",
);
export const REJILLA_RESUELTO: Celdas = {
  0: [0, 1],
  1: [1, 0],
  2: [1, 2],
  3: [2, 1],
  4: [3, 0],
};

export const conPesoEnCiclo = (w: number) =>
  fijo(`0->1 5, 1->2 2, 2->3 ${w}, 3->1 1`);
export const REJILLA_CICLO: Celdas = {
  0: [0, 0],
  1: [1, 1],
  2: [2, 0],
  3: [3, 1],
};

export const CICLO_SUELTO = fijo("0->1 5, 1->2 2, 3->4 1, 4->5 -4, 5->3 1");
export const REJILLA_SUELTO: Celdas = {
  0: [0, 2],
  1: [1, 2],
  2: [2, 2],
  3: [0, 0],
  4: [2, 0],
  5: [1, 1],
};

export const SIN_ALCANCE = fijo("0->1 4, 2->3 -3");
export const REJILLA_ALCANCE: Celdas = {
  0: [0, 0],
  1: [1, 0],
  2: [0, 1],
  3: [1, 1],
};

export const TEXTO_IDA = "0->1 1, 1->2 1, 2->3 1, 3->4 1";
export const TEXTO_VUELTA = "3->4 1, 2->3 1, 1->2 1, 0->1 1";
export const FILA_IDA = fijo(TEXTO_IDA);
export const FILA_VUELTA = fijo(TEXTO_VUELTA);
export const REJILLA_FILA: Celdas = {
  0: [0, 1],
  1: [1, 0],
  2: [2, 1],
  3: [3, 0],
  4: [4, 1],
};

const conVuelta = (w: number) =>
  fijo(`0->1 1, 1->2 1, 2->3 1, 3->1 ${w}, 1->4 2`);
export const REJILLA_VUELTA: Celdas = {
  0: [0, 1],
  1: [1, 1],
  2: [1, 0],
  3: [2, 0],
  4: [2, 1],
};

export const pesoDeTasa = (tasa: number) =>
  Math.round(-100 * Math.log(tasa)) + 0;

export const divisas = (vuelta: number) =>
  fijo(
    `USD->EUR ${pesoDeTasa(0.9)}, EUR->GBP ${pesoDeTasa(0.9)}, GBP->USD ${pesoDeTasa(vuelta)}`,
  );
export const REJILLA_DIVISAS: Celdas = {
  USD: [0, 1],
  EUR: [1, 0],
  GBP: [2, 1],
};

export const num = (x: number) => (x < 0 ? `−${-x}` : String(x));

export type Valor = number | null;
export type Distancias = Readonly<Record<string, Valor>>;

export const verD = (x: Valor | undefined) =>
  x === null || x === undefined ? "nada" : num(x);

export const vector = (g: Grafo, d: Distancias) =>
  `[${g.vertices.map((v) => verD(d[v])).join(", ")}]`;

const pesoDe = (a: Arista) => a.peso ?? 1;

const suma = (x: number, w: number) =>
  w < 0 ? `${num(x)} − ${-w}` : `${num(x)} + ${w}`;

export const tramo = (a: Arista) => `${a.a} → ${a.b}`;

const enOrden = (opciones: readonly string[]) =>
  [...new Set(opciones)].sort((a, b) =>
    a.localeCompare(b, "es", { numeric: true }),
  );

const lista = (ids: readonly string[]) =>
  ids.length < 2
    ? (ids[0] ?? "")
    : `${ids.slice(0, -1).join(", ")} y ${ids.at(-1)}`;

export function cotas(g: Grafo, s: string, n: number): Distancias[] {
  const filas: Distancias[] = [
    Object.fromEntries(g.vertices.map((v) => [v, v === s ? 0 : null])),
  ];
  for (let k = 1; k <= n; k += 1) {
    const antes = filas[k - 1]!;
    const fila: Record<string, Valor> = { ...antes };
    for (const a of g.aristas) {
      const du = antes[a.a] ?? null;
      if (du === null) continue;
      const nueva = du + pesoDe(a);
      const actual = fila[a.b] ?? null;
      if (actual === null || nueva < actual) fila[a.b] = nueva;
    }
    filas.push(fila);
  }
  return filas;
}

export interface FilaPasada {
  pasada: number;
  d: Distancias;
  cota: Distancias;
  cambiaron: readonly string[];
  comprobacion: boolean;
  cumple: boolean;
}

export type FasePasada =
  | "inicio"
  | "antes"
  | "mira"
  | "mejora"
  | "no-mejora"
  | "sin-desde"
  | "pasada"
  | "fin";

export interface PasoPasada extends PasoDeEscena {
  fase: FasePasada;
  pasada: number;
  arista?: Arista;
  antes?: Valor;
  propuesto?: number;
  d: Distancias;
  padre: Readonly<Record<string, string | null>>;
  filas: readonly FilaPasada[];
  cambiaron: readonly string[];
  miradas: number;
  conCambios: number;
  ciclo: readonly string[] | null;
  pesoCiclo: number | null;
  engano: boolean;
}

export interface OpcionesPasadas {
  origen?: string;
  parar?: boolean;
  comprobar?: boolean;
  nadaComo?: number | undefined;
  detalle?: (pasada: number, n: number) => boolean;
  preguntaArista?: (pasada: number, a: Arista) => boolean;
  preguntaPasada?: (pasada: number, n: number) => boolean;
}

function cambiaria(g: Grafo, inicio: Distancias) {
  const d: Record<string, Valor> = { ...inicio };
  let cambio = false;
  for (const a of g.aristas) {
    const du = d[a.a] ?? null;
    if (du === null) continue;
    const dv = d[a.b] ?? null;
    if (dv === null || du + pesoDe(a) < dv) {
      d[a.b] = du + pesoDe(a);
      cambio = true;
    }
  }
  return cambio;
}

function buscarCiclo(
  padre: Readonly<Record<string, string | null>>,
  x: string,
  n: number,
): string[] {
  let v = x;
  for (let k = 0; k < n; k += 1) v = padre[v]!;
  const ciclo = [v];
  for (let u = padre[v]!; u !== v; u = padre[u]!) ciclo.unshift(u);
  const menor = ciclo.reduce((m, u) => (comparar(u, m) < 0 ? u : m));
  const k = ciclo.indexOf(menor);
  return [...ciclo.slice(k), ...ciclo.slice(0, k)];
}

const pesoDelCiclo = (g: Grafo, ciclo: readonly string[]) =>
  ciclo.reduce((s, u, k) => {
    const v = ciclo[(k + 1) % ciclo.length]!;
    return s + pesoDe(g.aristas.find((a) => a.a === u && a.b === v)!);
  }, 0);

export const verCiclo = (ciclo: readonly string[]) =>
  [...ciclo, ciclo[0]!].join(" → ");

export function trazarPasadas(
  g: Grafo,
  opciones: OpcionesPasadas = {},
): PasoPasada[] {
  const {
    origen = g.vertices[0]!,
    parar = false,
    comprobar = false,
    nadaComo,
    detalle = () => true,
    preguntaArista,
    preguntaPasada,
  } = opciones;
  const n = g.vertices.length;
  const inicial = nadaComo ?? null;
  const d: Record<string, Valor> = Object.fromEntries(
    g.vertices.map((v) => [v, inicial]),
  );
  d[origen] = 0;
  const padre: Record<string, string | null> = Object.fromEntries(
    g.vertices.map((v) => [v, null]),
  );
  const techo = cotas(g, origen, n);
  const filas: FilaPasada[] = [];
  const pasos: PasoPasada[] = [];
  let cambiaron: string[] = [];
  let miradas = 0;
  let conCambios = 0;
  let pasada = 0;

  const foto = (
    fase: FasePasada,
    texto: string,
    extra: Partial<PasoPasada> = {},
  ) => {
    pasos.push({
      fase,
      texto,
      pasada,
      d: { ...d },
      padre: { ...padre },
      filas: [...filas],
      cambiaron: [...cambiaron],
      miradas,
      conCambios,
      ciclo: null,
      pesoCiclo: null,
      engano: false,
      ...extra,
    });
  };

  const preguntarArista = (a: Arista, du: number): Pregunta => {
    const antes = d[a.b] ?? null;
    const nuevo = du + pesoDe(a);
    const mejor = antes === null || nuevo < antes ? nuevo : antes;
    return {
      texto: `d[${a.a}] = ${num(du)} y la arista pesa ${num(pesoDe(a))}. ¿Cuánto vale d[${a.b}] después de relajarla?`,
      opciones: enOrden([verD(antes), num(nuevo), num(du - pesoDe(a))]),
      respuesta: num(mejor),
      pista: "Se queda el menor entre lo que ya había y d[u] + w.",
    };
  };

  foto(
    "inicio",
    nadaComo === undefined
      ? `Todo empieza en nada, salvo el origen: d[${origen}] = 0.`
      : `Aquí nada se guardó como ${nadaComo}, un número grande. d[${origen}] = 0.`,
  );

  const rondas = comprobar ? n : n - 1;
  for (pasada = 1; pasada <= rondas; pasada += 1) {
    const esComprobacion = comprobar && pasada === n;
    const nombre = esComprobacion
      ? `La pasada ${pasada}, la de comprobar,`
      : `La pasada ${pasada}`;
    cambiaron = [];
    if (preguntaPasada?.(pasada, n))
      foto("antes", `${nombre} va a empezar.`, {
        pregunta: {
          texto: `${nombre} va a empezar. ¿Cambiará alguna distancia?`,
          opciones: ["Sí", "No"],
          respuesta: cambiaria(g, d) ? "Sí" : "No",
          pista: "Busca una arista cuya suma sea menor que la d de su destino.",
        },
      });
    const enDetalle = detalle(pasada, n);
    for (const a of g.aristas) {
      const du = d[a.a] ?? null;
      const dv = d[a.b] ?? null;
      const w = pesoDe(a);
      if (enDetalle && du !== null && preguntaArista?.(pasada, a))
        foto("mira", `Toca ${tramo(a)}.`, {
          arista: a,
          pregunta: preguntarArista(a, du),
        });
      miradas += 1;
      if (du === null) {
        if (enDetalle)
          foto(
            "sin-desde",
            `${tramo(a)}: d[${a.a}] es nada. No se conoce camino hasta ${a.a}, así que no hay nada que extender.`,
            { arista: a },
          );
        continue;
      }
      const nuevo = du + w;
      if (dv === null || nuevo < dv) {
        const primera = esComprobacion && !cambiaron.length;
        d[a.b] = nuevo;
        padre[a.b] = a.a;
        cambiaron = [...cambiaron, a.b];
        if (enDetalle)
          foto(
            "mejora",
            `${tramo(a)}: ${suma(du, w)} = ${num(nuevo)}, mejor que ${verD(dv)}. d[${a.b}] pasa a ${num(nuevo)}.${
              primera
                ? " Con esta mejora ya basta: un programa podría avisar aquí."
                : ""
            }`,
            { arista: a, antes: dv, propuesto: nuevo },
          );
      } else if (enDetalle) {
        foto(
          "no-mejora",
          `${tramo(a)}: ${suma(du, w)} = ${num(nuevo)}, no mejora a ${num(dv)}.`,
          { arista: a, antes: dv, propuesto: nuevo },
        );
      }
    }
    const cota = techo[pasada]!;
    filas.push({
      pasada,
      d: { ...d },
      cota,
      cambiaron,
      comprobacion: esComprobacion,
      cumple: g.vertices.every((v) => {
        const [x, c] = [d[v] ?? null, cota[v] ?? null];
        return c === null || (x !== null && x <= c);
      }),
    });
    if (cambiaron.length) conCambios += 1;
    const distintos = [...new Set(cambiaron)].map((v) => `d[${v}]`);
    foto(
      "pasada",
      distintos.length
        ? `${nombre} cambió ${lista(distintos)}.`
        : `${nombre} no cambió nada: ninguna arista mejoró.`,
    );
    if (esComprobacion && cambiaron.length) {
      const ciclo = buscarCiclo(padre, cambiaron.at(-1)!, n);
      const pesoCiclo = pesoDelCiclo(g, ciclo);
      foto(
        "fin",
        `Hay un ciclo negativo: ${verCiclo(ciclo)} pesa ${num(pesoCiclo)}. Cada vuelta abarata el camino, y estas distancias no significan nada.`,
        { ciclo, pesoCiclo },
      );
      return pasos;
    }
    if (parar && !cambiaron.length) break;
  }
  pasada = Math.min(pasada, rondas);

  if (nadaComo !== undefined) {
    const real = resolver(g, { origen }).d;
    const inventada = g.vertices.find(
      (v) => (real[v] ?? null) === null && d[v] !== nadaComo,
    );
    foto(
      "fin",
      inventada
        ? `Devuelve d[${inventada}] = ${verD(d[inventada])}, una distancia inventada: al ${inventada} no se llega.`
        : `Devuelve ${vector(g, d)}. Cada ${nadaComo} es en realidad un nada.`,
    );
    return pasos;
  }
  const engano = !comprobar && cambiaria(g, d);
  foto(
    "fin",
    engano
      ? `Devuelve ${vector(g, d)}. Parecen distancias, y no significan nada: otra pasada las seguiría bajando.`
      : `Devuelve ${vector(g, d)}. Cambiaron algo ${conCambios} de ${filas.length} ${filas.length === 1 ? "pasada" : "pasadas"}, y se miraron ${miradas} aristas.`,
    { engano },
  );
  return pasos;
}

export function resolver(g: Grafo, opciones: OpcionesPasadas = {}) {
  const f = trazarPasadas(g, opciones).at(-1)!;
  return {
    d: f.d,
    filas: f.filas,
    conCambios: f.conCambios,
    miradas: f.miradas,
    ciclo: f.ciclo,
    pesoCiclo: f.pesoCiclo,
  };
}

export function dijkstraConFijados(g: Grafo, s: string) {
  const d: Record<string, Valor> = Object.fromEntries(
    g.vertices.map((v) => [v, null]),
  );
  d[s] = 0;
  const fijados: string[] = [];
  const tardias: Arista[] = [];
  const ady = listaDeAdyacencia(g);
  let miradas = 0;
  for (;;) {
    const u = g.vertices
      .filter((v) => !fijados.includes(v) && d[v] !== null)
      .reduce<string | undefined>(
        (m, v) => (m === undefined || d[v]! < d[m]! ? v : m),
        undefined,
      );
    if (u === undefined) break;
    fijados.push(u);
    for (const v of ady.get(u)!) {
      const a = g.aristas.find((x) => x.a === u && x.b === v)!;
      miradas += 1;
      const nuevo = d[u]! + pesoDe(a);
      const dv = d[v] ?? null;
      if (fijados.includes(v)) {
        if (nuevo < dv!) tardias.push(a);
      } else if (dv === null || nuevo < dv) {
        d[v] = nuevo;
      }
    }
  }
  return { d, fijados, tardias, miradas };
}

export interface RutaEnRecta {
  etiqueta: string;
  tramos: readonly number[];
  total: number;
  gana: boolean;
}

const acumulados = (tramos: readonly number[]) => {
  let s = 0;
  return tramos.map((w) => (s += w));
};

export const MARGEN_RECTA = 34;

export function medirRecta(rutas: readonly RutaEnRecta[], ancho: number) {
  const paradas = [0, ...rutas.flatMap((r) => acumulados(r.tramos))];
  const min = Math.min(...paradas);
  const max = Math.max(...paradas);
  const util = ancho - 2 * MARGEN_RECTA;
  return {
    min,
    max,
    margen: MARGEN_RECTA,
    x: (v: number) =>
      MARGEN_RECTA + (max === min ? 0.5 : (v - min) / (max - min)) * util,
  };
}

const marcarGanadora = (rutas: RutaEnRecta[]): RutaEnRecta[] => {
  const mejor = Math.min(...rutas.map((r) => r.total));
  const k = rutas.findIndex((r) => r.total === mejor);
  return rutas.map((r, i) => ({ ...r, gana: i === k }));
};

const pesoEntre = (g: Grafo, u: string, v: string) =>
  pesoDe(g.aristas.find((a) => a.a === u && a.b === v)!);

export type FaseTarde = "inicio" | "elige" | "fija" | "tarde" | "fin" | "resto";

export interface PasoTarde extends PasoDeEscena {
  fase: FaseTarde;
  d: Distancias;
  fijados: readonly string[];
  foco?: string;
  arista?: Arista;
  rutas: readonly RutaEnRecta[];
}

export function trazarTarde(): PasoTarde[] {
  const g = TRAMPA;
  const [s, t] = ["0", "1"];
  const verdad = resolver(g, { origen: s }).d[t]!;
  const d: Record<string, Valor> = { 0: 0, 1: null, 2: null };
  const fijados: string[] = [];
  const vistas = new Set<Arista>();
  const pasos: PasoTarde[] = [];
  const rutas = () => {
    const todas = caminosSimples(g, s, t).map((c) => {
      const tramos: number[] = [];
      for (let k = 1; k < c.length; k += 1) {
        const a = g.aristas.find((x) => x.a === c[k - 1] && x.b === c[k])!;
        if (!vistas.has(a)) break;
        tramos.push(pesoDe(a));
      }
      return {
        etiqueta: c.join(", "),
        tramos,
        total: tramos.reduce((x, w) => x + w, 0),
        gana: false,
      };
    });
    return vistas.size === g.aristas.length ? marcarGanadora(todas) : todas;
  };
  const foto = (
    fase: FaseTarde,
    texto: string,
    extra: Partial<PasoTarde> = {},
  ) =>
    pasos.push({
      fase,
      texto,
      d: { ...d },
      fijados: [...fijados],
      rutas: rutas(),
      ...extra,
    });

  foto(
    "inicio",
    "Este Dijkstra lleva marca de fijado: sale del 0, fija siempre el vértice sin fijar más cercano y no lo vuelve a tocar.",
  );
  for (;;) {
    const libres = g.vertices.filter(
      (v) => !fijados.includes(v) && d[v] !== null,
    );
    if (!libres.length) break;
    const u = libres.reduce((m, v) => (d[v]! < d[m]! ? v : m));
    if (libres.length > 1)
      foto("elige", "Quedan dos sin fijar.", {
        pregunta: {
          texto: `d[1] = ${verD(d["1"])} y d[2] = ${verD(d["2"])}. ¿Qué vértice fija Dijkstra ahora?`,
          opciones: libres,
          respuesta: u,
          pista: "Fija siempre el de menor distancia.",
        },
      });
    fijados.push(u);
    const salen = g.aristas.filter((a) => a.a === u);
    const tarde: Arista[] = [];
    for (const a of salen) {
      vistas.add(a);
      const nuevo = d[u]! + pesoDe(a);
      if (fijados.includes(a.b)) {
        if (nuevo < d[a.b]!) tarde.push(a);
      } else if (d[a.b] === null || nuevo < d[a.b]!) {
        d[a.b] = nuevo;
      }
    }
    const a = tarde[0];
    if (a) {
      foto(
        "tarde",
        `Fija el ${u} y prueba ${tramo(a)}: ${suma(d[u]!, pesoDe(a))} = ${num(d[u]! + pesoDe(a))}, menor que ${verD(d[a.b])}. Demasiado tarde: el ${a.b} ya estaba fijado.`,
        { foco: u, arista: a },
      );
    } else {
      foto(
        "fija",
        salen.length
          ? `Fija el ${u} y relaja sus aristas: ${salen.map((x) => `d[${x.b}] = ${verD(d[x.b])}`).join(", ")}.`
          : `Fija el ${u} con ${verD(d[u])}. «Ya no puede mejorar.» De él no sale ninguna arista.`,
        { foco: u },
      );
    }
  }
  foto(
    "fin",
    `Con la marca, Dijkstra responde d[${t}] = ${verD(d[t])}, y la verdad es ${num(verdad)}.`,
    { foco: t },
  );
  foto(
    "resto",
    "La demostración decía: cualquier otro camino al 1 pasa por el 2, que ya cuesta 5, y el resto pesa 0 o más. Aquí el resto pesa −4.",
    { arista: g.aristas.find((a) => a.a === "2")! },
  );
  return pasos;
}

export type FaseConstante = "base" | "predice" | "sube" | "fin";

export interface PasoConstante extends PasoDeEscena {
  fase: FaseConstante;
  c: number;
  rutas: readonly RutaEnRecta[];
  dijkstra?: number;
  real?: number;
}

export const conConstante = (g: Grafo, c: number): Grafo => ({
  ...g,
  aristas: g.aristas.map((a) => ({ ...a, peso: pesoDe(a) + c })),
});

const rutasDe = (g: Grafo, s: string, t: string) =>
  marcarGanadora(
    caminosSimples(g, s, t).map((c) => {
      const tramos = c.slice(1).map((v, k) => pesoEntre(g, c[k]!, v));
      return {
        etiqueta: c.join(", "),
        tramos,
        total: tramos.reduce((x, w) => x + w, 0),
        gana: false,
      };
    }),
  );

export function trazarConstante(c: number): PasoConstante[] {
  const [s, t] = ["0", "3"];
  const base = rutasDe(SUMA, s, t);
  const subida = rutasDe(conConstante(SUMA, c), s, t);
  const real = resolver(SUMA, { origen: s }).d[t]!;
  const ganaBase = base.find((r) => r.gana)!;
  const pasos: PasoConstante[] = [
    {
      fase: "base",
      c: 0,
      rutas: base,
      texto: `Con los pesos de verdad, gana el camino ${ganaBase.etiqueta}: pesa ${num(ganaBase.total)}.`,
    },
  ];
  if (c === 0) return pasos;
  const gana = subida.find((r) => r.gana)!;
  const [larga, corta] = subida as [RutaEnRecta, RutaEnRecta];
  pasos.push(
    {
      fase: "predice",
      c: 0,
      rutas: base,
      texto: "Viene la suma.",
      pregunta: {
        texto: `Sumas ${c} a cada arista. ¿Qué camino gana ahora?`,
        opciones: subida.map((r) => r.etiqueta),
        respuesta: gana.etiqueta,
        pista:
          "Cuenta las aristas de cada camino: cada una paga la suma una vez.",
      },
    },
    {
      fase: "sube",
      c,
      rutas: subida,
      texto: `Cada arista sube ${c}. El camino de ${larga.tramos.length} aristas paga ${larga.tramos.length * c}, y el de ${corta.tramos.length} paga ${corta.tramos.length * c}.`,
    },
  );
  const negativa = Math.min(...SUMA.aristas.map(pesoDe)) + c < 0;
  const dijkstra = dijkstraConFijados(conConstante(SUMA, c), s).d[t]!;
  pasos.push({
    fase: "fin",
    c,
    rutas: subida,
    dijkstra,
    real,
    texto: negativa
      ? `Con ${c} todavía queda una arista negativa, y ya cambió el ganador.`
      : `Ya no hay negativos, y Dijkstra responde ${num(dijkstra)} por el camino ${gana.etiqueta}. El mejor de verdad era ${ganaBase.etiqueta}: ${gana.etiqueta === ganaBase.etiqueta ? "aquí coinciden" : "la suma cambió cuál es el mejor"}.`,
  });
  return pasos;
}

export const MAX_VUELTAS = 3;

export interface PasoVueltas extends PasoDeEscena {
  fase: "base" | "predice" | "vuelta" | "fin";
  grafo: Grafo;
  vueltas: number;
  suma: number;
  rutas: readonly RutaEnRecta[];
}

export function trazarVueltas(w: number): PasoVueltas[] {
  const grafo = conVuelta(w);
  const directo = [pesoEntre(grafo, "0", "1"), pesoEntre(grafo, "1", "4")];
  const [ida, salida] = directo as [number, number];
  const vuelta = [1, 1, w];
  const suma = 2 + w;
  const rutas = (k: number) => {
    const tramos = [
      ida,
      ...Array.from({ length: k }, () => vuelta).flat(),
      salida,
    ];
    return [
      {
        etiqueta: "0, 1, 4",
        tramos: directo,
        total: ida + salida,
        gana: false,
      },
      {
        etiqueta: k === 1 ? "con 1 vuelta" : `con ${k} vueltas`,
        tramos,
        total: tramos.reduce((x, y) => x + y, 0),
        gana: false,
      },
    ];
  };
  const foto = (
    fase: PasoVueltas["fase"],
    vueltas: number,
    texto: string,
    pregunta?: Pregunta,
  ): PasoVueltas => ({
    fase,
    grafo,
    vueltas,
    suma,
    rutas: rutas(vueltas),
    texto,
    pregunta,
  });
  const direccion = suma > 0 ? "Más caro" : suma < 0 ? "Más barato" : "Igual";
  const cierre =
    suma > 0
      ? `Cada vuelta suma ${suma}. Quitarla nunca encarece, así que el mejor camino no repite vértices. Con 5 vértices tiene como mucho 4 aristas: n − 1.`
      : suma === 0
        ? "Las vueltas no cambian el peso. Quitarlas tampoco encarece, así que sigue bastando un camino sin vértices repetidos: n − 1 aristas."
        : `Cada vuelta resta ${-suma}. Dar otra siempre abarata: no existe un mínimo, y la cuenta de n − 1 deja de valer.`;
  return [
    foto(
      "base",
      0,
      "Del 0 al 4 hay un camino de 2 aristas. Por el 1 pasa también el ciclo 1, 2, 3.",
    ),
    foto("predice", 0, "Viene una vuelta al ciclo.", {
      texto: `Una vuelta al ciclo pesa 1 + 1 ${w < 0 ? `− ${-w}` : `+ ${w}`} = ${num(suma)}. ¿Cómo queda el camino si la da?`,
      opciones: ["Más caro", "Igual", "Más barato"],
      respuesta: direccion,
      pista: "Compara el peso de la vuelta con 0.",
    }),
    foto(
      "vuelta",
      1,
      `Con una vuelta repite el 1 y usa 5 aristas. Pesa ${num(3 + suma)}.`,
    ),
    foto("vuelta", 2, `Con dos vueltas, 8 aristas. Pesa ${num(3 + 2 * suma)}.`),
    foto("fin", MAX_VUELTAS, cierre),
  ];
}

export type Algoritmo = "bfs" | "topologico" | "dijkstra" | "bellman-ford";

export interface Rasgos {
  pesos: "sin" | "iguales" | "no-negativos" | "negativos";
  dag: boolean;
}

export function rasgosDe(g: Grafo): Rasgos {
  const dag = ordenPorDfs(g).ciclo === null;
  const pesos = g.aristas.map((a) => a.peso);
  if (pesos.every((p) => p === undefined)) return { pesos: "sin", dag };
  if (pesos.some((p) => p! < 0)) return { pesos: "negativos", dag };
  return {
    pesos: new Set(pesos).size === 1 ? "iguales" : "no-negativos",
    dag,
  };
}

export function recomendar(r: Rasgos): Algoritmo {
  if (r.pesos === "sin" || r.pesos === "iguales") return "bfs";
  if (r.dag) return "topologico";
  return r.pesos === "negativos" ? "bellman-ford" : "dijkstra";
}

export interface FilaAlgoritmo {
  id: Algoritmo;
  nombre: string;
  condicion: string;
  costo: string;
  puede: boolean;
  d: Distancias | null;
  acierta: boolean;
  miradas: number;
  ciclo: readonly string[] | null;
}

const iguales = (g: Grafo, x: Distancias, y: Distancias) =>
  g.vertices.every((v) => (x[v] ?? null) === (y[v] ?? null));

function correrBfs(g: Grafo, s: string) {
  const ady = listaDeAdyacencia(g);
  const d: Record<string, Valor> = Object.fromEntries(
    g.vertices.map((v) => [v, null]),
  );
  d[s] = 0;
  const cola = [s];
  let miradas = 0;
  for (const u of cola)
    for (const v of ady.get(u)!) {
      miradas += 1;
      if (d[v] !== null) continue;
      d[v] = d[u]! + pesoEntre(g, u, v);
      cola.push(v);
    }
  return { d, miradas };
}

function correrTopologico(g: Grafo, s: string) {
  const { orden } = ordenPorDfs(g);
  if (!orden) return { d: null, miradas: 0 };
  const ady = listaDeAdyacencia(g);
  const d: Record<string, Valor> = Object.fromEntries(
    g.vertices.map((v) => [v, null]),
  );
  d[s] = 0;
  let miradas = 0;
  for (const u of orden) {
    const du = d[u] ?? null;
    if (du === null) continue;
    for (const v of ady.get(u)!) {
      miradas += 1;
      const nuevo = du + pesoEntre(g, u, v);
      const dv = d[v] ?? null;
      if (dv === null || nuevo < dv) d[v] = nuevo;
    }
  }
  return { d, miradas };
}

export function correrLosCuatro(g: Grafo, s: string): FilaAlgoritmo[] {
  const r = rasgosDe(g);
  const bf = resolver(g, { origen: s, comprobar: true, parar: true });
  const verdad = bf.ciclo ? null : bf.d;
  const acierta = (d: Distancias | null) =>
    Boolean(d && verdad && iguales(g, d, verdad));
  const bfs = correrBfs(g, s);
  const topologico = correrTopologico(g, s);
  const dijkstra = dijkstraConFijados(g, s);
  return [
    {
      id: "bfs",
      nombre: "BFS",
      condicion: "Sin pesos, o todos iguales",
      costo: "O(V + E)",
      puede: r.pesos === "sin" || r.pesos === "iguales",
      d: bfs.d,
      acierta: acierta(bfs.d),
      miradas: bfs.miradas,
      ciclo: null,
    },
    {
      id: "topologico",
      nombre: "Orden topológico",
      condicion: "DAG, con cualquier signo",
      costo: "O(V + E)",
      puede: r.dag,
      d: topologico.d,
      acierta: acierta(topologico.d),
      miradas: topologico.miradas,
      ciclo: null,
    },
    {
      id: "dijkstra",
      nombre: "Dijkstra",
      condicion: "Pesos ≥ 0",
      costo: "O((V + E) log V)",
      puede: r.pesos !== "negativos",
      d: dijkstra.d,
      acierta: acierta(dijkstra.d),
      miradas: dijkstra.miradas,
      ciclo: null,
    },
    {
      id: "bellman-ford",
      nombre: "Bellman-Ford",
      condicion: "Negativos y ciclos",
      costo: "O(V · E)",
      puede: true,
      d: bf.ciclo ? null : bf.d,
      acierta: true,
      miradas: bf.miradas,
      ciclo: bf.ciclo,
    },
  ];
}

export interface PasoElegir extends PasoDeEscena {
  fase: "pesos" | "ciclos" | "predice" | "peldano" | "fin";
  rasgos: Rasgos;
  filas: readonly FilaAlgoritmo[];
  visibles: number;
  elegido: Algoritmo | null;
}

const PESOS: Record<Rasgos["pesos"], string> = {
  sin: "No tiene pesos.",
  iguales: "Todos los pesos son iguales.",
  "no-negativos": "Hay pesos distintos, y ninguno es negativo.",
  negativos: "Hay pesos negativos.",
};

function relatoDe(f: FilaAlgoritmo, g: Grafo, elegido: Algoritmo) {
  const nombre = f.nombre;
  if (f.ciclo)
    return `${nombre} corre siempre: aquí avisa del ciclo ${verCiclo(f.ciclo)}.`;
  if (!f.d)
    return `${nombre} no puede ni empezar: con un ciclo dirigido no hay orden.`;
  const dice = vector(g, f.d);
  if (f.id === elegido)
    return `${nombre} sirve y es el más barato que queda: da ${dice}.`;
  if (f.puede) return `${nombre} también acierta, ${dice}, y cuesta más.`;
  return f.acierta
    ? `${nombre} da ${dice}, y acierta por suerte: sus condiciones no se cumplen.`
    : `${nombre} da ${dice}, y se equivoca sin ningún aviso.`;
}

export function trazarElegir(g: Grafo, s: string): PasoElegir[] {
  const rasgos = rasgosDe(g);
  const filas = correrLosCuatro(g, s);
  const elegido = recomendar(rasgos);
  const base = { rasgos, filas, visibles: 0, elegido: null };
  const pasos: PasoElegir[] = [
    {
      ...base,
      fase: "pesos",
      texto: `¿Cómo son los pesos? ${PESOS[rasgos.pesos]}`,
    },
    {
      ...base,
      fase: "ciclos",
      texto: rasgos.dag
        ? "¿Tiene ciclos dirigidos? No: es un DAG."
        : "¿Tiene ciclos dirigidos? Sí.",
    },
    {
      ...base,
      fase: "predice",
      texto: "Con esas dos respuestas ya se puede elegir.",
      pregunta: {
        texto: "¿Cuál conviene en este grafo?",
        opciones: filas.map((f) => f.nombre),
        respuesta: filas.find((f) => f.id === elegido)!.nombre,
        pista: "Empieza por el más barato y mira si se cumple su condición.",
      },
    },
  ];
  filas.forEach((f, k) =>
    pasos.push({
      ...base,
      fase: "peldano",
      visibles: k + 1,
      texto: relatoDe(f, g, elegido),
    }),
  );
  const nombre = filas.find((f) => f.id === elegido)!.nombre;
  pasos.push({
    ...base,
    fase: "fin",
    visibles: filas.length,
    elegido,
    texto: `Usa ${nombre}: el más barato cuyas condiciones se cumplen.`,
  });
  return pasos;
}

export interface FilaCuenta {
  id: Algoritmo;
  nombre: string;
  situacion: string;
  formula: string;
  cuenta: number;
}

const techoLog = (V: number) => {
  let k = 0;
  for (let p = 1; p < V; p *= 2) k += 1;
  return k;
};

export function cuentas(V: number, E: number) {
  const log = techoLog(V);
  const filas: FilaCuenta[] = [
    {
      id: "bfs",
      nombre: "BFS",
      situacion: "Sin pesos",
      formula: `${miles(V)} + ${miles(E)}`,
      cuenta: V + E,
    },
    {
      id: "topologico",
      nombre: "Orden topológico",
      situacion: "Negativos, sin ciclos dirigidos",
      formula: `${miles(V)} + ${miles(E)}`,
      cuenta: V + E,
    },
    {
      id: "dijkstra",
      nombre: "Dijkstra",
      situacion: "Pesos ≥ 0",
      formula: `${miles(V + E)} · ${log}`,
      cuenta: (V + E) * log,
    },
    {
      id: "bellman-ford",
      nombre: "Bellman-Ford",
      situacion: "Negativos, con ciclos",
      formula: `${miles(V)} · ${miles(E)}`,
      cuenta: V * E,
    },
  ];
  return { log, filas };
}

export interface PasoCuentas extends PasoDeEscena {
  filas: readonly FilaCuenta[];
  visibles: number;
  log: number;
}

export function trazarCuentas(V: number, E: number): PasoCuentas[] {
  const { log, filas } = cuentas(V, E);
  const orden = (
    ["bfs", "dijkstra", "bellman-ford", "topologico"] as const
  ).map((id) => filas.find((f) => f.id === id)!);
  const [bfs, dijkstra, bf, topo] = orden as [
    FilaCuenta,
    FilaCuenta,
    FilaCuenta,
    FilaCuenta,
  ];
  const base = { filas: orden, log };
  return [
    {
      ...base,
      visibles: 1,
      texto: `Sin pesos, BFS: ${bfs.formula} = ${miles(bfs.cuenta)} pasos.`,
    },
    {
      ...base,
      visibles: 2,
      texto: `Con pesos ≥ 0, Dijkstra. Aquí ⌈log₂ ${miles(V)}⌉ = ${log}, lo que redondea el logaritmo hacia arriba: ${dijkstra.formula} = ${miles(dijkstra.cuenta)}.`,
    },
    {
      ...base,
      visibles: 3,
      texto: `Con negativos y ciclos, Bellman-Ford: ${bf.formula} = ${miles(bf.cuenta)}.`,
    },
    {
      ...base,
      visibles: 3,
      texto: "Falta un caso.",
      pregunta: {
        texto:
          "Hay negativos, pero el grafo no tiene ciclos dirigidos. ¿Cuántos pasos cuesta?",
        opciones: enOrden([
          miles(topo.cuenta),
          miles(dijkstra.cuenta),
          miles(bf.cuenta),
        ]),
        respuesta: miles(topo.cuenta),
        pista:
          "Sin ciclos dirigidos hay orden topológico: se relaja una vez cada arista.",
      },
    },
    {
      ...base,
      visibles: 4,
      texto: `Es la fila que más se olvida: ${miles(topo.cuenta)}. Tener negativos no obliga a Bellman-Ford si el grafo es un DAG.`,
    },
  ];
}

export const RESGUARDO = 14;
export const ANCHO_NOTA = 42;

export function colocarSeguro(
  g: Grafo,
  celdas: Celdas | undefined,
  caja: Caja,
): Posiciones {
  const adentro = { ...caja, ancho: caja.ancho - 2 * RESGUARDO };
  const usar = celdas && g.vertices.every((v) => celdas[v]);
  const p = usar
    ? colocarRejilla(
        Object.fromEntries(g.vertices.map((v) => [v, celdas[v]!])),
        adentro,
      )
    : colocar(g, adentro);
  return Object.fromEntries(
    Object.entries(p).map(([v, { x, y }]) => [v, { x: x + RESGUARDO, y }]),
  );
}
