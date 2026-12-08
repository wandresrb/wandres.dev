import type { Fallo, PasoTraza } from "./cpp-traza";
import type { Rect } from "./cpp-mapa";

export type EstadoFicha = "base" | "nueva" | "gana" | "apagada" | "error";

export interface Ficha {
  id: string;
  titulo: string;
  lineas?: readonly string[];
  estado?: EstadoFicha;
  etiqueta?: string;
}

export interface Zona {
  id: string;
  titulo: string;
  fichas: readonly Ficha[];
}

export interface Enlace {
  desde: string;
  hacia: string;
  roto?: boolean;
}

export interface FotoFichas {
  zonas: readonly Zona[];
  enlaces?: readonly Enlace[];
  salida?: readonly string[];
  fallo?: Fallo;
}

export type PasoFichas<F extends FotoFichas = FotoFichas> = PasoTraza<F>;

export const ANCHO = 760;
export const ANGOSTO = 340;
export const CARACTER = 7.2;

const PAD = 10;
const CABEZA = 26;
const HUECO = 8;
const TITULO = 24;
const LINEA = 17;

const altoFicha = (f: Ficha) =>
  TITULO + (f.lineas?.length ?? 0) * LINEA + (f.etiqueta ? LINEA : 0) + PAD;

export interface MapaFichas {
  ancho: number;
  alto: number;
  zonas: { id: string; titulo: string; rect: Rect }[];
  fichas: Map<string, Rect>;
}

export function distribuirFichas(
  foto: FotoFichas,
  angosto: boolean,
): MapaFichas {
  const ancho = angosto ? ANGOSTO : ANCHO;
  const n = foto.zonas.length;
  const w = angosto ? ancho : (ancho - (n - 1) * HUECO) / n;
  const mapa: MapaFichas = { ancho, alto: 0, zonas: [], fichas: new Map() };
  let yPila = 0;
  foto.zonas.forEach((z, k) => {
    const x = angosto ? 0 : k * (w + HUECO);
    const y0 = angosto ? yPila : 0;
    let y = y0 + CABEZA;
    for (const f of z.fichas) {
      const h = altoFicha(f);
      mapa.fichas.set(f.id, { x: x + PAD, y, w: w - 2 * PAD, h });
      y += h + HUECO;
    }
    const h = Math.max(y - y0 + PAD - HUECO, CABEZA + 2 * PAD);
    mapa.zonas.push({ id: z.id, titulo: z.titulo, rect: { x, y: y0, w, h } });
    yPila = y0 + h + HUECO;
  });
  mapa.alto = Math.max(...mapa.zonas.map((z) => z.rect.y + z.rect.h));
  if (!angosto) for (const z of mapa.zonas) z.rect.h = mapa.alto;
  return mapa;
}

export const altoFichas = (fotos: readonly FotoFichas[], angosto: boolean) =>
  Math.max(...fotos.map((f) => distribuirFichas(f, angosto).alto));

export function describirFichas(foto: FotoFichas) {
  const ficha = (f: Ficha) =>
    [f.titulo, ...(f.lineas ?? []), f.etiqueta].filter(Boolean).join(", ");
  return foto.zonas
    .map((z) => `${z.titulo}: ${z.fichas.map(ficha).join("; ") || "vacío"}`)
    .join(". ");
}
