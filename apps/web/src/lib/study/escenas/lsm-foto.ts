import type { FilaBarra } from "./crecimiento-guiones";
import type { Dato, Linea, Medida, Pregunta } from "./crecimiento-tipos";
import type { Tira } from "./b-tree-foto";
import type { Entrada, Lsm, Tabla } from "./lsm";
import type { Amplificaciones, Politica } from "./lsm-medidas";
import type { Tarjeta } from "./segment-trees-foto";

export type TonoFicha = "normal" | "foco" | "leida" | "tenue" | "mal";

export interface Ficha {
  id: string;
  clave: string;
  valor: string;
  tono: TonoFicha;
}

export type Zona = "memoria" | "disco";

export interface FilaLsm {
  id: string;
  rotulo: string;
  zona: Zona;
  fichas: readonly Ficha[];
  libres?: number | undefined;
  activa?: boolean | undefined;
  elegible?: boolean | undefined;
  mal?: boolean | undefined;
}

export interface FotoLsm {
  filas: readonly FilaLsm[];
}

export interface PasoLsm {
  texto: string;
  predice?: Pregunta | undefined;
  codigo?: readonly Linea[] | undefined;
  contador?: { valor: number; rotulo: string; nota?: string } | undefined;
  datos?: readonly Dato[] | undefined;
  foto?: FotoLsm | undefined;
  tira?: Tira | undefined;
  filas?: readonly FilaBarra[] | undefined;
  titulo?: string | undefined;
  tarjetas?: readonly Tarjeta[] | undefined;
  medida?: Medida | undefined;
  costos?:
    (Amplificaciones & { politica: Politica; razon: number }) | undefined;
  tabla?:
    | {
        columnas: readonly string[];
        filas: readonly (readonly string[])[];
      }
    | undefined;
}

export const LAPIDA = "✝";

export const ficha = (
  e: Entrada,
  tono: TonoFicha = "normal",
  prefijo = "e",
): Ficha => ({
  id: `${prefijo}${e.id}`,
  clave: e.clave,
  valor: e.valor === null ? LAPIDA : String(e.valor),
  tono,
});

export const nombreTabla = (t: Tabla) => `SSTable ${t.id}`;

export interface OpcionesFoto {
  tonos?: ReadonlyMap<number, TonoFicha> | undefined;
  activa?: string | undefined;
  mal?: string | undefined;
  elegibles?: readonly string[] | undefined;
  sinRegistro?: boolean | undefined;
  apagada?: boolean | undefined;
}

export function fotoLsm(l: Lsm, o: OpcionesFoto = {}): FotoLsm {
  const fila = (
    id: string,
    rotulo: string,
    zona: Zona,
    entradas: readonly Entrada[],
    prefijo = "e",
    libres?: number,
  ): FilaLsm => ({
    id,
    rotulo,
    zona,
    fichas: entradas.map((e) =>
      ficha(e, o.tonos?.get(e.id) ?? "normal", prefijo),
    ),
    libres,
    activa: o.activa === id,
    elegible: o.elegibles?.includes(id),
    mal: o.mal === id,
  });
  return {
    filas: [
      fila(
        "memtable",
        "memtable",
        "memoria",
        l.memtable,
        "e",
        Math.max(0, l.capacidad - l.memtable.length),
      ),
      ...(o.sinRegistro
        ? []
        : [fila("registro", "registro", "disco", l.registro, "r")]),
      ...l.tablas.map((t) =>
        fila(`t${t.id}`, nombreTabla(t), "disco", t.entradas),
      ),
    ],
  };
}

export const lineas = (
  fuente: readonly string[],
  ...activas: readonly number[]
): Linea[] =>
  fuente.map((texto, i) => ({
    texto,
    ...(activas.includes(i) ? { activa: true } : {}),
  }));

export function describirLsm(f: FotoLsm) {
  return f.filas
    .map(
      (r) =>
        `${r.rotulo}: ${
          r.fichas
            .map(
              (x) =>
                `${x.clave} igual a ${x.valor === LAPIDA ? "lápida" : x.valor}`,
            )
            .join(", ") || "vacía"
        }.`,
    )
    .join(" ");
}
