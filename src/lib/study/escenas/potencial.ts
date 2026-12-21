import type { PasoDeEscena, Pregunta } from "./alg-pregunta";

export const cifra = (v: number) =>
  (Math.abs(v) < 1e-9 ? 0 : v)
    .toLocaleString("es", { maximumFractionDigits: 2 })
    .replace("-", "−");

export const conSigno = (v: number) =>
  Math.abs(v) < 1e-9 ? "0" : v > 0 ? `+${cifra(v)}` : `−${cifra(-v)}`;

const cuentaDe = (real: number, cambio: number, total: number) =>
  `${cifra(real)} ${cambio < 0 ? "−" : "+"} ${cifra(Math.abs(cambio))} = ${cifra(total)}`;

const cuantos = (n: number, una: string, varias: string) =>
  `${n} ${n === 1 ? una : varias}`;

const SUB = "₀₁₂₃₄₅₆₇₈₉";
export const fiDeIndice = (i: number) =>
  `Φ${[...String(i)].map((d) => SUB[Number(d)]).join("")}`;

export type Bit = 0 | 1;
export type Bits = readonly Bit[];

export const binario = (b: Bits) => [...b].reverse().join("");
export const unos = (b: Bits) => b.filter((x) => x === 1).length;
export const valorDe = (b: Bits) =>
  b.reduce<number>((suma, x, i) => suma + x * 2 ** i, 0);
export const aBits = (valor: number, k: number): Bits =>
  Array.from({ length: k }, (_, i) => ((valor >> i) & 1) as Bit);

export const bitsPara = (valor: number, pasos: number) =>
  Math.max(4, (valor + pasos).toString(2).length);

export type LecturaBits =
  { ok: true; bits: Bits } | { ok: false; error: string };

export function leerBits(texto: string): LecturaBits {
  const t = texto.trim();
  if (!/^[01]+$/.test(t))
    return { ok: false, error: "Escribe solo ceros y unos, como 0101." };
  if (t.length < 2 || t.length > 7)
    return { ok: false, error: "Usa entre 2 y 7 bits." };
  if (!t.includes("0"))
    return {
      ok: false,
      error: "Con todos en 1 no queda bit libre: agrega un 0 a la izquierda.",
    };
  return { ok: true, bits: [...t].reverse().map((c) => Number(c) as Bit) };
}

export function incrementar(bits: Bits) {
  const b: Bit[] = [...bits];
  const tocados: number[] = [];
  let i = 0;
  while (b[i] === 1) {
    b[i] = 0;
    tocados.push(i);
    i += 1;
  }
  b[i] = 1;
  tocados.push(i);
  return { bits: b as Bits, tocados, t: i, real: i + 1 };
}

export type FaseUno = "inicio" | "mira" | "limpia" | "pone" | "fin";

export interface PasoUno extends PasoDeEscena {
  fase: FaseUno;
  bits: Bits;
  i: number;
  cambiados: readonly number[];
}

export function trazarIncremento(inicial: Bits, preguntar = false): PasoUno[] {
  const final = incrementar(inicial);
  const bits: Bit[] = [...inicial];
  const cambiados: number[] = [];
  const pasos: PasoUno[] = [];
  let i = 0;
  const foto = (fase: FaseUno, texto: string, pregunta?: Pregunta) =>
    pasos.push({
      fase,
      bits: [...bits],
      i,
      cambiados: [...cambiados],
      texto,
      ...(pregunta ? { pregunta } : {}),
    });
  foto(
    "inicio",
    `El contador vale ${binario(inicial)}. i empieza en 0: el bit de la derecha.`,
    preguntar
      ? {
          texto: `¿Cuántos bits cambian al incrementar ${binario(inicial)}?`,
          opciones: Array.from({ length: inicial.length }, (_, k) =>
            String(k + 1),
          ),
          respuesta: String(final.real),
          pista: "Cuenta los 1 seguidos desde la derecha y suma uno.",
        }
      : undefined,
  );
  while (bits[i] === 1) {
    foto("mira", `bits[${i}] vale 1: hay que seguir.`);
    bits[i] = 0;
    cambiados.push(i);
    foto(
      "limpia",
      `bits[${i}] pasa a 0, un cambio más, e i avanza a ${i + 1}.`,
    );
    i += 1;
  }
  foto("mira", `bits[${i}] vale 0: el bucle para aquí.`);
  bits[i] = 1;
  cambiados.push(i);
  foto("pone", `bits[${i}] pasa a 1.`);
  foto(
    "fin",
    `Queda ${binario(bits)}. Cambiaron ${final.real} ${final.real === 1 ? "bit" : "bits"}: ese es el costo de esta operación.`,
  );
  return pasos;
}

export interface PasoSerie extends PasoDeEscena {
  n: number;
  bits: Bits;
  k: number;
  columnas: readonly (readonly number[])[];
  real: number | undefined;
  suma: number;
  total: number;
}

export function trazarSerie(total: number, preguntar = false): PasoSerie[] {
  const k = bitsPara(0, total);
  let bits = aBits(0, k);
  const columnas: number[][] = [];
  const pasos: PasoSerie[] = [];
  let suma = 0;
  const foto = (
    n: number,
    real: number | undefined,
    texto: string,
    pregunta?: Pregunta,
  ) =>
    pasos.push({
      n,
      bits,
      k,
      columnas: [...columnas],
      real,
      suma,
      total,
      texto,
      ...(pregunta ? { pregunta } : {}),
    });
  foto(0, undefined, `Un contador de ${k} bits, en cero.`);
  for (let j = 1; j <= total; j += 1) {
    const r = incrementar(bits);
    if (preguntar && (j === 4 || j === 8))
      foto(j - 1, undefined, `El contador vale ${binario(bits)}.`, {
        texto: `El contador vale ${binario(bits)}. ¿Cuánto costará el incremento ${j}?`,
        opciones: ["1", "2", "3", "4"],
        respuesta: String(r.real),
        pista: "Cuenta los 1 seguidos desde la derecha y suma uno.",
      });
    bits = r.bits;
    columnas.push(r.tocados);
    suma += r.real;
    foto(
      j,
      r.real,
      `Incremento ${j}: queda ${binario(bits)} y cambia${r.real === 1 ? "" : "n"} ${r.real} ${r.real === 1 ? "bit" : "bits"}.`,
    );
  }
  foto(
    total,
    undefined,
    `${cuantos(total, "incremento", "incrementos")} ${total === 1 ? "cuesta" : "cuestan"} ${suma}: ${cifra(suma / total)} por operación. Multiplicar por el peor caso decía ${total * k}.`,
  );
  return pasos;
}

export interface Moneda {
  id: number;
  lugar: "llega" | "bit" | "pagada";
  pos: number;
}

export type FaseMonedas = "inicio" | "llega" | "paga" | "guarda" | "fin";

export interface PasoMonedas extends PasoDeEscena {
  fase: FaseMonedas;
  n: number;
  bits: Bits;
  monedas: readonly Moneda[];
  gastadas: number;
}

export function trazarMonedas(total: number, preguntar = false): PasoMonedas[] {
  const k = bitsPara(0, total);
  let bits: Bits = aBits(0, k);
  let monedas: Moneda[] = [];
  let id = 0;
  let gastadas = 0;
  const pasos: PasoMonedas[] = [];
  const foto = (
    fase: FaseMonedas,
    n: number,
    texto: string,
    pregunta?: Pregunta,
  ) =>
    pasos.push({
      fase,
      n,
      bits,
      monedas,
      gastadas,
      texto,
      ...(pregunta ? { pregunta } : {}),
    });
  foto("inicio", 0, "Contador en cero y ninguna moneda guardada.");
  for (let j = 1; j <= total; j += 1) {
    const r = incrementar(bits);
    const a = id;
    const b = id + 1;
    id += 2;
    monedas = [
      ...monedas.filter((m) => m.lugar !== "pagada"),
      { id: a, lugar: "llega", pos: 0 },
      { id: b, lugar: "llega", pos: 1 },
    ];
    foto(
      "llega",
      j,
      `Incremento ${j}: llegan 2 monedas, y cambiarán ${r.real} ${r.real === 1 ? "bit" : "bits"}.`,
      preguntar && r.t >= 2
        ? {
            texto: `Cambiarán ${r.real} bits y solo llegan 2 monedas. ¿Cuántas hay que pedir prestadas?`,
            opciones: ["Ninguna", "1", "2"],
            respuesta: "Ninguna",
            pista: "Mira qué tiene encima cada bit en 1.",
          }
        : undefined,
    );
    if (r.t > 0) {
      const ceros = r.tocados.slice(0, r.t);
      monedas = monedas.map((m) => {
        const k2 = ceros.indexOf(m.pos);
        return m.lugar === "bit" && k2 >= 0
          ? { ...m, lugar: "pagada" as const, pos: k2 }
          : m;
      });
      gastadas += r.t;
      bits = bits.map((x, i) => (i < r.t ? 0 : x));
      foto(
        "paga",
        j,
        `${r.t} ${r.t === 1 ? "bit vuelve" : "bits vuelven"} a 0, y cada uno paga con la moneda que ya tenía.`,
      );
    }
    bits = r.bits;
    gastadas += 1;
    monedas = monedas.map((m) => {
      if (m.id === a) return { ...m, lugar: "pagada" as const, pos: r.t };
      if (m.id === b) return { ...m, lugar: "bit" as const, pos: r.t };
      return m;
    });
    foto(
      "guarda",
      j,
      `Una moneda paga el cambio de bits[${r.t}] a 1. La otra se queda pegada sobre él.`,
    );
  }
  monedas = monedas.filter((m) => m.lugar !== "pagada");
  foto(
    "fin",
    total,
    `${gastadas} monedas gastadas de ${total * 2} recibidas. Las ${monedas.length} que quedan son los bits en 1: la cuenta nunca se quedó en rojo.`,
  );
  return pasos;
}

export type Operacion =
  | { tipo: "incrementar" }
  | { tipo: "meter" }
  | { tipo: "sacar"; k: number }
  | { tipo: "push" };

export type Estado =
  | { tipo: "contador"; bits: Bits }
  | { tipo: "pila"; valores: readonly number[]; siguiente: number }
  | { tipo: "array"; n: number; c: number };

export type Crecer = "duplicar" | "de-uno";

export type MedidaFi =
  "unos" | "menos-unos" | "tamano" | "2n-c" | "n-c" | "c-n";

export type Contabilidad = { medida: MedidaFi } | { cuota: number };

export function fiDe(medida: MedidaFi, e: Estado): number {
  if (e.tipo === "contador")
    return medida === "menos-unos" ? -unos(e.bits) : unos(e.bits);
  if (e.tipo === "pila") return e.valores.length;
  if (medida === "n-c") return e.n - e.c;
  if (medida === "c-n") return e.c - e.n;
  return 2 * e.n - e.c;
}

export function aplicar(e: Estado, op: Operacion, crecer: Crecer = "duplicar") {
  if (e.tipo === "contador" && op.tipo === "incrementar") {
    const r = incrementar(e.bits);
    return {
      despues: { ...e, bits: r.bits },
      real: r.real,
      tocados: r.tocados as readonly number[],
      sacados: [] as readonly number[],
      copia: 0,
    };
  }
  if (e.tipo === "pila" && op.tipo === "meter")
    return {
      despues: {
        ...e,
        valores: [...e.valores, e.siguiente],
        siguiente: e.siguiente + 1,
      },
      real: 1,
      tocados: [e.valores.length] as readonly number[],
      sacados: [] as readonly number[],
      copia: 0,
    };
  if (e.tipo === "pila" && op.tipo === "sacar") {
    const s = Math.min(op.k, e.valores.length);
    const queda = e.valores.length - s;
    return {
      despues: { ...e, valores: e.valores.slice(0, queda) },
      real: s,
      tocados: [] as readonly number[],
      sacados: e.valores.slice(queda),
      copia: 0,
    };
  }
  if (e.tipo === "array" && op.tipo === "push") {
    const lleno = e.n === e.c;
    const c = !lleno
      ? e.c
      : crecer === "duplicar"
        ? Math.max(1, 2 * e.c)
        : e.c + 1;
    return {
      despues: { ...e, n: e.n + 1, c },
      real: lleno ? e.n + 1 : 1,
      tocados: [e.n] as readonly number[],
      sacados: [] as readonly number[],
      copia: lleno ? e.n : 0,
    };
  }
  throw new Error(`${op.tipo} no se aplica a ${e.tipo}`);
}

export const nombreDe = (op: Operacion) =>
  op.tipo === "incrementar"
    ? "incrementar"
    : op.tipo === "sacar"
      ? `sacar_varios(${op.k})`
      : op.tipo;

export interface Asiento {
  op: Operacion;
  antes: Estado;
  despues: Estado;
  real: number;
  fiAntes: number;
  fi: number;
  cambio: number;
  amortizado: number;
  tocados: readonly number[];
  sacados: readonly number[];
  copia: number;
}

export function llevarCuenta(
  inicial: Estado,
  ops: readonly Operacion[],
  cuenta: Contabilidad,
  crecer: Crecer = "duplicar",
) {
  const asientos: Asiento[] = [];
  let e = inicial;
  const fiInicial = "medida" in cuenta ? fiDe(cuenta.medida, inicial) : 0;
  let fi = fiInicial;
  for (const op of ops) {
    const r = aplicar(e, op, crecer);
    const nuevo =
      "medida" in cuenta
        ? fiDe(cuenta.medida, r.despues)
        : fi + cuenta.cuota - r.real;
    asientos.push({
      op,
      antes: e,
      despues: r.despues,
      real: r.real,
      fiAntes: fi,
      fi: nuevo,
      cambio: nuevo - fi,
      amortizado: r.real + nuevo - fi,
      tocados: r.tocados,
      sacados: r.sacados,
      copia: r.copia,
    });
    e = r.despues;
    fi = nuevo;
  }
  return { asientos, fiInicial };
}

export interface Balance {
  reales: number;
  amortizados: number;
  fiInicial: number;
  fiFinal: number;
  cubre: boolean;
  minimo: number;
}

export function balance(
  asientos: readonly Asiento[],
  fiInicial: number,
): Balance {
  const reales = asientos.reduce((s, a) => s + a.real, 0);
  const amortizados = asientos.reduce((s, a) => s + a.amortizado, 0);
  return {
    reales,
    amortizados,
    fiInicial,
    fiFinal: asientos.at(-1)?.fi ?? fiInicial,
    cubre: reales <= amortizados + 1e-9,
    minimo: Math.min(fiInicial, ...asientos.map((a) => a.fi)),
  };
}

export const primerRojo = (asientos: readonly Asiento[]) => {
  const k = asientos.findIndex((a) => a.fi < 0);
  return k < 0 ? undefined : k + 1;
};

export interface PasoSaldo extends PasoDeEscena {
  asientos: readonly Asiento[];
  fiInicial: number;
  inicial: Estado;
  hechas: number;
}

function relatar(a: Asiento, cuota: number | undefined) {
  const numero = a.despues.tipo === "array" ? a.despues.n : 0;
  const cuenta = cuentaDe(a.real, a.cambio, a.amortizado);
  const rojo =
    a.fi < 0 ? ` Φ queda en ${cifra(a.fi)}: la cuenta está en rojo.` : "";
  if (cuota !== undefined) {
    const qué = a.copia ? `copia ${a.copia} y cuesta ${a.real}` : "cuesta 1";
    return `Push ${numero}: ${qué}, y la cuota deposita ${cuota}. Saldo: ${cifra(a.fi)}.${a.fi < 0 ? " En rojo." : ""}`;
  }
  if (a.op.tipo === "incrementar")
    return `Cambian ${a.real} ${a.real === 1 ? "bit" : "bits"}, y Φ cambia en ${conSigno(a.cambio)}. Amortizado: ${cuenta}.${rojo}`;
  if (a.op.tipo === "meter")
    return `Meter cuesta 1 y deja un valor más: Φ sube a ${a.fi}. Amortizado: ${cuenta}.`;
  if (a.op.tipo === "sacar")
    return a.real === 0
      ? "La pila está vacía: no saca nada y no cuesta nada."
      : `Saca ${a.real} y cuesta ${a.real}. Φ baja a ${a.fi}: los valores pagan su salida. Amortizado: ${cuenta}.`;
  return `Push ${numero}: ${a.copia ? `estaba lleno, copia ${a.copia} y escribe 1, costo ${a.real}` : "había espacio, costo 1"}. Amortizado: ${cuenta}.${rojo}`;
}

function pasosDe(
  inicial: Estado,
  corrida: ReturnType<typeof llevarCuenta>,
  apertura: string,
  cierre: string,
  opciones: {
    cuota?: number;
    preguntas?: ReadonlyMap<number, Pregunta>;
  } = {},
): PasoSaldo[] {
  const { asientos, fiInicial } = corrida;
  const base = { asientos, fiInicial, inicial };
  const pasos: PasoSaldo[] = [{ ...base, hechas: 0, texto: apertura }];
  asientos.forEach((a, k) => {
    const pregunta = opciones.preguntas?.get(k);
    if (pregunta && k === 0) pasos[0]!.pregunta = pregunta;
    else if (pregunta)
      pasos.push({
        ...base,
        hechas: k,
        texto: `Sigue ${nombreDe(a.op)}.`,
        pregunta,
      });
    pasos.push({ ...base, hechas: k + 1, texto: relatar(a, opciones.cuota) });
  });
  if (asientos.length)
    pasos.push({ ...base, hechas: asientos.length, texto: cierre });
  return pasos;
}

const veces = (op: Operacion, n: number): Operacion[] =>
  Array.from({ length: n }, () => op);

export const CONTADOR_VACIO = (k: number): Estado => ({
  tipo: "contador",
  bits: aBits(0, k),
});
export const PILA_VACIA: Estado = { tipo: "pila", valores: [], siguiente: 1 };
export const ARRAY_VACIO: Estado = { tipo: "array", n: 0, c: 0 };

export const INCREMENTOS = (n: number) => veces({ tipo: "incrementar" }, n);
export const PUSHES = (n: number) => veces({ tipo: "push" }, n);

export function saldoContador(
  ops: readonly Operacion[],
  preguntar = false,
): PasoSaldo[] {
  const inicial = CONTADOR_VACIO(bitsPara(0, ops.length));
  const corrida = llevarCuenta(inicial, ops, { medida: "unos" });
  const b = balance(corrida.asientos, 0);
  const preguntas = new Map<number, Pregunta>();
  if (preguntar && ops.length >= 8)
    preguntas.set(7, {
      texto:
        "El contador vale 0111 y este incremento cambia 4 bits. ¿Cuál es su amortizado?",
      opciones: ["2", "4", "6"],
      respuesta: "2",
      pista: "Tres unos caen y uno sube: Φ baja 2. Costo real + cambio de Φ.",
    });
  return pasosDe(
    inicial,
    corrida,
    "Φ es el número de bits en 1. Cada columna será un incremento.",
    `${cuantos(ops.length, "incremento", "incrementos")}: reales ${b.reales}, amortizados ${b.amortizados}. La diferencia, ${b.fiFinal}, es lo que sigue guardado.`,
    { preguntas },
  );
}

export type Caso = "valido" | "inicio" | "credito";

export function saldoCaso(
  caso: Caso,
  ops: readonly Operacion[],
  desde: Bits,
  preguntar = false,
): PasoSaldo[] {
  const comienzo = caso === "inicio" ? desde : aBits(0, 4);
  const k = Math.max(comienzo.length, bitsPara(valorDe(comienzo), ops.length));
  const inicial: Estado = {
    tipo: "contador",
    bits: aBits(valorDe(comienzo), k),
  };
  const corrida = llevarCuenta(inicial, ops, {
    medida: caso === "credito" ? "menos-unos" : "unos",
  });
  const b = balance(corrida.asientos, corrida.fiInicial);
  const preguntas = new Map<number, Pregunta>();
  if (preguntar && caso === "inicio" && corrida.asientos[0])
    preguntas.set(0, {
      texto: `El contador vale ${binario(comienzo)} y el amortizado de cada incremento es 2. ¿El primero cuesta 2 o menos?`,
      opciones: ["Sí", "No, cuesta más"],
      respuesta: corrida.asientos[0].real <= 2 ? "Sí" : "No, cuesta más",
      pista: "Haz la suma y cuenta los bits que cambian.",
    });
  const apertura = {
    valido: "Φ empieza en 0 y cuenta los bits en 1: nunca es negativo.",
    inicio: `El contador ya vale ${binario(comienzo)}: Φ empieza en ${corrida.fiInicial}, y esos ahorros nadie los pagó.`,
    credito:
      "Φ = −(bits en 1): empieza en 0, pero cada bit en 1 lo hunde bajo cero.",
  }[caso];
  const cierre = {
    valido: `Reales ${b.reales}, amortizados ${b.amortizados}: la suma de amortizados cubre lo pagado.`,
    inicio: b.cubre
      ? `Reales ${b.reales}, amortizados ${b.amortizados}. Esta vez alcanzó, porque aquí la secuencia no gastó esos ahorros. Prueba con un 0111.`
      : `Reales ${b.reales}, amortizados ${b.amortizados}: no alcanza. Con el Φ(inicial) sumado, ${b.amortizados} + ${b.fiInicial} = ${b.amortizados + b.fiInicial}, sí.`,
    credito: b.cubre
      ? `Reales ${b.reales}, amortizados ${b.amortizados}. Haz más incrementos: un Φ negativo no promete nada.`
      : `Reales ${b.reales}, amortizados ${b.amortizados}: la cuenta dice menos de lo que se pagó. Se gastó a crédito, y esto ya no es una cota.`,
  }[caso];
  return pasosDe(inicial, corrida, apertura, cierre, { preguntas });
}

export function saldoPila(
  ops: readonly Operacion[],
  preguntar = false,
): PasoSaldo[] {
  const corrida = llevarCuenta(PILA_VACIA, ops, { medida: "tamano" });
  const b = balance(corrida.asientos, 0);
  const preguntas = new Map<number, Pregunta>();
  const k = corrida.asientos.findIndex((a) => a.real >= 2);
  if (preguntar && k >= 0) {
    const a = corrida.asientos[k]!;
    preguntas.set(k, {
      texto: `La pila tiene ${a.fiAntes} valores y ${nombreDe(a.op)} sacará ${a.real}. ¿Cuál es su amortizado?`,
      opciones: ["0", String(a.real), String(2 * a.real)],
      respuesta: "0",
      pista: "Φ baja exactamente lo que la operación cuesta.",
    });
  }
  const metes = ops.filter((o) => o.tipo === "meter").length;
  return pasosDe(
    PILA_VACIA,
    corrida,
    "Una pila vacía. Φ es su tamaño: cada valor guardado lleva una moneda.",
    `${cuantos(ops.length, "operación", "operaciones")}: costo ${b.reales}, y la cota, 2 por cada meter, dice ${2 * metes}. Da igual el orden.`,
    { preguntas },
  );
}

export function saldoArray(
  ops: readonly Operacion[],
  medida: MedidaFi,
  preguntar = false,
): PasoSaldo[] {
  const corrida = llevarCuenta(ARRAY_VACIO, ops, { medida });
  const { asientos } = corrida;
  const b = balance(asientos, 0);
  const preguntas = new Map<number, Pregunta>();
  if (preguntar && asientos.length >= 5)
    preguntas.set(4, {
      texto:
        "n = 4 y c = 4, así que Φ = 4. Este push copia 4 y escribe 1. ¿Cuál es su amortizado?",
      opciones: ["1", "3", "5"],
      respuesta: "3",
      pista:
        "Tras crecer, n = 5 y c = 8: Φ baja a 2. Costo real + cambio de Φ.",
    });
  const mayor = Math.max(...asientos.map((a) => a.amortizado), 0);
  const cierre = {
    "2n-c": `Amortizado de hasta ${mayor} y Φ nunca negativo: ${cuantos(ops.length, "push", "pushes")}: costo ${b.reales}, y 3n da ${3 * ops.length}.`,
    "n-c": `Amortizado de hasta ${mayor}, y suma ${b.amortizados}. Pero costaron ${b.reales}: Φ llegó a ${cifra(b.minimo)}, y esta cuenta no acota nada.`,
    "c-n": `Empieza en 0 y no es negativo, así que es válido. Mide lo vacío, no lo lleno: un solo push llegó a amortizado ${mayor}, y la cota no sirve.`,
  }[medida as "2n-c" | "n-c" | "c-n"];
  return pasosDe(
    ARRAY_VACIO,
    corrida,
    "Array vacío, con c = 0. Prueba el potencial que elegiste.",
    cierre,
    { preguntas },
  );
}

export function saldoCuota(
  ops: readonly Operacion[],
  cuota: number,
  crecer: Crecer,
  preguntar = false,
): PasoSaldo[] {
  const corrida = llevarCuenta(ARRAY_VACIO, ops, { cuota }, crecer);
  const rojo = primerRojo(corrida.asientos);
  const preguntas = new Map<number, Pregunta>();
  if (preguntar && rojo !== undefined)
    preguntas.set(0, {
      texto: `Cada push deposita ${cuota}. ¿En qué push cae en rojo la cuenta?`,
      opciones: ["En el 3", "En el 5", "En el 9"],
      respuesta: `En el ${rojo}`,
      pista: "Las copias caen en el 2, 3, 5 y 9. Lleva el saldo.",
    });
  const b = balance(corrida.asientos, 0);
  const cierre =
    rojo !== undefined
      ? `Con cuota ${cuota}, la cuenta cae en rojo en el push ${rojo}. Lo que cuesta de verdad, ${b.reales}, supera lo depositado.`
      : `Con cuota ${cuota}, ${cuantos(ops.length, "push", "pushes")}: costo ${b.reales}, y la cuenta nunca cayó en rojo.`;
  return pasosDe(
    ARRAY_VACIO,
    corrida,
    `Cada push deposita ${cuota} y paga lo que cueste.`,
    cierre,
    { cuota, preguntas },
  );
}

export type FaseSuma = "escribe" | "cancela" | "resto" | "suma" | "despeja";

export interface PasoSuma extends PasoDeEscena {
  fase: FaseSuma;
  asientos: readonly Asiento[];
  canceladas: number;
  balance: Balance;
}

export function trazarSuma(n: number, preguntar = false): PasoSuma[] {
  const k = bitsPara(0, n);
  const { asientos, fiInicial } = llevarCuenta(
    CONTADOR_VACIO(k),
    INCREMENTOS(n),
    { medida: "unos" },
  );
  const b = balance(asientos, fiInicial);
  const pasos: PasoSuma[] = [];
  const foto = (
    fase: FaseSuma,
    canceladas: number,
    texto: string,
    pregunta?: Pregunta,
  ) =>
    pasos.push({
      fase,
      asientos,
      canceladas,
      balance: b,
      texto,
      ...(pregunta ? { pregunta } : {}),
    });
  const primeras = Math.min(2, n - 1);
  foto(
    "escribe",
    0,
    `El amortizado de cada uno de los ${n} incrementos, con su fórmula: real + Φ(después) − Φ(antes).`,
  );
  for (let c = 1; c <= primeras; c += 1)
    foto(
      "cancela",
      c,
      `El ${fiDeIndice(c)} con que termina la fila ${c} es el ${fiDeIndice(c)} con que empieza la ${c + 1}. Uno suma y otro resta: se anulan.`,
    );
  foto(
    "resto",
    n - 1,
    `Cada Φ(después) es el Φ(antes) de la fila siguiente, así que todas las parejas se anulan. Solo sobreviven ${fiDeIndice(0)} y ${fiDeIndice(n)}.`,
    preguntar
      ? {
          texto: "Si cada pareja se anula, ¿qué Φ quedan en la suma?",
          opciones: [
            "Ninguno",
            `Solo ${fiDeIndice(0)} y ${fiDeIndice(n)}`,
            "Todos",
          ],
          respuesta: `Solo ${fiDeIndice(0)} y ${fiDeIndice(n)}`,
          pista:
            "La primera fila resta un Φ que nadie suma, y la última suma uno que nadie resta.",
        }
      : undefined,
  );
  foto(
    "suma",
    n - 1,
    `Suma de amortizados = suma de reales + Φ(final) − Φ(inicial): ${b.amortizados} = ${b.reales} + ${b.fiFinal} − ${b.fiInicial}.`,
  );
  foto(
    "despeja",
    n - 1,
    `Despejando, suma de reales = ${b.amortizados} − ${b.fiFinal} + ${b.fiInicial} = ${b.reales}.`,
  );
  return pasos;
}

export type Regla = "pequeno" | "grande";

const log2 = Math.log2;

export const tamDe = (etiqueta: readonly number[], x: number) =>
  etiqueta.filter((e) => e === etiqueta[x]).length;

export const fiConjuntos = (etiqueta: readonly number[], n: number) =>
  etiqueta.reduce((s, _, x) => s + aporte(etiqueta, x, n), 0);

export const aporte = (etiqueta: readonly number[], x: number, n: number) =>
  log2(n / tamDe(etiqueta, x));

export const miembros = (etiqueta: readonly number[], x: number) =>
  etiqueta.flatMap((e, i) => (e === etiqueta[x] ? [i] : []));

const conjunto = (ids: readonly number[]) => `{${ids.join(", ")}}`;

export function unir(
  etiqueta: readonly number[],
  x: number,
  y: number,
  regla: Regla,
) {
  const a = miembros(etiqueta, x);
  const b = miembros(etiqueta, y);
  const reescribeB =
    regla === "pequeno" ? b.length <= a.length : b.length >= a.length;
  const reescritos = reescribeB ? b : a;
  const queda = etiqueta[reescribeB ? x : y]!;
  return {
    etiqueta: etiqueta.map((e, i) =>
      reescritos.includes(i) ? queda : e,
    ) as readonly number[],
    reescritos,
  };
}

export const mismoConjunto = (e: readonly number[], x: number, y: number) =>
  e[x] === e[y];

export type FaseUnion = "inicio" | "crea" | "mira" | "reescribe" | "fin";

export interface PasoUnion extends PasoDeEscena {
  fase: FaseUnion;
  etiqueta: readonly number[];
  n: number;
  foco: readonly number[];
  reescritos: readonly number[];
  real: number | undefined;
  fi: number;
  amortizado: number | undefined;
  total: number;
}

const separados = (n: number) => Array.from({ length: n }, (_, i) => i);

export function trazarCrear(n: number, preguntar = false): PasoUnion[] {
  const pasos: PasoUnion[] = [];
  const foto = (
    fase: FaseUnion,
    creados: number,
    texto: string,
    extra: Partial<PasoUnion> = {},
  ) => {
    const etiqueta = separados(creados);
    pasos.push({
      fase,
      etiqueta,
      n,
      foco: [],
      reescritos: [],
      real: undefined,
      fi: etiqueta.length * log2(n),
      amortizado: undefined,
      total: 0,
      texto,
      ...extra,
    });
  };
  foto(
    "inicio",
    0,
    "La estructura empieza vacía: sin elementos, la suma de Φ no tiene términos.",
    preguntar
      ? {
          pregunta: {
            texto: "Sin ningún elemento, ¿cuánto vale Φ?",
            opciones: ["0", String(n * log2(n))],
            respuesta: "0",
            pista: "Φ suma un término por elemento, y aquí no hay ninguno.",
          },
        }
      : {},
  );
  for (let m = 1; m <= n; m += 1)
    foto(
      "crea",
      m,
      `Crear el elemento ${m - 1} cuesta 1 y sube Φ en ${log2(n)}: amortizado 1 + ${log2(n)} = ${1 + log2(n)}.`,
      {
        foco: [m - 1],
        real: 1,
        amortizado: 1 + log2(n),
      },
    );
  foto(
    "fin",
    n,
    `Φ llegó a ${n * log2(n)}, y ya está pagado: lo pusieron los ${n} elementos al crearse.`,
  );
  return pasos;
}

export interface OpcionesUniones {
  preguntarEn?: number | undefined;
  sobre?: "etiquetas" | "fi" | undefined;
  conFi?: boolean;
  apertura?: string;
}

export function trazarUniones(
  n: number,
  pares: readonly (readonly [number, number])[],
  regla: Regla,
  o: OpcionesUniones = {},
): PasoUnion[] {
  let etiqueta: readonly number[] = separados(n);
  let total = 0;
  const pasos: PasoUnion[] = [];
  const foto = (
    fase: FaseUnion,
    texto: string,
    extra: Partial<PasoUnion> = {},
  ) =>
    pasos.push({
      fase,
      etiqueta,
      n,
      foco: [],
      reescritos: [],
      real: undefined,
      fi: fiConjuntos(etiqueta, n),
      amortizado: undefined,
      total,
      texto,
      ...extra,
    });
  foto("inicio", o.apertura ?? `${n} elementos, cada uno solo en su conjunto.`);
  pares.forEach(([x, y], k) => {
    const a = miembros(etiqueta, x);
    const b = miembros(etiqueta, y);
    const r = unir(etiqueta, x, y, regla);
    const s = r.reescritos.length;
    const fiAntes = fiConjuntos(etiqueta, n);
    const fiDespues = fiConjuntos(r.etiqueta, n);
    const baja = fiAntes - fiDespues;
    const pregunta: Pregunta | undefined =
      o.preguntarEn !== k
        ? undefined
        : o.sobre === "fi"
          ? {
              texto: `Une ${conjunto(a)} y ${conjunto(b)}. Φ vale ${cifra(fiAntes)}. ¿Cuánto bajará?`,
              opciones: [String(s), String(2 * s), String(4 * s)],
              respuesta: cifra(baja),
              pista:
                "Cada elemento de los dos conjuntos baja 1: todos duplican su tamaño.",
            }
          : {
              texto: `Une ${conjunto(a)} y ${conjunto(b)}. ¿Cuántas etiquetas se reescriben?`,
              opciones: [
                ...new Set([a.length, b.length, a.length + b.length]),
              ].map(String),
              respuesta: String(s),
              pista: "Solo cambian las del conjunto más pequeño.",
            };
    foto(
      "mira",
      `Unir ${conjunto(a)}, de tamaño ${a.length}, con ${conjunto(b)}, de tamaño ${b.length}.`,
      {
        foco: [...a, ...b],
        ...(pregunta ? { pregunta } : {}),
      },
    );
    etiqueta = r.etiqueta;
    total += s;
    const amortizado = s - baja;
    const cuenta = o.conFi
      ? ` Φ baja de ${cifra(fiAntes)} a ${cifra(fiDespues)}: amortizado ${cuentaDe(s, -baja, amortizado)}.`
      : "";
    foto(
      "reescribe",
      `Reescribe ${s} ${s === 1 ? "etiqueta" : "etiquetas"}, las del conjunto ${r.reescritos.length === Math.min(a.length, b.length) ? "más pequeño" : "más grande"}.${cuenta}`,
      {
        foco: [],
        reescritos: r.reescritos,
        real: s,
        fi: fiDespues,
        amortizado,
      },
    );
  });
  return pasos;
}

export function paresParejos(n: number) {
  const pares: [number, number][] = [];
  for (let t = 1; t < n; t *= 2)
    for (let i = 0; i + t < n; i += 2 * t) pares.push([i, i + t]);
  return pares;
}

export const paresEnCadena = (n: number) =>
  Array.from({ length: n - 1 }, (_, i) => [0, i + 1] as [number, number]);

export function reescriturasTotales(
  n: number,
  pares: readonly (readonly [number, number])[],
  regla: Regla,
) {
  let etiqueta: readonly number[] = separados(n);
  let total = 0;
  for (const [x, y] of pares) {
    const r = unir(etiqueta, x, y, regla);
    etiqueta = r.etiqueta;
    total += r.reescritos.length;
  }
  return total;
}

export interface PasoMedida extends PasoDeEscena {
  marcas: readonly number[];
  regla: readonly number[];
  sinRegla: readonly number[];
  referencia: readonly number[];
  hasta: number;
}

export function trazarMedida(tope: number): PasoMedida[] {
  const marcas: number[] = [];
  for (let n = 2; n <= tope; n *= 2) marcas.push(n);
  const regla = marcas.map((n) =>
    reescriturasTotales(n, paresParejos(n), "pequeno"),
  );
  const sinRegla = marcas.map((n) =>
    reescriturasTotales(n, paresEnCadena(n), "grande"),
  );
  const referencia = marcas.map((n) => n * log2(n));
  return marcas.map((n, k) => ({
    marcas,
    regla,
    sinRegla,
    referencia,
    hasta: k + 1,
    texto: `Con n = ${n.toLocaleString("es")}: la regla reescribe ${regla[k]!.toLocaleString("es")} en su peor secuencia. Sin ella, ${sinRegla[k]!.toLocaleString("es")}.`,
  }));
}
