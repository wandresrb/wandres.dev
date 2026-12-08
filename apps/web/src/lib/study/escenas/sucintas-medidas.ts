import { azar } from "./sondeo-medidas";
import {
  ArbolParentesis,
  REAL,
  Rank,
  RankEmpaquetado,
  bitsComprimido,
  comprimir,
  contarFormas,
  insertarBit,
  rankComprimido,
  rankUnoAUno,
  selectBinario,
  type NodoArbol,
} from "./sucintas";

export const LARGO_REAL = 4096;

export function tiraAzar(n = LARGO_REAL, semilla = 17) {
  const r = azar(semilla);
  const bits: number[] = [];
  for (let b = 0; b < Math.ceil(n / 64); b++) {
    const p = 0.15 + r() * 0.7;
    for (let k = 0; k < 64 && bits.length < n; k++) bits.push(r() < p ? 1 : 0);
  }
  return bits;
}

let real: Rank | undefined;

export const tiraReal = () => (real ??= new Rank(tiraAzar(), REAL));

export function tiraConRachas(n = LARGO_REAL, semilla = 23) {
  const r = azar(semilla);
  const bits: number[] = [];
  let v = 1;
  while (bits.length < n) {
    const largo = 1 + Math.floor(r() * 80);
    for (let k = 0; k < largo && bits.length < n; k++) bits.push(v);
    v = 1 - v;
  }
  return bits;
}

export function medirTres() {
  const bits = tiraConRachas();
  const c = comprimir(bits);
  const r = new Rank(bits, REAL);
  const i = 3000;
  return {
    n: bits.length,
    comprimido: {
      bits: bitsComprimido(c),
      leidas: rankComprimido(c, i).rachas,
      rachas: c.rachas.length,
    },
    indice: { bits: bits.length * 32 + bits.length, leidas: 1 },
    sucinta: {
      bits: bits.length + r.bitsDirectorio,
      leidas: r.traza(i).lecturas,
    },
    i,
    rank: r.rank(i),
    unoAUno: rankUnoAUno(bits, i).pasos,
  };
}

export function medirFormas(hasta = 30) {
  const n = Array.from({ length: hasta }, (_, k) => k + 1);
  return n.map((v) => ({ n: v, bits: Math.log2(Number(contarFormas(v))) }));
}

export interface FilaMemoria {
  n: number;
  dosNiveles: number;
  empaquetado: number;
}

export function medirMemoria(): FilaMemoria[] {
  return [6400, 64_000, 1_048_576].map((n) => {
    const bits = tiraAzar(n, n);
    const plano = new Rank(bits, REAL);
    const junto = new RankEmpaquetado(bits);
    return {
      n,
      dosNiveles: plano.bitsDirectorio,
      empaquetado: junto.bitsDirectorio,
    };
  });
}

export function arbolAzar(n: number, semilla: number): NodoArbol {
  const r = azar(semilla);
  const raiz = { nombre: "0", hijos: [] as NodoArbol[] };
  const todos = [raiz];
  for (let k = 1; k < n; k++) {
    const h = { nombre: String(k), hijos: [] as NodoArbol[] };
    todos[Math.floor(r() * todos.length)]!.hijos.push(h);
    todos.push(h);
  }
  return raiz;
}

const CONSULTAS = 2000;
const NODOS = 1024;

export interface Lecturas {
  puntero: number;
  rank: number;
  select: number;
  selectBinario: number;
  padre: number;
}

let lecturas: Lecturas | undefined;

export function medirLecturas(): Lecturas {
  if (lecturas) return lecturas;
  const r = tiraReal();
  const azarJ = azar(31);
  let rank = 0;
  let select = 0;
  let binario = 0;
  for (let q = 0; q < CONSULTAS; q++) {
    const i = Math.floor(azarJ() * r.n);
    const j = Math.floor(azarJ() * r.unos);
    rank += r.traza(i).lecturas;
    select += r.select(j)!.lecturas;
    binario += selectBinario(r, j).sondeos.length * 3;
  }
  const t = new ArbolParentesis(arbolAzar(NODOS, 37));
  let padre = 0;
  for (let k = 1; k < NODOS; k++) padre += t.padre(t.posicion(k)).mirados;
  lecturas = {
    puntero: 1,
    rank: rank / CONSULTAS,
    select: select / CONSULTAS,
    selectBinario: binario / CONSULTAS,
    padre: padre / (NODOS - 1),
  };
  return lecturas;
}

export interface PuntoCambio {
  posicion: number;
  directorio: number;
  palabras: number;
}

export function medirInsercion(paso = 512): PuntoCambio[] {
  const r = tiraReal();
  const puntos: PuntoCambio[] = [];
  for (let posicion = 0; posicion < r.n; posicion += paso) {
    const c = insertarBit(r, posicion, 1);
    puntos.push({
      posicion,
      directorio: c.absolutos + c.relativos,
      palabras: c.palabras,
    });
  }
  return puntos;
}

export const RAM_GB = 16;
export const RAM_NS = 100;
export const DISCO_NS = 100_000;

export interface PuntoDisco {
  nodos: number;
  punteroNs: number;
  sucintaNs: number;
}

export function medirDisco(): PuntoDisco[] {
  const l = medirLecturas();
  const reads = l.rank + l.select;
  const gigabytes = (bytes: number) => bytes / 1e9;
  const costo = (gb: number, lecturasPorPaso: number) => {
    const fuera = gb <= RAM_GB ? 0 : 1 - RAM_GB / gb;
    return lecturasPorPaso * (RAM_NS * (1 - fuera) + DISCO_NS * fuera);
  };
  return [1e8, 5e8, 1e9, 2e9, 5e9, 1e10].map((nodos) => ({
    nodos,
    punteroNs: costo(gigabytes(nodos * 16), 1),
    sucintaNs: costo(gigabytes((nodos * 2.1) / 8), reads),
  }));
}
