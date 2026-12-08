import { leerNumeros, type Lectura } from "./alg-entrada";
import type { PasoDeEscena, Pregunta } from "./alg-pregunta";

export const LETRAS = ["a", "b", "c", "d"] as const;
export type Metodo = "insercion" | "mezcla";
export const NOMBRE_METODO: Record<Metodo, string> = {
  insercion: "Inserción",
  mezcla: "Merge sort",
};

const letra = (i: number) => LETRAS[i]!;
const rango = (n: number) => Array.from({ length: n }, (_, k) => k);
const conAcuerdo = (v: number, uno: string, varios: string) =>
  `${v} ${v === 1 ? uno : varios}`;

export const ascendente = (n: number) => rango(n).map((k) => k + 1);

export function conEspacios(v: number | bigint) {
  const t = String(v);
  return t.length < 5 ? t : t.replace(/\B(?=(\d{3})+$)/g, " ");
}

export const nombreOrden = (o: readonly number[]) => o.map(letra).join(" ");

function permutar(resto: readonly number[]): number[][] {
  if (resto.length < 2) return [[...resto]];
  return resto.flatMap((x, k) =>
    permutar(resto.filter((_, j) => j !== k)).map((p) => [x, ...p]),
  );
}
export const permutaciones = (n: number) => permutar(rango(n));

type Compara = (x: number, y: number) => boolean;

function insercion(n: number, compara: Compara) {
  const r = rango(n);
  for (let i = 1; i < n; i += 1) {
    const clave = r[i]!;
    let j = i - 1;
    while (j >= 0 && !compara(r[j]!, clave)) {
      r[j + 1] = r[j]!;
      j -= 1;
    }
    r[j + 1] = clave;
  }
}

function mezclar(ids: readonly number[], compara: Compara): number[] {
  if (ids.length < 2) return [...ids];
  const mid = Math.floor(ids.length / 2);
  const izq = mezclar(ids.slice(0, mid), compara);
  const der = mezclar(ids.slice(mid), compara);
  const r: number[] = [];
  let i = 0;
  let j = 0;
  while (i < izq.length && j < der.length)
    r.push(compara(izq[i]!, der[j]!) ? izq[i++]! : der[j++]!);
  return [...r, ...izq.slice(i), ...der.slice(j)];
}

const ejecutar = (metodo: Metodo, n: number, compara: Compara) => {
  if (metodo === "insercion") insercion(n, compara);
  else mezclar(rango(n), compara);
};

export interface NodoDecision {
  id: number;
  prof: number;
  x?: number;
  y?: number;
  si?: number;
  no?: number;
  orden?: readonly number[];
  ordenes: number[];
  ruta: readonly string[];
  lugar: number;
}

export interface ArbolDecision {
  n: number;
  metodo: Metodo;
  nodos: NodoDecision[];
  ordenes: readonly number[][];
  altura: number;
  corto: number;
}

const nuevoNodo = (
  id: number,
  prof: number,
  ruta: readonly string[],
): NodoDecision => ({ id, prof, ordenes: [], ruta, lugar: 0 });

export function construirArbol(n: number, metodo: Metodo): ArbolDecision {
  const ordenes = permutaciones(n);
  const nodos = [nuevoNodo(0, 0, [])];
  ordenes.forEach((orden, k) => {
    const puesto: number[] = [];
    orden.forEach((v, p) => {
      puesto[v] = p;
    });
    let actual = nodos[0]!;
    actual.ordenes.push(k);
    ejecutar(metodo, n, (x, y) => {
      actual.x ??= x;
      actual.y ??= y;
      const sí = puesto[x]! <= puesto[y]!;
      const rama = sí ? "si" : "no";
      let id = actual[rama];
      if (id === undefined) {
        id = nodos.length;
        actual[rama] = id;
        nodos.push(
          nuevoNodo(id, actual.prof + 1, [...actual.ruta, sí ? "sí" : "no"]),
        );
      }
      actual = nodos[id]!;
      actual.ordenes.push(k);
      return sí;
    });
    actual.orden = orden;
  });

  let siguiente = 0;
  const colocar = (nodo: NodoDecision): number => {
    if (nodo.orden) {
      nodo.lugar = siguiente;
      siguiente += 1;
      return nodo.lugar;
    }
    const a = colocar(nodos[nodo.si!]!);
    const b = colocar(nodos[nodo.no!]!);
    nodo.lugar = (a + b) / 2;
    return nodo.lugar;
  };
  colocar(nodos[0]!);

  const hondas = nodos.filter((x) => x.orden).map((x) => x.prof);
  return {
    n,
    metodo,
    nodos,
    ordenes,
    altura: Math.max(...hondas),
    corto: Math.min(...hondas),
  };
}

function caminoDe(arbol: ArbolDecision, valores: readonly number[]) {
  const camino = [0];
  let nodo = arbol.nodos[0]!;
  while (nodo.x !== undefined) {
    const id = valores[nodo.x]! <= valores[nodo.y!]! ? nodo.si! : nodo.no!;
    camino.push(id);
    nodo = arbol.nodos[id]!;
  }
  return camino;
}

const preguntaDe = (nodo: NodoDecision) =>
  `${letra(nodo.x!)} ≤ ${letra(nodo.y!)}`;

const comoValores = (a: readonly number[]) =>
  a.map((v, k) => `${letra(k)} = ${v}`).join(", ");

const enOrden = (a: readonly number[]) =>
  [...a].sort((x, y) => x - y).join(", ");

export interface Monton {
  nombre: string;
  ordenes: readonly number[];
  apagado?: boolean;
  dudoso?: boolean;
}

export interface PasoDecision extends PasoDeEscena {
  fase:
    | "inicio"
    | "compara"
    | "responde"
    | "corta"
    | "hoja"
    | "hojas"
    | "altura"
    | "corto"
    | "tuyo"
    | "piso";
  camino: readonly number[];
  foco?: number | undefined;
  montones: readonly Monton[];
  comparaciones: number;
  quedan: number;
}

export function trazarOrdenes(
  valores: readonly number[],
  metodo: Metodo = "insercion",
): PasoDecision[] {
  const arbol = construirArbol(valores.length, metodo);
  const { nodos } = arbol;
  const camino = caminoDe(arbol, valores);
  const total = arbol.ordenes.length;
  const pasos: PasoDecision[] = [];
  const foto = (
    fase: PasoDecision["fase"],
    hasta: number,
    comparaciones: number,
    texto: string,
    pregunta?: Pregunta,
  ) => {
    const enPie = nodos[camino[hasta]!]!.ordenes;
    const fuera = rango(total).filter((k) => !enPie.includes(k));
    pasos.push({
      fase,
      camino: camino.slice(0, hasta + 1),
      foco: camino[hasta],
      montones: [
        { nombre: "En pie", ordenes: enPie },
        ...(fuera.length
          ? [{ nombre: "Descartados", ordenes: fuera, apagado: true }]
          : []),
      ],
      comparaciones,
      quedan: enPie.length,
      texto,
      ...(pregunta ? { pregunta } : {}),
    });
  };

  foto(
    "inicio",
    0,
    0,
    `Hay ${total} órdenes posibles y el programa no sabe cuál es: solo puede preguntar «¿x ≤ y?». Los valores están escondidos para él.`,
  );
  for (let k = 0; k + 1 < camino.length; k += 1) {
    const nodo = nodos[camino[k]!]!;
    const hijo = nodos[camino[k + 1]!]!;
    const x = letra(nodo.x!);
    const y = letra(nodo.y!);
    const vx = valores[nodo.x!]!;
    const vy = valores[nodo.y!]!;
    const sí = vx <= vy;
    const m = nodo.ordenes.length;
    foto(
      "compara",
      k,
      k,
      `Pregunta: ¿${x} ≤ ${y}?`,
      k === 0
        ? {
            texto: `${x} = ${vx} y ${y} = ${vy}. Hay ${m} órdenes en pie. ¿Cuántos quedarán tras la respuesta?`,
            opciones: [...new Set([m, hijo.ordenes.length, 1])]
              .sort((p, q) => p - q)
              .map(String),
            respuesta: String(hijo.ordenes.length),
            pista: `La respuesta descarta todo orden con ${sí ? y : x} antes que ${sí ? x : y}.`,
          }
        : undefined,
    );
    foto(
      "responde",
      k + 1,
      k + 1,
      `${vx} ≤ ${vy}: ${sí ? "sí" : "no"}. Se van los órdenes con ${sí ? y : x} antes que ${sí ? x : y}, y ${hijo.ordenes.length === 1 ? "queda 1" : `quedan ${hijo.ordenes.length}`}.`,
    );
  }
  const hoja = nodos[camino.at(-1)!]!;
  foto(
    "hoja",
    camino.length - 1,
    camino.length - 1,
    `Queda un solo orden, ${nombreOrden(hoja.orden!)}: los valores son ${enOrden(valores)}. ${conAcuerdo(camino.length - 1, "comparación bastó", "comparaciones bastaron")}.`,
  );
  return pasos;
}

export function trazarPresupuesto(n: number, h: number): PasoDecision[] {
  const arbol = construirArbol(n, "insercion");
  const { nodos } = arbol;
  const total = arbol.ordenes.length;
  const pasos: PasoDecision[] = [];
  const raiz = nodos[0]!;
  const frentes: NodoDecision[][] = [[raiz]];
  while (frentes.length <= h) {
    const frente = frentes.at(-1)!;
    if (frente.every((x) => x.orden)) break;
    frentes.push(
      frente.flatMap((x) => (x.orden ? [x] : [nodos[x.si!]!, nodos[x.no!]!])),
    );
  }
  const ultimo = frentes.length - 1;
  const dudan = (x: NodoDecision) => x.ordenes.length > 1;
  frentes.forEach((frente, k) => {
    const final = k === ultimo;
    const montones = frente.map((x) => ({
      nombre: x.ruta.length ? x.ruta.join(", ") : "Sin preguntar",
      ordenes: x.ordenes,
      ...(final && dudan(x) ? { dudoso: true } : {}),
    }));
    const dudosos = frentes[ultimo]!.filter(dudan);
    let texto: string;
    if (k === 0)
      texto = `Sin preguntar nada, los ${total} órdenes son un solo montón: recibirían el mismo tratamiento.`;
    else if (!final)
      texto = `Comparación ${k}: cada montón se parte en dos según la respuesta. Hay ${frente.length} y caben ${2 ** k}.`;
    else if (dudosos.length === 0)
      texto = `Con ${conAcuerdo(k, "comparación", "comparaciones")} cada orden quedó solo: el programa sabe cuál es.`;
    else {
      const par = dudosos[0]!.ordenes
        .slice(0, 2)
        .map((o) => nombreOrden(arbol.ordenes[o]!));
      texto = `Con ${conAcuerdo(k, "comparación", "comparaciones")} hay ${frente.length} montones para ${total} órdenes. ${par[0]} y ${par[1]} recibieron el mismo tratamiento, y un programa da una sola salida: uno de los dos saldría mal ordenado.`;
    }
    pasos.push({
      fase: k === 0 ? "inicio" : "corta",
      camino: [0],
      montones,
      comparaciones: k,
      quedan: total,
      texto,
      ...(k === ultimo - 1
        ? {
            pregunta: {
              texto: `Tras la comparación ${ultimo} caben ${2 ** ultimo} montones como mucho y hay ${total} órdenes. ¿Quedará cada orden solo en su montón?`,
              opciones: ["Sí", "No"],
              respuesta: dudosos.length === 0 ? "Sí" : "No",
              pista:
                dudosos.length === 0
                  ? "Aquí el árbol ya llega a todas sus hojas."
                  : "Si hay más órdenes que montones, algún montón guarda dos.",
            },
          }
        : {}),
    });
  });
  return pasos;
}

const vacios: readonly Monton[] = [];

export function trazarRecorrido(
  valores: readonly number[],
  metodo: Metodo,
): PasoDecision[] {
  const arbol = construirArbol(valores.length, metodo);
  const camino = caminoDe(arbol, valores);
  const pasos: PasoDecision[] = [
    {
      fase: "inicio",
      camino: [0],
      foco: 0,
      montones: vacios,
      comparaciones: 0,
      quedan: arbol.ordenes.length,
      texto: `Empieza arriba, en la primera comparación. Tus valores: ${comoValores(valores)}.`,
    },
  ];
  for (let k = 0; k + 1 < camino.length; k += 1) {
    const nodo = arbol.nodos[camino[k]!]!;
    const vx = valores[nodo.x!]!;
    const vy = valores[nodo.y!]!;
    const sí = vx <= vy;
    pasos.push({
      fase: "compara",
      camino: camino.slice(0, k + 1),
      foco: camino[k],
      montones: vacios,
      comparaciones: k,
      quedan: nodo.ordenes.length,
      texto: `¿${preguntaDe(nodo)}? ${vx} ≤ ${vy} es ${sí ? "cierto" : "falso"}: baja por «${sí ? "sí" : "no"}».`,
      ...(k === 1
        ? {
            pregunta: {
              texto: `${letra(nodo.x!)} = ${vx} y ${letra(nodo.y!)} = ${vy}. ¿Por qué rama baja?`,
              opciones: ["sí", "no"],
              respuesta: sí ? "sí" : "no",
              pista: `La rama «sí» es para cuando ${preguntaDe(nodo)}.`,
            },
          }
        : {}),
    });
  }
  const hoja = arbol.nodos[camino.at(-1)!]!;
  pasos.push({
    fase: "hoja",
    camino,
    foco: hoja.id,
    montones: vacios,
    comparaciones: camino.length - 1,
    quedan: 1,
    texto: `Hoja ${nombreOrden(hoja.orden!)}: el orden es ${enOrden(valores)}. Fueron ${conAcuerdo(camino.length - 1, "comparación", "comparaciones")}.`,
  });
  return pasos;
}

export function trazarHechos(
  valores: readonly number[],
  metodo: Metodo,
  conPiso = false,
): PasoDecision[] {
  const n = valores.length;
  const arbol = construirArbol(n, metodo);
  const total = arbol.ordenes.length;
  const hojaA = (prof: number) =>
    arbol.nodos.find((x) => x.orden && x.prof === prof)!;
  const caminoDeHoja = (hoja: NodoDecision) => {
    const puesto: number[] = [];
    hoja.orden!.forEach((v, p) => {
      puesto[v] = p;
    });
    return caminoDe(arbol, puesto);
  };
  const honda = hojaA(arbol.altura);
  const corta = hojaA(arbol.corto);
  const tuyo = caminoDe(arbol, valores);
  const base = {
    camino: [] as readonly number[],
    montones: vacios,
    comparaciones: 0,
    quedan: total,
  };
  const pasos: PasoDecision[] = [
    {
      ...base,
      fase: "hojas",
      texto: `Cuenta las hojas: ${total}, una por cada orden, porque ${n}! = ${total}. Si faltara una, ese orden no tendría salida.`,
    },
    {
      ...base,
      fase: "hojas",
      texto:
        "Baja de arriba a una hoja: cada nodo que pisas es una comparación.",
      pregunta: {
        texto: `Cada comparación es un nivel del árbol. En el peor caso, ¿cuántas hace este algoritmo con ${n} valores?`,
        opciones: [...new Set([arbol.corto, arbol.altura, total])]
          .sort((p, q) => p - q)
          .map(String),
        respuesta: String(arbol.altura),
        pista: "Busca el camino más largo desde arriba hasta una hoja.",
      },
    },
    {
      ...base,
      fase: "altura",
      camino: caminoDeHoja(honda),
      foco: honda.id,
      comparaciones: arbol.altura,
      texto: `El camino más largo tiene ${arbol.altura} comparaciones: esa es la altura del árbol. La entrada que lo recorre es el peor caso.`,
    },
    {
      ...base,
      fase: "corto",
      camino: caminoDeHoja(corta),
      foco: corta.id,
      comparaciones: arbol.corto,
      texto: `El más corto tiene ${arbol.corto}: la entrada más fácil, ${nombreOrden(corta.orden!)}. No todas las entradas cuestan igual, pero la altura manda en el peor caso.`,
    },
    {
      ...base,
      fase: "tuyo",
      camino: tuyo,
      foco: tuyo.at(-1),
      comparaciones: tuyo.length - 1,
      texto: `Tus valores (${comoValores(valores)}) bajan ${conAcuerdo(tuyo.length - 1, "comparación", "comparaciones")} hasta ${nombreOrden(arbol.nodos[tuyo.at(-1)!]!.orden!)}.`,
    },
  ];
  if (conPiso) {
    const minimo = minimoComparaciones(n);
    pasos.push({
      ...base,
      fase: "piso",
      comparaciones: arbol.altura,
      texto:
        arbol.altura === minimo
          ? `${NOMBRE_METODO[metodo]} con ${n} valores: altura ${arbol.altura}, justo el mínimo para ${total} hojas.`
          : `${NOMBRE_METODO[metodo]} con ${n} valores: altura ${arbol.altura}. Otro árbol de ${total} hojas podría ser más bajo, pero nunca menos que ${minimo}.`,
    });
  }
  return pasos;
}

export function leerDistintos(texto: string): Lectura {
  const l = leerNumeros(texto, { largoMin: 2, largoMax: 4 });
  if (!l.ok) return l;
  if (new Set(l.valores).size < l.valores.length)
    return { ok: false, error: "Usa valores distintos: hablamos de un orden." };
  return l;
}

export function factorial(n: number) {
  let f = 1n;
  for (let k = 2n; k <= BigInt(n); k += 1n) f *= k;
  return f;
}

const techoLog2 = (x: bigint) => (x <= 1n ? 0 : (x - 1n).toString(2).length);

export const minimoComparaciones = (n: number) => techoLog2(factorial(n));

export function log2Factorial(n: number) {
  let s = 0;
  for (let k = 2; k <= n; k += 1) s += Math.log2(k);
  return s;
}

export function comparacionesMezcla(a: ArrayLike<number>) {
  const v = Float64Array.from(a as ArrayLike<number>);
  const aux = new Float64Array(v.length);
  let cuenta = 0;
  const ordenar = (lo: number, hi: number) => {
    if (hi - lo < 2) return;
    const mid = lo + Math.floor((hi - lo) / 2);
    ordenar(lo, mid);
    ordenar(mid, hi);
    let i = lo;
    let j = mid;
    let k = lo;
    while (i < mid && j < hi) {
      cuenta += 1;
      aux[k++] = v[i]! <= v[j]! ? v[i++]! : v[j++]!;
    }
    while (i < mid) aux[k++] = v[i++]!;
    while (j < hi) aux[k++] = v[j++]!;
    v.set(aux.subarray(lo, hi), lo);
  };
  ordenar(0, v.length);
  return cuenta;
}

function desmezclar(s: readonly number[]): number[] {
  if (s.length < 2) return [...s];
  const pares = s.filter((_, k) => k % 2 === 0);
  const nones = s.filter((_, k) => k % 2 === 1);
  const impar = s.length % 2 === 1;
  const izq = impar ? nones : pares;
  const der = impar ? pares : nones;
  return [...desmezclar(izq), ...desmezclar(der)];
}

export const peorEntradaMezcla = (n: number) => desmezclar(ascendente(n));

export const maximoMezcla = (n: number) =>
  comparacionesMezcla(peorEntradaMezcla(n));

export function comparacionesInsercion(a: readonly number[]) {
  const v = [...a];
  let cuenta = 0;
  for (let i = 1; i < v.length; i += 1) {
    const clave = v[i]!;
    let j = i - 1;
    while (j >= 0) {
      cuenta += 1;
      if (v[j]! <= clave) break;
      v[j + 1] = v[j]!;
      j -= 1;
    }
    v[j + 1] = clave;
  }
  return cuenta;
}

function azar(semilla: number) {
  let s = semilla >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export interface FilaPiso {
  n: number;
  ordenes: string;
  minimo: number;
  mezcla: number;
  insercion: number;
}

export function filaPiso(n: number): FilaPiso {
  const f = factorial(n);
  const cifras = f.toString().length;
  return {
    n,
    ordenes: cifras <= 9 ? conEspacios(f) : `${cifras} cifras`,
    minimo: minimoComparaciones(n),
    mezcla: maximoMezcla(n),
    insercion: comparacionesInsercion(ascendente(n).reverse()),
  };
}

export interface PasoTabla extends PasoDeEscena {
  filas: readonly FilaPiso[];
  hasta: number;
}

const FILAS_DE_LA_TABLA = [3, 4, 5, 8, 10, 100, 1000];

export function trazarTabla(extra: readonly number[] = []): PasoTabla[] {
  const ns = [...new Set([...FILAS_DE_LA_TABLA, ...extra])].sort(
    (x, y) => x - y,
  );
  const filas = ns.map(filaPiso);
  return filas.map((f, k) => {
    const distancia = f.mezcla - f.minimo;
    const remate =
      k === filas.length - 1
        ? " Merge sort casi toca el piso; la inserción va muy por encima."
        : "";
    return {
      filas,
      hasta: k + 1,
      texto: `${f.n} valores: ${f.ordenes.includes("cifras") ? `un número de ${f.ordenes}` : `${f.ordenes} órdenes`}. Nadie baja de ${f.minimo}. Merge sort hace ${f.mezcla}${distancia === 0 ? ": justo el piso" : `: ${distancia} más`}.${remate}`,
      ...(f.n === 5
        ? {
            pregunta: {
              texto: `Con 5 valores hay ${f.ordenes} órdenes, y 2 elevado a 6 es ${2 ** 6}. ¿Cuántas comparaciones hacen falta como mínimo?`,
              opciones: ["6", "7", "8"],
              respuesta: "7",
              pista: "Busca la primera potencia de 2 que alcanza para 120.",
            },
          }
        : {}),
    };
  });
}

export interface PasoDoblar extends PasoDeEscena {
  n: number;
  h: number;
  capacidad: string;
  ordenes: string;
  minimo: number;
  techo: number;
}

export function trazarDoblar(n: number): PasoDoblar[] {
  const minimo = minimoComparaciones(n);
  const f = factorial(n);
  const ordenes = conEspacios(f);
  const techo = log2Factorial(n);
  return rango(minimo + 1).map((h) => {
    const cap = 2n ** BigInt(h);
    const capacidad = conEspacios(cap);
    const basta = cap >= f;
    const paso: PasoDoblar = {
      n,
      h,
      capacidad,
      ordenes,
      minimo,
      techo,
      texto: basta
        ? `h = ${h}: caben ${capacidad} hojas y hacen falta ${ordenes}. Es la primera altura que alcanza: el mínimo es ${h}.`
        : h === 0
          ? `Sin comparar, h = 0: el árbol es una sola hoja. Hacen falta ${ordenes}.`
          : `h = ${h}: cada comparación duplica las hojas posibles. Caben ${capacidad}, y hacen falta ${ordenes}.`,
    };
    if (h === minimo - 1)
      paso.pregunta = {
        texto: `${h === 0 ? "Sin comparar cabe 1 hoja" : `Con ${h} ${h === 1 ? "comparación caben" : "comparaciones caben"} ${capacidad} hojas`} y hay ${ordenes} órdenes. ¿Basta?`,
        opciones: ["Sí", "No"],
        respuesta: "No",
        pista: "Cada orden necesita su propia hoja.",
      };
    return paso;
  });
}

export interface PasoFactores extends PasoDeEscena {
  n: number;
  factores: readonly number[];
  grandes: number;
  fase: "todos" | "mitad" | "recorta" | "logaritmo" | "crece";
  real: number;
  cota: number;
}

const decimal = (v: number) =>
  v.toLocaleString("es", { maximumFractionDigits: 1 });

export function trazarFactores(n: number): PasoFactores[] {
  const factores = ascendente(n).reverse();
  const grandes = factores.filter((f) => f >= n / 2).length;
  const mitad = n / 2;
  const real = log2Factorial(n);
  const cota = mitad * Math.log2(mitad);
  const base = { n, factores, grandes, real, cota };
  const pista = decimal(mitad);
  return [
    {
      ...base,
      fase: "todos",
      texto: `${n}! multiplica ${n} factores: ${n}, ${n - 1}, ${n - 2}, … hasta 1. Cada barra es uno.`,
      pregunta: {
        texto: `¿Cuántos de esos ${n} factores valen al menos ${pista}?`,
        opciones: [...new Set([grandes - 1, grandes, grandes + 1])].map(String),
        respuesta: String(grandes),
        pista: `Cuenta las barras desde ${n} hacia abajo hasta ${Math.ceil(mitad)}.`,
      },
    },
    {
      ...base,
      fase: "mitad",
      texto: `Son ${grandes}: al menos la mitad de los factores llega a la línea de ${pista}.`,
    },
    {
      ...base,
      fase: "recorta",
      texto: `Quita los factores pequeños y recorta los grandes a ${pista}. El producto solo puede bajar, así que n! ≥ (n/2) elevado a n/2.`,
    },
    {
      ...base,
      fase: "logaritmo",
      texto: `Con logaritmos: log₂(${n}!) ≥ (n/2) · log₂(n/2) = ${decimal(cota)}. El valor real es ${decimal(real)}.`,
    },
    {
      ...base,
      fase: "crece",
      texto: `Y (n/2) · log₂(n/2) crece como n log n. Por eso el piso tampoco es una curiosidad de n pequeños: crece como n log n.`,
    },
  ];
}

export interface PasoPromesa extends PasoDeEscena {
  fase: "afirma" | "veredicto" | "precio";
  n: number;
  piso: number;
  marca?: number | undefined;
  peor: boolean;
  compara: boolean;
  puede: boolean;
}

interface Promesa {
  afirma: string;
  marca: number;
  peor: boolean;
  compara: boolean;
  puede: boolean;
  porque: string;
  pista: string;
}

const PUEDE = "Puede ser";
const IMPOSIBLE = "Imposible";

function mirarYOrdenar(a: readonly number[]) {
  let cuenta = 0;
  for (let i = 0; i + 1 < a.length; i += 1) {
    cuenta += 1;
    if (a[i]! > a[i + 1]!) return cuenta + comparacionesMezcla(a);
  }
  return cuenta;
}

const pasosDePromesa = (n: number, piso: number, p: Promesa): PasoPromesa[] => {
  const comun = {
    n,
    piso,
    peor: p.peor,
    compara: p.compara,
    puede: p.puede,
  };
  return [
    {
      ...comun,
      fase: "afirma",
      texto: p.afirma,
      pregunta: {
        texto: `«${p.afirma}» ¿Puede ser cierto?`,
        opciones: [PUEDE, IMPOSIBLE],
        respuesta: p.puede ? PUEDE : IMPOSIBLE,
        pista: p.pista,
      },
    },
    { ...comun, fase: "veredicto", marca: p.marca, texto: p.porque },
  ];
};

function promesaPropia(n: number, c: number): Promesa {
  const piso = minimoComparaciones(n);
  const mezcla = maximoMezcla(n);
  return {
    afirma: `Ordena cualquier array de ${conEspacios(n)} valores con ${conEspacios(c)} comparaciones como máximo, solo comparando.`,
    marca: c,
    peor: true,
    compara: true,
    puede: c >= piso,
    pista: `El mínimo con ${conEspacios(n)} valores es ${conEspacios(piso)}.`,
    porque:
      c < piso
        ? `Imposible: con ${conEspacios(c)} comparaciones caben menos hojas que órdenes. El mínimo es ${conEspacios(piso)}.`
        : c >= mezcla
          ? `Posible: merge sort ya lo cumple, con ${conEspacios(mezcla)}.`
          : `La cota no lo prohíbe, pero merge sort hace ${conEspacios(mezcla)}: haría falta un algoritmo más fino que merge sort.`,
  };
}

export function trazarPromesas(propia?: {
  n: number;
  comparaciones: number;
}): PasoPromesa[] {
  if (propia) {
    const { n, comparaciones } = propia;
    return pasosDePromesa(
      n,
      minimoComparaciones(n),
      promesaPropia(n, comparaciones),
    );
  }
  const n = 1000;
  const piso = minimoComparaciones(n);
  const mezcla = maximoMezcla(n);
  const ordenado = ascendente(n);
  const mirando = mirarYOrdenar(ordenado);
  const mirandoPeor = mirarYOrdenar(peorEntradaMezcla(n));
  const dados = azar(7);
  const alAzar = ascendente(n)
    .map((v) => [dados(), v] as const)
    .sort((x, y) => x[0] - y[0])
    .map((x) => x[1]);
  const inserciónAzar = comparacionesInsercion(alAzar);
  const mil = conEspacios(n);
  const pasos = [
    {
      afirma: `Ordena cualquier array de ${mil} valores con 5000 comparaciones como máximo, solo comparando.`,
      marca: 5000,
      peor: true,
      compara: true,
      puede: false,
      pista: "Habla de cualquier array y solo compara: el piso aplica.",
      porque: `Imposible. Habla del peor caso, solo compara y promete menos que el mínimo, ${conEspacios(piso)}.`,
    },
    {
      afirma: `Merge sort ordena cualquier array de ${mil} valores con ${conEspacios(mezcla)} comparaciones.`,
      marca: mezcla,
      peor: true,
      compara: true,
      puede: true,
      pista: "Compara el número con el mínimo de la tabla.",
      porque: `Medido en su peor entrada: ${conEspacios(mezcla)}. Está por encima del piso.`,
    },
    {
      afirma: `La inserción ordena ${mil} valores ya ordenados con ${mirando} comparaciones.`,
      marca: comparacionesInsercion(ordenado),
      peor: false,
      compara: true,
      puede: true,
      pista: "¿Habla de todas las entradas o de una?",
      porque: `Medido: ${comparacionesInsercion(ordenado)}. Baja del piso sin contradecirlo: habla de una entrada, y el piso habla del peor caso.`,
    },
    {
      afirma: `Primero mira si ya está ordenado, y si no usa merge sort. Con un array ya ordenado hace ${mirando} comparaciones.`,
      marca: mirando,
      peor: false,
      compara: true,
      puede: true,
      pista: "Otra vez: ¿una entrada, o todas?",
      porque: `Medido: ${mirando}. Con la peor entrada de merge sort hace ${conEspacios(mirandoPeor)}, por encima del piso.`,
    },
    {
      afirma: `Ordena ${mil} edades sin hacer ni una comparación.`,
      marca: 0,
      peor: true,
      compara: false,
      puede: true,
      pista:
        "El piso solo vale si la información llega en respuestas de sí o no.",
      porque: `Cero comparaciones, y es posible: usa la edad como índice, no compara. Por eso «ningún algoritmo ordena en tiempo lineal» es falso sin el «por comparaciones». Lo verás enseguida.`,
    },
  ].flatMap((p) => pasosDePromesa(n, piso, p));
  pasos.push({
    n,
    piso,
    marca: inserciónAzar,
    peor: false,
    compara: true,
    puede: true,
    fase: "precio",
    texto: `Y el piso no es el precio de todos: la inserción con ${mil} valores al azar hizo ${conEspacios(inserciónAzar)} comparaciones, muy por encima.`,
  });
  return pasos;
}

export function ordenarConteo(a: ArrayLike<number>, k: number) {
  const c = new Int32Array(k + 1);
  let pasos = 0;
  for (let i = 0; i < a.length; i += 1) {
    c[a[i]!]! += 1;
    pasos += 1;
  }
  let suma = 0;
  for (let v = 0; v <= k; v += 1) {
    const cuantos = c[v]!;
    c[v] = suma;
    suma += cuantos;
    pasos += 1;
  }
  const r = new Float64Array(a.length);
  for (let i = 0; i < a.length; i += 1) {
    const x = a[i]!;
    r[c[x]!] = x;
    c[x]! += 1;
    pasos += 1;
  }
  return { r, pasos };
}

export function radix256(a: Uint32Array) {
  let v = Uint32Array.from(a);
  let pasos = 0;
  for (let p = 0; p < 4; p += 1) {
    const corrimiento = p * 8;
    const byte = (x: number) => (x >>> corrimiento) & 255;
    const inicio = new Int32Array(256);
    for (let i = 0; i < v.length; i += 1) {
      inicio[byte(v[i]!)]! += 1;
      pasos += 1;
    }
    let suma = 0;
    for (let b = 0; b < 256; b += 1) {
      const cuantos = inicio[b]!;
      inicio[b] = suma;
      suma += cuantos;
      pasos += 1;
    }
    const r = new Uint32Array(v.length);
    for (let i = 0; i < v.length; i += 1) {
      const b = byte(v[i]!);
      r[inicio[b]!] = v[i]!;
      inicio[b]! += 1;
      pasos += 1;
    }
    v = r;
  }
  return { r: v, pasos };
}

export interface FilaPrecio {
  marca: number;
  lineal: number;
  mezcla: number;
}

export interface PasoPrecio extends PasoDeEscena {
  filas: readonly FilaPrecio[];
  hasta: number;
}

const KS = [10, 100, 1000, 10_000, 100_000, 1_000_000];

export function medirPrecio(n: number): FilaPrecio[] {
  return KS.map((k) => {
    const dados = azar(k + n);
    const claves = Int32Array.from({ length: n }, () =>
      Math.floor(dados() * (k + 1)),
    );
    return {
      marca: k,
      lineal: ordenarConteo(claves, k).pasos,
      mezcla: comparacionesMezcla(claves),
    };
  });
}

export function trazarPrecio(n: number): PasoPrecio[] {
  const filas = medirPrecio(n);
  const cruce = filas.findIndex((f) => f.lineal > f.mezcla);
  const preguntaEn = cruce >= 0 ? cruce : filas.length - 1;
  return filas.map((f, k) => {
    const ganador = f.lineal < f.mezcla ? "Conteo" : "Merge sort";
    const paso: PasoPrecio = {
      filas,
      hasta: k + 1,
      texto: `k = ${conEspacios(f.marca)}: el conteo da ${conEspacios(f.lineal)} pasos y merge sort hace ${conEspacios(f.mezcla)} comparaciones. ${k === filas.length - 1 ? "Con k = mil millones harían falta mil millones de casillas: aquí ni se puede medir." : `Gana ${ganador === "Conteo" ? "el conteo" : "merge sort"}.`}`,
    };
    if (k === preguntaEn)
      paso.pregunta = {
        texto: `Con ${conEspacios(n)} valores y k = ${conEspacios(f.marca)}, ¿quién hará menos?`,
        opciones: ["Conteo", "Merge sort"],
        respuesta: ganador,
        pista:
          "El conteo recorre las k + 1 claves aunque casi todas estén vacías.",
      };
    return paso;
  });
}

const NS_RADIX = [1000, 10_000, 100_000, 1_000_000];

export function medirRadix(): FilaPrecio[] {
  return NS_RADIX.map((n) => {
    const dados = azar(n);
    const claves = Uint32Array.from({ length: n }, () =>
      Math.floor(dados() * 4294967296),
    );
    return {
      marca: n,
      lineal: radix256(claves).pasos,
      mezcla: comparacionesMezcla(claves),
    };
  });
}

export function trazarRadix(filas: readonly FilaPrecio[]): PasoPrecio[] {
  return filas.map((f, k) => ({
    filas,
    hasta: k + 1,
    texto: `n = ${conEspacios(f.marca)}: dígitos da ${conEspacios(f.lineal)} pasos y merge sort hace ${conEspacios(f.mezcla)} comparaciones.`,
    ...(k === 0
      ? {
          pregunta: {
            texto: `Enteros de 32 bits en base 256: ¿cuántas pasadas hacen falta?`,
            opciones: ["2", "4", "32"],
            respuesta: "4",
            pista: "Cada cifra en base 256 guarda 8 bits.",
          },
        }
      : {}),
  }));
}

export interface Ficha {
  id: number;
  clave: number;
  nota: string;
}

export type Colocacion = "izquierda" | "derecha" | "desde-conteos";

export interface PasoConteo extends PasoDeEscena {
  fase: "inicio" | "cuenta" | "acumula" | "coloca" | "fin";
  a: readonly Ficha[];
  k: number;
  c: readonly number[];
  inicio: readonly (number | null)[];
  r: readonly (Ficha | null)[];
  i?: number | undefined;
  v?: number | undefined;
  destino?: number | undefined;
  oculta?: number | undefined;
  suma: number;
  pasos: number;
}

const NOTAS = "abcdefghij";

export function fichasDe(claves: readonly number[]): Ficha[] {
  const vistas = new Map<number, number>();
  return claves.map((clave, id) => {
    const v = vistas.get(clave) ?? 0;
    vistas.set(clave, v + 1);
    return { id, clave, nota: NOTAS[v]! };
  });
}

export function trazarConteo(
  claves: readonly number[],
  colocacion: Colocacion = "izquierda",
  preguntar = false,
): PasoConteo[] {
  const a = fichasDe(claves);
  const n = a.length;
  const k = Math.max(...claves);
  const c = Array.from({ length: k + 1 }, () => 0);
  const inicio: (number | null)[] = c.map(() => null);
  const r: (Ficha | null)[] = a.map(() => null);
  const pasos: PasoConteo[] = [];
  let cuenta = 0;
  let suma = 0;
  const foto = (
    fase: PasoConteo["fase"],
    texto: string,
    extra: Partial<PasoConteo> = {},
  ) =>
    pasos.push({
      fase,
      a,
      k,
      c: [...c],
      inicio: [...inicio],
      r: [...r],
      suma,
      pasos: cuenta,
      texto,
      ...extra,
    });

  foto(
    "inicio",
    `Claves de 0 a ${k}: una casilla por clave. Tres pasadas y ni una comparación entre valores.`,
  );
  a.forEach((f, i) => {
    c[f.clave]! += 1;
    cuenta += 1;
    foto(
      "cuenta",
      `a[${i}] = ${f.clave}: c[${f.clave}] sube a ${c[f.clave]}.`,
      {
        i,
        v: f.clave,
      },
    );
  });

  if (colocacion === "desde-conteos") {
    let p = 0;
    for (let v = 0; v <= k; v += 1) {
      if (c[v] === 0) continue;
      for (let t = 0; t < c[v]!; t += 1) {
        r[p] = { id: -1 - p, clave: v, nota: "" };
        p += 1;
        cuenta += 1;
      }
      foto(
        "coloca",
        `Escribe ${c[v]} ${c[v] === 1 ? "vez" : "veces"} el ${v}.`,
        {
          v,
        },
      );
    }
    foto(
      "fin",
      "Las claves salieron bien, pero son copias: las notas se perdieron. Con personas y edades, sabrías las edades y no de quién es cada una.",
    );
    return pasos;
  }

  const preguntaEn = Math.min(2, k);
  for (let v = 0; v <= k; v += 1) {
    if (preguntar && v === preguntaEn)
      foto("acumula", `Pasa a la clave ${v}.`, {
        v,
        pregunta: {
          texto: `¿En qué posición de r empieza la clave ${v}?`,
          opciones: [...new Set([suma, suma + c[v]!, v])]
            .sort((x, y) => x - y)
            .map(String),
          respuesta: String(suma),
          pista: "Empieza justo después de todos los valores con clave menor.",
        },
      });
    inicio[v] = suma;
    suma += c[v]!;
    cuenta += 1;
    foto(
      "acumula",
      `inicio[${v}] = ${inicio[v]}: antes de esta clave van ${inicio[v]} valores. La suma sube a ${suma}.`,
      { v },
    );
  }

  const izquierda = colocacion === "izquierda";
  const orden = izquierda ? rango(n) : rango(n).reverse();
  const yaVistas = new Set<number>();
  let preguntada = false;
  for (const i of orden) {
    const f = a[i]!;
    const destino = inicio[f.clave]!;
    if (preguntar && !preguntada && yaVistas.has(f.clave)) {
      preguntada = true;
      foto("coloca", `Toca a[${i}] = ${f.clave}.`, {
        i,
        v: f.clave,
        oculta: f.clave,
        pregunta: {
          texto: `Ya se colocó un ${f.clave} antes. ¿En qué posición de r cae este?`,
          opciones: [...new Set([destino - 1, destino, destino + 1])].map(
            String,
          ),
          respuesta: String(destino),
          pista: `Cada vez que se coloca un ${f.clave}, su inicio avanza 1.`,
        },
      });
    }
    yaVistas.add(f.clave);
    r[destino] = f;
    inicio[f.clave]! += 1;
    cuenta += 1;
    foto(
      "coloca",
      `a[${i}] = ${f.clave} va a r[${destino}], e inicio[${f.clave}] avanza a ${inicio[f.clave]}.`,
      { i, v: f.clave, destino },
    );
  }

  const repetida = c.findIndex((x) => x > 1);
  const salida = r
    .filter((f) => f?.clave === repetida)
    .map((f) => `${f!.clave}${f!.nota}`)
    .join(", ");
  const cierre =
    repetida < 0
      ? "Prueba con valores repetidos para ver en qué orden salen los iguales."
      : izquierda
        ? `Los iguales salieron como entraron: ${salida}. Eso es ser estable.`
        : `Los iguales salieron al revés: ${salida}. Ya no es estable.`;
  foto(
    "fin",
    `r está ordenado en ${cuenta} pasos: ${n} + ${k + 1} + ${n}. ${cierre}`,
  );
  return pasos;
}

export type Variante = "menos" | "mas" | "inestable";

const CIFRAS = ["unidades", "decenas", "centenas"];

export const digitoDe = (v: number, p: number) => Math.floor(v / 10 ** p) % 10;

export interface PasoDigitos extends PasoDeEscena {
  fase: "inicio" | "reparte" | "recoge" | "fin";
  valores: readonly number[];
  d: number;
  p: number;
  pasada: number;
  fila: readonly number[];
  cubetas: readonly (readonly number[])[];
  invariante: boolean;
  ordenado: boolean;
  pasos: number;
}

const ordenadoPor = (claves: readonly number[]) =>
  claves.every((v, k) => k === 0 || claves[k - 1]! <= v);

export function trazarDigitos(
  valores: readonly number[],
  variante: Variante,
): PasoDigitos[] {
  const n = valores.length;
  const d = String(Math.max(...valores)).length;
  const secuencia = variante === "mas" ? rango(d).reverse() : rango(d);
  let fila = rango(n);
  let cuenta = 0;
  const vacias = rango(10).map(() => [] as number[]);
  const pasos: PasoDigitos[] = [];
  const foto = (
    fase: PasoDigitos["fase"],
    pasada: number,
    p: number,
    cubetas: readonly (readonly number[])[],
    texto: string,
  ) => {
    const claves = fila.map((id) => valores[id]!);
    const ultimas = claves.map((v) => v % 10 ** pasada);
    pasos.push({
      fase,
      valores,
      d,
      p,
      pasada,
      fila: [...fila],
      cubetas,
      invariante: ordenadoPor(ultimas),
      ordenado: ordenadoPor(claves),
      pasos: cuenta,
      texto,
    });
  };

  foto(
    "inicio",
    0,
    secuencia[0]!,
    vacias,
    d === 1
      ? "Una sola cifra: una pasada basta."
      : variante === "mas"
        ? "Esta versión empieza por la cifra que más importa."
        : variante === "inestable"
          ? "Esta versión saca cada cubeta al revés: pierde el orden de los que empatan."
          : `${d} cifras: una pasada por cifra, empezando por las ${CIFRAS[0]}.`,
  );

  secuencia.forEach((p, t) => {
    if (variante === "menos" && t === d - 1 && d > 1) {
      const par = fila.flatMap((x, j) =>
        fila
          .slice(j + 1)
          .filter(
            (y) =>
              digitoDe(valores[x]!, p) === digitoDe(valores[y]!, p) &&
              valores[x] !== valores[y],
          )
          .map((y) => [valores[x]!, valores[y]!] as const),
      )[0];
      if (par) {
        pasos.at(-1)!.pregunta = {
          texto: `${par[0]} y ${par[1]} tienen la misma cifra en las ${CIFRAS[p] ?? "cifras altas"}. Tras la pasada, ¿cuál queda antes?`,
          opciones: [...par].sort((x, y) => x - y).map(String),
          respuesta: String(par[0]),
          pista: "Si empatan, la pasada estable conserva el orden que traían.",
        };
      }
    }
    const cubetas = rango(10).map(() => [] as number[]);
    for (const id of fila) cubetas[digitoDe(valores[id]!, p)]!.push(id);
    cuenta += n + 10;
    const nombre = CIFRAS[p] ?? `cifras ${p}`;
    fila = [];
    foto(
      "reparte",
      t,
      p,
      cubetas,
      `Pasada ${t + 1}: cada número cae en la cubeta de sus ${nombre}.`,
    );
    fila = cubetas.flatMap((b) =>
      variante === "inestable" ? [...b].reverse() : b,
    );
    cuenta += n;
    foto(
      "recoge",
      t + 1,
      p,
      vacias,
      variante === "menos"
        ? `Recoge de la cubeta 0 a la 9, cada una en el orden en que entró. Ya está ordenado por sus últimas ${conAcuerdo(t + 1, "cifra", "cifras")}.`
        : variante === "mas"
          ? `Recoge las cubetas. Esta pasada manda sobre todas las anteriores.`
          : `Recoge cada cubeta al revés: los que empatan cambian de lugar.`,
    );
  });

  const lista = fila.map((id) => valores[id]).join(", ");
  const ordenado = ordenadoPor(fila.map((id) => valores[id]!));
  foto(
    "fin",
    d,
    secuencia.at(-1)!,
    vacias,
    ordenado
      ? `Resultado: ${lista}. Ordenado, en ${cuenta} pasos: ${d} · (2 · ${n} + 10).`
      : variante === "mas"
        ? `Resultado: ${lista}. No está ordenado: la última pasada mandó sobre las unidades y deshizo las centenas.`
        : `Resultado: ${lista}. No está ordenado: cada pasada deshizo lo que ganó la anterior.`,
  );
  return pasos;
}
