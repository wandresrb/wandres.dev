export interface Recta {
  a: number;
  b: number;
}

export const evaluar = (r: Recta, clave: number) => r.a * clave + r.b;

export function predecir(r: Recta, clave: number, n: number) {
  return Math.min(n - 1, Math.max(0, Math.round(evaluar(r, clave))));
}

export function ajustarExtremos(claves: readonly number[]): Recta {
  const n = claves.length;
  const primera = claves[0]!;
  const ultima = claves[n - 1]!;
  if (n < 2 || ultima === primera) return { a: 0, b: 0 };
  const a = (n - 1) / (ultima - primera);
  return { a, b: -a * primera };
}

export function ajustarMinimos(claves: readonly number[]): Recta {
  const n = claves.length;
  if (n < 2) return { a: 0, b: 0 };
  let suma = 0;
  for (const k of claves) suma += k;
  const mediaClave = suma / n;
  const mediaPos = (n - 1) / 2;
  let arriba = 0;
  let abajo = 0;
  for (let i = 0; i < n; i++) {
    const d = claves[i]! - mediaClave;
    arriba += d * (i - mediaPos);
    abajo += d * d;
  }
  const a = abajo === 0 ? 0 : arriba / abajo;
  return { a, b: mediaPos - a * mediaClave };
}

function alcance(claves: readonly number[], a: number) {
  let menor = Infinity;
  let mayor = -Infinity;
  for (let i = 0; i < claves.length; i++) {
    const resto = i - a * claves[i]!;
    if (resto < menor) menor = resto;
    if (resto > mayor) mayor = resto;
  }
  return { b: (menor + mayor) / 2, radio: (mayor - menor) / 2 };
}

export function ajustarMinimax(claves: readonly number[]): Recta {
  const n = claves.length;
  if (n < 2) return { a: 0, b: 0 };
  const inicio = ajustarExtremos(claves).a;
  let lo = 0;
  let hi = Math.max(inicio * 4, 1e-12);
  for (let vuelta = 0; vuelta < 120; vuelta++) {
    const m1 = lo + (hi - lo) / 3;
    const m2 = hi - (hi - lo) / 3;
    if (alcance(claves, m1).radio <= alcance(claves, m2).radio) hi = m2;
    else lo = m1;
  }
  const a = (lo + hi) / 2;
  return { a, b: alcance(claves, a).b };
}

export interface Medicion {
  difs: readonly number[];
  e: number;
  peor: number;
}

export function medir(claves: readonly number[], r: Recta): Medicion {
  const n = claves.length;
  const difs: number[] = [];
  let e = 0;
  let peor = 0;
  for (let i = 0; i < n; i++) {
    const d = predecir(r, claves[i]!, n) - i;
    difs.push(d);
    if (Math.abs(d) > e) {
      e = Math.abs(d);
      peor = i;
    }
  }
  return { difs, e, peor };
}

export type Veredicto = "igual" | "menor" | "mayor";

export interface Mirada {
  pos: number;
  valor: number;
  veredicto: Veredicto;
  lo: number;
  hi: number;
}

export interface Binaria {
  miradas: readonly Mirada[];
  pos: number | null;
}

export function binaria(
  claves: readonly number[],
  x: number,
  inicio = 0,
  fin = claves.length - 1,
): Binaria {
  const miradas: Mirada[] = [];
  let lo = inicio;
  let hi = fin;
  while (lo <= hi) {
    const mid = Math.floor((lo + hi) / 2);
    const valor = claves[mid]!;
    if (valor === x) {
      miradas.push({ pos: mid, valor, veredicto: "igual", lo, hi });
      return { miradas, pos: mid };
    }
    if (valor < x) lo = mid + 1;
    else hi = mid - 1;
    miradas.push({
      pos: mid,
      valor,
      veredicto: valor < x ? "menor" : "mayor",
      lo,
      hi,
    });
  }
  return { miradas, pos: null };
}

export interface Consulta {
  clave: number;
  exacta: number;
  p: number;
  e: number;
  lo: number;
  hi: number;
  miradas: readonly Mirada[];
  pos: number | null;
}

const ventana = (p: number, e: number, n: number) => ({
  lo: Math.max(0, p - e),
  hi: Math.min(n - 1, p + e),
});

export function consultar(
  claves: readonly number[],
  r: Recta,
  e: number,
  x: number,
): Consulta {
  const n = claves.length;
  const p = predecir(r, x, n);
  const { lo, hi } = ventana(p, e, n);
  const { miradas, pos } = binaria(claves, x, lo, hi);
  return { clave: x, exacta: evaluar(r, x), p, e, lo, hi, miradas, pos };
}

export const BYTES_NUMERO = 8;

export class IndiceRecta {
  readonly recta: Recta;
  readonly medicion: Medicion;

  constructor(
    readonly claves: readonly number[],
    ajuste: (c: readonly number[]) => Recta = ajustarMinimos,
  ) {
    this.recta = ajuste(claves);
    this.medicion = medir(claves, this.recta);
  }

  get e() {
    return this.medicion.e;
  }

  get bytes() {
    return 3 * BYTES_NUMERO;
  }

  buscar(x: number) {
    return consultar(this.claves, this.recta, this.e, x);
  }
}

export interface Tramo {
  desde: number;
  hasta: number;
  inicio: number;
  recta: Recta;
}

export function tramar(claves: readonly number[], eps: number): Tramo[] {
  const n = claves.length;
  const tramos: Tramo[] = [];
  let desde = 0;
  while (desde < n) {
    const k0 = claves[desde]!;
    let bajo = 0;
    let alto = Infinity;
    let hasta = desde;
    for (let i = desde + 1; i < n; i++) {
      const dx = claves[i]! - k0;
      const dy = i - desde;
      const nuevoBajo = Math.max(bajo, (dy - eps) / dx);
      const nuevoAlto = Math.min(alto, (dy + eps) / dx);
      if (nuevoBajo > nuevoAlto) break;
      bajo = nuevoBajo;
      alto = nuevoAlto;
      hasta = i;
    }
    const a = hasta === desde ? 0 : (bajo + alto) / 2;
    tramos.push({
      desde,
      hasta,
      inicio: k0,
      recta: { a, b: desde - a * k0 },
    });
    desde = hasta + 1;
  }
  return tramos;
}

export interface ConsultaTramos {
  clave: number;
  pasosTramo: number;
  tramo: number;
  exacta: number;
  p: number;
  lo: number;
  hi: number;
  miradas: readonly Mirada[];
  pos: number | null;
}

export class IndiceTramos {
  readonly tramos: readonly Tramo[];
  private readonly inicios: readonly number[];

  constructor(
    readonly claves: readonly number[],
    readonly eps: number,
  ) {
    this.tramos = tramar(claves, eps);
    this.inicios = this.tramos.map((t) => t.inicio);
  }

  get bytes() {
    return 3 * BYTES_NUMERO * this.tramos.length;
  }

  private tramoDe(x: number) {
    let lo = 0;
    let hi = this.inicios.length - 1;
    let pasos = 0;
    let t = 0;
    while (lo <= hi) {
      const mid = Math.floor((lo + hi) / 2);
      pasos++;
      if (this.inicios[mid]! <= x) {
        t = mid;
        lo = mid + 1;
      } else hi = mid - 1;
    }
    return { t, pasos };
  }

  buscar(x: number): ConsultaTramos {
    const { t, pasos } = this.tramoDe(x);
    const tramo = this.tramos[t]!;
    const exacta = evaluar(tramo.recta, x);
    const p = Math.min(tramo.hasta, Math.max(tramo.desde, Math.round(exacta)));
    const lo = Math.max(tramo.desde, p - this.eps);
    const hi = Math.min(tramo.hasta, p + this.eps);
    const { miradas, pos } = binaria(this.claves, x, lo, hi);
    return {
      clave: x,
      pasosTramo: pasos,
      tramo: t,
      exacta,
      p,
      lo,
      hi,
      miradas,
      pos,
    };
  }
}

export interface ArbolContado {
  niveles: number;
  nodos: number;
  copias: number;
  punteros: number;
  bytes: number;
}

export function contarArbol(n: number, hijos = 100): ArbolContado {
  let abajo = Math.ceil(n / hijos);
  let niveles = 0;
  let nodos = 0;
  let copias = 0;
  let punteros = 0;
  while (abajo > 1) {
    const arriba = Math.ceil(abajo / hijos);
    niveles++;
    nodos += arriba;
    punteros += abajo;
    copias += abajo - arriba;
    abajo = arriba;
  }
  return {
    niveles,
    nodos,
    copias,
    punteros,
    bytes: (copias + punteros) * BYTES_NUMERO,
  };
}

export interface Insertado {
  claves: readonly number[];
  movidas: number;
  pos: number;
}

export function insertar(claves: readonly number[], x: number): Insertado {
  const pos = claves.findIndex((k) => k >= x);
  const lugar = pos < 0 ? claves.length : pos;
  if (claves[lugar] === x) return { claves, movidas: 0, pos: lugar };
  return {
    claves: [...claves.slice(0, lugar), x, ...claves.slice(lugar)],
    movidas: claves.length - lugar,
    pos: lugar,
  };
}

export class ArrayConHuecos {
  private celdas: (number | null)[];

  constructor(claves: readonly number[], cadaCuanto: number) {
    this.celdas = [];
    claves.forEach((k, i) => {
      this.celdas.push(k);
      if ((i + 1) % cadaCuanto === 0) this.celdas.push(null);
    });
  }

  get foto(): readonly (number | null)[] {
    return [...this.celdas];
  }

  insertar(x: number) {
    let lugar = this.celdas.findIndex((k) => k !== null && k > x);
    if (lugar < 0) lugar = this.celdas.length;
    let hueco = lugar;
    while (hueco < this.celdas.length && this.celdas[hueco] !== null) hueco++;
    if (hueco === this.celdas.length) this.celdas.push(null);
    const movidas = hueco - lugar;
    this.celdas.splice(hueco, 1);
    this.celdas.splice(lugar, 0, x);
    return movidas;
  }
}

export interface Bloque {
  desde: number;
  hasta: number;
  menor: number;
  mayor: number;
}

export function resumirBloques(
  claves: readonly number[],
  tamano: number,
): Bloque[] {
  const bloques: Bloque[] = [];
  for (let i = 0; i < claves.length; i += tamano) {
    const hasta = Math.min(claves.length, i + tamano) - 1;
    bloques.push({
      desde: i,
      hasta,
      menor: claves[i]!,
      mayor: claves[hasta]!,
    });
  }
  return bloques;
}

export const bloquesPosibles = (bloques: readonly Bloque[], x: number) =>
  bloques.filter((b) => b.menor <= x && x <= b.mayor);
