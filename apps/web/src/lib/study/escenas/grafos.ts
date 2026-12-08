export type Par = readonly [number, number];
export const claveArista = (u: number, v: number) => `${u}-${v}`;

export interface Busqueda {
  leidas: Par[];
  encontrada: boolean;
}

export class Lista {
  readonly g: number[][];

  constructor(readonly V: number) {
    this.g = Array.from({ length: V }, () => []);
  }

  agregar(u: number, v: number) {
    this.g[u]!.push(v);
  }

  buscar(u: number, v: number): Busqueda {
    const leidas: Par[] = [];
    for (const [k, w] of this.g[u]!.entries()) {
      leidas.push([u, k]);
      if (w === v) return { leidas, encontrada: true };
    }
    return { leidas, encontrada: false };
  }

  quitar(u: number, v: number) {
    const b = this.buscar(u, v);
    if (b.encontrada) this.g[u]!.splice(b.leidas.at(-1)![1], 1);
    return b;
  }

  vecinos(u: number): Par[] {
    return this.g[u]!.map((_, k) => [u, k] as const);
  }

  todas(): Par[] {
    return this.g.flatMap((_, u) => this.vecinos(u));
  }
}

export class Matriz {
  readonly m: number[][];

  constructor(readonly V: number) {
    this.m = Array.from({ length: V }, () => new Array<number>(V).fill(0));
  }

  poner(u: number, v: number, valor = 1) {
    this.m[u]![v] = valor;
  }

  fila(u: number): Par[] {
    return this.m[u]!.map((_, v) => [u, v] as const);
  }

  columna(v: number): Par[] {
    return this.m.map((_, u) => [u, v] as const);
  }

  todas(): Par[] {
    return this.m.flatMap((_, u) => this.fila(u));
  }

  cuadrado(): number[][] {
    const { m, V } = this;
    return m.map((fila) =>
      m.map((_, v) => {
        let suma = 0;
        for (let k = 0; k < V; k++) suma += fila[k]! * m[k]![v]!;
        return suma;
      }),
    );
  }
}

export interface Colocado {
  u: number;
  v: number;
  pos: number;
  libre: number[];
}

export interface Traza {
  conteo: number[];
  sumas: number[][];
  colocados: Colocado[];
}

export interface Insercion {
  pos: number;
  movidos: number;
  cambiados: number;
}

export class Csr {
  constructor(
    public inicio: number[],
    public destinos: number[],
  ) {}

  static desde(g: readonly (readonly number[])[]) {
    const inicio = [0];
    for (const l of g) inicio.push(inicio.at(-1)! + l.length);
    return new Csr(inicio, g.flat());
  }

  static construir(V: number, aristas: readonly Par[]) {
    const conteo = new Array<number>(V).fill(0);
    for (const [u] of aristas) conteo[u]!++;
    const inicio = [0];
    const sumas = [[0]];
    for (const c of conteo) {
      inicio.push(inicio.at(-1)! + c);
      sumas.push([...inicio]);
    }
    const libre = inicio.slice(0, V);
    const destinos = new Array<number>(aristas.length).fill(0);
    const colocados: Colocado[] = [];
    for (const [u, v] of aristas) {
      const pos = libre[u]!++;
      destinos[pos] = v;
      colocados.push({ u, v, pos, libre: [...libre] });
    }
    const traza: Traza = { conteo, sumas, colocados };
    return { csr: new Csr(inicio, destinos), traza };
  }

  rango(u: number): Par {
    return [this.inicio[u]!, this.inicio[u + 1]!];
  }

  posiciones(u: number) {
    const [a, b] = this.rango(u);
    return Array.from({ length: Math.max(0, b - a) }, (_, k) => a + k);
  }

  vecinosDe(u: number) {
    return this.posiciones(u).map((p) => this.destinos[p]!);
  }

  buscar(u: number, v: number) {
    const leidas: number[] = [];
    for (const p of this.posiciones(u)) {
      leidas.push(p);
      if (this.destinos[p] === v) return { leidas, encontrada: true };
    }
    return { leidas, encontrada: false };
  }

  insertar(u: number, v: number, actualizar = true): Insercion {
    const pos = this.inicio[u + 1]!;
    const movidos = this.destinos.length - pos;
    this.destinos.splice(pos, 0, v);
    if (actualizar)
      for (let k = u + 1; k < this.inicio.length; k++) this.inicio[k]!++;
    return {
      pos,
      movidos,
      cambiados: actualizar ? this.inicio.length - u - 1 : 0,
    };
  }

  quitar(u: number, v: number) {
    const b = this.buscar(u, v);
    if (!b.encontrada) return;
    this.destinos.splice(b.leidas.at(-1)!, 1);
    for (let k = u + 1; k < this.inicio.length; k++) this.inicio[k]!--;
  }
}

export interface Arista {
  u: number;
  v: number;
  peso?: number;
}

export interface Foto {
  V: number;
  dirigido: boolean;
  aristas: readonly Arista[];
  lista: readonly (readonly number[])[];
  matriz: readonly (readonly number[])[];
  inicio: readonly number[];
  destinos: readonly number[];
  entrantes?: readonly (readonly number[])[];
  cuadrado?: readonly (readonly number[])[];
  pesos?: Readonly<Record<string, number>>;
  vacio?: string;
}

export interface OpcionesRed {
  unaEntrada?: boolean;
  sinInicio?: boolean;
}

export class Red {
  aristas: Arista[] = [];
  lista: Lista;
  matriz: Matriz;
  csr: Csr;

  constructor(
    readonly V: number,
    readonly dirigido: boolean,
    readonly opciones: OpcionesRed = {},
  ) {
    this.lista = new Lista(V);
    this.matriz = new Matriz(V);
    this.csr = Csr.desde(this.lista.g);
  }

  get E() {
    return this.aristas.length;
  }

  private normal(u: number, v: number): Par {
    return this.dirigido || u < v ? [u, v] : [v, u];
  }

  existe(u: number, v: number) {
    return this.matriz.m[u]![v] !== 0;
  }

  cargar(aristas: readonly Par[]) {
    for (const [u, v] of aristas) {
      const [a, b] = this.normal(u, v);
      this.aristas.push({ u: a, v: b });
      this.lista.agregar(u, v);
      this.matriz.poner(u, v);
      if (this.dirigido) continue;
      this.lista.agregar(v, u);
      this.matriz.poner(v, u);
    }
    this.csr = Csr.desde(this.lista.g);
    return this;
  }

  agregar(u: number, v: number): Insercion | undefined {
    if (u === v || this.existe(u, v)) return undefined;
    const [a, b] = this.normal(u, v);
    this.aristas.push({ u: a, v: b });
    const actualizar = !this.opciones.sinInicio;
    this.lista.agregar(u, v);
    this.matriz.poner(u, v);
    const hecho = this.csr.insertar(u, v, actualizar);
    if (this.dirigido) return hecho;
    if (!this.opciones.unaEntrada) this.lista.agregar(v, u);
    this.matriz.poner(v, u);
    const otro = this.csr.insertar(v, u, actualizar);
    return {
      pos: hecho.pos,
      movidos: hecho.movidos + otro.movidos,
      cambiados: hecho.cambiados + otro.cambiados,
    };
  }

  quitar(u: number, v: number) {
    if (!this.existe(u, v)) return false;
    const [a, b] = this.normal(u, v);
    this.aristas = this.aristas.filter((e) => e.u !== a || e.v !== b);
    this.lista.quitar(u, v);
    this.matriz.poner(u, v, 0);
    if (!this.dirigido) {
      this.lista.quitar(v, u);
      this.matriz.poner(v, u, 0);
    }
    if (this.opciones.sinInicio) this.csr = Csr.desde(this.lista.g);
    else {
      this.csr.quitar(u, v);
      if (!this.dirigido) this.csr.quitar(v, u);
    }
    return true;
  }

  foto(): Foto {
    return {
      V: this.V,
      dirigido: this.dirigido,
      aristas: this.aristas.map((e) => ({ ...e })),
      lista: this.lista.g.map((l) => [...l]),
      matriz: this.matriz.m.map((f) => [...f]),
      inicio: [...this.csr.inicio],
      destinos: [...this.csr.destinos],
    };
  }
}

export const crearRed = (
  V: number,
  dirigido: boolean,
  aristas: readonly Par[],
  opciones: OpcionesRed = {},
) => {
  const r = new Red(V, dirigido, opciones);
  for (const [u, v] of aristas) r.agregar(u, v);
  return r;
};

export const maxAristas = (V: number) => (V * (V - 1)) / 2;

export const sumaDeGrados = (f: Foto) =>
  f.lista.reduce((suma, l) => suma + l.length, 0);

export const memoriaLista = (f: Foto) => f.V + sumaDeGrados(f);
export const memoriaCsr = (f: Foto) => f.inicio.length + f.destinos.length;
export const memoriaMatriz = (f: Foto) => f.V * f.V;

export interface Luz {
  vertices?: readonly number[];
  aristas?: readonly string[];
  filas?: readonly number[];
  lista?: readonly Par[];
  entrantes?: readonly Par[];
  matriz?: readonly Par[];
  cuadrado?: readonly Par[];
  inicio?: readonly number[];
  destinos?: readonly number[];
}

export function luzDeArista(f: Foto, u: number, v: number): Luz {
  const lados: Par[] = f.dirigido
    ? [[u, v]]
    : [
        [u, v],
        [v, u],
      ];
  const posicionesCsr = (a: number, b: number) => {
    const out: number[] = [];
    for (let p = f.inicio[a]!; p < f.inicio[a + 1]!; p++)
      if (f.destinos[p] === b) out.push(p);
    return out;
  };
  return {
    vertices: [u, v],
    aristas: [claveArista(u, v)],
    lista: lados.flatMap(([a, b]) =>
      f.lista[a]!.flatMap((w, k) => (w === b ? [[a, k] as const] : [])),
    ),
    matriz: lados,
    inicio: [...new Set(lados.map(([a]) => a))],
    destinos: lados.flatMap(([a, b]) => posicionesCsr(a, b)),
  };
}

export function luzDeVertice(f: Foto, u: number): Luz {
  const destinos: number[] = [];
  for (let p = f.inicio[u]!; p < f.inicio[u + 1]!; p++) destinos.push(p);
  return {
    vertices: [u],
    aristas: f.aristas
      .filter((e) => e.u === u || (!f.dirigido && e.v === u))
      .map((e) => claveArista(e.u, e.v)),
    filas: [u],
    matriz: f.matriz[u]!.map((_, v) => [u, v] as const),
    inicio: [u, u + 1],
    destinos,
  };
}

export type Consulta =
  | { tipo: "existe"; u: number; v: number }
  | { tipo: "vecinos"; u: number }
  | { tipo: "todas" }
  | { tipo: "entrantes"; v: number };

export interface Lecturas {
  lista: readonly Par[];
  matriz: readonly Par[];
  csr: readonly number[];
  si: boolean;
  vecinos: readonly number[];
}

export function lecturasDe(r: Red, c: Consulta): Lecturas {
  const { lista, matriz, csr } = r;
  if (c.tipo === "existe") {
    const l = lista.buscar(c.u, c.v);
    return {
      lista: l.leidas,
      matriz: [[c.u, c.v]],
      csr: csr.buscar(c.u, c.v).leidas,
      si: l.encontrada,
      vecinos: [],
    };
  }
  if (c.tipo === "vecinos")
    return {
      lista: lista.vecinos(c.u),
      matriz: matriz.fila(c.u),
      csr: csr.posiciones(c.u),
      si: lista.g[c.u]!.length > 0,
      vecinos: [...lista.g[c.u]!],
    };
  if (c.tipo === "todas")
    return {
      lista: lista.todas(),
      matriz: matriz.todas(),
      csr: csr.destinos.map((_, p) => p),
      si: r.E > 0,
      vecinos: [],
    };
  const vecinos = lista.g.flatMap((l, u) => (l.includes(c.v) ? [u] : []));
  return {
    lista: lista.todas(),
    matriz: matriz.columna(c.v),
    csr: csr.destinos.map((_, p) => p),
    si: vecinos.length > 0,
    vecinos,
  };
}

export interface Cuenta {
  lista: number;
  matriz: number;
  csr: number;
}

export type Ganador = "lista-csr" | "matriz" | "empate";

export function ganador(c: Cuenta): Ganador {
  const barata = Math.min(c.lista, c.csr);
  if (barata === c.matriz) return "empate";
  return barata < c.matriz ? "lista-csr" : "matriz";
}
