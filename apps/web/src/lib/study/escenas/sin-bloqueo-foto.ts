import type { FilaBarra } from "./crecimiento-guiones";
import type { Dato, Linea, Medida, Pregunta } from "./crecimiento-tipos";
import {
  cadena,
  type Caso,
  type Dir,
  type Maquina,
  type Vuelo,
} from "./sin-bloqueo";
import { punto } from "./sin-bloqueo-casos";
import type { Tabla, Tarjeta } from "./segment-trees-foto";

export interface RegFoto {
  nombre: string;
  texto: string;
}

export interface FotoHilo {
  id: string;
  titulo: string;
  codigo: readonly Linea[];
  regs: readonly RegFoto[];
  estado: "listo" | "bloqueado" | "fin";
  motivo?: string | undefined;
  fallos: number;
  movio: boolean;
}

export interface CeldaFoto {
  nombre: string;
  texto: string;
  foco: boolean;
}

export type Lugar = "pila" | "perdido" | "libre" | "apartado" | "privado";

export interface NodoFoto {
  dir: Dir;
  valor: number;
  sig: Dir | null;
  lugar: Lugar;
  dueno?: string | undefined;
  marcas: readonly string[];
  mal: boolean;
  foco: boolean;
}

export interface PilaFoto {
  cabeza: Dir | null;
  version?: number | undefined;
  nodos: readonly NodoFoto[];
  historia: readonly string[];
}

export interface AnilloFoto {
  casillas: readonly {
    i: number;
    texto: string;
    ocupada: boolean;
    foco: boolean;
  }[];
  inicio: number;
  fin: number;
}

export interface Foto {
  n: number;
  traza: string;
  hilos: readonly FotoHilo[];
  celdas: readonly CeldaFoto[];
  pila?: PilaFoto | undefined;
  anillo?: AnilloFoto | undefined;
  nota: string;
  cas?: boolean | undefined;
  vuelo?: Vuelo | undefined;
  terminado: boolean;
  atascado: boolean;
}

function textoCelda(m: Maquina, nombre: string) {
  const v = m.mem.celdas[nombre] ?? null;
  if (nombre === "candado")
    return v ? `de ${m.caso.programas[v - 1]!.hilo}` : "libre";
  return v === null ? "·" : String(v);
}

function fotoHilos(m: Maquina): FotoHilo[] {
  return m.caso.programas.map((p, i) => {
    const h = m.hilos[i]!;
    const ins = m.siguiente(i);
    const motivo = h.fin ? undefined : m.motivo(i);
    return {
      id: p.hilo,
      titulo: p.titulo,
      codigo: p.codigo.map((texto, l) => ({
        texto,
        activa: ins?.linea === l,
      })),
      regs: p.regs.map((nombre) => {
        const v = h.regs[nombre];
        const dir = p.punteros?.includes(nombre);
        return {
          nombre,
          texto: v === undefined ? "·" : dir ? punto(v) : String(v ?? "·"),
        };
      }),
      estado: h.fin ? "fin" : motivo ? "bloqueado" : "listo",
      motivo,
      fallos: h.fallos,
      movio: m.ultimo?.hilo === i,
    };
  });
}

function fotoPila(m: Maquina): PilaFoto {
  const enCadena = cadena(m.mem);
  const privados = new Map<Dir, string>();
  const marcas = new Map<Dir, string[]>();
  m.caso.programas.forEach((p, i) => {
    const h = m.hilos[i]!;
    if (h.fin) return;
    for (const nombre of p.punteros ?? []) {
      const d = h.regs[nombre];
      if (d === null || d === undefined) continue;
      marcas.set(d, [...(marcas.get(d) ?? []), `${p.hilo}.${nombre}`]);
      if (nombre === "n") privados.set(d, p.hilo);
    }
  });
  const hacer = (d: Dir): NodoFoto => {
    const n = m.mem.nodos[d]!;
    const pila = enCadena.includes(d);
    const lugar: Lugar = pila
      ? "pila"
      : n.libre
        ? m.mem.apartados.includes(d)
          ? "apartado"
          : "libre"
        : privados.has(d)
          ? "privado"
          : "perdido";
    return {
      dir: d,
      valor: n.valor,
      sig: n.sig,
      lugar,
      dueno: privados.get(d),
      marcas: marcas.get(d) ?? [],
      mal: pila && n.libre,
      foco: m.ultimo?.vuelo?.de === `n${d}`,
    };
  };
  const fuera = Object.keys(m.mem.nodos)
    .map(Number)
    .filter((d) => !enCadena.includes(d));
  return {
    cabeza: m.mem.celdas["cabeza"] ?? null,
    version: m.caso.celdas.includes("ver")
      ? (m.mem.celdas["ver"] ?? undefined)
      : undefined,
    nodos: [...enCadena, ...fuera].map(hacer),
    historia: m.mem.historia.map(punto),
  };
}

function fotoAnillo(m: Maquina, capacidad: number): AnilloFoto {
  const inicio = m.mem.celdas["inicio"]!;
  const fin = m.mem.celdas["fin"]!;
  return {
    inicio,
    fin,
    casillas: Array.from({ length: capacidad }, (_, i) => {
      const v = m.mem.celdas[`d${i}`];
      return {
        i,
        texto: v === null || v === undefined ? "·" : String(v),
        ocupada: Array.from(
          { length: fin - inicio },
          (_, k) => (inicio + k) % capacidad,
        ).includes(i),
        foco: m.ultimo?.vuelo?.a === `d${i}`,
      };
    }),
  };
}

export function fotografiar(m: Maquina): Foto {
  const vuelo = m.ultimo?.vuelo;
  return {
    n: m.traza.length,
    traza: m.traza,
    hilos: fotoHilos(m),
    celdas: m.caso.celdas.map((nombre) => ({
      nombre,
      texto: textoCelda(m, nombre),
      foco: vuelo?.a === nombre,
    })),
    pila: m.caso.conPila ? fotoPila(m) : undefined,
    anillo: m.caso.anillo ? fotoAnillo(m, m.caso.anillo) : undefined,
    nota: m.ultimo?.nota ?? "",
    cas: m.ultimo?.cas,
    vuelo,
    terminado: m.terminado(),
    atascado: !m.terminado() && m.vivos().length === 0,
  };
}

export function codigoDe(m: Maquina): readonly Linea[] {
  const i = m.ultimo?.hilo ?? 0;
  const p = m.caso.programas[i]!;
  const linea = m.ultimo?.linea ?? m.siguiente(i)?.linea;
  return p.codigo.map((texto, l) => ({ texto, activa: l === linea }));
}

export interface ModoJuego {
  id: string;
  etiqueta: string;
  caso: () => Caso;
  meta: (m: Maquina) => boolean;
}

export interface Juego {
  modos: readonly ModoJuego[];
  rotulo?: string | undefined;
}

export interface Cambio {
  memoria: number;
  esperado: number;
  nuevo: number;
  acierta?: boolean | undefined;
  abierto?: boolean | undefined;
}

export type Veredicto = "bien" | "falla" | "liberada";

export interface Malla {
  titulo: string;
  total: number;
  escala: number;
  marcas: readonly Veredicto[];
  conteo: readonly { veredicto: Veredicto; nombre: string; n: number }[];
  ejemplo?: string | undefined;
  probar?:
    ((semilla: number) => { pruebas: number; halladas: number }) | undefined;
}

export interface Mando {
  nombre: string;
  min: number;
  max: number;
  salto: number;
  inicial: number;
  rotulo: (v: number) => string;
  aplicar: (v: number) => Partial<PasoCas>;
}

export interface PasoCas {
  texto: string;
  predice?: Pregunta | undefined;
  etiqueta?: string | undefined;
  foto?: Foto | undefined;
  juego?: Juego | undefined;
  datos?: readonly Dato[] | undefined;
  cambio?: Cambio | undefined;
  tarjetas?: readonly Tarjeta[] | undefined;
  tabla?: Tabla | undefined;
  titulo?: string | undefined;
  medida?: Medida | undefined;
  filas?: readonly FilaBarra[] | undefined;
  mando?: Mando | undefined;
  malla?: Malla | undefined;
  codigo?: readonly Linea[] | undefined;
}
