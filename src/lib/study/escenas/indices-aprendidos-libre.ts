import { IndiceRecta, IndiceTramos, consultar } from "./indices-aprendidos";
import {
  BUSCAR,
  dato,
  pasosMiradas,
  plano,
  rayoDe,
  type FotoR,
  type PasoR,
} from "./indices-aprendidos-foto";
import { lineas, num } from "./persistente-foto";

export const MAX_CLAVES = 40;

export interface Eleccion {
  claves: readonly number[];
  eps: number | null;
  sinVentana: boolean;
}

export function interpretar(texto: string): number[] | null {
  const trozos = texto.split(/[\s,;]+/).filter(Boolean);
  const numeros = trozos.map(Number);
  if (
    numeros.length < 2 ||
    numeros.some((v) => !Number.isSafeInteger(v) || v < 0 || v > 9999)
  )
    return null;
  const claves = [...new Set(numeros)].toSorted((x, y) => x - y);
  return claves.length >= 2 ? claves.slice(0, MAX_CLAVES) : null;
}

export function pasoDe(e: Eleccion): PasoR {
  if (e.eps === null) {
    const i = new IndiceRecta(e.claves);
    return {
      texto: `Tu array, con una recta. Error máximo medido: ${i.e}. Escribe una clave para buscarla.`,
      foto: plano(e.claves, {
        recta: i.recta,
        franja: e.sinVentana ? 0 : i.e,
        residuos: [i.medicion.peor],
        tonos: { [i.medicion.peor]: "foco" },
      }),
      datos: [
        dato("claves", String(e.claves.length)),
        dato("e", String(i.e), true),
        dato("índice", "24 B"),
      ],
      codigo: lineas(BUSCAR),
    };
  }
  const t = new IndiceTramos(e.claves, e.eps);
  return {
    texto: `Tu array, en ${t.tramos.length} ${t.tramos.length === 1 ? "tramo" : "tramos"} con error ${e.eps} como mucho. Escribe una clave para buscarla.`,
    foto: plano(e.claves, { tramos: t.tramos }),
    datos: [
      dato("claves", String(e.claves.length)),
      dato("tramos", String(t.tramos.length), true),
      dato("índice", `${t.bytes} B`),
    ],
    codigo: lineas(BUSCAR),
  };
}

export interface Corrida {
  pasos: PasoR[];
  fallo: boolean;
  ausente: boolean;
  miradas: number;
  ventana: number;
}

export function correrBusqueda(e: Eleccion, x: number): Corrida {
  const datos = (k: number) => [
    dato("buscas", num(x)),
    dato("miradas", String(k), true),
  ];
  const esta = e.claves.includes(x);
  if (e.eps !== null) {
    const t = new IndiceTramos(e.claves, e.eps);
    const q = t.buscar(x);
    const base = plano(e.claves, {
      tramos: t.tramos.map((v, k) => ({
        ...v,
        tono: k === q.tramo ? ("foco" as const) : undefined,
      })),
      rayo: { clave: x, altura: q.exacta, p: q.p },
      ventana: [q.lo, q.hi],
    });
    const miradas = pasosMiradas({ ...q, e: e.eps }, base, datos);
    return {
      pasos: [
        {
          texto: `${q.pasosTramo} comparaciones entre los inicios llevan al tramo ${q.tramo + 1}. Su recta dice ${q.p}.`,
          foto: base,
          datos: datos(0),
          codigo: lineas(BUSCAR, 1),
        },
        ...miradas,
        fin(q.pos, x, base, datos(q.miradas.length)),
      ],
      fallo: esta && q.pos === null,
      ausente: !esta,
      miradas: q.miradas.length,
      ventana: q.hi - q.lo + 1,
    };
  }
  const i = new IndiceRecta(e.claves);
  const c = consultar(e.claves, i.recta, e.sinVentana ? 0 : i.e, x);
  const base = plano(e.claves, {
    recta: i.recta,
    franja: e.sinVentana ? 0 : i.e,
    rayo: rayoDe(c),
    ventana: [c.lo, c.hi],
  });
  return {
    pasos: [
      {
        texto: `La recta dice ${num(c.exacta)}, redondeado ${c.p}. Ventana de la ${c.lo} a la ${c.hi}.`,
        foto: base,
        datos: datos(0),
        codigo: lineas(BUSCAR, [1, 2, 3]),
      },
      ...pasosMiradas(c, base, datos),
      esta && c.pos === null
        ? {
            texto: `Dijo «no está», y el ${num(x)} está en la posición ${e.claves.indexOf(x)}. Sin ventana, la predicción sola se equivoca.`,
            foto: {
              ...base,
              mid: undefined,
              vivas: undefined,
              tonos: { [c.p]: "mal", [e.claves.indexOf(x)]: "hallado" },
            },
            datos: datos(c.miradas.length),
            codigo: lineas(BUSCAR, 4),
          }
        : fin(c.pos, x, base, datos(c.miradas.length)),
    ],
    fallo: esta && c.pos === null,
    ausente: !esta,
    miradas: c.miradas.length,
    ventana: c.hi - c.lo + 1,
  };
}

function fin(
  pos: number | null,
  x: number,
  base: FotoR,
  datos: PasoR["datos"],
): PasoR {
  return {
    texto:
      pos === null
        ? `El ${num(x)} no está: ninguna casilla de la ventana lo tiene.`
        : `Está en la posición ${pos}.`,
    foto: {
      ...base,
      mid: undefined,
      vivas: undefined,
      tonos: pos === null ? undefined : { [pos]: "hallado" },
    },
    datos,
    codigo: lineas(BUSCAR, 4),
  };
}

export const RETOS = [
  {
    id: "estrecha",
    texto: "Consigue una recta con error 0 o 1 sobre al menos 8 claves.",
  },
  {
    id: "ancha",
    texto: "Escribe unas claves cuya ventana cubra todo el array.",
  },
  { id: "tramos", texto: "Parte unas claves en al menos 3 tramos." },
  {
    id: "ausente",
    texto: "Busca una clave que no esté y compruébalo en la ventana.",
  },
  {
    id: "error",
    texto:
      "Quita la ventana y haz que diga «no está» de una clave que sí está.",
  },
] as const;

export function logrosDe(e: Eleccion, c?: Corrida): string[] {
  const n = e.claves.length;
  const logros: string[] = [];
  if (e.eps === null) {
    const i = new IndiceRecta(e.claves);
    if (n >= 8 && i.e <= 1) logros.push("estrecha");
    if (n >= 4 && 2 * i.e + 1 >= n) logros.push("ancha");
  } else if (new IndiceTramos(e.claves, e.eps).tramos.length >= 3)
    logros.push("tramos");
  if (c?.fallo) logros.push("error");
  if (c?.ausente) logros.push("ausente");
  return logros;
}
