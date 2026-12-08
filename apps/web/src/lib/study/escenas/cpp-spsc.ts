import { Cinta, type FotoCeldas, type PasoCeldas } from "./cpp-celdas";
import { Grabador, type PasoTraza } from "./cpp-traza";

export const CAPACIDAD = 2;

export class Spsc {
  head = 0;
  tail = 0;
  datos: number[] = Array.from({ length: CAPACIDAD }, () => 0);

  poner(x: number) {
    if (this.tail - this.head === CAPACIDAD) return false;
    this.datos[this.tail % CAPACIDAD] = x;
    this.tail += 1;
    return true;
  }

  sacar() {
    if (this.head === this.tail) return undefined;
    const x = this.datos[this.head % CAPACIDAD]!;
    this.head += 1;
    return x;
  }

  ver(que: string) {
    return `${que} head=${this.head} tail=${this.tail} [${this.datos.join(", ")}]`;
  }
}

export const CODIGO_SPSC = [
  "bool poner(int x) {",
  "    std::size_t t = tail_.load(relaxed);",
  "    if (t - head_.load(acquire) == N) return false;",
  "    datos_[t % N] = x;",
  "    tail_.store(t + 1, release);",
  "    return true;",
  "}",
  "std::optional<int> sacar() {",
  "    std::size_t h = head_.load(relaxed);",
  "    if (h == tail_.load(acquire)) return std::nullopt;",
  "    int x = datos_[h % N];",
  "    head_.store(h + 1, release);",
  "    return x;",
  "}",
];

export type Op = { que: "poner"; x: number } | { que: "sacar" };

export class ColaEnEscena {
  q = new Spsc();
  private c = new Cinta();
  private vivas = new Set<number>();
  private g = new Grabador<FotoCeldas>(() => this.c.foto());

  constructor() {
    this.pintar();
  }

  get pasos() {
    return this.g.pasos;
  }

  private pintar(foco?: number) {
    this.c.tira(
      "datos",
      "datos_",
      this.q.datos.map((v, k) => (this.vivas.has(k) ? v : "-")),
      false,
    );
    const h = this.q.head % CAPACIDAD;
    const t = this.q.tail % CAPACIDAD;
    this.c.marca("datos", "head", h);
    this.c.marca("datos", "tail", t);
    if (foco !== undefined) this.c.enfocar("datos", foco);
    this.c.cuenta("head", this.q.head);
    this.c.cuenta("tail", this.q.tail);
    this.c.cuenta("dentro", this.q.tail - this.q.head);
  }

  ejecutar(op: Op) {
    if (op.que === "poner") {
      const k = this.q.tail % CAPACIDAD;
      const ok = this.q.poner(op.x);
      if (ok) this.vivas.add(k);
      this.pintar(ok ? k : undefined);
      this.c.salida.push(`poner(${op.x}): ${ok}`);
      this.g.paso(
        ok ? [3, 4] : 2,
        () => {},
        ok
          ? `\`${this.q.tail - 1} % 2 = ${k}\`: escribe en la celda ${k} y publica \`tail\` = ${this.q.tail}.`
          : `\`${this.q.tail} - ${this.q.head} == 2\`: llena. Devuelve \`false\`.`,
      );
      return ok;
    }
    const k = this.q.head % CAPACIDAD;
    const x = this.q.sacar();
    if (x !== undefined) this.vivas.delete(k);
    this.pintar(x === undefined ? undefined : k);
    this.c.salida.push(`sacar(): ${x ?? "nada"}`);
    this.g.paso(
      x === undefined ? 9 : [10, 11],
      () => {},
      x === undefined
        ? "`head == tail`: vacía."
        : `Lee ${x} de la celda ${k} y publica \`head\` = ${this.q.head}. La celda ya se puede reescribir.`,
    );
    return x;
  }

  pregunta(p: Parameters<Grabador<FotoCeldas>["pregunta"]>[1]) {
    this.g.pregunta(0, p);
  }
}

export const RESUELTO: readonly Op[] = [
  { que: "poner", x: 7 },
  { que: "poner", x: 8 },
  { que: "poner", x: 9 },
  { que: "sacar" },
  { que: "poner", x: 9 },
  { que: "sacar" },
  { que: "sacar" },
  { que: "sacar" },
];

export function pasosResuelto(): PasoCeldas[] {
  const c = new ColaEnEscena();
  RESUELTO.forEach((op, i) => {
    if (i === 2)
      c.pregunta({
        pregunta: "Hay 2 valores y la capacidad es 2. ¿Qué hace `poner(9)`?",
        opciones: [
          { id: "false", texto: "Devuelve `false`" },
          { id: "pisa", texto: "Pisa la celda 0" },
        ],
        respuesta: () => (c.q.datos[0] === 9 ? "pisa" : "false"),
        pista: "`tail - head` vale 2, y eso es `N`.",
        acierto: "Corre.",
      });
    if (i === 4)
      c.pregunta({
        pregunta: "`tail` vale 2. ¿En qué celda escribe `poner(9)`?",
        opciones: [
          { id: "0", texto: "Celda 0" },
          { id: "1", texto: "Celda 1" },
        ],
        respuesta: () => String((c.q.tail - 1) % CAPACIDAD),
        pista: "`2 % 2`. La celda 0 ya se leyó.",
        acierto: "Corre.",
      });
    c.ejecutar(op);
  });
  for (const p of c.pasos) p.codigo = CODIGO_SPSC;
  return c.pasos;
}

export const CAPACIDAD_COPIA = 8;
export const LOTE = 4;

export const CODIGO_COPIA = [
  "std::size_t copia_head_ = 0;  // solo la toca el productor",
  "bool poner(int x) {",
  "    std::size_t t = tail_.load(relaxed);",
  "    if (t - copia_head_ == N) {",
  "        copia_head_ = head_.load(acquire);",
  "        if (t - copia_head_ == N) return false;",
  "    }",
  "    datos_[t % N] = x;",
  "    tail_.store(t + 1, release);",
  "    return true;",
  "}",
  "// sacar hace lo mismo con copia_tail_",
];

export function lecturasAjenas(rondas: number) {
  let head = 0;
  let tail = 0;
  let copiaHead = 0;
  let copiaTail = 0;
  let sin = 0;
  let con = 0;
  const ronda = () => {
    for (let k = 0; k < LOTE; k++) {
      sin += 1;
      if (tail - copiaHead === CAPACIDAD_COPIA) {
        copiaHead = head;
        con += 1;
      }
      tail += 1;
    }
    for (let k = 0; k < LOTE; k++) {
      sin += 1;
      if (head === copiaTail) {
        copiaTail = tail;
        con += 1;
      }
      head += 1;
    }
  };
  for (let k = 0; k < rondas; k++) ronda();
  return { sin, con, head, tail };
}

export function pasosCopia(): PasoCeldas[] {
  const c = new Cinta();
  const g = new Grabador<FotoCeldas>(() => c.foto());
  const RONDAS = 3;
  const ver = (r: number) => {
    const x = lecturasAjenas(r);
    const celdas = Array.from({ length: CAPACIDAD_COPIA }, () => "-");
    c.tira("datos", "datos_", celdas, false);
    c.marca("datos", "head y tail", x.tail % CAPACIDAD_COPIA);
    c.cuenta("valores que pasaron", x.tail);
    c.cuenta("lecturas ajenas, sin copia", x.sin);
    c.cuenta("lecturas ajenas, con copia", x.con);
  };
  ver(0);
  g.paso(
    3,
    () => {},
    "Otra optimización habitual: cada hilo guarda su propia copia del índice ajeno. Solo lo relee con `acquire` cuando esa copia dice que la cola está llena o vacía.",
  );
  g.pregunta(3, {
    pregunta: `Pasan ${LOTE} valores por ronda, ${RONDAS} rondas. ¿Quién toca menos la línea compartida?`,
    opciones: [
      { id: "con", texto: "Con copia, muchas menos veces" },
      { id: "igual", texto: "Igual: cada operación debe mirar" },
    ],
    respuesta: () => {
      const x = lecturasAjenas(RONDAS);
      return x.con < x.sin ? "con" : "igual";
    },
    pista: "La copia puede estar vieja, y aun así decir que hay sitio.",
    acierto: "Corre.",
  });
  for (let r = 1; r <= RONDAS; r++)
    g.paso(
      r === RONDAS ? 4 : 3,
      () => ver(r),
      r === RONDAS
        ? `${lecturasAjenas(r).sin} lecturas contra ${lecturasAjenas(r).con}: casi nunca se toca la línea compartida.`
        : `Ronda ${r}.`,
    );
  return g.pasos.map((p) => ({ ...p, codigo: CODIGO_COPIA }));
}

export const DISTANCIAS = [8, 16, 32, 64, 128, 256];
export const NS_POR_SUMA = [6.0, 5.33, 5.34, 1.6, 1.6, 1.6];

export interface FotoLinea {
  visibles: readonly string[];
}

export function pasosLinea(): PasoTraza<FotoLinea>[] {
  const codigo = [
    "// dos hilos, cada uno suma en su contador",
    "// solo cambia cuántos bytes los separan",
  ];
  const lejos = NS_POR_SUMA.at(-1)!;
  const cerca = NS_POR_SUMA[0]!;
  return [
    {
      texto:
        "Los contadores no tienen nada en común, salvo que quizá viven cerca.",
      lineas: [0],
      foto: { visibles: [] },
      codigo,
      predice: {
        pregunta:
          "Si los separas más, sin cambiar nada más, ¿qué pasa con el tiempo?",
        opciones: [
          { id: "igual", texto: "Nada: son variables distintas" },
          { id: "baja", texto: "Baja" },
        ],
        respuesta: lejos < cerca ? "baja" : "igual",
        pista:
          "Las cachés mueven la memoria en bloques, no de variable en variable.",
      },
    },
    {
      texto: `A 8 bytes, ${cerca} ns por suma. Desde 64 bytes, ${lejos} ns. Medido en un Apple M4: en otra máquina el salto puede caer en otro sitio.`,
      lineas: [1],
      foto: { visibles: ["ns"] },
      codigo,
    },
  ];
}
