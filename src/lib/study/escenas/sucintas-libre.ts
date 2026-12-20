import {
  dato,
  directorioDe,
  lineas,
  tira,
  tonoRank,
  type PasoS,
} from "./sucintas-foto";
import { MANO, Rank, contarUnos } from "./sucintas";

export const LARGO_LIBRE = 24;
export const INICIAL = [
  1, 0, 1, 1, 0, 0, 1, 0, 1, 1, 0, 0, 0, 0, 0, 1, 0, 1, 1, 0, 1, 0, 0, 0,
];

const CODIGO_RANK = [
  "función rank(i):",
  "    s ← i / 8",
  "    b ← i / 4",
  "    r ← i mod 4",
  "    trozo ← palabra[b] & máscara(r)",
  "    devolver absoluto[s] + relativo[b]",
  "           + count_ones(trozo)",
] as const;

const CODIGO_SIN = [
  "función rank(i):   # el error: sin máscara",
  "    s ← i / 8",
  "    b ← i / 4",
  "    devolver absoluto[s] + relativo[b]",
  "           + count_ones(palabra[b])",
] as const;

const CODIGO_SELECT = [
  "función select(j):",
  "    s ← último superbloque que no pasa de j",
  "    b ← último bloque que no pasa de lo que falta",
  "    saltar los unos que faltan en palabra[b]",
] as const;

export function apertura(bits: readonly number[], texto: string): PasoS {
  const r = new Rank(bits, MANO);
  return {
    texto,
    tira: tira(bits, { directorio: directorioDe(r) }),
    codigo: lineas(CODIGO_RANK),
    datos: [dato("bits", bits.length), dato("unos", r.unos)],
  };
}

export interface HechoCambio {
  paso: PasoS;
  cuentas: number;
}

export function cambiar(bits: number[], p: number): HechoCambio {
  const antes = new Rank(bits, MANO);
  bits[p] = 1 - bits[p]!;
  const despues = new Rank(bits, MANO);
  const malSupers: number[] = [];
  const malBloques: number[] = [];
  antes.absolutos.forEach((v, k) => {
    if (despues.absolutos[k] !== v) malSupers.push(k);
  });
  antes.relativos.forEach((v, k) => {
    if (despues.relativos[k] !== v) malBloques.push(k);
  });
  const cuentas = malSupers.length + malBloques.length;
  return {
    cuentas,
    paso: {
      texto: `Cambiaste el bit ${p} a ${bits[p]}. Se rehicieron ${cuentas} ${cuentas === 1 ? "cuenta" : "cuentas"} del directorio.`,
      tira: tira(bits, {
        tono: (i) => (i === p ? "foco" : "normal"),
        directorio: directorioDe(despues, { malSupers, malBloques }),
      }),
      codigo: lineas(CODIGO_RANK),
      datos: [dato("unos", despues.unos), dato("reescritas", cuentas, true)],
    },
  };
}

export interface HechoRank {
  pasos: PasoS[];
  valor: number;
  bien: number;
}

export function pedirRank(
  bits: readonly number[],
  i: number,
  sinMascara: boolean,
): HechoRank {
  const r = new Rank(bits, MANO);
  const t = r.traza(i);
  const b = t.bloque;
  const entera = contarUnos(r.palabras[b * 2]!, r.palabras[b * 2 + 1]!);
  const trozo = sinMascara ? entera : t.enPalabra;
  const valor = t.absoluto + t.relativo + trozo;
  const codigo = sinMascara ? CODIGO_SIN : CODIGO_RANK;
  const dir = (focoBloque?: number) =>
    directorioDe(r, { focoSuper: t.superbloque, focoBloque });
  const finCodigo = sinMascara ? 4 : 6;
  const inicio = t.superbloque * MANO.superbloque;
  const pasos: PasoS[] = [
    {
      texto: `rank(${i}): el superbloque ${t.superbloque} dice ${t.absoluto}.`,
      tira: tira(bits, {
        cursor: i,
        tono: (k) => (k >= inicio && k < inicio + 8 ? "normal" : "tenue"),
        directorio: dir(),
      }),
      codigo: lineas(codigo, 1),
      datos: [dato("absoluto", t.absoluto, true)],
    },
    {
      texto: `Su bloque suma ${t.relativo}.`,
      tira: tira(bits, {
        cursor: i,
        tono: (k) => (Math.floor(k / MANO.bloque) === b ? "normal" : "tenue"),
        directorio: dir(b),
      }),
      codigo: lineas(codigo, 2),
      datos: [dato("absoluto", t.absoluto), dato("relativo", t.relativo, true)],
    },
    {
      texto: sinMascara
        ? `Sin máscara, count_ones cuenta la palabra entera: ${trozo}. rank(${i}) da ${valor}${valor === t.total ? ", que aquí coincide por suerte" : `, y lo correcto era ${t.total}`}.`
        : `La máscara deja ${t.resto} ${t.resto === 1 ? "bit" : "bits"}, con ${trozo} ${trozo === 1 ? "uno" : "unos"}. rank(${i}) = ${valor}.`,
      tira: tira(bits, {
        cursor: i,
        tono: sinMascara
          ? (k, v) =>
              Math.floor(k / MANO.bloque) === b && v
                ? k >= i
                  ? "mal"
                  : "foco"
                : k < i
                  ? "normal"
                  : "tenue"
          : tonoRank(i),
        directorio: dir(b),
      }),
      codigo: lineas(codigo, finCodigo),
      datos: [
        dato("palabra", trozo),
        dato("rank", valor, true),
        dato("pasos", 3),
      ],
    },
  ];
  return { pasos, valor, bien: t.total };
}

export interface HechoSelect {
  pasos: PasoS[];
  posicion: number | undefined;
  superbloque: number | undefined;
}

export function pedirSelect(bits: readonly number[], j: number): HechoSelect {
  const r = new Rank(bits, MANO);
  const s = r.select(j);
  if (!s)
    return {
      pasos: [
        {
          texto: `La tira solo tiene ${r.unos} unos, numerados de 0 a ${r.unos - 1}. No hay uno número ${j}.`,
          tira: tira(bits, {
            ordinales: true,
            directorio: directorioDe(r),
          }),
          codigo: lineas(CODIGO_SELECT, 0),
          datos: [dato("unos", r.unos), dato("select", "nada", true)],
        },
      ],
      posicion: undefined,
      superbloque: undefined,
    };
  return {
    pasos: [
      {
        texto: `select(${j}): el último superbloque que no pasa de ${j} es el ${s.superbloque}.`,
        tira: tira(bits, {
          ordinales: true,
          directorio: directorioDe(r, { focoSuper: s.superbloque }),
        }),
        codigo: lineas(CODIGO_SELECT, 1),
        datos: [dato("superbloque", s.superbloque, true)],
      },
      {
        texto: `Dentro, el bloque ${s.bloque}, y quedan ${s.saltados} unos por saltar.`,
        tira: tira(bits, {
          ordinales: true,
          tono: (k) =>
            Math.floor(k / MANO.bloque) === s.bloque ? "normal" : "tenue",
          directorio: directorioDe(r, {
            focoSuper: s.superbloque,
            focoBloque: s.bloque,
          }),
        }),
        codigo: lineas(CODIGO_SELECT, 2),
        datos: [dato("bloque", s.bloque, true)],
      },
      {
        texto: `select(${j}) = ${s.posicion}.`,
        tira: tira(bits, {
          ordinales: true,
          cursor: s.posicion,
          tono: (k) => (k === s.posicion ? "foco" : "normal"),
          directorio: directorioDe(r, {
            focoSuper: s.superbloque,
            focoBloque: s.bloque,
          }),
        }),
        codigo: lineas(CODIGO_SELECT, 3),
        datos: [dato("select", s.posicion, true)],
      },
    ],
    posicion: s.posicion,
    superbloque: s.superbloque,
  };
}
