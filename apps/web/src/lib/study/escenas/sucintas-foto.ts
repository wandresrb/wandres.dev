import type { FilaBarra } from "./crecimiento-guiones";
import type { Dato, Linea, Medida, Pregunta } from "./crecimiento-tipos";
import type { Tabla, Tarjeta } from "./segment-trees-foto";
import { ArbolParentesis, Rank, type Forma, type NodoArbol } from "./sucintas";

export type Tono = "normal" | "foco" | "tenue" | "mal";

export interface BitF {
  valor: number;
  tono: Tono;
  nota?: string | undefined;
}

export interface DirectorioF {
  bloque: number;
  superbloque: number;
  absolutos: readonly number[];
  relativos: readonly number[];
  focoSuper?: number | undefined;
  focoBloque?: number | undefined;
  malSupers?: readonly number[] | undefined;
  malBloques?: readonly number[] | undefined;
}

export interface VectorF {
  rotulo: string;
  valores: readonly (number | string)[];
  foco?: number | undefined;
  desde?: number | undefined;
}

export interface FotoTira {
  bits: readonly BitF[];
  cursor?: number | undefined;
  cursor2?: number | undefined;
  directorio?: DirectorioF | undefined;
  vector?: VectorF | undefined;
}

export interface FotoZoom {
  n: number;
  densidad: readonly number[];
  marca?: number | undefined;
  recorrido?: number | undefined;
  absolutos: readonly number[];
  focoSuper?: number | undefined;
  rangoSuper?: readonly [number, number] | undefined;
  relativos?: readonly number[] | undefined;
  primerBloque?: number | undefined;
  focoBloque?: number | undefined;
  rangoBloque?: readonly [number, number] | undefined;
  palabra?: readonly number[] | undefined;
  resto?: number | undefined;
  foco?: number | undefined;
}

export interface NodoF {
  nombre: string;
  x: number;
  nivel: number;
  tono: Tono;
  posicion: number;
}

export interface ParenF {
  valor: number;
  tono: Tono;
  escrito: boolean;
  par: number;
}

export interface FotoArbol {
  nodos: readonly NodoF[];
  aristas: readonly (readonly [string, string])[];
  tira: readonly ParenF[];
  niveles: number;
  punteros?: boolean | undefined;
  sinTira?: boolean | undefined;
  conArcos?: boolean | undefined;
  arcosFoco?: readonly number[] | undefined;
  ficha?: string | undefined;
}

export interface FormaF {
  puntos: readonly { x: number; y: number }[];
  aristas: readonly (readonly [number, number])[];
  codigo: string;
  tono: Tono;
}

export interface CasillaF {
  rotulo: string;
  detalle?: string | undefined;
  tono: Tono;
}

export interface RachaF {
  valor: number;
  largo: number;
  tono: Tono;
}

export interface FilaReparto {
  nombre: string;
  datos: number;
  extra: number;
  rotulo: string;
  foco?: boolean | undefined;
  mal?: boolean | undefined;
}

export interface Mando {
  nombre: string;
  min: number;
  max: number;
  salto: number;
  inicial: number;
  rotulo: (v: number) => string;
  aplicar: (v: number) => Partial<PasoS>;
}

export interface Toque {
  inicial: number;
  aplicar: (i: number) => Partial<PasoS>;
}

export interface PalabraF {
  bits: readonly number[];
  resto?: number | undefined;
  foco?: number | undefined;
}

export interface PasoS {
  texto: string;
  predice?: Pregunta | undefined;
  tira?: FotoTira | undefined;
  zoom?: FotoZoom | undefined;
  palabra?: PalabraF | undefined;
  arbol?: FotoArbol | undefined;
  formas?: readonly FormaF[] | undefined;
  casillas?: readonly CasillaF[] | undefined;
  rachas?: readonly RachaF[] | undefined;
  reparto?: readonly FilaReparto[] | undefined;
  filas?: readonly FilaBarra[] | undefined;
  tarjetas?: readonly Tarjeta[] | undefined;
  tabla?: Tabla | undefined;
  medida?: Medida | undefined;
  titulo?: string | undefined;
  datos?: readonly Dato[] | undefined;
  codigo?: readonly Linea[] | undefined;
  etiqueta?: string | undefined;
  pie?: string | undefined;
  mando?: Mando | undefined;
  toque?: Toque | undefined;
}

export const num = (v: number) =>
  v.toLocaleString("es", { maximumFractionDigits: 1, useGrouping: "always" });

export const pct = (v: number) =>
  `${(v * 100).toLocaleString("es", { maximumFractionDigits: 2 })} %`;

export function lineas(
  codigo: readonly string[],
  activa?: number | readonly number[],
): Linea[] {
  const marcadas = new Set(
    activa === undefined ? [] : typeof activa === "number" ? [activa] : activa,
  );
  return codigo.map((texto, i) => ({ texto, activa: marcadas.has(i) }));
}

export const textoBits = (s: string) =>
  [...s.replaceAll(" ", "")].map((c) => Number(c));

export const dato = (
  nombre: string,
  valor: string | number,
  activa = false,
) => ({
  nombre,
  valor: typeof valor === "number" ? num(valor) : valor,
  ...(activa ? { activa } : {}),
});

export interface OpcionesTira {
  cursor?: number | undefined;
  cursor2?: number | undefined;
  tono?: ((i: number, valor: number) => Tono) | undefined;
  ordinales?: boolean | undefined;
  directorio?: DirectorioF | undefined;
  vector?: VectorF | undefined;
}

export function tira(bits: readonly number[], o: OpcionesTira = {}): FotoTira {
  let orden = 0;
  return {
    bits: bits.map((valor, i) => ({
      valor,
      tono: o.tono?.(i, valor) ?? "normal",
      nota: o.ordinales && valor ? `n.º ${orden++}` : undefined,
    })),
    cursor: o.cursor,
    cursor2: o.cursor2,
    directorio: o.directorio,
    vector: o.vector,
  };
}

export const tonoRank =
  (i: number) =>
  (k: number, valor: number): Tono =>
    k >= i ? "tenue" : valor ? "foco" : "normal";

export function directorioDe(
  r: Rank,
  o: Partial<DirectorioF> = {},
): DirectorioF {
  return {
    ...r.config,
    absolutos: [...r.absolutos],
    relativos: [...r.relativos],
    ...o,
  };
}

export const bitsDe = (r: Rank) =>
  Array.from({ length: r.n }, (_, i) => r.leer(i));

export function zoomDe(r: Rank, o: Partial<FotoZoom> = {}): FotoZoom {
  const d = r.densidades();
  return {
    n: r.n,
    densidad: d.map((c) => c / r.config.bloque),
    absolutos: [...r.absolutos],
    ...o,
  };
}

export function filaDe(r: Rank, s: number): Partial<FotoZoom> {
  const primer = s * r.porSuper;
  return {
    focoSuper: s,
    primerBloque: primer,
    relativos: [...r.relativos.subarray(primer, primer + r.porSuper)],
  };
}

function medidas(raiz: NodoArbol) {
  const x = new Map<string, number>();
  const nivel = new Map<string, number>();
  const aristas: [string, string][] = [];
  let hojas = 0;
  const visitar = (n: NodoArbol, d: number): number => {
    nivel.set(n.nombre, d);
    const xs = n.hijos.map((h) => {
      aristas.push([n.nombre, h.nombre]);
      return visitar(h, d + 1);
    });
    const v = xs.length ? (xs[0]! + xs.at(-1)!) / 2 : hojas++;
    x.set(n.nombre, v);
    return v;
  };
  visitar(raiz, 0);
  return { x, nivel, aristas, hojas };
}

export interface OpcionesArbol {
  escritos?: number | undefined;
  tonoNodo?: ((nombre: string) => Tono) | undefined;
  tonoBit?: ((p: number) => Tono) | undefined;
  punteros?: boolean | undefined;
  sinTira?: boolean | undefined;
  conArcos?: boolean | undefined;
  arcosFoco?: readonly number[] | undefined;
  ficha?: string | undefined;
}

export function arbolDe(
  raiz: NodoArbol,
  t: ArbolParentesis,
  o: OpcionesArbol = {},
): FotoArbol {
  const m = medidas(raiz);
  const escritos = o.escritos ?? t.bits.length;
  const ancho = Math.max(1, m.hojas - 1);
  return {
    nodos: t.nombres.map((nombre, k) => ({
      nombre,
      x: m.hojas === 1 ? 0.5 : m.x.get(nombre)! / ancho,
      nivel: m.nivel.get(nombre)!,
      tono: o.tonoNodo?.(nombre) ?? "normal",
      posicion: t.posicion(k),
    })),
    aristas: m.aristas,
    tira: t.bits.map((valor, p) => ({
      valor,
      tono: o.tonoBit?.(p) ?? "normal",
      escrito: p < escritos,
      par: valor
        ? t.cierre(p).posicion
        : t.bits.findIndex((b, q) => b === 1 && t.cierre(q).posicion === p),
    })),
    niveles: Math.max(...m.nivel.values()) + 1,
    punteros: o.punteros,
    sinTira: o.sinTira,
    conArcos: o.conArcos,
    arcosFoco: o.arcosFoco,
    ficha: o.ficha,
  };
}

export function formaF(
  f: Forma,
  codigo: string,
  tono: Tono = "normal",
): FormaF {
  const puntos: { x: number; y: number }[] = [];
  const aristas: [number, number][] = [];
  let columna = 0;
  let hondo = 0;
  const visitar = (n: Forma, d: number, padre?: number) => {
    const yo = puntos.length;
    puntos.push({ x: 0, y: d });
    hondo = Math.max(hondo, d);
    if (padre !== undefined) aristas.push([padre, yo]);
    if (n.i) visitar(n.i, d + 1, yo);
    puntos[yo]!.x = columna++;
    if (n.d) visitar(n.d, d + 1, yo);
  };
  visitar(f, 0);
  const ancho = Math.max(1, columna - 1);
  return {
    puntos: puntos.map((p) => ({
      x: columna === 1 ? 0.5 : p.x / ancho,
      y: hondo ? p.y / hondo : 0,
    })),
    aristas,
    codigo,
    tono,
  };
}

export const codigoBinario = (i: number, largo: number) =>
  i.toString(2).padStart(largo, "0");
