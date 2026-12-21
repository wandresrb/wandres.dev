import { leerNumeros, type Lectura } from "./alg-entrada";
import type { PasoDeEscena, Pregunta } from "./alg-pregunta";
import { cifra, dados, type DatoEscena } from "./quicksort";

export const P = 97;
export const M = 8;
export const P_CHICO = 17;
export const M_CHICO = 5;
export const P_PERFECTA = 47;

export const CLAVES_ATAQUE = [1, 9, 17, 25, 33, 41, 49, 57, 65, 73, 81, 89];
export const CLAVES_EJEMPLO = [1, 6, 8, 11, 14];
export const CLAVES_PERFECTA = [1, 6, 8, 11, 14, 23, 31, 40];

export interface Funcion {
  a: number;
  b: number;
  p: number;
  m: number;
}

export const MOD_OCHO: Funcion = { a: 1, b: 0, p: P, m: M };

export const resto = (f: Funcion, x: number) => (f.a * x + f.b) % f.p;
export const h = (f: Funcion, x: number) => resto(f, x) % f.m;

const dec = (v: number, d = 2) => v.toFixed(d).replace(".", ",");
const pct = (v: number) => `${dec(v * 100, 1)} %`;
const veces = (n: number, uno: string, varios: string) =>
  `${n} ${n === 1 ? uno : varios}`;
const opciones = (...v: (string | number)[]) => [...new Set(v.map(String))];

function paraCada(p: number, m: number, visita: (f: Funcion) => void) {
  for (let a = 1; a < p; a++)
    for (let b = 0; b < p; b++) visita({ a, b, p, m });
}

export type Sacar = () => readonly [number, number];

export function sacarDeSemilla(
  semilla: number,
  p: number,
  guion: readonly (readonly [number, number])[] = [],
): Sacar {
  const d = dados(semilla);
  let k = 0;
  return () => {
    const dado = guion[k];
    k += 1;
    return dado ?? [1 + d(p - 1), d(p)];
  };
}

export function guionDeSorteos(
  semilla: number,
  cuantos: number,
  p = P,
  m = M,
): Funcion[] {
  const sacar = sacarDeSemilla(semilla, p);
  return Array.from({ length: cuantos }, () => {
    const [a, b] = sacar();
    return { a, b, p, m };
  });
}

export function leerClaves(
  texto: string,
  max: number,
  largoMax = 12,
  largoMin = 2,
): Lectura {
  const l = leerNumeros(texto, { min: 0, max, largoMin, largoMax });
  if (!l.ok) return l;
  if (new Set(l.valores).size !== l.valores.length)
    return { ok: false, error: "Cada clave va una sola vez." };
  return l;
}

function insertar(cubetas: number[][], c: number, clave: number) {
  let comparaciones = 0;
  for (const y of cubetas[c]!) {
    comparaciones += 1;
    if (y === clave) return comparaciones;
  }
  cubetas[c]!.push(clave);
  return comparaciones;
}

const vacias = (m: number) => Array.from({ length: m }, () => [] as number[]);

export function repartir(claves: readonly number[], f: Funcion) {
  const cubetas = vacias(f.m);
  for (const x of claves) insertar(cubetas, h(f, x), x);
  return cubetas;
}

const mayorDe = (cubetas: readonly (readonly number[])[]) =>
  Math.max(0, ...cubetas.map((c) => c.length));
const copia = (cubetas: readonly (readonly number[])[]) =>
  cubetas.map((c) => [...c]);
const comparacionesDe = (cubetas: readonly (readonly number[])[]) =>
  cubetas.reduce((s, c) => s + (c.length * (c.length - 1)) / 2, 0);

export function ataqueContra(f: Funcion, n: number): number[] {
  const todas = Array.from({ length: f.p }, (_, x) => x);
  const cubetas = repartir(todas, f);
  const llena = cubetas.reduce((l, c) => (c.length > l.length ? c : l));
  return llena.slice(0, n);
}

export type FaseTabla =
  | "vacia"
  | "espera"
  | "inserta"
  | "barrido"
  | "elige"
  | "sorteo"
  | "op"
  | "fin";

export interface PasoTabla extends PasoDeEscena {
  fase: FaseTabla;
  m: number;
  cubetas: readonly (readonly number[])[];
  entra?: number | undefined;
  foco?: number | undefined;
  total: number;
  mayor: number;
  datos: readonly DatoEscena[];
  lineas: readonly number[];
  codigo: "insertar" | "hash" | "texto";
  ops: readonly string[];
  c?: number;
  pregunta?: Pregunta | undefined;
}

const datosFijos = (
  nombre: string,
  comparo: string,
  total: number,
  mayor: number,
) => [
  { nombre: "Función", valor: nombre },
  { nombre: "Esta clave compara", valor: comparo },
  { nombre: "Comparaciones", valor: cifra(total), activa: true },
  { nombre: "Cadena más larga", valor: String(mayor) },
];

export function trazarAtaque(
  claves: readonly number[],
  f: Funcion = MOD_OCHO,
  preguntarEn = 3,
): PasoTabla[] {
  const nombre = "x mod 8";
  const cubetas = vacias(f.m);
  let total = 0;
  const pasos: PasoTabla[] = [];
  const base = {
    m: f.m,
    lineas: [] as number[],
    codigo: "insertar" as const,
    ops: [],
  };
  pasos.push({
    ...base,
    fase: "vacia",
    cubetas: copia(cubetas),
    entra: claves[0],
    total,
    mayor: 0,
    datos: datosFijos(nombre, "·", 0, 0),
    texto: `La tabla tiene ${f.m} posiciones y la función es x mod ${f.m}. El código es público: el atacante la conoce.`,
    lineas: [0],
  });
  claves.forEach((x, k) => {
    const c = h(f, x);
    const delante = cubetas[c]!.length;
    if (k === preguntarEn && delante >= 2)
      pasos.push({
        ...base,
        fase: "espera",
        cubetas: copia(cubetas),
        entra: x,
        foco: c,
        total,
        mayor: mayorDe(cubetas),
        datos: datosFijos(nombre, "·", total, mayorDe(cubetas)),
        lineas: [1],
        texto: "",
        pregunta: {
          texto: `La clave ${x} cae en la posición ${c}, donde ya hay ${delante}. ¿Con cuántas claves se compara?`,
          opciones: opciones(1, delante, delante + 1),
          respuesta: String(delante),
          pista:
            "Antes de agregarla hay que mirar que no esté: recorre la cadena entera.",
        },
      });
    const comparo = insertar(cubetas, c, x);
    total += comparo;
    pasos.push({
      ...base,
      fase: "inserta",
      cubetas: copia(cubetas),
      entra: claves[k + 1],
      foco: c,
      total,
      mayor: mayorDe(cubetas),
      datos: datosFijos(nombre, String(comparo), total, mayorDe(cubetas)),
      lineas: comparo ? [2, 3] : [4],
      texto:
        comparo === 0
          ? `${x} mod ${f.m} = ${c}: la posición está libre, sin comparar nada.`
          : `${x} mod ${f.m} = ${c}: compara con ${veces(comparo, "clave", "claves")} antes de entrar.`,
    });
  });
  const mayor = mayorDe(cubetas);
  const n = claves.length;
  pasos.push({
    ...base,
    fase: "fin",
    cubetas: copia(cubetas),
    total,
    mayor,
    datos: datosFijos(nombre, "·", total, mayor),
    texto:
      mayor === n
        ? `Las ${n} claves forman una sola cadena: ${n} × ${n - 1} / 2 = ${total} comparaciones. La tabla se volvió una lista.`
        : mayor <= 2
          ? `Con estas claves la función reparte bien: ${veces(total, "comparación", "comparaciones")}. Busca claves con el mismo resto.`
          : `La cadena más larga tiene ${mayor} claves y costó ${veces(total, "comparación", "comparaciones")}. Busca claves con el mismo resto para alargarla.`,
  });
  return pasos;
}

const datosFuncion = (f: Funcion, total: number, mayor: number) => [
  { nombre: "a", valor: String(f.a) },
  { nombre: "b", valor: String(f.b) },
  { nombre: "Comparaciones", valor: cifra(total), activa: true },
  { nombre: "Cadena más larga", valor: String(mayor) },
];

export function trazarBarrido(a: number, b: number): PasoTabla[] {
  const f: Funcion = { a, b, p: P, m: M };
  const todas = repartir(
    Array.from({ length: P }, (_, x) => x),
    f,
  );
  const base = {
    m: M,
    lineas: [] as number[],
    codigo: "insertar" as const,
    ops: [],
  };
  const llena = todas.reduce((l, c) => (c.length > l.length ? c : l));
  const foco = todas.indexOf(llena);
  const minimo = Math.ceil(P / M);
  const atacantes = ataqueContra(f, 12);
  const solas = vacias(M);
  solas[foco] = atacantes;
  const total = comparacionesDe(solas);
  return [
    {
      ...base,
      fase: "vacia",
      cubetas: vacias(M),
      total: 0,
      mayor: 0,
      datos: datosFuncion(f, 0, 0),
      texto: `Esta función multiplica por ${a}, suma ${b} y saca dos restos. Sigue siendo fija y pública, y hay ${P} claves posibles para ${M} posiciones.`,
    },
    {
      ...base,
      fase: "espera",
      cubetas: vacias(M),
      total: 0,
      mayor: 0,
      datos: datosFuncion(f, 0, 0),
      texto: "",
      pregunta: {
        texto: `${P} claves caen en ${M} posiciones. ¿Cuántas recibe, como mínimo, la posición más llena?`,
        opciones: opciones(M, minimo, P),
        respuesta: String(minimo),
        pista: `Si ninguna pasara de ${minimo - 1}, solo cabrían ${(minimo - 1) * M} claves.`,
      },
    },
    {
      ...base,
      fase: "barrido",
      cubetas: copia(todas),
      foco,
      total: 0,
      mayor: llena.length,
      datos: datosFuncion(f, 0, llena.length),
      texto: `El atacante calcula h(x) para las ${P} claves en su propia máquina, sin tocar tu servidor. La posición ${foco} recibe ${llena.length}.`,
    },
    {
      ...base,
      fase: "elige",
      cubetas: copia(solas),
      foco,
      total,
      mayor: atacantes.length,
      datos: datosFuncion(f, total, atacantes.length),
      lineas: [2, 3],
      texto: `Envía ${atacantes.length} de esas claves y la tabla vuelve a ser una lista: ${total} comparaciones. Ninguna función fija se salva de quien la conoce.`,
    },
  ];
}

export function trazarSorteo(
  claves: readonly number[],
  funciones: readonly Funcion[],
  filtrada: boolean,
): PasoTabla[] {
  const base = {
    m: M,
    lineas: [] as number[],
    codigo: "insertar" as const,
    ops: [],
  };
  const inicial = repartir(claves, MOD_OCHO);
  const antes = comparacionesDe(inicial);
  const pasos: PasoTabla[] = [
    {
      ...base,
      fase: "vacia",
      cubetas: inicial,
      total: antes,
      mayor: mayorDe(inicial),
      datos: [
        { nombre: "Función", valor: "x mod 8" },
        { nombre: "Claves", valor: String(claves.length) },
        { nombre: "Comparaciones", valor: cifra(antes), activa: true },
        { nombre: "Cadena más larga", valor: String(mayorDe(inicial)) },
      ],
      texto: filtrada
        ? "La tabla sortea su función, pero ahora el atacante puede verla: un log público, un error en pantalla o unos tiempos de respuesta medidos."
        : "Las claves ya están enviadas y así caen con x mod 8. Solo ahora la tabla elige su función.",
    },
  ];
  if (mayorDe(inicial) > 3 || filtrada)
    pasos.push({
      ...pasos[0]!,
      fase: "espera",
      texto: "",
      pregunta: filtrada
        ? {
            texto:
              "Si el atacante conoce a y b antes de enviar sus claves, ¿qué pasa con el sorteo?",
            opciones: ["No sirve de nada", "Sigue protegiendo"],
            respuesta: "No sirve de nada",
            pista: "Con a y b en la mano, la función es tan fija como x mod 8.",
          }
        : {
            texto:
              "Se sortean a y b entre 9312 funciones. ¿Qué crees que pasa con la cadena más larga?",
            opciones: ["Se deshace", "Sigue entera"],
            respuesta: "Se deshace",
            pista:
              "Esas claves se eligieron contra x mod 8, y x mod 8 ya no es la función que corre.",
          },
    });
  let peor = 0;
  funciones.forEach((f, k) => {
    const usadas = filtrada ? ataqueContra(f, claves.length) : claves;
    const cubetas = repartir(usadas, f);
    const mayor = mayorDe(cubetas);
    const total = comparacionesDe(cubetas);
    peor = Math.max(peor, mayor);
    pasos.push({
      ...base,
      fase: "sorteo",
      cubetas,
      foco:
        mayor > 1 ? cubetas.findIndex((c) => c.length === mayor) : undefined,
      total,
      mayor,
      datos: datosFuncion(f, total, mayor),
      texto: filtrada
        ? `Sorteo ${k + 1}: a = ${f.a}, b = ${f.b}. El atacante lo vio, calculó otras claves y volvió a llenar una posición.`
        : `Sorteo ${k + 1}: a = ${f.a}, b = ${f.b}. Las mismas claves, ahora en cadenas de hasta ${mayor}: ${veces(total, "comparación", "comparaciones")}, no ${antes}.`,
    });
  });
  const ultimo = pasos.at(-1)!;
  pasos.push({
    ...ultimo,
    fase: "fin",
    texto: filtrada
      ? "El azar protege solo mientras el atacante no lo conozca. Lo que importa es el orden: primero sus claves, después tu sorteo."
      : `En ${funciones.length} sorteos, la peor cadena fue de ${peor}. El atacante conoce la familia entera y aun así no sabe qué función salió.`,
  });
  return pasos;
}

export function trazarFuncion(
  f: Funcion,
  claves: readonly number[],
  preguntarEn = 2,
): PasoTabla[] {
  const cubetas = vacias(f.m);
  const pasos: PasoTabla[] = [];
  const base = { m: f.m, codigo: "hash" as const, ops: [] };
  const datos = (
    x: number | undefined,
    u?: number,
    v?: number,
    r?: number,
    c?: number,
    oculta = false,
  ) => [
    { nombre: "x", valor: x === undefined ? "·" : String(x) },
    {
      nombre: `${f.a} × x`,
      valor: u === undefined ? "·" : String(u),
      activa: u !== undefined && v === undefined,
    },
    {
      nombre: `+ ${f.b}`,
      valor: v === undefined ? "·" : String(v),
      activa: v !== undefined && r === undefined,
    },
    {
      nombre: `mod ${f.p}`,
      valor: r === undefined ? "·" : String(r),
      activa: r !== undefined && c === undefined,
    },
    {
      nombre: `mod ${f.m}`,
      valor: c === undefined ? "·" : String(c),
      activa: c !== undefined,
      oculto: oculta,
    },
  ];
  pasos.push({
    ...base,
    fase: "vacia",
    cubetas: vacias(f.m),
    entra: claves[0],
    total: 0,
    mayor: 0,
    datos: datos(undefined),
    lineas: [0],
    texto: `Esta función se identifica con a = ${f.a} y b = ${f.b}. Sigue a la clave ${claves[0]} por las estaciones.`,
  });
  claves.forEach((x, k) => {
    const u = f.a * x;
    const v = u + f.b;
    const r = v % f.p;
    const c = r % f.m;
    const mismo = {
      cubetas: copia(cubetas),
      total: 0,
      mayor: mayorDe(cubetas),
    };
    if (k === 0) {
      pasos.push(
        {
          ...base,
          ...mismo,
          fase: "op",
          entra: x,
          datos: datos(x, u),
          lineas: [1],
          texto: `Multiplica: ${f.a} × ${x} = ${u}.`,
        },
        {
          ...base,
          ...mismo,
          fase: "op",
          entra: x,
          datos: datos(x, u, v),
          lineas: [2],
          texto: `Suma b: ${u} + ${f.b} = ${v}.`,
        },
        {
          ...base,
          ...mismo,
          fase: "op",
          entra: x,
          datos: datos(x, u, v, r),
          lineas: [3],
          texto: `Resto entre ${f.p}: ${r}. Este paso mezcla: el resultado ya no se parece a la clave.`,
        },
      );
    }
    if (k === preguntarEn)
      pasos.push({
        ...base,
        ...mismo,
        fase: "espera",
        entra: x,
        datos: datos(x, u, v, r, undefined),
        lineas: [3],
        texto: "",
        pregunta: {
          texto: `La clave ${x} dio ${r} después de mod ${f.p}. ¿En qué posición cae?`,
          opciones: Array.from({ length: f.m }, (_, i) => String(i)),
          respuesta: String(c),
          pista: `Es el resto de dividir ${r} entre ${f.m}.`,
        },
      });
    const delante = cubetas[c]!.length;
    insertar(cubetas, c, x);
    pasos.push({
      ...base,
      fase: "inserta",
      cubetas: copia(cubetas),
      entra: claves[k + 1],
      foco: c,
      total: 0,
      mayor: mayorDe(cubetas),
      datos: datos(x, u, v, r, c),
      lineas: [4],
      texto: delante
        ? `${r} mod ${f.m} = ${c}: la posición ya tenía ${veces(delante, "clave", "claves")}. Hay un choque.`
        : `${r} mod ${f.m} = ${c}: la clave ${x} entra en la posición ${c}.`,
    });
  });
  const juntas = cubetas.filter((c) => c.length > 1);
  pasos.push({
    ...base,
    fase: "fin",
    cubetas: copia(cubetas),
    total: 0,
    mayor: mayorDe(cubetas),
    datos: pasos.at(-1)!.datos,
    lineas: [],
    texto: juntas.length
      ? `Con a = ${f.a} y b = ${f.b} chocan ${juntas.map((c) => c.join(" y ")).join("; ")}. Cambia a y b: otra función, otros choques.`
      : `Con a = ${f.a} y b = ${f.b} no choca ninguna. Otra función da otros choques: sortear es elegir a y b.`,
  });
  return pasos;
}

export function trazarRam(clave: number | string): PasoTabla[] {
  const pasos: PasoTabla[] = [];
  const ops: string[] = [];
  const foto = (
    fase: FaseTabla,
    texto: string,
    lineas: number[],
    extra: Partial<PasoTabla> = {},
  ) => {
    const palabras =
      typeof clave === "number" ? 1 : Math.ceil(clave.length / 8);
    pasos.push({
      fase,
      m: M,
      cubetas: vacias(M),
      total: 0,
      mayor: 0,
      lineas,
      codigo: typeof clave === "number" ? "hash" : "texto",
      ops: [...ops],
      texto,
      datos: [
        { nombre: "Clave", valor: String(clave) },
        { nombre: "Palabras de memoria", valor: String(palabras) },
        { nombre: "Operaciones", valor: String(ops.length), activa: true },
      ],
      ...extra,
    });
  };
  if (typeof clave === "number") {
    const u = 3 * clave;
    const v = u + 2;
    const r = v % P;
    const c = r % M;
    foto(
      "vacia",
      `Cuenta lo que cuesta calcular h(${clave}). Cada casilla será una operación entre palabras.`,
      [0],
    );
    ops.push("×");
    foto("op", `Multiplicar: 3 × ${clave} = ${u}.`, [1]);
    ops.push("+");
    foto("op", `Sumar: ${u} + 2 = ${v}.`, [2]);
    ops.push("mod");
    foto("op", `Resto: ${v} mod ${P} = ${r}.`, [3]);
    ops.push("mod");
    foto(
      "fin",
      `Resto: ${r} mod ${M} = ${c}. Cuatro operaciones, con 8 posiciones o con mil millones: O(1).`,
      [4],
      { c },
    );
    return pasos;
  }
  let v = 0;
  foto(
    "vacia",
    `«${clave}» no cabe en un número pequeño: el hash tiene que mirar cada letra.`,
    [0, 1],
  );
  for (const letra of clave) {
    const codigo = letra.charCodeAt(0) - 96;
    v = (3 * v + codigo) % P;
    ops.push("×", "+", "mod");
    foto(
      "op",
      `Letra «${letra}», código ${codigo}: el acumulado pasa a ${v}. Tres operaciones más.`,
      [2, 3],
    );
  }
  ops.push("mod");
  const c = v % M;
  foto(
    "fin",
    `${ops.length} operaciones para ${clave.length} letras: el costo crece con la longitud. Lo que sigue vale para claves de una palabra.`,
    [4],
    { c },
  );
  return pasos;
}

export interface Celda {
  a: number;
  b: number;
  r: number;
  s: number;
  choca: boolean;
}

export function celdasDe(x: number, y: number, p = P_CHICO, m = M_CHICO) {
  const celdas: Celda[] = [];
  paraCada(p, m, (f) => {
    const r = resto(f, x);
    const s = resto(f, y);
    celdas.push({ a: f.a, b: f.b, r, s, choca: r % m === s % m });
  });
  return celdas;
}

export function contarChoques(x: number, y: number, p = P_CHICO, m = M_CHICO) {
  const celdas = celdasDe(x, y, p, m);
  return {
    total: celdas.length,
    choques: celdas.filter((c) => c.choca).length,
  };
}

export interface PasoRejilla extends PasoDeEscena {
  x: number;
  y: number;
  celdas: readonly Celda[];
  vista: "funciones" | "pares";
  hastaFila: number;
  foco?: { a: number; b: number } | undefined;
  columna?: number | undefined;
  franjas: boolean;
  datos: readonly DatoEscena[];
  lineas: readonly number[];
}

const FILAS = P_CHICO - 1;

const datosConteo = (x: number, y: number, vistos: number, choques: number) => [
  { nombre: "Claves", valor: `${x} y ${y}` },
  { nombre: "Funciones vistas", valor: String(vistos) },
  { nombre: "Chocan", valor: String(choques), activa: true },
  {
    nombre: "Proporción",
    valor: vistos ? dec(choques / vistos, 3) : "·",
  },
];

export function trazarContar(x: number, y: number): PasoRejilla[] {
  const celdas = celdasDe(x, y);
  const total = celdas.length;
  const base = { x, y, celdas, vista: "funciones" as const, franjas: true };
  const pasos: PasoRejilla[] = [
    {
      ...base,
      hastaFila: 0,
      datos: datosConteo(x, y, 0, 0),
      lineas: [],
      texto: "",
      pregunta: {
        texto: `Cada casilla es una función: la fila es a, la columna es b. Si ${x} y ${y} cayeran al azar en ${M_CHICO} posiciones, ¿en cuántas de las ${total} chocarían, más o menos?`,
        opciones: ["17", "54", "136"],
        respuesta: "54",
        pista: `Una de cada ${M_CHICO}: ${total} / ${M_CHICO} ≈ 54.`,
      },
    },
  ];
  let choques = 0;
  for (let a = 1; a <= FILAS; a++) {
    const fila = celdas.filter((c) => c.a === a);
    const aqui = fila.filter((c) => c.choca).length;
    choques += aqui;
    pasos.push({
      ...base,
      hastaFila: a,
      datos: datosConteo(x, y, a * P_CHICO, choques),
      lineas: [1, 2],
      texto: `a = ${a}: ${x} e ${y} chocan en ${veces(aqui, "función", "funciones")} de ${P_CHICO}. Van ${choques}.`,
    });
  }
  pasos.push({
    ...pasos.at(-1)!,
    lineas: [3],
    texto: `Chocan en ${choques} de ${total}: ${dec(choques / total, 3)}, menos que 1/${M_CHICO} = 0,2. La familia no evita el choque; lo vuelve raro.`,
  });
  return pasos;
}

export function trazarMismas(
  pares: readonly (readonly [number, number])[],
): PasoRejilla[] {
  const pasos: PasoRejilla[] = [];
  pares.forEach(([x, y], k) => {
    const celdas = celdasDe(x, y);
    const choques = celdas.filter((c) => c.choca).length;
    const base = {
      x,
      y,
      celdas,
      vista: "funciones" as const,
      hastaFila: FILAS,
      franjas: true,
      lineas: [3],
    };
    if (k === 1) {
      const anterior = pasos.at(-1)!;
      pasos.push({
        ...anterior,
        lineas: [],
        texto: "",
        pregunta: {
          texto: `Ahora las claves ${x} y ${y}${(x - y) % M_CHICO === 0 ? `, que dejan el mismo resto entre ${M_CHICO}: un mod ${M_CHICO} fijo las haría chocar siempre` : ""}. ¿En cuántas funciones chocan?`,
          opciones: opciones(choques, 272, 0),
          respuesta: String(choques),
          pista:
            "La rejilla cambia de dibujo, pero la cuenta no depende de las claves.",
        },
      });
    }
    pasos.push({
      ...base,
      datos: datosConteo(x, y, celdas.length, choques),
      texto:
        k === 0
          ? `${x} y ${y}: ${choques} funciones doradas de ${celdas.length}.`
          : `${x} y ${y}: otras casillas doradas, y otra vez ${choques}. Escribe tu peor par.`,
    });
  });
  return pasos;
}

const datosPrueba = (
  x: number,
  y: number,
  f: Celda,
  ocupadas: string,
  chocan: string,
) => [
  { nombre: "Función", valor: `a ${f.a}, b ${f.b}` },
  { nombre: `r, de ${x}`, valor: String(f.r) },
  { nombre: `s, de ${y}`, valor: String(f.s) },
  { nombre: "Pares distintos", valor: ocupadas },
  { nombre: "Chocan", valor: chocan, activa: chocan !== "·" },
];

export function trazarPrueba(x: number, y: number): PasoRejilla[] {
  const celdas = celdasDe(x, y);
  const total = celdas.length;
  const choques = celdas.filter((c) => c.choca).length;
  const foco = celdas.find((c) => c.a === 3 && c.b === 2)!;
  const r = foco.r;
  const mismos = Array.from({ length: P_CHICO }, (_, s) => s).filter(
    (s) => s !== r && s % M_CHICO === r % M_CHICO,
  );
  const base = { x, y, celdas, hastaFila: FILAS, foco };
  const antes = {
    ...base,
    vista: "funciones" as const,
    franjas: false,
    datos: datosPrueba(x, y, foco, "·", "·"),
  };
  const despues = { ...base, vista: "pares" as const };
  const k = mismos.length;
  return [
    {
      ...antes,
      lineas: [0, 1],
      texto: `Antes del último mod, cada función convierte ${x} e ${y} en dos números r y s. Con a = 3 y b = 2: r = ${foco.r}, s = ${foco.s}.`,
    },
    {
      ...antes,
      lineas: [0, 1],
      texto: "",
      pregunta: {
        texto: "¿Puede alguna de las 272 funciones dar r = s?",
        opciones: ["Sí, unas pocas", "Ninguna"],
        respuesta: "Ninguna",
        pista: `Si r = s, a × (${x} − ${y}) sería múltiplo de ${P_CHICO}, y un primo no divide a dos números menores que él.`,
      },
    },
    {
      ...despues,
      franjas: false,
      datos: datosPrueba(x, y, foco, "·", "·"),
      lineas: [0, 1],
      texto: `Primero. Cada función salta a la casilla (r, s) y la diagonal queda vacía: r = s obligaría a ${P_CHICO} a dividir a × (${x} − ${y}), y ${P_CHICO} es primo.`,
    },
    {
      ...despues,
      franjas: false,
      datos: datosPrueba(x, y, foco, String(total), "·"),
      lineas: [0, 1],
      texto: `Segundo. Hay ${P_CHICO} × 16 = ${total} casillas fuera de la diagonal y las ${total} funciones cayeron en casillas distintas. Dado (r, s) se despejan a y b, porque módulo un primo se puede dividir. Un sorteo uniforme de (a, b) es un sorteo uniforme de (r, s).`,
    },
    {
      ...despues,
      franjas: true,
      datos: datosPrueba(x, y, foco, String(total), String(choques)),
      lineas: [2],
      texto: `Tercero. h(${x}) = h(${y}) significa r mod ${M_CHICO} = s mod ${M_CHICO}: las funciones que chocan forman franjas.`,
    },
    {
      ...despues,
      franjas: true,
      columna: r,
      datos: datosPrueba(x, y, foco, String(total), String(choques)),
      lineas: [2],
      texto: "",
      pregunta: {
        texto: `Fija r = ${r}, que deja resto ${r % M_CHICO}. De los 16 valores restantes de s, ¿cuántos dejan el mismo resto?`,
        opciones: opciones(k, 5, 16),
        respuesta: String(k),
        pista: `Mira los números de 0 a 16 de ${M_CHICO} en ${M_CHICO}, empezando en ${r % M_CHICO}.`,
      },
    },
    {
      ...despues,
      franjas: true,
      columna: r,
      datos: datosPrueba(x, y, foco, String(total), String(choques)),
      lineas: [2, 3],
      texto: `Son ${k}: ${mismos.join(", ")}. Uno de cada ${M_CHICO}, más o menos: nunca más de (p − 1) / m = 16 / ${M_CHICO} = ${dec(16 / M_CHICO, 1)}.`,
    },
    {
      ...despues,
      franjas: true,
      datos: datosPrueba(x, y, foco, String(total), String(choques)),
      lineas: [3],
      texto: `Vale para cada r, y no se usó nada de ${x} ni de ${y}: ${choques} / ${total} ≤ 1/${M_CHICO}. Cualquier par de claves cumple la promesa.`,
    },
  ];
}

export interface SerieHash {
  nombre: string;
  valores: readonly (number | null)[];
  tono: "heroe" | "base" | "referencia";
}

export interface PasoMedida extends PasoDeEscena {
  clave: string;
  forma: "barras" | "linea";
  marcas: readonly (string | number)[];
  ejeX: string;
  ejeY: string;
  series: readonly SerieHash[];
  hasta?: number | undefined;
  datos: readonly DatoEscena[];
  lineas: readonly number[];
}

export function medirLargos(claves: readonly number[], p = P, m = M) {
  const suma = claves.map(() => 0);
  let funciones = 0;
  const cuenta = new Array<number>(m);
  paraCada(p, m, (f) => {
    funciones += 1;
    cuenta.fill(0);
    const c = claves.map((x) => h(f, x));
    for (const i of c) cuenta[i]! += 1;
    c.forEach((i, k) => {
      suma[k]! += cuenta[i]! - 1;
    });
  });
  return {
    funciones,
    largos: suma.map((s) => s / funciones),
    cota: (claves.length - 1) / m,
  };
}

export function trazarLargo(claves: readonly number[]): PasoMedida[] {
  const { funciones, largos, cota } = medirLargos(claves);
  const n = claves.length;
  const [x, y] = claves as [number, number];
  const par = contarChoques(x, y, P, M);
  const base = {
    clave: `largo:${claves.join()}`,
    forma: "barras" as const,
    marcas: claves,
    ejeX: "Clave",
    ejeY: "Largo medio",
    series: [
      { nombre: "Medido", valores: largos, tono: "heroe" as const },
      {
        nombre: "Cota",
        valores: claves.map(() => cota),
        tono: "referencia" as const,
      },
    ],
  };
  const datos = (hasta: number) => [
    { nombre: "Funciones medidas", valor: cifra(funciones) },
    { nombre: "Cota (n − 1) / m", valor: dec(cota) },
    {
      nombre: `Largo de ${claves[Math.max(0, hasta - 1)]}`,
      valor: hasta ? dec(largos[hasta - 1]!) : "·",
      activa: hasta > 0,
    },
  ];
  const pasos: PasoMedida[] = [
    {
      ...base,
      hasta: 0,
      datos: datos(0),
      lineas: [1],
      texto: `Tus claves ya están fijas. Toma ${x} e ${y}: en las ${cifra(funciones)} funciones chocan ${cifra(par.choques)} veces, ${dec(par.choques / par.total, 3)}, y 1/${M} = ${dec(1 / M, 3)}.`,
    },
    {
      ...base,
      hasta: 0,
      datos: datos(0),
      lineas: [2],
      texto: "",
      pregunta: {
        texto: `El largo de la lista de ${x} suma, por cada una de las otras ${n - 1} claves, su probabilidad de chocar con ${x}. ¿Cuál es el tope?`,
        opciones: opciones(`${n - 1} / ${M}`, `1 / ${M}`, `${n - 1}`),
        respuesta: `${n - 1} / ${M}`,
        pista: `Cada una de las ${n - 1} suma a lo sumo 1/${M}.`,
      },
    },
  ];
  claves.forEach((c, k) => {
    pasos.push({
      ...base,
      hasta: k + 1,
      datos: datos(k + 1),
      lineas: [2],
      texto: `Clave ${c}: promediando su lista en toda la familia, sin contarla a ella, salen ${dec(largos[k]!)}. La cota es ${dec(cota)}.`,
    });
  });
  pasos.push({
    ...pasos.at(-1)!,
    lineas: [3],
    texto:
      n <= M
        ? `Con m = ${M} ≥ n = ${n} la cota baja de 1: buscar es O(1) esperado para estas claves.`
        : `Con ${n} claves y ${M} posiciones la cota pasa de 1. Con m ≥ n bajaría de 1: por eso la tabla crece con las claves.`,
  });
  return pasos;
}

export function trazarReparto(claves: readonly number[]): PasoMedida[] {
  const n = claves.length;
  const marcas = Array.from({ length: n }, (_, k) => k + 1);
  const conteo = marcas.map(() => 0);
  paraCada(P, M, (f) => {
    const l = mayorDe(repartir(claves, f));
    conteo[l - 1]! += 1;
  });
  const funciones = P * (P - 1);
  const moda = conteo.indexOf(Math.max(...conteo)) + 1;
  const mala = moda + 2;
  const malas = conteo.slice(mala - 1).reduce((s, v) => s + v, 0);
  const prob = malas / funciones;
  const fija = mayorDe(repartir(claves, MOD_OCHO));
  const base = {
    clave: `reparto:${claves.join()}`,
    forma: "barras" as const,
    marcas,
    ejeX: "Cadena más larga",
    ejeY: "Funciones",
    series: [{ nombre: "Funciones", valores: conteo, tono: "heroe" as const }],
  };
  const datos = (oculto: boolean) => [
    { nombre: "Funciones", valor: cifra(funciones) },
    { nombre: "Lo más común", valor: String(moda), oculto, activa: true },
    { nombre: "Con x mod 8", valor: String(fija) },
  ];
  return [
    {
      ...base,
      hasta: 0,
      datos: datos(true),
      lineas: [0],
      texto: "",
      pregunta: {
        texto: `Se prueban las ${cifra(funciones)} funciones con tus ${n} claves. ¿Qué cadena más larga será la más común?`,
        opciones: opciones(moda, n),
        respuesta: String(moda),
        pista:
          "Casi todas las funciones reparten: las cadenas enormes son raras.",
      },
    },
    {
      ...base,
      datos: datos(false),
      lineas: [1, 2],
      texto: `En ${cifra(conteo[moda - 1]!)} funciones la cadena más larga mide ${moda}. Esta barra se contó función por función con tus claves.`,
    },
    {
      ...base,
      datos: datos(false),
      lineas: [1, 2],
      texto: malas
        ? `El sorteo puede salir mal: en ${cifra(malas)} funciones, el ${pct(prob)}, la cadena llega a ${mala} o más. «Esperado» es un promedio sobre tu sorteo, no una promesa sobre cada sorteo.`
        : `Con estas claves ninguna función pasa de ${mala - 1}. Prueba claves con el mismo resto.`,
    },
    {
      ...base,
      datos: datos(false),
      lineas: [1, 2],
      texto: malas
        ? `Si sale mal, se sortea otra función y se reconstruye. Dos malos seguidos: ${pct(prob * prob)}. Incluso x mod 8 está en la familia, con a = 1 y b = 0: una función entre ${cifra(funciones)}.`
        : `x mod 8 está en la familia, con a = 1 y b = 0: una función entre ${cifra(funciones)}. Da una cadena de ${fija}.`,
    },
  ];
}

export function fraccionSinChoques(
  claves: readonly number[],
  p: number,
  m: number,
) {
  let buenas = 0;
  let total = 0;
  paraCada(p, m, (f) => {
    total += 1;
    if (new Set(claves.map((x) => h(f, x))).size === claves.length) buenas += 1;
  });
  return buenas / total;
}

export interface FilaPerfecta {
  i: number;
  claves: readonly number[];
  f?: Funcion | undefined;
  celdas?: readonly (number | null)[] | undefined;
  cuadro?: boolean | undefined;
  nueva?: number | undefined;
}

export type FasePerfecta =
  | "inicio"
  | "primero"
  | "rechazo"
  | "acepta"
  | "segundo"
  | "falla"
  | "listo"
  | "busca"
  | "cuenta"
  | "inserta";

export type Resultado = "esta" | "vacia" | "cabe" | "rehacer";

export interface PasoPerfecta extends PasoDeEscena {
  fase: FasePerfecta;
  filas: readonly FilaPerfecta[];
  foco?: number | undefined;
  celda?: number | undefined;
  suma?: number | undefined;
  pares?: number | undefined;
  calculos: number;
  comparaciones: number;
  encontrada?: boolean | undefined;
  resultado?: Resultado | undefined;
  datos: readonly DatoEscena[];
  lineas: readonly number[];
  codigo: "construir" | "esta" | "insertar" | "suma";
}

export interface TablaPerfecta {
  p: number;
  n: number;
  f: Funcion;
  filas: readonly FilaPerfecta[];
  suma: number;
  sorteos: number;
}

const sumaDe = (filas: readonly FilaPerfecta[]) =>
  filas.reduce((s, f) => s + f.claves.length ** 2, 0);

const filasDe = (cubetas: readonly (readonly number[])[]): FilaPerfecta[] =>
  cubetas.map((claves, i) => ({ i, claves }));

function colocar(claves: readonly number[], f: Funcion) {
  const celdas = new Array<number | null>(f.m).fill(null);
  for (const x of claves) {
    const j = h(f, x);
    if (celdas[j] !== null) return { celdas, choque: [celdas[j], x] as const };
    celdas[j] = x;
  }
  return { celdas, choque: undefined };
}

const INTENTOS = 2000;

function construccion(
  claves: readonly number[],
  p: number,
  sacar: Sacar,
  anotar: (
    p: Omit<PasoPerfecta, "calculos" | "comparaciones" | "codigo" | "datos"> & {
      sorteos: number;
      intento: number;
    },
  ) => void,
): TablaPerfecta {
  const n = claves.length;
  const tope = 4 * n;
  let sorteos = 0;
  let intento = 0;
  let f: Funcion = { a: 1, b: 0, p, m: n };
  let filas: FilaPerfecta[] = [];
  for (let vuelta = 0; vuelta < INTENTOS; vuelta++) {
    const [a, b] = sacar();
    sorteos += 1;
    intento += 1;
    f = { a, b, p, m: n };
    filas = filasDe(repartir(claves, f));
    const suma = sumaDe(filas);
    const fija = `a = ${a}, b = ${b}`;
    if (vuelta === 0)
      anotar({
        fase: "primero",
        filas,
        lineas: [3, 4],
        sorteos,
        intento,
        texto: "",
        pregunta: {
          texto: `Sorteo del primer nivel: ${fija}. Suma los cuadrados de las claves por posición. ¿Se acepta si el tope es 4n = ${tope}?`,
          opciones: ["Se acepta", "Se sortea otra vez"],
          respuesta: suma <= tope ? "Se acepta" : "Se sortea otra vez",
          pista: `Suma nᵢ × nᵢ en cada posición: da ${suma}.`,
        },
      });
    if (suma > tope) {
      anotar({
        fase: "rechazo",
        filas,
        suma,
        lineas: [5],
        sorteos,
        intento,
        texto: `Con ${fija} la suma es ${suma}, mayor que ${tope}: gastaría demasiada memoria. Se sortea otra función.`,
      });
      continue;
    }
    anotar({
      fase: "acepta",
      filas,
      suma,
      lineas: [5],
      sorteos,
      intento,
      texto: `Con ${fija} las claves se reparten en ${n} posiciones. Habrá choques, y está bien: la suma de los cuadrados es ${suma}, no pasa de ${tope}.`,
    });
    break;
  }
  const suma = sumaDe(filas);
  const uno = { a: 1, b: 0, p, m: 1 };
  filas = filas.map((fila) =>
    fila.claves.length === 1
      ? { ...fila, f: uno, celdas: [fila.claves[0]!] }
      : fila,
  );
  const solas = filas.filter((fila) => fila.claves.length === 1).length;
  if (solas)
    anotar({
      fase: "segundo",
      filas,
      suma,
      lineas: [6],
      sorteos,
      intento: 1,
      texto: `Las ${veces(solas, "posición", "posiciones")} con una sola clave reciben una tabla de 1 celda: ahí no se puede chocar.`,
    });
  let preguntada = false;
  for (const fila of filas) {
    const ni = fila.claves.length;
    if (ni < 2) continue;
    const m = ni * ni;
    const foco = fila.i;
    if (!preguntada) {
      preguntada = true;
      anotar({
        fase: "segundo",
        filas,
        foco,
        suma,
        lineas: [9],
        sorteos,
        intento: 1,
        texto: "",
        pregunta: {
          texto: `La posición ${foco} recibió ${ni} claves. ¿Cuántas celdas tiene su tabla de segundo nivel?`,
          opciones: opciones(ni, 2 * ni, m),
          respuesta: String(m),
          pista:
            "El primer intento decía: n claves en n² posiciones. Aquí es lo mismo, en pequeño.",
        },
      });
    }
    for (let vuelta = 0; vuelta < INTENTOS; vuelta++) {
      const [a, b] = sacar();
      sorteos += 1;
      const g = { a, b, p, m };
      const { celdas, choque } = colocar(fila.claves, g);
      if (choque) {
        anotar({
          fase: "falla",
          filas,
          foco,
          suma,
          lineas: [8, 10],
          sorteos,
          intento: vuelta + 1,
          texto: `Posición ${foco}, sorteo a = ${a}, b = ${b}: ${choque[0]} y ${choque[1]} caen en la misma celda. Se sortea otra.`,
        });
        continue;
      }
      filas = filas.map((q) => (q.i === foco ? { ...q, f: g, celdas } : q));
      const dicho = fila.claves.map((x) => `${x} va a ${h(g, x)}`).join(", ");
      anotar({
        fase: "segundo",
        filas,
        foco,
        suma,
        lineas: [9, 10],
        sorteos,
        intento: vuelta + 1,
        texto: `Posición ${foco}, sorteo a = ${a}, b = ${b}: ${dicho}. Sin colisiones.`,
      });
      break;
    }
  }
  anotar({
    fase: "listo",
    filas,
    suma,
    lineas: [],
    sorteos,
    intento: 1,
    texto: `Lista: ${n} posiciones arriba y ${suma} celdas abajo, con ${veces(sorteos, "sorteo", "sorteos")}. Ninguna clave comparte celda.`,
  });
  return { p, n, f, filas, suma, sorteos };
}

export function construirTabla(
  claves: readonly number[],
  p: number,
  sacar: Sacar,
): TablaPerfecta {
  return construccion(claves, p, sacar, () => {});
}

export function trazarConstruir(
  claves: readonly number[],
  p: number,
  sacar: Sacar,
): PasoPerfecta[] {
  const n = claves.length;
  const pasos: PasoPerfecta[] = [
    {
      fase: "inicio",
      filas: Array.from({ length: n }, (_, i) => ({ i, claves: [] })),
      calculos: 0,
      comparaciones: 0,
      codigo: "construir",
      datos: [
        { nombre: "n", valor: String(n) },
        { nombre: "Suma de nᵢ²", valor: "·" },
        { nombre: "Tope 4n", valor: String(4 * n) },
        { nombre: "Sorteos", valor: "0" },
      ],
      lineas: [1],
      texto: `Las claves están fijas: ${claves.join(", ")}. Con p = ${p} tenemos ${n} posiciones en el primer nivel.`,
    },
  ];
  construccion(claves, p, sacar, ({ sorteos, intento: _, ...p2 }) => {
    pasos.push({
      ...p2,
      calculos: 0,
      comparaciones: 0,
      codigo: "construir",
      datos: [
        { nombre: "n", valor: String(n) },
        {
          nombre: "Suma de nᵢ²",
          valor: p2.suma === undefined ? "·" : String(p2.suma),
          activa: p2.fase === "acepta" || p2.fase === "rechazo",
          oculto: true,
        },
        { nombre: "Tope 4n", valor: String(4 * n) },
        { nombre: "Sorteos", valor: String(sorteos) },
      ],
    });
  });
  return pasos;
}

export interface PasoCuadrado extends PasoDeEscena {
  fase: "inicio" | "intento" | "fin";
  m: number;
  cubetas: readonly (readonly number[])[];
  f?: Funcion | undefined;
  choques: number;
  datos: readonly DatoEscena[];
  lineas: readonly number[];
}

const TOPE_CUADRADO = 8;

export function trazarCuadrado(
  claves: readonly number[],
  p: number,
  lineal: boolean,
  sacar: Sacar,
): PasoCuadrado[] {
  const n = claves.length;
  const m = lineal ? n : n * n;
  const pares = (n * (n - 1)) / 2;
  const buenas = fraccionSinChoques(claves, p, m);
  const datos = (intento: number, choques: string) => [
    { nombre: "Celdas", valor: String(m) },
    { nombre: "Funciones sin choque", valor: pct(buenas), activa: true },
    { nombre: "Intento", valor: String(intento) },
    { nombre: "Pares que chocan", valor: choques },
  ];
  const pasos: PasoCuadrado[] = [
    {
      fase: "inicio",
      m,
      cubetas: vacias(m),
      choques: 0,
      datos: datos(0, "·"),
      lineas: [0],
      texto: lineal
        ? `Solo ${n} celdas para ${n} claves: parece bastar una por clave. Mira cuántos sorteos hacen falta.`
        : `${n} claves forman ${pares} pares. Con ${m} celdas cada par choca con probabilidad de a lo sumo 1/${m}, así que se esperan menos de ½ choques.`,
    },
  ];
  for (let k = 1; k <= TOPE_CUADRADO; k++) {
    const [a, b] = sacar();
    const f = { a, b, p, m };
    const cubetas = repartir(claves, f);
    const choques = cubetas.reduce(
      (s, c) => s + (c.length * (c.length - 1)) / 2,
      0,
    );
    pasos.push({
      fase: "intento",
      m,
      cubetas,
      f,
      choques,
      datos: datos(k, String(choques)),
      lineas: choques ? [1, 2] : [3],
      texto: choques
        ? `Sorteo ${k}, a = ${a}, b = ${b}: ${veces(choques, "par choca", "pares chocan")}. Otra vez.`
        : `Sorteo ${k}, a = ${a}, b = ${b}: ninguna colisión.`,
    });
    if (!choques) break;
  }
  const ultimo = pasos.at(-1)!;
  const logrado = ultimo.choques === 0;
  pasos.push({
    ...ultimo,
    fase: "fin",
    texto: lineal
      ? `Solo el ${pct(buenas)} de las funciones acomoda ${n} claves en ${n} celdas${logrado ? "" : `, y ${TOPE_CUADRADO} sorteos no bastaron`}. Por eso el segundo nivel usa nᵢ², no nᵢ.`
      : `Medido: el ${pct(buenas)} de las funciones no tiene colisiones: más de la mitad. Buscar es perfecto, y la memoria un desastre: con mil claves, un millón de celdas.`,
  });
  return pasos;
}

export function trazarIdentidad(t: TablaPerfecta): PasoPerfecta[] {
  const base = {
    calculos: 0,
    comparaciones: 0,
    codigo: "suma" as const,
    lineas: [0],
  };
  const n = t.n;
  const pasos: PasoPerfecta[] = [];
  const datos = (suma: number, pares: number) => [
    { nombre: "n", valor: String(n) },
    { nombre: "Pares que chocan", valor: String(pares) },
    { nombre: "n + 2 × pares", valor: String(n + 2 * pares), activa: true },
    { nombre: "Suma de nᵢ²", valor: String(suma), activa: true },
  ];
  let suma = 0;
  let pares = 0;
  let filas: FilaPerfecta[] = t.filas.map(({ i, claves }) => ({ i, claves }));
  pasos.push({
    ...base,
    fase: "cuenta",
    filas,
    suma: 0,
    pares: 0,
    datos: [
      { nombre: "n", valor: String(n) },
      { nombre: "Pares que chocan", valor: "·" },
      { nombre: "n + 2 × pares", valor: "·" },
      { nombre: "Suma de nᵢ²", valor: "·" },
    ],
    texto: `El primer nivel de ${n} posiciones reparte las ${n} claves. Dibuja cada nᵢ² como un cuadrado: una fila y una columna por clave.`,
  });
  let preguntada = false;
  for (const fila of t.filas) {
    const ni = fila.claves.length;
    if (ni === 0) continue;
    const parHere = (ni * (ni - 1)) / 2;
    if (ni > 1 && !preguntada) {
      preguntada = true;
      pasos.push({
        ...pasos.at(-1)!,
        foco: fila.i,
        texto: "",
        pregunta: {
          texto: `La posición ${fila.i} tiene ${ni} claves: su cuadrado tiene ${ni * ni} casillas, y ${ni} son la diagonal. ¿Cuántos pares de claves distintos chocan ahí?`,
          opciones: opciones(parHere, ni * ni, ni),
          respuesta: String(parHere),
          pista: `Las ${ni * ni - ni} casillas fuera de la diagonal cuentan cada par dos veces: (u, v) y (v, u).`,
        },
      });
    }
    suma += ni * ni;
    pares += parHere;
    filas = filas.map((q) => (q.i === fila.i ? { ...q, cuadro: true } : q));
    pasos.push({
      ...base,
      fase: "cuenta",
      filas,
      foco: fila.i,
      suma,
      pares,
      datos: datos(suma, pares),
      texto:
        ni === 1
          ? `Posición ${fila.i}: una clave, una casilla.`
          : `Posición ${fila.i}: ${ni * ni} casillas son ${ni} de diagonal más ${ni * ni - ni} de ${parHere} ${parHere === 1 ? "par contado" : "pares contados"} dos veces.`,
    });
  }
  pasos.push({
    ...pasos.at(-1)!,
    foco: undefined,
    lineas: [1, 2],
    texto: `La suma es ${suma} = ${n} + 2 × ${pares}. Cada clave cuenta una vez y cada par que chocó, dos. Por eso el espacio depende de los choques del primer nivel, que son pocos: menos de ${dec(n / 2, 1)} esperados.`,
  });
  return pasos;
}

export function histogramaSuma(claves: readonly number[], p: number) {
  const n = claves.length;
  const veces2 = new Map<number, number>();
  let funciones = 0;
  let total = 0;
  let aceptados = 0;
  paraCada(p, n, (f) => {
    const s = repartir(claves, f).reduce((t, c) => t + c.length ** 2, 0);
    funciones += 1;
    total += s;
    if (s <= 4 * n) aceptados += 1;
    veces2.set(s, (veces2.get(s) ?? 0) + 1);
  });
  return { n, veces: veces2, funciones, aceptados, media: total / funciones };
}

export function trazarSuma(claves: readonly number[], p: number): PasoMedida[] {
  const {
    n,
    veces: mapa,
    funciones,
    aceptados,
    media,
  } = histogramaSuma(claves, p);
  const tope = 4 * n;
  const mayor = Math.max(...mapa.keys());
  const marcas: number[] = [];
  for (let s = n; s <= mayor; s += 2) marcas.push(s);
  const conteo = (s: number) => mapa.get(s) ?? 0;
  const parte = aceptados / funciones;
  const series: SerieHash[] = [
    {
      nombre: `Hasta ${tope}`,
      valores: marcas.map((s) => (s <= tope ? conteo(s) : null)),
      tono: "heroe",
    },
    {
      nombre: `Más de ${tope}`,
      valores: marcas.map((s) => (s > tope ? conteo(s) : null)),
      tono: "base",
    },
  ];
  const base = {
    clave: `suma:${claves.join()}`,
    forma: "barras" as const,
    marcas,
    ejeX: "Suma de nᵢ²",
    ejeY: "Funciones",
    series,
    lineas: [2],
  };
  const datos = (oculto: boolean) => [
    { nombre: "Funciones", valor: cifra(funciones) },
    { nombre: "Media", valor: dec(media, 1), oculto },
    { nombre: "2n", valor: String(2 * n) },
    { nombre: "Se aceptan", valor: pct(parte), oculto, activa: true },
  ];
  return [
    {
      ...base,
      hasta: 0,
      datos: datos(true),
      texto: "",
      pregunta: {
        texto: `Se prueban todas las funciones del primer nivel con tus ${n} claves. ¿Qué parte pasará de 4n = ${tope}?`,
        opciones: ["Menos de la mitad", "Más de la mitad"],
        respuesta: "Menos de la mitad",
        pista: `La media no llega a 2n = ${2 * n}, y Markov limita cuántos pueden doblarla.`,
      },
    },
    {
      ...base,
      datos: datos(false),
      texto: `Cada barra cuenta funciones reales. La media es ${dec(media, 1)}, menor que 2n = ${2 * n}: n + 2 × n/2, porque se esperan menos de n/2 pares que chocan.`,
    },
    {
      ...base,
      lineas: [3],
      datos: datos(false),
      texto: `El ${pct(parte)} no pasa de ${tope}. Markov promete al menos la mitad; un sorteo malo se repite y ya. Construir cuesta O(n) esperado, y el espacio total es O(n).`,
    },
  ];
}

const datosBusca = (
  calculos: number,
  comparaciones: number,
  x: number,
  res: string,
) => [
  { nombre: "Clave", valor: String(x) },
  { nombre: "Cálculos", valor: String(calculos), activa: true },
  { nombre: "Comparaciones", valor: String(comparaciones), activa: true },
  { nombre: "¿Está?", valor: res, oculto: true },
];

export function trazarBuscar(
  t: TablaPerfecta,
  x: number,
  preguntar = false,
): PasoPerfecta[] {
  const i = h(t.f, x);
  const fila = t.filas[i]!;
  const base = { filas: t.filas, suma: t.suma, codigo: "esta" as const };
  const pasos: PasoPerfecta[] = [
    {
      ...base,
      fase: "busca",
      calculos: 0,
      comparaciones: 0,
      datos: datosBusca(0, 0, x, "·"),
      lineas: [0],
      texto: `Buscas ${x}. Nadie recorre nada: solo se hacen dos cuentas.`,
    },
  ];
  if (preguntar)
    pasos.push({
      ...pasos[0]!,
      lineas: [1],
      texto: "",
      pregunta: {
        texto: `El primer nivel usa a = ${t.f.a}, b = ${t.f.b}, p = ${t.p} y m = ${t.n}. ¿En qué posición mira ${x}?`,
        opciones: opciones(i, (i + 1) % t.n, (i + 3) % t.n),
        respuesta: String(i),
        pista: `(${t.f.a} × ${x} + ${t.f.b}) mod ${t.p} = ${resto(t.f, x)}, y luego mod ${t.n}.`,
      },
    });
  if (!fila.claves.length) {
    pasos.push({
      ...base,
      fase: "busca",
      foco: i,
      calculos: 1,
      comparaciones: 0,
      encontrada: false,
      datos: datosBusca(1, 0, x, "No"),
      lineas: [1, 2],
      texto: `(${t.f.a} × ${x} + ${t.f.b}) mod ${t.p} = ${resto(t.f, x)}, posición ${i}, que está vacía: ${x} no está. Un cálculo.`,
    });
    return pasos;
  }
  pasos.push({
    ...base,
    fase: "busca",
    foco: i,
    calculos: 1,
    comparaciones: 0,
    datos: datosBusca(1, 0, x, "·"),
    lineas: [1],
    texto: `(${t.f.a} × ${x} + ${t.f.b}) mod ${t.p} = ${resto(t.f, x)}: el primer nivel da la posición ${i}.`,
  });
  const g = fila.f!;
  const j = h(g, x);
  pasos.push({
    ...base,
    fase: "busca",
    foco: i,
    celda: j,
    calculos: 2,
    comparaciones: 0,
    datos: datosBusca(2, 0, x, "·"),
    lineas: [3],
    texto: `El segundo nivel, con a = ${g.a} y b = ${g.b}, da la celda ${j} de esa tabla.`,
  });
  const dentro = fila.celdas![j];
  const encontrada = dentro === x;
  pasos.push({
    ...base,
    fase: "busca",
    foco: i,
    celda: j,
    calculos: 2,
    comparaciones: 1,
    encontrada,
    datos: datosBusca(2, 1, x, encontrada ? "Sí" : "No"),
    lineas: [4],
    texto: encontrada
      ? `La celda ${j} contiene ${x}: está. Dos cálculos y una comparación, siempre.`
      : `La celda ${j} contiene ${dentro === null ? "nada" : dentro}, no ${x}: no está. Dos cálculos y una comparación, siempre.`,
  });
  return pasos;
}

export function trazarInsertar(t: TablaPerfecta, x: number): PasoPerfecta[] {
  const i = h(t.f, x);
  const fila = t.filas[i]!;
  const base = {
    suma: t.suma,
    calculos: 0,
    comparaciones: 0,
    codigo: "insertar" as const,
  };
  const conNueva = t.filas.map((q) => (q.i === i ? { ...q, nueva: x } : q));
  const datos = (suma: number) => [
    { nombre: "Clave nueva", valor: String(x) },
    { nombre: "Posición", valor: String(i) },
    { nombre: "Suma de nᵢ²", valor: String(suma), activa: true },
    { nombre: "Tope 4n", valor: String(4 * t.n) },
  ];
  const pasos: PasoPerfecta[] = [
    {
      ...base,
      fase: "inserta",
      filas: t.filas,
      foco: i,
      datos: datos(t.suma),
      lineas: [0, 1],
      texto: `Llega una clave que no estaba: ${x}. El primer nivel la manda a la posición ${i}.`,
    },
  ];
  if (fila.claves.includes(x)) {
    pasos.push({
      ...pasos[0]!,
      resultado: "esta",
      texto: `${x} ya está en la tabla: no cambia nada.`,
    });
    return pasos;
  }
  if (!fila.claves.length) {
    pasos.push({
      ...base,
      fase: "inserta",
      filas: conNueva,
      foco: i,
      resultado: "vacia",
      suma: t.suma + 1,
      datos: datos(t.suma + 1),
      lineas: [2],
      texto: `La posición ${i} estaba vacía: basta una tabla de 1 celda. Hubo suerte, y la garantía de espacio ya no es la que se comprobó.`,
    });
    return pasos;
  }
  const g = fila.f!;
  const j = h(g, x);
  const dentro = fila.celdas![j];
  if (dentro === null) {
    pasos.push({
      ...base,
      fase: "inserta",
      filas: conNueva,
      foco: i,
      celda: j,
      resultado: "cabe",
      datos: datos(t.suma),
      lineas: [3],
      texto: `La celda ${j} de la posición ${i} estaba libre: cabe. Hubo suerte: nadie lo garantizaba.`,
    });
    return pasos;
  }
  const ni = fila.claves.length + 1;
  const suma = t.suma - (ni - 1) ** 2 + ni ** 2;
  pasos.push({
    ...base,
    fase: "inserta",
    filas: conNueva,
    foco: i,
    celda: j,
    datos: datos(t.suma),
    lineas: [3],
    texto: `La celda ${j} ya tiene a ${dentro}: colisión, y esta tabla promete no tener ninguna.`,
  });
  pasos.push({
    ...base,
    fase: "inserta",
    filas: conNueva,
    foco: i,
    celda: j,
    resultado: "rehacer",
    suma,
    datos: datos(suma),
    lineas: [4, 5],
    texto:
      suma <= 4 * t.n
        ? `Hay que rehacer la posición ${i} con ${ni} claves y ${ni * ni} celdas. Y con suficientes claves nuevas, la suma pasa de ${4 * t.n} y se reconstruye todo. Por eso las claves deben ser estáticas.`
        : `La suma sube a ${suma} y pasa de ${4 * t.n}: se reconstruye la tabla entera. Por eso las claves deben ser estáticas.`,
  });
  return pasos;
}

export function trazarTres(claves: readonly number[]): PasoMedida[] {
  const fija = mayorDe(repartir(claves, MOD_OCHO));
  let suma = 0;
  paraCada(P, M, (f) => {
    suma += mayorDe(repartir(claves, f));
  });
  const media = Number((suma / (P * (P - 1))).toFixed(1));
  const t = construirTabla(claves, P, sacarDeSemilla(11, P));
  const perfecta = Math.max(
    ...claves.map((x) => trazarBuscar(t, x).at(-1)!.comparaciones),
  );
  const base = {
    clave: `tres:${claves.join()}`,
    forma: "barras" as const,
    marcas: ["Fija", "Sorteada", "Dos niveles"],
    ejeX: "Tabla",
    ejeY: "Comparaciones",
    series: [
      {
        nombre: "Peor búsqueda",
        valores: [fija, media, perfecta],
        tono: "heroe" as const,
      },
    ],
  };
  const datos = [
    { nombre: "Función fija", valor: String(fija) },
    { nombre: "Familia sorteada", valor: dec(media, 1) },
    { nombre: "Dos niveles", valor: String(perfecta) },
  ];
  return [
    {
      ...base,
      hasta: 1,
      datos,
      lineas: [0],
      texto: `Tus claves en la función fija x mod 8: la peor búsqueda compara con ${fija}. O(1) esperado si las claves son buenas, y nadie te lo asegura contra un atacante. Acepta claves nuevas.`,
    },
    {
      ...base,
      hasta: 2,
      datos,
      lineas: [1],
      texto: `Con la función sorteada, la peor búsqueda compara con ${dec(media, 1)} de media sobre toda la familia: O(1) esperado sobre tu sorteo, para cualquier entrada fijada antes. Acepta claves nuevas.`,
    },
    {
      ...base,
      hasta: 3,
      datos,
      lineas: [2],
      texto: `Con dos niveles, ${perfecta}: O(1) en el peor caso, contra cualquier entrada. El precio es que las claves no pueden cambiar.`,
    },
  ];
}
