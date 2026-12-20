import { ArbolB, rangoEnB } from "./b-tree";
import { azar, barajar, type Medida } from "./busqueda-tipos";
import { ListaContada } from "./costo-lista";
import { ArrayOrdenado } from "./diccionario-ordenado";
import { Heap } from "./heap";
import { ConHash, SinOrden } from "./interfaz-y-costo";

export const OPERACIONES = [
  "buscar",
  "insertar",
  "borrar",
  "minimo",
  "enOrden",
] as const;
export type Op = (typeof OPERACIONES)[number];

export const NOMBRE_OP: Record<Op, string> = {
  buscar: "Buscar una clave",
  insertar: "Insertar",
  borrar: "Borrar una clave",
  minimo: "Sacar el mínimo",
  enOrden: "Recorrer en orden",
};

export const LETRA_OP: Record<Op, string> = {
  buscar: "B",
  insertar: "I",
  borrar: "X",
  minimo: "M",
  enOrden: "R",
};

export interface Perfil extends Record<Op, number> {
  n: number;
}

export const ESTRUCTURAS = [
  "array",
  "ordenado",
  "lista",
  "hash",
  "arbol",
  "heap",
] as const;
export type Estructura = (typeof ESTRUCTURAS)[number];
export type EstructuraCarga = Estructura | "hash+arbol";

export const NOMBRE: Record<EstructuraCarga, string> = {
  array: "array",
  ordenado: "ordenado",
  lista: "lista",
  hash: "hash",
  arbol: "árbol",
  heap: "heap",
  "hash+arbol": "hash + árbol",
};

export const NOMBRE_LARGO: Record<EstructuraCarga, string> = {
  array: "array sin orden",
  ordenado: "array ordenado",
  lista: "lista enlazada",
  hash: "tabla hash",
  arbol: "árbol balanceado",
  heap: "heap",
  "hash+arbol": "tabla hash más árbol",
};

export interface Contada {
  readonly ops: number;
  buscar(x: number): boolean;
  insertar(x: number): void;
  borrar(x: number): boolean;
  verMinimo(): number | undefined;
  sacarMinimo(): number | undefined;
  enOrden(): number[];
  rango(desde: number, hasta: number): number[];
}

function ordenar(valores: readonly number[], contar: () => void) {
  return [...valores].sort((a, b) => {
    contar();
    return a - b;
  });
}

function menorDe(valores: readonly number[]) {
  let mejor = 0;
  for (let i = 1; i < valores.length; i++)
    if (valores[i]! < valores[mejor]!) mejor = i;
  return mejor;
}

class EnArray implements Contada {
  private readonly s: SinOrden;
  ops = 0;
  constructor(iniciales: readonly number[]) {
    this.s = new SinOrden(iniciales);
  }
  private lugar(x: number) {
    const pasos = this.s.contar(this.s.contiene(x));
    this.ops += pasos;
    return this.s.vals[pasos - 1] === x ? pasos - 1 : -1;
  }
  private quitar(i: number) {
    const v = this.s.vals;
    v[i] = v.at(-1)!;
    v.pop();
    this.ops++;
  }
  buscar(x: number) {
    return this.lugar(x) >= 0;
  }
  insertar(x: number) {
    this.s.vals.push(x);
    this.ops++;
  }
  borrar(x: number) {
    const i = this.lugar(x);
    if (i >= 0) this.quitar(i);
    return i >= 0;
  }
  verMinimo() {
    this.ops += this.s.vals.length;
    return this.s.vals[menorDe(this.s.vals)];
  }
  sacarMinimo() {
    this.ops += this.s.vals.length;
    const i = menorDe(this.s.vals);
    const x = this.s.vals[i];
    if (x !== undefined) this.quitar(i);
    return x;
  }
  enOrden() {
    return ordenar(this.s.vals, () => this.ops++);
  }
  rango(desde: number, hasta: number) {
    this.ops += this.s.vals.length;
    return this.s.vals.filter((v) => v >= desde && v <= hasta);
  }
}

class EnOrdenado implements Contada {
  private readonly a: ArrayOrdenado;
  ops = 0;
  constructor(iniciales: readonly number[], capacidad: number) {
    this.a = new ArrayOrdenado(
      capacidad,
      [...iniciales].sort((a, b) => a - b),
    );
  }
  buscar(x: number) {
    const { pos, comparaciones } = this.a.primera(x);
    this.ops += comparaciones;
    return pos < this.a.n && this.a.valores()[pos] === x;
  }
  insertar(x: number) {
    const h = this.a.insertar(x);
    this.ops += h.comparaciones + h.movidos + 1;
  }
  borrar(x: number) {
    const h = this.a.borrar(x);
    if (!h) return false;
    this.ops += h.comparaciones + h.movidos + 1;
    return true;
  }
  verMinimo() {
    this.ops++;
    return this.a.valores()[0];
  }
  sacarMinimo() {
    const x = this.a.valores()[0];
    if (x !== undefined) this.borrar(x);
    return x;
  }
  enOrden() {
    this.ops += this.a.n;
    return Array.from(this.a.valores());
  }
  rango(desde: number, hasta: number) {
    const { pos, comparaciones } = this.a.primera(desde);
    this.ops += comparaciones;
    const out: number[] = [];
    const v = this.a.valores();
    for (let i = pos; i < this.a.n && v[i]! <= hasta; i++) {
      out.push(v[i]!);
      this.ops++;
    }
    return out;
  }
}

class EnLista implements Contada {
  private readonly l = new ListaContada(0);
  constructor(iniciales: readonly number[]) {
    for (const x of iniciales) this.insertar(x);
    this.l.ops = 0;
  }
  get ops() {
    return this.l.ops;
  }
  private hallar(x: number) {
    for (let n = this.l.cabeza; n; n = n.siguiente) {
      this.l.ops++;
      if (n.valor === x) return n;
    }
    return undefined;
  }
  private menor() {
    let mejor = this.l.cabeza;
    for (let n = this.l.cabeza; n; n = n.siguiente) {
      this.l.ops++;
      if (n.valor < mejor!.valor) mejor = n;
    }
    return mejor ?? undefined;
  }
  private quitar(n: NonNullable<ListaContada["cabeza"]>) {
    const l = this.l;
    if (n === l.cabeza) {
      l.quitarInicio();
      if (!l.cabeza) l.cola = null;
    } else if (n === l.cola) l.quitarUltimoDoble();
    else l.borrarDoble(n);
  }
  buscar(x: number) {
    return this.hallar(x) !== undefined;
  }
  insertar(x: number) {
    this.l.alInicio(x);
    this.l.cola ??= this.l.cabeza;
  }
  borrar(x: number) {
    const n = this.hallar(x);
    if (n) this.quitar(n);
    return n !== undefined;
  }
  verMinimo() {
    return this.menor()?.valor;
  }
  sacarMinimo() {
    const n = this.menor();
    if (n) this.quitar(n);
    return n?.valor;
  }
  enOrden() {
    const v = this.l.valores();
    this.l.ops += v.length;
    return ordenar(v, () => this.l.ops++);
  }
  rango(desde: number, hasta: number) {
    const v = this.l.valores();
    this.l.ops += v.length;
    return v.filter((x) => x >= desde && x <= hasta);
  }
}

const UMBRAL = 0.75;

class EnHash implements Contada {
  private t: ConHash;
  private total: number;
  ops = 0;
  constructor(iniciales: readonly number[]) {
    let m = 8;
    while (iniciales.length / m > UMBRAL) m *= 2;
    this.t = new ConHash(iniciales, m);
    this.total = iniciales.length;
  }
  private cajon(x: number) {
    return this.t.cajones[x % this.t.m]!;
  }
  private crecer() {
    const todas = this.t.cajones.flat();
    this.ops += todas.length;
    this.t = new ConHash(todas, this.t.m * 2);
  }
  private todas() {
    this.ops += this.t.m + this.total;
    return this.t.cajones.flat();
  }
  private soltar(x: number) {
    const c = this.cajon(x);
    c.splice(c.indexOf(x), 1);
    this.total--;
    this.ops++;
  }
  buscar(x: number) {
    this.ops += this.t.contar(this.t.contiene(x));
    return this.cajon(x).includes(x);
  }
  insertar(x: number) {
    if ((this.total + 1) / this.t.m > UMBRAL) this.crecer();
    this.ops += this.t.contar(this.t.anadir(x));
    this.total++;
  }
  borrar(x: number) {
    const esta = this.buscar(x);
    if (esta) this.soltar(x);
    return esta;
  }
  verMinimo() {
    const v = this.todas();
    return v[menorDe(v)];
  }
  sacarMinimo() {
    const v = this.todas();
    const x = v[menorDe(v)];
    if (x !== undefined) this.soltar(x);
    return x;
  }
  enOrden() {
    return ordenar(this.todas(), () => this.ops++);
  }
  rango(desde: number, hasta: number) {
    return this.todas().filter((x) => x >= desde && x <= hasta);
  }
}

const CLAVES_POR_NODO = 3;

class EnArbol implements Contada {
  private readonly a: ArbolB;
  private extra = 0;
  constructor(iniciales: readonly number[]) {
    this.a = ArbolB.desde(CLAVES_POR_NODO, iniciales);
  }
  get ops() {
    return this.extra + this.a.comparaciones + this.a.escrituras;
  }
  comprobar() {
    return this.a.comprobar();
  }
  buscar(x: number) {
    return this.a.buscar(x).hallada;
  }
  insertar(x: number) {
    this.a.insertar(x);
  }
  borrar(x: number) {
    return this.a.borrar(x);
  }
  verMinimo() {
    let n = this.a.nodo(this.a.raiz);
    this.extra++;
    while (n.hijos.length) {
      n = this.a.nodo(n.hijos[0]!);
      this.extra++;
    }
    return n.claves[0];
  }
  sacarMinimo() {
    const x = this.verMinimo();
    if (x !== undefined) this.a.borrar(x);
    return x;
  }
  enOrden() {
    const v = this.a.enOrden();
    this.extra += v.length;
    return v;
  }
  rango(desde: number, hasta: number) {
    const { lecturas, claves } = rangoEnB(this.a, desde, hasta);
    this.extra += lecturas.length + claves.length;
    return claves;
  }
}

class EnHeap implements Contada {
  private readonly h = new Heap({ mudo: true });
  private extra = 0;
  private base = 0;
  constructor(iniciales: readonly number[]) {
    for (const x of iniciales) this.h.push(x);
    this.base = this.h.comparaciones + this.h.intercambios;
  }
  get ops() {
    return this.extra + this.h.comparaciones + this.h.intercambios - this.base;
  }
  private lugar(x: number) {
    const i = this.h.a.findIndex((p) => p!.valor === x);
    this.extra += i < 0 ? this.h.n : i + 1;
    return i;
  }
  buscar(x: number) {
    return this.lugar(x) >= 0;
  }
  insertar(x: number) {
    this.h.push(x);
    this.extra++;
  }
  borrar(x: number) {
    const i = this.lugar(x);
    if (i < 0) return false;
    const ultimo = this.h.a.pop()!;
    if (i < this.h.n) {
      this.h.a[i] = ultimo;
      this.h.subir(this.h.bajar(i));
    }
    this.extra++;
    return true;
  }
  verMinimo() {
    this.extra++;
    return this.h.a[0]?.valor;
  }
  sacarMinimo() {
    const x = this.verMinimo();
    if (x !== undefined) this.h.pop();
    return x;
  }
  enOrden() {
    const copia = new Heap({ mudo: true, valores: this.h.valores() });
    const out: number[] = [];
    while (copia.n) {
      out.push(copia.a[0]!.valor);
      copia.pop();
    }
    this.extra += copia.comparaciones + copia.intercambios + out.length;
    return out;
  }
  rango(desde: number, hasta: number) {
    const v = this.h.valores();
    this.extra += v.length;
    return v.filter((x) => x >= desde && x <= hasta).sort((a, b) => a - b);
  }
}

class EnDos implements Contada {
  readonly hash: EnHash;
  readonly arbol: EnArbol;
  constructor(iniciales: readonly number[]) {
    this.hash = new EnHash(iniciales);
    this.arbol = new EnArbol(iniciales);
  }
  get ops() {
    return this.hash.ops + this.arbol.ops;
  }
  buscar(x: number) {
    return this.hash.buscar(x);
  }
  insertar(x: number) {
    this.hash.insertar(x);
    this.arbol.insertar(x);
  }
  borrar(x: number) {
    this.arbol.borrar(x);
    return this.hash.borrar(x);
  }
  verMinimo() {
    return this.arbol.verMinimo();
  }
  sacarMinimo() {
    const x = this.arbol.sacarMinimo();
    if (x !== undefined) this.hash.borrar(x);
    return x;
  }
  enOrden() {
    return this.arbol.enOrden();
  }
  rango(desde: number, hasta: number) {
    return this.arbol.rango(desde, hasta);
  }
}

export function crear(
  e: EstructuraCarga,
  iniciales: readonly number[],
  capacidad: number,
): Contada {
  switch (e) {
    case "array":
      return new EnArray(iniciales);
    case "ordenado":
      return new EnOrdenado(iniciales, capacidad);
    case "lista":
      return new EnLista(iniciales);
    case "hash":
      return new EnHash(iniciales);
    case "arbol":
      return new EnArbol(iniciales);
    case "heap":
      return new EnHeap(iniciales);
    case "hash+arbol":
      return new EnDos(iniciales);
  }
}

export interface Accion {
  op: Op;
  clave?: number;
}

export interface Carga {
  iniciales: number[];
  acciones: Accion[];
  capacidad: number;
}

const separar = (k: number) => k * 3 + 1;

export function generarCarga(p: Perfil, semilla = 7): Carga {
  const claves = barajar(p.n + p.insertar + 1, semilla).map(separar);
  const iniciales = claves.slice(0, p.n);
  const nuevas = claves.slice(p.n);
  const turnos = OPERACIONES.flatMap((op) =>
    Array.from({ length: p[op] }, () => op),
  );
  const r = azar(semilla + 1);
  for (let i = turnos.length - 1; i > 0; i--) {
    const j = Math.floor(r() * (i + 1));
    [turnos[i], turnos[j]] = [turnos[j]!, turnos[i]!];
  }
  const capacidad = p.n + p.insertar + 1;
  const vivas = new ArrayOrdenado(
    capacidad,
    [...iniciales].sort((a, b) => a - b),
  );
  const alguna = () => vivas.valores()[Math.floor(r() * vivas.n)]!;
  const acciones: Accion[] = [];
  for (const op of turnos) {
    if (op === "insertar") {
      const clave = nuevas.pop()!;
      vivas.insertar(clave);
      acciones.push({ op, clave });
    } else if (op === "enOrden") acciones.push({ op });
    else if (vivas.n === 0) continue;
    else if (op === "buscar") acciones.push({ op, clave: alguna() });
    else if (op === "borrar") {
      const clave = alguna();
      vivas.borrar(clave);
      acciones.push({ op, clave });
    } else {
      vivas.borrar(vivas.valores()[0]!);
      acciones.push({ op });
    }
  }
  return { iniciales, acciones, capacidad };
}

export const MUESTRAS = 20;

export interface Corrida {
  estructura: EstructuraCarga;
  total: number;
  porOp: Record<Op, number>;
  peor: number;
  peorOp: Op | undefined;
  serie: number[];
  final: number[];
  halladas: number;
}

export function correr(e: EstructuraCarga, carga: Carga): Corrida {
  const s = crear(e, carga.iniciales, carga.capacidad);
  const inicio = s.ops;
  const porOp = { buscar: 0, insertar: 0, borrar: 0, minimo: 0, enOrden: 0 };
  let peor = 0;
  let peorOp: Op | undefined;
  let halladas = 0;
  const serie: number[] = [];
  const cada = Math.max(1, carga.acciones.length / MUESTRAS);
  carga.acciones.forEach((a, i) => {
    const antes = s.ops;
    if (a.op === "buscar") halladas += s.buscar(a.clave!) ? 1 : 0;
    else if (a.op === "insertar") s.insertar(a.clave!);
    else if (a.op === "borrar") s.borrar(a.clave!);
    else if (a.op === "minimo") s.sacarMinimo();
    else s.enOrden();
    const costo = s.ops - antes;
    porOp[a.op] += costo;
    if (costo > peor) {
      peor = costo;
      peorOp = a.op;
    }
    if (serie.length < Math.floor((i + 1) / cada)) serie.push(s.ops - inicio);
  });
  while (serie.length < MUESTRAS) serie.push(s.ops - inicio);
  const total = s.ops - inicio;
  return {
    estructura: e,
    total,
    porOp,
    peor,
    peorOp,
    serie,
    final: s.enOrden(),
    halladas,
  };
}

export interface Resultado {
  perfil: Perfil;
  cinta: Op[];
  acciones: number;
  corridas: Corrida[];
}

const HECHAS = new Map<string, Resultado>();

export function ejecutar(
  p: Perfil,
  estructuras: readonly EstructuraCarga[] = ESTRUCTURAS,
): Resultado {
  const clave = `${JSON.stringify(p)}/${estructuras.join()}`;
  const hecha = HECHAS.get(clave);
  if (hecha) return hecha;
  const carga = generarCarga(p);
  const corridas = estructuras
    .map((e) => correr(e, carga))
    .sort((a, b) => a.total - b.total);
  const r: Resultado = {
    perfil: p,
    cinta: carga.acciones.slice(0, 96).map((a) => a.op),
    acciones: carga.acciones.length,
    corridas,
  };
  HECHAS.set(clave, r);
  return r;
}

export const corridaDe = (r: Resultado, e: EstructuraCarga) =>
  r.corridas.find((c) => c.estructura === e)!;

export const ganadora = (r: Resultado) => r.corridas[0]!.estructura;

export function medidaRanking(
  r: Resultado,
  avance = 1,
  criterio: "total" | "peor" = "total",
): Medida {
  const orden =
    criterio === "total"
      ? r.corridas
      : [...r.corridas].sort((a, b) => a.peor - b.peor);
  const k = Math.min(MUESTRAS, Math.max(1, Math.round(avance * MUESTRAS))) - 1;
  const valor = (c: Corrida) => (criterio === "peor" ? c.peor : c.serie[k]!);
  return {
    forma: "barras",
    eje: orden.map((c) => NOMBRE[c.estructura]),
    ejeNombre:
      criterio === "peor"
        ? "peor operación suelta, de menor a mayor"
        : "pasos contados, de menos a más",
    series: [
      {
        nombre: "La mejor",
        valores: orden.map((c, i) => (i === 0 ? valor(c) : null)),
        foco: true,
      },
      {
        nombre: "El resto",
        valores: orden.map((c, i) => (i === 0 ? null : valor(c))),
      },
    ],
  };
}

export interface FilaCostos {
  estructura: Estructura;
  buscar: number;
  insertar: number;
  borrar: number;
  minimo: number;
  rango: number;
}

const VECES = 40;
const ANCHO_RANGO = 10;
const COSTOS = new Map<number, FilaCostos[]>();

export function medirCostos(n: number): FilaCostos[] {
  const hecha = COSTOS.get(n);
  if (hecha) return hecha;
  const claves = barajar(n + VECES, 3).map(separar);
  const iniciales = claves.slice(0, n);
  const nuevas = claves.slice(n);
  const r = azar(5);
  const algunas = Array.from(
    { length: VECES },
    () => iniciales[Math.floor(r() * n)]!,
  );
  const distintas = [...new Set(algunas)];
  const fila = (estructura: Estructura): FilaCostos => {
    const s = crear(estructura, iniciales, n + VECES + 1);
    const medir = (f: (i: number) => unknown, veces: number) => {
      const antes = s.ops;
      for (let i = 0; i < veces; i++) f(i);
      return Math.max(1, Math.round((s.ops - antes) / veces));
    };
    const minimo = medir(() => s.verMinimo(), VECES);
    const rango = medir((i) => {
      const a = algunas[i]!;
      return s.rango(a, a + ANCHO_RANGO * 3);
    }, VECES);
    const buscar = medir((i) => s.buscar(algunas[i]!), VECES);
    const insertar = medir((i) => s.insertar(nuevas[i]!), VECES);
    const borrar = medir((i) => s.borrar(distintas[i]!), distintas.length);
    return { estructura, buscar, insertar, borrar, minimo, rango };
  };
  const filas = ESTRUCTURAS.map(fila);
  COSTOS.set(n, filas);
  return filas;
}
