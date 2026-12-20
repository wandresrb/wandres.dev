import { ArbolB } from "./b-tree";
import { azar } from "./sondeo-medidas";

export type Politica = "nunca" | "tandas" | "niveles";

interface Fila {
  clave: number;
  marca: number;
  lapida: boolean;
}

interface Archivo {
  filas: Fila[];
  filtro?: Filtro | undefined;
}

class Filtro {
  private bits: Uint8Array;
  private m: number;

  constructor(filas: readonly Fila[]) {
    this.m = Math.max(64, filas.length * 10);
    this.bits = new Uint8Array(Math.ceil(this.m / 8));
    for (const f of filas)
      for (const p of this.sondas(f.clave)) this.bits[p >>> 3]! |= 1 << (p & 7);
  }

  private sondas(clave: number) {
    let h = Math.imul(clave ^ 0x9e3779b9, 0x85ebca6b);
    h ^= h >>> 13;
    let g = Math.imul(clave + 0x7f4a7c15, 0xc2b2ae35);
    g = (g ^ (g >>> 16)) | 1;
    return Array.from({ length: 7 }, (_, i) => (h + i * g) >>> 0).map(
      (x) => x % this.m,
    );
  }

  puede(clave: number) {
    return this.sondas(clave).every(
      (p) => (this.bits[p >>> 3]! >> (p & 7)) & 1,
    );
  }
}

export interface Ajustes {
  politica: Politica;
  razon: number;
  memtable: number;
  filtro?: boolean;
}

function fundir(fuentes: readonly Archivo[], final: boolean) {
  const mejor = new Map<number, Fila>();
  for (const a of fuentes)
    for (const f of a.filas) {
      const v = mejor.get(f.clave);
      if (!v || v.marca < f.marca) mejor.set(f.clave, f);
    }
  const filas = [...mejor.values()]
    .filter((f) => !final || !f.lapida)
    .sort((a, b) => a.clave - b.clave);
  return filas;
}

export class Motor {
  usuario = 0;
  disco = 0;
  releidas = 0;
  abiertos = 0;
  private niveles: Archivo[][] = [];
  private mem = new Map<number, Fila>();
  private marca = 0;

  constructor(readonly a: Ajustes) {}

  private archivo(filas: Fila[]): Archivo {
    this.disco += filas.length;
    return { filas, filtro: this.a.filtro ? new Filtro(filas) : undefined };
  }

  private leido(fuentes: readonly Archivo[]) {
    for (const f of fuentes) this.releidas += f.filas.length;
  }

  private hayDebajo(i: number) {
    return this.niveles.slice(i + 1).some((n) => n.length);
  }

  escribir(clave: number, lapida = false) {
    this.usuario++;
    this.mem.set(clave, { clave, marca: this.marca++, lapida });
    if (this.mem.size >= this.a.memtable) this.volcar();
  }

  volcar() {
    if (!this.mem.size) return;
    const filas = [...this.mem.values()].sort((a, b) => a.clave - b.clave);
    this.mem.clear();
    const f = this.archivo(filas);
    (this.niveles[0] ??= []).unshift(f);
    if (this.a.politica === "tandas") this.porTandas(0);
    if (this.a.politica === "niveles") this.porNiveles(0);
  }

  private porTandas(i: number) {
    const n = this.niveles[i]!;
    if (n.length < this.a.razon) return;
    this.leido(n);
    const final = !this.hayDebajo(i);
    const f = this.archivo(fundir(n, final));
    this.niveles[i] = [];
    (this.niveles[i + 1] ??= []).unshift(f);
    this.porTandas(i + 1);
  }

  private porNiveles(i: number) {
    const n = this.niveles[i]!;
    if (n.length > 1) {
      this.leido(n);
      this.niveles[i] = [this.archivo(fundir(n, !this.hayDebajo(i)))];
    }
    const tope = this.a.memtable * this.a.razon ** (i + 1);
    if (this.niveles[i]![0]!.filas.length <= tope) return;
    const debajo = this.niveles[i + 1] ?? [];
    const todo = [...this.niveles[i]!, ...debajo];
    this.leido(todo);
    this.niveles[i] = [];
    const final = !this.niveles.slice(i + 2).some((x) => x.length);
    this.niveles[i + 1] = [this.archivo(fundir(todo, final))];
    this.porNiveles(i + 1);
  }

  private archivos() {
    return this.niveles.flat();
  }

  get cuantos() {
    return this.archivos().length;
  }

  get pila() {
    return this.niveles
      .map((n) => n.map((f) => f.filas.length))
      .filter((n) => n.length);
  }

  leer(clave: number) {
    const m = this.mem.get(clave);
    if (m) return !m.lapida;
    for (const f of this.archivos()) {
      if (f.filtro && !f.filtro.puede(clave)) continue;
      this.abiertos++;
      let a = 0;
      let b = f.filas.length;
      while (a < b) {
        const c = (a + b) >>> 1;
        if (f.filas[c]!.clave < clave) a = c + 1;
        else b = c;
      }
      const hit = f.filas[a];
      if (hit?.clave === clave) return !hit.lapida;
    }
    return false;
  }

  get ocupadas() {
    return this.archivos().reduce((s, f) => s + f.filas.length, 0);
  }
}

export interface Amplificaciones {
  escritura: number;
  lectura: number;
  espacio: number;
  archivos: number;
  pila: number[][];
}

export function medirPolitica(a: {
  politica: Politica;
  razon: number;
  operaciones?: number;
  claves?: number;
  memtable?: number;
}): Amplificaciones {
  const operaciones = a.operaciones ?? 12_000;
  const claves = a.claves ?? 3_000;
  const r = azar(5);
  const m = new Motor({
    politica: a.politica,
    razon: a.razon,
    memtable: a.memtable ?? 64,
  });
  const vivas = new Set<number>();
  for (let i = 0; i < operaciones; i++) {
    const c = Math.floor(r() * claves);
    const lapida = r() < 0.1;
    m.escribir(c, lapida);
    if (lapida) vivas.delete(c);
    else vivas.add(c);
  }
  const lista = [...vivas];
  const muestras = 600;
  for (let i = 0; i < muestras; i++)
    m.leer(lista[Math.floor(r() * lista.length)]!);
  return {
    escritura: m.disco / m.usuario,
    lectura: m.abiertos / muestras,
    espacio: m.ocupadas / vivas.size,
    archivos: m.cuantos,
    pila: m.pila,
  };
}

export function medirVolumen(tomas: number, a: Ajustes, porToma: number) {
  const r = azar(9);
  const m = new Motor(a);
  const usuario: number[] = [];
  const disco: number[] = [];
  for (let t = 0; t < tomas; t++) {
    for (let i = 0; i < porToma; i++) m.escribir(Math.floor(r() * 2_000));
    usuario.push(m.usuario);
    disco.push(m.disco);
  }
  return { usuario, disco };
}

export interface Carga {
  escrituras: number;
  ausentes?: number;
  filtro?: boolean;
  politica?: Exclude<Politica, "nunca">;
}

export interface OperacionesDisco {
  dispersas: number;
  secuenciales: number;
  total: number;
}

export interface Comparacion {
  arbol: OperacionesDisco;
  lsm: OperacionesDisco;
}

export const MODELO_CARGA = {
  claves: 8_000,
  operaciones: 3_000,
  porPagina: 32,
  nivelesEnCache: 1,
} as const;

export function medirCarga(c: Carga): Comparacion {
  const { claves, operaciones, porPagina, nivelesEnCache } = MODELO_CARGA;
  const r = azar(21);
  const orden = Array.from({ length: claves }, (_, i) => i * 2);
  for (let i = orden.length - 1; i > 0; i--) {
    const j = Math.floor(r() * (i + 1));
    [orden[i], orden[j]] = [orden[j]!, orden[i]!];
  }
  const arbol = ArbolB.desde(porPagina - 1, orden);
  const lsm = new Motor({
    politica: c.politica ?? "tandas",
    razon: 4,
    memtable: porPagina * 4,
    ...(c.filtro ? { filtro: true } : {}),
  });
  for (const k of orden) lsm.escribir(k);
  lsm.volcar();

  const base = {
    disco: lsm.disco,
    releidas: lsm.releidas,
    usuario: lsm.usuario,
  };
  lsm.abiertos = 0;
  let lecturasArbol = 0;
  let escriturasArbol = 0;
  let nueva = claves * 2 + 1;
  for (let i = 0; i < operaciones; i++) {
    if (r() < c.escrituras) {
      const existe = r() < 0.5;
      const k = existe ? orden[Math.floor(r() * claves)]! : (nueva += 2);
      const b = arbol.buscar(k);
      lecturasArbol += Math.max(0, b.camino.length - nivelesEnCache);
      if (b.hallada) escriturasArbol++;
      else {
        arbol.insertar(k);
        escriturasArbol += 1;
      }
      lsm.escribir(k);
    } else {
      const ausente = r() < (c.ausentes ?? 0);
      const k = ausente
        ? Math.floor(r() * claves) * 2 + 1
        : orden[Math.floor(r() * claves)]!;
      const b = arbol.buscar(k);
      lecturasArbol += Math.max(0, b.camino.length - nivelesEnCache);
      lsm.leer(k);
    }
  }
  const secuencial =
    (lsm.disco - base.disco + (lsm.releidas - base.releidas)) / porPagina;
  const op = (dispersas: number, secuenciales: number) => ({
    dispersas: dispersas / operaciones,
    secuenciales: secuenciales / operaciones,
    total: (dispersas + secuenciales) / operaciones,
  });
  return {
    arbol: op(lecturasArbol + escriturasArbol, 0),
    lsm: op(lsm.abiertos, secuencial),
  };
}

export interface Tick {
  archivos: number;
  frenadas: number;
}

export function medirAtasco(a: {
  ritmo: number;
  compactador: number;
  limite: number;
  ticks: number;
}): Tick[] {
  const out: Tick[] = [];
  let archivos = 4;
  for (let t = 0; t < a.ticks; t++) {
    const hueco = Math.max(0, a.limite + a.compactador - archivos);
    const entran = Math.min(a.ritmo, hueco);
    archivos = Math.max(4, archivos + entran - a.compactador);
    out.push({ archivos, frenadas: a.ritmo - entran });
  }
  return out;
}
