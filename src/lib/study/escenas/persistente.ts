export interface Nodo {
  id: number;
  clave: number;
  valor: number;
  izq: number | null;
  der: number | null;
  rc: number;
  copiaDe: number | null;
  generacion: number;
}

export type Par = readonly [clave: number, valor: number];

export interface Operacion {
  raiz: number;
  creados: readonly number[];
  camino: readonly number[];
}

export interface Liberacion {
  id: number;
  rc: number;
  libre: boolean;
}

export interface Busqueda {
  visitados: readonly number[];
  encontrado: boolean;
}

export interface Lectura {
  id: number;
  valor: number;
  total: number;
}

export interface Comparacion {
  comparaciones: number;
  distintas: readonly (readonly [number | null, number | null])[];
  saltados: number;
}

export class Almacen {
  private nodos = new Map<number, Nodo>();
  private proximo = 1;
  creados = 0;
  private reemplaza = false;

  nodo(id: number) {
    const n = this.nodos.get(id);
    if (!n) throw new Error(`nodo ${id} no existe`);
    return n;
  }

  existe(id: number) {
    return this.nodos.has(id);
  }

  get vivos() {
    return this.nodos.size;
  }

  private crear(
    clave: number,
    valor: number,
    izq: number | null,
    der: number | null,
    copiaDe: number | null,
  ) {
    const id = this.proximo++;
    this.creados++;
    const generacion = copiaDe === null ? 0 : this.nodo(copiaDe).generacion + 1;
    this.nodos.set(id, {
      id,
      clave,
      valor,
      izq,
      der,
      rc: 0,
      copiaDe,
      generacion,
    });
    if (izq !== null) this.nodo(izq).rc++;
    if (der !== null) this.nodo(der).rc++;
    return id;
  }

  camino(raiz: number | null, clave: number) {
    const ruta: number[] = [];
    let n = raiz;
    while (n !== null) {
      ruta.push(n);
      const v = this.nodo(n);
      if (clave === v.clave) break;
      n = clave < v.clave ? v.izq : v.der;
    }
    return ruta;
  }

  private copiarCamino(
    n: number | null,
    clave: number,
    valor: number,
    creados: number[],
  ): number {
    if (n === null) {
      const id = this.crear(clave, valor, null, null, null);
      creados.push(id);
      return id;
    }
    const v = this.nodo(n);
    if (clave === v.clave && creados.length === 0 && this.reemplaza) {
      const id = this.crear(v.clave, valor, v.izq, v.der, n);
      creados.push(id);
      return id;
    }
    if (clave === v.clave) return n;
    const id =
      clave < v.clave
        ? this.crear(
            v.clave,
            v.valor,
            this.copiarCamino(v.izq, clave, valor, creados),
            v.der,
            n,
          )
        : this.crear(
            v.clave,
            v.valor,
            v.izq,
            this.copiarCamino(v.der, clave, valor, creados),
            n,
          );
    creados.push(id);
    return id;
  }

  insertar(raiz: number | null, clave: number, valor: number): Operacion {
    const creados: number[] = [];
    const camino = this.camino(raiz, clave);
    this.reemplaza = false;
    const nueva = this.copiarCamino(raiz, clave, valor, creados);
    return { raiz: nueva, creados, camino };
  }

  cambiar(raiz: number, clave: number, valor: number): Operacion {
    const camino = this.camino(raiz, clave);
    const ultimo = this.nodo(camino.at(-1)!);
    if (ultimo.clave !== clave || ultimo.valor === valor)
      return { raiz, creados: [], camino };
    const creados: number[] = [];
    this.reemplaza = true;
    const nueva = this.copiarCamino(raiz, clave, valor, creados);
    return { raiz: nueva, creados, camino };
  }

  retener(id: number) {
    this.nodo(id).rc++;
  }

  soltar(id: number): Liberacion[] {
    const eventos: Liberacion[] = [];
    const pila = [id];
    while (pila.length) {
      const n = this.nodo(pila.pop()!);
      n.rc--;
      const libre = n.rc === 0;
      eventos.push({ id: n.id, rc: n.rc, libre });
      if (!libre) continue;
      this.nodos.delete(n.id);
      if (n.der !== null) pila.push(n.der);
      if (n.izq !== null) pila.push(n.izq);
    }
    return eventos;
  }

  insertarEnSitio(raiz: number | null, clave: number, valor: number) {
    if (raiz === null) return this.crear(clave, valor, null, null, null);
    let n = this.nodo(raiz);
    for (;;) {
      if (clave === n.clave) {
        n.valor = valor;
        return raiz;
      }
      const lado = clave < n.clave ? "izq" : "der";
      const hijo = n[lado];
      if (hijo === null) {
        n[lado] = this.crear(clave, valor, null, null, null);
        this.nodo(n[lado]).rc++;
        return raiz;
      }
      n = this.nodo(hijo);
    }
  }

  escribirEnSitio(raiz: number, clave: number, valor: number) {
    const id = this.camino(raiz, clave).at(-1);
    if (id === undefined) return undefined;
    const n = this.nodo(id);
    if (n.clave !== clave) return undefined;
    n.valor = valor;
    return id;
  }

  clonar(raiz: number | null): number | null {
    if (raiz === null) return null;
    const v = this.nodo(raiz);
    return this.crear(
      v.clave,
      v.valor,
      this.clonar(v.izq),
      this.clonar(v.der),
      null,
    );
  }

  balanceado(claves: readonly number[], lo = 0, hi = claves.length): number {
    const m = (lo + hi) >>> 1;
    const izq = lo < m ? this.balanceado(claves, lo, m) : null;
    const der = m + 1 < hi ? this.balanceado(claves, m + 1, hi) : null;
    return this.crear(claves[m]!, 0, izq, der, null);
  }

  buscar(raiz: number | null, clave: number): Busqueda {
    const visitados = this.camino(raiz, clave);
    const ultimo = visitados.at(-1);
    return {
      visitados,
      encontrado: ultimo !== undefined && this.nodo(ultimo).clave === clave,
    };
  }

  enOrden(raiz: number | null): number[] {
    if (raiz === null) return [];
    const v = this.nodo(raiz);
    return [...this.enOrden(v.izq), raiz, ...this.enOrden(v.der)];
  }

  alcanzables(raiz: number | null, vistos = new Set<number>()) {
    if (raiz === null || vistos.has(raiz)) return vistos;
    vistos.add(raiz);
    const v = this.nodo(raiz);
    this.alcanzables(v.izq, vistos);
    this.alcanzables(v.der, vistos);
    return vistos;
  }

  altura(raiz: number | null): number {
    if (raiz === null) return 0;
    const v = this.nodo(raiz);
    return 1 + Math.max(this.altura(v.izq), this.altura(v.der));
  }

  contenido(raiz: number | null): Par[] {
    return this.enOrden(raiz).map((id) => {
      const v = this.nodo(id);
      return [v.clave, v.valor];
    });
  }

  leerConEscritor(raiz: number, tras: number, escribir: () => void) {
    const orden = this.enOrden(raiz);
    const lecturas: Lectura[] = [];
    let total = 0;
    orden.forEach((id, k) => {
      if (k === tras) escribir();
      const valor = this.nodo(id).valor;
      total += valor;
      lecturas.push({ id, valor, total });
    });
    return lecturas;
  }

  comparar(a: number | null, b: number | null): Comparacion {
    const r = { comparaciones: 0, saltados: 0 };
    const distintas: [number | null, number | null][] = [];
    const ir = (x: number | null, y: number | null) => {
      if (x === null && y === null) return;
      r.comparaciones++;
      if (x === y) {
        r.saltados++;
        return;
      }
      if (x === null || y === null) {
        distintas.push([x, y]);
        ir(
          x === null ? null : this.nodo(x).izq,
          y === null ? null : this.nodo(y).izq,
        );
        ir(
          x === null ? null : this.nodo(x).der,
          y === null ? null : this.nodo(y).der,
        );
        return;
      }
      const u = this.nodo(x);
      const v = this.nodo(y);
      if (u.clave !== v.clave || u.valor !== v.valor) distintas.push([x, y]);
      ir(u.izq, v.izq);
      ir(u.der, v.der);
    };
    ir(a, b);
    return { ...r, distintas };
  }
}

export function arbolDe(a: Almacen, pares: readonly Par[]) {
  let raiz: number | null = null;
  for (const [c, v] of pares) raiz = a.insertarEnSitio(raiz, c, v);
  a.retener(raiz!);
  return raiz!;
}

export function publicar(a: Almacen, op: Operacion) {
  a.retener(op.raiz);
  return op.raiz;
}

export class Historial {
  readonly raices: number[];
  actual: number;

  constructor(
    private a: Almacen,
    inicial: number,
  ) {
    this.raices = [inicial];
    this.actual = 0;
  }

  get raiz() {
    return this.raices[this.actual]!;
  }

  aplicar(cambio: (raiz: number) => Operacion) {
    const op = cambio(this.raiz);
    for (const r of this.raices.splice(this.actual + 1)) this.a.soltar(r);
    this.a.retener(op.raiz);
    this.raices.push(op.raiz);
    this.actual++;
    return op;
  }

  deshacer() {
    if (this.actual === 0) return false;
    this.actual--;
    return true;
  }

  rehacer() {
    if (this.actual >= this.raices.length - 1) return false;
    this.actual++;
    return true;
  }
}

export function leerPorRegistro(
  base: readonly Par[],
  cambios: readonly Par[],
  version: number,
) {
  const estado = new Map(base);
  let aplicados = 0;
  for (const [c, v] of cambios.slice(0, version)) {
    estado.set(c, v);
    aplicados++;
  }
  return { estado, aplicados };
}

export function azar(semilla: number) {
  let s = semilla >>> 0 || 1;
  return () => {
    s = (Math.imul(s, 1664525) + 1013904223) >>> 0;
    return s / 2 ** 32;
  };
}

const enteros = (n: number) => Array.from({ length: n }, (_, k) => k + 1);

export interface MedidaCamino {
  n: number;
  copiados: number;
  altura: number;
}

export function medirCamino(tamanos: readonly number[], veces = 64) {
  const azaroso = azar(7);
  return tamanos.map((n): MedidaCamino => {
    const a = new Almacen();
    const raiz = a.balanceado(enteros(n));
    a.retener(raiz);
    let copiados = 0;
    for (let k = 0; k < veces; k++) {
      const clave = 1 + Math.floor(azaroso() * n);
      const op = a.cambiar(raiz, clave, k + 1);
      copiados = Math.max(copiados, op.creados.length);
      a.retener(op.raiz);
      a.soltar(op.raiz);
    }
    return { n, copiados, altura: a.altura(raiz) };
  });
}

export interface MedidaMemoria {
  n: number;
  cambios: number;
  conVersiones: number;
  copiaTotal: number;
}

export function medirMemoria(n: number, cambios: number): MedidaMemoria {
  const azaroso = azar(11);
  const a = new Almacen();
  let raiz = a.balanceado(enteros(n));
  a.retener(raiz);
  for (let k = 0; k < cambios; k++)
    raiz = publicar(a, a.cambiar(raiz, 1 + Math.floor(azaroso() * n), k + 1));
  return {
    n,
    cambios,
    conVersiones: a.vivos,
    copiaTotal: n * (cambios + 1),
  };
}

export function medirDispersion(n: number, cambios: number) {
  const azaroso = azar(13);
  const a = new Almacen();
  const inicial = a.balanceado(enteros(n));
  a.retener(inicial);
  let raiz = inicial;
  for (let k = 0; k < cambios; k++)
    raiz = publicar(a, a.cambiar(raiz, 1 + Math.floor(azaroso() * n), k + 1));
  const distancia = (r: number) => {
    const mirar = azar(17);
    let suma = 0;
    let pasos = 0;
    for (let k = 0; k < 256; k++) {
      const ruta = a.camino(r, 1 + Math.floor(mirar() * n));
      for (let i = 1; i < ruta.length; i++) {
        suma += Math.abs(ruta[i]! - ruta[i - 1]!);
        pasos++;
      }
    }
    return Math.round(suma / pasos);
  };
  return { sinCambios: distancia(inicial), trasCambios: distancia(raiz) };
}

export function medirBasura(n: number, cambios: number, cada: number) {
  const azaroso = azar(19);
  const a = new Almacen();
  let raiz = a.balanceado(enteros(n));
  a.retener(raiz);
  const pendientes: number[] = [];
  let espera = 0;
  let pico = 0;
  for (let k = 1; k <= cambios; k++) {
    const nueva = publicar(
      a,
      a.cambiar(raiz, 1 + Math.floor(azaroso() * n), k),
    );
    espera += a.soltar(raiz).filter((e) => e.libre).length;
    raiz = nueva;
    pico = Math.max(pico, espera);
    pendientes.push(espera);
    if (k % cada === 0) espera = 0;
  }
  return { pendientes, pico };
}

export function medirComparar(n: number) {
  const a = new Almacen();
  const raiz = a.balanceado(enteros(n));
  a.retener(raiz);
  const otra = publicar(a, a.cambiar(raiz, (n + 1) >> 1, 1));
  const hoja = publicar(a, a.cambiar(otra, 1, 1));
  const c = a.comparar(otra, hoja);
  return { n, comparaciones: c.comparaciones, distintas: c.distintas.length };
}
