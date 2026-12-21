import type { FilaBarra } from "./crecimiento-guiones";
import type { Dato, Linea, Medida, Pregunta } from "./crecimiento-tipos";
import { intervalo, nivelDe, type ArbolSegmentos } from "./segment-trees";

export type Tono = "normal" | "foco" | "cruza" | "fuera" | "tenue" | "mal";

export interface Barra {
  id: string;
  l: number;
  r: number;
  fila: number;
  valor: string;
  tono?: Tono | undefined;
  actual?: boolean | undefined;
  nota?: string | undefined;
  marca?: string | undefined;
}

export interface Vuelo {
  de: string;
  a: string;
  texto: string;
}

export interface Celda {
  i: number;
  valor: string;
  tono?: Tono | undefined;
  marca?: string | undefined;
}

export interface Foto {
  n: number;
  filas: number;
  barras: readonly Barra[];
  rango?: readonly [number, number] | undefined;
  acumuladas?: readonly Celda[] | undefined;
  plano?: readonly Celda[] | undefined;
  cuentas?: readonly (string | undefined)[] | undefined;
  pie?: string | undefined;
  rotulos?: readonly string[] | undefined;
  vuelos?: readonly Vuelo[] | undefined;
}

export interface Tarjeta {
  titulo: string;
  filas: readonly (readonly [string, string])[];
  activa?: boolean | undefined;
  mal?: boolean | undefined;
}

export interface Tabla {
  columnas: readonly string[];
  filas: readonly (readonly string[])[];
}

export interface PasoSegmento {
  texto: string;
  predice?: Pregunta | undefined;
  foto?: Foto | undefined;
  datos?: readonly Dato[] | undefined;
  codigo?: readonly Linea[] | undefined;
  medida?: Medida | undefined;
  titulo?: string | undefined;
  filas?: readonly FilaBarra[] | undefined;
  tabla?: Tabla | undefined;
  tarjetas?: readonly Tarjeta[] | undefined;
}

export const num = (v: number) =>
  v === Infinity
    ? "∞"
    : v === -Infinity
      ? "−∞"
      : v.toLocaleString("es", { maximumFractionDigits: 2 }).replace("-", "−");

export const tramo = (l: number, r: number) => `[${l}, ${r})`;

export const idNodo = (nodo: number) => `n${nodo}`;

export function lineas(
  bloque: readonly string[],
  activa?: number | readonly number[],
): Linea[] {
  const activas = typeof activa === "number" ? [activa] : (activa ?? []);
  return bloque.map((texto, k) => ({ texto, activa: activas.includes(k) }));
}

export interface OpcionesFoto {
  ver?: (nodo: number) => boolean;
  tonos?: ReadonlyMap<number, Tono>;
  resto?: Tono;
  actual?: number | undefined;
  marcas?: ReadonlyMap<number, string>;
  rango?: readonly [number, number] | undefined;
  notas?: boolean;
  plano?: boolean;
  valor?: (nodo: number) => string;
  cuentas?: readonly (string | undefined)[] | undefined;
  pie?: string | undefined;
  rotulos?: readonly string[] | undefined;
  vuelos?: readonly Vuelo[] | undefined;
}

export function fotoArbol(a: ArbolSegmentos, o: OpcionesFoto = {}): Foto {
  const barras: Barra[] = [];
  const valor = o.valor ?? ((i: number) => num(a.t[i]!));
  const tono = (i: number) => o.tonos?.get(i) ?? o.resto ?? "normal";
  for (let i = 1; i < 2 * a.n; i++) {
    if (o.ver && !o.ver(i)) continue;
    const [l, r] = intervalo(i, a.n);
    barras.push({
      id: idNodo(i),
      l,
      r,
      fila: nivelDe(i),
      valor: valor(i),
      tono: tono(i),
      actual: o.actual === i,
      nota: o.notas ? `t[${i}]` : undefined,
      marca: o.marcas?.get(i),
    });
  }
  return {
    n: a.n,
    filas: nivelDe(a.n) + 1,
    barras,
    rango: o.rango,
    plano: o.plano
      ? a.t.slice(1).map((v, k) => ({
          i: k + 1,
          valor: num(v),
          tono: tono(k + 1),
          marca: o.marcas?.get(k + 1),
        }))
      : undefined,
    cuentas: o.cuentas,
    pie: o.pie,
    rotulos: o.rotulos,
    vuelos: o.vuelos,
  };
}

export function fotoTira(
  valores: readonly number[],
  o: {
    tonos?: ReadonlyMap<number, Tono>;
    resto?: Tono;
    actual?: number | undefined;
    fila?: number;
    filas?: number;
    extra?: readonly Barra[];
    rango?: readonly [number, number] | undefined;
    pie?: string | undefined;
    acumuladas?: readonly Celda[] | undefined;
    vuelos?: readonly Vuelo[] | undefined;
    rotulos?: readonly string[] | undefined;
  } = {},
): Foto {
  const n = valores.length;
  const fila = o.fila ?? 0;
  return {
    n,
    filas: o.filas ?? fila + 1,
    barras: [
      ...(o.extra ?? []),
      ...valores.map((v, i) => ({
        id: idNodo(n + i),
        l: i,
        r: i + 1,
        fila,
        valor: num(v),
        tono: o.tonos?.get(i) ?? o.resto ?? "normal",
        actual: o.actual === i,
      })),
    ],
    rango: o.rango,
    pie: o.pie,
    acumuladas: o.acumuladas,
    vuelos: o.vuelos,
    rotulos: o.rotulos,
  };
}

export const tonosDe = (entradas: readonly (readonly [number, Tono])[]) =>
  new Map<number, Tono>(entradas);
