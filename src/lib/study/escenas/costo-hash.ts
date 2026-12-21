import { TablaHash, indice, type Clave, type Opciones } from "./tabla-hash";

export type Escenario = "duplicar" | "sumar" | "fija" | "colisiones";

export const TOTAL_CLAVES = 100;
const CUBETAS_INICIALES = 8;

const MULTIPLO_COMUN = 4096;

interface Receta {
  opciones: Partial<Opciones>;
  clave: (i: number) => Clave;
}

function repartida(i: number) {
  const a = Math.imul(i ^ (i >>> 16), 0x85ebca6b);
  const b = Math.imul(a ^ (a >>> 13), 0xc2b2ae35);
  return (b ^ (b >>> 16)) >>> 0;
}

const RECETAS: Record<Escenario, Receta> = {
  duplicar: { opciones: {}, clave: repartida },
  sumar: { opciones: { crece: (m) => m + 8 }, clave: repartida },
  fija: { opciones: { umbral: Infinity }, clave: repartida },
  colisiones: { opciones: {}, clave: (i) => i * MULTIPLO_COMUN },
};

export interface Muestra {
  n: number;
  m: number;
  costo: number;
  recolocadas: number;
  promedio: number;
  buscar: number;
  cubetas: number[][];
}

export function reparto(n: number, m: number) {
  const largos = Array.from({ length: m }, () => 0);
  const cubeta = Array.from({ length: n }, (_, i) =>
    indice(repartida(i + 1), m),
  );
  const posicion = cubeta.map((b) => largos[b]!++);
  return { cubeta, posicion, mayor: Math.max(0, ...largos) };
}

const mediaAlBuscar = (cadenas: number[][], n: number) =>
  cadenas.reduce((suma, c) => suma + (c.length * (c.length + 1)) / 2, 0) / n;

export function medir(escenario: Escenario, total = TOTAL_CLAVES): Muestra[] {
  const { opciones, clave } = RECETAS[escenario];
  const tabla = new TablaHash({
    m: CUBETAS_INICIALES,
    umbral: 0.75,
    ...opciones,
  });
  const llegada = new Map<Clave, number>();
  let acumulado = 0;
  return Array.from({ length: total }, (_, i) => {
    const k = clave(i + 1);
    llegada.set(k, i);
    const pasos = tabla.ejecutar({ op: "poner", clave: k });
    const contar = (fase: string) =>
      pasos.filter((p) => p.fase === fase).length;
    const recolocadas = contar("recoloca");
    const costo = contar("compara") + recolocadas + contar("coloca");
    acumulado += costo;
    const n = i + 1;
    const cubetas = tabla
      .foto()
      .cubetas.map((c) => c.map((e) => llegada.get(e.clave)!));
    return {
      n,
      m: tabla.m,
      costo,
      recolocadas,
      promedio: acumulado / n,
      buscar: mediaAlBuscar(cubetas, n),
      cubetas,
    };
  });
}
