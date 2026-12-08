export type Op =
  | { lee: string; en: string; candado?: string }
  | { escribe: string; desde?: string; mas: number; candado?: string }
  | { toma: string }
  | { suelta: string };

export interface Instruccion {
  codigo: string;
  op: Op;
}

export interface HiloDef {
  nombre: string;
  pasos: readonly Instruccion[];
}

export interface Escenario {
  hilos: readonly HiloDef[];
  valores: Readonly<Record<string, number>>;
  espera: { variable: string; valor: number };
}

export interface Evento {
  hilo: number;
  texto: string;
  pisa?: boolean;
  escribe?: string;
}

interface Lectura {
  valor: number;
  version: number;
}

export interface Estado {
  pc: readonly number[];
  locales: readonly Readonly<Record<string, Lectura>>[];
  valores: Readonly<Record<string, number>>;
  versiones: Readonly<Record<string, number>>;
  autor: Readonly<Record<string, number>>;
  candados: Readonly<Record<string, number>>;
  eventos: readonly Evento[];
}

export function inicial(e: Escenario): Estado {
  return {
    pc: e.hilos.map(() => 0),
    locales: e.hilos.map(() => ({})),
    valores: { ...e.valores },
    versiones: Object.fromEntries(Object.keys(e.valores).map((k) => [k, 0])),
    autor: {},
    candados: {},
    eventos: [],
  };
}

const candadoDe = (op: Op): string | undefined =>
  "toma" in op ? op.toma : "suelta" in op ? undefined : op.candado;

export function bloqueo(
  e: Escenario,
  s: Estado,
  h: number,
): string | undefined {
  const hilo = e.hilos[h];
  if (!hilo) return "no existe";
  const paso = hilo.pasos[s.pc[h] ?? 0];
  if (!paso) return "terminó";
  const c = candadoDe(paso.op);
  if (c === undefined) return undefined;
  const dueno = s.candados[c];
  if (dueno === undefined || dueno === h) return undefined;
  return `espera el candado: lo tiene ${e.hilos[dueno]?.nombre ?? "otro hilo"}`;
}

export const listos = (e: Escenario, s: Estado) =>
  e.hilos.map((_, h) => h).filter((h) => bloqueo(e, s, h) === undefined);

export const terminado = (e: Escenario, s: Estado) =>
  e.hilos.every((h, i) => (s.pc[i] ?? 0) >= h.pasos.length);

export function avanzar(e: Escenario, s: Estado, h: number): Estado {
  if (bloqueo(e, s, h) !== undefined) return s;
  const hilo = e.hilos[h]!;
  const op = hilo.pasos[s.pc[h]!]!.op;
  const quien = hilo.nombre;
  const pc = s.pc.map((p, i) => (i === h ? p + 1 : p));
  const con = (c: string | undefined, texto: string) =>
    c ? `toma el candado, ${texto} y lo suelta` : texto;

  if ("toma" in op)
    return {
      ...s,
      pc,
      candados: { ...s.candados, [op.toma]: h },
      eventos: [...s.eventos, { hilo: h, texto: `${quien} toma el candado` }],
    };
  if ("suelta" in op) {
    const candados = { ...s.candados };
    delete candados[op.suelta];
    return {
      ...s,
      pc,
      candados,
      eventos: [...s.eventos, { hilo: h, texto: `${quien} suelta el candado` }],
    };
  }
  if ("lee" in op) {
    const valor = s.valores[op.lee] ?? 0;
    const lectura = { valor, version: s.versiones[op.lee] ?? 0 };
    return {
      ...s,
      pc,
      locales: s.locales.map((l, i) =>
        i === h ? { ...l, [op.en]: lectura } : l,
      ),
      eventos: [
        ...s.eventos,
        {
          hilo: h,
          texto: `${quien} ${con(op.candado, `lee ${op.lee}: ${valor}`)}`,
        },
      ],
    };
  }
  const actual = s.valores[op.escribe] ?? 0;
  const version = s.versiones[op.escribe] ?? 0;
  const base = op.desde ? s.locales[h]?.[op.desde] : undefined;
  const nuevo = (base ? base.valor : actual) + op.mas;
  const perdidas = base ? version - base.version : 0;
  const anterior = s.autor[op.escribe];
  let texto = `${quien} ${con(op.candado, `escribe ${nuevo} en ${op.escribe}`)}`;
  if (perdidas > 0 && anterior !== undefined && anterior !== h)
    texto += `, encima del ${actual} que escribió ${e.hilos[anterior]?.nombre}. Lo había leído antes de esa escritura: una suma se pierde`;
  return {
    ...s,
    pc,
    valores: { ...s.valores, [op.escribe]: nuevo },
    versiones: { ...s.versiones, [op.escribe]: version + 1 },
    autor: { ...s.autor, [op.escribe]: h },
    eventos: [
      ...s.eventos,
      { hilo: h, texto, pisa: perdidas > 0, escribe: op.escribe },
    ],
  };
}

export function alAzar(e: Escenario, s: Estado, azar: () => number): Estado {
  let t = s;
  for (;;) {
    const l = listos(e, t);
    if (l.length === 0) return t;
    t = avanzar(
      e,
      t,
      l[Math.min(l.length - 1, Math.floor(azar() * l.length))]!,
    );
  }
}

export type Veredicto =
  | { tipo: "bien" | "perdida"; final: number; texto: string }
  | { tipo: "atascado"; texto: string };

export function veredicto(e: Escenario, s: Estado): Veredicto | undefined {
  if (terminado(e, s)) {
    const final = s.valores[e.espera.variable] ?? 0;
    const v = e.espera.variable;
    if (final === e.espera.valor)
      return {
        tipo: "bien",
        final,
        texto: `${v} terminó en ${final}: ninguna suma se perdió.`,
      };
    const n = e.espera.valor - final;
    return {
      tipo: "perdida",
      final,
      texto: `${v} terminó en ${final}, no en ${e.espera.valor}: ${n === 1 ? "se perdió una suma" : `se perdieron ${n} sumas`}. Ningún hilo hizo nada mal por su cuenta; lo que falló fue el orden en que se mezclaron.`,
    };
  }
  if (listos(e, s).length === 0)
    return {
      tipo: "atascado",
      texto: "Ningún hilo puede avanzar: cada uno espera algo que tiene otro.",
    };
  return undefined;
}
