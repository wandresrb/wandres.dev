import type { FilaBarra } from "./crecimiento-guiones";
import type { Dato, Linea, Medida, Pregunta } from "./crecimiento-tipos";
import type { Tabla, Tarjeta } from "./segment-trees-foto";
import { Skiplist, type Busqueda, type Decision, type Lugar } from "./skiplist";

export type Tono = "normal" | "foco" | "tenue" | "mal";
export type TonoEnlace = "normal" | "foco" | "tenue" | "mal";

export interface TorreFoto {
  clave: number;
  altura: number;
  nueva?: boolean | undefined;
}

export interface EnlaceFoto {
  nivel: number;
  de: Lugar;
  a: Lugar;
  tono?: TonoEnlace | undefined;
  ancho?: number | undefined;
}

export interface Tren {
  en: Lugar;
  nivel: number;
}

export interface Tramo {
  nivel: number;
  de: Lugar;
  a: Lugar;
}

export interface Mira {
  nivel: number;
  de: Lugar;
  a: Lugar;
  veredicto: "sigue" | "pasa" | "fin";
}

export interface Arreglo {
  lo: number;
  hi: number;
  mid?: number | undefined;
}

export interface Foto {
  torres: readonly TorreFoto[];
  niveles: number;
  enlaces: readonly EnlaceFoto[];
  tren?: Tren | undefined;
  otro?: Tren | undefined;
  ruta?: readonly Tramo[] | undefined;
  mira?: Mira | undefined;
  paradas?: Readonly<Record<string, Tono>> | undefined;
  arreglo?: Arreglo | undefined;
  denso?: boolean | undefined;
  pie?: string | undefined;
}

export interface Toque {
  base: readonly (readonly [number, number])[];
  objetivo: readonly (readonly [number, number])[];
}

export interface Comparativa {
  columnas: readonly string[];
  filas: readonly (readonly string[])[];
  fila?: number | undefined;
  columna?: number | undefined;
}

export interface PasoSkip {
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
  comparativa?: Comparativa | undefined;
  tiros?: readonly boolean[] | undefined;
  etiqueta?: string | undefined;
  toque?: Toque | undefined;
}

export const num = (v: number) =>
  v.toLocaleString("es", { maximumFractionDigits: 2, useGrouping: "always" });

export const saltos = (n: number) => `${n} ${n === 1 ? "salto" : "saltos"}`;
export const lugar = (l: Lugar) => (l === null ? "ini" : String(l));
export const destino = (l: Lugar) => (l === null ? "nada" : String(l));
export const parada = (l: Lugar, nivel: number) => `${lugar(l)}:${nivel}`;
export const idEnlace = (e: { nivel: number; de: Lugar }) =>
  `${e.nivel}:${lugar(e.de)}`;

export function lineas(
  bloque: readonly string[],
  activa?: number | readonly number[],
): Linea[] {
  const activas = typeof activa === "number" ? [activa] : (activa ?? []);
  return bloque.map((texto, k) => ({ texto, activa: activas.includes(k) }));
}

export type Extra = Partial<Omit<Foto, "torres" | "enlaces" | "niveles">> & {
  niveles?: number;
  nueva?: TorreFoto | undefined;
  sueltos?: readonly EnlaceFoto[] | undefined;
  tonos?: Readonly<Record<string, TonoEnlace>> | undefined;
  conAnchos?: boolean | undefined;
};

export function fotoDe(s: Skiplist, extra: Extra = {}): Foto {
  const { nueva, sueltos, tonos, conAnchos, niveles, ...resto } = extra;
  const torres: TorreFoto[] = s.torres();
  if (nueva && !torres.some((t) => t.clave === nueva.clave)) {
    torres.push({ ...nueva, nueva: true });
    torres.sort((a, b) => a.clave - b.clave);
  } else if (nueva)
    torres[torres.findIndex((t) => t.clave === nueva.clave)] = {
      clave: nueva.clave,
      altura: nueva.altura,
    };
  const enlaces: EnlaceFoto[] = [];
  for (let nivel = 0; nivel <= s.nivel; nivel++)
    for (const e of s.enlaces(nivel))
      enlaces.push({
        nivel,
        de: e.de,
        a: e.a,
        tono: tonos?.[idEnlace(e)],
        ancho: conAnchos ? e.ancho : undefined,
      });
  for (const e of sueltos ?? [])
    if (!enlaces.some((o) => idEnlace(o) === idEnlace(e))) enlaces.push(e);
  const alto = Math.max(...torres.map((t) => t.altura), s.nivel);
  return {
    torres,
    niveles: Math.max(alto + 1, niveles ?? 1),
    enlaces,
    ...resto,
  };
}

export function rutaHasta(
  decisiones: readonly Decision[],
  k: number,
): readonly Tramo[] {
  const ruta: Tramo[] = [];
  for (let i = 0; i < k; i++) {
    const d = decisiones[i]!;
    if (d.accion === "avanza")
      ruta.push({ nivel: d.nivel, de: d.en, a: d.siguiente });
    else if (d.nivel > 0) ruta.push({ nivel: d.nivel, de: d.en, a: d.en });
  }
  return ruta;
}

export function trenDe(d: Decision): Tren {
  return { en: d.en, nivel: d.nivel };
}

export function miraDe(d: Decision): Mira {
  return {
    nivel: d.nivel,
    de: d.en,
    a: d.siguiente,
    veredicto:
      d.accion === "avanza" ? "sigue" : d.siguiente === null ? "fin" : "pasa",
  };
}

export function rutaEntera(b: Busqueda) {
  return rutaHasta(b.decisiones, b.decisiones.length);
}

export function trenFinal(b: Busqueda): Tren {
  const d = b.decisiones.at(-1)!;
  return { en: b.final, nivel: d.nivel };
}
