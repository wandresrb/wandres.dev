import { azar } from "./sondeo-medidas";

export const TOPE = 32;

export const METRO: readonly (readonly [number, number])[] = [
  [5, 0],
  [10, 1],
  [20, 0],
  [30, 2],
  [40, 0],
  [50, 1],
  [60, 0],
];

interface Nodo {
  clave: number;
  sig: (Nodo | null)[];
}

export type Lugar = number | null;

export interface Decision {
  nivel: number;
  en: Lugar;
  siguiente: Lugar;
  accion: "avanza" | "baja";
}

export interface Busqueda {
  x: number;
  encontrada: boolean;
  final: Lugar;
  decisiones: Decision[];
  saltos: number;
  porNivel: number[];
}

export interface Escritura {
  nivel: number;
  de: Lugar;
  a: Lugar;
}

export interface Insercion {
  nuevo: boolean;
  altura: number;
  tiros: boolean[];
  previos: Lugar[];
  escrituras: Escritura[];
}

export interface Enlace {
  nivel: number;
  de: Lugar;
  a: Lugar;
  ancho: number;
}

export interface Torre {
  clave: number;
  altura: number;
}

export interface OpcionesLista {
  p?: number;
  semilla?: number;
  moneda?: () => boolean;
}

export class Skiplist {
  private readonly cabecera: Nodo = { clave: -Infinity, sig: [null] };
  private readonly moneda: () => boolean;
  readonly p: number;
  n = 0;
  lecturas = 0;
  escrituras = 0;

  constructor(o: OpcionesLista = {}) {
    this.p = o.p ?? 0.5;
    const r = azar(o.semilla ?? 1);
    this.moneda = o.moneda ?? (() => r() < this.p);
  }

  static conAlturas(
    torres: readonly (readonly [number, number])[],
    o: OpcionesLista = {},
  ) {
    const s = new Skiplist(o);
    for (const [clave, altura] of torres) s.insertar(clave, altura);
    return s;
  }

  get nivel() {
    return this.cabecera.sig.length - 1;
  }

  private lugar(n: Nodo): Lugar {
    return n === this.cabecera ? null : n.clave;
  }

  tirar() {
    const tiros: boolean[] = [];
    let altura = 0;
    while (altura < TOPE - 1) {
      const cara = this.moneda();
      tiros.push(cara);
      if (!cara) break;
      altura++;
    }
    return { altura, tiros };
  }

  buscar(x: number, o: { desde?: number; hasta?: number } = {}): Busqueda {
    const decisiones: Decision[] = [];
    const porNivel = this.cabecera.sig.map(() => 0);
    const hasta = o.hasta ?? 0;
    let n = this.cabecera;
    for (let nivel = Math.min(o.desde ?? this.nivel, this.nivel); ; nivel--) {
      for (;;) {
        const s = n.sig[nivel] ?? null;
        this.lecturas++;
        const avanza = s !== null && s.clave <= x;
        decisiones.push({
          nivel,
          en: this.lugar(n),
          siguiente: s?.clave ?? null,
          accion: avanza ? "avanza" : "baja",
        });
        if (!avanza) break;
        n = s;
        porNivel[nivel]!++;
      }
      if (nivel <= hasta) break;
    }
    return {
      x,
      encontrada: n !== this.cabecera && n.clave === x,
      final: this.lugar(n),
      decisiones,
      saltos: porNivel.reduce((a, b) => a + b, 0),
      porNivel,
    };
  }

  private camino(x: number) {
    const previos: Nodo[] = [];
    let n = this.cabecera;
    for (let nivel = this.nivel; nivel >= 0; nivel--) {
      for (;;) {
        const s = n.sig[nivel] ?? null;
        this.lecturas++;
        if (s === null || s.clave >= x) break;
        n = s;
      }
      previos[nivel] = n;
    }
    return previos;
  }

  insertar(
    x: number,
    alturaFija?: number,
    alEscribir?: (e: Escritura) => void,
  ): Insercion {
    if (!Number.isSafeInteger(x)) throw new Error(`clave inválida: ${x}`);
    const existente = this.camino(x)[0]!.sig[0];
    if (existente?.clave === x)
      return {
        nuevo: false,
        altura: existente.sig.length - 1,
        tiros: [],
        previos: [],
        escrituras: [],
      };
    const { altura, tiros } =
      alturaFija === undefined
        ? this.tirar()
        : { altura: alturaFija, tiros: [] as boolean[] };
    while (this.nivel < altura) this.cabecera.sig.push(null);
    const previos = this.camino(x);
    const nodo: Nodo = {
      clave: x,
      sig: Array.from({ length: altura + 1 }, () => null),
    };
    const hechas: Escritura[] = [];
    const escribir = (e: Escritura) => {
      this.escrituras++;
      hechas.push(e);
      alEscribir?.(e);
    };
    for (let nivel = 0; nivel <= altura; nivel++) {
      const p = previos[nivel]!;
      const s = p.sig[nivel] ?? null;
      nodo.sig[nivel] = s;
      if (nivel === 0) this.n++;
      escribir({ nivel, de: x, a: s?.clave ?? null });
      p.sig[nivel] = nodo;
      escribir({ nivel, de: this.lugar(p), a: x });
    }
    return {
      nuevo: true,
      altura,
      tiros,
      previos: previos.map((p) => this.lugar(p)),
      escrituras: hechas,
    };
  }

  borrar(x: number, alEscribir?: (e: Escritura) => void) {
    const previos = this.camino(x);
    const escrituras: Escritura[] = [];
    const lugares = previos.map((p) => this.lugar(p));
    const nodo = previos[0]!.sig[0];
    if (nodo?.clave !== x)
      return { estaba: false, previos: lugares, escrituras };
    for (let nivel = nodo.sig.length - 1; nivel >= 0; nivel--) {
      const p = previos[nivel]!;
      p.sig[nivel] = nodo.sig[nivel] ?? null;
      const e = {
        nivel,
        de: this.lugar(p),
        a: nodo.sig[nivel]?.clave ?? null,
      };
      this.escrituras++;
      escrituras.push(e);
      alEscribir?.(e);
    }
    this.n--;
    while (this.nivel > 0 && this.cabecera.sig[this.nivel] === null)
      this.cabecera.sig.pop();
    return { estaba: true, previos: lugares, escrituras };
  }

  rango(a: number, b: number) {
    const claves: number[] = [];
    const camino: number[] = [];
    const inicio = this.camino(a)[0]!;
    for (let n = inicio.sig[0] ?? null; n; n = n.sig[0] ?? null) {
      this.lecturas++;
      camino.push(n.clave);
      if (n.clave > b) break;
      claves.push(n.clave);
    }
    return { claves, camino };
  }

  puesto(x: number) {
    const anchos = new Map(
      this.cabecera.sig.flatMap((_, nivel) =>
        this.enlaces(nivel).map((e) => [`${nivel}:${e.de}`, e.ancho] as const),
      ),
    );
    const tramos: { nivel: number; de: Lugar; a: Lugar; ancho: number }[] = [];
    let puesto = 0;
    for (const d of this.buscar(x).decisiones) {
      if (d.accion === "baja") continue;
      const ancho = anchos.get(`${d.nivel}:${d.en}`)!;
      puesto += ancho;
      tramos.push({ nivel: d.nivel, de: d.en, a: d.siguiente, ancho });
    }
    return { puesto, tramos };
  }

  claves() {
    return this.torres().map((t) => t.clave);
  }

  torres(): Torre[] {
    const t: Torre[] = [];
    for (let n = this.cabecera.sig[0] ?? null; n; n = n.sig[0] ?? null)
      t.push({ clave: n.clave, altura: n.sig.length - 1 });
    return t;
  }

  enlaces(nivel: number): Enlace[] {
    const pos = new Map<Lugar, number>([[null, 0]]);
    this.torres().forEach((t, k) => pos.set(t.clave, k + 1));
    const fin = this.n + 1;
    const out: Enlace[] = [];
    let n: Nodo | null = this.cabecera;
    while (n) {
      const s: Nodo | null = n.sig[nivel] ?? null;
      const de = this.lugar(n);
      const hasta = s ? (pos.get(s.clave) ?? fin) : fin;
      out.push({
        nivel,
        de,
        a: s?.clave ?? null,
        ancho: hasta - (pos.get(de) ?? 0),
      });
      n = s;
    }
    return out;
  }

  verificar() {
    let abajo: Set<number> | undefined;
    for (let nivel = 0; nivel <= this.nivel; nivel++) {
      const aqui = new Set<number>();
      let antes = -Infinity;
      let n = this.cabecera.sig[nivel] ?? null;
      while (n) {
        if (n.clave <= antes || (abajo && !abajo.has(n.clave))) return false;
        if (n.sig.length <= nivel) return false;
        antes = n.clave;
        aqui.add(n.clave);
        n = n.sig[nivel] ?? null;
      }
      if (nivel === 0 && aqui.size !== this.n) return false;
      abajo = aqui;
    }
    return true;
  }
}
