export type Programa = "r1" | "r2" | "bucle" | "formula";

export function contarPrograma(p: Programa, n: number) {
  let pasos = 0;
  switch (p) {
    case "r1":
      for (let i = 1; i <= n; i++) for (let j = 1; j <= n; j++) pasos++;
      break;
    case "r2":
      for (let a = 0; a < 9; a++) pasos++;
      for (let i = 1; i <= n; i++) pasos++;
      break;
    case "bucle":
      for (let i = 1; i <= n; i++) pasos++;
      break;
    case "formula":
      pasos++;
      break;
  }
  return pasos;
}

export function tablaEjemplo(n: number) {
  const a = Array.from({ length: n }, (_, k) => k);
  const veces = [1, 0, 0, 1];
  for (const _ of a) veces[1]!++;
  for (const _x of a) for (const _y of a) veces[2]!++;
  return {
    lineas: [
      { texto: "s ← 0", veces: veces[0]! },
      { texto: "s ← s + x", veces: veces[1]! },
      { texto: "c ← c + 1", veces: veces[2]! },
      { texto: "devolver s", veces: veces[3]! },
    ],
    total: veces.reduce((t, v) => t + v, 0),
  };
}

export function mitades(n: number) {
  const resto: number[] = [];
  let m = n;
  while (m > 1) {
    m = m / 2;
    resto.push(m);
  }
  return resto;
}

function ordenar(a: readonly number[]): { a: number[]; pasos: number } {
  if (a.length < 2) return { a: [...a], pasos: 0 };
  const m = Math.floor(a.length / 2);
  const izq = ordenar(a.slice(0, m));
  const der = ordenar(a.slice(m));
  const out: number[] = [];
  let i = 0;
  let j = 0;
  let pasos = izq.pasos + der.pasos;
  while (i < izq.a.length && j < der.a.length) {
    pasos++;
    if (izq.a[i]! <= der.a[j]!) out.push(izq.a[i++]!);
    else out.push(der.a[j++]!);
  }
  return {
    a: [...out, ...izq.a.slice(i), ...der.a.slice(j)],
    pasos,
  };
}

export type Llamada = "leer" | "contiene" | "borrar" | "ordenar";

export function medirLlamada(l: Llamada, n: number) {
  const a = Array.from({ length: n }, (_, k) => (k * 7919) % (n + 1));
  switch (l) {
    case "leer":
      return a[n - 1] === undefined ? 0 : 1;
    case "contiene":
      return buscar(a, -1).comparaciones;
    case "borrar": {
      let movidos = 0;
      for (let j = 1; j < n; j++) {
        a[j - 1] = a[j]!;
        movidos++;
      }
      return movidos;
    }
    case "ordenar":
      return ordenar(a).pasos;
  }
}

export const CLASES = [
  {
    id: "uno",
    notacion: "O(1)",
    lee: "constante",
    ejemplo: "leer una posición de un array",
  },
  {
    id: "log",
    notacion: "O(log n)",
    lee: "logarítmico",
    ejemplo: "buscar en un array ordenado",
  },
  {
    id: "lineal",
    notacion: "O(n)",
    lee: "lineal",
    ejemplo: "recorrer todos los valores",
  },
  {
    id: "nlogn",
    notacion: "O(n log n)",
    lee: "casi lineal",
    ejemplo: "ordenar bien",
  },
  {
    id: "cuadratica",
    notacion: "O(n²)",
    lee: "cuadrático",
    ejemplo: "dos bucles anidados",
  },
] as const;

export type ClaseId = (typeof CLASES)[number]["id"];

export function medirClase(id: ClaseId, n: number) {
  let pasos = 0;
  switch (id) {
    case "uno":
      pasos = 1;
      break;
    case "log":
      pasos = mitades(n).length;
      break;
    case "lineal":
      for (let i = 0; i < n; i++) pasos++;
      break;
    case "nlogn":
      for (let i = 0; i < n; i++) for (let m = n; m > 1; m = m / 2) pasos++;
      break;
    case "cuadratica":
      for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) pasos++;
      break;
  }
  return pasos;
}

export function pasosClase(id: ClaseId, n: number) {
  const log = Math.ceil(Math.log2(n));
  switch (id) {
    case "uno":
      return 1;
    case "log":
      return log;
    case "lineal":
      return n;
    case "nlogn":
      return n * log;
    case "cuadratica":
      return n * n;
  }
}

const SERIES = new Map<ClaseId, number[]>();

export function serieClase(id: ClaseId, hasta: number) {
  const hecha = SERIES.get(id);
  if (hecha && hecha.length >= hasta) return hecha.slice(0, hasta);
  const nueva = Array.from({ length: hasta }, (_, k) => medirClase(id, k + 1));
  SERIES.set(id, nueva);
  return nueva;
}

export function pasosConstantes(n: number) {
  let a = 0;
  for (let p = 0; p < 100; p++) for (let i = 0; i < n; i++) a++;
  let b = 0;
  for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) b++;
  return { a, b };
}

export function cruceConstantes() {
  let n = 1;
  for (; n < 1000; n++) {
    const { a, b } = pasosConstantes(n);
    if (a <= b) break;
  }
  return n;
}

const PASOS_POR_MS = 1_000_000;

const plural = (v: number, u: string) => `${v} ${v === 1 ? u : `${u}s`}`;

export function tiempoDe(pasos: number, veces = 1) {
  if (!Number.isFinite(pasos)) return "nunca";
  const ms = pasos / (PASOS_POR_MS * veces);
  const seg = ms / 1000;
  const min = seg / 60;
  const horas = min / 60;
  const anos = horas / (24 * 365.25);
  if (anos >= 1e6) return "nunca";
  if (anos >= 1) return plural(Math.round(anos), "año");
  if (horas >= 24) return plural(Math.round(horas / 24), "día");
  if (horas >= 1) return plural(Math.round(horas), "hora");
  if (min >= 1) return plural(Math.round(min), "minuto");
  if (seg >= 1) return `${Math.round(seg)} s`;
  if (ms >= 1) return `${Math.round(ms)} ms`;
  return "instantáneo";
}

export function maximo(a: readonly number[]) {
  let mayor = a[0]!;
  let comparaciones = 0;
  for (let i = 1; i < a.length; i++) {
    comparaciones++;
    if (a[i]! > mayor) mayor = a[i]!;
  }
  return comparaciones;
}

export function buscar(a: readonly number[], x: number) {
  let comparaciones = 0;
  for (let i = 0; i < a.length; i++) {
    comparaciones++;
    if (a[i] === x) return { comparaciones, posicion: i };
  }
  return { comparaciones, posicion: -1 };
}

export function porPosicion(n: number) {
  return Array.from({ length: n }, (_, p) => {
    const a = Array.from({ length: n }, (_, k) => (k === p ? 1 : 0));
    return buscar(a, 1).comparaciones;
  });
}

export function medirBuscar(n: number) {
  const cuentas = porPosicion(n);
  return {
    mejor: Math.min(...cuentas),
    peor: Math.max(...cuentas),
    promedio: cuentas.reduce((s, v) => s + v, 0) / n,
    noEsta: buscar(new Array<number>(n).fill(0), 1).comparaciones,
  };
}

export class Vector {
  constructor(
    public longitud: number,
    public capacidad: number,
  ) {}

  agregar() {
    let copias = 0;
    if (this.longitud === this.capacidad) {
      copias = this.longitud;
      this.capacidad = Math.max(1, this.capacidad * 2);
    }
    this.longitud++;
    return { copias, escrituras: 1 };
  }
}

export function tresCostos() {
  const v = new Vector(4, 4);
  return Array.from({ length: 4 }, () => v.agregar());
}

export function costosVector(n: number) {
  const v = new Vector(0, 1);
  return Array.from({ length: n }, () => {
    const c = v.agregar();
    return c.copias + c.escrituras;
  });
}

export class Carrito {
  pasos = 0;
  private readonly precios: number[];
  private guardado = 0;

  constructor(
    n: number,
    private readonly guarda: boolean,
  ) {
    this.precios = Array.from({ length: n }, (_, k) => k + 1);
    for (const p of this.precios) this.guardado += p;
  }

  total() {
    if (this.guarda) {
      this.pasos++;
      return this.guardado;
    }
    let s = 0;
    for (const p of this.precios) {
      s += p;
      this.pasos++;
    }
    return s;
  }

  casillas() {
    return this.precios.length + (this.guarda ? 1 : 0);
  }
}
