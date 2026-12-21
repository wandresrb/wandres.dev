import type { Maquina } from "./sin-bloqueo";
import {
  aba,
  anilloSpsc,
  contador,
  pilaPush,
  pilaSana,
  veredictoAba,
} from "./sin-bloqueo-casos";
import type { Juego } from "./sin-bloqueo-foto";

export const JUEGO_LIBRE: Juego = {
  rotulo: "Programa",
  modos: [
    {
      id: "suelto",
      etiqueta: "Contador suelto",
      caso: () => contador("suelto"),
      meta: () => false,
    },
    {
      id: "candado",
      etiqueta: "Con candado",
      caso: () => contador("candado"),
      meta: () => false,
    },
    {
      id: "cas",
      etiqueta: "Con CAS",
      caso: () => contador("cas", { vecesA: 2 }),
      meta: () => false,
    },
    {
      id: "pila",
      etiqueta: "Pila sin CAS",
      caso: () => pilaPush("suelto"),
      meta: () => false,
    },
    {
      id: "aba",
      etiqueta: "Pop y reciclaje",
      caso: () => aba("nada"),
      meta: () => false,
    },
    {
      id: "etiqueta",
      etiqueta: "Pop con etiqueta",
      caso: () => aba("version"),
      meta: () => false,
    },
    {
      id: "anillo",
      etiqueta: "Buffer circular",
      caso: () => anilloSpsc(3, 5),
      meta: () => false,
    },
  ],
};

export interface RetoCas {
  id: string;
  texto: string;
  modo: string;
  meta: (m: Maquina) => boolean;
}

export const RETOS: readonly RetoCas[] = [
  {
    id: "incremento",
    texto: "Consigue que se pierda un incremento.",
    modo: "suelto",
    meta: (m) => m.terminado() && m.mem.celdas["c"] === 1,
  },
  {
    id: "dormido",
    texto: "Deja a B parado por culpa del candado de A.",
    modo: "candado",
    meta: (m) => m.mem.celdas["candado"] === 1 && !m.puede(1),
  },
  {
    id: "fallos",
    texto: "Haz que B falle su CAS dos veces.",
    modo: "cas",
    meta: (m) => m.hilos[1]!.fallos >= 2,
  },
  {
    id: "nodo",
    texto: "Haz desaparecer un nodo de la pila.",
    modo: "pila",
    meta: (m) => m.terminado() && !pilaSana(m, [3, 1, 2]).sana,
  },
  {
    id: "aba",
    texto: "Provoca un ABA que rompa la pila.",
    modo: "aba",
    meta: (m) => m.terminado() && veredictoAba(m) === "rota",
  },
  {
    id: "etiqueta",
    texto: "Repite ese cruce con etiqueta: el CAS de A debe fallar.",
    modo: "etiqueta",
    meta: (m) => m.hilos[1]!.fin && m.hilos[0]!.fallos > 0,
  },
  {
    id: "lleno",
    texto: "Llena el buffer hasta que el productor tenga que esperar.",
    modo: "anillo",
    meta: (m) => !m.hilos[0]!.fin && !m.puede(0),
  },
];

export const logrosDe = (modo: string, m: Maquina) =>
  RETOS.filter((r) => r.modo === modo && r.meta(m)).map((r) => r.id);
