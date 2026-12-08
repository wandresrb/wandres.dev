import type { Dato, Linea, Medida, Pregunta } from "./crecimiento-tipos";
import type { Almacen } from "./persistente";
import type { Tabla, Tarjeta } from "./segment-trees-foto";

export type Tono = "normal" | "foco" | "tenue" | "mal";

export interface NodoFoto {
  id: number;
  rotulo: string;
  clave: number;
  valor: number;
  fila: number;
  tono: Tono;
  versiones: readonly string[];
  rc: number;
  copiaDe: number | null;
}

export interface AristaFoto {
  de: number;
  a: number;
  tono: "normal" | "foco" | "tenue";
}

export interface RaizFoto {
  etiqueta: string;
  nodo: number;
  tono: Tono;
}

export interface FotoP {
  nodos: readonly NodoFoto[];
  aristas: readonly AristaFoto[];
  raices: readonly RaizFoto[];
  marca?: number | undefined;
  conValor: boolean;
  conVersiones: boolean;
  conRc: boolean;
  pie?: string | undefined;
}

export interface PasoP {
  texto: string;
  predice?: Pregunta | undefined;
  foto?: FotoP | undefined;
  datos?: readonly Dato[] | undefined;
  codigo?: readonly Linea[] | undefined;
  medida?: Medida | undefined;
  titulo?: string | undefined;
  tabla?: Tabla | undefined;
  tarjetas?: readonly Tarjeta[] | undefined;
  etiqueta?: string | undefined;
}

export const num = (v: number) =>
  v.toLocaleString("es", { maximumFractionDigits: 2, useGrouping: "always" });

export function lineas(
  bloque: readonly string[],
  activa?: number | readonly number[],
): Linea[] {
  const activas = typeof activa === "number" ? [activa] : (activa ?? []);
  return bloque.map((texto, k) => ({ texto, activa: activas.includes(k) }));
}

export function conCodigo<P extends { codigo?: readonly Linea[] | undefined }>(
  pasos: readonly P[],
  bloque: readonly string[],
): P[] {
  return pasos.map((p) => ({ ...p, codigo: p.codigo ?? lineas(bloque) }));
}

export function rotuloDe(a: Almacen, id: number) {
  const { clave, generacion } = a.nodo(id);
  return generacion > 3
    ? `${clave}'${generacion}`
    : `${clave}${"'".repeat(generacion)}`;
}

export interface OpcionesFoto {
  raices: readonly { etiqueta: string; nodo: number; tono?: Tono }[];
  fantasmas?: readonly number[];
  ocultos?: ReadonlySet<number>;
  tonos?: Readonly<Record<number, Tono>>;
  marca?: number;
  conValor?: boolean;
  conVersiones?: boolean;
  conRc?: boolean;
  pie?: string;
}

export function fotoDe(a: Almacen, o: OpcionesFoto): FotoP {
  const filas = new Map<number, number>();
  const bajar = (id: number | null, fila: number) => {
    if (id === null) return;
    const antes = filas.get(id);
    if (antes !== undefined && antes <= fila) return;
    filas.set(id, fila);
    const v = a.nodo(id);
    bajar(v.izq, fila + 1);
    bajar(v.der, fila + 1);
  };
  for (const r of o.raices) bajar(r.nodo, 0);
  for (const f of o.fantasmas ?? []) bajar(f, 0);

  const alcance = o.raices.map((r) => ({
    etiqueta: r.etiqueta,
    ids: a.alcanzables(r.nodo),
  }));
  const ocultos = o.ocultos ?? new Set<number>();
  const visibles = [...filas.keys()].filter((id) => !ocultos.has(id));
  const tonoDe = (id: number): Tono => o.tonos?.[id] ?? "normal";
  const nodos: NodoFoto[] = visibles.map((id) => {
    const v = a.nodo(id);
    return {
      id,
      rotulo: rotuloDe(a, id),
      clave: v.clave,
      valor: v.valor,
      fila: filas.get(id)!,
      tono: tonoDe(id),
      versiones: alcance.filter((r) => r.ids.has(id)).map((r) => r.etiqueta),
      rc: v.rc,
      copiaDe: v.copiaDe !== null && a.existe(v.copiaDe) ? v.copiaDe : null,
    };
  });
  const dentro = new Set(visibles);
  const aristas: AristaFoto[] = [];
  for (const id of visibles) {
    const v = a.nodo(id);
    for (const hijo of [v.izq, v.der]) {
      if (hijo === null || !dentro.has(hijo)) continue;
      const t = [tonoDe(id), tonoDe(hijo)];
      aristas.push({
        de: id,
        a: hijo,
        tono:
          t[0] === "foco" && t[1] === "foco"
            ? "foco"
            : t.includes("tenue")
              ? "tenue"
              : "normal",
      });
    }
  }
  return {
    nodos,
    aristas,
    raices: o.raices
      .filter((r) => !ocultos.has(r.nodo))
      .map((r) => ({ ...r, tono: r.tono ?? "normal" })),
    marca: o.marca,
    conValor: o.conValor ?? true,
    conVersiones: o.conVersiones ?? false,
    conRc: o.conRc ?? false,
    pie: o.pie,
  };
}

export interface Punto {
  x: number;
  y: number;
}

export interface Plano {
  ancho: number;
  alto: number;
  w: number;
  h: number;
  tagW: number;
  yTag: number;
  pos: ReadonlyMap<number, Punto>;
}

const MARGEN = 8;

function repartir(
  items: readonly { id: number; ideal: number; ancho: number }[],
  ancho: number,
) {
  const gap = 6;
  const total =
    items.reduce((s, i) => s + i.ancho, 0) + gap * (items.length - 1);
  const libre = ancho - 2 * MARGEN;
  const encoge = total > libre ? libre / total : 1;
  const x: number[] = [];
  items.forEach((it, k) => {
    const previo = k
      ? x[k - 1]! + ((items[k - 1]!.ancho + it.ancho) / 2 + gap) * encoge
      : -Infinity;
    x.push(Math.max(it.ideal, previo));
  });
  const media =
    items.reduce((s, it, k) => s + (it.ideal - x[k]!), 0) / items.length;
  let corrimiento = media;
  const izq = x[0]! - items[0]!.ancho / 2 + corrimiento;
  if (izq < MARGEN) corrimiento += MARGEN - izq;
  const k = items.length - 1;
  const der = x[k]! + items[k]!.ancho / 2 + corrimiento;
  if (der > ancho - MARGEN) corrimiento -= der - (ancho - MARGEN);
  return items.map((it, j) => [it.id, x[j]! + corrimiento] as const);
}

export function plano(f: FotoP, angosto: boolean): Plano {
  const ancho = angosto ? 340 : 640;
  const w = angosto ? 44 : 58;
  const h = f.conValor ? (angosto ? 40 : 50) : angosto ? 34 : 42;
  const tagW = angosto ? 40 : 52;
  const filas = Math.max(0, ...f.nodos.map((n) => n.fila)) + 1;
  const fila =
    Math.min(
      angosto ? 66 : 92,
      (angosto ? 330 : 400) / Math.max(1, filas - 1),
    ) + (f.conVersiones ? 12 : 0);
  const yTag = 16;
  const y0 = (f.raices.length ? 62 : 14) + h / 2;
  const claves = [...new Set(f.nodos.map((n) => n.clave))].sort(
    (a, b) => a - b,
  );
  const col = (ancho - 2 * MARGEN) / Math.max(1, claves.length);
  const ideal = (clave: number) => MARGEN + (claves.indexOf(clave) + 0.5) * col;
  const tags = new Map<number, number>();
  for (const r of f.raices) tags.set(r.nodo, (tags.get(r.nodo) ?? 0) + 1);

  const pos = new Map<number, Punto>();
  for (let k = 0; k < filas; k++) {
    const enFila = f.nodos
      .filter((n) => n.fila === k)
      .sort((a, b) => a.clave - b.clave || a.id - b.id)
      .map((n) => ({
        id: n.id,
        ideal: ideal(n.clave),
        ancho: Math.max(w, (tags.get(n.id) ?? 0) * (tagW + 4)),
      }));
    if (!enFila.length) continue;
    for (const [id, x] of repartir(enFila, ancho))
      pos.set(id, { x, y: y0 + k * fila });
  }
  return {
    ancho,
    alto: y0 + (filas - 1) * fila + h / 2 + (f.conVersiones ? 24 : 8),
    w,
    h,
    tagW,
    yTag,
    pos,
  };
}

export function describir(f: FotoP) {
  const raices = f.raices
    .map((r) => {
      const n = f.nodos.find((x) => x.id === r.nodo);
      return `${r.etiqueta} apunta a ${n?.rotulo ?? "nada"}`;
    })
    .join("; ");
  const compartidos = f.nodos
    .filter((n) => n.versiones.length > 1)
    .map((n) => `${n.rotulo} por ${n.versiones.join(", ")}`)
    .join("; ");
  const foco = f.nodos
    .filter((n) => n.tono === "foco")
    .map((n) => n.rotulo)
    .join(", ");
  return [
    `Árbol con ${f.nodos.length} nodos en memoria.`,
    raices ? `${raices}.` : "",
    compartidos ? `Compartidos: ${compartidos}.` : "",
    foco ? `Destacados: ${foco}.` : "",
    f.pie ? `${f.pie}.` : "",
  ]
    .filter(Boolean)
    .join(" ");
}
