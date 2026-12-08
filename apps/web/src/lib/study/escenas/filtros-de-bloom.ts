export const MULTIPLICADORES = [
  31, 37, 41, 43, 47, 53, 59, 61, 67, 71, 73, 79, 83, 89, 97, 101, 103, 107,
  109, 113, 127, 131, 137, 139,
] as const;

const RECORTE = 2147483647;

const A = "a".charCodeAt(0) - 1;

export function hashCon(palabra: string, multiplicador: number, semilla = 0) {
  let h = semilla;
  for (let i = 0; i < palabra.length; i++)
    h = (h * multiplicador + palabra.charCodeAt(i) - A) % RECORTE;
  return h;
}

export function leerPalabra(texto: string) {
  const t = texto.trim().toLowerCase();
  return /^[a-z]{1,10}$/.test(t) ? t : undefined;
}

export interface Tiro {
  funcion: number;
  hash: number;
  posicion: number;
}

export interface Mirada extends Tiro {
  valor: number;
}

export interface Consulta {
  miradas: Mirada[];
  quiza: boolean;
}

export interface OpcionesFiltro {
  m: number;
  k: number;
  doble?: boolean;
  conDuenos?: boolean;
  semilla?: number;
}

export class FiltroBloom {
  readonly m: number;
  readonly k: number;
  readonly doble: boolean;
  readonly semilla: number;
  readonly bits: Uint16Array;
  readonly duenos: string[][] | undefined;
  escrituras = 0;

  constructor(o: OpcionesFiltro) {
    this.m = o.m;
    this.k = o.k;
    this.doble = o.doble ?? false;
    this.semilla = o.semilla ?? 0;
    this.bits = new Uint16Array(o.m);
    this.duenos = o.conDuenos
      ? Array.from({ length: o.m }, () => [])
      : undefined;
  }

  tiros(palabra: string): Tiro[] {
    if (this.doble) {
      const h1 = hashCon(palabra, MULTIPLICADORES[0], this.semilla);
      const h2 = hashCon(palabra, MULTIPLICADORES[1], this.semilla);
      return Array.from({ length: this.k }, (_, i) => ({
        funcion: i,
        hash: h1 + i * h2,
        posicion: (h1 + i * h2) % this.m,
      }));
    }
    return Array.from({ length: this.k }, (_, i) => {
      const hash = hashCon(palabra, MULTIPLICADORES[i]!, this.semilla);
      return { funcion: i, hash, posicion: hash % this.m };
    });
  }

  anadir(palabra: string) {
    const tiros = this.tiros(palabra);
    for (const t of tiros) {
      this.encender(t.posicion, palabra);
      this.escrituras++;
    }
    return tiros;
  }

  encender(posicion: number, palabra: string) {
    this.bits[posicion] = 1;
    const d = this.duenos?.[posicion];
    if (d && !d.includes(palabra)) d.push(palabra);
  }

  consultar(palabra: string): Consulta {
    const miradas: Mirada[] = [];
    for (const t of this.tiros(palabra)) {
      const valor = this.bits[t.posicion]!;
      miradas.push({ ...t, valor });
      if (valor === 0) return { miradas, quiza: false };
    }
    return { miradas, quiza: true };
  }

  mirarTodo(palabra: string): Mirada[] {
    return this.tiros(palabra).map((t) => ({
      ...t,
      valor: this.bits[t.posicion]!,
    }));
  }

  apagar(palabra: string) {
    for (const t of this.tiros(palabra)) {
      this.bits[t.posicion] = 0;
      if (this.duenos) this.duenos[t.posicion] = [];
    }
  }

  unos() {
    let n = 0;
    for (let i = 0; i < this.m; i++) if (this.bits[i]) n++;
    return n;
  }

  conOtroTamano(m: number) {
    const otro = new FiltroBloom({ m, k: this.k, semilla: this.semilla });
    otro.bits.set(this.bits.subarray(0, Math.min(m, this.m)));
    return otro;
  }
}

export interface Resta {
  posicion: number;
  antes: number;
  despues: number;
}

export class FiltroContador {
  readonly m: number;
  readonly k: number;
  readonly filtro: FiltroBloom;

  constructor(m: number, k: number) {
    this.m = m;
    this.k = k;
    this.filtro = new FiltroBloom({ m, k, conDuenos: true });
  }

  get contadores() {
    return this.filtro.bits;
  }

  anadir(palabra: string) {
    const tiros = this.filtro.tiros(palabra);
    for (const t of tiros) {
      this.contadores[t.posicion]!++;
      const d = this.filtro.duenos![t.posicion]!;
      if (!d.includes(palabra)) d.push(palabra);
    }
    return tiros;
  }

  borrar(palabra: string): Resta[] {
    return this.filtro.tiros(palabra).map((t) => {
      const antes = this.contadores[t.posicion]!;
      const despues = Math.max(0, antes - 1);
      this.contadores[t.posicion] = despues;
      const d = this.filtro.duenos![t.posicion]!;
      this.filtro.duenos![t.posicion] = d.filter((p) => p !== palabra);
      return { posicion: t.posicion, antes, despues };
    });
  }

  consultar(palabra: string) {
    return this.filtro.consultar(palabra);
  }
}

export const tasaFormula = (m: number, n: number, k: number) =>
  (1 - Math.exp((-k * n) / m)) ** k;

export const kOptimo = (m: number, n: number) =>
  Math.max(1, Math.round((m / n) * Math.LN2));

export const bitsPorClave = (p: number) => 1.44 * Math.log2(1 / p);
