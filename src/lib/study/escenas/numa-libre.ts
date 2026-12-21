import { fotoDe, lineaDe, type PasoN } from "./numa-foto";
import { dato, uno } from "./numa-guiones";
import {
  direccionDe,
  medirCarga,
  type Corrida,
  type Reparto,
} from "./numa-medidas";
import { lineas, num } from "./persistente-foto";

export interface Eleccion {
  nucleos: number;
  reparto: Reparto;
  lecturas: number;
  unHilo: boolean;
}

export const INICIO: Eleccion = {
  nucleos: 4,
  reparto: "compartido",
  lecturas: 0,
  unHilo: false,
};

const PENSAR_LIBRE = 100;

const CODIGO = [
  "para cada hilo:",
  "    repetir:",
  "        leer(mi_trozo[azar])",
  "        trabajar()",
  "        si toca leer: leer_total()",
  "        si no: sumar()",
];

const NOMBRE: Record<Reparto, string> = {
  compartido: "un contador compartido",
  falso: "contadores pegados en una línea",
  separado: "un contador por núcleo, cada uno en su línea",
};

export const CORTO: Record<Reparto, string> = {
  compartido: "compartido",
  falso: "pegados",
  separado: "por núcleo",
};

export function correrEleccion(e: Eleccion): Corrida {
  return medirCarga({
    nucleos: e.nucleos,
    reparto: e.reparto,
    lecturas: e.lecturas / 100,
    pensar: PENSAR_LIBRE,
    tabla: e.unHilo ? "uno" : "cada",
  });
}

export const remotos = (c: Corrida) => c.remotos / (c.remotos + c.locales || 1);

export function pasoDe(e: Eleccion, c = correrEleccion(e)): PasoN {
  const activos = Array.from({ length: e.nucleos }, (_, k) => k);
  const paginas = c.maquina
    .paginasColocadas()
    .map(([id]) => id)
    .filter((id) => id >= 1 << 12)
    .slice(0, e.nucleos);
  const rem = remotos(c);
  return {
    texto: `${e.nucleos === 1 ? "Un núcleo" : `${e.nucleos} núcleos`}, ${NOMBRE[e.reparto]}, ${e.lecturas} % de lecturas${e.unHilo ? ", y la tabla inicializada por un solo hilo" : ""}: ${uno(c.opsPorUs)} operaciones por µs.`,
    foto: fotoDe(c.maquina, {
      activos,
      linea: lineaDe(direccionDe(e.reparto, 0)),
      paginas,
      paginaFoco: e.unHilo ? paginas : undefined,
      uso: c.uso,
    }),
    datos: [
      dato("ops/µs", uno(c.opsPorUs), true),
      dato("rebotes", num(c.rebotes)),
      dato("cruces", num(c.cruces)),
      dato("remota", `${uno(rem * 100)} %`),
    ],
    codigo: lineas(CODIGO),
  };
}

export const RETOS = [
  {
    id: "caida",
    texto:
      "Haz que 8 núcleos rindan menos que 4, sin cambiar nada más que los núcleos.",
  },
  {
    id: "falso",
    texto: "Sin que dos hilos toquen el mismo dato, llega a 100 rebotes.",
  },
  {
    id: "cero",
    texto: "Con 8 núcleos, baja los rebotes a 0 sin dejar de escribir.",
  },
  {
    id: "remoto",
    texto:
      "Activa el error y haz que un 40 % de la memoria venga del otro zócalo.",
  },
  {
    id: "lectura",
    texto:
      "Con 8 núcleos, encuentra una mezcla en la que el contador compartido gane al de por núcleo.",
  },
] as const;

export type Reto = (typeof RETOS)[number]["id"];

export function logrosDe(e: Eleccion, c: Corrida): Reto[] {
  const logros: Reto[] = [];
  if (
    e.nucleos === 8 &&
    correrEleccion({ ...e, nucleos: 4 }).opsPorUs > c.opsPorUs
  )
    logros.push("caida");
  if (e.reparto === "falso" && c.rebotes >= 100) logros.push("falso");
  if (e.nucleos === 8 && e.lecturas < 100 && c.rebotes === 0)
    logros.push("cero");
  if (e.unHilo && remotos(c) >= 0.4) logros.push("remoto");
  if (
    e.nucleos === 8 &&
    e.reparto === "compartido" &&
    c.opsPorUs > correrEleccion({ ...e, reparto: "separado" }).opsPorUs
  )
    logros.push("lectura");
  return logros;
}
