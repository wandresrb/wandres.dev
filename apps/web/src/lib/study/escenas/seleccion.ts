import type { PasoDeEscena, Pregunta } from "./alg-pregunta";
import {
  ascendente,
  barajado,
  cifra,
  dados,
  type DatoEscena,
  type PasoReparto,
} from "./quicksort";

const veces = (n: number, uno: string, varios: string) =>
  `${n} ${n === 1 ? uno : varios}`;
const unicos = (x: readonly number[]) => [...new Set(x)].sort((p, q) => p - q);
const orden = (a: readonly number[]) => [...a].sort((x, y) => x - y);
const decimal = (v: number) => v.toFixed(1).replace(".", ",");
const posBaja = (largo: number) => Math.ceil(largo / 2) - 1;

export function contarOrdenar(a: readonly number[]) {
  const v = [...a];
  const aux = [...a];
  let comparaciones = 0;
  const ordenar = (lo: number, hi: number) => {
    if (hi - lo < 1) return;
    const mid = lo + Math.floor((hi - lo) / 2);
    ordenar(lo, mid);
    ordenar(mid + 1, hi);
    for (let k = lo; k <= hi; k += 1) aux[k] = v[k]!;
    let i = lo;
    let j = mid + 1;
    for (let k = lo; k <= hi; k += 1) {
      if (i > mid) v[k] = aux[j++]!;
      else if (j > hi) v[k] = aux[i++]!;
      else {
        comparaciones += 1;
        v[k] = aux[j]! < aux[i]! ? aux[j++]! : aux[i++]!;
      }
    }
  };
  ordenar(0, v.length - 1);
  return comparaciones;
}

export type ReglaPivote = "ultimo" | "azar";
export type Lado = "izquierda" | "derecha" | "encontrado";

export interface Ronda {
  vuelta: number;
  lo: number;
  hi: number;
  m: number;
  pivote: number;
  p: number;
  comparaciones: number;
  quita: number;
  buena: boolean;
  sigue: Lado;
}

function cambiar(a: number[], x: number, y: number) {
  const v = a[x]!;
  a[x] = a[y]!;
  a[y] = v;
}

function partir(a: number[], lo: number, hi: number) {
  const x = a[hi]!;
  let i = lo;
  for (let j = lo; j < hi; j += 1) {
    if (a[j]! <= x) {
      cambiar(a, i, j);
      i += 1;
    }
  }
  cambiar(a, i, hi);
  return i;
}

export function correrSeleccion(
  entrada: readonly number[],
  k: number,
  regla: ReglaPivote,
  semilla = 1,
) {
  const a = [...entrada];
  const azar = dados(semilla);
  const objetivo = k - 1;
  const rondas: Ronda[] = [];
  let lo = 0;
  let hi = a.length - 1;
  let comparaciones = 0;
  while (true) {
    const m = hi - lo + 1;
    const vuelta = rondas.length + 1;
    if (lo === hi) {
      rondas.push({
        vuelta,
        lo,
        hi,
        m,
        pivote: a[lo]!,
        p: lo,
        comparaciones: 0,
        quita: 1,
        buena: false,
        sigue: "encontrado",
      });
      return { valor: a[lo]!, rondas, comparaciones };
    }
    if (regla === "azar") cambiar(a, lo + azar(m), hi);
    const pivote = a[hi]!;
    const p = partir(a, lo, hi);
    comparaciones += m - 1;
    const rango = p - lo;
    const sigue: Lado =
      p === objetivo ? "encontrado" : objetivo < p ? "izquierda" : "derecha";
    rondas.push({
      vuelta,
      lo,
      hi,
      m,
      pivote,
      p,
      comparaciones: m - 1,
      quita:
        sigue === "encontrado"
          ? m
          : sigue === "izquierda"
            ? hi - p + 1
            : p - lo + 1,
      buena: rango >= m / 4 && rango < (3 * m) / 4,
      sigue,
    });
    if (sigue === "encontrado") return { valor: a[p]!, rondas, comparaciones };
    if (sigue === "izquierda") hi = p - 1;
    else lo = p + 1;
  }
}

export const seleccionar = (a: readonly number[], k: number) =>
  correrSeleccion(a, k, "ultimo").valor;

export type FaseSeleccion =
  | "inicio"
  | "ordena"
  | "usa"
  | "pivote"
  | "parte"
  | "decide"
  | "descarta"
  | "unico"
  | "hallado"
  | "fin";

export interface FilaVuelta {
  vuelta: number;
  lo: number;
  hi: number;
  pivote: number;
  cae: number;
  comparaciones: number;
  sigue: Lado | "un valor";
}

export interface PasoSeleccion extends PasoDeEscena {
  fase: FaseSeleccion;
  a: readonly number[];
  celdas: readonly number[];
  posicion: readonly number[];
  descartados: readonly boolean[];
  lo: number;
  hi: number;
  objetivo: number;
  idPivote: number | undefined;
  p: number | undefined;
  lado?: Lado;
  comparaciones: number;
  filas: readonly FilaVuelta[];
  datos: readonly DatoEscena[];
  enRango: boolean;
}

function cinta(a: readonly number[]) {
  const celdas = [...a];
  const ids = a.map((_, k) => k);
  const posicion = [...ids];
  return {
    celdas,
    posicion,
    idEn: (cel: number) => ids[cel]!,
    cambiar(x: number, y: number) {
      if (x === y) return;
      cambiar(celdas, x, y);
      cambiar(ids, x, y);
      posicion[ids[x]!] = x;
      posicion[ids[y]!] = y;
    },
  };
}

type Cinta = ReturnType<typeof cinta>;

function partirCinta(m: Cinta, lo: number, hi: number) {
  const x = m.celdas[hi]!;
  let i = lo;
  for (let j = lo; j < hi; j += 1) {
    if (m.celdas[j]! <= x) {
      m.cambiar(i, j);
      i += 1;
    }
  }
  m.cambiar(i, hi);
  return i;
}

const datosVuelta = (
  objetivo: number,
  lo: number,
  hi: number,
  p: number | undefined,
  comparaciones: number,
  fase: FaseSeleccion,
): DatoEscena[] => [
  { nombre: "objetivo", valor: String(objetivo) },
  {
    nombre: "Rango",
    valor: `${lo} a ${hi}`,
    activa: fase === "descarta" || fase === "unico",
  },
  {
    nombre: "p",
    valor: p === undefined ? "—" : String(p),
    activa: fase === "parte",
  },
  {
    nombre: "Comparaciones",
    valor: String(comparaciones),
    activa: fase === "parte",
  },
];

export function trazarSeleccion(
  a: readonly number[],
  k: number,
  preguntar = false,
): PasoSeleccion[] {
  const m = cinta(a);
  const objetivo = k - 1;
  const buscado = orden(a)[objetivo]!;
  const pasos: PasoSeleccion[] = [];
  const filas: FilaVuelta[] = [];
  let lo = 0;
  let hi = a.length - 1;
  let comparaciones = 0;
  const foto = (
    fase: FaseSeleccion,
    texto: string,
    extra: Partial<PasoSeleccion> = {},
  ) => {
    const p = extra.p;
    pasos.push({
      fase,
      texto,
      a,
      celdas: [...m.celdas],
      posicion: [...m.posicion],
      descartados: m.posicion.map((cel) => cel < lo || cel > hi),
      lo,
      hi,
      objetivo,
      idPivote: undefined,
      p: undefined,
      comparaciones,
      filas: [...filas],
      datos: datosVuelta(objetivo, lo, hi, p, comparaciones, fase),
      enRango:
        lo <= objetivo &&
        objetivo <= hi &&
        m.celdas.slice(lo, hi + 1).includes(buscado),
      ...extra,
    });
  };

  foto(
    "inicio",
    `Buscas el ${k}.º menor: el valor que acabaría en la posición ${objetivo} si todo estuviera ordenado. El rango es todo el array.`,
  );
  for (let vuelta = 1; ; vuelta += 1) {
    if (lo === hi) {
      filas.push({
        vuelta,
        lo,
        hi,
        pivote: m.celdas[lo]!,
        cae: lo,
        comparaciones: 0,
        sigue: "un valor",
      });
      foto(
        "unico",
        `Queda un solo valor en el rango. Tiene que ser el buscado, sin comparar nada: ${m.celdas[lo]}.`,
        { lado: "encontrado" },
      );
      return pasos;
    }
    const tam = hi - lo + 1;
    const x = m.celdas[hi]!;
    const idPivote = m.idEn(hi);
    const cae = lo + m.celdas.slice(lo, hi).filter((v) => v <= x).length;
    const pregunta: Pregunta | undefined = preguntar
      ? {
          texto: `El pivote es ${x}. ¿En qué posición va a caer?`,
          opciones: unicos([lo, cae, hi, lo + (tam >> 1)]).map(String),
          respuesta: String(cae),
          pista: `Cuenta cuántos de los otros valores del rango son menores o iguales que ${x} y súmalos a lo = ${lo}.`,
        }
      : undefined;
    foto(
      "pivote",
      `Rango de ${lo} a ${hi}: ${tam} valores. El pivote es el último, ${x}.`,
      { idPivote, ...(pregunta ? { pregunta } : {}) },
    );
    const p = partirCinta(m, lo, hi);
    comparaciones += tam - 1;
    const menores = p - lo;
    foto(
      "parte",
      `${veces(tam - 1, "comparación", "comparaciones")}. El ${x} cae en la posición ${p}: ${menores === 0 ? "ningún valor del rango es menor o igual" : `${menores === 1 ? "tiene 1 valor menor o igual" : `tiene ${menores} valores menores o iguales`} a su izquierda`}, y ya está en su sitio definitivo.`,
      { idPivote, p },
    );
    const sigue: Lado =
      p === objetivo ? "encontrado" : objetivo < p ? "izquierda" : "derecha";
    if (preguntar)
      foto("decide", `p = ${p} y objetivo = ${objetivo}.`, {
        idPivote,
        p,
        pregunta: {
          texto: `p = ${p} y objetivo = ${objetivo}. ¿Cómo sigues?`,
          opciones: ["Por la izquierda", "Por la derecha", "Ya terminaste"],
          respuesta:
            sigue === "encontrado"
              ? "Ya terminaste"
              : sigue === "izquierda"
                ? "Por la izquierda"
                : "Por la derecha",
          pista:
            "Compara el objetivo con p: el pivote ya está en su sitio definitivo.",
        },
      });
    filas.push({
      vuelta,
      lo,
      hi,
      pivote: x,
      cae: p,
      comparaciones: tam - 1,
      sigue,
    });
    if (sigue === "encontrado") {
      foto(
        "fin",
        `p = objetivo: el ${x} está en la posición ${objetivo}, así que es el ${k}.º menor. Costó ${comparaciones} comparaciones, y los lados descartados siguen sin ordenar.`,
        { idPivote, p, lado: sigue },
      );
      return pasos;
    }
    if (sigue === "izquierda") hi = p - 1;
    else lo = p + 1;
    const fuera = tam - (hi - lo + 1);
    foto(
      "descarta",
      `objetivo ${sigue === "izquierda" ? "<" : ">"} p: el buscado está a la ${sigue}. ${
        fuera === 1
          ? "Solo sale el pivote: fue un pivote malo."
          : `Salen ${fuera} valores que nadie volverá a mirar.`
      }`,
      { lado: sigue },
    );
  }
}

export function trazarOrdenar(
  a: readonly number[],
  k: number,
): PasoSeleccion[] {
  const objetivo = k - 1;
  const ids = a.map((_, i) => i).sort((x, y) => a[x]! - a[y]! || x - y);
  const posicion = a.map(() => 0);
  ids.forEach((id, cel) => {
    posicion[id] = cel;
  });
  const celdas = orden(a);
  const costo = contarOrdenar(a);
  const n = a.length;
  const base = {
    a,
    objetivo,
    idPivote: undefined,
    p: undefined,
    filas: [],
    enRango: true,
  };
  const datos = (comparaciones: number, usados: string): DatoEscena[] => [
    { nombre: "Buscas", valor: `${k}.º menor` },
    {
      nombre: "Comparaciones",
      valor: String(comparaciones),
      activa: comparaciones > 0,
    },
    { nombre: "Valores que usas", valor: usados },
  ];
  return [
    {
      ...base,
      fase: "inicio",
      texto: `Quieres el ${k}.º menor de estos ${n} valores. El 1.º es el menor y el ${n}.º es el mayor. Sin orden, ninguna posición te lo dice.`,
      celdas: a,
      posicion: a.map((_, i) => i),
      descartados: a.map(() => false),
      lo: 0,
      hi: n - 1,
      comparaciones: 0,
      datos: datos(0, "—"),
      pregunta: {
        texto: `Si ordenas el array, ¿en qué posición queda el ${k}.º menor?`,
        opciones: unicos([k - 2, k - 1, k].filter((v) => v >= 0)).map(String),
        respuesta: String(objetivo),
        pista:
          "Las posiciones cuentan desde 0 y k desde 1: el 1.º menor está en la posición 0.",
      },
    },
    {
      ...base,
      fase: "ordena",
      texto: `Ordenar lo resuelve: el ${k}.º menor queda en la posición ${objetivo}, y vale ${celdas[objetivo]}. Costó ${costo} comparaciones.`,
      celdas,
      posicion,
      descartados: a.map(() => false),
      lo: 0,
      hi: n - 1,
      comparaciones: costo,
      datos: datos(costo, "—"),
    },
    {
      ...base,
      fase: "usa",
      texto: `De los ${n} valores colocados solo usas uno. El orden de los otros ${n - 1} lo pagaste y no lo pidió nadie.`,
      celdas,
      posicion,
      descartados: posicion.map((cel) => cel !== objetivo),
      lo: objetivo,
      hi: objetivo,
      comparaciones: costo,
      datos: datos(costo, `1 de ${n}`),
    },
  ];
}

export function trazarAmbos(a: readonly number[], k: number): PasoSeleccion[] {
  const m = cinta(a);
  const objetivo = k - 1;
  const pasos: PasoSeleccion[] = [];
  let lo = 0;
  let hi = a.length - 1;
  let comparaciones = 0;
  let hallado: number | undefined;
  const foto = (
    fase: FaseSeleccion,
    texto: string,
    extra: Partial<PasoSeleccion> = {},
  ) =>
    pasos.push({
      fase,
      texto,
      a,
      celdas: [...m.celdas],
      posicion: [...m.posicion],
      descartados: a.map(() => false),
      lo,
      hi,
      objetivo,
      idPivote: undefined,
      p: undefined,
      comparaciones,
      filas: [],
      datos: [
        { nombre: "objetivo", valor: String(objetivo) },
        { nombre: "Rango", valor: `${lo} a ${hi}` },
        {
          nombre: "Sobre lo necesario",
          valor: hallado === undefined ? "0" : String(comparaciones - hallado),
          activa: hallado !== undefined && fase === "parte",
        },
        {
          nombre: "Comparaciones",
          valor: String(comparaciones),
          activa: fase === "parte",
        },
      ],
      enRango: true,
      ...extra,
    });
  const hallar = () => {
    hallado = comparaciones;
    foto(
      "hallado",
      `La respuesta, ${m.celdas[objetivo]}, ya está en la posición ${objetivo}, con ${comparaciones} comparaciones. Desde aquí, todo lo que venga es trabajo sobrante.`,
    );
  };
  foto(
    "inicio",
    `Ahora nada se descarta: cada lado también se parte, como en quicksort. Primero el lado del objetivo.`,
  );
  const pendientes: [number, number][] = [[lo, hi]];
  while (pendientes.length > 0) {
    [lo, hi] = pendientes.pop()!;
    if (lo === hi) {
      if (lo === objetivo && hallado === undefined) hallar();
      continue;
    }
    const x = m.celdas[hi]!;
    const idPivote = m.idEn(hi);
    foto("pivote", `Rango de ${lo} a ${hi}, pivote ${x}.`, { idPivote });
    const p = partirCinta(m, lo, hi);
    comparaciones += hi - lo;
    foto("parte", `El ${x} cae en la posición ${p}.`, { idPivote, p });
    if (p === objetivo && hallado === undefined) hallar();
    const izq: [number, number] = [lo, p - 1];
    const der: [number, number] = [p + 1, hi];
    const primero = hallado === undefined && objetivo > p ? der : izq;
    const segundo = primero === izq ? der : izq;
    if (segundo[0] <= segundo[1]) pendientes.push(segundo);
    if (primero[0] <= primero[1]) pendientes.push(primero);
  }
  const sobra = comparaciones - hallado!;
  lo = 0;
  hi = a.length - 1;
  foto(
    "fin",
    sobra === 0
      ? `Mismo valor y mismo costo: con este array no hubo nada que ahorrar. Prueba con otro k.`
      : `El array quedó ordenado y la respuesta es la misma, ${m.celdas[objetivo]}. Son ${comparaciones} comparaciones contra ${hallado}: ${sobra === 1 ? "sobra 1" : `sobran ${sobra}`}.`,
  );
  return pasos;
}

export function trazarPruebaSeleccion(
  a: readonly number[],
  k: number,
): PasoSeleccion[] {
  const pasos = trazarSeleccion(a, k);
  const inicio = pasos[0]!;
  const fin = pasos.at(-1)!;
  const izq = pasos.find(
    (p) => p.fase === "descarta" && p.lado === "izquierda",
  );
  const der = pasos.find((p) => p.fase === "descarta" && p.lado === "derecha");
  const rangos = [...fin.filas.map((f) => f.hi - f.lo + 1)];
  const otro = `Con estos datos no se dio este caso. Prueba otro array u otro k.`;
  return [
    {
      ...inicio,
      texto: `Inicio. El rango es todo el array, así que el valor buscado está dentro, y objetivo = ${inicio.objetivo} es la posición que tendría con todo ordenado.`,
    },
    {
      ...(izq ?? inicio),
      texto: izq
        ? `Conservación, izquierda. Todo lo que había a la derecha de p es mayor o igual que el pivote y objetivo < p: ahí no podía estar la posición buscada. La frase sigue cierta en a[${izq.lo}..${izq.hi}].`
        : `Conservación, izquierda. ${otro}`,
    },
    {
      ...(der ?? inicio),
      texto: der
        ? `Conservación, derecha. Todo lo que había a la izquierda de p es menor que el pivote y objetivo > p: tampoco ahí. La frase sigue cierta en a[${der.lo}..${der.hi}].`
        : `Conservación, derecha. ${otro}`,
    },
    {
      ...fin,
      texto:
        fin.fase === "unico"
          ? `Salida. lo = hi: el rango tiene un solo valor, y la frase dice que el buscado está ahí. Es ${fin.celdas[fin.lo]}.`
          : `Salida. p = objetivo: el pivote está en su posición definitiva, y esa posición es la buscada. Es ${fin.celdas[fin.objetivo]}.`,
    },
    {
      ...fin,
      texto: `Terminación. Cada vuelta quita al menos el pivote. Los tamaños del rango fueron ${rangos.join(", ")}: un entero que siempre baja y no puede bajar de 1.`,
    },
  ];
}

export interface PasoEmbudo extends PasoDeEscena {
  n: number;
  objetivo: number;
  rondas: readonly Ronda[];
  largo: number;
  total: number;
  cota: number;
  tope: number;
  datos: readonly DatoEscena[];
}

export function trazarEmbudo(
  n: number,
  k: number,
  regla: ReglaPivote,
  semilla: number,
): PasoEmbudo[] {
  const { rondas, valor } = correrSeleccion(ascendente(n), k, regla, semilla);
  const cota = 8 * n;
  const objetivo = k - 1;
  const final = rondas.reduce((s, r) => s + r.comparaciones, 0);
  const tope = Math.max(cota * 1.1, final);
  const reales = rondas.filter((r) => r.m > 1);
  const pasos: PasoEmbudo[] = [];
  const foto = (hechas: number, texto: string, pregunta?: Pregunta) => {
    const vistas = rondas.slice(0, hechas);
    const total = vistas.reduce((s, r) => s + r.comparaciones, 0);
    const buenas = vistas.filter((r) => r.buena).length;
    const oculto = pregunta !== undefined;
    pasos.push({
      n,
      objetivo,
      rondas: vistas,
      largo: rondas.length,
      total,
      cota,
      tope,
      texto,
      ...(pregunta ? { pregunta } : {}),
      datos: [
        { nombre: "Particiones", valor: String(hechas) },
        { nombre: "Pivotes buenos", valor: String(buenas), oculto },
        { nombre: "Comparaciones", valor: cifra(total), activa: true },
        { nombre: "Total / n", valor: `${decimal(total / n)} n` },
      ],
    });
  };
  foto(
    0,
    `${cifra(n)} valores, y buscas la posición ${cifra(objetivo)}. Cada fila será el rango que queda vivo, dibujado donde está dentro del array.`,
  );
  rondas.forEach((r, q) => {
    const pct = Math.round(((r.p - r.lo) / r.m) * 100);
    const fuera =
      r.sigue === "encontrado"
        ? "Y es el objetivo: se acabó."
        : `Salen ${cifra(r.quita)} de ${cifra(r.m)}.`;
    const nota =
      r.m === 1
        ? "Queda un solo valor: es el buscado."
        : `El pivote cae al ${pct} % del rango: ${r.buena ? "bueno" : "malo"}. ${fuera}`;
    const azarosa = regla === "azar" && r.m >= 8 && (q === 1 || q === 3);
    const fija = regla === "ultimo" && q === 1 && r.m >= 8;
    const pregunta: Pregunta | undefined = azarosa
      ? {
          texto: `El pivote cayó al ${pct} % del rango. ¿Es un pivote bueno?`,
          opciones: ["Bueno", "Malo"],
          respuesta: r.buena ? "Bueno" : "Malo",
          pista:
            "Bueno es caer en la mitad central: entre el 25 % y el 75 % del rango.",
        }
      : fija
        ? {
            texto:
              "El array está ordenado y el pivote es el último. ¿Cuántos valores quita esta partición?",
            opciones: ["Uno", "La cuarta parte", "La mitad"],
            respuesta: "Uno",
            pista:
              "El último de un rango ordenado es el mayor: cae en el extremo.",
          }
        : undefined;
    foto(q + 1, nota, pregunta);
  });
  const ratio = decimal(final / n);
  foto(
    rondas.length,
    final <= cota
      ? `Encontrado: ${cifra(valor)}. En total, ${cifra(final)} comparaciones en ${veces(reales.length, "partición", "particiones")}: ${ratio} n, por debajo de 8n.`
      : `Encontrado: ${cifra(valor)}, tras ${veces(reales.length, "partición", "particiones")}. ${cifra(final)} comparaciones: ${ratio} n. Con n mayor, esto crece como n².`,
  );
  return pasos;
}

export type TamanoGrupo = 3 | 5 | 7;
export const GRUPOS: readonly TamanoGrupo[] = [3, 5, 7];

const LADO: Record<TamanoGrupo, { valor: number; texto: string }> = {
  3: { valor: 2 / 3, texto: "2n/3" },
  5: { valor: 7 / 10, texto: "7n/10" },
  7: { valor: 5 / 7, texto: "5n/7" },
};
const SUMA: Record<TamanoGrupo, string> = {
  3: "1/3 + 2/3 = 1",
  5: "1/5 + 7/10 = 9/10",
  7: "1/7 + 5/7 = 6/7",
};

export interface NivelCota {
  nivel: number;
  tamanos: readonly number[];
  nodos: number;
  suma: number;
}

const MAX_NODOS = 32;

export function nivelesCota(n: number, g: TamanoGrupo): NivelCota[] {
  const f = LADO[g].valor;
  const niveles: NivelCota[] = [];
  let vivos = new Map<number, number>([[0, 1]]);
  for (let nivel = 0; vivos.size > 0; nivel += 1) {
    const siguiente = new Map<number, number>();
    const tamanos: number[] = [];
    let suma = 0;
    let nodos = 0;
    for (const [a, cuantos] of vivos) {
      const tam = n * (1 / g) ** a * f ** (nivel - a);
      if (tam < 1) continue;
      suma += tam * cuantos;
      nodos += cuantos;
      for (let c = 0; c < cuantos && c < MAX_NODOS; c += 1) tamanos.push(tam);
      siguiente.set(a, (siguiente.get(a) ?? 0) + cuantos);
      siguiente.set(a + 1, (siguiente.get(a + 1) ?? 0) + cuantos);
    }
    if (nodos === 0) break;
    niveles.push({
      nivel,
      tamanos: nodos > MAX_NODOS ? [] : orden(tamanos),
      nodos,
      suma,
    });
    vivos = siguiente;
  }
  return niveles;
}

export interface PasoCota extends PasoDeEscena {
  n: number;
  g: TamanoGrupo;
  niveles: readonly NivelCota[];
  profundo: number;
  largo: number;
  total: number;
  tope: number;
  cota: number | undefined;
  datos: readonly DatoEscena[];
}

const VISIBLES = 9;

export function trazarCota(n: number, g: TamanoGrupo): PasoCota[] {
  const todos = nivelesCota(n, g);
  const s = 1 / g + LADO[g].valor;
  const cota = s < 1 ? n / (1 - s) : undefined;
  const final = todos.reduce((t, x) => t + x.suma, 0);
  const largo = Math.min(todos.length, VISIBLES);
  const conTres = nivelesCota(n, 3).reduce((t, x) => t + x.suma, 0);
  const tope = Math.max((cota ?? 0) * 1.1, final, conTres);
  const pasos: PasoCota[] = [];
  const foto = (hechos: number, texto: string, pregunta?: Pregunta) => {
    const niveles = todos.slice(0, hechos);
    const total = niveles.reduce((t, x) => t + x.suma, 0);
    const ultimo = niveles.at(-1)!;
    const oculto = pregunta !== undefined;
    pasos.push({
      n,
      g,
      niveles,
      profundo: todos.length,
      largo,
      total,
      tope,
      cota,
      texto,
      ...(pregunta ? { pregunta } : {}),
      datos: [
        { nombre: "Nivel", valor: String(ultimo.nivel) },
        {
          nombre: "Este nivel paga",
          valor: `${Math.round((ultimo.suma / n) * 100)} % de n`,
          oculto,
          activa: true,
        },
        { nombre: "Suma", valor: `${decimal(total / n)} n`, oculto },
      ],
    });
  };
  foto(
    1,
    `La raíz: agrupar y partir ${cifra(n)} valores cuesta unas ${cifra(n)} operaciones. Ese trabajo es c · n, y tomamos c = 1 para dibujarlo.`,
  );
  if (todos[1]) {
    const pct = Math.round((todos[1].suma / n) * 100);
    foto(
      2,
      `Dos llamadas: una sobre las medianas, n/${g}, y otra sobre un lado, hasta ${LADO[g].texto}. Juntas pagan el ${pct} % de la raíz: ${SUMA[g]}.`,
      {
        texto: `Las dos llamadas son de n/${g} y ${LADO[g].texto}. ¿Qué parte de la raíz paga este nivel?`,
        opciones: [...new Set([pct, 100, 70, 50])]
          .sort((x, y) => x - y)
          .map((v) => `${v} %`),
        respuesta: `${pct} %`,
        pista: `Suma las dos fracciones: ${SUMA[g].split(" = ")[0]}.`,
      },
    );
  }
  for (let q = 3; q <= largo; q += 1) {
    const x = todos[q - 1]!;
    foto(
      q,
      s < 1
        ? `Nivel ${x.nivel}: ${Math.round((x.suma / n) * 100)} % de n. Cada nivel paga una fracción fija del anterior.`
        : `Nivel ${x.nivel}: ${Math.round((x.suma / n) * 100)} % de n. Cada nivel paga lo mismo que el anterior.`,
    );
  }
  const resto = todos.length - largo;
  foto(
    largo,
    s < 1
      ? `${resto > 0 ? `Quedan ${resto} niveles que casi no pagan. ` : ""}Con todos, el total es ${decimal(final / n)} n, debajo de ${decimal(cota! / n)} n. La suma es geométrica: O(n), con cualquier entrada.`
      : `${resto > 0 ? `Quedan ${resto} niveles más. ` : ""}Con todos, el total es ${decimal(final / n)} n, y sube con n: hay unos log n niveles que pagan casi lo mismo. Es O(n log n).`,
  );
  return pasos;
}

export interface RepartoGrupos {
  medianas: readonly number[];
  pivote: number;
  menores: number;
  mayores: number;
  seguroMenor: readonly number[];
  seguroMayor: readonly number[];
}

interface Columnas {
  grupos: number[][];
  ordenados: number[][];
  medio: number[];
  orden: number[];
  central: number;
}

function agrupar(a: readonly number[], g: TamanoGrupo): Columnas {
  const grupos: number[][] = [];
  for (let i = 0; i < a.length; i += g)
    grupos.push(a.slice(i, i + g).map((_, k) => i + k));
  const ordenados = grupos.map((q) =>
    [...q].sort((x, y) => a[x]! - a[y]! || x - y),
  );
  const medio = ordenados.map((q) => posBaja(q.length));
  const medianaDe = (q: number) => a[ordenados[q]![medio[q]!]!]!;
  const porMediana = grupos
    .map((_, q) => q)
    .sort((x, y) => medianaDe(x) - medianaDe(y) || x - y);
  return {
    grupos,
    ordenados,
    medio,
    orden: porMediana,
    central: posBaja(grupos.length),
  };
}

function bloques(c: Columnas) {
  const menor: number[] = [];
  const mayor: number[] = [];
  c.orden.forEach((q, lugar) => {
    const lista = c.ordenados[q]!;
    const med = c.medio[q]!;
    if (lugar <= c.central) menor.push(...lista.slice(0, med + 1));
    if (lugar >= c.central) mayor.push(...lista.slice(med));
  });
  return { menor, mayor };
}

export function repartoDe(a: readonly number[], g: TamanoGrupo): RepartoGrupos {
  const c = agrupar(a, g);
  const b = bloques(c);
  const q = c.orden[c.central]!;
  const pivote = a[c.ordenados[q]![c.medio[q]!]!]!;
  return {
    medianas: c.grupos.map((_, k) => a[c.ordenados[k]![c.medio[k]!]!]!),
    pivote,
    menores: a.filter((v) => v < pivote).length,
    mayores: a.filter((v) => v > pivote).length,
    seguroMenor: b.menor.map((id) => a[id]!),
    seguroMayor: b.mayor.map((id) => a[id]!),
  };
}

export type VerBloque = "nada" | "menor" | "mayor" | "ambos";

export interface Caja {
  col0: number;
  col1: number;
  fila0: number;
  fila1: number;
}

export interface PasoGrupos extends PasoDeEscena {
  a: readonly number[];
  g: TamanoGrupo;
  columnas: number;
  columna: readonly number[];
  fila: readonly number[];
  foco: readonly number[];
  idPivote: number | undefined;
  ver: VerBloque;
  cajaMenor: Caja;
  cajaMayor: Caja;
  lados: boolean;
  menores: number;
  mayores: number;
  datos: readonly DatoEscena[];
}

function colocar(
  c: Columnas,
  n: number,
  g: TamanoGrupo,
  listos: Set<number>,
  enOrden: boolean,
) {
  const columna = Array.from({ length: n }, () => 0);
  const fila = Array.from({ length: n }, () => 0);
  const centro = (g - 1) / 2;
  c.grupos.forEach((_, q) => {
    const lugar = enOrden ? c.orden.indexOf(q) : q;
    const lista = listos.has(q) ? c.ordenados[q]! : c.grupos[q]!;
    const salto = listos.has(q) ? centro - c.medio[q]! : 0;
    lista.forEach((id, k) => {
      columna[id] = lugar;
      fila[id] = salto + k;
    });
  });
  return { columna, fila };
}

function fotoGrupos(a: readonly number[], g: TamanoGrupo) {
  const c = agrupar(a, g);
  const n = a.length;
  const b = bloques(c);
  const r = repartoDe(a, g);
  const q = c.orden[c.central]!;
  const idCentral = c.ordenados[q]![c.medio[q]!]!;
  const centro = (g - 1) / 2;
  const cajaMenor: Caja = { col0: 0, col1: c.central, fila0: 0, fila1: centro };
  const cajaMayor: Caja = {
    col0: c.central,
    col1: c.grupos.length - 1,
    fila0: centro,
    fila1: g - 1,
  };
  const armar = (
    listos: Set<number>,
    enOrden: boolean,
    texto: string,
    extra: Partial<PasoGrupos> = {},
  ): PasoGrupos => ({
    a,
    g,
    columnas: c.grupos.length,
    ...colocar(c, n, g, listos, enOrden),
    foco: [],
    idPivote: undefined,
    ver: "nada",
    cajaMenor,
    cajaMayor,
    lados: false,
    menores: r.menores,
    mayores: r.mayores,
    texto,
    datos: [
      { nombre: "n", valor: String(n) },
      { nombre: `Grupos de ${g}`, valor: String(c.grupos.length) },
      {
        nombre: "Pivote",
        valor: extra.idPivote === undefined ? "—" : String(a[extra.idPivote]),
      },
      {
        nombre: "Menores y mayores",
        valor: extra.lados ? `${r.menores} y ${r.mayores}` : "—",
        activa: extra.lados === true,
      },
    ],
    ...extra,
  });
  return { c, b, r, armar, idCentral };
}

export function trazarGrupos(
  a: readonly number[],
  g: TamanoGrupo = 5,
): PasoGrupos[] {
  const { c, r, armar, idCentral } = fotoGrupos(a, g);
  const listos = new Set<number>();
  const medianasIds = c.grupos.map((_, q) => c.ordenados[q]![c.medio[q]!]!);
  const pasos = [
    armar(
      new Set(listos),
      false,
      `${a.length} valores en grupos de ${g}, en el orden en que vienen. Cada columna es un grupo${a.length % g ? ", y el último queda más corto" : ""}.`,
    ),
  ];
  listos.add(0);
  const primero = medianasIds[0]!;
  pasos.push(
    armar(
      new Set(listos),
      false,
      `El grupo 1, ordenado de arriba abajo. Su valor del medio es ${a[primero]}. Son ${g} valores como mucho: cuesta lo mismo con cualquier n.`,
      { foco: [primero] },
    ),
  );
  if (c.grupos.length > 1) {
    const dos = c.grupos[1]!;
    const valores = dos.map((id) => a[id]!);
    const mediana = a[medianasIds[1]!]!;
    pasos.push(
      armar(new Set(listos), false, `El grupo 2: ${valores.join(", ")}.`, {
        foco: dos,
        pregunta: {
          texto: `Grupo 2: ${valores.join(", ")}. ¿Cuál es su mediana?`,
          opciones: unicos(valores).map(String),
          respuesta: String(mediana),
          pista: `Ordénalo y toma el del medio. Con cantidad par, el de abajo de los dos del medio.`,
        },
      }),
    );
    listos.add(1);
    pasos.push(
      armar(new Set(listos), false, `Su mediana es ${mediana}.`, {
        foco: [medianasIds[1]!],
      }),
    );
  }
  if (c.grupos.length > 2) {
    c.grupos.forEach((_, q) => listos.add(q));
    pasos.push(
      armar(
        new Set(listos),
        false,
        `Todos los grupos, igual. Las medianas quedan en la misma fila: ${r.medianas.join(", ")}.`,
        { foco: medianasIds },
      ),
    );
  }
  pasos.push(
    armar(
      new Set(listos),
      true,
      `Las columnas se colocan por su mediana, solo para verlo. El programa no ordena nada aquí: llama a la selección misma sobre esas ${c.grupos.length} medianas.`,
      {
        foco: medianasIds,
        pregunta: {
          texto: `Medianas: ${r.medianas.join(", ")}. ¿Cuál es su mediana? Si son una cantidad par, la baja.`,
          opciones: unicos(r.medianas).map(String),
          respuesta: String(r.pivote),
          pista: `Ordenadas, toma la posición ${c.central + 1} de ${c.grupos.length}.`,
        },
      },
    ),
  );
  pasos.push(
    armar(
      new Set(listos),
      true,
      `El pivote es ${r.pivote}, la mediana de las medianas.`,
      { idPivote: idCentral, foco: [idCentral] },
    ),
  );
  const mediana = orden(a)[posBaja(a.length)]!;
  pasos.push(
    armar(
      new Set(listos),
      true,
      `Hay ${r.menores} valores menores que ${r.pivote} y ${r.mayores} mayores. ${mediana === r.pivote ? "Esta vez coincide con la mediana del array." : `La mediana del array es ${mediana}: no hacía falta acertarla, solo que el pivote fuera seguro.`} Con este pivote sigue quickselect.`,
      { idPivote: idCentral, foco: [idCentral], lados: true },
    ),
  );
  return pasos;
}

export function trazarGarantia(
  a: readonly number[],
  g: TamanoGrupo,
): PasoGrupos[] {
  const { c, b, r, armar, idCentral } = fotoGrupos(a, g);
  const listos = new Set(c.grupos.map((_, q) => q));
  const m = r.pivote;
  const fijo = { idPivote: idCentral, foco: [idCentral] };
  const n = a.length;
  const porColumna = Math.ceil(g / 2);
  const sobreMenor = b.menor.length;
  const colsMenor = c.central + 1;
  return [
    armar(
      listos,
      true,
      `Cada columna va de menor a mayor, de arriba abajo, y las columnas van por su mediana. La del pivote, ${m}, está en el centro.`,
      fijo,
    ),
    armar(
      listos,
      true,
      `Las ${colsMenor} columnas de la izquierda tienen su mediana ≤ ${m}. En cada una, la mediana y lo que tiene encima también son ≤ ${m}: ${sobreMenor} valores, con cualquier entrada.`,
      {
        ...fijo,
        ver: "menor",
        pregunta: {
          texto: `${colsMenor} columnas con su mediana ≤ ${m}, y hasta ${porColumna} valores seguros en cada una. ¿Cuántos valores son ≤ ${m} con seguridad?`,
          opciones: unicos(
            [sobreMenor, sobreMenor + colsMenor, sobreMenor - colsMenor].filter(
              (v) => v > 0,
            ),
          ).map(String),
          respuesta: String(sobreMenor),
          pista: `Por cada columna cuenta la mediana y los que están encima de ella.`,
        },
      },
    ),
    armar(
      listos,
      true,
      `Al revés, en las columnas de la derecha: la mediana y lo de debajo son ≥ ${m}. Son ${b.mayor.length} valores, contando el pivote.`,
      { ...fijo, ver: "mayor" },
    ),
    armar(
      listos,
      true,
      `Fuera de los bloques, un valor puede caer a cualquier lado. Pero a la izquierda del pivote nunca habrá más que los ${n - b.mayor.length} que no están en el bloque de ≥, ni a la derecha más que ${n - b.menor.length}. Aquí cayeron ${r.menores} y ${r.mayores}. Para n grande, cada lado llega como mucho a ${LADO[g].texto}.`,
      { ...fijo, ver: "ambos", lados: true },
    ),
  ];
}

function ordenarGrupo(v: number[], cuenta: { comparaciones: number }) {
  for (let i = 1; i < v.length; i += 1) {
    const x = v[i]!;
    let j = i - 1;
    while (j >= 0) {
      cuenta.comparaciones += 1;
      if (v[j]! <= x) break;
      v[j + 1] = v[j]!;
      j -= 1;
    }
    v[j + 1] = x;
  }
}

function pivoteSeguro(
  a: number[],
  lo: number,
  hi: number,
  cuenta: { comparaciones: number },
) {
  const medianas: number[] = [];
  for (let i = lo; i <= hi; i += 5) {
    const grupo = a.slice(i, Math.min(i + 5, hi + 1));
    ordenarGrupo(grupo, cuenta);
    medianas.push(grupo[posBaja(grupo.length)]!);
  }
  return elegirSeguro(
    medianas,
    0,
    medianas.length - 1,
    posBaja(medianas.length),
    cuenta,
  );
}

function elegirSeguro(
  a: number[],
  inicio: number,
  fin: number,
  objetivo: number,
  cuenta: { comparaciones: number },
): number {
  let lo = inicio;
  let hi = fin;
  while (true) {
    if (hi - lo < 5) {
      const resto = a.slice(lo, hi + 1);
      ordenarGrupo(resto, cuenta);
      return resto[objetivo - lo]!;
    }
    const pivote = pivoteSeguro(a, lo, hi, cuenta);
    cambiar(a, a.indexOf(pivote, lo), hi);
    const p = partir(a, lo, hi);
    cuenta.comparaciones += hi - lo;
    if (p === objetivo) return a[p]!;
    if (objetivo < p) hi = p - 1;
    else lo = p + 1;
  }
}

export function seleccionSegura(entrada: readonly number[], k: number) {
  const a = [...entrada];
  const cuenta = { comparaciones: 0 };
  const valor = elegirSeguro(a, 0, a.length - 1, k - 1, cuenta);
  return { valor, comparaciones: cuenta.comparaciones };
}

export function correrHibrido(entrada: readonly number[], k: number) {
  const a = [...entrada];
  const objetivo = k - 1;
  const cuenta = { comparaciones: 0 };
  let lo = 0;
  let hi = a.length - 1;
  const limite = 2 * Math.ceil(Math.log2(a.length));
  for (let vuelta = 0; vuelta < limite && lo < hi; vuelta += 1) {
    const p = partir(a, lo, hi);
    cuenta.comparaciones += hi - lo;
    if (p === objetivo) return cuenta.comparaciones;
    if (objetivo < p) hi = p - 1;
    else lo = p + 1;
  }
  if (lo < hi) elegirSeguro(a, lo, hi, objetivo, cuenta);
  return cuenta.comparaciones;
}

const memo = new Map<string, unknown>();
function guardado<T>(clave: string, hacer: () => T): T {
  if (!memo.has(clave)) memo.set(clave, hacer());
  return memo.get(clave) as T;
}

const CORRIDAS = 15;

function mediaAzar(a: readonly number[], k: number, semilla: number) {
  let suma = 0;
  for (let s = 0; s < CORRIDAS; s += 1)
    suma += correrSeleccion(a, k, "azar", semilla * 1000 + s).comparaciones;
  return Math.round(suma / CORRIDAS);
}

export interface FilaLineal {
  n: number;
  seleccionar: number;
  ordenar: number;
}

const TAMANOS_LINEAL = [1000, 2000, 4000, 8000, 16000, 32000, 64000];

export const medirLineal = (semilla: number) =>
  guardado(`lineal:${semilla}`, () =>
    TAMANOS_LINEAL.map((n): FilaLineal => {
      const a = barajado(n, semilla);
      return {
        n,
        seleccionar: mediaAzar(a, Math.ceil(n / 2), semilla),
        ordenar: contarOrdenar(a),
      };
    }),
  );

export function pasosLineal(semilla: number): PasoReparto[] {
  const filas = medirLineal(semilla);
  const porValor = (v: number, n: number) => Math.round((v / n) * 100) / 100;
  const base = {
    forma: "linea" as const,
    marcas: filas.map((f) => cifra(f.n)),
    ejeX: "n, valores",
    ejeY: "Comparaciones por valor",
    series: [
      {
        nombre: "Quickselect",
        valores: filas.map((f) => porValor(f.seleccionar, f.n)),
        tono: "heroe" as const,
      },
      {
        nombre: "Ordenar",
        valores: filas.map((f) => porValor(f.ordenar, f.n)),
        tono: "base" as const,
      },
    ],
  };
  const pregunta = 3;
  const pasos: PasoReparto[] = filas.map((f, k) => {
    const sel = decimal(f.seleccionar / f.n);
    const ord = decimal(f.ordenar / f.n);
    return {
      ...base,
      hasta: k + 1,
      datos: [
        { nombre: "n", valor: cifra(f.n) },
        {
          nombre: "Quickselect, por valor",
          valor: sel,
          activa: true,
          oculto: k === pregunta,
        },
        { nombre: "Ordenar, por valor", valor: ord, oculto: k === pregunta },
      ],
      texto:
        k === 0
          ? `${cifra(f.n)} valores barajados y la mediana. Quickselect al azar, media de ${CORRIDAS} corridas: ${sel} comparaciones por valor. Ordenar: ${ord}.`
          : `n = ${cifra(f.n)}: ${sel} por valor con quickselect y ${ord} ordenando.`,
    };
  });
  pasos[pregunta] = {
    ...pasos[pregunta]!,
    pregunta: {
      texto: `De ${cifra(filas[pregunta - 1]!.n)} a ${cifra(filas[pregunta]!.n)} valores, ¿qué hacen las comparaciones por valor de quickselect?`,
      opciones: ["Se quedan casi igual", "Suben 1 cada vez", "Se duplican"],
      respuesta: "Se quedan casi igual",
      pista: "Mira la curva hasta aquí: lo que paga por valor no depende de n.",
    },
  };
  const ultima = filas.at(-1)!;
  pasos.push({
    ...base,
    hasta: filas.length,
    datos: pasos.at(-1)!.datos,
    texto: `Ordenar paga cerca de 1 más por valor cada vez que n se duplica: es el log n. Quickselect se queda en unas ${decimal(ultima.seleccionar / ultima.n)} n: es lineal.`,
  });
  return pasos;
}

export interface FilaConsultas {
  q: number;
  seleccionar: number;
  ordenar: number;
}

const MARCAS_CONSULTAS = [1, 2, 3, 5, 8, 13, 21, 34, 50];

export const medirConsultas = (n: number) =>
  guardado(`consultas:${n}`, () => {
    const a = barajado(n, 1);
    const orden1 = contarOrdenar(a);
    const hasta = MARCAS_CONSULTAS.at(-1)!;
    const inicio = Math.ceil(n / 2) - Math.floor(hasta / 2);
    const filas: FilaConsultas[] = [];
    let suma = 0;
    for (let q = 1; q <= hasta; q += 1) {
      suma += correrSeleccion(
        a,
        inicio + q,
        "azar",
        q * 2654435 + 17,
      ).comparaciones;
      if (MARCAS_CONSULTAS.includes(q))
        filas.push({ q, seleccionar: suma, ordenar: orden1 + q });
    }
    return filas;
  });

export function pasosConsultas(n: number): PasoReparto[] {
  const filas = medirConsultas(n);
  const base = {
    forma: "linea" as const,
    marcas: filas.map((f) => f.q),
    ejeX: "Consultas de rangos distintos",
    ejeY: "Comparaciones",
    log: true,
    series: [
      {
        nombre: "Un quickselect por consulta",
        valores: filas.map((f) => f.seleccionar),
        tono: "heroe" as const,
      },
      {
        nombre: "Ordenar una vez y leer",
        valores: filas.map((f) => f.ordenar),
        tono: "base" as const,
      },
    ],
  };
  const ultima = filas.length - 1;
  const cruce = filas.find((f) => f.seleccionar > f.ordenar);
  const pasos: PasoReparto[] = filas.map((f, k) => ({
    ...base,
    hasta: k + 1,
    datos: [
      { nombre: "Consultas", valor: String(f.q) },
      {
        nombre: "Quickselect",
        valor: cifra(f.seleccionar),
        activa: f.seleccionar < f.ordenar,
        oculto: k === ultima,
      },
      {
        nombre: "Ordenar y leer",
        valor: cifra(f.ordenar),
        activa: f.seleccionar >= f.ordenar,
        oculto: k === ultima,
      },
    ],
    texto:
      k === 0
        ? `${cifra(n)} valores y una consulta: quickselect, ${cifra(f.seleccionar)} comparaciones medidas. Ordenar y leer, ${cifra(f.ordenar)}.`
        : `${f.q} consultas: ${cifra(f.seleccionar)} con quickselect y ${cifra(f.ordenar)} ordenando una vez.`,
  }));
  const f = filas[ultima]!;
  pasos[ultima] = {
    ...pasos[ultima]!,
    pregunta: {
      texto: `Con ${f.q} consultas de rangos distintos, ¿qué sale más barato en total?`,
      opciones: ["Un quickselect por consulta", "Ordenar una vez y leer"],
      respuesta:
        f.seleccionar < f.ordenar
          ? "Un quickselect por consulta"
          : "Ordenar una vez y leer",
      pista: "Ordenar se paga una vez. Quickselect, en cada consulta.",
    },
  };
  pasos.push({
    ...base,
    hasta: filas.length,
    datos: pasos[ultima]!.datos.map(({ oculto: _, ...d }) => d),
    texto: cruce
      ? `Ordenar empieza a ganar hacia las ${cruce.q} consultas. Con ${f.q}, gana por ${decimal(f.seleccionar / f.ordenar)} veces. Lo que importa es el total.`
      : `Con este n, quickselect sigue ganando en las ${f.q} consultas.`,
  });
  return pasos;
}

export type EntradaConstante = "azar" | "ordenado";

export const ENTRADAS_CONSTANTE: { id: EntradaConstante; nombre: string }[] = [
  { id: "azar", nombre: "Array barajado" },
  { id: "ordenado", nombre: "Array ya ordenado" },
];

export interface FilaConstante {
  n: number;
  fijo: number;
  azar: number;
  garantia: number;
  hibrido: number;
}

const TAMANOS_CONSTANTE = [250, 500, 1000, 2000, 4000, 8000];

export const medirConstante = (entrada: EntradaConstante) =>
  guardado(`constante:${entrada}`, () =>
    TAMANOS_CONSTANTE.map((n): FilaConstante => {
      const a = entrada === "azar" ? barajado(n, 5) : ascendente(n);
      const k = Math.ceil(n / 2);
      return {
        n,
        fijo: correrSeleccion(a, k, "ultimo").comparaciones,
        azar: mediaAzar(a, k, 7),
        garantia: seleccionSegura(a, k).comparaciones,
        hibrido: correrHibrido(a, k),
      };
    }),
  );

export function pasosConstante(entrada: EntradaConstante): PasoReparto[] {
  const filas = medirConstante(entrada);
  const base = {
    forma: "linea" as const,
    marcas: filas.map((f) => cifra(f.n)),
    ejeX: "n, valores",
    ejeY: "Comparaciones",
    log: true,
    series: [
      {
        nombre: "Mediana de medianas",
        valores: filas.map((f) => f.garantia),
        tono: "heroe" as const,
      },
      {
        nombre: "Al azar",
        valores: filas.map((f) => f.azar),
        tono: "base" as const,
      },
      {
        nombre: "Híbrido",
        valores: filas.map((f) => f.hibrido),
        tono: "referencia" as const,
      },
      {
        nombre: "Último fijo",
        valores: filas.map((f) => f.fijo),
        tono: "referencia" as const,
      },
    ],
  };
  const ultima = filas.length - 1;
  const conPregunta = entrada === "ordenado";
  const pasos: PasoReparto[] = filas.map((f, k) => {
    const oculto = conPregunta && k === ultima;
    return {
      ...base,
      hasta: k + 1,
      datos: [
        { nombre: "n", valor: cifra(f.n) },
        { nombre: "Garantía", valor: cifra(f.garantia), activa: true, oculto },
        { nombre: "Al azar", valor: cifra(f.azar) },
        { nombre: "Híbrido", valor: cifra(f.hibrido) },
        { nombre: "Último fijo", valor: cifra(f.fijo), oculto },
      ],
      texto: `n = ${cifra(f.n)}: ${cifra(f.garantia)} con la mediana de medianas, ${cifra(f.azar)} al azar, ${cifra(f.hibrido)} con el híbrido y ${cifra(f.fijo)} con el último fijo.`,
    };
  });
  const f = filas[ultima]!;
  if (conPregunta) {
    const razon = f.fijo / f.garantia;
    const respuesta =
      razon > 50
        ? "Más de 50 veces"
        : razon > 5
          ? "Unas 10 veces"
          : "Un poco más";
    pasos[ultima] = {
      ...pasos[ultima]!,
      pregunta: {
        texto: `Con n = ${cifra(f.n)} y el array ordenado, ¿cuánto más gasta el último fijo que la mediana de medianas?`,
        opciones: ["Un poco más", "Unas 10 veces", "Más de 50 veces"],
        respuesta,
        pista: "El último fijo crece como n²; la garantía, como n.",
      },
    };
  }
  pasos.push({
    ...base,
    hasta: filas.length,
    datos: pasos[ultima]!.datos.map(({ oculto: _, ...d }) => d),
    texto:
      entrada === "azar"
        ? `Sobre datos barajados, la garantía gasta ${decimal(f.garantia / f.azar)} veces lo del azar: esa es su constante alta. Cambia al array ordenado.`
        : `El híbrido arranca barato y, tras ${2 * Math.ceil(Math.log2(f.n))} particiones sin acabar, pasa a la mediana de medianas: paga ${cifra(f.hibrido)}, lejos de los ${cifra(f.fijo)} del último fijo.`,
  });
  return pasos;
}
