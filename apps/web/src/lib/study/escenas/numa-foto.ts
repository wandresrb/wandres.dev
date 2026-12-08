import type { Dato, Linea, Medida, Pregunta } from "./crecimiento-tipos";
import { BYTES_LINEA } from "./localidad";
import { Maquina, ZOCALOS, type Acceso, type Estado } from "./numa";
import type { Tabla, Tarjeta } from "./segment-trees-foto";

export type Tono = "normal" | "foco" | "tenue" | "mal";

export const NOMBRE_ESTADO: Record<Estado, string> = {
  M: "modificada",
  E: "exclusiva",
  S: "compartida",
  I: "inválida",
};

export interface NucleoF {
  id: number;
  zocalo: number;
  tono: Tono;
  estado: Estado | null;
  valor?: string | undefined;
}

export interface PaginaF {
  id: number;
  zocalo: number;
  tono: Tono;
  rotulo: string;
}

export type Punto =
  { nucleo: number } | { zocalo: number; pagina?: number | undefined };

export interface ViajeF {
  desde: Punto;
  hasta: Punto;
  tipo: "linea" | "aviso";
  ciclos?: number | undefined;
}

export interface FotoN {
  nucleos: readonly NucleoF[];
  paginas: readonly PaginaF[];
  viajes: readonly ViajeF[];
  enlace: {
    activo: boolean;
    uso?: number | undefined;
  };
  conEstados: boolean;
}

export interface CeldaF {
  texto: string;
  tono: Tono;
}

export interface TiraF {
  lineas: readonly (readonly CeldaF[])[];
}

export interface ParticionF {
  id: number;
  nucleo: number;
  claves: readonly string[];
  nueva?: string | undefined;
  tono: Tono;
}

export interface EscaleraF {
  preguntas: readonly (readonly [string, string])[];
  hasta: number;
  foco: number;
}

export interface PasoN {
  texto: string;
  predice?: Pregunta | undefined;
  foto?: FotoN | undefined;
  tira?: TiraF | undefined;
  particiones?: readonly ParticionF[] | undefined;
  datos?: readonly Dato[] | undefined;
  codigo?: readonly Linea[] | undefined;
  medida?: Medida | undefined;
  titulo?: string | undefined;
  tabla?: Tabla | undefined;
  tarjetas?: readonly Tarjeta[] | undefined;
  escalera?: EscaleraF | undefined;
  etiqueta?: string | undefined;
  pie?: string | undefined;
  resumen?: boolean | undefined;
}

export interface OpcionesFoto {
  linea?: number | undefined;
  acceso?: Acceso | readonly Acceso[] | undefined;
  activos?: readonly number[] | undefined;
  valores?: Readonly<Record<number, string>> | undefined;
  tonos?: Readonly<Record<number, Tono>> | undefined;
  paginas?: readonly number[] | undefined;
  paginaFoco?: readonly number[] | undefined;
  rotuloPagina?: ((id: number) => string) | undefined;
  uso?: number | undefined;
}

const punto = (a: Acceso, m: Maquina): Punto =>
  a.fuente === "vecino"
    ? { nucleo: a.origen! }
    : {
        zocalo: a.zocaloMemoria ?? m.zocalo(a.nucleo),
        pagina: Math.floor(a.direccion / m.config.bytesPagina),
      };

function viajesDe(a: Acceso, m: Maquina): ViajeF[] {
  const avisos = a.invalidados
    .filter((n) => n !== a.origen)
    .map((n) => ({
      desde: { nucleo: a.nucleo },
      hasta: { nucleo: n },
      tipo: "aviso" as const,
    }));
  if (a.fuente === "cache") return avisos;
  return [
    ...avisos,
    {
      desde: punto(a, m),
      hasta: { nucleo: a.nucleo },
      tipo: "linea" as const,
      ciclos: a.costo + a.espera,
    },
  ];
}

export function fotoDe(m: Maquina, o: OpcionesFoto = {}): FotoN {
  const lista: readonly Acceso[] =
    o.acceso === undefined ? [] : "nucleo" in o.acceso ? [o.acceso] : o.acceso;
  const nucleos = Array.from({ length: m.nucleos }, (_, id): NucleoF => {
    const dado = o.tonos?.[id];
    const tocado = lista.some((a) => a.nucleo === id);
    const muerto = lista.some((a) => a.invalidados.includes(id));
    const tono: Tono =
      dado ??
      (muerto
        ? "mal"
        : tocado
          ? "foco"
          : o.activos && !o.activos.includes(id)
            ? "tenue"
            : "normal");
    return {
      id,
      zocalo: id < 4 ? 0 : 1,
      tono,
      estado: o.linea === undefined ? null : m.estadoDe(id, o.linea),
      valor: o.valores?.[id],
    };
  });
  const lugares = o.paginas
    ? o.paginas.map((id) => [id, m.zocaloDePagina(id)] as const)
    : m.paginasColocadas();
  const paginas = lugares
    .filter((p): p is readonly [number, number] => p[1] !== undefined)
    .map(([id, zocalo]): PaginaF => ({
      id,
      zocalo,
      tono: o.paginaFoco?.includes(id)
        ? "foco"
        : o.paginaFoco
          ? "tenue"
          : "normal",
      rotulo: o.rotuloPagina?.(id) ?? "",
    }));
  return {
    nucleos,
    paginas,
    viajes: lista.flatMap((a) => viajesDe(a, m)),
    enlace: {
      activo: lista.some((a) => a.cruza) || (o.uso ?? 0) > 0.05,
      uso: o.uso,
    },
    conEstados: o.linea !== undefined,
  };
}

export const lineaDe = (direccion: number) =>
  Math.floor(direccion / BYTES_LINEA);

export interface Caja {
  x: number;
  y: number;
  w: number;
  h: number;
}

export interface Xy {
  x: number;
  y: number;
}

export const SLOTS = 8;

export interface PlanoN {
  ancho: number;
  alto: number;
  zocalo: (z: number) => Caja;
  nucleo: (id: number) => Caja;
  banco: (z: number) => Caja;
  slot: (z: number, i: number) => Caja;
  riel: (z: number) => number;
  enlace: readonly [Xy, Xy];
}

export function planoN(angosto: boolean): PlanoN {
  const ancho = angosto ? 340 : 760;
  const wZ = angosto ? 340 : 326;
  const margen = 12;
  const hueco = angosto ? 4 : 6;
  const wN = (wZ - margen * 2 - hueco * 3) / 4;
  const hN = angosto ? 90 : 140;
  const hZ = angosto ? 214 : 324;
  const separa = angosto ? 34 : 0;
  const hBanco = angosto ? 36 : 84;
  const bajaRiel = angosto ? 14 : 16;
  const bajaBanco = angosto ? 32 : 36;
  const zocalo = (z: number): Caja =>
    angosto
      ? { x: 0, y: z * (hZ + separa), w: wZ, h: hZ }
      : { x: z * (ancho - wZ), y: 0, w: wZ, h: hZ };
  const yNucleos = angosto ? 30 : 34;
  const riel = (z: number) => zocalo(z).y + yNucleos + hN + bajaRiel;
  const banco = (z: number): Caja => {
    const s = zocalo(z);
    return {
      x: s.x + margen,
      y: riel(z) + bajaBanco,
      w: wZ - margen * 2,
      h: hBanco,
    };
  };
  const slot = (z: number, i: number): Caja => {
    const b = banco(z);
    const paso = b.w / SLOTS;
    return { x: b.x + i * paso + 1.5, y: b.y, w: paso - 3, h: b.h };
  };
  const nucleo = (id: number): Caja => {
    const z = id < 4 ? 0 : 1;
    const s = zocalo(z);
    return {
      x: s.x + margen + (id % 4) * (wN + hueco),
      y: s.y + yNucleos,
      w: wN,
      h: hN,
    };
  };
  const enlace: readonly [Xy, Xy] = angosto
    ? [
        { x: ancho - 5, y: riel(0) },
        { x: ancho - 5, y: riel(1) },
      ]
    : [
        { x: wZ, y: riel(0) },
        { x: ancho - wZ, y: riel(1) },
      ];
  return {
    ancho,
    alto: zocalo(1).y + hZ,
    zocalo,
    nucleo,
    banco,
    slot,
    riel,
    enlace,
  };
}

const centro = (c: Caja): Xy => ({ x: c.x + c.w / 2, y: c.y + c.h / 2 });

export function lugarDe(f: FotoN, id: number) {
  const p = f.paginas.find((x) => x.id === id);
  if (!p) return undefined;
  const hermanas = f.paginas
    .filter((x) => x.zocalo === p.zocalo)
    .sort((a, b) => a.id - b.id);
  return { zocalo: p.zocalo, i: hermanas.indexOf(p) };
}

function tramo(pl: PlanoN, f: FotoN, q: Punto): { z: number; camino: Xy[] } {
  if ("nucleo" in q) {
    const c = pl.nucleo(q.nucleo);
    const z = q.nucleo < 4 ? 0 : 1;
    const x = c.x + c.w / 2;
    return {
      z,
      camino: [
        { x, y: c.y + c.h - 16 },
        { x, y: pl.riel(z) },
      ],
    };
  }
  const lugar = q.pagina === undefined ? undefined : lugarDe(f, q.pagina);
  const caja = pl.slot(q.zocalo, lugar?.i ?? 0);
  const { x, y } = centro(caja);
  return {
    z: q.zocalo,
    camino: [
      { x, y },
      { x, y: pl.riel(q.zocalo) },
    ],
  };
}

export function rutaDe(pl: PlanoN, f: FotoN, v: ViajeF): Xy[] {
  const a = tramo(pl, f, v.desde);
  const b = tramo(pl, f, v.hasta);
  const puente =
    a.z === b.z
      ? []
      : a.z === 0
        ? [
            { x: pl.enlace[0].x, y: pl.riel(0) },
            { x: pl.enlace[1].x, y: pl.riel(1) },
          ]
        : [
            { x: pl.enlace[1].x, y: pl.riel(1) },
            { x: pl.enlace[0].x, y: pl.riel(0) },
          ];
  return [...a.camino, ...puente, ...[...b.camino].reverse()];
}

export function lugarPrecio(pl: PlanoN, ruta: readonly Xy[]): Xy {
  const a = ruta[1]!;
  const b = ruta[ruta.length - 2]!;
  return {
    x: Math.min((a.x + b.x) / 2, pl.ancho - ANCHO_PRECIO / 2),
    y: (a.y + b.y) / 2,
  };
}

export const ANCHO_PRECIO = 84;

export function describir(f: FotoN) {
  const estados = f.conEstados
    ? f.nucleos
        .filter((n) => n.estado)
        .map((n) => `núcleo ${n.id} ${NOMBRE_ESTADO[n.estado!]}`)
        .join(", ")
    : "";
  const porZocalo = Array.from({ length: ZOCALOS }, (_, z) => {
    const k = f.paginas.filter((p) => p.zocalo === z).length;
    return `${k} páginas en el zócalo ${z}`;
  }).join(", ");
  return [
    "Plano de la máquina: dos zócalos de cuatro núcleos, cada uno con su memoria, unidos por un enlace.",
    porZocalo + ".",
    estados ? `Copias de la línea: ${estados}.` : "",
    f.enlace.activo ? "El enlace está en uso." : "",
  ]
    .filter(Boolean)
    .join(" ");
}
