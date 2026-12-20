export interface Config {
  bloque: number;
  superbloque: number;
}

export const MANO: Config = { bloque: 4, superbloque: 8 };
export const REAL: Config = { bloque: 64, superbloque: 512 };

const uno32 = (valor: number) => {
  let x = valor >>> 0;
  x -= (x >>> 1) & 0x55555555;
  x = (x & 0x33333333) + ((x >>> 2) & 0x33333333);
  x = (x + (x >>> 4)) & 0x0f0f0f0f;
  return Math.imul(x, 0x01010101) >>> 24;
};

export const contarUnos = (bajo: number, alto: number) =>
  uno32(bajo) + uno32(alto);

export function mascara(r: number) {
  if (r >= 64) return { bajo: 0xffffffff, alto: 0xffffffff };
  if (r >= 32)
    return { bajo: 0xffffffff, alto: r === 32 ? 0 : (2 ** (r - 32) - 1) >>> 0 };
  return { bajo: (2 ** r - 1) >>> 0, alto: 0 };
}

export function contarUnosMascara(bajo: number, alto: number, r: number) {
  const m = mascara(r);
  return contarUnos((bajo & m.bajo) >>> 0, (alto & m.alto) >>> 0);
}

export interface Traza {
  superbloque: number;
  bloque: number;
  resto: number;
  absoluto: number;
  relativo: number;
  enPalabra: number;
  total: number;
  lecturas: number;
}

export interface Sondeo {
  lo: number;
  hi: number;
  mid: number;
}

export interface TrazaSelect {
  posicion: number;
  superbloque: number;
  bloque: number;
  lecturas: number;
  enSuper: readonly Sondeo[];
  enBloque: readonly Sondeo[];
  saltados: number;
}

export class Rank {
  readonly n: number;
  readonly config: Config;
  readonly palabras: Uint32Array;
  readonly absolutos: Uint32Array;
  readonly relativos: Uint16Array;
  readonly unos: number;

  constructor(bits: ArrayLike<number>, config: Config = REAL) {
    this.n = bits.length;
    this.config = config;
    const { bloque, superbloque } = config;
    const bloques = Math.ceil(this.n / bloque);
    const supers = Math.ceil(this.n / superbloque);
    this.palabras = new Uint32Array(bloques * 2);
    this.absolutos = new Uint32Array(supers);
    this.relativos = new Uint16Array(bloques);
    for (let i = 0; i < this.n; i++) {
      if (!bits[i]) continue;
      const b = Math.floor(i / bloque);
      const k = i % bloque;
      const mitad = k < 32 ? b * 2 : b * 2 + 1;
      this.palabras[mitad] = (this.palabras[mitad]! | (1 << (k % 32))) >>> 0;
    }
    let total = 0;
    let enSuper = 0;
    const porSuper = superbloque / bloque;
    for (let b = 0; b < bloques; b++) {
      if (b % porSuper === 0) {
        enSuper = 0;
        this.absolutos[b / porSuper] = total;
      }
      this.relativos[b] = enSuper;
      const c = contarUnos(this.palabras[b * 2]!, this.palabras[b * 2 + 1]!);
      total += c;
      enSuper += c;
    }
    this.unos = total;
  }

  get porSuper() {
    return this.config.superbloque / this.config.bloque;
  }

  leer(i: number) {
    const b = Math.floor(i / this.config.bloque);
    const k = i % this.config.bloque;
    const mitad = this.palabras[k < 32 ? b * 2 : b * 2 + 1]!;
    return (mitad >>> (k % 32)) & 1;
  }

  palabra(b: number) {
    const desde = b * this.config.bloque;
    const hasta = Math.min(this.n, desde + this.config.bloque);
    const out: number[] = [];
    for (let i = desde; i < hasta; i++) out.push(this.leer(i));
    return out;
  }

  densidades() {
    return Array.from(this.relativos, (_, b) =>
      contarUnos(this.palabras[b * 2]!, this.palabras[b * 2 + 1]!),
    );
  }

  traza(i: number): Traza {
    const { bloque } = this.config;
    const b =
      i === this.n && i % bloque === 0 && i > 0
        ? i / bloque - 1
        : Math.floor(i / bloque);
    const resto = i - b * bloque;
    const s = Math.floor(b / this.porSuper);
    const absoluto = this.absolutos[s]!;
    const relativo = this.relativos[b]!;
    const enPalabra = contarUnosMascara(
      this.palabras[b * 2]!,
      this.palabras[b * 2 + 1]!,
      resto,
    );
    return {
      superbloque: s,
      bloque: b,
      resto,
      absoluto,
      relativo,
      enPalabra,
      total: absoluto + relativo + enPalabra,
      lecturas: 3,
    };
  }

  rank(i: number) {
    return this.traza(i).total;
  }

  private ultimoHasta(
    lo: number,
    hi: number,
    j: number,
    leer: (k: number) => number,
    sondeos: Sondeo[],
  ) {
    while (hi - lo > 1) {
      const mid = Math.floor((lo + hi) / 2);
      sondeos.push({ lo, hi, mid });
      if (leer(mid) <= j) lo = mid;
      else hi = mid;
    }
    return lo;
  }

  select(j: number): TrazaSelect | undefined {
    if (j < 0 || j >= this.unos) return undefined;
    const enSuper: Sondeo[] = [];
    const enBloque: Sondeo[] = [];
    const s = this.ultimoHasta(
      0,
      this.absolutos.length,
      j,
      (k) => this.absolutos[k]!,
      enSuper,
    );
    const resta = j - this.absolutos[s]!;
    const inicio = s * this.porSuper;
    const fin = Math.min(this.relativos.length, inicio + this.porSuper);
    const b = this.ultimoHasta(
      inicio,
      fin,
      resta,
      (k) => this.relativos[k]!,
      enBloque,
    );
    const saltados = resta - this.relativos[b]!;
    const bits = this.palabra(b);
    let vistos = 0;
    let k = 0;
    for (; k < bits.length; k++) {
      if (bits[k] && vistos++ === saltados) break;
    }
    return {
      posicion: b * this.config.bloque + k,
      superbloque: s,
      bloque: b,
      lecturas: enSuper.length + enBloque.length + 2,
      enSuper,
      enBloque,
      saltados,
    };
  }

  get bitsDirectorio() {
    const { bloque, superbloque } = this.config;
    return (
      this.absolutos.length * 32 +
      this.relativos.length * bitsRelativo(bloque, superbloque)
    );
  }
}

const bitsRelativo = (bloque: number, superbloque: number) =>
  Math.ceil(Math.log2(superbloque - bloque + 1));

export function rankUnoAUno(bits: ArrayLike<number>, i: number) {
  let valor = 0;
  for (let k = 0; k < i; k++) valor += bits[k]!;
  return { valor, pasos: i };
}

export interface PasoBinario extends Sondeo {
  cuenta: number;
}

export function selectBinario(r: Rank, j: number) {
  let lo = 0;
  let hi = r.n;
  const sondeos: PasoBinario[] = [];
  while (lo < hi) {
    const mid = Math.floor((lo + hi) / 2);
    const cuenta = r.rank(mid + 1);
    sondeos.push({ lo, hi, mid, cuenta });
    if (cuenta > j) hi = mid;
    else lo = mid + 1;
  }
  return { posicion: lo, sondeos };
}

const PALABRAS_POR_SUBBLOQUE = 8;
const SUBBLOQUE = 512;
const GRUPO = 2048;

export class RankEmpaquetado {
  private readonly r: Rank;
  readonly absolutos: Uint32Array;
  readonly relativos: Uint16Array;

  constructor(bits: ArrayLike<number>) {
    this.r = new Rank(bits, REAL);
    const grupos = Math.ceil(bits.length / GRUPO);
    this.absolutos = new Uint32Array(grupos);
    this.relativos = new Uint16Array(grupos * 3);
    for (let g = 0; g < grupos; g++) {
      const inicio = g * GRUPO;
      const base = this.r.rank(inicio);
      this.absolutos[g] = base;
      for (let k = 1; k <= 3; k++) {
        const p = Math.min(this.r.n, inicio + k * SUBBLOQUE);
        this.relativos[g * 3 + k - 1] = this.r.rank(p) - base;
      }
    }
  }

  get bitsDirectorio() {
    return this.absolutos.length * 64;
  }

  traza(i: number) {
    const g = Math.min(Math.floor(i / GRUPO), this.absolutos.length - 1);
    const dentro = i - g * GRUPO;
    const sub = Math.min(3, Math.floor(dentro / SUBBLOQUE));
    let valor =
      this.absolutos[g]! + (sub ? this.relativos[g * 3 + sub - 1]! : 0);
    let queda = dentro - sub * SUBBLOQUE;
    let b = (g * GRUPO + sub * SUBBLOQUE) / REAL.bloque;
    let palabras = 0;
    while (queda > 0 && palabras < PALABRAS_POR_SUBBLOQUE) {
      const r = Math.min(REAL.bloque, queda);
      valor += contarUnosMascara(
        this.r.palabras[b * 2]!,
        this.r.palabras[b * 2 + 1]!,
        r,
      );
      queda -= r;
      b++;
      palabras++;
    }
    return { valor, palabras };
  }
}

export interface Memoria {
  n: number;
  cadaPosicion: number;
  cadaBloque: number;
  dosNiveles: number;
  empaquetado: number;
}

export function memoriaDe(n: number): Memoria {
  const { bloque, superbloque } = REAL;
  const bloques = Math.ceil(n / bloque);
  return {
    n,
    cadaPosicion: n * 32,
    cadaBloque: bloques * 32,
    dosNiveles:
      Math.ceil(n / superbloque) * 32 +
      bloques * bitsRelativo(bloque, superbloque),
    empaquetado: Math.ceil(n / GRUPO) * 64,
  };
}

export interface Forma {
  i?: Forma;
  d?: Forma;
}

const memoFormas = new Map<number, readonly Forma[]>([[0, [{}]]]);

const conHijo = (izq: Forma, der: Forma, n: number, m: number): Forma => ({
  ...(n ? { i: izq } : {}),
  ...(m ? { d: der } : {}),
});

export function formas(n: number): readonly Forma[] {
  const hecha = memoFormas.get(n);
  if (hecha) return hecha;
  const out: Forma[] = [];
  for (let izq = 0; izq < n; izq++) {
    const der = n - 1 - izq;
    for (const a of formas(izq))
      for (const b of formas(der)) out.push(conHijo(a, b, izq, der));
  }
  memoFormas.set(n, out);
  return out;
}

export function contarFormas(n: number) {
  const cuenta: bigint[] = [1n];
  for (let k = 1; k <= n; k++) {
    let suma = 0n;
    for (let izq = 0; izq < k; izq++)
      suma += cuenta[izq]! * cuenta[k - 1 - izq]!;
    cuenta[k] = suma;
  }
  return cuenta[n]!;
}

const MAX_RACHA = 255;

export interface Comprimido {
  n: number;
  primero: number;
  rachas: readonly number[];
}

export function comprimir(bits: ArrayLike<number>): Comprimido {
  const primero = bits[0] ?? 0;
  const rachas: number[] = [];
  let actual = primero;
  let largo = 0;
  const cerrar = () => {
    while (largo > MAX_RACHA) {
      rachas.push(MAX_RACHA, 0);
      largo -= MAX_RACHA;
    }
    rachas.push(largo);
    largo = 0;
  };
  for (let i = 0; i < bits.length; i++) {
    if (bits[i] !== actual) {
      cerrar();
      actual = bits[i]!;
    }
    largo++;
  }
  if (largo) cerrar();
  return { n: bits.length, primero, rachas };
}

export const bitsComprimido = (c: Comprimido) => c.rachas.length * 8 + 1;

function recorrer(
  c: Comprimido,
  hasta: number,
  visitar: (valor: number, trozo: number) => void,
) {
  let inicio = 0;
  let k = 0;
  while (k < c.rachas.length) {
    const largo = c.rachas[k]!;
    const valor = (c.primero + k) % 2;
    visitar(valor, Math.max(0, Math.min(largo, hasta - inicio)));
    inicio += largo;
    k++;
    if (inicio >= hasta) break;
  }
  return k;
}

export function leerComprimido(c: Comprimido, posicion: number) {
  let valor = 0;
  let visto = 0;
  const rachas = recorrer(c, posicion + 1, (v, trozo) => {
    if (trozo > 0) valor = v;
    visto += trozo;
  });
  return { valor, rachas, visto };
}

export function rankComprimido(c: Comprimido, i: number) {
  let valor = 0;
  const rachas = recorrer(c, i, (v, trozo) => {
    if (v) valor += trozo;
  });
  return { valor, rachas };
}

export class ArrayDisperso {
  readonly presente: Rank;
  readonly valores: readonly number[];

  constructor(presente: ArrayLike<number>, valores: readonly number[]) {
    this.presente = new Rank(presente, MANO);
    if (this.presente.unos !== valores.length)
      throw new Error("un valor por cada uno");
    this.valores = valores;
  }

  leer(i: number) {
    if (!this.presente.leer(i)) return { valor: undefined, indice: undefined };
    const indice = this.presente.rank(i);
    return { valor: this.valores[indice], indice };
  }

  posicionDe(j: number) {
    return this.presente.select(j)?.posicion;
  }
}

export interface NodoArbol {
  nombre: string;
  hijos: readonly NodoArbol[];
}

export interface EventoArbol {
  tipo: "entrar" | "salir";
  nodo: string;
}

export class ArbolParentesis {
  readonly bits: readonly number[];
  readonly eventos: readonly EventoArbol[];
  readonly nombres: readonly string[];
  readonly r: Rank;

  constructor(raiz: NodoArbol) {
    const bits: number[] = [];
    const eventos: EventoArbol[] = [];
    const nombres: string[] = [];
    const visitar = (n: NodoArbol) => {
      bits.push(1);
      eventos.push({ tipo: "entrar", nodo: n.nombre });
      nombres.push(n.nombre);
      n.hijos.forEach(visitar);
      bits.push(0);
      eventos.push({ tipo: "salir", nodo: n.nombre });
    };
    visitar(raiz);
    this.bits = bits;
    this.eventos = eventos;
    this.nombres = nombres;
    this.r = new Rank(bits, MANO);
  }

  exceso(p: number) {
    const unos = this.r.rank(p + 1);
    return unos - (p + 1 - unos);
  }

  posicion(k: number) {
    return this.r.select(k)!.posicion;
  }

  nodoEn(p: number) {
    return this.nombres[this.r.rank(p)]!;
  }

  cierre(p: number) {
    const objetivo = this.exceso(p) - 1;
    let mirados = 0;
    for (let q = p + 1; q < this.bits.length; q++) {
      mirados++;
      if (this.exceso(q) === objetivo) return { posicion: q, mirados };
    }
    throw new Error("paréntesis sin cerrar");
  }

  padre(p: number) {
    const objetivo = this.exceso(p) - 1;
    let mirados = 0;
    for (let q = p - 1; q >= 0; q--) {
      mirados++;
      if (this.bits[q] === 1 && this.exceso(q) === objetivo)
        return { posicion: q, mirados };
    }
    return { posicion: undefined, mirados };
  }

  hijos(p: number) {
    const posiciones: number[] = [];
    let mirados = 1;
    let q = p + 1;
    while (this.bits[q] === 1) {
      posiciones.push(q);
      const c = this.cierre(q);
      mirados += c.mirados + 1;
      q = c.posicion + 1;
    }
    return { posiciones, mirados };
  }
}

export interface Cambio {
  absolutos: number;
  relativos: number;
  palabras: number;
  total: number;
  tira: Rank;
}

function comparar(antes: Rank, despues: Rank): Cambio {
  const dif = (a: ArrayLike<number>, b: ArrayLike<number>) => {
    let c = Math.max(0, a.length - b.length) + Math.max(0, b.length - a.length);
    const n = Math.min(a.length, b.length);
    for (let i = 0; i < n; i++) if (a[i] !== b[i]) c++;
    return c;
  };
  const absolutos = dif(antes.absolutos, despues.absolutos);
  const relativos = dif(antes.relativos, despues.relativos);
  let palabras = 0;
  const bloques = Math.max(antes.relativos.length, despues.relativos.length);
  for (let b = 0; b < bloques; b++) {
    if (
      antes.palabras[b * 2] !== despues.palabras[b * 2] ||
      antes.palabras[b * 2 + 1] !== despues.palabras[b * 2 + 1]
    )
      palabras++;
  }
  return {
    absolutos,
    relativos,
    palabras,
    total: absolutos + relativos + palabras,
    tira: despues,
  };
}

const bitsDe = (r: Rank) => Array.from({ length: r.n }, (_, i) => r.leer(i));

export function cambiarBit(r: Rank, posicion: number) {
  const bits = bitsDe(r);
  bits[posicion] = 1 - bits[posicion]!;
  return comparar(r, new Rank(bits, r.config));
}

export function insertarBit(r: Rank, posicion: number, valor: number) {
  const bits = bitsDe(r);
  bits.splice(posicion, 0, valor);
  return comparar(r, new Rank(bits, r.config));
}
