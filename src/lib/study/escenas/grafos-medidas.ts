import { Red, claveArista, type Par } from "./grafos";
import { barajar, BYTES_ENTERO, CACHE_MEDIDA, simular } from "./localidad";

export const BYTES_CABECERA = 24;

export function grafoAlAzar(
  V: number,
  E: number,
  semilla: number,
  dirigido: boolean,
): Par[] {
  const out: Par[] = [];
  for (const c of barajar(V * V, semilla)) {
    const u = Math.floor(c / V);
    const v = c % V;
    if (u === v || (!dirigido && u > v)) continue;
    out.push([u, v]);
    if (out.length === E) break;
  }
  return out;
}

export interface PuntoDensidad {
  densidad: number;
  E: number;
  lista: number;
  csr: number;
  matrizByte: number;
  matrizBit: number;
  existeLista: number;
  existeMatriz: number;
  vecinosLista: number;
  vecinosMatriz: number;
}

const PREGUNTAS = 400;

export function medirDensidad(
  V: number,
  densidades: readonly number[],
): PuntoDensidad[] {
  const pares = barajar(V * V, 11).slice(0, PREGUNTAS);
  return densidades.map((densidad) => {
    const E = Math.round(densidad * V * (V - 1));
    const r = new Red(V, true).cargar(grafoAlAzar(V, E, 23, true));
    let existeLista = 0;
    let existeMatriz = 0;
    let vecinosLista = 0;
    let vecinosMatriz = 0;
    for (const c of pares) {
      const u = Math.floor(c / V);
      existeLista += r.lista.buscar(u, c % V).leidas.length;
      existeMatriz += 1;
      vecinosLista += r.lista.vecinos(u).length;
      vecinosMatriz += r.matriz.fila(u).length;
    }
    const n = pares.length;
    return {
      densidad,
      E,
      lista: (BYTES_CABECERA * V + BYTES_ENTERO * E) / 1000,
      csr: (BYTES_ENTERO * (V + 1 + E)) / 1000,
      matrizByte: (V * V) / 1000,
      matrizBit: (V * V) / 8 / 1000,
      existeLista: existeLista / n,
      existeMatriz: existeMatriz / n,
      vecinosLista: vecinosLista / n,
      vecinosMatriz: vecinosMatriz / n,
    };
  });
}

export function medirEscala(V: number, E: number) {
  const r = new Red(V, true).cargar(grafoAlAzar(V, E, 5, true));
  const grados = r.lista.g.map((l) => l.length);
  const grado = grados.includes(6) ? 6 : Math.max(...grados);
  const u = grados.indexOf(grado);
  const ultimo = r.lista.g[u]!.at(-1)!;
  const hecho = r.csr.insertar(0, u === 0 ? 1 : u);
  r.csr.quitar(0, u === 0 ? 1 : u);
  const media = (E * (V - 1)) / (2 * V);
  return {
    grado,
    memoria: { lista: V + E, matriz: V * V, csr: V + 1 + E },
    vecinos: { lista: grado, matriz: V, csr: grado },
    existe: {
      lista: r.lista.buscar(u, ultimo).leidas.length,
      matriz: 1,
      csr: r.csr.buscar(u, ultimo).leidas.length,
      binaria: Math.ceil(Math.log2(grado + 1)),
    },
    entrantes: { lista: r.lista.todas().length, matriz: V, csr: E },
    anadir: {
      lista: 1,
      matriz: 1,
      csrPeor: hecho.movidos,
      csrMedia: Math.round(media),
    },
  };
}

export function medirLocalidad(V = 1000, E = 3000) {
  const r = new Red(V, true).cargar(grafoAlAzar(V, E, 5, true));
  const sitios = barajar(V * 4, 17);
  function* repartidas() {
    for (const [u, l] of r.lista.g.entries())
      for (let k = 0; k < l.length; k++)
        yield sitios[u]! * CACHE_MEDIDA.bytesLinea + k * BYTES_ENTERO;
  }
  function* contiguas() {
    for (let p = 0; p < r.csr.destinos.length; p++) yield p * BYTES_ENTERO;
  }
  return {
    listas: simular(repartidas(), CACHE_MEDIDA),
    csr: simular(contiguas(), CACHE_MEDIDA),
  };
}

export const memoriaGrande = (V: number, E: number) => ({
  csr: BYTES_ENTERO * V + BYTES_ENTERO * E,
  lista: BYTES_CABECERA * V + BYTES_ENTERO * E,
});

export function aristasCortadas(
  aristas: readonly Par[],
  parte: readonly number[],
) {
  return aristas
    .filter(([u, v]) => parte.includes(u) !== parte.includes(v))
    .map(([u, v]) => claveArista(u, v));
}

export function medirTodosLosVecinos(V: number, E: number) {
  const r = new Red(V, true).cargar(grafoAlAzar(V, E, 5, true));
  let lista = 0;
  let matriz = 0;
  for (let u = 0; u < V; u++) {
    lista += r.lista.vecinos(u).length;
    matriz += r.matriz.fila(u).length;
  }
  return { lista, matriz };
}
