import type { PasoDeEscena } from "./alg-pregunta";
import { cifra, dados, type DatoEscena } from "./quicksort";

export type Matriz = readonly (readonly number[])[];

export const A_EJEMPLO: Matriz = [
  [1, 2],
  [3, 4],
];
export const B_EJEMPLO: Matriz = [
  [5, 6],
  [7, 8],
];
export const C_EJEMPLO: Matriz = [
  [19, 22],
  [43, 51],
];

export function multiplicar(A: Matriz, B: Matriz) {
  let productos = 0;
  const m = A.map((fila) =>
    B[0]!.map((_, j) => {
      let suma = 0;
      fila.forEach((v, k) => {
        suma += v * B[k]![j]!;
        productos += 1;
      });
      return suma;
    }),
  );
  return { m, productos };
}

export function porVector(A: Matriz, v: readonly number[]) {
  let productos = 0;
  const r = A.map((fila) => {
    let suma = 0;
    fila.forEach((x, k) => {
      suma += x * v[k]!;
      productos += 1;
    });
    return suma;
  });
  return { v: r, productos };
}

export interface Ronda {
  r: readonly number[];
  br: readonly number[];
  izq: readonly number[];
  der: readonly number[];
  fila: number | null;
  productos: number;
}

export function rondaFreivalds(
  A: Matriz,
  B: Matriz,
  C: Matriz,
  r: readonly number[],
): Ronda {
  const br = porVector(B, r);
  const izq = porVector(A, br.v);
  const der = porVector(C, r);
  const k = izq.v.findIndex((v, i) => v !== der.v[i]);
  return {
    r,
    br: br.v,
    izq: izq.v,
    der: der.v,
    fila: k < 0 ? null : k,
    productos: br.productos + izq.productos + der.productos,
  };
}

export const vectorAlAzar = (n: number, d: (hasta: number) => number) =>
  Array.from({ length: n }, () => d(2));

export const todosLosVectores = (n: number) =>
  Array.from({ length: 2 ** n }, (_, m) =>
    Array.from({ length: n }, (_, k) => (m >> (n - 1 - k)) & 1),
  );

export function conTrampa(C: Matriz, f: number, j: number): Matriz {
  const c = C.map((x) => [...x]);
  c[f]![j]! += 1;
  c[f]![(j + 1) % c.length]! -= 1;
  return c;
}

export const vectorTexto = (v: readonly number[]) => `(${v.join(", ")})`;

export type FaseFreivalds =
  "sorteo" | "br" | "izq" | "der" | "compara" | "resultado" | "fin";

export interface PasoFreivalds extends PasoDeEscena {
  fase: FaseFreivalds;
  r: readonly number[];
  br?: readonly number[];
  izq?: readonly number[];
  der?: readonly number[];
  fila?: number | null;
  ronda: number;
  productos: number;
  veredicto?: "falso" | "verdadero";
  lista: readonly Ronda[];
}

const SI_NO = ["Sí, coinciden", "No, difieren"];

export function trazarRonda(
  A: Matriz,
  B: Matriz,
  C: Matriz,
  semilla: number,
  rondas: number,
): PasoFreivalds[] {
  const d = dados(semilla);
  const n = A.length;
  const pasos: PasoFreivalds[] = [];
  const lista: Ronda[] = [];
  let productos = 0;
  const base = (ronda: number) => ({ ronda, productos, lista: [...lista] });
  for (let ronda = 1; ronda <= rondas; ronda += 1) {
    const q = rondaFreivalds(A, B, C, vectorAlAzar(n, d));
    const coinciden = q.fila === null;
    if (ronda === 1) {
      pasos.push({
        ...base(ronda),
        fase: "sorteo",
        r: q.r,
        texto: `Ronda 1. Las monedas dan r = ${vectorTexto(q.r)}: cada posición vale 0 o 1 con la misma probabilidad.`,
      });
      productos += n * n;
      pasos.push({
        ...base(ronda),
        fase: "br",
        r: q.r,
        br: q.br,
        texto: `B × r da un vector: ${vectorTexto(q.br)}. Costó ${n * n} productos.`,
      });
      productos += n * n;
      pasos.push({
        ...base(ronda),
        fase: "izq",
        r: q.r,
        br: q.br,
        izq: q.izq,
        texto: `A por ese vector da ${vectorTexto(q.izq)}. Otros ${n * n} productos, y A × B sigue sin calcularse.`,
      });
      productos += n * n;
      pasos.push({
        ...base(ronda),
        fase: "der",
        r: q.r,
        br: q.br,
        izq: q.izq,
        der: q.der,
        texto: `C × r da ${vectorTexto(q.der)}. Si C fuera el producto, los dos vectores serían iguales.`,
        pregunta: {
          texto: "Mira los dos vectores de la derecha. ¿Coinciden?",
          opciones: SI_NO,
          respuesta: coinciden ? SI_NO[0]! : SI_NO[1]!,
          pista: "Compara posición por posición.",
        },
      });
    } else {
      productos += 3 * n * n;
    }
    lista.push(q);
    const prueba = !coinciden;
    pasos.push({
      ...base(ronda),
      fase: "resultado",
      r: q.r,
      br: q.br,
      izq: q.izq,
      der: q.der,
      fila: q.fila,
      texto: prueba
        ? `Ronda ${ronda}: r = ${vectorTexto(q.r)}. La posición ${q.fila} difiere: ${q.izq[q.fila!]} y ${q.der[q.fila!]}.`
        : `Ronda ${ronda}: r = ${vectorTexto(q.r)}. Coinciden, y eso no prueba nada todavía: otra ronda.`,
    });
    if (prueba) {
      pasos.push({
        ...base(ronda),
        fase: "fin",
        r: q.r,
        br: q.br,
        izq: q.izq,
        der: q.der,
        fila: q.fila,
        veredicto: "falso",
        texto: `Devuelve falso, y es seguro: una fila distinta es una prueba. Tras ${ronda} ${ronda === 1 ? "ronda" : "rondas"}, ${productos} productos.`,
      });
      return pasos;
    }
  }
  const q = lista.at(-1)!;
  pasos.push({
    ...base(rondas),
    fase: "fin",
    r: q.r,
    br: q.br,
    izq: q.izq,
    der: q.der,
    fila: null,
    veredicto: "verdadero",
    texto: `Devuelve verdadero tras ${rondas} rondas y ${productos} productos. Puede equivocarse: quizá ninguna moneda dio con el error.`,
  });
  return pasos;
}

const detectados = (lista: readonly Ronda[]) =>
  lista.filter((f) => f.fila !== null).length;

export function trazarVectores(
  A: Matriz,
  B: Matriz,
  C: Matriz,
): PasoFreivalds[] {
  const n = A.length;
  const todos = todosLosVectores(n).map((r) => rondaFreivalds(A, B, C, r));
  const pasos: PasoFreivalds[] = [
    {
      fase: "sorteo",
      r: todos[0]!.r,
      ronda: 0,
      productos: 0,
      lista: [],
      texto: `Con n = ${n} solo hay ${todos.length} vectores posibles. Se prueban todos sobre esta C.`,
    },
  ];
  todos.forEach((q, k) => {
    const lista = todos.slice(0, k);
    const comun = { r: q.r, br: q.br, izq: q.izq, der: q.der, ronda: k + 1 };
    if (k === 2)
      pasos.push({
        ...comun,
        fase: "der",
        productos: k * 3 * n * n,
        lista,
        texto: `Para r = ${vectorTexto(q.r)} las cuentas están a la derecha.`,
        pregunta: {
          texto: `Con r = ${vectorTexto(q.r)}, ¿las dos cuentas delatan a C?`,
          opciones: ["Sí, difieren", "No, coinciden"],
          respuesta: q.fila === null ? "No, coinciden" : "Sí, difieren",
          pista: "Compara A × (B × r) con C × r, posición por posición.",
        },
      });
    pasos.push({
      ...comun,
      fase: "resultado",
      fila: q.fila,
      productos: (k + 1) * 3 * n * n,
      lista: todos.slice(0, k + 1),
      texto:
        q.fila === null
          ? `r = ${vectorTexto(q.r)}: las dos cuentas dan ${vectorTexto(q.izq)}. No se detecta.`
          : `r = ${vectorTexto(q.r)}: ${vectorTexto(q.izq)} contra ${vectorTexto(q.der)}. Detectado en la posición ${q.fila}.`,
    });
  });
  const ultimo = pasos.at(-1)!;
  pasos.push({
    ...ultimo,
    fase: "fin",
    texto: ultimo.lista.every((q) => q.fila === null)
      ? `C es el producto: ningún vector puede delatarla.`
      : `${detectados(ultimo.lista)} de ${todos.length} vectores lo detectan. Toca otra celda de C y mira si baja de la mitad.`,
  });
  return pasos;
}

export function trazarFijo(A: Matriz, B: Matriz, C: Matriz): PasoFreivalds[] {
  const n = A.length;
  const fijo = Array.from({ length: n }, () => 1);
  const otros = todosLosVectores(n)
    .filter((r) => r.some((v) => v === 0))
    .map((r) => rondaFreivalds(A, B, C, r));
  const q = rondaFreivalds(A, B, C, fijo);
  const pasos: PasoFreivalds[] = [
    {
      fase: "resultado",
      r: fijo,
      br: q.br,
      izq: q.izq,
      der: q.der,
      fila: q.fila,
      ronda: 1,
      productos: 3 * n * n,
      lista: [q],
      texto:
        q.fila === null
          ? `C está mal, y con el vector fijo ${vectorTexto(fijo)} las cuentas coinciden: el error se cancela dentro de cada fila.`
          : `Con esta C el vector ${vectorTexto(fijo)} sí detecta el error. Toca una celda: la trampa suma 1 ahí y resta 1 a su vecina.`,
      pregunta: {
        texto:
          "Si el programa usara siempre este vector, ¿repetirlo mil veces ayudaría?",
        opciones: ["Sí, cada vez es otra ronda", "No, da siempre lo mismo"],
        respuesta: "No, da siempre lo mismo",
        pista: "Sin moneda, las mil rondas hacen la misma cuenta.",
      },
    },
  ];
  otros.forEach((o, k) => {
    const lista = [q, ...otros.slice(0, k + 1)];
    pasos.push({
      fase: "resultado",
      r: o.r,
      br: o.br,
      izq: o.izq,
      der: o.der,
      fila: o.fila,
      ronda: k + 2,
      productos: (k + 2) * 3 * n * n,
      lista,
      texto:
        o.fila === null
          ? `r = ${vectorTexto(o.r)} tampoco la detecta.`
          : `r = ${vectorTexto(o.r)}, un vector que la trampa no pudo prever, la delata en la posición ${o.fila}.`,
    });
  });
  pasos.push({
    ...pasos.at(-1)!,
    fase: "fin",
    texto:
      "Quien conoce un vector fijo escribe una C que lo pasa. Un vector al azar no se conoce: es el adversario otra vez.",
  });
  return pasos;
}

export interface Par {
  r0: readonly number[];
  r1: readonly number[];
  conCero: number;
  conUno: number;
}

export interface PasoDomino extends PasoDeEscena {
  D: Matriz;
  celda?: { f: number; j: number; d: number } | undefined;
  pares: readonly Par[];
  datos: DatoEscena[];
}

export function trazarDomino(A: Matriz, B: Matriz, C: Matriz): PasoDomino[] {
  const { m } = multiplicar(A, B);
  const D = m.map((f, i) => f.map((v, j) => v - C[i]![j]!));
  const n = A.length;
  let celda: PasoDomino["celda"];
  D.some((fila, f) =>
    fila.some((d, j) => {
      if (d === 0) return false;
      celda = { f, j, d };
      return true;
    }),
  );
  if (!celda)
    return [
      {
        D,
        pares: [],
        datos: [{ nombre: "D", valor: "toda ceros" }],
        texto: `C es correcta: D son solo ceros, D × r da cero con cualquier r, y el algoritmo nunca dice falso. Toca una celda para romperla.`,
      },
    ];
  const { f, j, d } = celda;
  const pares = todosLosVectores(n)
    .filter((r) => r[j] === 0)
    .map((r0): Par => {
      const r1 = r0.map((v, k) => (k === j ? 1 : v));
      return {
        r0,
        r1,
        conCero: porVector(D, r0).v[f]!,
        conUno: porVector(D, r1).v[f]!,
      };
    });
  const datos = (k: number): DatoEscena[] => [
    { nombre: `d, fila ${f} y columna ${j}`, valor: String(d), activa: true },
    { nombre: "Parejas vistas", valor: `${k} de ${pares.length}` },
    { nombre: "Vectores posibles", valor: String(2 ** n) },
  ];
  const pasos: PasoDomino[] = [
    {
      D,
      celda,
      pares: [],
      datos: datos(0),
      texto: `D = A × B − C. Si C es correcta, D son solo ceros. Aquí la fila ${f}, columna ${j} vale ${d}: esa celda delata el error.`,
    },
  ];
  pares.forEach((p, k) => {
    const hecho = pares.slice(0, k + 1);
    if (k === 0)
      pasos.push({
        D,
        celda,
        pares: [],
        datos: datos(0),
        texto: `Junta los vectores de dos en dos: iguales en todo, salvo en la posición ${j}.`,
        pregunta: {
          texto: `La fila ${f} de D × r vale s con r[${j}] = 0, y s + ${d} con r[${j}] = 1. ¿Pueden valer 0 los dos?`,
          opciones: ["Sí", "No"],
          respuesta: "No",
          pista: `Difieren en ${d}, que no es cero.`,
        },
      });
    pasos.push({
      D,
      celda,
      pares: hecho,
      datos: datos(k + 1),
      texto: `Pareja ${k + 1}: ${vectorTexto(p.r0)} da ${p.conCero} y ${vectorTexto(p.r1)} da ${p.conUno}. Los dos difieren en ${d}, así que al menos uno no es 0.`,
    });
  });
  pasos.push({
    D,
    celda,
    pares,
    datos: datos(pares.length),
    texto: `De cada pareja, al menos un vector delata a C. Por eso una ronda acierta con probabilidad 1/2 o más, con cualquier C equivocada.`,
  });
  return pasos;
}

export interface PasoMedida extends PasoDeEscena {
  marcas: readonly number[];
  ejeX: string;
  ejeY: string;
  series: readonly {
    nombre: string;
    valores: readonly (number | null)[];
    tono?: "heroe" | "base" | "referencia";
  }[];
  hasta: number;
  datos: DatoEscena[];
}

const TAMANOS = [10, 20, 40, 80, 160] as const;
const memo = new Map<string, { producto: number; comprobar: number }[]>();

function contar(k: number) {
  const clave = String(k);
  const guardado = memo.get(clave);
  if (guardado) return guardado;
  const d = dados(k + 1);
  const filas = TAMANOS.map((n) => {
    const azar = () =>
      Array.from({ length: n }, () => Array.from({ length: n }, () => d(10)));
    const A = azar();
    const B = azar();
    const { m, productos } = multiplicar(A, B);
    let comprobar = 0;
    for (let ronda = 0; ronda < k; ronda += 1)
      comprobar += rondaFreivalds(A, B, m, vectorAlAzar(n, d)).productos;
    return { producto: productos, comprobar };
  });
  memo.set(clave, filas);
  return filas;
}

export function pasosCostoFreivalds(k: number): PasoMedida[] {
  const filas = contar(k);
  const base = {
    marcas: TAMANOS,
    ejeX: "n, tamaño de las matrices",
    ejeY: "Productos",
    series: [
      {
        nombre: "Calcular A × B",
        valores: filas.map((f) => f.producto),
        tono: "base" as const,
      },
      {
        nombre: `Comprobar, ${k} ${k === 1 ? "ronda" : "rondas"}`,
        valores: filas.map((f) => f.comprobar),
        tono: "heroe" as const,
      },
    ],
  };
  const datos = (i: number): DatoEscena[] => [
    { nombre: "n", valor: String(TAMANOS[i]) },
    { nombre: "Calcular A × B", valor: cifra(filas[i]!.producto) },
    { nombre: "Comprobar", valor: cifra(filas[i]!.comprobar), activa: true },
  ];
  const pasos = filas.map((f, i): PasoMedida => ({
    ...base,
    hasta: i + 1,
    datos: datos(i),
    texto: `Con n = ${TAMANOS[i]}: ${cifra(f.producto)} productos para calcular y ${cifra(f.comprobar)} para comprobar ${k} ${k === 1 ? "vez" : "veces"}.`,
  }));
  pasos[2] = {
    ...pasos[1]!,
    pregunta: {
      texto:
        "Al duplicar n, ¿por cuánto se multiplican los productos de comprobar?",
      opciones: ["Por 2", "Por 4", "Por 8"],
      respuesta: "Por 4",
      pista: "Cada producto de matriz por vector son n filas de n productos.",
    },
    texto: `Cada ronda cuesta 3 n² productos, siempre, sea cual sea el resultado de las monedas.`,
  };
  pasos.splice(3, 0, {
    ...base,
    hasta: 3,
    datos: datos(2),
    texto: `n = 40: ${cifra(filas[2]!.producto)} para calcular y ${cifra(filas[2]!.comprobar)} para comprobar.`,
  });
  pasos.push({
    ...base,
    hasta: filas.length,
    datos: datos(filas.length - 1),
    texto: `El costo es O(k · n²) en todos los casos, frente a unos n³. La probabilidad de error la eliges tú, pagando rondas.`,
  });
  return pasos;
}

export type LecturaMatrices =
  { ok: true; A: number[][]; B: number[][] } | { ok: false; error: string };

const leerMatriz = (texto: string) => {
  const filas = texto.split(";").map((f) =>
    f
      .trim()
      .split(/[\s,]+/)
      .filter(Boolean),
  );
  const n = filas.length;
  if (n < 2 || n > 3 || filas.some((f) => f.length !== n)) return undefined;
  if (filas.flat().some((v) => !/^\d$/.test(v))) return undefined;
  return filas.map((f) => f.map(Number));
};

export function leerMatrices(texto: string): LecturaMatrices {
  const trozos = texto.split("|");
  const A = trozos[0] === undefined ? undefined : leerMatriz(trozos[0]);
  const B = trozos[1] === undefined ? undefined : leerMatriz(trozos[1]);
  if (trozos.length !== 2 || !A || !B)
    return {
      ok: false,
      error:
        "Escribe dos matrices cuadradas de 2 × 2 o 3 × 3, con cifras de 0 a 9: 1 2; 3 4 | 5 6; 7 8.",
    };
  if (A.length !== B.length)
    return {
      ok: false,
      error: "Las dos matrices deben tener el mismo tamaño.",
    };
  return { ok: true, A, B };
}
