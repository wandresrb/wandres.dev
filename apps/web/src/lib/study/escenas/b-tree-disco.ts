import { azar } from "./sondeo-medidas";

export type NombreMedio = "memoria" | "ssd" | "disco";

export interface Medio {
  rotulo: string;
  lectura: number;
}

export const MEDIOS: Record<NombreMedio, Medio> = {
  memoria: { rotulo: "memoria", lectura: 100 },
  ssd: { rotulo: "SSD", lectura: 100_000 },
  disco: { rotulo: "disco mecánico", lectura: 10_000_000 },
};

export const COMPARAR_NS = 100;

export const KB = 1024;

export function duracion(ns: number) {
  const f = (v: number, u: string) =>
    `${v.toLocaleString("es", { maximumFractionDigits: v < 10 ? 1 : 0 })} ${u}`;
  if (ns < 1_000) return f(ns, "ns");
  if (ns < 1_000_000) return f(ns / 1_000, "µs");
  if (ns < 1_000_000_000) return f(ns / 1_000_000, "ms");
  return f(ns / 1_000_000_000, "s");
}

export const parejas = (pagina: number, clave: number, enlace: number) =>
  Math.floor(pagina / (clave + enlace));

export function niveles(hijos: number, n: number) {
  let h = 1;
  let alcance = hijos;
  while (alcance - 1 < n) {
    alcance *= hijos;
    h++;
  }
  return h;
}

export const nivelesBinario = (n: number) => niveles(2, n);

export function alcances(hijos: number, n: number) {
  const out: number[] = [];
  let alcance = hijos;
  for (;;) {
    out.push(alcance - 1);
    if (alcance - 1 >= n) return out;
    alcance *= hijos;
  }
}

export function caminoBinario(n: number, x: number, bloques: number) {
  const r = azar(x);
  const saltos: { posicion: number; bloque: number }[] = [];
  let a = 0;
  let b = n;
  while (a < b) {
    const m = Math.floor((a + b) / 2);
    saltos.push({ posicion: m, bloque: Math.floor(r() * bloques) });
    if (m === x) break;
    if (m < x) a = m + 1;
    else b = m;
  }
  return saltos;
}

export function compararEnPagina(claves: number, x: number) {
  const pasos: { a: number; b: number; m: number }[] = [];
  let a = 0;
  let b = claves;
  while (a < b) {
    const m = (a + b) >>> 1;
    pasos.push({ a, b, m });
    if (m === x) break;
    if (m < x) a = m + 1;
    else b = m;
  }
  return pasos;
}

export type Patron = "dispersas" | "seguidas";

export interface CostoDisco {
  rotulo: string;
  salto: number;
  pagina: number;
}

export const ESCRITURA: Record<"ssd" | "disco", CostoDisco> = {
  disco: { rotulo: "disco mecánico", salto: 10_000_000, pagina: 100_000 },
  ssd: { rotulo: "SSD", salto: 90_000, pagina: 10_000 },
};

export interface Recorrido {
  posiciones: number[];
  saltos: number;
  ns: number;
}

export function escribirPaginas(
  costo: CostoDisco,
  paginas: number,
  patron: Patron,
  zona: number,
): Recorrido {
  const r = azar(11);
  const inicio = Math.floor(zona / 3);
  const posiciones = Array.from({ length: paginas }, (_, i) =>
    patron === "seguidas" ? (inicio + i) % zona : Math.floor(r() * zona),
  );
  let ns = 0;
  let saltos = 0;
  let cabezal = -2;
  for (const p of posiciones) {
    if (p !== cabezal + 1) {
      ns += costo.salto;
      saltos++;
    }
    ns += costo.pagina;
    cabezal = p;
  }
  return { posiciones, saltos, ns };
}
