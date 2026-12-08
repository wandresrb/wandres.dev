export const VENTAS = [5, 3, 7, 1, 4, 2, 6, 8] as const;
export const VENTAS_16 = [
  5, 3, 7, 1, 4, 2, 6, 8, 9, 2, 4, 6, 1, 7, 3, 5,
] as const;

export type NombreOperacion = "suma" | "minimo" | "maximo" | "mediana";

export interface Operacion {
  nombre: NombreOperacion;
  rotulo: string;
  neutro: number;
  juntar: (a: number, b: number) => number;
  deVerdad: (valores: readonly number[]) => number;
  asociativa: boolean;
}

export function medianaDe(valores: readonly number[]) {
  const orden = [...valores].sort((a, b) => a - b);
  const m = orden.length >> 1;
  return orden.length % 2 ? orden[m]! : (orden[m - 1]! + orden[m]!) / 2;
}

export const OPERACIONES: Record<NombreOperacion, Operacion> = {
  suma: {
    nombre: "suma",
    rotulo: "Suma",
    neutro: 0,
    juntar: (a, b) => a + b,
    deVerdad: (v) => v.reduce((s, x) => s + x, 0),
    asociativa: true,
  },
  minimo: {
    nombre: "minimo",
    rotulo: "Mínimo",
    neutro: Infinity,
    juntar: Math.min,
    deVerdad: (v) => Math.min(...v),
    asociativa: true,
  },
  maximo: {
    nombre: "maximo",
    rotulo: "Máximo",
    neutro: -Infinity,
    juntar: Math.max,
    deVerdad: (v) => Math.max(...v),
    asociativa: true,
  },
  mediana: {
    nombre: "mediana",
    rotulo: "Mediana",
    neutro: Infinity,
    juntar: (a, b) => (a === Infinity ? b : b === Infinity ? a : (a + b) / 2),
    deVerdad: medianaDe,
    asociativa: false,
  },
};

export type Caso = "fuera" | "dentro" | "cruza";

export interface Visita {
  nodo: number;
  l: number;
  r: number;
  nivel: number;
  caso: Caso;
}

export const nivelDe = (nodo: number) => 31 - Math.clz32(nodo);

export function intervalo(nodo: number, n: number): [number, number] {
  const nivel = nivelDe(nodo);
  const ancho = n >> nivel;
  const l = (nodo - (1 << nivel)) * ancho;
  return [l, l + ancho];
}

export function recorrer(n: number, a: number, b: number) {
  const visitas: Visita[] = [];
  const bajar = (nodo: number, nivel: number, l: number, r: number) => {
    const caso: Caso =
      b <= l || r <= a ? "fuera" : a <= l && r <= b ? "dentro" : "cruza";
    visitas.push({ nodo, l, r, nivel, caso });
    if (caso !== "cruza") return;
    const m = (l + r) >> 1;
    bajar(2 * nodo, nivel + 1, l, m);
    bajar(2 * nodo + 1, nivel + 1, m, r);
  };
  bajar(1, 0, 0, n);
  return visitas;
}

export interface PasoConstruir {
  nodo: number;
  valor: number;
}

export interface PasoSubir {
  p: number;
  antes: number;
  despues: number;
}

export interface PasoIterativo {
  accion: "empieza" | "impar-a" | "impar-b" | "sube" | "fin";
  a: number;
  b: number;
  s: number;
  nodo?: number;
}

export class ArbolSegmentos {
  readonly n: number;
  readonly op: Operacion;
  readonly t: number[];

  constructor(valores: readonly number[], op: NombreOperacion = "suma") {
    this.n = valores.length;
    if (this.n < 1 || (this.n & (this.n - 1)) !== 0)
      throw new Error("n debe ser potencia de 2");
    this.op = OPERACIONES[op];
    this.t = [Number.NaN, ...new Array<number>(2 * this.n - 1).fill(0)];
    valores.forEach((v, i) => (this.t[this.n + i] = v));
    for (let p = this.n - 1; p >= 1; p--) this.recalcular(p);
  }

  private recalcular(p: number) {
    this.t[p] = this.op.juntar(this.t[2 * p]!, this.t[2 * p + 1]!);
  }

  get valores() {
    return this.t.slice(this.n);
  }

  construir(): PasoConstruir[] {
    const pasos: PasoConstruir[] = [];
    for (let p = this.n - 1; p >= 1; p--)
      pasos.push({ nodo: p, valor: this.t[p]! });
    return pasos;
  }

  consultar(a: number, b: number, neutro = this.op.neutro) {
    const visitas = recorrer(this.n, a, b);
    const usados = visitas
      .filter((v) => v.caso === "dentro")
      .map((v) => v.nodo);
    const total = (nodo: number): number => {
      const v = visitas.find((x) => x.nodo === nodo)!;
      if (v.caso === "fuera") return neutro;
      if (v.caso === "dentro") return this.t[nodo]!;
      return this.op.juntar(total(2 * nodo), total(2 * nodo + 1));
    };
    return { visitas, usados, total: total(1) };
  }

  actualizar(pos: number, v: number): PasoSubir[] {
    let p = pos + this.n;
    const pasos: PasoSubir[] = [{ p, antes: this.t[p]!, despues: v }];
    this.t[p] = v;
    while (p > 1) {
      p >>= 1;
      const antes = this.t[p]!;
      this.recalcular(p);
      pasos.push({ p, antes, despues: this.t[p]! });
    }
    return pasos;
  }

  consultarIterativa(desde: number, hasta: number): PasoIterativo[] {
    let a = desde + this.n;
    let b = hasta + this.n;
    let s = this.op.neutro;
    const pasos: PasoIterativo[] = [{ accion: "empieza", a, b, s }];
    while (a < b) {
      if (a & 1) {
        const nodo = a;
        s = this.op.juntar(s, this.t[a]!);
        a++;
        pasos.push({ accion: "impar-a", a, b, s, nodo });
      }
      if (b & 1) {
        b--;
        s = this.op.juntar(s, this.t[b]!);
        pasos.push({ accion: "impar-b", a, b, s, nodo: b });
      }
      a >>= 1;
      b >>= 1;
      pasos.push({ accion: "sube", a, b, s });
    }
    pasos.push({ accion: "fin", a, b, s });
    return pasos;
  }
}

export interface EventoPerezoso {
  tipo: "visita" | "aplica" | "baja" | "recalcula";
  nodo: number;
}

export class ArbolPerezoso {
  readonly n: number;
  readonly t: number[];
  readonly marca: number[];

  constructor(valores: readonly number[]) {
    const base = new ArbolSegmentos(valores);
    this.n = base.n;
    this.t = [...base.t];
    this.marca = new Array<number>(2 * this.n).fill(0);
  }

  private aplicar(nodo: number, d: number) {
    const [l, r] = intervalo(nodo, this.n);
    this.t[nodo]! += d * (r - l);
    if (nodo < this.n) this.marca[nodo]! += d;
  }

  private bajar(nodo: number, eventos: EventoPerezoso[]) {
    const d = this.marca[nodo]!;
    if (!d) return;
    this.aplicar(2 * nodo, d);
    this.aplicar(2 * nodo + 1, d);
    this.marca[nodo] = 0;
    eventos.push({ tipo: "baja", nodo });
  }

  sumarRango(a: number, b: number, d: number) {
    const eventos: EventoPerezoso[] = [];
    const ir = (nodo: number) => {
      const [l, r] = intervalo(nodo, this.n);
      if (b <= l || r <= a) return;
      if (a <= l && r <= b) {
        this.aplicar(nodo, d);
        eventos.push({ tipo: "aplica", nodo });
        return;
      }
      eventos.push({ tipo: "visita", nodo });
      this.bajar(nodo, eventos);
      ir(2 * nodo);
      ir(2 * nodo + 1);
      this.t[nodo] = this.t[2 * nodo]! + this.t[2 * nodo + 1]!;
      eventos.push({ tipo: "recalcula", nodo });
    };
    ir(1);
    return eventos;
  }

  consultar(a: number, b: number) {
    const eventos: EventoPerezoso[] = [];
    const ir = (nodo: number): number => {
      const [l, r] = intervalo(nodo, this.n);
      if (b <= l || r <= a) return 0;
      if (a <= l && r <= b) {
        eventos.push({ tipo: "aplica", nodo });
        return this.t[nodo]!;
      }
      eventos.push({ tipo: "visita", nodo });
      this.bajar(nodo, eventos);
      return ir(2 * nodo) + ir(2 * nodo + 1);
    };
    const total = ir(1);
    return { eventos, total };
  }
}

export class Acumuladas {
  readonly valores: number[];
  readonly p: number[];

  constructor(valores: readonly number[]) {
    this.valores = [...valores];
    this.p = [0];
    for (const v of valores) this.p.push(this.p.at(-1)! + v);
  }

  consultar(a: number, b: number) {
    return this.p[b]! - this.p[a]!;
  }

  actualizar(pos: number, v: number) {
    const d = v - this.valores[pos]!;
    this.valores[pos] = v;
    const escrituras: { i: number; antes: number; despues: number }[] = [];
    for (let i = pos + 1; i < this.p.length; i++) {
      const antes = this.p[i]!;
      this.p[i] = antes + d;
      escrituras.push({ i, antes, despues: antes + d });
    }
    return escrituras;
  }
}

export interface PiezaBloque {
  tipo: "suelta" | "bloque";
  i: number;
  valor: number;
}

export class Bloques {
  readonly valores: number[];
  readonly sumas: number[];

  constructor(
    valores: readonly number[],
    readonly tam: number,
  ) {
    this.valores = [...valores];
    this.sumas = [];
    for (let i = 0; i < valores.length; i += tam)
      this.sumas.push(valores.slice(i, i + tam).reduce((s, x) => s + x, 0));
  }

  consultar(a: number, b: number) {
    const piezas: PiezaBloque[] = [];
    let i = a;
    while (i < b) {
      if (i % this.tam === 0 && i + this.tam <= b) {
        const k = i / this.tam;
        piezas.push({ tipo: "bloque", i: k, valor: this.sumas[k]! });
        i += this.tam;
      } else {
        piezas.push({ tipo: "suelta", i, valor: this.valores[i]! });
        i++;
      }
    }
    return { piezas, total: piezas.reduce((s, x) => s + x.valor, 0) };
  }

  actualizar(pos: number, v: number) {
    this.sumas[Math.floor(pos / this.tam)]! += v - this.valores[pos]!;
    this.valores[pos] = v;
    return 2;
  }
}

const ultimoBit = (i: number) => i & -i;

export interface PasoFenwick {
  i: number;
  s: number;
}

export class Fenwick {
  readonly n: number;
  readonly bit: number[];

  constructor(valores: readonly number[]) {
    this.n = valores.length;
    this.bit = new Array<number>(this.n + 1).fill(0);
    valores.forEach((v, pos) => {
      for (let i = pos + 1; i <= this.n; i += ultimoBit(i)) this.bit[i]! += v;
    });
  }

  tramo(i: number): [number, number] {
    return [i - ultimoBit(i), i];
  }

  prefijo(cuantos: number): PasoFenwick[] {
    const pasos: PasoFenwick[] = [];
    let s = 0;
    for (let i = cuantos; i > 0; i -= ultimoBit(i)) {
      s += this.bit[i]!;
      pasos.push({ i, s });
    }
    return pasos;
  }

  actualizar(pos: number, d: number): PasoFenwick[] {
    const pasos: PasoFenwick[] = [];
    for (let i = pos + 1; i <= this.n; i += ultimoBit(i)) {
      this.bit[i]! += d;
      pasos.push({ i, s: this.bit[i]! });
    }
    return pasos;
  }
}

export interface Tramo {
  suma: number;
  prefijo: number;
  sufijo: number;
  mejor: number;
}

export const tramoHoja = (v: number): Tramo => ({
  suma: v,
  prefijo: v,
  sufijo: v,
  mejor: v,
});

export function juntarTramos(a: Tramo, b: Tramo): Tramo {
  return {
    suma: a.suma + b.suma,
    prefijo: Math.max(a.prefijo, a.suma + b.prefijo),
    sufijo: Math.max(b.sufijo, b.suma + a.sufijo),
    mejor: Math.max(a.mejor, b.mejor, a.sufijo + b.prefijo),
  };
}

export function arbolDeTramos(valores: readonly number[]) {
  const n = valores.length;
  const t = new Array<Tramo | undefined>(2 * n).fill(undefined);
  valores.forEach((v, i) => (t[n + i] = tramoHoja(v)));
  for (let p = n - 1; p >= 1; p--)
    t[p] = juntarTramos(t[2 * p]!, t[2 * p + 1]!);
  return t;
}

export function mejorTramo(valores: readonly number[]) {
  let mejor = -Infinity;
  for (let a = 0; a < valores.length; a++) {
    let s = 0;
    for (let b = a; b < valores.length; b++) {
      s += valores[b]!;
      mejor = Math.max(mejor, s);
    }
  }
  return mejor;
}
