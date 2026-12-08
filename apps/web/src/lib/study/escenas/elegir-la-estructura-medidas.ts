import { Avl } from "./avl";
import { ArbolB } from "./b-tree";
import { Anillo } from "./buffer-y-deque";
import { barajar } from "./busqueda-tipos";
import { DUPLICAR, VectorMedido } from "./costo-vector";
import {
  crear,
  ejecutar,
  corridaDe,
  type Contada,
  type EstructuraCarga,
} from "./elegir-la-estructura";
import { bitsPorClave } from "./filtros-de-bloom";
import {
  CACHE_MEDIDA,
  Cache,
  enFila,
  nodosDispersos,
  simular,
} from "./localidad";

const separar = (k: number) => k * 3 + 1;

export interface Pico {
  altas: number[];
  vector: number[];
  anillo: number[];
  mayorVector: number;
  mayorAnillo: number;
}

export function medirPico(total: number): Pico {
  const v = new VectorMedido(DUPLICAR);
  const a = new Anillo<number>(total);
  const altas: number[] = [];
  const vector: number[] = [];
  const anillo: number[] = [];
  let mayorVector = 0;
  let enTramo = 0;
  for (let i = 1; i <= total; i++) {
    const antes = v.copias;
    v.agregar(i);
    a.agregarAtras(i);
    enTramo = Math.max(enTramo, v.copias - antes + 1);
    if ((i & (i - 1)) === 0 || i === total) {
      if (i >= 1024) {
        altas.push(i);
        vector.push(enTramo);
        anillo.push(1);
      }
      mayorVector = Math.max(mayorVector, enTramo);
      enTramo = 0;
    }
  }
  return { altas, vector, anillo, mayorVector, mayorAnillo: 1 };
}

export interface FilaMarcador {
  estructura: EstructuraCarga;
  actualizar: number;
  top: number;
  total: number;
}

export function medirMarcador(
  jugadores: number,
  actualizaciones: number,
  estructuras: readonly EstructuraCarga[],
  muestra = actualizaciones,
): FilaMarcador[] {
  const puntos = barajar(jugadores + muestra, 9).map(separar);
  const iniciales = puntos.slice(0, jugadores);
  const nuevos = puntos.slice(jugadores);
  const factor = actualizaciones / muestra;
  const decimo = [...iniciales].sort((a, b) => b - a)[9]!;
  return estructuras.map((estructura) => {
    const s = crear(estructura, iniciales, jugadores + muestra + 1);
    let actualizar: number;
    let top: number;
    if (estructura === "array") {
      actualizar = muestra;
      const antes = s.ops;
      s.enOrden();
      top = s.ops - antes;
    } else {
      const inicio = s.ops;
      for (let i = 0; i < muestra; i++) {
        s.borrar(iniciales[(i * 7) % jugadores]!);
        s.insertar(nuevos[i]!);
      }
      actualizar = s.ops - inicio;
      const antes = s.ops;
      s.rango(decimo, Infinity);
      top = s.ops - antes;
    }
    const escalado = Math.round(actualizar * factor);
    return { estructura, actualizar: escalado, top, total: escalado + top };
  });
}

export interface FilaPequena {
  nombre: string;
  pasos: number;
  fallos: number;
  ns: number;
}

const BYTES_ENTERO = 4;

function frio(direcciones: readonly number[]) {
  const c = simular(direcciones, CACHE_MEDIDA);
  return { pasos: c.lecturas, fallos: c.fallos, ns: c.ns };
}

export function medirPequeno(n: number): FilaPequena[] {
  const claves = barajar(n, 13).map(separar);
  const nodos = nodosDispersos(n * 2, 17);
  const arbol = ArbolB.desde(3, claves);
  const lugares = new Map<number, number>();
  const dir = (id: number) => {
    if (!lugares.has(id)) lugares.set(id, nodos[lugares.size]!);
    return lugares.get(id)!;
  };
  const suma = { array: frio([]), lista: frio([]), arbol: frio([]) };
  const anadir = (k: keyof typeof suma, f: ReturnType<typeof frio>) => {
    suma[k] = {
      pasos: suma[k].pasos + f.pasos,
      fallos: suma[k].fallos + f.fallos,
      ns: suma[k].ns + f.ns,
    };
  };
  claves.forEach((x, i) => {
    const celdas = [...enFila(i + 1, BYTES_ENTERO)];
    anadir("array", frio(celdas));
    anadir("lista", frio(nodos.slice(0, i + 1)));
    anadir("arbol", frio(arbol.buscar(x).camino.map((v) => dir(v.nodo))));
  });
  const fila = (nombre: string, k: keyof typeof suma): FilaPequena => ({
    nombre,
    pasos: Math.round(suma[k].pasos / n),
    fallos: Math.round(suma[k].fallos / n),
    ns: Math.round(suma[k].ns / n),
  });
  return [
    fila("array recorrido", "array"),
    fila("árbol", "arbol"),
    fila("lista", "lista"),
  ];
}

export function medirMaximoUnaVez(n: number) {
  const claves = barajar(n, 21).map(separar);
  const array = crear("array", claves, n + 1);
  array.verMinimo();
  const heap = crear("heap", [], n + 1);
  for (const x of claves) heap.insertar(x);
  const construir = heap.ops;
  heap.verMinimo();
  return { recorrido: array.ops, heap: heap.ops, construir };
}

export const MEZCLAS = [
  { lecturas: 1000, altas: 1, rotulo: "1000 : 1" },
  { lecturas: 100, altas: 1, rotulo: "100 : 1" },
  { lecturas: 10, altas: 1, rotulo: "10 : 1" },
  { lecturas: 1, altas: 1, rotulo: "1 : 1" },
  { lecturas: 1, altas: 10, rotulo: "1 : 10" },
  { lecturas: 1, altas: 100, rotulo: "1 : 100" },
  { lecturas: 1, altas: 1000, rotulo: "1 : 1000" },
] as const;

const OPERACIONES_MEZCLA = 1001;

export function medirMezclas(n: number) {
  const filas = MEZCLAS.map((m) => {
    const parte = OPERACIONES_MEZCLA / (m.lecturas + m.altas);
    const r = ejecutar(
      {
        n,
        buscar: Math.round(parte * m.lecturas),
        insertar: Math.round(parte * m.altas),
        borrar: 0,
        minimo: 0,
        enOrden: 0,
      },
      ["ordenado", "arbol"],
    );
    return {
      rotulo: m.rotulo,
      ordenado: corridaDe(r, "ordenado").total,
      arbol: corridaDe(r, "arbol").total,
    };
  });
  return filas;
}

export interface Picos {
  eje: number[];
  hash: number[];
  arbol: number[];
  peorHash: number;
  peorArbol: number;
  totalHash: number;
  totalArbol: number;
}

const TRAMO = 50;

export function medirGarantia(altas: number): Picos {
  const claves = barajar(altas, 23).map(separar);
  const costos = (s: Contada) =>
    claves.map((x) => {
      const antes = s.ops;
      s.insertar(x);
      return s.ops - antes;
    });
  const hash = costos(crear("hash", [], altas + 1));
  const arbol = costos(crear("arbol", [], altas + 1));
  const tramos = (v: readonly number[]) =>
    Array.from({ length: Math.ceil(v.length / TRAMO) }, (_, i) =>
      Math.max(...v.slice(i * TRAMO, (i + 1) * TRAMO)),
    );
  const suma = (v: readonly number[]) => v.reduce((a, b) => a + b, 0);
  return {
    eje: tramos(hash).map((_, i) => (i + 1) * TRAMO),
    hash: tramos(hash),
    arbol: tramos(arbol),
    peorHash: Math.max(...hash),
    peorArbol: Math.max(...arbol),
    totalHash: suma(hash),
    totalArbol: suma(arbol),
  };
}

export const BYTES_CLAVE = 8;
export const BYTES_ENLACE = 8;
const CARGA_HASH = 0.75;

export interface FilaMemoria {
  nombre: string;
  bytesPorClave: number;
  megas: number;
}

export function memoriaPara(claves: number, errorBloom = 0.01): FilaMemoria[] {
  const fila = (nombre: string, bytesPorClave: number): FilaMemoria => ({
    nombre,
    bytesPorClave: Math.round(bytesPorClave * 10) / 10,
    megas: Math.round((bytesPorClave * claves) / 1e6),
  });
  return [
    fila("árbol", BYTES_CLAVE + 2 * BYTES_ENLACE),
    fila("tabla hash", BYTES_CLAVE + BYTES_ENLACE + BYTES_ENLACE / CARGA_HASH),
    fila("array ordenado", BYTES_CLAVE),
    fila("filtro de Bloom", bitsPorClave(errorBloom) / 8),
  ];
}

export interface Paseo {
  pasos: number;
  fallos: number;
  ns: number;
}

export function paseoArray(n: number): Paseo {
  const c = simular(enFila(n, BYTES_ENTERO), CACHE_MEDIDA);
  return { pasos: c.lecturas, fallos: c.fallos, ns: c.ns };
}

export function paseoLista(n: number): Paseo {
  const c = simular(nodosDispersos(n, 29), CACHE_MEDIDA);
  return { pasos: c.lecturas, fallos: c.fallos, ns: c.ns };
}

const LECTURAS_TIRA = 48;

export function tirasDeCache() {
  const tira = (nombre: string, direcciones: Iterable<number>) => {
    const cache = new Cache(CACHE_MEDIDA);
    return {
      nombre,
      aciertos: [...direcciones].map((d) => cache.leer(d).acierto),
    };
  };
  return [
    tira("Array", enFila(LECTURAS_TIRA, BYTES_ENTERO)),
    tira("Lista", nodosDispersos(LECTURAS_TIRA, 29)),
  ];
}

const CONSULTAS_ANCHURA = 200;

export function medirAnchura(n: number, anchura: number) {
  const claves = barajar(n, 31).map(separar);
  const niveles = new Avl(claves).foto().nodos.map((f) => f.prof + 1);
  const ancho = ArbolB.desde(anchura, claves);
  let pocos = 0;
  for (let i = 0; i < CONSULTAS_ANCHURA; i++)
    pocos += ancho.buscar(claves[(i * 3) % n]!).camino.length;
  return {
    estrecho: niveles.reduce((a, b) => a + b, 0) / n,
    ancho: pocos / CONSULTAS_ANCHURA,
  };
}
