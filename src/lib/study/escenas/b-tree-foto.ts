import type { FilaBarra } from "./crecimiento-guiones";
import type { Dato, Linea, Medida, Pregunta } from "./crecimiento-tipos";
import type { Id, Instantanea } from "./b-tree";
import type { Tarjeta } from "./segment-trees-foto";

export type Tono = "normal" | "foco" | "leido" | "tenue" | "mal";

export interface ClaveFoto {
  id: string;
  valor: number;
  tono: Tono;
  elegible?: boolean | undefined;
}

export interface BloqueFoto {
  id: Id;
  nivel: number;
  claves: readonly ClaveFoto[];
  capacidad: number;
  hijos: readonly Id[];
  tono: Tono;
  actual: boolean;
  elegible: boolean;
  siguiente?: Id | null | undefined;
  rotulo?: string | undefined;
}

export interface FotoB {
  bloques: readonly BloqueFoto[];
  niveles: number;
  raiz: Id;
  enlazada?: boolean | undefined;
}

export interface Tira {
  total: number;
  leidos: readonly number[];
  actual?: number | undefined;
  pie?: string | undefined;
  cabezal?: number | undefined;
  escritos?: readonly number[] | undefined;
}

export interface Pagina {
  celdas: number;
  llenas: number;
  foco?: readonly number[] | undefined;
  tramo?: readonly [number, number] | undefined;
  pie: string;
}

export interface Torres {
  binario: number;
  ancho: number;
  hijos: number;
  enCache?: number | undefined;
}

export interface PasoB {
  texto: string;
  predice?: Pregunta | undefined;
  codigo?: readonly Linea[] | undefined;
  lecturas?: number | undefined;
  datos?: readonly Dato[] | undefined;
  foto?: FotoB | undefined;
  tira?: Tira | undefined;
  pagina?: Pagina | undefined;
  torres?: Torres | undefined;
  filas?: readonly FilaBarra[] | undefined;
  titulo?: string | undefined;
  tarjetas?: readonly Tarjeta[] | undefined;
  medida?: Medida | undefined;
  tabla?:
    | {
        columnas: readonly string[];
        filas: readonly (readonly string[])[];
      }
    | undefined;
}

export interface OpcionesFoto {
  leidos?: ReadonlySet<Id> | undefined;
  actual?: Id | undefined;
  bloques?: ReadonlyMap<Id, Tono> | undefined;
  claves?: ReadonlyMap<number, Tono> | undefined;
  elegirBloques?: ReadonlySet<Id> | undefined;
  elegirClaves?: boolean | undefined;
  rotulos?: ReadonlyMap<Id, string> | undefined;
}

export function fotoDe(t: Instantanea, o: OpcionesFoto = {}): FotoB {
  const bloques: BloqueFoto[] = [];
  let niveles = 1;
  const ir = (id: Id, nivel: number) => {
    const n = t.nodos.get(id)!;
    niveles = Math.max(niveles, nivel + 1);
    bloques.push({
      id,
      nivel,
      capacidad: t.max,
      hijos: n.hijos,
      claves: n.claves.map((valor) => ({
        id: `k${valor}`,
        valor,
        tono: o.claves?.get(valor) ?? "normal",
        elegible: Boolean(o.elegirClaves),
      })),
      tono:
        o.bloques?.get(id) ??
        (o.actual === id ? "foco" : o.leidos?.has(id) ? "leido" : "normal"),
      actual: o.actual === id,
      elegible: Boolean(o.elegirBloques?.has(id)),
      siguiente: n.siguiente,
      rotulo: o.rotulos?.get(id),
    });
    n.hijos.forEach((h) => ir(h, nivel + 1));
  };
  ir(t.raiz, 0);
  return { bloques, niveles, raiz: t.raiz };
}

export function fotoMas(t: Instantanea, o: OpcionesFoto = {}): FotoB {
  const f = fotoDe(t, o);
  return {
    ...f,
    enlazada: true,
    bloques: f.bloques.map((b) =>
      b.hijos.length
        ? {
            ...b,
            claves: b.claves.map((c) => ({ ...c, id: `g${c.valor}` })),
          }
        : b,
    ),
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

export const mil = (v: number) =>
  v.toLocaleString("es", { maximumFractionDigits: 2 });

export function describirArbol(f: FotoB) {
  const filas: string[] = [];
  for (let n = 0; n < f.niveles; n++) {
    const b = f.bloques.filter((x) => x.nivel === n);
    filas.push(
      `Nivel ${n + 1}: ${b
        .map((x) => `[${x.claves.map((c) => c.valor).join(", ")}]`)
        .join(" ")}.`,
    );
  }
  return `Árbol de ${f.niveles} niveles. ${filas.join(" ")}`;
}
