import { azar } from "./sondeo-medidas";
import { hashDe } from "./tabla-hash";
import { MILLON, SILABAS, palabraDe } from "./tries-palabras";
import type { Nodo, Trie } from "./tries";

const REF = 8;
const PAR = 16;
export const BYTES_ARRAY = 26 * REF;

function comparar(a: string, b: string) {
  let k = 0;
  while (k < a.length && k < b.length && a[k] === b[k]) k++;
  const letras = Math.min(k + 1, Math.max(a.length, b.length));
  if (k === a.length && k === b.length) return { orden: 0, letras };
  if (k === a.length) return { orden: -1, letras };
  if (k === b.length) return { orden: 1, letras };
  return { orden: a[k]! < b[k]! ? -1 : 1, letras };
}

export function primeraDesde(n: number, silabas: number, clave: string) {
  let lo = 0;
  let hi = n;
  let letras = 0;
  const sondas: { pos: number; palabra: string; lo: number; hi: number }[] = [];
  while (lo < hi) {
    const mid = Math.floor((lo + hi) / 2);
    const palabra = palabraDe(mid, silabas);
    const c = comparar(palabra, clave);
    letras += c.letras;
    sondas.push({ pos: mid, palabra, lo, hi });
    if (c.orden < 0) lo = mid + 1;
    else hi = mid;
  }
  return { pos: lo, sondas, letras };
}

export function barridoLineal(n: number, silabas: number, prefijo: string) {
  let comparaciones = 0;
  let coincidencias = 0;
  for (let i = 0; i < n; i++) {
    comparaciones++;
    if (palabraDe(i, silabas).startsWith(prefijo)) coincidencias++;
  }
  return { comparaciones, coincidencias };
}

export function prefijosDistintos(n: number, silabas: number) {
  let total = 0;
  let antes = "";
  for (let i = 0; i < n; i++) {
    const p = palabraDe(i, silabas);
    let k = 0;
    while (k < p.length && p[k] === antes[k]) k++;
    total += p.length - k;
    antes = p;
  }
  return total;
}

export interface Problema {
  n: number;
  prefijo: string;
  lista: { comparaciones: number; coincidencias: number };
  hash: { palabra: string; pos: number }[];
  hashPrefijo: number;
  array: ReturnType<typeof primeraDesde>;
  fin: number;
  insertar: { palabra: string; pos: number; mueve: number }[];
  letras: number;
  distintos: number;
}

let problema: Problema | undefined;

export function medirProblema(): Problema {
  if (problema) return problema;
  const prefijo = "sal";
  const array = primeraDesde(MILLON, 3, prefijo);
  const fin = primeraDesde(MILLON, 3, "sam").pos;
  const pos = (p: string) => Math.abs(hashDe(p).hash) % MILLON;
  const paso = Math.max(1, Math.floor((fin - array.pos) / 9));
  const hash: Problema["hash"] = [];
  for (let i = array.pos; i < fin && hash.length < 9; i += paso) {
    const palabra = palabraDe(i, 3);
    hash.push({ palabra, pos: pos(palabra) });
  }
  const mueve = (palabra: string) => {
    const p = primeraDesde(MILLON, 3, palabra).pos;
    return { palabra, pos: p, mueve: MILLON - p };
  };
  problema = {
    n: MILLON,
    prefijo,
    lista: barridoLineal(MILLON, 3, prefijo),
    hash,
    hashPrefijo: pos(prefijo),
    array,
    fin,
    insertar: [mueve("salsa"), mueve("amor")],
    letras: MILLON * 6,
    distintos: prefijosDistintos(MILLON, 3),
  };
  return problema;
}

export class TriePlano {
  private hijos = new Map<number, number>();
  nodos = 0;
  insertar(p: string) {
    let n = 0;
    for (let i = 0; i < p.length; i++) {
      const k = n * 128 + p.charCodeAt(i);
      let h = this.hijos.get(k);
      if (h === undefined) {
        h = ++this.nodos;
        this.hijos.set(k, h);
      }
      n = h;
    }
  }
  pasos(p: string) {
    let n = 0;
    let visitados = 0;
    for (let i = 0; i < p.length; i++) {
      const h = this.hijos.get(n * 128 + p.charCodeAt(i));
      if (h === undefined) break;
      visitados++;
      n = h;
    }
    return visitados;
  }
}

interface NodoBst {
  p: string;
  izq?: NodoBst;
  der?: NodoBst;
}

export class ArbolPalabras {
  private raiz: NodoBst | undefined;
  insertar(p: string) {
    if (!this.raiz) return void (this.raiz = { p });
    let n = this.raiz;
    for (;;) {
      const o = comparar(p, n.p).orden;
      if (o === 0) return;
      const lado = o < 0 ? "izq" : "der";
      const h = n[lado];
      if (!h) return void (n[lado] = { p });
      n = h;
    }
  }
  buscar(p: string) {
    let n = this.raiz;
    let nodos = 0;
    let letras = 0;
    while (n) {
      nodos++;
      const c = comparar(p, n.p);
      letras += c.letras;
      if (c.orden === 0) break;
      n = c.orden < 0 ? n.izq : n.der;
    }
    return { nodos, letras };
  }
}

export function muestra(cuantas: number, silabas: number, semilla: number) {
  const r = azar(semilla);
  const vistas = new Set<string>();
  while (vistas.size < cuantas) {
    let p = "";
    for (let k = 0; k < silabas; k++)
      p += SILABAS[Math.floor(r() * SILABAS.length)]!;
    vistas.add(p);
  }
  return [...vistas];
}

export interface Carrera {
  nodosTrie: number;
  letrasTrie: number;
  nodosArbol: number;
  letrasArbol: number;
}

export function correr(palabras: readonly string[], semilla: number): Carrera {
  const t = new TriePlano();
  const b = new ArbolPalabras();
  for (const p of palabras) {
    t.insertar(p);
    b.insertar(p);
  }
  const r = azar(semilla);
  const veces = 400;
  const suma = { nt: 0, nb: 0, lb: 0 };
  for (let i = 0; i < veces; i++) {
    const p = palabras[Math.floor(r() * palabras.length)]!;
    suma.nt += t.pasos(p);
    const c = b.buscar(p);
    suma.nb += c.nodos;
    suma.lb += c.letras;
  }
  return {
    nodosTrie: suma.nt / veces,
    letrasTrie: suma.nt / veces,
    nodosArbol: suma.nb / veces,
    letrasArbol: suma.lb / veces,
  };
}

export const CANTIDADES = [1_000, 3_000, 10_000, 30_000, 100_000] as const;
export const SILABAS_POR_LARGO = [2, 4, 6, 8, 10] as const;

const una = <T>(f: () => T) => {
  let v: T | undefined;
  return () => (v ??= f());
};

export const costoPorCantidad = una(() =>
  CANTIDADES.map((n, k) => correr(muestra(n, 4, 11 + k), 3)),
);

export const costoPorLargo = una(() =>
  SILABAS_POR_LARGO.map((s, k) => correr(muestra(5_000, s, 41 + k), 5)),
);

function recorrer(t: Trie, f: (n: Nodo) => void) {
  const ir = (n: Nodo) => {
    f(n);
    for (const h of n.hijos.values()) ir(h);
  };
  ir(t.raiz);
}

export function capacidad(hijos: number) {
  if (hijos === 0) return 0;
  let c = 4;
  while (hijos / c > 0.75) c *= 2;
  return c;
}

export interface Bytes {
  nodos: number;
  texto: number;
  array: number;
  mapa: number;
  lista: number;
}

export function medirBytes(t: Trie, palabras: readonly string[]): Bytes {
  const b = { nodos: 0, array: 0, mapa: 0, lista: 0 };
  recorrer(t, (n) => {
    b.nodos++;
    b.array += BYTES_ARRAY;
    b.lista += n.hijos.size * PAR;
    b.mapa += capacidad(n.hijos.size) * PAR;
  });
  return { ...b, texto: palabras.reduce((s, p) => s + p.length, 0) };
}

function pasosEnMapa(n: Nodo, c: string) {
  const m = capacidad(n.hijos.size);
  if (m === 0) return 1;
  const cubeta = [...n.hijos.keys()]
    .filter((k) => k.charCodeAt(0) % m === c.charCodeAt(0) % m)
    .sort();
  return 1 + cubeta.indexOf(c);
}

export interface Comparaciones {
  array: number;
  mapa: number;
  lista: number;
}

export function pasosPorLetra(
  t: Trie,
  palabras: readonly string[],
): Comparaciones {
  let letras = 0;
  let mapa = 0;
  let lista = 0;
  for (const p of palabras) {
    let n = t.raiz;
    for (const c of p) {
      letras++;
      lista += n.enOrden().findIndex((h) => h.tramo === c) + 1;
      mapa += pasosEnMapa(n, c);
      n = n.hijos.get(c)!;
    }
  }
  return { array: 1, mapa: mapa / letras, lista: lista / letras };
}

export function lineasTocadas(n: number, largo: number) {
  const LINEA = 64;
  const REGISTRO = 8 + largo;
  const lineas = new Set<number>();
  let lo = 0;
  let hi = n;
  const meta = Math.floor(n * 0.6180339);
  while (lo < hi) {
    const mid = Math.floor((lo + hi) / 2);
    lineas.add(Math.floor((mid * REGISTRO) / LINEA));
    if (mid < meta) lo = mid + 1;
    else hi = mid;
  }
  return { array: lineas.size, trie: largo };
}

export function sinComienzos(palabras: readonly string[], semilla: number) {
  const r = azar(semilla);
  return palabras.map((p) =>
    Array.from({ length: p.length }, () =>
      String.fromCharCode(97 + Math.floor(r() * 26)),
    ).join(""),
  );
}
