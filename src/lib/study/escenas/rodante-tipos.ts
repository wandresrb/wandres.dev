import type { Base, Dato, Medida } from "./crecimiento-tipos";

export type TonoLetra = "sale" | "entra" | "bien" | "mal" | "tenue" | "foco";

export interface Tira {
  letras: string;
  ventana?: number;
  largo?: number;
  valores?: boolean;
  patron?: string;
  cursor?: number;
  tonos?: Readonly<Record<number, TonoLetra>>;
  envuelta?: boolean;
}

export interface Cifra {
  id: string;
  c: string;
  sale?: boolean;
}

export interface Numero {
  nombre: string;
  cifras: readonly Cifra[];
  ancho: number;
  tono?: "bien" | "mal";
}

export interface Objetivo {
  nombre: string;
  valor: string;
  igual?: boolean;
}

export interface Estacion {
  nombre: string;
  cuenta: string;
  activa?: boolean;
}

export interface Fila {
  clave: string;
  valor: string;
  tono?: "oro" | "bien" | "mal";
}

export interface Rejilla {
  filas: readonly {
    nombre: string;
    celdas: readonly { t: string; tono?: "oro" | "tenue" }[];
  }[];
}

export interface Bloques {
  titulo: string;
  trozos: readonly { t: string; nuevo?: boolean }[];
}

export interface PasoRodante extends Base {
  codigo: readonly string[];
  activa?: number;
  datos?: readonly Dato[];
  tira?: Tira;
  numero?: Numero;
  objetivo?: Objetivo;
  estaciones?: readonly Estacion[];
  filas?: readonly Fila[];
  rejilla?: Rejilla;
  bloques?: readonly Bloques[];
  medida?: Medida;
  tabla?: {
    columnas: readonly string[];
    filas: readonly (readonly string[])[];
  };
}

export function cifrasDe(v: number | bigint): Numero["cifras"] {
  const t = String(v);
  return [...t].map((c, k) => ({ id: `d${t.length - k}`, c }));
}
