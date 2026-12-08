import type { RouteUnit, RouteView } from "./study-view";
import type { Subruta } from "./subrutas";

export type EstadoEstacion = "hecha" | "en-curso" | "pendiente";

export interface Estacion {
  numero: number;
  titulo: string;
  x: number;
  y: number;
  estado: EstadoEstacion;
}

export interface Ramal {
  id: string;
  titulo: string;
  descripcion: string;
  tipo: Subruta["tipo"];
  estado: Subruta["estado"];
  ruta?: string | undefined;
  retoma: string[];
  proyecto?: string | undefined;
  origen: number;
  numero: number;
  color: number;
  d: string;
  trazo: [number, number][];
  estaciones: { x: number; y: number; titulo: string }[];
  fin: { x: number; y: number };
  lado: "arriba" | "abajo";
  sentido: Sentido;
}

export type Sentido = "izquierda" | "derecha" | "vertical";

export interface Transbordo {
  indice: number;
  x: number;
  ancho: number;
}

export interface Metro {
  ancho: number;
  alto: number;
  core: {
    d: string;
    estaciones: Estacion[];
    hasta: number;
    transbordos: Transbordo[];
  };
  ramales: Ramal[];
}

const ANCHO = 1400;
const MARGEN = 72;
const RADIO = 12;
const INICIO = 80;
const FIN_CORE = 860;
const BORDE_IZQ = 80;
const BORDE_DER = 1320;
const SEPARACION = 12;
const PASO = 36;
const PASO_MAX = 60;
const ABANICO = 44;
const PASO_TEMA = 28;
const BASE = 64;
const CODO = 28;
const COLORES = 10;

export function areasDeLineas<A extends string>(
  subrutas: Subruta[],
  areaCore: A | undefined,
  areaDe: ReadonlyMap<string, A>,
  todas: readonly A[],
): Record<string, A> {
  const otras = todas.filter((a) => a !== areaCore);
  return Object.fromEntries(
    subrutas.map((s, i) => {
      const relacionadas = (s.ruta ? [s.ruta] : (s.retoma ?? []))
        .map((id) => areaDe.get(id))
        .filter((a): a is A => a !== undefined);
      const area =
        relacionadas.find((a) => a !== areaCore) ??
        relacionadas[0] ??
        otras[i % Math.max(otras.length, 1)] ??
        todas[0];
      return [s.id, area as A];
    }),
  );
}

export function estadoDeUnidades(
  units: RouteUnit[],
  view: RouteView | undefined,
): EstadoEstacion[] {
  return units.map((u) => {
    if (!view) return "pendiente";
    if (u.lessons.some((l) => view.current?.id === l.id)) return "en-curso";
    if (
      u.lessons.length > 0 &&
      u.lessons.every((l) => view.states[l.id] === "done")
    )
      return "hecha";
    if (u.lessons.some((l) => view.states[l.id] === "done")) return "en-curso";
    return "pendiente";
  });
}

const redondear = (p: [number, number][], r: number) => {
  const [x0, y0] = p[0] ?? [0, 0];
  let d = `M ${x0} ${y0}`;
  for (let k = 1; k < p.length - 1; k++) {
    const [ax, ay] = p[k - 1]!;
    const [bx, by] = p[k]!;
    const [cx, cy] = p[k + 1]!;
    const l1 = Math.hypot(bx - ax, by - ay);
    const l2 = Math.hypot(cx - bx, cy - by);
    const r1 = Math.min(r, l1 / 2, l2 / 2);
    const fx = (v: number) => Math.round(v * 100) / 100;
    d += ` L ${fx(bx - ((bx - ax) / l1) * r1)} ${fx(by - ((by - ay) / l1) * r1)}`;
    d += ` Q ${bx} ${by} ${fx(bx + ((cx - bx) / l2) * r1)} ${fx(by + ((cy - by) / l2) * r1)}`;
  }
  const [xn, yn] = p.at(-1) ?? [0, 0];
  return `${d} L ${xn} ${yn}`;
};

interface Salida {
  s: Subruta;
  i: number;
  origen: number;
  lado: "arriba" | "abajo";
  sentido: Sentido;
  x: number;
  xf: number;
  nivel: number;
}

export function metroDe(
  units: RouteUnit[],
  subrutas: Subruta[],
  view?: RouteView | undefined,
): Metro {
  const estados = estadoDeUnidades(units, view);
  const tramo = units.length > 1 ? (FIN_CORE - INICIO) / (units.length - 1) : 0;
  const ultimaHecha = estados.findLastIndex((e) => e !== "pendiente");
  const hasta = ultimaHecha < 0 ? INICIO : INICIO + ultimaHecha * tramo;
  const origenDe = (s: Subruta) => {
    const i =
      s.sale_de === undefined
        ? -1
        : units.findIndex((u) => u.number === s.sale_de);
    return Math.max(i < 0 ? units.length - 1 : i, 0);
  };
  const xDe = (i: number) => INICIO + i * tramo;

  const porOrigen = new Map<number, { s: Subruta; i: number }[]>();
  subrutas.forEach((s, i) => {
    const o = origenDe(s);
    porOrigen.set(o, [...(porOrigen.get(o) ?? []), { s, i }]);
  });
  const origenes = [...porOrigen.keys()].sort((a, b) => a - b);

  const salidas: Salida[] = [];
  const transbordos: Transbordo[] = [];
  for (const o of origenes) {
    const grupo = (porOrigen.get(o) ?? []).sort(
      (a, b) =>
        Number(a.s.tipo === "herramienta") -
          Number(b.s.tipo === "herramienta") || a.i - b.i,
    );
    const arriba = grupo.filter((_, k) => k % 2 === 0);
    const abajo = grupo.filter((_, k) => k % 2 === 1);
    for (const [lado, lista] of [
      ["arriba", arriba],
      ["abajo", abajo],
    ] as const)
      lista.forEach(({ s, i }, j) => {
        const x = xDe(o) + (j - (lista.length - 1) / 2) * SEPARACION;
        salidas.push({
          s,
          i,
          origen: o,
          lado,
          sentido: "derecha",
          x,
          xf: x,
          nivel: 0,
        });
      });
    const mitad =
      ((Math.max(arriba.length, abajo.length) - 1) / 2) * SEPARACION;
    transbordos.push({ indice: o, x: xDe(o) - mitad, ancho: mitad * 2 });
  }

  for (const lado of ["arriba", "abajo"] as const) {
    const delLado = salidas
      .filter((x) => x.lado === lado)
      .sort((a, b) => a.x - b.x || a.i - b.i);
    const n = delLado.length;
    const nVert = n >= 3 ? Math.min(3, Math.max(1, Math.round(n / 4))) : 0;
    const resto = n - nVert;
    const nIzq =
      lado === "arriba" ? Math.floor(resto / 2) : Math.ceil(resto / 2);
    delLado.forEach((x, k) => {
      x.sentido =
        k < nIzq ? "izquierda" : k < nIzq + nVert ? "vertical" : "derecha";
    });
    for (const sentido of ["izquierda", "derecha"] as const)
      delLado
        .filter((x) => x.sentido === sentido)
        .sort((a, b) => (sentido === "izquierda" ? a.x - b.x : b.x - a.x))
        .forEach((x, k) => (x.nivel = k));
    const verticales = delLado.filter((x) => x.sentido === "vertical");
    if (verticales.length > 1) {
      const izq = delLado.filter((x) => x.sentido === "izquierda").at(-1);
      const der = delLado.find((x) => x.sentido === "derecha");
      const desde = izq ? izq.x + 24 : -Infinity;
      const hasta = der ? der.x - 24 : Infinity;
      const tramos = verticales.length - 1;
      const paso = Math.min(ABANICO, (hasta - desde) / tramos);
      if (paso > SEPARACION) {
        const centro =
          verticales.reduce((t, x) => t + x.x, 0) / verticales.length;
        const media = (tramos * paso) / 2;
        const c = Math.min(Math.max(centro, desde + media), hasta - media);
        verticales.forEach((x, k) => (x.xf = c - media + k * paso));
      }
    }
  }

  const maxNivel = Math.max(0, ...salidas.map((x) => x.nivel));
  const temasVert = Math.max(
    0,
    ...salidas
      .filter((x) => x.sentido === "vertical")
      .map((x) => (x.s.temas?.length ?? 0) + Math.abs(x.xf - x.x) / PASO_TEMA),
  );
  const alcance =
    salidas.length === 0
      ? 0
      : Math.max(
          BASE + maxNivel * PASO,
          salidas.some((x) => x.sentido === "vertical")
            ? BASE + 80 + temasVert * PASO_TEMA
            : 0,
        );
  const pasoNivel =
    maxNivel > 0
      ? Math.min(PASO_MAX, Math.max(PASO, (alcance - BASE) / maxNivel))
      : PASO;
  const MEDIO = MARGEN + alcance;
  const alto = MEDIO * 2;
  const estaciones = units.map((u, i) => ({
    numero: u.number,
    titulo: u.title,
    x: xDe(i),
    y: MEDIO,
    estado: estados[i] ?? "pendiente",
  }));
  const numeros = new Map(
    [...salidas]
      .sort((a, b) => a.origen - b.origen || a.x - b.x || a.i - b.i)
      .map((x, k) => [x.i, k + 1]),
  );

  const ramales = salidas
    .sort((a, b) => a.i - b.i)
    .map(({ s, i, origen, lado, sentido, x, xf, nivel }) => {
      const signo = lado === "arriba" ? -1 : 1;
      const temas = s.temas ?? [];
      let trazo: [number, number][];
      let fin: { x: number; y: number };
      let paradas: { x: number; y: number }[];
      if (sentido === "vertical") {
        const borde = MEDIO + signo * alcance;
        const giro = MEDIO + signo * BASE;
        const dx = Math.abs(xf - x);
        fin = { x: xf, y: borde };
        trazo =
          dx > 0
            ? [
                [x, MEDIO],
                [x, giro],
                [xf, giro + signo * dx],
                [xf, borde],
              ]
            : [
                [x, MEDIO],
                [x, borde],
              ];
        const desde = giro + signo * (dx + 40);
        const hastaY = borde - signo * 40;
        const paso =
          temas.length > 1 ? (hastaY - desde) / (temas.length - 1) : 0;
        paradas = temas.map((_, j) => ({
          x: xf,
          y: temas.length > 1 ? desde + j * paso : (desde + hastaY) / 2,
        }));
      } else {
        const haciaX = sentido === "izquierda" ? -1 : 1;
        const y = MEDIO + signo * (BASE + nivel * pasoNivel);
        const codo = y - signo * CODO;
        fin = { x: sentido === "izquierda" ? BORDE_IZQ : BORDE_DER, y };
        trazo = [
          [x, MEDIO],
          [x, codo],
          [x + haciaX * CODO, y],
          [fin.x, y],
        ];
        const desde = x + haciaX * (CODO + 56);
        const hastaX = fin.x - haciaX * 64;
        const paso =
          temas.length > 1 ? (hastaX - desde) / (temas.length - 1) : 0;
        paradas = temas.map((_, j) => ({
          x: temas.length > 1 ? desde + j * paso : (desde + hastaX) / 2,
          y,
        }));
      }
      return {
        id: s.id,
        titulo: s.titulo,
        descripcion: s.descripcion,
        tipo: s.tipo,
        estado: s.estado,
        ruta: s.ruta,
        retoma: s.retoma ?? [],
        proyecto: s.proyecto,
        origen,
        numero: numeros.get(i) ?? 0,
        color: i % COLORES,
        d: redondear(trazo, RADIO),
        trazo,
        estaciones: temas.map((titulo, j) => ({
          x: paradas[j]?.x ?? fin.x,
          y: paradas[j]?.y ?? fin.y,
          titulo,
        })),
        fin,
        lado,
        sentido,
      } satisfies Ramal;
    });

  return {
    ancho: ANCHO,
    alto,
    core: {
      d: `M ${INICIO} ${MEDIO} H ${FIN_CORE}`,
      estaciones,
      hasta,
      transbordos,
    },
    ramales,
  };
}
