import {
  CAPACIDAD,
  Carrito,
  comprobar,
  todoBien,
  type Fallos,
  type Foto,
  type Operacion,
  type Regla,
} from "./invariantes";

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

function generar(sorteo: () => number, c: Carrito): Operacion {
  const entero = (n: number) => Math.floor(sorteo() * n);
  const tira = sorteo();
  const n = c.items.length;
  if (n === 0 || (n < CAPACIDAD && tira < 0.55))
    return { op: "agregar", precio: 1 + entero(40) };
  if (tira < 0.85 || n === CAPACIDAD) return { op: "quitar", pos: entero(n) };
  const pos = entero(n);
  const precio = c.items[pos]!.precio;
  if (precio < 2) return { op: "quitar", pos };
  return { op: "rebajar", pos, cuanto: 1 + entero(precio - 1) };
}

export interface Corrida {
  secuencia: readonly Operacion[];
  falla: number | undefined;
  rotas: readonly Regla[];
  comprobaciones: number;
  miradas: number;
  final: Foto;
}

export const OPERACIONES = 10_000;

export function correr(
  semilla: number,
  fallos: Fallos,
  opciones: {
    tope?: number;
    cada?: number;
    debil?: boolean;
  } = {},
): Corrida {
  const { tope = OPERACIONES, cada = 1, debil = false } = opciones;
  const sorteo = azar(semilla);
  const c = new Carrito(fallos);
  const secuencia: Operacion[] = [];
  let comprobaciones = 0;
  let miradas = 0;
  for (let k = 0; k < tope; k++) {
    const o = generar(sorteo, c);
    secuencia.push(o);
    c.ejecutar(o);
    if ((k + 1) % cada !== 0 && k !== tope - 1) continue;
    comprobaciones++;
    miradas += c.items.length;
    if (debil) continue;
    const rotas = comprobar(c.foto()).filter((r) => !r.cumple);
    if (rotas.length)
      return {
        secuencia,
        falla: k,
        rotas,
        comprobaciones,
        miradas,
        final: c.foto(),
      };
  }
  return {
    secuencia,
    falla: undefined,
    rotas: [],
    comprobaciones,
    miradas,
    final: c.foto(),
  };
}

export function fallaEn(
  secuencia: readonly Operacion[],
  fallos: Fallos,
): number | undefined {
  const c = new Carrito(fallos);
  for (const [k, o] of secuencia.entries()) {
    c.ejecutar(o);
    if (!todoBien(c.foto())) return k;
  }
  return undefined;
}

export interface Intento {
  quitadas: readonly number[];
  antes: readonly Operacion[];
  sigue: boolean;
  queda: readonly Operacion[];
}

export function reducir(
  secuencia: readonly Operacion[],
  fallos: Fallos,
): { intentos: Intento[]; final: readonly Operacion[] } {
  const k = fallaEn(secuencia, fallos);
  if (k === undefined) return { intentos: [], final: secuencia };
  let actual = secuencia.slice(0, k + 1);
  const intentos: Intento[] = [];
  let bloque = Math.max(1, Math.floor(actual.length / 2));
  let corto = true;
  while (corto || bloque > 1) {
    corto = false;
    for (let desde = 0; desde + bloque <= actual.length;) {
      const quitadas = Array.from({ length: bloque }, (_, j) => desde + j);
      const sin = [...actual.slice(0, desde), ...actual.slice(desde + bloque)];
      const f = fallaEn(sin, fallos);
      const sigue = f !== undefined;
      const queda = sigue ? sin.slice(0, f + 1) : actual;
      intentos.push({ quitadas, antes: actual, sigue, queda });
      if (sigue) {
        actual = queda;
        corto = true;
      } else desde += bloque;
    }
    if (bloque > 1) {
      bloque = Math.floor(bloque / 2);
      corto = true;
    }
  }
  return { intentos, final: actual };
}

export class ModeloSimple {
  precios: number[] = [];
  agregar(p: number) {
    this.precios.push(p);
  }
  quitarValor(p: number) {
    const k = this.precios.indexOf(p);
    if (k >= 0) this.precios.splice(k, 1);
  }
  get total() {
    return this.precios.reduce((s, p) => s + p, 0);
  }
}

export interface PuntoGuardar {
  lecturas: number;
  guardando: number;
  sumando: number;
}

export function medirGuardar(n: number, lecturas: number): PuntoGuardar {
  const c = Carrito.desde(Array.from({ length: n }, (_, k) => 10 + k));
  const cambios = 100;
  const hechas = c.conteo.escriturasTotal;
  for (let k = 0; k < cambios / 2; k++) {
    c.quitar(0);
    c.agregar(5);
  }
  const escrituras = c.conteo.escriturasTotal - hechas;
  let guardando = escrituras;
  for (let k = 0; k < lecturas; k++)
    guardando += c.ejecutar({ op: "leer" }).length;
  const antes = c.conteo.miradas;
  for (let k = 0; k < lecturas; k++) c.sumarTodo();
  return { lecturas, guardando, sumando: c.conteo.miradas - antes };
}
