import type { Fallo, PasoTraza } from "./cpp-traza";
import type { Rect } from "./cpp-mapa";

export type EstadoCelda =
  "base" | "foco" | "queda" | "cola" | "fuera" | "hueco";

export interface Celda {
  id: string;
  valor: string;
  estado: EstadoCelda;
}

export interface Marca {
  id: string;
  nombre: string;
  pos: number;
  mala?: boolean;
}

export interface Tira {
  id: string;
  titulo: string;
  celdas: readonly Celda[];
  marcas: readonly Marca[];
  conFin: boolean;
}

export interface Cuenta {
  nombre: string;
  valor: string;
}

export interface Barra {
  nombre: string;
  valor: number;
  texto: string;
}

export interface FotoCeldas {
  tiras: readonly Tira[];
  cuentas: readonly Cuenta[];
  barras: readonly Barra[];
  salida: readonly string[];
  fallo?: Fallo;
}

export type PasoCeldas = PasoTraza<FotoCeldas>;

const ANCHO = 760;
const ANGOSTO = 340;
const PAD = 10;
const CABEZA = 24;
const NIVEL = 22;
const FLECHA = 12;
const ALTO_CELDA = 46;
const HUECO = 4;
const MAX_CELDA = 72;
export const CARACTER = 7.4;
const SEPARA = 14;

export interface Hueco {
  id: string;
  rect: Rect;
}

export interface EtiquetaMarca {
  id: string;
  nombre: string;
  mala: boolean;
  rect: Rect;
  punta: { x: number; y: number };
}

export interface MapaCeldas {
  ancho: number;
  alto: number;
  tiras: {
    id: string;
    titulo: string;
    rect: Rect;
    celdas: Map<string, Rect>;
    fin?: Rect;
    marcas: EtiquetaMarca[];
  }[];
}

function repartir(
  marcas: readonly { id: string; x: number; w: number }[],
): Map<string, number> {
  const niveles: { fin: number }[] = [];
  const salida = new Map<string, number>();
  for (const m of [...marcas].sort((a, b) => a.x - b.x)) {
    let k = niveles.findIndex((n) => n.fin + 4 <= m.x);
    if (k < 0) {
      k = niveles.length;
      niveles.push({ fin: 0 });
    }
    niveles[k]!.fin = m.x + m.w;
    salida.set(m.id, k);
  }
  return salida;
}

const anchoEtiqueta = (nombre: string) => nombre.length * CARACTER + 10;

function geometria(t: Tira, ancho: number) {
  const interior = ancho - 2 * PAD;
  const n = t.celdas.length + (t.conFin ? 1 : 0);
  const paso = Math.min(MAX_CELDA, (interior + HUECO) / Math.max(n, 1));
  const w = paso - HUECO;
  const x = (k: number) => PAD + k * paso;
  const etiquetas = t.marcas.map((m) => {
    const wE = anchoEtiqueta(m.nombre);
    const centro = x(m.pos) + w / 2;
    const xE = Math.max(PAD, Math.min(ancho - PAD - wE, centro - wE / 2));
    return { ...m, centro, x: xE, w: wE };
  });
  return { w, x, etiquetas, niveles: repartir(etiquetas) };
}

export function nivelesDe(fotos: readonly FotoCeldas[], angosto: boolean) {
  const ancho = angosto ? ANGOSTO : ANCHO;
  const salida = new Map<string, number>();
  for (const f of fotos)
    for (const t of f.tiras) {
      const { niveles } = geometria(t, ancho);
      const usados = niveles.size ? Math.max(...niveles.values()) + 1 : 0;
      salida.set(t.id, Math.max(salida.get(t.id) ?? 0, usados));
    }
  return salida;
}

export function distribuirCeldas(
  foto: FotoCeldas,
  angosto: boolean,
  reservados: ReadonlyMap<string, number> = new Map(),
): MapaCeldas {
  const ancho = angosto ? ANGOSTO : ANCHO;
  const mapa: MapaCeldas = { ancho, alto: 0, tiras: [] };
  let y = 0;
  for (const t of foto.tiras) {
    const g = geometria(t, ancho);
    const usados = g.niveles.size ? Math.max(...g.niveles.values()) + 1 : 0;
    const filas = Math.max(usados, reservados.get(t.id) ?? 0);
    const yMarcas = y + CABEZA;
    const yCeldas = yMarcas + filas * NIVEL + (filas ? FLECHA : 0);
    const celdas = new Map<string, Rect>();
    t.celdas.forEach((c, k) =>
      celdas.set(c.id, { x: g.x(k), y: yCeldas, w: g.w, h: ALTO_CELDA }),
    );
    const marcas = g.etiquetas.map((e) => ({
      id: e.id,
      nombre: e.nombre,
      mala: Boolean(e.mala),
      rect: {
        x: e.x,
        y: yMarcas + (filas - 1 - g.niveles.get(e.id)!) * NIVEL,
        w: e.w,
        h: NIVEL - 4,
      },
      punta: { x: e.centro, y: yCeldas - 2 },
    }));
    const h = CABEZA + (yCeldas - yMarcas) + ALTO_CELDA + PAD;
    mapa.tiras.push({
      id: t.id,
      titulo: t.titulo,
      rect: { x: 0, y, w: ancho, h },
      celdas,
      ...(t.conFin && {
        fin: {
          x: g.x(t.celdas.length),
          y: yCeldas,
          w: g.w,
          h: ALTO_CELDA,
        },
      }),
      marcas,
    });
    y += h + SEPARA;
  }
  mapa.alto = Math.max(y - SEPARA, 0);
  return mapa;
}

export const altoCeldas = (fotos: readonly FotoCeldas[], angosto: boolean) => {
  const reservados = nivelesDe(fotos, angosto);
  return Math.max(
    ...fotos.map((f) => distribuirCeldas(f, angosto, reservados).alto),
  );
};

const ESTADOS: Record<EstadoCelda, string> = {
  base: "",
  foco: " (en juego)",
  queda: " (útil)",
  cola: " (sin sentido)",
  fuera: " (fuera)",
  hueco: " (sin objeto)",
};

export function describirCeldas(foto: FotoCeldas) {
  return foto.tiras
    .map((t) => {
      const valores = t.celdas.map((c) => c.valor + ESTADOS[c.estado]);
      const marcas = t.marcas.map(
        (m) =>
          `${m.nombre} en ${m.pos >= t.celdas.length ? "el final" : `la posición ${m.pos}`}`,
      );
      return `${t.titulo}: ${valores.join(", ") || "sin elementos"}. ${marcas.join(", ")}`;
    })
    .join(". ");
}

interface TiraViva {
  id: string;
  titulo: string;
  ids: string[];
  valores: string[];
  estados: EstadoCelda[];
  marcas: Map<string, { nombre: string; pos: number; mala: boolean }>;
  conFin: boolean;
}

export class Cinta {
  private tiras: TiraViva[] = [];
  private creadas = 0;
  cuentas: Cuenta[] = [];
  barras: Barra[] = [];
  salida: string[] = [];
  fallo: Fallo | undefined;

  tira(
    id: string,
    titulo: string,
    valores: readonly (string | number)[],
    conFin = true,
  ) {
    this.tiras = this.tiras.filter((t) => t.id !== id);
    this.tiras.push({
      id,
      titulo,
      ids: valores.map(() => `${id}-${this.creadas++}`),
      valores: valores.map(String),
      estados: valores.map(() => "base"),
      marcas: new Map(),
      conFin,
    });
    return this;
  }

  quitarTira(id: string) {
    this.tiras = this.tiras.filter((t) => t.id !== id);
  }

  private de(id: string) {
    const t = this.tiras.find((x) => x.id === id);
    if (!t) throw new Error(`No existe la tira ${id}`);
    return t;
  }

  valores(id: string) {
    return [...this.de(id).valores];
  }

  escribir(id: string, k: number, valor: string | number) {
    this.de(id).valores[k] = String(valor);
  }

  agregar(id: string, valor: string | number) {
    const t = this.de(id);
    t.ids.push(`${id}-${this.creadas++}`);
    t.valores.push(String(valor));
    t.estados.push("base");
  }

  cortar(id: string, k: number) {
    const t = this.de(id);
    t.ids.length = t.valores.length = t.estados.length = k;
  }

  marca(id: string, nombre: string, pos: number, mala = false) {
    this.de(id).marcas.set(nombre, { nombre, pos, mala });
  }

  sinMarca(id: string, nombre: string) {
    this.de(id).marcas.delete(nombre);
  }

  sinMarcas(id: string) {
    this.de(id).marcas.clear();
  }

  pintar(id: string, estados: Record<number, EstadoCelda> | EstadoCelda) {
    const t = this.de(id);
    t.estados = t.estados.map((e, k) =>
      typeof estados === "string" ? estados : (estados[k] ?? e),
    );
  }

  enfocar(id: string, ...celdas: number[]) {
    const t = this.de(id);
    t.estados = t.estados.map((e, k) =>
      celdas.includes(k) ? "foco" : e === "foco" ? "base" : e,
    );
  }

  cuenta(nombre: string, valor: string | number) {
    const c = this.cuentas.find((x) => x.nombre === nombre);
    if (c) c.valor = String(valor);
    else this.cuentas.push({ nombre, valor: String(valor) });
  }

  sinCuentas() {
    this.cuentas = [];
  }

  foto(): FotoCeldas {
    return {
      tiras: this.tiras.map((t) => ({
        id: t.id,
        titulo: t.titulo,
        conFin: t.conFin,
        celdas: t.valores.map((valor, k) => ({
          id: t.ids[k]!,
          valor,
          estado: t.estados[k]!,
        })),
        marcas: [...t.marcas.values()].map((m) => ({
          id: `${t.id}:${m.nombre}`,
          nombre: m.nombre,
          pos: m.pos,
          ...(m.mala && { mala: true }),
        })),
      })),
      cuentas: this.cuentas.map((c) => ({ ...c })),
      barras: [...this.barras],
      salida: [...this.salida],
      ...(this.fallo && { fallo: this.fallo }),
    };
  }
}
