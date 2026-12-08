import type { Pregunta } from "./vector-dinamico";

export type Regla =
  | { tipo: "factor"; f: number }
  | { tipo: "suma"; k: number }
  | { tipo: "reserva"; n: number };

export const multiplicar = (f: number): Regla => ({ tipo: "factor", f });
export const sumar = (k: number): Regla => ({ tipo: "suma", k });

export const DUPLICAR = multiplicar(2);
export const UNO = sumar(1);
export const suma8 = sumar(8);

export function capacidadInicial(r: Regla) {
  return r.tipo === "suma" ? r.k : r.tipo === "reserva" ? r.n : 1;
}

function crecer(r: Regla, capacidad: number) {
  if (r.tipo === "suma") return capacidad + r.k;
  if (r.tipo === "reserva") return capacidad * 2;
  return Math.max(capacidad + 1, Math.floor(capacidad * r.f));
}

export interface Encoger {
  umbral: number;
}
export const MITAD: Encoger = { umbral: 2 };
export const CUARTO: Encoger = { umbral: 4 };

export class VectorMedido {
  private datos: (number | undefined)[];
  longitud = 0;
  capacidad: number;
  copias = 0;

  constructor(
    private readonly regla: Regla,
    private readonly encoger?: Encoger,
  ) {
    this.capacidad = capacidadInicial(regla);
    this.datos = Array.from({ length: this.capacidad });
  }

  private mudar(capacidad: number) {
    const nuevo: (number | undefined)[] = Array.from({ length: capacidad });
    for (let i = 0; i < this.longitud; i++) {
      nuevo[i] = this.datos[i];
      this.copias++;
    }
    this.datos = nuevo;
    this.capacidad = capacidad;
  }

  agregar(x: number) {
    if (this.longitud === this.capacidad)
      this.mudar(crecer(this.regla, this.capacidad));
    this.datos[this.longitud++] = x;
  }

  quitar() {
    this.datos[--this.longitud] = undefined;
    if (this.encoger && this.longitud * this.encoger.umbral === this.capacidad)
      this.mudar(this.capacidad / 2);
  }

  leer(i: number) {
    return this.datos[i];
  }
}

export interface Muestra {
  n: number;
  copias: number;
  costo: number;
  acumulado: number;
  capacidad: number;
}

export function medir(regla: Regla, n: number): Muestra[] {
  const v = new VectorMedido(regla);
  const out: Muestra[] = [];
  let acumulado = 0;
  for (let i = 1; i <= n; i++) {
    const antes = v.copias;
    v.agregar(i);
    const copias = v.copias - antes;
    acumulado += copias + 1;
    out.push({
      n: i,
      copias,
      costo: copias + 1,
      acumulado,
      capacidad: v.capacidad,
    });
  }
  return out;
}

export function contarCopias(regla: Regla, n: number) {
  let capacidad = capacidadInicial(regla);
  let copias = 0;
  while (capacidad < n) {
    copias += capacidad;
    capacidad = crecer(regla, capacidad);
  }
  return copias;
}

export function contarMudanzas(regla: Regla, n: number) {
  let capacidad = capacidadInicial(regla);
  let mudanzas = 0;
  while (capacidad < n) {
    mudanzas++;
    capacidad = crecer(regla, capacidad);
  }
  return mudanzas;
}

export function medirFactor(f: number) {
  const regla = multiplicar(f);
  let capacidad = 1;
  let copias = 0;
  let copiasPorValor = 0;
  let espacioLibre = 0;
  while (capacidad < 2_000_000) {
    copias += capacidad;
    const nueva = crecer(regla, capacidad);
    if (capacidad >= 10_000) {
      copiasPorValor = Math.max(copiasPorValor, copias / (capacidad + 1));
      espacioLibre = Math.max(espacioLibre, (nueva - capacidad - 1) / nueva);
    }
    capacidad = nueva;
  }
  return { copiasPorValor, espacioLibre };
}

export interface OperacionCruel {
  i: number;
  op: "agregar" | "quitar";
  longitud: number;
  capacidad: number;
  copias: number;
  costo: number;
}

export function cruel(encoger: Encoger, operaciones: number) {
  const v = new VectorMedido(multiplicar(2), encoger);
  for (let i = 0; i < 4; i++) v.agregar(i);
  const inicio = v.copias;
  let antes = inicio;
  const out: OperacionCruel[] = [];
  for (let i = 0; i < operaciones; i++) {
    const op = i % 2 === 0 ? ("agregar" as const) : ("quitar" as const);
    if (op === "agregar") v.agregar(i);
    else v.quitar();
    const copias = v.copias - antes;
    antes = v.copias;
    out.push({
      i: i + 1,
      op,
      longitud: v.longitud,
      capacidad: v.capacidad,
      copias,
      costo: copias + 1,
    });
  }
  return out;
}

export interface CeldaMonedas {
  valor: number | null;
  monedas: number;
}

export interface PasoMonedas {
  fase: "inicio" | "paga" | "lleno" | "copia";
  texto: string;
  celdas: CeldaMonedas[];
  viejo?: (number | null)[];
  banco: number;
  pago: number;
  vuelos?: { de: number; a: number }[];
  predice?: Pregunta | undefined;
}

const PAGO = 3;

export function monedas(): PasoMonedas[] {
  let celdas: CeldaMonedas[] = [
    { valor: 10, monedas: 0 },
    { valor: 20, monedas: 0 },
    { valor: null, monedas: 0 },
    { valor: null, monedas: 0 },
  ];
  let longitud = 2;
  let siguiente = 30;
  const banco = () => celdas.reduce((s, c) => s + c.monedas, 0);
  const copia = () => celdas.map((c) => ({ ...c }));
  const pasos: PasoMonedas[] = [
    {
      fase: "inicio",
      texto:
        "Capacidad 4 y longitud 2, justo tras crecer: las dos celdas llenas no tienen monedas.",
      celdas: copia(),
      banco: 0,
      pago: 0,
    },
  ];
  const pagar = (viejo?: (number | null)[]) => {
    const celda = celdas[longitud]!;
    celda.valor = siguiente;
    celda.monedas = PAGO - 1;
    longitud++;
    pasos.push({
      fase: "paga",
      texto: `Agregar ${siguiente} paga 3 monedas: 1 para escribir su valor y 2 que se quedan en su celda.`,
      celdas: copia(),
      ...(viejo ? { viejo } : {}),
      banco: banco(),
      pago: PAGO,
    });
    siguiente += 10;
  };
  pagar();
  pagar();
  pasos.push({
    fase: "lleno",
    texto: `Bloque lleno: ${banco()} monedas guardadas y ${longitud} valores que copiar. Justo lo que hace falta.`,
    celdas: copia(),
    banco: banco(),
    pago: 0,
  });
  const viejo = celdas.map((c) => c.valor);
  const conMonedas = celdas.flatMap((c, i) =>
    Array.from({ length: c.monedas }, () => i),
  );
  const vuelos = conMonedas.map((de, a) => ({ de, a }));
  celdas = Array.from({ length: 8 }, (_, i) => ({
    valor: viejo[i] ?? null,
    monedas: 0,
  }));
  pasos.push({
    fase: "copia",
    texto: `El bloque nuevo tiene 8 celdas. Cada copia gasta una moneda: las ${vuelos.length} se van y nadie pagó de más.`,
    celdas: copia(),
    viejo,
    banco: banco(),
    pago: 0,
    vuelos,
  });
  for (let i = 0; i < 4; i++) pagar(viejo);
  pasos.push({
    fase: "lleno",
    texto: `De nuevo lleno: ${banco()} monedas para ${longitud} valores. Cada agregar pagó 3, y el ahorro alcanza para toda la copia.`,
    celdas: copia(),
    viejo,
    banco: banco(),
    pago: 0,
    predice: {
      enunciado:
        "viene otra copia de 8 valores. ¿Cuántas monedas hay guardadas?",
      respuesta: banco(),
      opciones: [4, 8, 16].map((v) => ({ valor: v, etiqueta: String(v) })),
      pista: "Cuéntalas en las celdas: cada agregar dejó 2.",
    },
  });
  return pasos;
}

export interface Casilla {
  id: string;
  col: number;
  fila: number;
}

export function gauss(n: number) {
  const escalera: Casilla[] = [];
  const parejas: Casilla[] = [];
  const filas = n - 1;
  for (let f = 0; f < filas; f++) {
    const pareja = filas - 1 - f;
    for (let c = 0; c <= f; c++) {
      const id = `${f}-${c}`;
      escalera.push({ id, col: c, fila: f });
      parejas.push(
        f < pareja || f === pareja
          ? { id, col: c, fila: f }
          : { id, col: pareja + 1 + c, fila: pareja },
      );
    }
  }
  return { escalera, parejas };
}

export function potencias(k: number) {
  const filas: Casilla[] = [];
  const juntas: Casilla[] = [];
  let enFila = 0;
  for (let f = 0; f <= k; f++) {
    const largo = 2 ** f;
    for (let c = 0; c < largo; c++) {
      const id = `p${f}-${c}`;
      filas.push({ id, col: c, fila: f });
      if (f === k) juntas.push({ id, col: c, fila: 0 });
      else juntas.push({ id, col: enFila++, fila: 1 });
    }
  }
  return { filas, juntas };
}
