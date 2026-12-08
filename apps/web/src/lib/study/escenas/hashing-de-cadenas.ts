import { esMinuscula } from "@lib/caracteres";
export function valor(letra: string) {
  const c = letra.charCodeAt(0);
  return c >= 48 && c <= 57 ? c - 48 : c - 96;
}

export function leerTexto(texto: string, maximo: number): string | undefined {
  const t = texto.normalize("NFD").replace(/[̀-ͯ\s]/g, "").toLowerCase();
  return t !== "" && [...t].every(esMinuscula) && t.length <= maximo
    ? t
    : undefined;
}

const resto = (x: number, m: number) => ((x % m) + m) % m;

export function hashDe(texto: string, b: number, m?: number) {
  let h = 0;
  for (const letra of texto) {
    h = h * b + valor(letra);
    if (m) h %= m;
  }
  return h;
}

export function pesoDe(b: number, largo: number, m?: number) {
  let peso = 1;
  for (let k = 1; k < largo; k++) {
    peso *= b;
    if (m) peso %= m;
  }
  return peso;
}

export interface Movida {
  antes: number;
  sale: number;
  entra: number;
  peso: number;
  quita: number;
  resta: number;
  ajuste: number;
  limpio: number;
  desplazado: number;
  sumado: number;
  despues: number;
}

export function mover(
  antes: number,
  sale: number,
  entra: number,
  b: number,
  peso: number,
  m?: number,
): Movida {
  const quita = sale * peso;
  const resta = antes - quita;
  const ajuste = m && resta < 0 ? Math.ceil(-resta / m) * m : 0;
  const limpio = resta + ajuste;
  const desplazado = limpio * b;
  const sumado = desplazado + entra;
  return {
    antes,
    sale,
    entra,
    peso,
    quita,
    resta,
    ajuste,
    limpio,
    desplazado,
    sumado,
    despues: m ? resto(sumado, m) : sumado,
  };
}

export function ventanas(texto: string, largo: number, b: number, m?: number) {
  if (largo > texto.length) return [];
  const peso = pesoDe(b, largo, m);
  const hashes = [hashDe(texto.slice(0, largo), b, m)];
  for (let i = 0; i + largo < texto.length; i++)
    hashes.push(
      mover(hashes[i]!, valor(texto[i]!), valor(texto[i + largo]!), b, peso, m)
        .despues,
    );
  return hashes;
}

export interface Intento {
  i: number;
  comparaciones: number;
  coincide: boolean;
}

export function ingenua(texto: string, patron: string) {
  const intentos: Intento[] = [];
  for (let i = 0; i + patron.length <= texto.length; i++) {
    let comparaciones = 0;
    let coincide = true;
    for (let j = 0; j < patron.length; j++) {
      comparaciones++;
      if (texto[i + j] !== patron[j]) {
        coincide = false;
        break;
      }
    }
    intentos.push({ i, comparaciones, coincide });
  }
  return {
    intentos,
    comparaciones: intentos.reduce((s, x) => s + x.comparaciones, 0),
    encontrados: intentos.filter((x) => x.coincide).map((x) => x.i),
  };
}

export interface Parada {
  i: number;
  h: number;
  empata: boolean;
  letras: number;
  real: boolean;
}

export function rabinKarp(
  texto: string,
  patron: string,
  b: number,
  m: number,
  opciones: { confiar?: boolean } = {},
) {
  const hp = hashDe(patron, b, m);
  const L = patron.length;
  const paradas: Parada[] = ventanas(texto, L, b, m).map((h, i) => {
    const empata = h === hp;
    const real = texto.slice(i, i + L) === patron;
    let letras = 0;
    if (empata && !opciones.confiar)
      for (let j = 0; j < L; j++) {
        letras++;
        if (texto[i + j] !== patron[j]) break;
      }
    return { i, h, empata, letras, real };
  });
  return {
    hp,
    paradas,
    letras: paradas.reduce((s, p) => s + p.letras, 0),
    falsas: paradas.filter((p) => p.empata && !p.real).length,
    encontrados: paradas
      .filter((p) => p.empata && (opciones.confiar || p.real))
      .map((p) => p.i),
  };
}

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

export function textoAzar(n: number, semilla: number) {
  const r = azar(semilla);
  return Array.from({ length: n }, () =>
    String.fromCharCode(97 + Math.floor(r() * 26)),
  ).join("");
}

export function paresQueChocan(
  texto: string,
  largo: number,
  b: number,
  m: number,
  cuantas: number,
) {
  const hashes = ventanas(texto, largo, b, m).slice(0, cuantas);
  const grupos = new Map<number, Map<string, number>>();
  hashes.forEach((h, i) => {
    const grupo = grupos.get(h) ?? new Map<string, number>();
    const t = texto.slice(i, i + largo);
    grupo.set(t, (grupo.get(t) ?? 0) + 1);
    grupos.set(h, grupo);
  });
  let pares = 0;
  for (const grupo of grupos.values()) {
    const total = [...grupo.values()].reduce((s, c) => s + c, 0);
    const iguales = [...grupo.values()].reduce(
      (s, c) => s + (c * (c - 1)) / 2,
      0,
    );
    pares += (total * (total - 1)) / 2 - iguales;
  }
  return pares;
}

export function parQueChoca(b: number, m: number, largo: number, semilla = 1) {
  const r = azar(semilla);
  const vistos = new Map<number, string>();
  for (let intentos = 1; ; intentos++) {
    const t = Array.from({ length: largo }, () =>
      String.fromCharCode(97 + Math.floor(r() * 26)),
    ).join("");
    const h = hashDe(t, b, m);
    const otro = vistos.get(h);
    if (otro !== undefined && otro !== t)
      return { x: otro, y: t, intentos, hash: h };
    vistos.set(h, t);
  }
}

export function familia(x: string, y: string, bloques: number) {
  return Array.from({ length: 2 ** bloques }, (_, n) =>
    Array.from({ length: bloques }, (_, k) =>
      (n >> (bloques - 1 - k)) & 1 ? y : x,
    ).join(""),
  );
}

export function prefijos(texto: string, b: number, m?: number) {
  const p = [0];
  const pot = [1];
  for (let i = 0; i < texto.length; i++) {
    const siguiente = p[i]! * b + valor(texto[i]!);
    const potencia = pot[i]! * b;
    p.push(m ? siguiente % m : siguiente);
    pot.push(m ? potencia % m : potencia);
  }
  return { p, pot };
}

export function hashRango(
  tablas: { p: readonly number[]; pot: readonly number[] },
  a: number,
  c: number,
  m?: number,
) {
  const x = tablas.p[c]! - tablas.p[a]! * tablas.pot[c - a]!;
  return m ? resto(x, m) : x;
}

export interface PruebaLargo {
  largo: number;
  hallada?: string | undefined;
}

export function repetidaMasLarga(texto: string, b: number, m: number) {
  const tablas = prefijos(texto, b, m);
  const buscarDe = (largo: number) => {
    const vistos = new Map<number, number>();
    for (let a = 0; a + largo <= texto.length; a++) {
      const h = hashRango(tablas, a, a + largo, m);
      const otro = vistos.get(h);
      const t = texto.slice(a, a + largo);
      if (otro !== undefined && texto.slice(otro, otro + largo) === t) return t;
      if (otro === undefined) vistos.set(h, a);
    }
    return undefined;
  };
  const pruebas: PruebaLargo[] = [];
  let lo = 0;
  let hi = texto.length;
  let mejor = "";
  while (lo + 1 < hi) {
    const largo = lo + Math.floor((hi - lo) / 2);
    const hallada = buscarDe(largo);
    pruebas.push({ largo, hallada });
    if (hallada) {
      mejor = hallada;
      lo = largo;
    } else hi = largo;
  }
  return { mejor, pruebas };
}

export function mismoAlReves(texto: string, b: number, m: number) {
  const reves = [...texto].reverse().join("");
  return {
    ida: hashDe(texto, b, m),
    vuelta: hashDe(reves, b, m),
  };
}

export function trozosFijos(texto: string, tamano: number) {
  const trozos: string[] = [];
  for (let i = 0; i < texto.length; i += tamano)
    trozos.push(texto.slice(i, i + tamano));
  return trozos;
}

export function trozosPorContenido(
  texto: string,
  largo: number,
  b: number,
  m: number,
  divisor: number,
) {
  const hashes = ventanas(texto, largo, b, m);
  const trozos: string[] = [];
  let desde = 0;
  hashes.forEach((h, i) => {
    const fin = i + largo;
    if (h % divisor === 0 && fin - desde >= 1 && fin < texto.length) {
      trozos.push(texto.slice(desde, fin));
      desde = fin;
    }
  });
  trozos.push(texto.slice(desde));
  return trozos;
}

export function trozosNuevos(
  viejos: readonly string[],
  nuevos: readonly string[],
) {
  const ya = new Set(viejos);
  return nuevos.filter((t) => !ya.has(t));
}

export function grupos(palabras: readonly string[], b: number, m?: number) {
  const mapa = new Map<number, string[]>();
  for (const p of palabras) {
    const h = hashDe(p, b, m);
    mapa.set(h, [...(mapa.get(h) ?? []), p]);
  }
  return mapa;
}

export const bitsDe = (x: bigint) => x.toString(2).length;

export function thueMorse(k: number) {
  let t = "a";
  let u = "b";
  for (let i = 0; i < k; i++) {
    const nuevoT = t + u;
    u = u + t;
    t = nuevoT;
  }
  return { t, u };
}

export function hash64(texto: string, b: number) {
  let h = 0n;
  const base = BigInt(b);
  for (const letra of texto)
    h = BigInt.asUintN(64, h * base + BigInt(valor(letra)));
  return h;
}

export function numeroEntero(texto: string, b: number) {
  let h = 0n;
  const base = BigInt(b);
  for (const letra of texto) h = h * base + BigInt(valor(letra));
  return h;
}
