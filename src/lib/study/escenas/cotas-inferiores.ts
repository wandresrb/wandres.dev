import type { PasoDeEscena } from "./alg-pregunta";

export function minimoPreguntas(R: number, k: number) {
  let q = 0;
  for (let h = 1; h < R; h *= k) q += 1;
  return q;
}

const opcionesDe = (...v: number[]) =>
  [...new Set(v.filter((x) => x >= 1))].sort((a, b) => a - b).map(String);

export function busquedaBinaria(a: readonly number[], t: number) {
  let [lo, hi, comparaciones] = [0, a.length - 1, 0];
  while (lo <= hi) {
    const mid = Math.floor((lo + hi) / 2);
    comparaciones += 1;
    if (a[mid] === t) return { pos: mid, comparaciones };
    if (a[mid]! < t) lo = mid + 1;
    else hi = mid - 1;
  }
  return { pos: -1, comparaciones };
}

const pares = (n: number) => Array.from({ length: n }, (_, i) => 2 * i + 2);

export function peorBinaria(n: number) {
  const a = pares(n);
  let peor = 0;
  for (let t = 1; t <= 2 * n + 1; t += 1)
    peor = Math.max(peor, busquedaBinaria(a, t).comparaciones);
  return peor;
}

export function peorLineal(n: number) {
  const a = pares(n);
  let comparaciones = 0;
  for (const v of a) {
    comparaciones += 1;
    if (v === 1) break;
  }
  return comparaciones;
}

export interface PasoBrecha extends PasoDeEscena {
  n: number;
  fase: "lineal" | "binaria" | "pregunta" | "cota" | "cerrado";
  lineal: number;
  binaria?: number | undefined;
  cota?: number | undefined;
}

export function trazarBrecha(n: number): PasoBrecha[] {
  const lineal = peorLineal(n);
  const binaria = peorBinaria(n);
  const cota = minimoPreguntas(n + 1, 2);
  return [
    {
      n,
      fase: "lineal",
      lineal,
      texto: `Buscar en ${n} valores ordenados mirándolos uno por uno: ${lineal} comparaciones en el peor caso. Eso es lo que cuesta este algoritmo.`,
    },
    {
      n,
      fase: "binaria",
      lineal,
      binaria,
      texto: `La búsqueda binaria, medida sobre todos los valores posibles: ${binaria}. Otro algoritmo, otro costo.`,
    },
    {
      n,
      fase: "pregunta",
      lineal,
      binaria,
      texto:
        "Eso solo lo decide una cota del problema, y esta se puede demostrar.",
      pregunta: {
        texto: `¿Alguien podría inventar una forma de buscar con menos de ${binaria} comparaciones de sí o no?`,
        opciones: ["Quizá, falta ingenio", "No, y se puede demostrar"],
        respuesta: "No, y se puede demostrar",
        pista:
          "Piensa en cuántas respuestas distintas debe poder dar la búsqueda.",
      },
    },
    {
      n,
      fase: "cota",
      lineal,
      binaria,
      cota,
      texto: `Esta marca habla del problema: ningún algoritmo baja de ${cota}. Dentro de un momento verás por qué.`,
    },
    {
      n,
      fase: "cerrado",
      lineal,
      binaria,
      cota,
      texto:
        binaria === cota
          ? `Las dos marcas se tocan en ${cota}: la búsqueda binaria es óptima y el tema queda cerrado.`
          : `Quedan separadas: ${cota} contra ${binaria}.`,
    },
  ];
}

export function repartir(R: number, hojas: number) {
  const reparto = Array.from({ length: hojas }, () => 0);
  for (let r = 0; r < R; r += 1) reparto[Math.floor((r * hojas) / R)]! += 1;
  return reparto;
}

export interface PasoHojas extends PasoDeEscena {
  R: number;
  k: number;
  q: number;
  hojas: number;
  reparto: readonly number[];
  choques: number;
  minimo: number;
  medido?: number | undefined;
}

export function trazarHojas(
  R: number,
  k: number,
  medido?: number,
): PasoHojas[] {
  const minimo = minimoPreguntas(R, k);
  const pasos: PasoHojas[] = [];
  for (let q = 0; q <= minimo; q += 1) {
    const hojas = k ** q;
    const reparto = repartir(R, hojas);
    const choques = reparto.filter((c) => c > 1).length;
    const base = `${q} ${q === 1 ? "pregunta" : "preguntas"} de ${k} respuestas: ${hojas} ${hojas === 1 ? "historia" : "historias"} para ${R} resultados.`;
    const cierre =
      choques > 0
        ? `En ${choques} ${choques === 1 ? "hoja caen" : "hojas caen"} varios resultados. El algoritmo daría la misma salida y fallaría en alguno.`
        : medido === undefined
          ? `Cada resultado tiene su hoja. Menos de ${q} no alcanza, sea cual sea el algoritmo.`
          : `Cada resultado tiene su hoja. Medida, la búsqueda binaria hace ${medido}: alcanza la cota.`;
    pasos.push({
      R,
      k,
      q,
      hojas,
      reparto,
      choques,
      minimo,
      medido,
      texto: `${base} ${cierre}`,
      ...(q === 0
        ? {
            pregunta: {
              texto: `Cada pregunta tiene ${k} respuestas y hay ${R} resultados. ¿Cuántas preguntas hacen falta como mínimo?`,
              opciones: opcionesDe(minimo - 1, minimo, minimo + 1),
              respuesta: String(minimo),
              pista: `Multiplica por ${k} hasta llegar a ${R} o pasarlo.`,
            },
          }
        : {}),
    });
  }
  return pasos;
}

export interface PasoConsulta extends PasoDeEscena {
  x: number;
  fase: "inicio" | "pregunta" | "hoja";
  m?: number | undefined;
  camino: readonly ("sí" | "no")[];
  q: number;
}

export function trazarConsulta(x: number): PasoConsulta[] {
  const pasos: PasoConsulta[] = [
    {
      x,
      fase: "inicio",
      camino: [],
      q: 0,
      texto: `El número está oculto. Solo se conoce preguntando, y cada pregunta cuesta 1.`,
    },
  ];
  let [lo, hi] = [0, 3];
  const camino: ("sí" | "no")[] = [];
  while (lo < hi) {
    const m = Math.floor((lo + hi) / 2);
    const si = x <= m;
    pasos.push({
      x,
      fase: "pregunta",
      m,
      camino: [...camino],
      q: camino.length + 1,
      texto: `¿x ≤ ${m}? Responde ${si ? "sí" : "no"}. Decidir qué preguntar después es gratis.`,
    });
    camino.push(si ? "sí" : "no");
    if (si) hi = m;
    else lo = m + 1;
  }
  pasos.push({
    x,
    fase: "hoja",
    camino: [...camino],
    q: camino.length,
    texto: `La historia «${camino.join(", ")}» lleva a la hoja ${lo}. Con ${camino.length} preguntas el resultado ya está decidido.`,
  });
  return pasos;
}

export interface PasoOrdenar extends PasoDeEscena {
  n: number;
  q: number;
  historias: number;
  ordenes: number;
  cota: number;
}

const factorial = (n: number) => {
  let f = 1;
  for (let k = 2; k <= n; k += 1) f *= k;
  return f;
};

export function trazarOrdenar(n: number): PasoOrdenar[] {
  const ordenes = factorial(n);
  const cota = minimoPreguntas(ordenes, 2);
  const pasos: PasoOrdenar[] = [];
  for (let q = 0; q <= cota; q += 1) {
    const historias = 2 ** q;
    pasos.push({
      n,
      q,
      historias,
      ordenes,
      cota,
      texto:
        q === cota
          ? `Con ${q} comparaciones por fin caben los ${ordenes} órdenes. Menos no alcanza, y eso es del orden de n log n.`
          : `${q} ${q === 1 ? "comparación" : "comparaciones"}: ${historias} ${q === 0 ? "historia" : "historias"}. Faltan órdenes por distinguir.`,
      ...(q === 0
        ? {
            pregunta: {
              texto: `Hay ${ordenes} formas de ordenar ${n} valores. ¿Cuántas comparaciones hacen falta como mínimo?`,
              opciones: opcionesDe(n - 1, cota, n * n),
              respuesta: String(cota),
              pista: "Cada comparación duplica las historias: 2, 4, 8…",
            },
          }
        : {}),
    });
  }
  return pasos;
}

function* permutaciones(n: number): Generator<number[]> {
  const a = Array.from({ length: n }, (_, i) => i);
  const c = Array.from({ length: n }, () => 0);
  yield [...a];
  let i = 0;
  while (i < n) {
    if (c[i]! < i) {
      const j = i % 2 === 0 ? 0 : c[i]!;
      [a[j], a[i]] = [a[i]!, a[j]!];
      yield [...a];
      c[i]! += 1;
      i = 0;
    } else {
      c[i] = 0;
      i += 1;
    }
  }
}

function comparacionesMerge(a: readonly number[]): {
  orden: number[];
  c: number;
} {
  if (a.length < 2) return { orden: [...a], c: 0 };
  const mitad = Math.floor(a.length / 2);
  const izq = comparacionesMerge(a.slice(0, mitad));
  const der = comparacionesMerge(a.slice(mitad));
  const orden: number[] = [];
  let [i, j, c] = [0, 0, izq.c + der.c];
  while (i < izq.orden.length && j < der.orden.length) {
    c += 1;
    if (izq.orden[i]! <= der.orden[j]!) orden.push(izq.orden[i++]!);
    else orden.push(der.orden[j++]!);
  }
  orden.push(...izq.orden.slice(i), ...der.orden.slice(j));
  return { orden, c };
}

function comparacionesHeap(entrada: readonly number[]) {
  const a = [...entrada];
  let c = 0;
  const hundir = (i0: number, fin: number) => {
    let i = i0;
    while (2 * i + 1 < fin) {
      let h = 2 * i + 1;
      if (h + 1 < fin) {
        c += 1;
        if (a[h + 1]! > a[h]!) h += 1;
      }
      c += 1;
      if (a[i]! >= a[h]!) return;
      [a[i], a[h]] = [a[h]!, a[i]!];
      i = h;
    }
  };
  for (let i = Math.floor(a.length / 2) - 1; i >= 0; i -= 1)
    hundir(i, a.length);
  for (let fin = a.length - 1; fin > 0; fin -= 1) {
    [a[0], a[fin]] = [a[fin]!, a[0]!];
    hundir(0, fin);
  }
  return c;
}

function operacionesConteo(a: readonly number[], k: number) {
  const cuenta = Array.from({ length: k }, () => 0);
  let operaciones = 0;
  for (const v of a) {
    cuenta[v]! += 1;
    operaciones += 1;
  }
  for (let v = 0; v < k; v += 1) operaciones += 1;
  return operaciones;
}

export interface Medida {
  n: number;
  cota: number;
  merge: number;
  heap: number;
  conteoComparaciones: number;
  conteoOperaciones: number;
}

export function medirModelo(n: number): Medida {
  let [merge, heap, conteoOperaciones] = [0, 0, 0];
  for (const p of permutaciones(n)) {
    merge = Math.max(merge, comparacionesMerge(p).c);
    heap = Math.max(heap, comparacionesHeap(p));
    conteoOperaciones = Math.max(conteoOperaciones, operacionesConteo(p, n));
  }
  return {
    n,
    cota: minimoPreguntas(factorial(n), 2),
    merge,
    heap,
    conteoComparaciones: 0,
    conteoOperaciones,
  };
}

export interface PasoModelo extends PasoDeEscena {
  medida: Medida;
  vistos: number;
}

export function trazarModelo(n: number): PasoModelo[] {
  const medida = medirModelo(n);
  const { cota, merge, heap, conteoOperaciones } = medida;
  return [
    {
      medida,
      vistos: 1,
      texto: `La cota para ${n} valores: ${cota} comparaciones. Todo ordenamiento que compare queda a la derecha de esta marca.`,
    },
    {
      medida,
      vistos: 2,
      texto: `Merge sort, medido en el peor de los ${n}! órdenes: ${merge}.`,
    },
    {
      medida,
      vistos: 3,
      texto: `Heapsort, medido igual: ${heap}. La misma cota no dice que rindan igual.`,
    },
    {
      medida,
      vistos: 3,
      texto: "Nunca pregunta si un valor es menor que otro.",
      pregunta: {
        texto: `El conteo usa cada valor como índice de un array. ¿Cuántas comparaciones entre valores hace?`,
        opciones: ["0", String(n), String(cota)],
        respuesta: "0",
        pista: "Nunca pregunta si un valor es menor que otro.",
      },
    },
    {
      medida,
      vistos: 4,
      texto: `El conteo: 0 comparaciones y ${conteoOperaciones} operaciones con índices. No rompe la cota: juega en otro modelo.`,
    },
  ];
}

export interface Respuesta {
  si: number;
  no: number;
  respuesta: "sí" | "no";
  lo: number;
  hi: number;
}

export function responderAdivina(lo: number, hi: number, m: number): Respuesta {
  const total = hi - lo + 1;
  const si = Math.max(0, Math.min(total, m - lo + 1));
  const no = total - si;
  return si >= no
    ? { si, no, respuesta: "sí", lo, hi: Math.min(hi, m) }
    : { si, no, respuesta: "no", lo: Math.max(lo, m + 1), hi };
}

export function rematarAdivina(lo: number, hi: number, dicho: number) {
  if (lo === hi && dicho === lo) return undefined;
  return dicho === lo ? hi : lo;
}

export interface PasoAdivina extends PasoDeEscena {
  n: number;
  lo: number;
  hi: number;
  m?: number | undefined;
  si?: number | undefined;
  no?: number | undefined;
  respuesta?: "sí" | "no" | undefined;
  q: number;
  cota: number;
  fase: "inicio" | "pregunta" | "responde" | "fin";
  dicho?: number | undefined;
  rival?: number | undefined;
}

export function trazarAdivina(
  n: number,
  preguntas: readonly number[],
  preguntarEn: readonly number[] = [],
): PasoAdivina[] {
  const cota = minimoPreguntas(n, 2);
  let [lo, hi, q] = [0, n - 1, 0];
  const pasos: PasoAdivina[] = [
    {
      n,
      lo,
      hi,
      q,
      cota,
      fase: "inicio",
      texto: `${n} candidatos vivos. El adversario no ha pensado ningún número.`,
    },
  ];
  for (const [i, m] of preguntas.entries()) {
    if (lo === hi) break;
    const r = responderAdivina(lo, hi, m);
    q += 1;
    const predice = preguntarEn.includes(i);
    pasos.push({
      n,
      lo,
      hi,
      m,
      q,
      cota,
      fase: "pregunta",
      texto: `Pregunta ${q}: ¿x ≤ ${m}?`,
      ...(predice
        ? {
            pregunta: {
              texto: `¿x ≤ ${m}? Cuenta los vivos de cada lado. ¿Qué responde el adversario?`,
              opciones: ["sí", "no"],
              respuesta: r.respuesta,
              pista: "Se queda con el lado más grande. En un empate dice sí.",
            },
          }
        : {}),
    });
    pasos.push({
      n,
      lo: r.lo,
      hi: r.hi,
      m,
      si: r.si,
      no: r.no,
      respuesta: r.respuesta,
      q,
      cota,
      fase: "responde",
      texto: `Quedarían ${r.si} si dice sí y ${r.no} si dice no. Responde ${r.respuesta}: ${r.hi - r.lo + 1} vivos.`,
    });
    lo = r.lo;
    hi = r.hi;
  }
  pasos.push({
    n,
    lo,
    hi,
    q,
    cota,
    fase: "fin",
    texto:
      lo === hi
        ? `Queda solo el ${lo}: ${q} preguntas. La mejor estrategia posible hace ${cota}.`
        : `Se acabaron las preguntas con ${hi - lo + 1} vivos: todavía no se puede responder.`,
  });
  return pasos;
}

export function trazarAntes(
  n: number,
  preguntas: readonly number[],
): PasoAdivina[] {
  const pasos = trazarAdivina(n, preguntas).slice(0, -1);
  const ultimo = pasos.at(-1)!;
  const { lo, hi } = ultimo;
  const base = { ...ultimo, fase: "fin" as const, m: undefined };
  const rival = rematarAdivina(lo, hi, lo);
  if (rival === undefined)
    return [
      ...pasos,
      {
        ...base,
        dicho: lo,
        texto: `Solo vive el ${lo}: aquí responder ya es seguro, porque ninguna otra entrada coincide con lo que oíste.`,
      },
    ];
  return [
    ...pasos,
    {
      ...base,
      si: undefined,
      no: undefined,
      respuesta: undefined,
      texto:
        "Sí puede: cualquier candidato vivo coincide con todo lo que respondió.",
      pregunta: {
        texto: `Quedan ${hi - lo + 1} vivos y paras aquí respondiendo ${lo}. ¿Puede el adversario demostrar que fallaste?`,
        opciones: ["Sí", "No"],
        respuesta: "Sí",
        pista: "Mira qué otro candidato coincide con todas las respuestas.",
      },
    },
    {
      ...base,
      dicho: lo,
      rival,
      texto: `Respondes ${lo}. El adversario dice: «era ${rival}». Todas sus respuestas coinciden con ${rival}, así que no mintió: quien falló fue tu algoritmo.`,
    },
  ];
}

export type Estrategia = "mitad" | "saltos" | "uno";

export function preguntasDe(n: number, e: Estrategia) {
  const preguntas: number[] = [];
  let [lo, hi] = [0, n - 1];
  while (lo < hi) {
    const vivos = hi - lo + 1;
    const mitad = lo + Math.ceil(vivos / 2) - 1;
    const m =
      e === "mitad" ? mitad : e === "uno" ? lo : vivos > 4 ? lo + 3 : mitad;
    preguntas.push(m);
    const r = responderAdivina(lo, hi, m);
    lo = r.lo;
    hi = r.hi;
  }
  return preguntas;
}

export const trazarEstrategia = (n: number, e: Estrategia) =>
  trazarAdivina(n, preguntasDe(n, e));

export function leerBits(
  n: number,
  leidos: readonly number[],
  dicesQueHay: boolean,
) {
  const sinLeer = Array.from({ length: n }, (_, i) => i).filter(
    (i) => !leidos.includes(i),
  );
  const entrada = Array.from({ length: n }, () => 0);
  if (sinLeer.length > 0 && !dicesQueHay) entrada[sinLeer[0]!] = 1;
  return {
    entrada,
    sinLeer: sinLeer.length,
    acierta: entrada.includes(1) === dicesQueHay,
  };
}

export type Lado = "izquierda" | "derecha" | "iguales";

export function pesar(
  vivas: readonly number[],
  izq: readonly number[],
  der: readonly number[],
  pesada?: number,
): { lado: Lado; vivas: number[] } {
  const L = vivas.filter((v) => izq.includes(v));
  const D = vivas.filter((v) => der.includes(v));
  const F = vivas.filter((v) => !izq.includes(v) && !der.includes(v));
  if (pesada !== undefined) {
    if (izq.includes(pesada)) return { lado: "izquierda", vivas: L };
    if (der.includes(pesada)) return { lado: "derecha", vivas: D };
    return { lado: "iguales", vivas: F };
  }
  const mayor = Math.max(L.length, D.length, F.length);
  if (F.length === mayor) return { lado: "iguales", vivas: F };
  return L.length === mayor
    ? { lado: "izquierda", vivas: L }
    : { lado: "derecha", vivas: D };
}

export interface PasoPesada extends PasoDeEscena {
  n: number;
  vivas: readonly number[];
  izq: readonly number[];
  der: readonly number[];
  lado?: Lado | undefined;
  q: number;
  cota: number;
  fase: "inicio" | "pone" | "pesa" | "fin";
}

const NOMBRE_LADO: Record<Lado, string> = {
  izquierda: "Baja el plato izquierdo",
  derecha: "Baja el plato derecho",
  iguales: "Los platos quedan iguales",
};

export function trazarPesadas(n: number, pesada: number): PasoPesada[] {
  const cota = minimoPreguntas(n, 3);
  let vivas = Array.from({ length: n }, (_, i) => i);
  let q = 0;
  const pasos: PasoPesada[] = [
    {
      n,
      vivas,
      izq: [],
      der: [],
      q,
      cota,
      fase: "inicio",
      texto: `${n} monedas sospechosas. La balanza tiene 3 respuestas, así que q pesadas distinguen 3^q casos.`,
      pregunta: {
        texto: `¿Cuántas pesadas pide la cuenta para ${n} monedas?`,
        opciones: opcionesDe(cota - 1, cota, cota + 1),
        respuesta: String(cota),
        pista: `Multiplica por 3 hasta llegar a ${n} o pasarlo.`,
      },
    },
  ];
  while (vivas.length > 1) {
    const g = Math.ceil(vivas.length / 3);
    const izq = vivas.slice(0, g);
    const der = vivas.slice(g, 2 * g);
    const resto = vivas.length - 2 * g;
    q += 1;
    pasos.push({
      n,
      vivas,
      izq,
      der,
      q,
      cota,
      fase: "pone",
      texto: `Pesada ${q}: ${g} contra ${g}, y ${resto} ${resto === 1 ? "queda" : "quedan"} fuera. Es lo más parejo que se puede.`,
    });
    const r = pesar(vivas, izq, der, pesada);
    pasos.push({
      n,
      vivas: r.vivas,
      izq,
      der,
      lado: r.lado,
      q,
      cota,
      fase: "pesa",
      texto: `${NOMBRE_LADO[r.lado]}: quedan ${r.vivas.length} ${r.vivas.length === 1 ? "sospechosa" : "sospechosas"}.`,
    });
    vivas = r.vivas;
  }
  pasos.push({
    n,
    vivas,
    izq: [],
    der: [],
    q,
    cota,
    fase: "fin",
    texto: `Es la moneda ${vivas[0]! + 1}, con ${q} ${q === 1 ? "pesada" : "pesadas"}. La cuenta pedía ${cota}: la cota se alcanza.`,
  });
  return pasos;
}

export type Estado = "N" | "G" | "P" | "GP";

export const ESTADOS: readonly Estado[] = ["N", "G", "P", "GP"];
export const LETRAS = "ABCDEFGHIJKL";

export interface Tablero {
  n: number;
  supera: readonly (readonly boolean[])[];
  gano: readonly boolean[];
  perdio: readonly boolean[];
  comparaciones: number;
}

export const tableroNuevo = (n: number): Tablero => ({
  n,
  supera: Array.from({ length: n }, () =>
    Array.from({ length: n }, () => false),
  ),
  gano: Array.from({ length: n }, () => false),
  perdio: Array.from({ length: n }, () => false),
  comparaciones: 0,
});

export const estadoDe = (t: Tablero, i: number): Estado =>
  t.gano[i] ? (t.perdio[i] ? "GP" : "G") : t.perdio[i] ? "P" : "N";

const VALOR: Record<Estado, number> = { N: 2, G: 1, P: 1, GP: 0 };

export const unidadesDe = (t: Tablero) =>
  Array.from({ length: t.n }, (_, i) => VALOR[estadoDe(t, i)]).reduce(
    (s, v) => s + v,
    -2,
  );

export const sinPerder = (t: Tablero) =>
  t.perdio.flatMap((p, i) => (p ? [] : [i]));

export const cotaMayorMenor = (n: number) => Math.ceil((3 * n) / 2) - 2;

function anotar(t: Tablero, ganador: number, perdedor: number): Tablero {
  const supera = t.supera.map((f) => [...f]);
  for (let x = 0; x < t.n; x += 1) {
    if (x !== ganador && !supera[x]![ganador]) continue;
    for (let y = 0; y < t.n; y += 1)
      if (y === perdedor || supera[perdedor]![y]) supera[x]![y] = true;
  }
  const gano = [...t.gano];
  const perdio = [...t.perdio];
  gano[ganador] = true;
  perdio[perdedor] = true;
  return {
    ...t,
    supera,
    gano,
    perdio,
    comparaciones: t.comparaciones + 1,
  };
}

export interface Jugada {
  tablero: Tablero;
  ganador: number;
  perdedor: number;
  concede: number;
  estados: readonly [Estado, Estado];
}

function jugar(t: Tablero, a: number, b: number, quiereA: boolean): Jugada {
  const ganaA = t.supera[a]![b] ? true : t.supera[b]![a] ? false : quiereA;
  const [ganador, perdedor] = ganaA ? [a, b] : [b, a];
  const tablero = anotar(t, ganador, perdedor);
  return {
    tablero,
    ganador,
    perdedor,
    concede: unidadesDe(t) - unidadesDe(tablero),
    estados: [estadoDe(t, a), estadoDe(t, b)],
  };
}

export const compararMayor = (t: Tablero, a: number, b: number) =>
  jugar(t, a, b, !t.perdio[a]);

function quiereGanar(ea: Estado, eb: Estado) {
  if (ea === "N") return eb === "G" ? false : true;
  if (eb === "N") return ea === "G";
  if (ea === "GP") return eb === "P" || eb === "GP";
  if (eb === "GP") return ea === "G";
  if (ea === "G" && eb === "P") return true;
  if (ea === "P" && eb === "G") return false;
  return true;
}

export const compararAmbos = (t: Tablero, a: number, b: number) =>
  jugar(t, a, b, quiereGanar(estadoDe(t, a), estadoDe(t, b)));

export function entradaCoherente(t: Tablero) {
  const debajo = t.supera.map((f) => f.filter(Boolean).length);
  const orden = debajo
    .map((d, i) => [d, i] as const)
    .sort((x, y) => x[0] - y[0] || x[1] - y[1]);
  const entrada = Array.from({ length: t.n }, () => 0);
  orden.forEach(([, i], rango) => {
    entrada[i] = rango + 1;
  });
  return entrada;
}

export interface PasoTorneo extends PasoDeEscena {
  a: readonly number[];
  perdio: readonly boolean[];
  mira: readonly number[];
  total: number;
  fase: "inicio" | "compara" | "fin";
}

export function trazarTorneo(a: readonly number[]): PasoTorneo[] {
  const perdio = a.map(() => false);
  let [mejor, total] = [0, 0];
  const pasos: PasoTorneo[] = [
    {
      a,
      perdio: [...perdio],
      mira: [],
      total,
      fase: "inicio",
      texto: `${a.length} valores que nunca han perdido. Mientras dos sigan así, cualquiera de los dos podría ser el mayor.`,
    },
  ];
  for (let i = 1; i < a.length; i += 1) {
    const predice = i === 1;
    if (predice)
      pasos.push({
        a,
        perdio: [...perdio],
        mira: [mejor, i],
        total,
        fase: "inicio",
        texto: "Una sola: el perdedor pasa de banda y el ganador no se mueve.",
        pregunta: {
          texto: `Se comparan ${a[mejor]} y ${a[i]}. ¿Cuántos valores pasan a «ya perdió»?`,
          opciones: ["0", "1", "2"],
          respuesta: "1",
          pista: "Una comparación tiene un ganador y un perdedor.",
        },
      });
    total += 1;
    const gana = a[i]! > a[mejor]! ? i : mejor;
    const pierde = gana === i ? mejor : i;
    perdio[pierde] = true;
    mejor = gana;
    pasos.push({
      a,
      perdio: [...perdio],
      mira: [gana, pierde],
      total,
      fase: "compara",
      texto: `${a[gana]} gana a ${a[pierde]}: un perdedor nuevo. Quedan ${perdio.filter((p) => !p).length} sin perder.`,
    });
  }
  pasos.push({
    a,
    perdio: [...perdio],
    mira: [mejor],
    total,
    fase: "fin",
    texto: `Solo ${a[mejor]} sigue sin perder: ${total} comparaciones, una por cada perdedor.`,
  });
  return pasos;
}

export interface Celda {
  responde: string;
  concede: number;
}

const celda = (responde: string, concede: number): Celda => ({
  responde,
  concede,
});

export const CELDAS: Record<Estado, Record<Estado, Celda>> = {
  N: {
    N: celda("cualquiera", 2),
    G: celda("gana G", 1),
    P: celda("gana N", 1),
    GP: celda("gana N", 1),
  },
  G: {
    N: celda("gana G", 1),
    G: celda("coherente", 1),
    P: celda("gana G", 0),
    GP: celda("gana G", 0),
  },
  P: {
    N: celda("gana N", 1),
    G: celda("gana G", 0),
    P: celda("coherente", 1),
    GP: celda("gana GP", 0),
  },
  GP: {
    N: celda("gana N", 1),
    G: celda("gana G", 0),
    P: celda("gana GP", 0),
    GP: celda("coherente", 0),
  },
};

export function compararSeparado(a: readonly number[]) {
  let c = 0;
  let mayor = 0;
  for (let i = 1; i < a.length; i += 1) {
    c += 1;
    if (a[i]! > a[mayor]!) mayor = i;
  }
  const resto = a.filter((_, i) => i !== mayor);
  for (let i = 1; i < resto.length; i += 1) c += 1;
  return c;
}

export interface PasoPareja extends PasoDeEscena {
  a: readonly number[];
  fase: "inicio" | "pareja" | "mayor" | "menor" | "cierra" | "fin";
  mira: readonly number[];
  mayor?: number | undefined;
  menor?: number | undefined;
  total: number;
  separado: number;
  cota: number;
}

export function trazarParejas(a: readonly number[]): PasoPareja[] {
  const separado = compararSeparado(a);
  const cota = cotaMayorMenor(a.length);
  let [mayor, menor] = [
    undefined as number | undefined,
    undefined as number | undefined,
  ];
  let total = 0;
  const pasos: PasoPareja[] = [];
  const foto = (
    fase: PasoPareja["fase"],
    mira: readonly number[],
    texto: string,
    extra: Partial<PasoPareja> = {},
  ) =>
    pasos.push({
      a,
      fase,
      mira,
      mayor,
      menor,
      total,
      separado,
      cota,
      texto,
      ...extra,
    });
  let i: number;
  if (a.length % 2 === 0) {
    total += 1;
    const primero = a[0]! <= a[1]!;
    mayor = primero ? a[1]! : a[0]!;
    menor = primero ? a[0]! : a[1]!;
    foto(
      "inicio",
      [0, 1],
      `Longitud par: la primera pareja, ${a[0]} y ${a[1]}, fija mayor = ${mayor} y menor = ${menor}.`,
    );
    foto("cierra", [0, 1], `Primera pareja lista: ${total} comparación.`);
    i = 2;
  } else {
    mayor = a[0]!;
    menor = a[0]!;
    foto(
      "inicio",
      [0],
      `Longitud impar: a[0] = ${a[0]} empieza como mayor y como menor, sin comparar.`,
    );
    i = 1;
  }
  let pareja = 0;
  while (i < a.length) {
    pareja += 1;
    const [x, y] = [a[i]!, a[i + 1]!];
    const [grande, chico] = x <= y ? [y, x] : [x, y];
    const predice = pareja === 1;
    foto(
      "pareja",
      [i, i + 1],
      `Nueva pareja: ${x} y ${y}.`,
      predice
        ? {
            pregunta: {
              texto: `Llega la pareja ${x} y ${y}. Por separado costaría 4 comparaciones. ¿Cuántas cuesta así?`,
              opciones: ["2", "3", "4"],
              respuesta: "3",
              pista:
                "Tras compararlos entre sí, el pequeño ya no puede ser el mayor.",
            },
          }
        : {},
    );
    total += 1;
    foto(
      "pareja",
      [i, i + 1],
      `${x} ${x <= y ? "≤" : ">"} ${y}: el ${grande} compite por el mayor y el ${chico} por el menor.`,
    );
    total += 1;
    const subeMayor = grande > mayor!;
    if (subeMayor) mayor = grande;
    foto(
      "mayor",
      [x <= y ? i + 1 : i],
      subeMayor
        ? `${grande} supera al mayor: ahora mayor = ${mayor}.`
        : `${grande} no supera al mayor, que sigue en ${mayor}.`,
    );
    total += 1;
    const bajaMenor = chico < menor!;
    if (bajaMenor) menor = chico;
    foto(
      "menor",
      [x <= y ? i : i + 1],
      bajaMenor
        ? `${chico} baja del menor: ahora menor = ${menor}.`
        : `${chico} no baja del menor, que sigue en ${menor}.`,
    );
    foto(
      "cierra",
      [i, i + 1],
      `Pareja lista: ${total} comparaciones en total.`,
    );
    i += 2;
  }
  foto(
    "fin",
    [],
    `Mayor ${mayor}, menor ${menor}: ${total} comparaciones. Por separado serían ${separado}.`,
  );
  return pasos;
}

export interface PasoCuenta extends PasoDeEscena {
  tablero: Tablero;
  a?: number | undefined;
  b?: number | undefined;
  ganador?: number | undefined;
  concede?: number | undefined;
  estados?: readonly [Estado, Estado] | undefined;
  dobles: number;
  cota: number;
  fase: "inicio" | "elige" | "responde" | "fin";
}

export function trazarCuenta(n: number): PasoCuenta[] {
  const cota = cotaMayorMenor(n);
  let tablero = tableroNuevo(n);
  let dobles = 0;
  let preguntada = false;
  const pasos: PasoCuenta[] = [
    {
      tablero,
      dobles,
      cota,
      fase: "inicio",
      texto: `${n} valores sin competir: ${2 * n - 2} unidades por aprender.`,
    },
  ];
  const comparar = (a: number, b: number) => {
    const estados = [estadoDe(tablero, a), estadoDe(tablero, b)] as const;
    if (!preguntada && estados[0] === estados[1] && estados[0] !== "N") {
      preguntada = true;
      pasos.push({
        tablero,
        a,
        b,
        estados,
        dobles,
        cota,
        fase: "elige",
        texto: "Una sola: solo uno de los dos cambia de estado.",
        pregunta: {
          texto: `Se comparan ${LETRAS[a]} y ${LETRAS[b]}, los dos en ${estados[0]}. ¿Cuántas unidades concede?`,
          opciones: ["0", "1", "2"],
          respuesta: "1",
          pista: "Uno de los dos cambia de estado, y solo ese.",
        },
      });
    }
    const j = compararAmbos(tablero, a, b);
    tablero = j.tablero;
    if (j.concede === 2) dobles += 1;
    pasos.push({
      tablero,
      a,
      b,
      ganador: j.ganador,
      concede: j.concede,
      estados,
      dobles,
      cota,
      fase: "responde",
      texto: `${LETRAS[a]} (${estados[0]}) con ${LETRAS[b]} (${estados[1]}): gana ${LETRAS[j.ganador]} y concede ${j.concede} ${j.concede === 1 ? "unidad" : "unidades"}. Quedan ${unidadesDe(tablero)}.`,
    });
    return j;
  };
  let mayor = 0;
  let menor = 0;
  let i = 1;
  if (n % 2 === 0) {
    const j = comparar(0, 1);
    mayor = j.ganador;
    menor = j.perdedor;
    i = 2;
  }
  while (i < n) {
    const j = comparar(i, i + 1);
    const conMayor = comparar(j.ganador, mayor);
    mayor = conMayor.ganador;
    const conMenor = comparar(j.perdedor, menor);
    menor = conMenor.perdedor;
    i += 2;
  }
  pasos.push({
    tablero,
    dobles,
    cota,
    fase: "fin",
    texto: `${dobles} comparaciones de N con N dieron ${2 * dobles} unidades. Las otras ${2 * n - 2 - 2 * dobles} costaron una cada una: ${tablero.comparaciones} en total, justo la cota.`,
  });
  return pasos;
}
