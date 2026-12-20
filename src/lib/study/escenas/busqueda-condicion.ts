import {
  casillasDe,
  minimoQueCumple,
  type LineaCodigo,
  type PasoCinta,
} from "./busqueda-en-orden";
import type { PasoBase } from "./busqueda-tipos";

export function viajes(pesos: readonly number[], capacidad: number) {
  const salidas: number[][] = [[]];
  let carga = 0;
  for (const p of pesos) {
    if (carga + p > capacidad) {
      salidas.push([]);
      carga = 0;
    }
    salidas.at(-1)!.push(p);
    carga += p;
  }
  return salidas;
}

export const PAQUETES = [2, 3, 1, 4, 2];
const VIAJES = 2;

const desdeCapacidad = (pesos: readonly number[]) => Math.max(...pesos);
const hastaCapacidad = (pesos: readonly number[]) =>
  pesos.reduce((s, p) => s + p, 0);

export function capacidadMinima(pesos: readonly number[], maximo: number) {
  const desde = desdeCapacidad(pesos);
  const t = minimoQueCumple(
    desde,
    hastaCapacidad(pesos) + 1,
    (c) => viajes(pesos, c).length <= maximo,
  );
  return desde + t.indice!;
}

export interface PasoCondicion extends PasoCinta {
  reparto?: { capacidad: number; salidas: readonly (readonly number[])[] };
}

const CODIGO: readonly LineaCodigo[] = [
  { texto: "función mínima(desde, hasta):" },
  { texto: "    lo ← desde", fases: ["inicio"] },
  { texto: "    hi ← hasta", fases: ["inicio"] },
  { texto: "    mientras lo < hi:" },
  { texto: "        mid ← lo + (hi − lo) / 2", fases: ["mid"] },
  { texto: "        si no alcanza(mid): lo ← mid + 1", fases: ["sube"] },
  { texto: "        si no:              hi ← mid", fases: ["baja"] },
  { texto: "    devolver lo", fases: ["fin"] },
];

export function guionCondicion(): PasoCondicion[] {
  const desde = desdeCapacidad(PAQUETES);
  const hasta = hastaCapacidad(PAQUETES);
  const cuantas = hasta - desde + 1;
  const capacidades = Array.from({ length: cuantas }, (_, i) => desde + i);
  const alcanza = (c: number) => viajes(PAQUETES, c).length <= VIAJES;
  const t = minimoQueCumple(desde, hasta + 1, alcanza);
  const base = { casillas: casillasDe(capacidades), codigo: CODIGO };
  const preguntadas: Record<number, string> = {};
  const pasos: PasoCondicion[] = [
    {
      ...base,
      fase: "inicio",
      lo: 0,
      hi: cuantas,
      vueltas: 0,
      texto: `Paquetes de ${PAQUETES.join(", ")} kilos, a enviar en ese orden en ${VIAJES} viajes. ¿Qué capacidad mínima debe tener el camión? Las casillas son las capacidades posibles, de ${desde} a ${hasta}. Ninguna guarda un dato: la respuesta se calcula al preguntar.`,
    },
  ];
  t.vueltas.forEach((v, k) => {
    const capacidad = capacidades[v.mid]!;
    const salidas = viajes(PAQUETES, capacidad);
    const si = alcanza(capacidad);
    const comun = {
      ...base,
      vueltas: k + 1,
      reparto: { capacidad, salidas },
    };
    pasos.push({
      ...comun,
      fase: "mid",
      lo: v.lo,
      hi: v.hi,
      mid: v.mid,
      rotulos: { ...preguntadas },
      texto: `¿Alcanza con ${capacidad} kilos? Se prueba cargando de verdad: salen ${salidas.length} viajes.`,
    });
    preguntadas[v.mid] = si ? "sí" : "no";
    pasos.push({
      ...comun,
      fase: si ? "baja" : "sube",
      lo: v.nuevoLo,
      hi: v.nuevoHi,
      mid: v.mid,
      rotulos: { ...preguntadas },
      ...(k === 1
        ? {
            predice: {
              enunciado: `Con ${capacidad} kilos, ¿alcanzan ${VIAJES} viajes?`,
              respuesta: si ? "si" : "no",
              opciones: [
                { valor: "si", etiqueta: "Sí" },
                { valor: "no", etiqueta: "No" },
              ],
              pista: `Carga en orden: ${PAQUETES.join(", ")}, y empieza otro viaje cuando se pase de ${capacidad}.`,
            },
          }
        : {}),
      texto: si
        ? `Sí alcanza, y entonces toda capacidad mayor también. Se apaga la derecha: la respuesta es ${capacidad} o menos.`
        : `No alcanza, y entonces ninguna menor alcanza. Se apaga la izquierda.`,
    });
  });
  const lo = t.indice!;
  const respuesta = capacidades[lo]!;
  const todas: Record<number, string> = {};
  capacidades.forEach((c, i) => (todas[i] = alcanza(c) ? "sí" : "no"));
  pasos.push({
    ...base,
    fase: "fin",
    lo,
    hi: lo,
    vueltas: t.vueltas.length,
    rotulos: todas,
    tonos: { [lo]: "hallado" },
    reparto: { capacidad: respuesta, salidas: viajes(PAQUETES, respuesta) },
    texto: `Respuesta: ${respuesta} kilos, tras ${t.vueltas.length} pruebas de ${cuantas}. Mira las respuestas completas: no, no, sí, sí… cambian una sola vez. Eso es todo lo que la búsqueda binaria necesita: una pregunta de sí o no que, en orden, cambia una vez.`,
  });
  return pasos;
}

export interface PasoBisect extends PasoBase {
  lo: number;
  hi: number;
  mid?: number;
  preguntas: number;
  activa: number;
}

export const COMMITS = 1000;

const CODIGO_BISECT: readonly string[] = [
  "función culpable(commits):",
  "    lo ← 0",
  "    hi ← longitud(commits)",
  "    mientras lo < hi:",
  "        mid ← lo + (hi − lo) / 2",
  "        si commits[mid] falla: hi ← mid",
  "        si no:                lo ← mid + 1",
  "    devolver lo",
];
export { CODIGO_BISECT };

export function guionBisect(culpable: number): PasoBisect[] {
  const t = minimoQueCumple(0, COMMITS, (c) => c >= culpable);
  const pasos: PasoBisect[] = [
    {
      lo: 0,
      hi: COMMITS,
      preguntas: 0,
      activa: 2,
      texto:
        "Un commit es una versión guardada del código. Hay 1000 en fila: el primero funcionaba y el último tiene un fallo. La pregunta «¿este commit ya falla?» da no, no, no… y luego sí, sí, sí. Otra vez cambia una sola vez.",
      predice: {
        enunciado: "¿cuántos commits debes probar como mucho?",
        respuesta: 10,
        opciones: [
          { valor: 10, etiqueta: "Unos 10" },
          { valor: 100, etiqueta: "Unos 100" },
          { valor: 500, etiqueta: "Unos 500" },
        ],
        pista: "Cada prueba apaga la mitad: 1000, 500, 250…",
      },
    },
  ];
  t.vueltas.forEach((v, k) => {
    const falla = v.desenlace === "baja";
    pasos.push({
      lo: v.nuevoLo,
      hi: v.nuevoHi,
      mid: v.mid,
      preguntas: k + 1,
      activa: falla ? 5 : 6,
      texto: `Prueba el commit ${v.mid}: ${falla ? "ya falla, así que el culpable es este o uno anterior" : "todavía funciona, así que el culpable es posterior"}. Quedan ${v.nuevoHi - v.nuevoLo}.`,
    });
  });
  pasos.push({
    lo: t.indice!,
    hi: t.indice!,
    preguntas: t.vueltas.length,
    activa: 7,
    texto: `El commit ${t.indice} introdujo el fallo: ${t.vueltas.length} pruebas de 1000. Esto hace la orden git bisect. La ruta de Algoritmos desarrolla la idea.`,
  });
  return pasos;
}
