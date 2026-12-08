import { CACHE_MEDIDA, Cache } from "./localidad";
import {
  CLAVES_SIMPLES,
  TablaSondeo,
  type Reglas,
  type Sondeo,
} from "./sondeo";
import { hashDe, indice, type Clave } from "./tabla-hash";

export function azar(semilla: number) {
  let s = semilla >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function clavesAlAzar(n: number, semilla: number) {
  const r = azar(semilla);
  const vistas = new Set<number>();
  while (vistas.size < n) vistas.add(Math.floor(r() * 2 ** 31));
  return [...vistas];
}

const llena = (
  m: number,
  claves: readonly number[],
  sondeo: Sondeo = "lineal",
  reglas: Reglas<Clave> = CLAVES_SIMPLES,
) => {
  const tabla = new TablaSondeo<Clave>({
    m,
    reglas,
    sondeo,
    umbral: 1,
    grabar: false,
  });
  for (const k of claves) tabla.ejecutar("poner", k);
  return tabla;
};

export const formulaConExito = (a: number) => 0.5 * (1 + 1 / (1 - a));
export const formulaSinExito = (a: number) => 0.5 * (1 + 1 / (1 - a) ** 2);

export interface PuntoCarga {
  alfa: number;
  conExito: number;
  sinExito: number;
}

const M_CARGA = 5003;
const TANDAS = 4;

export function medirCarga(alfas: readonly number[]): PuntoCarga[] {
  return alfas.map((alfa) => {
    let conExito = 0;
    let sinExito = 0;
    const n = Math.round(alfa * M_CARGA);
    for (let t = 0; t < TANDAS; t++) {
      const tabla = llena(M_CARGA, clavesAlAzar(n, 100 + t));
      conExito += tabla.sumaSondeosConExito() / n;
      sinExito += tabla.sumaSondeosSinExito() / M_CARGA;
    }
    return { alfa, conExito: conExito / TANDAS, sinExito: sinExito / TANDAS };
  });
}

const BYTES_CELDA = 16;
const LINEA = 64;

export interface PuntoSecuencia {
  sondeo: Sondeo;
  sondeos: number;
  lineas: number;
}

export function medirSecuencias(): PuntoSecuencia[] {
  const m = 2003;
  const n = Math.round(0.7 * m);
  const ausentes = clavesAlAzar(4000, 7).filter((_, i) => i % 2 === 0);
  return (["lineal", "cuadratico", "doble"] as const).map((sondeo) => {
    const tabla = llena(m, clavesAlAzar(n, 21), sondeo);
    let total = 0;
    let lineas = 0;
    for (const k of ausentes) {
      tabla.ejecutar("buscar", k);
      total += tabla.ultimos;
      const vistas = new Set<number>();
      for (let i = 0; i < tabla.ultimos; i++)
        vistas.add(Math.floor((tabla.posicion(k, i) * BYTES_CELDA) / LINEA));
      lineas += vistas.size;
    }
    return {
      sondeo,
      sondeos: total / ausentes.length,
      lineas: lineas / ausentes.length,
    };
  });
}

export interface PuntoComparar {
  alfa: number;
  sondeosAbierta: number;
  sondeosCadena: number;
  fallosAbierta: number;
  fallosCadena: number;
  bytesAbierta: number;
  bytesCadena: number;
}

const BYTES_CABEZA = 8;
const BYTES_NODO = 32;

export function medirComparar(alfas: readonly number[]): PuntoComparar[] {
  const m = 4001;
  return alfas.map((alfa) => {
    const n = Math.round(alfa * m);
    const claves = clavesAlAzar(n, 31);
    const r = azar(32);

    const cadenas: { clave: number; direccion: number }[][] = Array.from(
      { length: m },
      () => [],
    );
    const huecos = claves.map((_, i) => i);
    for (let i = huecos.length - 1; i > 0; i--) {
      const j = Math.floor(r() * (i + 1));
      [huecos[i], huecos[j]] = [huecos[j]!, huecos[i]!];
    }
    const base = 1 << 24;
    claves.forEach((k, i) =>
      cadenas[indice(k, m)]!.push({
        clave: k,
        direccion: base + huecos[i]! * BYTES_NODO,
      }),
    );

    const abierta = llena(m, claves);
    const cacheAbierta = new Cache(CACHE_MEDIDA);
    const cacheCadena = new Cache(CACHE_MEDIDA);
    let sondeosCadena = 0;
    let sondeosAbierta = 0;
    const paso = Math.max(1, Math.floor(n / 1500));
    const muestra = claves.filter((_, i) => i % paso === 0);
    for (const k of muestra) {
      const c = indice(k, m);
      cacheCadena.leer(c * BYTES_CABEZA);
      for (const nodo of cadenas[c]!) {
        sondeosCadena++;
        cacheCadena.leer(nodo.direccion);
        if (nodo.clave === k) break;
      }
      abierta.ejecutar("buscar", k);
      sondeosAbierta += abierta.ultimos;
      for (let i = 0; i < abierta.ultimos; i++)
        cacheAbierta.leer(abierta.posicion(k, i) * BYTES_CELDA);
    }
    return {
      alfa,
      sondeosAbierta: sondeosAbierta / muestra.length,
      sondeosCadena: sondeosCadena / muestra.length,
      fallosAbierta: cacheAbierta.fallos / muestra.length,
      fallosCadena: cacheCadena.fallos / muestra.length,
      bytesAbierta: (m * BYTES_CELDA) / n,
      bytesCadena: (m * BYTES_CABEZA) / n + BYTES_NODO,
    };
  });
}

export function mezcla(hash: number, semilla: number) {
  let x = ((hash % 2 ** 32) ^ semilla) >>> 0;
  x ^= x >>> 16;
  x = Math.imul(x, 0x85ebca6b);
  x ^= x >>> 13;
  x = Math.imul(x, 0xc2b2ae35);
  x ^= x >>> 16;
  return x >>> 0;
}

export const conSemilla = (semilla: number): Reglas<Clave> => ({
  ...CLAVES_SIMPLES,
  hash: (clave) => mezcla(hashDe(clave).hash, semilla),
});

export function fabricarClaves(m: number, n: number, objetivo: number) {
  const out: string[] = [];
  const letras = "abcdefghijklmnopqrstuvwxyz";
  for (let largo = 1; out.length < n; largo++) {
    const indices = Array.from({ length: largo }, () => 0);
    for (;;) {
      const palabra = indices.map((i) => letras[i]).join("");
      if (indice(hashDe(palabra).hash, m) === objetivo) out.push(palabra);
      if (out.length === n) return out;
      let p = largo - 1;
      while (p >= 0 && indices[p] === 25) indices[p--] = 0;
      if (p < 0) break;
      indices[p]!++;
    }
  }
  return out;
}

export interface PuntoChoque {
  n: number;
  reparto: number;
  choque: number;
  semilla: number;
  arbol: number;
}

const insercion = (tabla: TablaSondeo<Clave>, claves: readonly number[]) => {
  for (const k of claves) tabla.ejecutar("poner", k);
  return tabla.total;
};

function comparacionesDeArbol(n: number) {
  let total = 0;
  for (let i = 1; i <= n; i++) total += Math.ceil(Math.log2(i + 1));
  return total;
}

export function medirChoque(
  ns: readonly number[],
  semilla = 0x5eed,
): PuntoChoque[] {
  const m = 2053;
  const nueva = (reglas: Reglas<Clave>) =>
    new TablaSondeo<Clave>({ m, reglas, umbral: 1, grabar: false });
  return ns.map((n) => {
    const ataque = Array.from({ length: n }, (_, i) => (i + 1) * m);
    return {
      n,
      reparto: insercion(nueva(CLAVES_SIMPLES), clavesAlAzar(n, 41)),
      choque: insercion(nueva(CLAVES_SIMPLES), ataque),
      semilla: insercion(nueva(conSemilla(semilla)), ataque),
      arbol: comparacionesDeArbol(n),
    };
  });
}

export const comparacionesDeChoque = (n: number) => (n * (n + 1)) / 2;

export const COMPARACIONES_POR_SEGUNDO = 1e9;
export const segundosDeAtaque = (n: number) =>
  comparacionesDeChoque(n) / COMPARACIONES_POR_SEGUNDO;

export function costoReal(tabla: TablaSondeo<Clave>, clave: string) {
  tabla.ejecutar("buscar", clave);
  return {
    largo: clave.length,
    letrasHash: clave.length,
    sondeos: tabla.ultimos,
    letrasConfirmar: tabla.localizar(clave) >= 0 ? clave.length : 0,
  };
}

export interface GrupoSwiss {
  claves: readonly (number | null)[];
  control: readonly (number | null)[];
}

export const huella = (clave: number) => mezcla(clave, 0x9e3779b9) % 128;

export function grupoSwiss(
  claves: readonly number[],
  tamano: number,
): GrupoSwiss {
  const celdas = Array.from({ length: tamano }, (_, i) => claves[i] ?? null);
  return {
    claves: celdas,
    control: celdas.map((c) => (c === null ? null : huella(c))),
  };
}

export const candidatas = (grupo: GrupoSwiss, clave: number) =>
  grupo.control.flatMap((c, i) => (c === huella(clave) ? [i] : []));
