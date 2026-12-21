import type { PasoBase, Pregunta } from "./busqueda-tipos";

export interface Reglas {
  conIgual?: boolean;
  loEnMid?: boolean;
  hiMenos1?: boolean;
}

export type Desenlace = "igual" | "sube" | "baja" | "fuera";

export interface Vuelta {
  lo: number;
  hi: number;
  mid: number;
  valor: number | undefined;
  nuevoLo: number;
  nuevoHi: number;
  desenlace: Desenlace;
}

export type Final = "encontrado" | "vacio" | "gira" | "fuera";

export interface Traza {
  vueltas: Vuelta[];
  final: Final;
  indice?: number;
}

export type Leer = (i: number) => number | undefined;

export const medio = (lo: number, hi: number) => lo + Math.floor((hi - lo) / 2);

export function buscar(
  leer: Leer,
  n: number,
  x: number,
  reglas: Reglas = {},
): Traza {
  const vueltas: Vuelta[] = [];
  const vistos = new Set<string>();
  let lo = 0;
  let hi = n;
  while (reglas.conIgual ? lo <= hi : lo < hi) {
    const mid = medio(lo, hi);
    const valor = mid >= 0 && mid < n ? leer(mid) : undefined;
    if (valor === undefined) {
      vueltas.push({
        lo,
        hi,
        mid,
        valor,
        nuevoLo: lo,
        nuevoHi: hi,
        desenlace: "fuera",
      });
      return { vueltas, final: "fuera" };
    }
    if (valor === x) {
      vueltas.push({
        lo,
        hi,
        mid,
        valor,
        nuevoLo: lo,
        nuevoHi: hi,
        desenlace: "igual",
      });
      return { vueltas, final: "encontrado", indice: mid };
    }
    const sube = valor < x;
    const nuevoLo = sube ? (reglas.loEnMid ? mid : mid + 1) : lo;
    const nuevoHi = sube ? hi : reglas.hiMenos1 ? mid - 1 : mid;
    vueltas.push({
      lo,
      hi,
      mid,
      valor,
      nuevoLo,
      nuevoHi,
      desenlace: sube ? "sube" : "baja",
    });
    const estado = `${nuevoLo},${nuevoHi}`;
    if (vistos.has(estado) || (nuevoLo === lo && nuevoHi === hi))
      return { vueltas, final: "gira" };
    vistos.add(estado);
    lo = nuevoLo;
    hi = nuevoHi;
  }
  return { vueltas, final: "vacio" };
}

export function primera(leer: Leer, n: number, x: number): Traza {
  const vueltas: Vuelta[] = [];
  let lo = 0;
  let hi = n;
  while (lo < hi) {
    const mid = medio(lo, hi);
    const valor = leer(mid)!;
    const sube = valor < x;
    const nuevoLo = sube ? mid + 1 : lo;
    const nuevoHi = sube ? hi : mid;
    vueltas.push({
      lo,
      hi,
      mid,
      valor,
      nuevoLo,
      nuevoHi,
      desenlace: sube ? "sube" : "baja",
    });
    lo = nuevoLo;
    hi = nuevoHi;
  }
  return { vueltas, final: "vacio", indice: lo };
}

export function minimoQueCumple(
  desde: number,
  hasta: number,
  cumple: (v: number) => boolean,
) {
  return primera((i) => (cumple(desde + i) ? 1 : 0), hasta - desde, 1);
}

export const reglaRota = (
  a: readonly number[],
  x: number,
  lo: number,
  hi: number,
) => a.some((v, i) => v === x && (i < lo || i >= hi));

export function partir(n: number) {
  const quedan = [n];
  for (let q = n; q > 0; quedan.push(q)) q = Math.floor(q / 2);
  return quedan;
}

export const maximoDeVueltas = (n: number) =>
  buscar((i) => i, n, -1).vueltas.length;

export const suma32 = (a: number, b: number) => (a + b) | 0;

export function saltosEnLista(n: number) {
  return buscar((i) => i, n, -1, {}).vueltas.reduce(
    (s, v) => s + v.mid - v.lo,
    0,
  );
}

export class Adivinanza {
  lo = 0;
  hi: number;
  preguntas = 0;
  fin: number | undefined;

  constructor(readonly valores: readonly number[]) {
    this.hi = valores.length;
  }

  preguntar(k: number): "este" | "mayor" | "menor" {
    this.preguntas++;
    const izquierda = k - this.lo;
    const derecha = this.hi - k - 1;
    if (izquierda === 0 && derecha === 0) {
      this.fin = k;
      return "este";
    }
    if (derecha >= izquierda) {
      this.lo = k + 1;
      return "mayor";
    }
    this.hi = k;
    return "menor";
  }
}

export type FaseCinta =
  | "inicio"
  | "mid"
  | "igual"
  | "sube"
  | "baja"
  | "nada"
  | "gira"
  | "fuera"
  | "fin"
  | "hueco"
  | "escribe"
  | "lee";

export interface Casilla {
  id: string;
  valor: number;
}

export type Tono = "foco" | "error" | "hallado" | "marcada";

export interface LineaCodigo {
  texto: string;
  fases?: readonly FaseCinta[];
}

export interface PasoCinta extends PasoBase {
  fase: FaseCinta;
  casillas: readonly (Casilla | null)[];
  lo?: number | undefined;
  hi?: number | undefined;
  mid?: number | undefined;
  x?: number | undefined;
  vueltas: number;
  rota?: boolean;
  tonos?: Readonly<Record<number, Tono>>;
  rotulos?: Readonly<Record<number, string>>;
  codigo: readonly LineaCodigo[];
  pruebas?: readonly ("inicio" | "conserva" | "fin")[];
  reglas?: Reglas;
  saltos?: number;
  comparaciones?: number;
  movidos?: number;
}

export const casillasDe = (a: readonly number[]): Casilla[] =>
  a.map((valor, i) => ({ id: String(i), valor }));

export function codigoBuscar(r: Reglas = {}): LineaCodigo[] {
  return [
    { texto: "función buscar(a, x):" },
    { texto: "    lo ← 0", fases: ["inicio"] },
    { texto: "    hi ← longitud(a)", fases: ["inicio"] },
    { texto: `    mientras lo ${r.conIgual ? "≤" : "<"} hi:` },
    { texto: "        mid ← lo + (hi − lo) / 2", fases: ["mid", "fuera"] },
    { texto: "        si a[mid] = x: devolver mid", fases: ["igual"] },
    {
      texto: `        si a[mid] < x: lo ← ${r.loEnMid ? "mid" : "mid + 1"}`,
      fases: ["sube"],
    },
    {
      texto: `        si no:         hi ← ${r.hiMenos1 ? "mid − 1" : "mid"}`,
      fases: ["baja"],
    },
    { texto: "    devolver nada", fases: ["nada"] },
  ];
}

export const CODIGO_PRIMERA: readonly LineaCodigo[] = [
  { texto: "función primera(a, x):" },
  { texto: "    lo ← 0", fases: ["inicio"] },
  { texto: "    hi ← longitud(a)", fases: ["inicio"] },
  { texto: "    mientras lo < hi:" },
  { texto: "        mid ← lo + (hi − lo) / 2", fases: ["mid"] },
  { texto: "        si a[mid] < x: lo ← mid + 1", fases: ["sube"] },
  { texto: "        si no:         hi ← mid", fases: ["baja"] },
  { texto: "    devolver lo", fases: ["fin"] },
];

const OPCIONES_LO_HI = (mid: number) => [
  { valor: "lo+1", etiqueta: `lo pasa a ${mid + 1}` },
  { valor: "lo", etiqueta: `lo pasa a ${mid}` },
  { valor: "hi", etiqueta: `hi pasa a ${mid}` },
  { valor: "hi-1", etiqueta: `hi pasa a ${mid - 1}` },
];

export function preguntaLoHi(v: Vuelta, x: number): Pregunta {
  return {
    enunciado: `a[${v.mid}] vale ${v.valor} y buscas ${x}. ¿Qué pasa con lo y hi?`,
    respuesta: v.desenlace === "sube" ? "lo+1" : "hi",
    opciones: OPCIONES_LO_HI(v.mid),
    pista:
      v.desenlace === "sube"
        ? `${v.valor} es menor: mid ya no sirve, y lo sí cuenta como candidato.`
        : `${v.valor} es mayor: mid ya no sirve, y hi nunca cuenta como candidato.`,
  };
}

export interface OpcionesPasos {
  apertura?: string;
  predecir?: readonly number[];
  final?: Pregunta;
  sinCierre?: boolean;
  compacto?: boolean;
  callar?: boolean;
  tonos?: (v: Vuelta) => Readonly<Record<number, Tono>>;
}

const textoSube = (v: Vuelta, x: number, r: Reglas) =>
  r.loEnMid
    ? `${v.valor} es menor que ${x}. Con este error, lo pasa a mid: ${v.nuevoLo}.`
    : `${v.valor} es menor que ${x}, y todo lo que está a su izquierda también. Esa parte se apaga: lo salta a ${v.nuevoLo}.`;

const textoBaja = (v: Vuelta, x: number, r: Reglas) =>
  r.hiMenos1
    ? `${v.valor} es mayor que ${x}. Con este error, hi pasa a mid − 1: ${v.nuevoHi}.`
    : `${v.valor} es mayor que ${x}, y todo lo que está a su derecha también. Esa parte se apaga: hi baja a ${v.nuevoHi}, que no cuenta como candidato.`;

export function pasosBusqueda(
  valores: readonly number[],
  x: number,
  reglas: Reglas = {},
  o: OpcionesPasos = {},
): PasoCinta[] {
  const n = valores.length;
  const casillas = casillasDe(valores);
  const traza = buscar((i) => valores[i], n, x, reglas);
  const codigo = codigoBuscar(reglas);
  const base = { casillas, x, codigo, reglas };
  const pasos: PasoCinta[] = [
    {
      ...base,
      fase: "inicio",
      lo: 0,
      hi: n,
      vueltas: 0,
      texto:
        o.apertura ??
        `Buscas ${x}. Al empezar todo está vivo: lo = 0 y hi = ${n}, la casilla de después del final.`,
    },
  ];
  traza.vueltas.forEach((v, k) => {
    const comun = { ...base, lo: v.lo, hi: v.hi, mid: v.mid, vueltas: k + 1 };
    if (v.desenlace === "fuera") {
      pasos.push({
        ...comun,
        fase: "fuera",
        tonos: { [v.mid]: "error" },
        texto: `mid = ${v.mid}, y a[${v.mid}] no existe: el array llega hasta ${n - 1}. El programa lee fuera de sus datos.`,
      });
      return;
    }
    const encontro = v.desenlace === "igual";
    if (!o.compacto || encontro)
      pasos.push({
        ...comun,
        fase: "mid",
        tonos: o.tonos?.(v) ?? {},
        texto: `mid = ${v.lo} + (${v.hi} − ${v.lo}) / 2 = ${v.mid}, redondeando hacia abajo. a[${v.mid}] vale ${v.valor}.`,
      });
    if (v.desenlace === "igual") {
      pasos.push({
        ...comun,
        fase: "igual",
        tonos: { [v.mid]: "hallado" },
        texto: `a[${v.mid}] es ${x}: encontrado en ${k + 1} ${k ? "preguntas" : "pregunta"}.`,
      });
      return;
    }
    const sube = v.desenlace === "sube";
    const rota = !o.callar && reglaRota(valores, x, v.nuevoLo, v.nuevoHi);
    const quieto = v.nuevoLo === v.lo && v.nuevoHi === v.hi;
    pasos.push({
      ...comun,
      fase: sube ? "sube" : "baja",
      lo: v.nuevoLo,
      hi: v.nuevoHi,
      rota,
      ...(rota ? { tonos: { [valores.indexOf(x)]: "error" as const } } : {}),
      ...(o.predecir?.includes(k) ? { predice: preguntaLoHi(v, x) } : {}),
      texto: `${o.compacto ? `mid = ${v.mid}. ` : ""}${sube ? textoSube(v, x, reglas) : textoBaja(v, x, reglas)}${
        quieto
          ? " Nada cambió."
          : rota
            ? ` Aquí se rompió la regla: ${x} quedó apagado.`
            : ""
      }`,
    });
  });
  const ultima = traza.vueltas.at(-1);
  const lo = ultima?.nuevoLo ?? 0;
  const hi = ultima?.nuevoHi ?? n;
  const cierre = {
    ...base,
    lo,
    hi,
    vueltas: traza.vueltas.length,
    ...(o.final ? { predice: o.final } : {}),
  };
  if (traza.final === "vacio" && !o.sinCierre) {
    const esta = valores.indexOf(x);
    pasos.push(
      esta >= 0
        ? {
            ...cierre,
            fase: "nada",
            rota: true,
            tonos: { [esta]: "error" },
            texto: `No queda nada vivo y responde «no está». Pero ${x} está ahí, en la posición ${esta}. No falla: se equivoca en silencio.`,
          }
        : {
            ...cierre,
            fase: "nada",
            texto: `lo y hi se juntaron: no queda ninguna casilla. Como la regla nunca se rompió, ${x} no está.`,
          },
    );
  }
  if (traza.final === "gira")
    pasos.push({
      ...cierre,
      fase: "gira",
      tonos: ultima ? { [ultima.mid]: "error" } : {},
      texto: `lo = ${lo} y hi = ${hi}, los mismos de antes. La siguiente vuelta hará exactamente esto, y la otra también: el bucle no termina nunca.`,
    });
  if (traza.final === "fuera" && o.final) {
    const k = pasos.length - 1;
    pasos[k] = { ...pasos[k]!, predice: o.final };
  }
  return pasos;
}
