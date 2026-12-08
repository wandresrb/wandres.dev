export interface Pieza {
  id: number;
  valor: number;
}

export interface Nota {
  id: number;
  valor: number;
  lote: number;
  sig: number | null;
}

export interface Tic {
  linea: number;
  cursor?: number;
  desde?: number;
  dice: string;
}

export type Op =
  | { op: "leer"; i: number }
  | { op: "contiene"; x: number }
  | { op: "agregar-inicio"; x: number }
  | { op: "agregar"; x: number }
  | { op: "quitar-primero" }
  | { op: "leer-todos" };

export type Clase = Op["op"];
export type Rep = "casilleros" | "notas";
export type Ganador = Rep | "empate";

export const LOTES_COLUMNAS = 4;
export const LOTES_FILAS = 3;
const ORDEN_LOTES = [4, 2, 9, 7, 0, 11, 5, 3, 8, 10, 1, 6];
export const CAPACIDAD = 8;

export const nombreLote = (lote: number) =>
  `${"ABCD"[lote % LOTES_COLUMNAS]}${Math.floor(lote / LOTES_COLUMNAS) + 1}`;

export function pedidoDe(o: Op) {
  switch (o.op) {
    case "leer":
      return `leer(${o.i})`;
    case "contiene":
      return `contiene(${o.x})`;
    case "agregar-inicio":
      return `agregar_inicio(${o.x})`;
    case "agregar":
      return `agregar(${o.x})`;
    case "quitar-primero":
      return "quitar_primero()";
    case "leer-todos":
      return "leer(i) para cada i";
  }
}

export const CODIGO: Record<Clase, Record<Rep, readonly string[]>> = {
  leer: {
    casilleros: ["función leer(i):", "    devolver a[i]"],
    notas: [
      "función leer(i):",
      "    nodo ← cabeza",
      "    repetir i veces:",
      "        nodo ← nodo.siguiente",
      "    devolver nodo.valor",
    ],
  },
  contiene: {
    casilleros: [
      "función contiene(x):",
      "    para cada casilla en a:",
      "        si casilla = x: devolver sí",
      "    devolver no",
    ],
    notas: [
      "función contiene(x):",
      "    nodo ← cabeza",
      "    mientras haya nodo:",
      "        si nodo.valor = x: devolver sí",
      "        nodo ← nodo.siguiente",
      "    devolver no",
    ],
  },
  "agregar-inicio": {
    casilleros: [
      "función agregar_inicio(x):",
      "    para j desde n − 1 hasta 0, bajando:",
      "        a[j + 1] ← a[j]",
      "    a[0] ← x",
    ],
    notas: [
      "función agregar_inicio(x):",
      "    nota nueva con x, siguiente ← cabeza",
      "    cabeza ← nota nueva",
    ],
  },
  agregar: {
    casilleros: ["función agregar(x):", "    a[n] ← x"],
    notas: [
      "función agregar(x):",
      "    nodo ← cabeza",
      "    repetir n − 1 veces:",
      "        nodo ← nodo.siguiente",
      "    nodo.siguiente ← nota nueva con x",
    ],
  },
  "quitar-primero": {
    casilleros: [
      "función quitar_primero():",
      "    para j desde 1 hasta n − 1:",
      "        a[j − 1] ← a[j]",
    ],
    notas: ["función quitar_primero():", "    cabeza ← cabeza.siguiente"],
  },
  "leer-todos": {
    casilleros: ["para i desde 0 hasta n − 1:", "    leer(i)  # 1 paso"],
    notas: [
      "para i desde 0 hasta n − 1:",
      "    leer(i)  # i saltos desde la cabeza",
    ],
  },
};

type Trabajo = Generator<Tic, string>;

export class Casilleros {
  celdas: (Pieza | null)[];
  n: number;

  constructor(
    valores: readonly number[],
    capacidad: number,
    private readonly nuevoId: () => number,
  ) {
    this.celdas = Array.from({ length: capacidad }, (_, k) =>
      k < valores.length ? { id: nuevoId(), valor: valores[k]! } : null,
    );
    this.n = valores.length;
  }

  private valor(k: number) {
    return this.celdas[k]!.valor;
  }

  *leer(i: number): Trabajo {
    yield {
      linea: 1,
      cursor: i,
      dice: `las casillas van seguidas, así que la ${i} se calcula y se llega directo`,
    };
    return String(this.valor(i));
  }

  *contiene(x: number): Trabajo {
    for (let k = 0; k < this.n; k++) {
      yield {
        linea: 2,
        cursor: k,
        dice: `mira la casilla ${k}: tiene ${this.valor(k)}`,
      };
      if (this.valor(k) === x) return "sí";
    }
    return "no está";
  }

  *agregarInicio(x: number): Trabajo {
    for (let j = this.n - 1; j >= 0; j--) {
      this.celdas[j + 1] = this.celdas[j]!;
      this.celdas[j] = null;
      yield {
        linea: 2,
        cursor: j + 1,
        dice: `corre el ${this.valor(j + 1)} a la casilla ${j + 1}, porque entre dos casillas no cabe nada`,
      };
    }
    this.celdas[0] = { id: this.nuevoId(), valor: x };
    this.n++;
    yield {
      linea: 3,
      cursor: 0,
      dice: `escribe ${x} en el hueco de la casilla 0`,
    };
    return "hecho";
  }

  *agregar(x: number): Trabajo {
    this.celdas[this.n] = { id: this.nuevoId(), valor: x };
    this.n++;
    yield {
      linea: 1,
      cursor: this.n - 1,
      dice: `escribe ${x} en la primera casilla libre`,
    };
    return "hecho";
  }

  *quitarPrimero(): Trabajo {
    const primero = this.valor(0);
    this.celdas[0] = null;
    for (let j = 1; j < this.n; j++) {
      this.celdas[j - 1] = this.celdas[j]!;
      this.celdas[j] = null;
      yield {
        linea: 2,
        cursor: j - 1,
        dice: `corre el ${this.valor(j - 1)} a la casilla ${j - 1}`,
      };
    }
    this.n--;
    return String(primero);
  }

  *leerTodos(): Trabajo {
    for (let i = 0; i < this.n; i++)
      yield {
        linea: 1,
        cursor: i,
        dice: `leer(${i}): directo a la casilla ${i}`,
      };
    return this.celdas.flatMap((c) => (c ? [c.valor] : [])).join(", ");
  }
}

export class Notas {
  notas: Nota[] = [];
  cabeza: number | null = null;

  constructor(
    valores: readonly number[],
    private readonly nuevoId: () => number,
  ) {
    let previa: Nota | undefined;
    for (const v of valores) {
      const nota = this.crear(v, null);
      if (previa) previa.sig = nota.id;
      else this.cabeza = nota.id;
      previa = nota;
    }
  }

  private crear(valor: number, sig: number | null) {
    const ocupados = new Set(this.notas.map((n) => n.lote));
    const lote = ORDEN_LOTES.find((l) => !ocupados.has(l)) ?? this.notas.length;
    const nota = { id: this.nuevoId(), valor, lote, sig };
    this.notas.push(nota);
    return nota;
  }

  nota(id: number) {
    return this.notas.find((n) => n.id === id)!;
  }

  private *saltos(veces: number, linea: number): Generator<Tic, Nota> {
    let n = this.nota(this.cabeza!);
    for (let k = 0; k < veces; k++) {
      const siguiente = this.nota(n.sig!);
      yield {
        linea,
        cursor: siguiente.id,
        desde: n.id,
        dice: `lee la nota del ${n.valor} y salta a ${nombreLote(siguiente.lote)}`,
      };
      n = siguiente;
    }
    return n;
  }

  *leer(i: number): Trabajo {
    const n = yield* this.saltos(i, 3);
    return String(n.valor);
  }

  *contiene(x: number): Trabajo {
    let id = this.cabeza;
    let desde: number | undefined;
    while (id !== null) {
      const n = this.nota(id);
      yield {
        linea: 3,
        cursor: id,
        ...(desde === undefined ? {} : { desde }),
        dice: `llega a ${nombreLote(n.lote)}: la nota tiene ${n.valor}`,
      };
      if (n.valor === x) return "sí";
      desde = id;
      id = n.sig;
    }
    return "no está";
  }

  *agregarInicio(x: number): Trabajo {
    const nueva = this.crear(x, this.cabeza);
    yield {
      linea: 1,
      cursor: nueva.id,
      dice: `escribe una nota en ${nombreLote(nueva.lote)}, que apunta a la primera`,
    };
    this.cabeza = nueva.id;
    yield {
      linea: 2,
      cursor: nueva.id,
      dice: "anota que el inicio ahora es esa nota; nadie más se mueve",
    };
    return "hecho";
  }

  *agregar(x: number): Trabajo {
    const ultima = yield* this.saltos(this.notas.length - 1, 3);
    const nueva = this.crear(x, null);
    ultima.sig = nueva.id;
    yield {
      linea: 4,
      cursor: nueva.id,
      desde: ultima.id,
      dice: `la última nota ahora apunta a ${nombreLote(nueva.lote)}`,
    };
    return "hecho";
  }

  *quitarPrimero(): Trabajo {
    const primera = this.nota(this.cabeza!);
    this.cabeza = primera.sig;
    this.notas = this.notas.filter((n) => n.id !== primera.id);
    yield {
      linea: 1,
      ...(this.cabeza === null ? {} : { cursor: this.cabeza }),
      dice: "anota que el inicio ahora es la segunda nota; nadie más se mueve",
    };
    return String(primera.valor);
  }

  *leerTodos(): Trabajo {
    const valores: number[] = [];
    for (let i = 0; i < this.notas.length; i++) {
      const n = yield* this.saltos(i, 1);
      valores.push(n.valor);
    }
    return valores.join(", ");
  }
}

function trabajo(r: Casilleros | Notas, o: Op): Trabajo {
  switch (o.op) {
    case "leer":
      return r.leer(o.i);
    case "contiene":
      return r.contiene(o.x);
    case "agregar-inicio":
      return r.agregarInicio(o.x);
    case "agregar":
      return r.agregar(o.x);
    case "quitar-primero":
      return r.quitarPrimero();
    case "leer-todos":
      return r.leerTodos();
  }
}

export interface FotoPar {
  celdas: (Pieza | null)[];
  notas: Nota[];
  cabeza: number | null;
}

export interface Lado {
  pasos: number;
  listo: boolean;
  linea?: number;
  cursor?: number;
  desde?: number;
}

export interface TicPar {
  foto: FotoPar;
  a: Lado;
  b: Lado;
  texto: string;
}

export interface Corrida {
  op: Op;
  pasos: TicPar[];
  a: { pasos: number; respuesta: string };
  b: { pasos: number; respuesta: string };
  foto: FotoPar;
}

const lado = (pasos: number, tic: Tic | undefined): Lado => ({
  pasos,
  listo: false,
  ...(tic?.linea === undefined ? {} : { linea: tic.linea }),
  ...(tic?.cursor === undefined ? {} : { cursor: tic.cursor }),
  ...(tic?.desde === undefined ? {} : { desde: tic.desde }),
});

export class Par {
  private siguienteId = 0;
  private readonly nuevoId = () => this.siguienteId++;
  readonly a: Casilleros;
  readonly b: Notas;

  constructor(valores: readonly number[], capacidad = CAPACIDAD) {
    this.a = new Casilleros(valores, capacidad, this.nuevoId);
    this.b = new Notas(valores, this.nuevoId);
  }

  get n() {
    return this.a.n;
  }

  foto(): FotoPar {
    return {
      celdas: this.a.celdas.map((c) => (c ? { ...c } : null)),
      notas: this.b.notas.map((n) => ({ ...n })),
      cabeza: this.b.cabeza,
    };
  }

  ejecutar(op: Op): Corrida {
    const ga = trabajo(this.a, op);
    const gb = trabajo(this.b, op);
    const pasos: TicPar[] = [];
    let ra = ga.next();
    let rb = gb.next();
    let cuentaA = 0;
    let cuentaB = 0;
    let ticA: Tic | undefined;
    let ticB: Tic | undefined;
    while (!ra.done || !rb.done) {
      const decir: string[] = [];
      if (!ra.done) {
        cuentaA++;
        ticA = ra.value;
        decir.push(`Casilleros: ${ticA.dice}.`);
      } else decir.push("Los casilleros ya terminaron.");
      if (!rb.done) {
        cuentaB++;
        ticB = rb.value;
        decir.push(`Notas: ${ticB.dice}.`);
      } else decir.push("Las notas ya terminaron.");
      const tic: TicPar = {
        foto: this.foto(),
        a: lado(cuentaA, ticA),
        b: lado(cuentaB, ticB),
        texto: decir.join(" "),
      };
      if (!ra.done) ra = ga.next();
      if (!rb.done) rb = gb.next();
      tic.a.listo = Boolean(ra.done);
      tic.b.listo = Boolean(rb.done);
      pasos.push(tic);
    }
    return {
      op,
      pasos,
      a: { pasos: cuentaA, respuesta: ra.value },
      b: { pasos: cuentaB, respuesta: rb.value },
      foto: this.foto(),
    };
  }
}

export const ganador = (a: number, b: number): Ganador =>
  a === b ? "empate" : a < b ? "casilleros" : "notas";

export function medirPar(n: number, op: Op) {
  const par = new Par(
    Array.from({ length: n }, (_, k) => k),
    n + 1,
  );
  const r = par.ejecutar(op);
  return { a: r.a.pasos, b: r.b.pasos };
}

export type NombreConjunto = "sinOrden" | "ordenado" | "hash";
export type OpConjunto = "contiene" | "anadir";

export interface TicConjunto {
  mira?: number;
  cajon?: number;
  dice: string;
}

type TrabajoConjunto = Generator<TicConjunto, boolean>;

interface Representacion {
  contiene(x: number): TrabajoConjunto;
  anadir(x: number): TrabajoConjunto;
}

function aFondo(g: TrabajoConjunto) {
  let r = g.next();
  let pasos = 0;
  while (!r.done) {
    pasos++;
    r = g.next();
  }
  return { respuesta: r.value, pasos };
}

abstract class Base implements Representacion {
  abstract contiene(x: number): TrabajoConjunto;
  abstract anadir(x: number): TrabajoConjunto;
  abstract total(): number;
  preguntar(x: number) {
    return aFondo(this.contiene(x)).respuesta;
  }
  poner(x: number) {
    aFondo(this.anadir(x));
  }
  contar(g: TrabajoConjunto) {
    return aFondo(g).pasos;
  }
}

export class SinOrden extends Base {
  vals: number[];
  constructor(valores: readonly number[]) {
    super();
    this.vals = [...valores];
  }
  total() {
    return this.vals.length;
  }
  *contiene(x: number): TrabajoConjunto {
    for (const v of this.vals) {
      yield { mira: v, dice: `mira el ${v}` };
      if (v === x) return true;
    }
    return false;
  }
  *anadir(x: number): TrabajoConjunto {
    if (yield* this.contiene(x)) return false;
    this.vals.push(x);
    yield { mira: x, dice: `lo pone al final` };
    return true;
  }
}

export class Ordenado extends Base {
  vals: (number | null)[];
  constructor(valores: readonly number[]) {
    super();
    this.vals = [...valores].sort((a, b) => a - b);
  }
  total() {
    return this.vals.length;
  }
  private *lugar(x: number): Generator<TicConjunto, number> {
    let lo = 0;
    let hi = this.vals.length;
    while (lo < hi) {
      const mid = Math.floor((lo + hi) / 2);
      const v = this.vals[mid]!;
      yield { mira: v, dice: `mira el del medio, ${v}, y descarta una mitad` };
      if (v === x) return mid;
      if (v < x) lo = mid + 1;
      else hi = mid;
    }
    return lo;
  }
  *contiene(x: number): TrabajoConjunto {
    const k = yield* this.lugar(x);
    return this.vals[k] === x;
  }
  *anadir(x: number): TrabajoConjunto {
    const k = yield* this.lugar(x);
    if (this.vals[k] === x) return false;
    this.vals.push(null);
    for (let j = this.vals.length - 1; j > k; j--) {
      this.vals[j] = this.vals[j - 1]!;
      this.vals[j - 1] = null;
      yield {
        mira: this.vals[j]!,
        dice: `corre el ${this.vals[j]} para abrir sitio`,
      };
    }
    this.vals[k] = x;
    yield { mira: x, dice: `escribe ${x} en su sitio` };
    return true;
  }
}

const resto = (x: number, m: number) => ((x % m) + m) % m;

export class ConHash extends Base {
  cajones: number[][];
  constructor(
    valores: readonly number[],
    readonly m: number,
  ) {
    super();
    this.cajones = Array.from({ length: m }, () => []);
    for (const v of valores) this.cajones[resto(v, m)]!.push(v);
  }
  total() {
    return this.cajones.flat().length;
  }
  *contiene(x: number): TrabajoConjunto {
    const c = resto(x, this.m);
    const dice = `${x} entre ${this.m} deja resto ${c}: cajón ${c}`;
    const cajon = this.cajones[c]!;
    if (!cajon.length) yield { cajon: c, dice: `${dice}, vacío` };
    for (const v of cajon) {
      yield { cajon: c, mira: v, dice: `${dice}, y mira el ${v}` };
      if (v === x) return true;
    }
    return false;
  }
  *anadir(x: number): TrabajoConjunto {
    if (yield* this.contiene(x)) return false;
    const c = resto(x, this.m);
    this.cajones[c]!.push(x);
    yield { cajon: c, mira: x, dice: `guarda ${x} en el cajón ${c}` };
    return true;
  }
}

export interface FotoConjunto {
  sinOrden: number[];
  ordenado: (number | null)[];
  hash: number[][];
}

export interface PasoConjuntoCrudo {
  foto: FotoConjunto;
  miras: Partial<Record<NombreConjunto, TicConjunto>>;
  cuentas: Record<NombreConjunto, number>;
  texto: string;
}

export const M_CONJUNTO = 7;

const NOMBRES: readonly NombreConjunto[] = ["sinOrden", "ordenado", "hash"];
const TITULO: Record<NombreConjunto, string> = {
  sinOrden: "Sin orden",
  ordenado: "Ordenado",
  hash: "Con cajones",
};

export function correrConjunto(
  valores: Record<NombreConjunto, readonly number[]>,
  op: OpConjunto,
  x: number,
) {
  const sinOrden = new SinOrden(valores.sinOrden);
  const ordenado = new Ordenado(valores.ordenado);
  const hash = new ConHash(valores.hash, M_CONJUNTO);
  const reps = { sinOrden, ordenado, hash };
  const trabajos = Object.fromEntries(
    NOMBRES.map((k) => [k, reps[k][op](x)]),
  ) as Record<NombreConjunto, TrabajoConjunto>;
  const cuentas: Record<NombreConjunto, number> = {
    sinOrden: 0,
    ordenado: 0,
    hash: 0,
  };
  const pasos: PasoConjuntoCrudo[] = [];
  const estado = Object.fromEntries(
    NOMBRES.map((k) => [k, trabajos[k].next()]),
  ) as Record<NombreConjunto, IteratorResult<TicConjunto, boolean>>;
  while (NOMBRES.some((k) => !estado[k].done)) {
    const miras: PasoConjuntoCrudo["miras"] = {};
    const decir: string[] = [];
    for (const k of NOMBRES) {
      const e = estado[k];
      if (e.done) continue;
      cuentas[k]++;
      miras[k] = e.value;
      decir.push(`${TITULO[k]}: ${e.value.dice}.`);
    }
    pasos.push({
      foto: {
        sinOrden: [...sinOrden.vals],
        ordenado: [...ordenado.vals],
        hash: hash.cajones.map((c) => [...c]),
      },
      miras,
      cuentas: { ...cuentas },
      texto: decir.join(" "),
    });
    for (const k of NOMBRES)
      if (!estado[k].done) estado[k] = trabajos[k].next();
  }
  return {
    pasos,
    cuentas,
    respuesta: estado.sinOrden.value as boolean,
    foto: {
      sinOrden: [...sinOrden.vals],
      ordenado: [...ordenado.vals],
      hash: hash.cajones.map((c) => [...c]),
    } satisfies FotoConjunto,
  };
}

function identificadores(n: number) {
  const vistos = new Set<number>();
  let s = 12_345;
  while (vistos.size < n) {
    s = (s * 1_103_515_245 + 12_345) % 2_147_483_648;
    vistos.add((s % 500_000) * 2);
  }
  return [...vistos];
}

const dosDecimales = (v: number) => Math.round(v * 100) / 100;

export function medirConjuntos(n: number) {
  const ids = identificadores(n);
  const sinOrden = new SinOrden(ids);
  const ordenado = new Ordenado(ids);
  const hash = new ConHash(ids, n);
  const ausentes = Array.from({ length: n }, (_, k) => ids[k]! + 1);
  const media = (f: (x: number) => number) =>
    dosDecimales(ausentes.reduce((s, x) => s + f(x), 0) / n);
  return {
    sinOrden: {
      contiene: sinOrden.contar(sinOrden.contiene(1)),
      anadir: new SinOrden(ids).contar(new SinOrden(ids).anadir(1)),
    },
    ordenado: {
      contiene: Math.max(
        ...ausentes.map((x) => ordenado.contar(ordenado.contiene(x))),
      ),
      anadir: new Ordenado(ids).contar(new Ordenado(ids).anadir(-1)),
    },
    hash: {
      contiene: media((x) => hash.contar(hash.contiene(x))),
      anadir: dosDecimales(media((x) => hash.contar(hash.contiene(x))) + 1),
    },
  };
}

export const SITIOS = 100;

export const sitiosDeUso = (directos: boolean) =>
  Array.from({ length: SITIOS }, () =>
    directos ? "borrar(mensajes[0])" : "quitar_primero()",
  );

export const sitiosATocar = (sitios: readonly string[]) =>
  sitios.filter((s) => s.includes("[")).length;
