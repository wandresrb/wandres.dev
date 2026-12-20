import { CacheLru, leer, poner } from "./cache-lru";
import { azar } from "./sondeo-medidas";

export type Politica = (clave: number) => boolean;

export function politicaLru(capacidad: number): Politica {
  const c = new CacheLru({ capacidad, grabar: false });
  return (clave) => {
    const antes = c.aciertos;
    c.ejecutar(leer(clave));
    if (c.aciertos > antes) return true;
    c.ejecutar(poner(clave, ""));
    return false;
  };
}

export function politicaFifo(capacidad: number): Politica {
  const dentro = new Set<number>();
  const cola: number[] = [];
  let frente = 0;
  return (clave) => {
    if (dentro.has(clave)) return true;
    if (dentro.size === capacidad) dentro.delete(cola[frente++]!);
    dentro.add(clave);
    cola.push(clave);
    return false;
  };
}

export function politicaMru(capacidad: number): Politica {
  const dentro = new Set<number>();
  let ultima: number | undefined;
  return (clave) => {
    const acierto = dentro.has(clave);
    if (!acierto) {
      if (dentro.size === capacidad) dentro.delete(ultima!);
      dentro.add(clave);
    }
    ultima = clave;
    return acierto;
  };
}

const masVieja = (m: Map<number, true>) => m.keys().next().value!;

export function politicaSegmentos(capacidad: number): Politica {
  const tamPrueba = Math.max(1, Math.round(capacidad * 0.2));
  const tamPrincipal = capacidad - tamPrueba;
  const prueba = new Map<number, true>();
  const principal = new Map<number, true>();
  return (clave) => {
    if (principal.delete(clave)) {
      principal.set(clave, true);
      return true;
    }
    if (prueba.delete(clave)) {
      if (principal.size === tamPrincipal) {
        const baja = masVieja(principal);
        principal.delete(baja);
        if (prueba.size === tamPrueba) prueba.delete(masVieja(prueba));
        prueba.set(baja, true);
      }
      principal.set(clave, true);
      return true;
    }
    if (prueba.size === tamPrueba) prueba.delete(masVieja(prueba));
    prueba.set(clave, true);
    return false;
  };
}

export function politicaMuestra(
  capacidad: number,
  muestra = 5,
  semilla = 7,
): Politica {
  const r = azar(semilla);
  const claves: number[] = [];
  const uso = new Map<number, number>();
  let hora = 0;
  return (clave) => {
    hora++;
    if (uso.has(clave)) {
      uso.set(clave, hora);
      return true;
    }
    if (claves.length === capacidad) {
      let peor = Math.floor(r() * capacidad);
      for (let k = 1; k < muestra; k++) {
        const otra = Math.floor(r() * capacidad);
        if (uso.get(claves[otra]!)! < uso.get(claves[peor]!)!) peor = otra;
      }
      uso.delete(claves[peor]!);
      claves[peor] = clave;
    } else claves.push(clave);
    uso.set(clave, hora);
    return false;
  };
}

export function politicaReloj(capacidad: number): Politica {
  const claves: number[] = [];
  const posicion = new Map<number, number>();
  const usada: boolean[] = [];
  let mano = 0;
  return (clave) => {
    const p = posicion.get(clave);
    if (p !== undefined) {
      usada[p] = true;
      return true;
    }
    if (claves.length < capacidad) {
      posicion.set(clave, claves.length);
      claves.push(clave);
      usada.push(false);
      return false;
    }
    while (usada[mano]) {
      usada[mano] = false;
      mano = (mano + 1) % capacidad;
    }
    posicion.delete(claves[mano]!);
    claves[mano] = clave;
    posicion.set(clave, mano);
    mano = (mano + 1) % capacidad;
    return false;
  };
}

export function tasa(p: Politica, lecturas: readonly number[]) {
  let aciertos = 0;
  for (const c of lecturas) if (p(c)) aciertos++;
  return aciertos / lecturas.length;
}

export const enBucle = (claves: number, largo: number) =>
  Array.from({ length: largo }, (_, i) => i % claves);

export function uniforme(claves: number, largo: number, semilla: number) {
  const r = azar(semilla);
  return Array.from({ length: largo }, () => Math.floor(r() * claves));
}

export function desigual(claves: number, largo: number, semilla: number) {
  const r = azar(semilla);
  const acumulada: number[] = [];
  let suma = 0;
  for (let k = 1; k <= claves; k++) {
    suma += 1 / k;
    acumulada.push(suma);
  }
  return Array.from({ length: largo }, () => {
    const x = r() * suma;
    let a = 0;
    let b = claves - 1;
    while (a < b) {
      const m = (a + b) >> 1;
      if (acumulada[m]! < x) a = m + 1;
      else b = m;
    }
    return a;
  });
}

export function reparto(lecturas: readonly number[], claves: number) {
  const cuenta = new Array<number>(claves).fill(0);
  for (const c of lecturas) cuenta[c]!++;
  cuenta.sort((a, b) => b - a);
  const decimo = Math.max(1, Math.round(claves / 10));
  const arriba = cuenta.slice(0, decimo).reduce((s, v) => s + v, 0);
  return arriba / lecturas.length;
}

const ACTIVAS = 1000;
const TANDA = 2000;
const INFORME = 1_000_000;

function ventanas(p: Politica, lecturas: readonly number[], tanda: number) {
  const out: number[] = [];
  for (let i = 0; i + tanda <= lecturas.length; i += tanda) {
    let normales = 0;
    let aciertos = 0;
    for (const c of lecturas.slice(i, i + tanda)) {
      const acierto = p(c);
      if (c >= INFORME) continue;
      normales++;
      if (acierto) aciertos++;
    }
    out.push(aciertos / normales);
  }
  return out;
}

export function conRecorrido() {
  const normal = desigual(ACTIVAS, TANDA * 12, 11);
  let n = 0;
  let fila = INFORME;
  const lecturas: number[] = [];
  for (let i = 0; i < TANDA * 12; i++) {
    const conInforme = i >= TANDA * 5 && i < TANDA * 8;
    lecturas.push(conInforme && i % 4 !== 0 ? fila++ : normal[n++]!);
  }
  return { lecturas, tanda: TANDA, informe: [5, 8] as const };
}

export const CAPACIDAD_RECORRIDO = 100;

export function medirRecorrido() {
  const { lecturas, tanda, informe } = conRecorrido();
  const c = CAPACIDAD_RECORRIDO;
  return {
    tandas: lecturas.length / tanda,
    informe,
    lru: ventanas(politicaLru(c), lecturas, tanda),
    segmentos: ventanas(politicaSegmentos(c), lecturas, tanda),
  };
}

export const CLAVES_BUCLE = 100;

export function medirBucle(capacidades: readonly number[]) {
  const lecturas = enBucle(CLAVES_BUCLE, 3000);
  return {
    lru: capacidades.map((c) => tasa(politicaLru(c), lecturas)),
    mru: capacidades.map((c) => tasa(politicaMru(c), lecturas)),
  };
}

export const CLAVES_TAMANO = 1000;

export function medirTamano(capacidades: readonly number[]) {
  const n = CLAVES_TAMANO;
  const zipf = desigual(n, 30_000, 21);
  const plana = uniforme(n, 30_000, 22);
  return {
    desigual: capacidades.map((c) => tasa(politicaLru(c), zipf)),
    uniforme: capacidades.map((c) => tasa(politicaLru(c), plana)),
    arriba: reparto(zipf, n),
  };
}

export function medirPoliticas() {
  const { lecturas, tanda, informe } = conRecorrido();
  const c = CAPACIDAD_RECORRIDO;
  const medir = (p: Politica) => {
    const v = ventanas(p, lecturas, tanda).slice(...informe);
    return v.reduce((s, x) => s + x, 0) / v.length;
  };
  return [
    { nombre: "LRU exacto", tasa: medir(politicaLru(c)) },
    { nombre: "FIFO", tasa: medir(politicaFifo(c)) },
    { nombre: "LRU por segmentos", tasa: medir(politicaSegmentos(c)) },
    { nombre: "LRU aproximado", tasa: medir(politicaMuestra(c)) },
    { nombre: "Reloj", tasa: medir(politicaReloj(c)) },
  ];
}

export const TANDA_FRIO = 100;

export function medirArranque(tandas: number, reinicio: number) {
  const lecturas = desigual(ACTIVAS, tandas * TANDA_FRIO, 31);
  let p = politicaLru(200);
  return Array.from({ length: tandas }, (_, t) => {
    if (t === reinicio) p = politicaLru(200);
    let fallos = 0;
    for (const c of lecturas.slice(t * TANDA_FRIO, (t + 1) * TANDA_FRIO))
      if (!p(c)) fallos++;
    return fallos;
  });
}

export function costoSoloTabla(n: number) {
  const hora = new Map<number, number>();
  for (let i = 0; i < n; i++) hora.set(i, i);
  let comparaciones = 0;
  let peor = Infinity;
  for (const h of hora.values()) {
    comparaciones++;
    if (h < peor) peor = h;
  }
  return comparaciones;
}

export function costoSoloLista(n: number) {
  type N = { clave: number; sig?: N };
  let cabeza: N | undefined;
  for (let i = n - 1; i >= 0; i--)
    cabeza = cabeza ? { clave: i, sig: cabeza } : { clave: i };
  let comparaciones = 0;
  for (let p = cabeza; p; p = p.sig) {
    comparaciones++;
    if (p.clave === n - 1) break;
  }
  return comparaciones;
}

export function costoHeap(n: number) {
  const heap = Array.from({ length: n }, (_, i) => i);
  heap[0] = n;
  let cambios = 0;
  let i = 0;
  for (;;) {
    const a = 2 * i + 1;
    const b = a + 1;
    let menor = i;
    if (a < n && heap[a]! < heap[menor]!) menor = a;
    if (b < n && heap[b]! < heap[menor]!) menor = b;
    if (menor === i) return cambios;
    [heap[i], heap[menor]] = [heap[menor]!, heap[i]!];
    i = menor;
    cambios++;
  }
}

export function costoJuntas(n: number) {
  const c = new CacheLru({ capacidad: n, grabar: false, detalle: false });
  for (let i = 0; i < n; i++) c.ejecutar(poner(i, ""));
  const antes = c.contador;
  c.ejecutar(leer(0));
  return c.contador - antes;
}

export interface Bloque {
  clave: string;
  mb: number;
}

export function ponerPorBytes(
  dentro: readonly Bloque[],
  nuevo: Bloque,
  limite: number,
) {
  const queda = [...dentro];
  const salen: Bloque[] = [];
  const ocupado = () => queda.reduce((s, b) => s + b.mb, 0);
  while (queda.length && ocupado() + nuevo.mb > limite)
    salen.push(queda.pop()!);
  return { dentro: [nuevo, ...queda], salen };
}
