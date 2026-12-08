import {
  IndiceRecta,
  IndiceTramos,
  binaria,
  contarArbol,
  insertar,
  medir,
  type Binaria,
  type Mirada,
  type Recta,
} from "./indices-aprendidos";
import { azar } from "./sondeo-medidas";

export type Forma = "uniforme" | "escalones" | "exponencial" | "hueco";

export const FORMAS: readonly { valor: Forma; etiqueta: string }[] = [
  { valor: "uniforme", etiqueta: "Uniforme" },
  { valor: "escalones", etiqueta: "Escalones" },
  { valor: "exponencial", etiqueta: "Exponencial" },
  { valor: "hueco", etiqueta: "Con hueco" },
];

function porSaltos(n: number, salto: (i: number) => number) {
  const claves: number[] = [];
  let k = 1;
  for (let i = 0; i < n; i++) {
    claves.push(k);
    k += Math.max(1, Math.round(salto(i)));
  }
  return claves;
}

export function generar(forma: Forma, n: number, semilla = 7, alto = 100) {
  const r = azar(semilla);
  const grupo = Math.max(2, Math.round(Math.sqrt(n) / 2));
  switch (forma) {
    case "uniforme":
      return porSaltos(n, () => 1 + r() * (alto / 50));
    case "escalones":
      return porSaltos(n, (i) =>
        (i + 1) % grupo === 0 ? (alto / 2) * grupo * (0.5 + r()) : 1 + r() * 2,
      );
    case "exponencial": {
      const crece = Math.log(2 ** 51 / n) / n;
      return porSaltos(n, (i) => Math.exp(crece * i) * (0.5 + r()));
    }
    case "hueco":
      return porSaltos(n, (i) =>
        i === Math.floor(n / 2) - 1 ? alto * n : 1 + r() * (alto / 50),
      );
  }
}

function consultas(
  claves: readonly number[],
  cuantas: number,
  semilla: number,
) {
  const r = azar(semilla);
  const n = claves.length;
  const primera = claves[0]!;
  const rango = claves[n - 1]! - primera;
  return Array.from({ length: cuantas }, (_, k) =>
    k % 2 === 0
      ? claves[Math.floor(r() * n)]!
      : primera + Math.floor(r() * rango),
  );
}

export const CLAVES_POR_LINEA = 8;

export function lineasTocadas(miradas: readonly Mirada[]) {
  return new Set(miradas.map((m) => Math.floor(m.pos / CLAVES_POR_LINEA))).size;
}

export interface Acumulado {
  media: number;
  peor: number;
  lineas: number;
}

function acumular(
  lista: readonly number[],
  corrida: (x: number) => { pasos: number; lineas: number },
): Acumulado {
  let total = 0;
  let peor = 0;
  let lineas = 0;
  for (const x of lista) {
    const c = corrida(x);
    total += c.pasos;
    lineas += c.lineas;
    if (c.pasos > peor) peor = c.pasos;
  }
  return { media: total / lista.length, peor, lineas: lineas / lista.length };
}

const deBinaria = (b: Binaria) => ({
  pasos: b.miradas.length,
  lineas: lineasTocadas(b.miradas),
});

export interface Corrida {
  forma: Forma;
  n: number;
  e: number;
  eps: number;
  tramos: number;
  binaria: Acumulado;
  recta: Acumulado;
  porTramos: Acumulado;
  bytes: { binaria: number; recta: number; porTramos: number; arbol: number };
}

export const EPS_MEDIDA = 32;
const CONSULTAS = 2000;

export function correr(forma: Forma, n: number, eps = EPS_MEDIDA): Corrida {
  const claves = generar(forma, n);
  const recta = new IndiceRecta(claves);
  const porTramos = new IndiceTramos(claves, eps);
  const lista = consultas(claves, CONSULTAS, 11);
  return {
    forma,
    n,
    e: recta.e,
    eps,
    tramos: porTramos.tramos.length,
    binaria: acumular(lista, (x) => deBinaria(binaria(claves, x))),
    recta: acumular(lista, (x) => {
      const c = recta.buscar(x);
      return { pasos: c.miradas.length, lineas: lineasTocadas(c.miradas) };
    }),
    porTramos: acumular(lista, (x) => {
      const c = porTramos.buscar(x);
      return {
        pasos: c.pasosTramo + c.miradas.length,
        lineas: lineasTocadas(c.miradas) + (c.pasosTramo > 0 ? 1 : 0),
      };
    }),
    bytes: {
      binaria: 0,
      recta: recta.bytes,
      porTramos: porTramos.bytes,
      arbol: contarArbol(n).bytes,
    },
  };
}

export const TAMANOS = [1_000, 10_000, 100_000, 1_000_000] as const;

export type Barrido = Record<Forma, readonly Corrida[]>;

let barrido: Barrido | undefined;
export function barrer(tamanos: readonly number[] = TAMANOS): Barrido {
  if (barrido && tamanos === TAMANOS) return barrido;
  const hecho = Object.fromEntries(
    FORMAS.map(({ valor }) => [valor, tamanos.map((n) => correr(valor, n))]),
  ) as unknown as Barrido;
  if (tamanos === TAMANOS) barrido = hecho;
  return hecho;
}

export interface PuntoEnvejecer {
  insertadas: number;
  e: number;
  guardado: number;
}

export function envejecer(
  n: number,
  insertadas: readonly number[],
  semilla = 5,
): PuntoEnvejecer[] {
  const r = azar(semilla);
  let claves: readonly number[] = generar("uniforme", n, 3);
  const inicial = new IndiceRecta(claves);
  const tope = claves[n - 1]!;
  const fin = insertadas[insertadas.length - 1] ?? 0;
  const puntos: PuntoEnvejecer[] = [];
  const pedidos = new Set(insertadas);
  for (let k = 0; k <= fin; k++) {
    if (pedidos.has(k))
      puntos.push({
        insertadas: k,
        e: medir(claves, inicial.recta).e,
        guardado: inicial.e,
      });
    claves = insertar(claves, 1 + r() * (tope / 10)).claves;
  }
  return puntos;
}

export interface Estimacion {
  n: number;
  saltosBinaria: number;
  nivelesArbol: number;
  copiasArbol: number;
}

export function estimar(n: number, hijos = 100): Estimacion {
  const a = contarArbol(n, hijos);
  return {
    n,
    saltosBinaria: Math.ceil(Math.log2(n / CLAVES_POR_LINEA)),
    nivelesArbol: a.niveles + 1,
    copiasArbol: a.copias,
  };
}

export function deriva(
  viejas: readonly number[],
  nuevas: readonly number[],
  r: Recta,
) {
  const todas = [...viejas, ...nuevas].toSorted((x, y) => x - y);
  return { todas, e: medir(todas, r).e };
}
