import { Acumuladas, ArbolSegmentos, Bloques, recorrer } from "./segment-trees";

export interface Cobertura {
  usados: number;
  visitas: number;
  usadosPorNivel: number;
}

function medirRango(n: number, a: number, b: number): Cobertura {
  const visitas = recorrer(n, a, b);
  const porNivel = new Map<number, number>();
  for (const v of visitas)
    if (v.caso === "dentro")
      porNivel.set(v.nivel, (porNivel.get(v.nivel) ?? 0) + 1);
  return {
    usados: [...porNivel.values()].reduce((s, x) => s + x, 0),
    visitas: visitas.length,
    usadosPorNivel: Math.max(0, ...porNivel.values()),
  };
}

export function peorCobertura(n: number): Cobertura {
  const peor: Cobertura = { usados: 0, visitas: 0, usadosPorNivel: 0 };
  for (let a = 0; a < n; a++)
    for (let b = a + 1; b <= n; b++) {
      const m = medirRango(n, a, b);
      peor.usados = Math.max(peor.usados, m.usados);
      peor.visitas = Math.max(peor.visitas, m.visitas);
      peor.usadosPorNivel = Math.max(peor.usadosPorNivel, m.usadosPorNivel);
    }
  return peor;
}

export const peorRango = (n: number) => medirRango(n, 1, n - 1);

function azar(semilla: number) {
  let s = semilla;
  return () => {
    s = (s + 0x6d2b79f5) | 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export interface Mezcla {
  acumuladas: number;
  bloques: number;
  arbol: number;
}

export function medirMezcla(o: {
  n: number;
  operaciones: number;
  cambios: number;
}): Mezcla {
  const r = azar(7);
  const entero = (hasta: number) => Math.floor(r() * hasta);
  const valores = Array.from({ length: o.n }, () => entero(100));
  const tam = Math.round(Math.sqrt(o.n));
  const acumuladas = new Acumuladas(valores);
  const bloques = new Bloques(valores, tam);
  const arbol = new ArbolSegmentos(valores);
  const pasos = { acumuladas: 0, bloques: 0, arbol: 0 };
  for (let k = 0; k < o.operaciones; k++) {
    if (r() < o.cambios) {
      const pos = entero(o.n);
      const v = entero(100);
      pasos.acumuladas += 1 + acumuladas.actualizar(pos, v).length;
      pasos.bloques += bloques.actualizar(pos, v);
      pasos.arbol += arbol.actualizar(pos, v).length;
    } else {
      const a = entero(o.n);
      const b = a + 1 + entero(o.n - a);
      acumuladas.consultar(a, b);
      pasos.acumuladas += 2;
      pasos.bloques += bloques.consultar(a, b).piezas.length;
      pasos.arbol += arbol.consultar(a, b).visitas.length;
    }
  }
  return {
    acumuladas: Math.round(pasos.acumuladas / o.operaciones),
    bloques: Math.round(pasos.bloques / o.operaciones),
    arbol: Math.round(pasos.arbol / o.operaciones),
  };
}

export function nodosDinamicos(claves: number, rango: number) {
  const r = azar(11);
  const creados = new Set<number>();
  for (let k = 0; k < claves; k++) {
    const clave = Math.floor(r() * rango);
    let l = 0;
    let ancho = rango;
    let nodo = 1;
    creados.add(nodo);
    while (ancho > 1) {
      ancho /= 2;
      const derecha = clave >= l + ancho;
      if (derecha) l += ancho;
      nodo = 2 * nodo + (derecha ? 1 : 0);
      creados.add(nodo);
    }
  }
  return creados.size;
}
