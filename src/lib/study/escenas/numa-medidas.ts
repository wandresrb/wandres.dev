import { barajar } from "./localidad";
import {
  CICLOS_POR_US,
  COSTOS,
  MAQUINA,
  Maquina,
  azarCon,
  correr,
  type Config,
  type Op,
} from "./numa";

const LINEA = 64;
const CONTADORES = 1 << 22;
const TABLA = 1 << 24;
const VENTANA = 40_000;
const VENTANA_SERVIDOR = 24_000;

export type Reparto = "compartido" | "falso" | "separado";

export interface Carga {
  nucleos: number;
  reparto: Reparto;
  lecturas: number;
  pensar: number;
  tabla?: "uno" | "cada" | undefined;
  semilla?: number | undefined;
}

export interface Corrida {
  carga: Carga;
  opsPorUs: number;
  rebotes: number;
  cruces: number;
  remotos: number;
  locales: number;
  esperaEnlace: number;
  transferencia: number;
  uso: number;
  maquina: Maquina;
}

export function direccionDe(reparto: Reparto, nucleo: number) {
  if (reparto === "compartido") return CONTADORES;
  return CONTADORES + nucleo * (reparto === "falso" ? 8 : LINEA);
}

function* programa(
  c: Carga,
  nucleo: number,
  lineasTrozo: number,
): Generator<Op> {
  const azar = azarCon((c.semilla ?? 1) * 7919 + nucleo * 104_729);
  const mio = direccionDe(c.reparto, nucleo);
  const trozo = TABLA + nucleo * lineasTrozo * LINEA;
  for (;;) {
    if (c.tabla)
      yield { t: "leer", d: trozo + Math.floor(azar() * lineasTrozo) * LINEA };
    yield { t: "pensar", c: Math.round(c.pensar * (0.5 + azar())) };
    if (azar() < c.lecturas) {
      if (c.reparto === "compartido") yield { t: "leer", d: mio };
      else
        for (let k = 0; k < c.nucleos; k++)
          yield { t: "leer", d: direccionDe(c.reparto, k) };
    } else yield { t: "sumar", d: mio, atomica: c.reparto === "compartido" };
    yield { t: "hecho" };
  }
}

export function medirCarga(
  c: Carga,
  config: Config = MAQUINA,
  ventana = config === MAQUINA ? VENTANA : VENTANA_SERVIDOR,
): Corrida {
  const m = new Maquina(config);
  const lineasTrozo = config.bytesPagina / LINEA;
  if (c.tabla)
    for (let n = 0; n < c.nucleos; n++)
      m.colocar(
        (TABLA + n * config.bytesPagina) / config.bytesPagina,
        c.tabla === "uno" ? 0 : m.zocalo(n),
      );
  correr(
    m,
    Array.from({ length: c.nucleos }, (_, n) => programa(c, n, lineasTrozo)),
    ventana,
  );
  return {
    carga: c,
    opsPorUs: (m.hechas / ventana) * CICLOS_POR_US,
    rebotes: m.rebotes,
    cruces: m.cruces,
    remotos: m.remotos,
    locales: m.locales,
    esperaEnlace: m.cruces ? m.esperaEnlace / m.cruces : 0,
    transferencia: m.transferencia / (ventana * c.nucleos),
    uso: Math.min(1, (m.cruces * COSTOS.ocupaEnlace) / ventana),
    maquina: m,
  };
}

export const PENSAR = 500;

export const contador = (nucleos: number, config: Config = MAQUINA) =>
  medirCarga(
    { nucleos, reparto: "compartido", lecturas: 0, pensar: PENSAR },
    config,
  ).opsPorUs;

export const NUCLEOS = [1, 2, 3, 4, 5, 6, 7, 8];

export function medirNucleos(reparto: Reparto, lecturas = 0) {
  return NUCLEOS.map(
    (nucleos) =>
      medirCarga({ nucleos, reparto, lecturas, pensar: PENSAR }).opsPorUs,
  );
}

export const LECTURAS = [0, 50, 80, 90, 95, 98, 99, 100];

export function medirMezcla(reparto: "compartido" | "separado") {
  return LECTURAS.map(
    (l) =>
      medirCarga({ nucleos: 8, reparto, lecturas: l / 100, pensar: 100 })
        .opsPorUs,
  );
}

export interface Latencias {
  ns: readonly [number, number];
  lecturas: readonly [number, number];
  cruces: number;
  esperaNs: number;
  uso: number;
}

export function medirLecturas(o: {
  hilos: number;
  config: Config;
  reparto: boolean;
  lecturas: number;
}): Latencias {
  const m = new Maquina(o.config);
  const porPagina = o.config.bytesPagina / LINEA;
  const paginas = Math.ceil((o.lecturas * o.hilos * 2) / porPagina) * 2;
  const primera = TABLA / o.config.bytesPagina;
  for (let p = 0; p < paginas; p++)
    m.colocar(primera + p, o.reparto ? p % 2 : 0);
  const orden = barajar(paginas * porPagina, 3);
  const deZocalo = (z: number) =>
    orden.filter((l) => Math.floor(l / porPagina) % 2 === z);
  const hilos = Array.from({ length: o.hilos * 2 }, (_, k) => {
    const z = k < o.hilos ? 0 : 1;
    const nucleo = (k % o.hilos) + z * o.config.nucleosPorZocalo;
    const fuente = deZocalo(o.reparto ? z : 0);
    return {
      nucleo,
      z,
      i: 0,
      lineas: fuente.slice(k * o.lecturas, (k + 1) * o.lecturas),
    };
  });
  const suma = [0, 0];
  const cuenta = [0, 0];
  for (;;) {
    let mejor: (typeof hilos)[number] | undefined;
    for (const h of hilos)
      if (
        h.i < h.lineas.length &&
        (!mejor || m.relojes[h.nucleo]! < m.relojes[mejor.nucleo]!)
      )
        mejor = h;
    if (!mejor) break;
    const a = m.leer(mejor.nucleo, TABLA + mejor.lineas[mejor.i]! * LINEA);
    mejor.i++;
    suma[mejor.z]! += a.costo + a.espera;
    cuenta[mejor.z]!++;
  }
  const ns = (z: number) => (suma[z]! / (cuenta[z] || 1)) * COSTOS.ns;
  return {
    ns: [ns(0), ns(1)],
    lecturas: [cuenta[0]!, cuenta[1]!],
    cruces: m.cruces,
    esperaNs: (m.cruces ? m.esperaEnlace / m.cruces : 0) * COSTOS.ns,
    uso: Math.min(
      1,
      (m.cruces * COSTOS.ocupaEnlace) / Math.max(...m.relojes, 1),
    ),
  };
}

export function perdido(c: Corrida, ventana: number) {
  const trabajo = c.maquina.hechas * c.carga.pensar;
  return 1 - trabajo / (ventana * c.carga.nucleos);
}

export interface Rebotes {
  rebotes: number;
  ciclosPorSuma: number;
}

export function medirDosContadores(separar: boolean, sumas: number): Rebotes {
  const m = new Maquina(MAQUINA);
  const distancia = separar ? LINEA : 8;
  function* hilo(nucleo: number): Generator<Op> {
    for (let k = 0; k < sumas; k++) {
      yield { t: "sumar", d: CONTADORES + nucleo * distancia };
      yield { t: "pensar", c: 3 };
    }
  }
  correr(m, [hilo(0), hilo(1)]);
  return {
    rebotes: m.rebotes,
    ciclosPorSuma: Math.max(...m.relojes) / sumas,
  };
}

export function medirClavePopular(nucleos: number, parte: number) {
  const azar = azarCon(11);
  const relojes = Array.from({ length: nucleos }, () => 0);
  const servicio = 500;
  const peticiones = 20_000;
  for (let k = 0; k < peticiones; k++) {
    const p = azar() < parte ? 0 : Math.floor(azar() * nucleos);
    relojes[p]! += servicio;
  }
  return (peticiones / Math.max(...relojes)) * CICLOS_POR_US;
}
