import type { Dato, Linea, Medida, Pregunta } from "./crecimiento-tipos";
import type { Bloque, Objeto, Posicion } from "./merkle";
import type { Tabla, Tarjeta } from "./segment-trees-foto";

export type Tono = "normal" | "foco" | "tenue" | "mal";

export interface CajaM extends Posicion {
  hash: string | null;
  otro?: string | undefined;
  tono: Tono;
  signo?: string | undefined;
  tocable?: boolean | undefined;
}

export interface TrozoF {
  texto: string;
  tono: Tono;
  signo?: string | undefined;
}

export interface FotoM {
  trozos: readonly TrozoF[];
  cajas: readonly CajaM[];
  niveles: number;
  global?: { hash: string; tono: Tono } | undefined;
  publicada?: { hash: string; rotulo: string; tono: Tono } | undefined;
  marca?: Posicion | undefined;
  tocables?: boolean | undefined;
  compacta?: boolean | undefined;
  pie?: string | undefined;
}

export interface FotoGit {
  objetos: readonly (Objeto & { fila: number; tono: Tono })[];
}

export interface PasoM {
  texto: string;
  predice?: Pregunta | undefined;
  foto?: FotoM | undefined;
  git?: FotoGit | undefined;
  cadena?: readonly BloqueF[] | undefined;
  datos?: readonly Dato[] | undefined;
  codigo?: readonly Linea[] | undefined;
  medida?: Medida | undefined;
  titulo?: string | undefined;
  tabla?: Tabla | undefined;
  tarjetas?: readonly Tarjeta[] | undefined;
  etiqueta?: string | undefined;
  toque?: "trozo" | "caja" | undefined;
}

export interface BloqueF extends Bloque {
  tono: Tono;
  roto?: boolean | undefined;
}

export interface OpcionesFoto {
  hasta?: number;
  tonos?: Readonly<Record<string, Tono>>;
  signos?: Readonly<Record<string, string>>;
  ocultas?: (p: Posicion) => boolean;
  tonosTrozo?: Readonly<Record<number, Tono>>;
  signosTrozo?: Readonly<Record<number, string>>;
  otros?: readonly (readonly string[])[];
  publicada?: FotoM["publicada"];
  marca?: Posicion;
  tocables?: boolean;
  tocablesCaja?: (p: Posicion) => boolean;
  compacta?: boolean;
  pie?: string;
}

export const id = (p: Posicion) => `${p.nivel}:${p.i}`;

export function fotoDe(
  trozos: readonly string[],
  niveles: readonly (readonly string[])[],
  o: OpcionesFoto = {},
): FotoM {
  const hasta = o.hasta ?? niveles.length;
  const cajas: CajaM[] = [];
  niveles.forEach((nivel, n) => {
    if (n >= hasta) return;
    nivel.forEach((hash, i) => {
      const p = { nivel: n, i };
      cajas.push({
        nivel: n,
        i,
        hash: o.ocultas?.(p) ? null : hash,
        otro: o.otros?.[n]?.[i],
        tono: o.tonos?.[id(p)] ?? "normal",
        signo: o.signos?.[id(p)],
        tocable: o.tocablesCaja?.(p),
      });
    });
  });
  return {
    trozos: trozos.map((texto, k) => ({
      texto,
      tono: o.tonosTrozo?.[k] ?? "normal",
      signo: o.signosTrozo?.[k],
    })),
    cajas,
    niveles: niveles.length,
    publicada: o.publicada,
    marca: o.marca,
    tocables: o.tocables,
    compacta: o.compacta,
    pie: o.pie,
  };
}

export interface PlanoM {
  ancho: number;
  alto: number;
  w: number;
  h: number;
  hTrozo: number;
  yTrozo: number;
  anchoTrozo: number;
  x: (nivel: number, i: number) => number;
  y: (nivel: number) => number;
}

export function planoM(f: FotoM, angosto: boolean): PlanoM {
  const ancho = angosto ? 340 : 640;
  const n = f.trozos.length;
  const paso = (ancho - 8) / n;
  const w = Math.min(paso - (angosto ? 4 : 8), angosto ? 60 : 84);
  const doble = f.cajas.some((c) => c.otro !== undefined);
  const h = doble ? 44 : angosto ? 30 : 34;
  const hTrozo = angosto ? 34 : 42;
  const fila = doble ? (angosto ? 64 : 76) : angosto ? 56 : 72;
  const arriba = f.publicada ? 58 : 12;
  const dibujados = new Set(f.cajas.map((c) => c.nivel)).size;
  const filas = f.compacta ? dibujados + (f.global ? 1 : 0) : f.niveles;
  const y = (nivel: number) => arriba + h / 2 + (filas - 1 - nivel) * fila;
  const x = (nivel: number, i: number) =>
    4 + paso * (2 ** nivel * i + (2 ** nivel - 1) / 2) + paso / 2;
  const yTrozo = filas ? y(0) + h / 2 + 20 + hTrozo / 2 : arriba + hTrozo / 2;
  return {
    ancho,
    alto: yTrozo + hTrozo / 2 + 6,
    w,
    h,
    hTrozo,
    yTrozo,
    anchoTrozo: paso - 4,
    x,
    y,
  };
}

export function describir(f: FotoM) {
  const raiz = f.cajas.find((c) => c.nivel === f.niveles - 1);
  const foco = f.cajas
    .filter((c) => c.tono === "foco" || c.tono === "mal")
    .map((c) => c.hash ?? "sin valor");
  return [
    `Árbol de hashes sobre ${f.trozos.length} bloques: ${f.trozos.map((t) => t.texto).join(", ")}.`,
    raiz?.hash ? `Raíz ${raiz.hash}.` : "",
    f.publicada ? `${f.publicada.rotulo}: ${f.publicada.hash}.` : "",
    foco.length ? `Destacados: ${foco.join(", ")}.` : "",
    f.pie ? `${f.pie}.` : "",
  ]
    .filter(Boolean)
    .join(" ");
}
