import type { Dato, Linea, Medida, Pregunta } from "./crecimiento-tipos";
import {
  evaluar,
  type Consulta,
  type Mirada,
  type Recta,
} from "./indices-aprendidos";
import { lineas, num } from "./persistente-foto";
import type { Tabla, Tarjeta } from "./segment-trees-foto";

export type Tono = "foco" | "hallado" | "mal" | "tenue";

export interface RayoF {
  clave: number;
  altura: number;
  p?: number | undefined;
}

export interface TramoF {
  desde: number;
  hasta: number;
  recta: Recta;
  tono?: Tono | undefined;
}

export interface CajaF {
  desde: number;
  hasta: number;
  menor: number;
  mayor: number;
  tono?: Tono | undefined;
}

export interface FotoR {
  claves: readonly number[];
  dominio: readonly [number, number];
  alto: number;
  visibles?: number | undefined;
  porClave?: boolean | undefined;
  sinGrafica?: boolean | undefined;
  recta?: Recta | undefined;
  vieja?: Recta | undefined;
  franja?: number | undefined;
  escalera?: boolean | undefined;
  tonos?: Readonly<Record<number, Tono>> | undefined;
  residuos?: readonly number[] | undefined;
  rayo?: RayoF | undefined;
  ventana?: readonly [number, number] | undefined;
  vivas?: readonly [number, number] | undefined;
  mid?: number | undefined;
  tramos?: readonly TramoF[] | undefined;
  cajas?: readonly CajaF[] | undefined;
  celdas?: readonly (number | null)[] | undefined;
  bufer?: readonly number[] | undefined;
  tocables?: boolean | undefined;
}

export interface ArbolF {
  inicios: readonly number[];
  rectas: readonly { a: number; n: number; foco?: boolean | undefined }[];
  mirada?: number | undefined;
}

export interface AreaF {
  nombre: string;
  bytes: number;
  foco?: boolean | undefined;
}

export interface PasoR {
  texto: string;
  predice?: Pregunta | undefined;
  foto?: FotoR | undefined;
  datos?: readonly Dato[] | undefined;
  codigo?: readonly Linea[] | undefined;
  calculo?: string | undefined;
  medida?: Medida | undefined;
  titulo?: string | undefined;
  tabla?: Tabla | undefined;
  tarjetas?: readonly Tarjeta[] | undefined;
  areas?: readonly AreaF[] | undefined;
  arbol?: ArbolF | undefined;
  pie?: string | undefined;
  etiqueta?: string | undefined;
}

export const dato = (nombre: string, valor: string, activa = false): Dato => ({
  nombre,
  valor,
  activa,
});

export const bytes = (v: number) =>
  v < 1000
    ? `${num(v)} B`
    : v < 1_000_000
      ? `${num(Math.round(v / 100) / 10)} KB`
      : `${num(Math.round(v / 100_000) / 10)} MB`;

export function dominioDe(
  claves: readonly number[],
): readonly [number, number] {
  const menor = claves[0]!;
  const mayor = claves[claves.length - 1]!;
  const aire = Math.max(1, (mayor - menor) * 0.04);
  return [Math.max(0, menor - aire), mayor + aire];
}

export function plano(
  claves: readonly number[],
  extra: Partial<FotoR> = {},
): FotoR {
  return {
    claves,
    dominio: dominioDe(claves),
    alto: claves.length,
    ...extra,
  };
}

export const firmado = (v: number) => num(v).replace("-", "−");

export const cuenta = (r: Recta, x: number) => {
  const signo = r.b < 0 ? "−" : "+";
  return `${num(r.a)} × ${num(x)} ${signo} ${num(Math.abs(r.b))} = ${num(evaluar(r, x))}`;
};

export const formula = (r: Recta) => {
  const signo = r.b < 0 ? "−" : "+";
  return `posición ≈ ${num(r.a)} · clave ${signo} ${num(Math.abs(r.b))}`;
};

export const ENTRENAR = [
  "función entrenar(claves):",
  "    a, b ← ajustar(claves)",
  "    e ← 0",
  "    para cada posición i:",
  "        d ← |a × claves[i] + b - i|",
  "        si d > e: e ← d",
  "    devolver a, b, e",
];

export const BUSCAR = [
  "función buscar(x):",
  "    p ← redondear(a × x + b)",
  "    lo ← p - e",
  "    hi ← p + e",
  "    binaria(lo, hi, x)",
];

export const rayoDe = (c: Consulta): RayoF => ({
  clave: c.clave,
  altura: c.exacta,
  p: c.p,
});

const palabra = (m: Mirada, x: number) =>
  m.veredicto === "igual"
    ? `Vale ${num(m.valor)}: es la clave.`
    : m.veredicto === "menor"
      ? `Vale ${num(m.valor)}, menor que ${num(x)}: lo que hay a su izquierda ya no sirve.`
      : `Vale ${num(m.valor)}, mayor que ${num(x)}: lo que hay a su derecha ya no sirve.`;

export function pasosMiradas(
  c: Consulta,
  base: FotoR,
  datos: (pasos: number) => readonly Dato[],
): PasoR[] {
  const vistas = c.miradas.map((m, k): PasoR => {
    const final = k === c.miradas.length - 1;
    return {
      texto: `Mira la posición ${m.pos}. ${palabra(m, c.clave)}`,
      foto: {
        ...base,
        mid: m.pos,
        vivas: m.lo <= m.hi ? [m.lo, m.hi] : undefined,
        tonos: final && c.pos !== null ? { [c.pos]: "hallado" } : undefined,
      },
      datos: datos(k + 1),
      codigo: lineas(BUSCAR, 4),
    };
  });
  return vistas;
}
