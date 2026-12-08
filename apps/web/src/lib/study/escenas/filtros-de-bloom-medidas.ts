import {
  FiltroBloom,
  bitsPorClave,
  kOptimo,
  tasaFormula,
} from "./filtros-de-bloom";
import { azar } from "./sondeo-medidas";

const LETRAS = 26;

export function palabrasAzar(n: number, semilla: number, largo = 8) {
  const r = azar(semilla);
  const hechas = new Set<string>();
  while (hechas.size < n) {
    let p = "";
    for (let i = 0; i < largo; i++)
      p += String.fromCharCode(97 + Math.floor(r() * LETRAS));
    hechas.add(p);
  }
  return [...hechas];
}

export function ausentes(
  n: number,
  dentro: ReadonlySet<string>,
  semilla: number,
) {
  return palabrasAzar(n + 64, semilla)
    .filter((p) => !dentro.has(p))
    .slice(0, n);
}

export function tasaMedida(f: FiltroBloom, fuera: readonly string[]) {
  let quiza = 0;
  for (const p of fuera) if (f.consultar(p).quiza) quiza++;
  return quiza / fuera.length;
}

export const muestraDe = (f: FiltroBloom, largo = 300) =>
  Array.from(f.bits.subarray(0, largo), (b) => (b ? 1 : 0));

export interface PuntoTasa {
  n: number;
  unos: number;
  medida: number;
  formula: number;
  muestra: readonly number[];
}

const PREGUNTAS = 4000;
let tasa: PuntoTasa[] | undefined;

export function medirTasa(m = 10_000, k = 7): PuntoTasa[] {
  if (tasa) return tasa;
  const palabras = palabrasAzar(5000, 21);
  const fuera = ausentes(PREGUNTAS, new Set(palabras), 22);
  const f = new FiltroBloom({ m, k });
  const puntos: PuntoTasa[] = [];
  palabras.forEach((p, i) => {
    f.anadir(p);
    const n = i + 1;
    if (n % 250 === 0)
      puntos.push({
        n,
        unos: f.unos() / m,
        medida: tasaMedida(f, fuera),
        formula: tasaFormula(m, n, k),
        muestra: muestraDe(f),
      });
  });
  tasa = puntos;
  return puntos;
}

export interface PuntoK {
  k: number;
  medida: number;
  formula: number;
  unos: number;
  muestra: readonly number[];
}

let curvaK: PuntoK[] | undefined;

export function medirK(n = 1000, tope = 20): PuntoK[] {
  if (curvaK) return curvaK;
  const m = n * 10;
  const palabras = palabrasAzar(n, 31);
  const fuera = ausentes(8000, new Set(palabras), 32);
  curvaK = Array.from({ length: tope }, (_, i) => {
    const k = i + 1;
    const f = new FiltroBloom({ m, k });
    for (const p of palabras) f.anadir(p);
    return {
      k,
      medida: tasaMedida(f, fuera),
      formula: tasaFormula(m, n, k),
      unos: f.unos() / m,
      muestra: muestraDe(f),
    };
  });
  return curvaK;
}

export interface FilaPresupuesto {
  tasa: number;
  bits: number;
  k: number;
  medida: number;
}

export function medirPresupuesto(
  tasas: readonly number[] = [0.1, 0.01, 0.001],
  n = 2000,
): FilaPresupuesto[] {
  const palabras = palabrasAzar(n, 41);
  const fuera = ausentes(40_000, new Set(palabras), 42);
  return tasas.map((t) => {
    const bits = bitsPorClave(t);
    const m = Math.ceil(bits * n);
    const k = kOptimo(m, n);
    const f = new FiltroBloom({ m, k });
    for (const p of palabras) f.anadir(p);
    return { tasa: t, bits, k, medida: tasaMedida(f, fuera) };
  });
}

export function medirDoble(n = 1000) {
  const m = n * 10;
  const palabras = palabrasAzar(n, 51);
  const fuera = ausentes(20_000, new Set(palabras), 52);
  const medir = (doble: boolean) => {
    const f = new FiltroBloom({ m, k: 7, doble });
    for (const p of palabras) f.anadir(p);
    return tasaMedida(f, fuera);
  };
  return { separadas: medir(false), doble: medir(true) };
}

export function medirMemoria(n = 1000, largo = 32) {
  const palabras = palabrasAzar(n, 61, largo);
  const f = new FiltroBloom({ m: n * 10, k: 7 });
  for (const p of palabras) f.anadir(p);
  const bytesClaves = palabras.reduce((s, p) => s + p.length, 0);
  const dentro = new Set(palabras);
  const fuera = palabrasAzar(10_000, 62, largo).filter((p) => !dentro.has(p));
  return {
    bytesFiltro: Math.ceil(f.m / 8),
    bytesClaves,
    medida: tasaMedida(f, fuera),
  };
}

export function medirLados(n = 1000, m = 10_000, k = 7) {
  const palabras = palabrasAzar(n, 71);
  const fuera = ausentes(n * 10, new Set(palabras), 72);
  const f = new FiltroBloom({ m, k });
  for (const p of palabras) f.anadir(p);
  let negativos = 0;
  for (const p of palabras) if (!f.consultar(p).quiza) negativos++;
  let positivos = 0;
  for (const p of fuera) if (f.consultar(p).quiza) positivos++;
  return { negativos, positivos, preguntas: fuera.length, n };
}

export function medirMiradas(n = 1000, m = 10_000, k = 7) {
  const palabras = palabrasAzar(n, 81);
  const fuera = ausentes(n * 4, new Set(palabras), 82);
  const f = new FiltroBloom({ m, k });
  for (const p of palabras) f.anadir(p);
  const media = (lista: readonly string[]) =>
    lista.reduce((s, p) => s + f.consultar(p).miradas.length, 0) / lista.length;
  return { presentes: media(palabras), ausentes: media(fuera) };
}

export const ARCHIVOS = 20;
export const LECTURA_US = 100;
const POR_ARCHIVO = 500;

export interface Disco {
  claves: readonly (readonly string[])[];
  filtros: readonly FiltroBloom[];
}

let disco: Disco | undefined;

export function discoReal(): Disco {
  if (disco) return disco;
  const todas = palabrasAzar(ARCHIVOS * POR_ARCHIVO, 91);
  const claves = Array.from({ length: ARCHIVOS }, (_, a) =>
    todas.slice(a * POR_ARCHIVO, (a + 1) * POR_ARCHIVO),
  );
  const filtros = claves.map((c) => {
    const f = new FiltroBloom({ m: POR_ARCHIVO * 10, k: 7 });
    for (const p of c) f.anadir(p);
    return f;
  });
  disco = { claves, filtros };
  return disco;
}

export function medirAperturas(preguntas = 5000) {
  const { claves, filtros } = discoReal();
  const fuera = ausentes(preguntas, new Set(claves.flat()), 92);
  let abiertos = 0;
  for (const p of fuera)
    for (const f of filtros) if (f.consultar(p).quiza) abiertos++;
  return { media: abiertos / preguntas, preguntas };
}

export function ausenteCon(falsos: number) {
  const { claves, filtros } = discoReal();
  const fuera = ausentes(20_000, new Set(claves.flat()), 93);
  return fuera.find(
    (p) => filtros.filter((f) => f.consultar(p).quiza).length === falsos,
  )!;
}

export function medirRechazos(registrados = 10_000, nuevos = 10_000) {
  const dentro = palabrasAzar(registrados, 101);
  const fuera = ausentes(nuevos, new Set(dentro), 102);
  const f = new FiltroBloom({ m: registrados * 10, k: 7 });
  for (const p of dentro) f.anadir(p);
  return {
    nuevos,
    rechazados: fuera.filter((p) => f.consultar(p).quiza).length,
  };
}

export function medirSiExisten(existen: number, preguntas = 2000) {
  const { claves, filtros } = discoReal();
  const r = azar(111);
  const fuera = ausentes(preguntas, new Set(claves.flat()), 112);
  let aperturasSin = 0;
  let aperturasCon = 0;
  for (let i = 0; i < preguntas; i++) {
    const hay = r() < existen;
    const archivo = Math.floor(r() * ARCHIVOS);
    const clave = hay ? claves[archivo]![i % POR_ARCHIVO]! : fuera[i]!;
    const hasta = hay ? archivo + 1 : ARCHIVOS;
    aperturasSin += hasta;
    for (let a = 0; a < hasta; a++)
      if (filtros[a]!.consultar(clave).quiza) aperturasCon++;
  }
  return { sin: aperturasSin / preguntas, con: aperturasCon / preguntas };
}

export function medirAdversario(falsas = 60) {
  const dentro = palabrasAzar(1000, 121);
  const conocido = new FiltroBloom({ m: 10_000, k: 7 });
  const secreto = new FiltroBloom({ m: 10_000, k: 7, semilla: 918_273 });
  for (const p of dentro) {
    conocido.anadir(p);
    secreto.anadir(p);
  }
  const yaDentro = new Set(dentro);
  const forjadas: string[] = [];
  let intentos = 0;
  for (const p of palabrasAzar(12_000, 122)) {
    if (forjadas.length >= falsas) break;
    intentos++;
    if (!yaDentro.has(p) && conocido.consultar(p).quiza) forjadas.push(p);
  }
  return {
    intentos,
    forjadas: forjadas.length,
    pasanConocido: tasaMedida(conocido, forjadas),
    pasanSecreto: tasaMedida(secreto, forjadas),
  };
}
