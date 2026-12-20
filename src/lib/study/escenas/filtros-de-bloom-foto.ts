import type { FilaBarra } from "./crecimiento-guiones";
import type { Dato, Linea, Medida, Pregunta } from "./crecimiento-tipos";
import { FiltroBloom, type Mirada, type Tiro } from "./filtros-de-bloom";
import type { Tabla, Tarjeta } from "./segment-trees-foto";

export type Tono = "foco" | "mal";

export interface BitFoto {
  valor: number;
  duenos: readonly string[];
  tono?: Tono | undefined;
}

export interface FlechaFoto {
  funcion: number;
  hash: number;
  destino: number;
  rotulo?: string | undefined;
  valor?: number | undefined;
  oculta?: boolean | undefined;
  activa?: boolean | undefined;
}

export interface Veredicto {
  texto: string;
  mal?: boolean | undefined;
}

export interface Arco {
  palabra: string;
  destino: number;
}

export interface Foto {
  m: number;
  bits: readonly BitFoto[];
  palabra?: string | undefined;
  flechas: readonly FlechaFoto[];
  veredicto?: Veredicto | undefined;
  dentro: readonly string[];
  pintar?: boolean | undefined;
  contadores?: boolean | undefined;
  arcos?: readonly Arco[] | undefined;
}

export type EstadoArchivo =
  "espera" | "descartado" | "abierto" | "encontrada" | "vano";

export interface Estante {
  archivos: readonly EstadoArchivo[];
  micros: number;
  tope: number;
}

export interface Area {
  filtro: number;
  claves: number;
}

export interface Tirada {
  nombre: string;
  posicion: number;
  valor: number;
}

export interface Mando {
  nombre: string;
  min: number;
  max: number;
  salto: number;
  inicial: number;
  rotulo: (v: number) => string;
  aplicar: (v: number) => Partial<PasoBloom>;
}

export interface PasoBloom {
  texto: string;
  predice?: Pregunta | undefined;
  foto?: Foto | undefined;
  estante?: Estante | undefined;
  area?: Area | undefined;
  tiradas?: readonly Tirada[] | undefined;
  muestra?: readonly number[] | undefined;
  datos?: readonly Dato[] | undefined;
  codigo?: readonly Linea[] | undefined;
  medida?: Medida | undefined;
  titulo?: string | undefined;
  filas?: readonly FilaBarra[] | undefined;
  tabla?: Tabla | undefined;
  tarjetas?: readonly Tarjeta[] | undefined;
  mando?: Mando | undefined;
  etiqueta?: string | undefined;
}

export const num = (v: number, decimales = 2) =>
  v.toLocaleString("es", {
    maximumFractionDigits: decimales,
    useGrouping: "always",
  });

export const pct = (v: number, decimales = 1) => `${num(v * 100, decimales)} %`;

const SUB = "₀₁₂₃₄₅₆₇₈₉";

export const nombre = (funcion: number) =>
  `h${[...String(funcion + 1)].map((d) => SUB[Number(d)]).join("")}`;

export const HASH = [
  "función hash_i(texto):",
  "    h ← 0",
  "    para cada letra en texto:",
  "        h ← h × multiplicador[i] + código(letra)",
  "    devolver h",
] as const;

export const ANADIR = [
  "función añadir(filtro, clave):",
  "    para cada i en 1..k:",
  "        p ← hash_i(clave) mod m",
  "        filtro.bits[p] ← 1",
] as const;

export const CONSULTAR = [
  "función consultar(filtro, clave):",
  "    para cada i en 1..k:",
  "        p ← hash_i(clave) mod m",
  "        si filtro.bits[p] = 0:",
  '            devolver "seguro que no"',
  '    devolver "quizá"',
] as const;

export function lineas(
  codigo: readonly string[],
  activa?: number | readonly number[],
): Linea[] {
  const marcadas = new Set(
    activa === undefined ? [] : typeof activa === "number" ? [activa] : activa,
  );
  return codigo.map((texto, i) => ({ texto, activa: marcadas.has(i) }));
}

export interface Lugar {
  f: FiltroBloom;
  dentro: string[];
}

export const lugar = (o: { m: number; k: number; doble?: boolean }): Lugar => ({
  f: new FiltroBloom({ ...o, conDuenos: true }),
  dentro: [],
});

export function fotoDe(
  c: Lugar,
  extra: Partial<Omit<Foto, "m" | "bits" | "dentro">> & {
    tonos?: Readonly<Record<number, Tono>>;
    dentro?: readonly string[];
  } = {},
): Foto {
  const { tonos, dentro, flechas, ...resto } = extra;
  return {
    m: c.f.m,
    bits: Array.from(c.f.bits, (valor, i) => ({
      valor,
      duenos: [...(c.f.duenos?.[i] ?? [])],
      tono: tonos?.[i],
    })),
    flechas: flechas ?? [],
    dentro: dentro ?? [...c.dentro],
    ...resto,
  };
}

export const tonosDe = (posiciones: readonly number[], tono: Tono) =>
  Object.fromEntries(posiciones.map((p) => [p, tono]));

export const flecha = (t: Tiro | Mirada, activa = false): FlechaFoto => ({
  funcion: t.funcion,
  hash: t.hash,
  destino: t.posicion,
  ...("valor" in t ? { valor: t.valor } : {}),
  activa,
});

export const cuentaDe = (t: Tiro, m: number) =>
  `${num(t.hash)} mod ${m} = ${t.posicion}`;

export const dentroDe = (c: Lugar) => {
  const unos = c.f.unos();
  return { nombre: "bits a 1", valor: `${unos} de ${c.f.m}` };
};

export interface OpcionesAnadir {
  predecir?: readonly number[];
  deGolpe?: boolean;
}

export function pasosAnadir(
  c: Lugar,
  palabra: string,
  o: OpcionesAnadir = {},
): PasoBloom[] {
  const tiros = c.f.tiros(palabra);
  const m = c.f.m;
  const pasos: PasoBloom[] = [];
  if (o.deGolpe) {
    for (const t of tiros) c.f.encender(t.posicion, palabra);
    c.f.escrituras += tiros.length;
    c.dentro.push(palabra);
    pasos.push({
      texto: `${palabra} entra: enciende ${tiros.map((t) => t.posicion).join(", ")}.`,
      foto: fotoDe(c, {
        palabra,
        flechas: tiros.map((t) => flecha(t)),
        tonos: Object.fromEntries(tiros.map((t) => [t.posicion, "foco"])),
      }),
      codigo: lineas(ANADIR, 3),
      datos: [dentroDe(c)],
    });
    return pasos;
  }
  pasos.push({
    texto: `Entra ${palabra}. Tiene ${c.f.k} ${c.f.k === 1 ? "función" : "funciones"}: ${c.f.k === 1 ? "una flecha" : `${c.f.k} flechas`}.`,
    foto: fotoDe(c, { palabra }),
    codigo: lineas(ANADIR, 0),
    datos: [dentroDe(c)],
  });
  const hechas: FlechaFoto[] = [];
  tiros.forEach((t, i) => {
    const previa = hechas.map((v) => ({ ...v, activa: false }));
    if (o.predecir?.includes(i))
      pasos.push({
        texto: `${cuentaDe(t, m)}. La flecha cae en el bit ${t.posicion}.`,
        foto: fotoDe(c, {
          palabra,
          flechas: [...previa, { ...flecha(t, true), oculta: true }],
        }),
        codigo: lineas(ANADIR, 2),
        predice: {
          enunciado: `${nombre(i)} dio ${num(t.hash)}. ¿Qué bit enciende? Tócalo.`,
          respuesta: t.posicion,
          pista: `Divide ${num(t.hash)} entre ${m} y mira el resto.`,
        },
        datos: [dentroDe(c)],
      });
    const yaEstaba = c.f.bits[t.posicion] === 1;
    c.f.encender(t.posicion, palabra);
    c.f.escrituras++;
    hechas.push(flecha(t, true));
    const compartido = yaEstaba
      ? ` Ya estaba a 1: sigue igual, y ahora lo comparte con ${c.f.duenos![t.posicion]![0]}.`
      : "";
    pasos.push({
      texto: `${nombre(i)} cae en ${t.posicion}.${compartido || " Ese bit se enciende."}`,
      foto: fotoDe(c, {
        palabra,
        flechas: [...previa, flecha(t, true)],
        tonos: { [t.posicion]: "foco" },
      }),
      codigo: lineas(ANADIR, 3),
      datos: [dentroDe(c)],
    });
  });
  c.dentro.push(palabra);
  return pasos;
}

export const VEREDICTOS = {
  no: { texto: "seguro que no" },
  quiza: { texto: "quizá" },
  falso: { texto: "falso positivo", mal: true },
  negativo: { texto: "falso negativo", mal: true },
} as const satisfies Record<string, Veredicto>;

export const OPCIONES_RESPUESTA = [
  { valor: "no", etiqueta: "Seguro que no" },
  { valor: "quiza", etiqueta: "Quizá" },
] as const;

export const bitsLeidos = (miradas: readonly Mirada[]) =>
  miradas.map((v) => v.valor).join(", ");

export function pasosPreguntar(c: Lugar, palabra: string): PasoBloom[] {
  const miradas = c.f.mirarTodo(palabra);
  const quiza = miradas.every((v) => v.valor === 1);
  const entro = c.dentro.includes(palabra);
  const flechas = miradas.map((v) => flecha(v));
  const tonos = Object.fromEntries(
    miradas.map((v) => [v.posicion, "foco" as const]),
  );
  const conclusion = !quiza
    ? `Hay un 0. Si ${palabra} hubiera entrado, ese bit estaría a 1: seguro que no está.`
    : entro
      ? `Todos a 1, y ${palabra} sí entró. Pero el filtro solo puede decir quizá.`
      : `Todos a 1, y ${palabra} nunca entró. Sus bits los encendieron otras palabras. Decir quizá sobre algo que no está se llama falso positivo.`;
  return [
    {
      texto: `Pregunta por ${palabra}: mira sus ${miradas.length} bits.`,
      foto: fotoDe(c, { palabra, flechas, tonos }),
      codigo: lineas(CONSULTAR, 3),
      datos: [{ nombre: "bits leídos", valor: bitsLeidos(miradas) }],
      predice: {
        enunciado: `los bits de ${palabra} dicen ${bitsLeidos(miradas)}. ¿Qué responde el filtro?`,
        respuesta: quiza ? "quiza" : "no",
        opciones: OPCIONES_RESPUESTA,
        pista: quiza
          ? "Un no exige ver al menos un 0."
          : "Una palabra que entró dejó todos sus bits a 1.",
      },
    },
    {
      texto: conclusion,
      foto: fotoDe(c, {
        palabra,
        flechas,
        tonos,
        veredicto: quiza
          ? entro
            ? VEREDICTOS.quiza
            : VEREDICTOS.falso
          : VEREDICTOS.no,
      }),
      codigo: lineas(CONSULTAR, quiza ? 5 : 4),
      datos: [{ nombre: "bits leídos", valor: bitsLeidos(miradas) }],
    },
  ];
}

export function pasosConsultar(c: Lugar, palabra: string): PasoBloom[] {
  const { miradas, quiza } = c.f.consultar(palabra);
  const pasos: PasoBloom[] = [];
  miradas.forEach((v, i) => {
    const flechas = miradas.slice(0, i + 1).map((x, j) => flecha(x, j === i));
    const cero = v.valor === 0;
    pasos.push({
      texto: cero
        ? `${nombre(i)} cae en el bit ${v.posicion}, que vale 0. Basta: seguro que no. ${i + 1 < c.f.k ? "Los demás bits ni se miran." : ""}`
        : `${nombre(i)} cae en el bit ${v.posicion}, que vale 1. Sigue mirando.`,
      foto: fotoDe(c, {
        palabra,
        flechas,
        tonos: { [v.posicion]: "foco" },
        ...(cero ? { veredicto: VEREDICTOS.no } : {}),
      }),
      codigo: lineas(CONSULTAR, cero ? 4 : 3),
      datos: [{ nombre: "bits mirados", valor: String(i + 1), activa: true }],
    });
  });
  if (quiza) {
    const entro = c.dentro.includes(palabra);
    pasos.push({
      texto: entro
        ? `Los ${c.f.k} a 1: quizá. Y sí estaba.`
        : `Los ${c.f.k} a 1: quizá. Pero ${palabra} nunca entró.`,
      foto: fotoDe(c, {
        palabra,
        flechas: miradas.map((v) => flecha(v)),
        veredicto: entro ? VEREDICTOS.quiza : VEREDICTOS.falso,
      }),
      codigo: lineas(CONSULTAR, 5),
      datos: [{ nombre: "bits mirados", valor: String(miradas.length) }],
    });
  }
  return pasos;
}
