import { leerNumeros } from "./alg-entrada";
import type { PasoDeEscena, Pregunta } from "./alg-pregunta";
import {
  A_EJEMPLO,
  B_EJEMPLO,
  C_EJEMPLO,
  multiplicar,
  rondaFreivalds,
  vectorAlAzar,
  type Matriz,
} from "./freivalds";
import { cifra, dados, type DatoEscena } from "./quicksort";

export const ascendente = (n: number) =>
  Array.from({ length: n }, (_, k) => k + 1);

const n2 = (n: number) => (n * (n - 1)) / 2;
const veces = (n: number, uno: string, varios: string) =>
  `${n} ${n === 1 ? uno : varios}`;
const decimal = (v: number, d = 1) => v.toFixed(d).replace(".", ",");
const lista = (v: readonly number[]) => `[${v.join(", ")}]`;

export function barajar(n: number, d: (hasta: number) => number) {
  const a = ascendente(n);
  for (let k = n - 1; k > 0; k -= 1) {
    const j = d(k + 1);
    [a[k], a[j]] = [a[j]!, a[k]!];
  }
  return a;
}

export type Elegir = (valores: readonly number[]) => number;

export type ReglaFija = "primero" | "medio" | "ultimo" | "mediana3";

export const reglaFija =
  (regla: ReglaFija): Elegir =>
  (v) => {
    const m = v.length;
    if (regla === "primero") return 0;
    if (regla === "ultimo") return m - 1;
    const medio = Math.floor(m / 2);
    if (regla === "medio") return medio;
    const tres = [0, medio, m - 1].sort((x, y) => v[x]! - v[y]!);
    return tres[1]!;
  };

export const alAzar = (semilla: number): Elegir => {
  const d = dados(semilla);
  return (v) => d(v.length);
};

export interface Vuelta {
  valores: readonly number[];
  indice: number;
  pivote: number;
  menores: readonly number[];
  iguales: readonly number[];
  mayores: readonly number[];
  k: number;
  lo: number;
  lado: "menores" | "iguales" | "mayores";
}

export interface Corrida {
  vueltas: Vuelta[];
  respuesta: number;
  comparaciones: number;
}

export function quickselect(
  a: readonly number[],
  k: number,
  elegir: Elegir,
): Corrida {
  return correr(a, k, elegir, (v, pivote) => ({
    menores: v.filter((x) => x < pivote),
    iguales: v.filter((x) => x === pivote),
    mayores: v.filter((x) => x > pivote),
  }));
}

export function quickselectEnDos(
  a: readonly number[],
  k: number,
  elegir: Elegir,
): Corrida {
  return correr(a, k, elegir, (v, pivote, indice) => ({
    menores: v.filter((x) => x < pivote),
    iguales: [pivote],
    mayores: v.filter((x, j) => x >= pivote && j !== indice),
  }));
}

function correr(
  a: readonly number[],
  kInicial: number,
  elegir: Elegir,
  partir: (
    v: readonly number[],
    pivote: number,
    indice: number,
  ) => Pick<Vuelta, "menores" | "iguales" | "mayores">,
): Corrida {
  const vueltas: Vuelta[] = [];
  let valores = a;
  let k = kInicial;
  let lo = 0;
  let comparaciones = 0;
  while (true) {
    const indice = elegir(valores);
    const pivote = valores[indice]!;
    const trozos = partir(valores, pivote, indice);
    comparaciones += valores.length - 1;
    const bajo = trozos.menores.length;
    const lado =
      k <= bajo
        ? "menores"
        : k <= bajo + trozos.iguales.length
          ? "iguales"
          : "mayores";
    vueltas.push({ valores, indice, pivote, k, lo, lado, ...trozos });
    if (lado === "iguales")
      return { vueltas, respuesta: pivote, comparaciones };
    if (lado === "menores") {
      valores = trozos.menores;
    } else {
      valores = trozos.mayores;
      k -= bajo + trozos.iguales.length;
      lo += bajo + trozos.iguales.length;
    }
  }
}

export interface Jugada {
  vivas: readonly number[];
  escribe: readonly { pos: number; valor: number }[];
  mira: readonly number[];
  costo: number;
}

export function construirAdversario(
  n: number,
  regla: ReglaFija | { semilla: number },
) {
  const entrada = Array.from({ length: n }, () => 0);
  const jugadas: Jugada[] = [];
  const d = typeof regla === "object" ? dados(regla.semilla) : undefined;
  let vivas = ascendente(n).map((k) => k - 1);
  let valor = 1;
  while (vivas.length > 0) {
    const m = vivas.length;
    const medio = Math.floor(m / 2);
    const indices =
      regla === "mediana3" && m >= 3
        ? [0, medio]
        : [
            d
              ? d(m)
              : regla === "primero"
                ? 0
                : regla === "ultimo"
                  ? m - 1
                  : medio,
          ];
    const escribe = indices.map((i) => ({ pos: vivas[i]!, valor: valor++ }));
    for (const e of escribe) entrada[e.pos] = e.valor;
    const fuera = new Set(escribe.map((e) => e.pos));
    jugadas.push({
      vivas,
      escribe,
      mira:
        regla === "mediana3" && m >= 3
          ? [vivas[0]!, vivas[medio]!, vivas[m - 1]!]
          : [...fuera],
      costo: m - 1,
    });
    vivas = vivas.filter((p) => !fuera.has(p));
  }
  return { entrada, jugadas };
}

export interface FilaEscalera {
  lo: number;
  hi: number;
  pivote?: number;
  costo: number;
  nota?: string;
  tono?: "buena" | "mala";
}

export interface PasoFilas extends PasoDeEscena {
  fase: "inicio" | "elige" | "fin";
  cinta: readonly (number | null)[];
  vivas: readonly number[];
  mira: readonly number[];
  filas: readonly FilaEscalera[];
  pendiente?: FilaEscalera;
  rangos: number;
  altura: number;
  objetivo?: number;
  datos: DatoEscena[];
}

const filaDe = (v: Vuelta): FilaEscalera => ({
  lo: v.lo,
  hi: v.lo + v.valores.length - 1,
  pivote: v.lo + v.menores.length,
  costo: v.valores.length - 1,
});

const alto = (pasos: PasoFilas[]) => {
  const altura = Math.max(...pasos.map((p) => p.filas.length));
  return pasos.map((p) => ({ ...p, altura }));
};

const siguenVivas = (
  a: readonly number[],
  vivas: readonly number[],
  v: Vuelta,
) =>
  vivas.filter((p) =>
    v.lado === "menores"
      ? a[p]! < v.pivote
      : v.lado === "mayores"
        ? a[p]! > v.pivote
        : false,
  );

const quedan = (v: Vuelta) =>
  v.lado === "menores"
    ? v.menores.length
    : v.lado === "mayores"
      ? v.mayores.length
      : 0;

const datosVuelta = (
  vuelta: number,
  enJuego: number,
  comparaciones: number,
): DatoEscena[] => [
  { nombre: "Vuelta", valor: String(vuelta) },
  { nombre: "En juego", valor: String(enJuego) },
  { nombre: "Comparaciones", valor: cifra(comparaciones), activa: true },
];

export function trazarPrimero(a: readonly number[], k: number): PasoFilas[] {
  const c = quickselect(a, k, reglaFija("primero"));
  const objetivo = k - 1;
  const base = { cinta: a, rangos: a.length, altura: 0, objetivo };
  const pasos: PasoFilas[] = [
    {
      ...base,
      fase: "inicio",
      vivas: a.map((_, p) => p),
      mira: [],
      filas: [],
      datos: datosVuelta(0, a.length, 0),
      texto: `Buscas el ${k}.º menor de ${veces(a.length, "valor", "valores")}. La regla: el pivote es siempre el primer valor en juego. Cada fila de abajo será una vuelta, y su largo, lo que sigue en juego.`,
    },
  ];
  let vivas = a.map((_, p) => p);
  let suma = 0;
  const filas: FilaEscalera[] = [];
  c.vueltas.forEach((v, i) => {
    const m = v.valores.length;
    const pos = vivas[v.indice]!;
    const resto = quedan(v);
    if (i === 2 && c.vueltas.length >= 4)
      pasos.push({
        ...base,
        fase: "elige",
        vivas,
        mira: [pos],
        filas: [...filas],
        pendiente: { ...filaDe(v), costo: 0 },
        datos: datosVuelta(i + 1, m, suma),
        texto: `El pivote de la vuelta ${i + 1} es ${v.pivote}.`,
        pregunta: {
          texto: `Pivote ${v.pivote}, con ${m} valores en juego. ¿Cuántos siguen tras esta vuelta?`,
          opciones: [...new Set([resto, Math.floor(m / 2), 0])]
            .sort((x, y) => x - y)
            .map(String),
          respuesta: String(resto),
          pista: "Cuenta los que quedan del lado donde está lo que buscas.",
        },
      });
    suma += m - 1;
    filas.push(filaDe(v));
    vivas = siguenVivas(a, vivas, v);
    pasos.push({
      ...base,
      fase: "elige",
      vivas,
      mira: [pos],
      filas: [...filas],
      datos: datosVuelta(i + 1, resto, suma),
      texto:
        v.lado === "iguales"
          ? `Vuelta ${i + 1}: el pivote ${v.pivote} es justo lo que buscas.`
          : `Vuelta ${i + 1}: pivote ${v.pivote}. Compara ${m - 1} valores y descarta ${m - resto}. Siguen ${resto}.`,
    });
  });
  const mil = quickselect(ascendente(1000), 1000, reglaFija("primero"));
  pasos.push({
    ...pasos.at(-1)!,
    fase: "fin",
    texto: `Devuelve ${c.respuesta} tras ${cifra(suma)} comparaciones. Con mil valores ordenados, buscando el mayor, esta regla hace ${cifra(mil.comparaciones)}: 999 + 998 + … + 1.`,
  });
  return alto(pasos);
}

const NOMBRE_REGLA: Record<ReglaFija, string> = {
  primero: "el primero en juego",
  medio: "el del medio",
  ultimo: "el último",
  mediana3: "la mediana de tres (primero, medio y último)",
};

export function trazarReglas(n: number, regla: ReglaFija): PasoFilas[] {
  const { entrada, jugadas } = construirAdversario(n, regla);
  const vacia = entrada.map(() => null);
  const base = { rangos: n, altura: 0, objetivo: n - 1 };
  const inicio = {
    ...base,
    fase: "inicio" as const,
    cinta: vacia,
    vivas: entrada.map((_, p) => p),
    mira: [],
    filas: [],
    datos: datosVuelta(0, n, 0),
  };
  const pasos: PasoFilas[] = [
    {
      ...inicio,
      texto: `La regla es pública: el pivote es ${NOMBRE_REGLA[regla]}. El adversario la lee y escribe la entrada mientras simula el programa, que busca el mayor de ${n} valores.`,
    },
    {
      ...inicio,
      mira: jugadas[0]!.mira,
      texto: `Va a escribir en la posición que la regla mira.`,
      pregunta: {
        texto:
          "Para que el pivote descarte lo menos posible, ¿qué escribe ahí?",
        opciones: [
          "El menor que le queda",
          "Uno del medio",
          "El mayor que le queda",
        ],
        respuesta: "El menor que le queda",
        pista: "Se busca el mayor: un pivote pequeño deja casi todo en juego.",
      },
    },
  ];
  const cinta: (number | null)[] = [...vacia];
  const filas: FilaEscalera[] = [];
  let suma = 0;
  for (const [i, j] of jugadas.entries()) {
    for (const e of j.escribe) cinta[e.pos] = e.valor;
    const pivote = j.escribe.at(-1)!;
    const menor = j.escribe[0]!.valor - 1;
    suma += j.costo;
    filas.push({
      lo: menor,
      hi: n - 1,
      pivote: pivote.valor - 1,
      costo: j.costo,
    });
    const vivasDespues = j.vivas.filter((p) =>
      j.escribe.every((e) => e.pos !== p),
    );
    pasos.push({
      ...base,
      fase: "elige",
      cinta: [...cinta],
      vivas: vivasDespues,
      mira: j.escribe.map((e) => e.pos),
      filas: [...filas],
      datos: datosVuelta(i + 1, vivasDespues.length, suma),
      texto: `Escribe ${j.escribe.map((e) => e.valor).join(" y ")} en ${j.escribe.length > 1 ? "las posiciones" : "la posición"} ${j.escribe.map((e) => e.pos).join(" y ")}. Se compararon ${j.costo} y ${j.escribe.length > 1 ? "solo salen 2" : "solo sale 1"}.`,
    });
  }
  const real = quickselect(entrada, n, reglaFija(regla));
  pasos.push({
    ...pasos.at(-1)!,
    fase: "fin",
    texto: `La entrada es ${lista(entrada)}. El programa real gasta ${cifra(real.comparaciones)} comparaciones. ${regla === "mediana3" ? "Saca dos valores por vuelta en vez de uno: unos n²/4, que sigue siendo cuadrático." : "Es n(n − 1)/2, el máximo posible."}`,
  });
  return alto(pasos);
}

const filasDeCorrida = (
  a: readonly number[],
  c: Corrida,
  texto: (v: Vuelta, i: number, resto: number) => string,
  datos: (i: number, resto: number, suma: number) => DatoEscena[],
) => {
  const pasos: Omit<PasoFilas, "fase" | "rangos" | "altura">[] = [];
  let vivas = a.map((_, p) => p);
  let suma = 0;
  const filas: FilaEscalera[] = [];
  c.vueltas.forEach((v, i) => {
    const pos = vivas[v.indice]!;
    const resto = quedan(v);
    suma += v.valores.length - 1;
    filas.push(filaDe(v));
    vivas = siguenVivas(a, vivas, v);
    pasos.push({
      cinta: a,
      vivas,
      mira: [pos],
      filas: [...filas],
      datos: datos(i, resto, suma),
      texto: texto(v, i, resto),
    });
  });
  return pasos;
};

export function trazarAzar(n: number, semilla: number): PasoFilas[] {
  const a = ascendente(n);
  const c = quickselect(a, n, alAzar(semilla));
  const base = { rangos: n, altura: 0, objetivo: n - 1 };
  const datos = (v: number, resto: number, suma: number): DatoEscena[] => [
    { nombre: "Vuelta", valor: String(v) },
    { nombre: "En juego", valor: String(resto) },
    { nombre: "Regla fija", valor: cifra(n2(n)) },
    { nombre: "Con esta moneda", valor: cifra(suma), activa: true },
  ];
  const inicio = {
    ...base,
    fase: "inicio" as const,
    cinta: a,
    vivas: a.map((_, p) => p),
    mira: [],
    filas: [],
    datos: datos(0, n, 0),
  };
  const pasos: PasoFilas[] = [
    {
      ...inicio,
      texto: `El adversario ya escribió su entrada: ${n} valores ordenados, la peor contra «el primero». Ahora el programa lanza una moneda en cada vuelta.`,
    },
    {
      ...inicio,
      texto: `La semilla ${semilla} decide las monedas, y se usa después de escribir la entrada.`,
      pregunta: {
        texto:
          "Cuando el adversario escribió la entrada, ¿sabía qué pivote iba a salir?",
        opciones: ["Sí, leyó el código", "No, la moneda aún no se lanzó"],
        respuesta: "No, la moneda aún no se lanzó",
        pista: "El código dice que habrá moneda; no dice qué saldrá.",
      },
    },
    ...filasDeCorrida(
      a,
      c,
      (v, i, resto) =>
        v.lado === "iguales"
          ? `Vuelta ${i + 1}: la moneda cae justo en ${v.pivote}, el mayor.`
          : `Vuelta ${i + 1}: la moneda elige ${v.pivote}. Siguen ${resto} de ${v.valores.length}.`,
      (i, resto, suma) => datos(i + 1, resto, suma),
    ).map((p) => ({ ...base, ...p, fase: "elige" as const })),
  ];
  pasos.push({
    ...pasos.at(-1)!,
    fase: "fin",
    texto: `${cifra(c.comparaciones)} comparaciones, contra ${cifra(n2(n))} de la regla fija. Antes las entradas malas existían y las elegía el adversario. Ahora lo único malo sería el resultado de las monedas, y eso no lo controla nadie.`,
  });
  return alto(pasos);
}

const central = (m: number, r: number) => r >= m / 4 && r < (3 * m) / 4;

export function trazarBuena(
  n: number,
  k: number,
  semilla: number,
): PasoFilas[] {
  const a = ascendente(n);
  const c = quickselect(a, k, alAzar(semilla));
  const base = { rangos: n, altura: 0, objetivo: k - 1, cinta: a };
  const datos = (v: number, buenas: number, resto: number): DatoEscena[] => [
    { nombre: "Vuelta", valor: String(v) },
    { nombre: "Buenas", valor: `${buenas} de ${v}`, activa: true },
    { nombre: "En juego", valor: String(resto) },
  ];
  const pasos: PasoFilas[] = [
    {
      ...base,
      fase: "inicio",
      vivas: a.map((_, p) => p),
      mira: [],
      filas: [],
      datos: datos(0, 0, n),
      texto: `Mira los valores en juego, ordenados. La franja clara es su mitad central. Una vuelta es buena si el pivote cae ahí: entonces, sea cual sea el lado que siga, descarta al menos un cuarto.`,
    },
  ];
  let vivas = a.map((_, p) => p);
  let buenas = 0;
  const filas: FilaEscalera[] = [];
  const conPregunta = Math.min(1, c.vueltas.length - 1);
  c.vueltas.forEach((v, i) => {
    const m = v.valores.length;
    const pos = vivas[v.indice]!;
    const resto = quedan(v);
    const buena = central(m, v.menores.length);
    if (i === conPregunta)
      pasos.push({
        ...base,
        fase: "elige",
        vivas,
        mira: [pos],
        filas: [...filas],
        pendiente: { ...filaDe(v), costo: 0 },
        datos: datos(i, buenas, m),
        texto: `La moneda eligió ${v.pivote}.`,
        pregunta: {
          texto: `Hay ${m} valores en juego y ${veces(v.menores.length, "queda", "quedan")} por debajo de ${v.pivote}. ¿Es una vuelta buena?`,
          opciones: ["Buena", "Mala"],
          respuesta: buena ? "Buena" : "Mala",
          pista: "Mira si el pivote cae en la franja clara de su fila.",
        },
      });
    if (buena) buenas += 1;
    filas.push({
      ...filaDe(v),
      tono: buena ? "buena" : "mala",
      nota: buena ? "buena" : "mala",
    });
    vivas = siguenVivas(a, vivas, v);
    pasos.push({
      ...base,
      fase: "elige",
      vivas,
      mira: [pos],
      filas: [...filas],
      datos: datos(i + 1, buenas, resto),
      texto: buena
        ? `Pivote ${v.pivote}: buena. Quedan ${resto} de ${m}, como mucho 3/4.`
        : `Pivote ${v.pivote}: mala, cae en un extremo. Quedan ${resto} de ${m}.`,
    });
  });
  pasos.push({
    ...pasos.at(-1)!,
    fase: "fin",
    texto: `La mitad de los valores son pivotes buenos, así que cada vuelta es buena con probabilidad 1/2 o más. Es la moneda de antes: hacen falta 2 vueltas en promedio para conseguir una buena.`,
  });
  return alto(pasos);
}

export function trazarCota(n: number): PasoFilas[] {
  const NIVELES = 10;
  const base = { cinta: [], vivas: [], mira: [], rangos: n, altura: 0 };
  const filas: FilaEscalera[] = [];
  const datos = (suma: number): DatoEscena[] => [
    { nombre: "n", valor: cifra(n) },
    { nombre: "Suma de la cota", valor: cifra(suma), activa: true },
    { nombre: "8n", valor: cifra(8 * n) },
  ];
  const pasos: PasoFilas[] = [
    {
      ...base,
      fase: "inicio",
      filas: [],
      datos: datos(0),
      texto: `Cuenta lo peor razonable: 2 vueltas esperadas por cada tamaño, y cada tamaño es 3/4 del anterior. Cada fila es lo que cuestan esas 2 vueltas.`,
    },
  ];
  let suma = 0;
  for (let i = 0; i < NIVELES; i += 1) {
    const tam = n * 0.75 ** i;
    const costo = Math.round(2 * tam);
    if (i === 3)
      pasos.push({
        ...base,
        fase: "elige",
        filas: [...filas],
        datos: datos(suma),
        texto: `Las filas se encogen, y la suma sigue subiendo.`,
        pregunta: {
          texto:
            "Si sigues sumando filas para siempre, ¿qué le pasa a la suma?",
          opciones: ["Crece sin parar", "Se acerca a 8n", "Se acerca a n²"],
          respuesta: "Se acerca a 8n",
          pista:
            "Cada fila es 3/4 de la anterior: 1 + 3/4 + (3/4)² + … vale 4.",
        },
      });
    suma += costo;
    filas.push({
      lo: 0,
      hi: Math.max(0, Math.round(tam) - 1),
      costo,
      nota: cifra(suma),
    });
    pasos.push({
      ...base,
      fase: "elige",
      filas: [...filas],
      datos: datos(suma),
      texto: `2 × ${decimal(0.75 ** i, 2)} n = ${cifra(costo)}. La suma va en ${cifra(suma)}.`,
    });
  }
  pasos.push({
    ...pasos.at(-1)!,
    fase: "fin",
    texto: `2n + 2 · (3/4)n + 2 · (3/4)²n + … = 2n · 4 = 8n. Para toda entrada: O(n) esperado. Con ${cifra(n)} valores, ${cifra(8 * n)} como cota, en lugar de ${cifra(n2(n))}.`,
  });
  return alto(pasos);
}

export function trazarSemilla(
  n: number,
  semilla: number,
  otra: boolean,
): PasoFilas[] {
  const { entrada, jugadas } = construirAdversario(n, { semilla });
  const base = { rangos: n, altura: 0, objetivo: n - 1 };
  if (otra) {
    const usada = semilla + 1;
    const c = quickselect(entrada, n, alAzar(usada));
    const pasos: PasoFilas[] = [
      {
        ...base,
        fase: "inicio",
        cinta: entrada,
        vivas: entrada.map((_, p) => p),
        mira: [],
        filas: [],
        datos: datosVuelta(0, n, 0),
        texto: `Misma entrada, escrita contra la semilla ${semilla}. El programa arrancó con la semilla ${usada}.`,
      },
      ...filasDeCorrida(
        entrada,
        c,
        (v, i, resto) =>
          `Vuelta ${i + 1}: pivote ${v.pivote}. Siguen ${resto}.`,
        (i, resto, suma) => datosVuelta(i + 1, resto, suma),
      ).map((p) => ({ ...base, ...p, fase: "elige" as const })),
    ];
    pasos.push({
      ...pasos.at(-1)!,
      fase: "fin",
      texto: `${cifra(c.comparaciones)} comparaciones contra ${cifra(n2(n))}: la entrada ya no hace daño. Por eso los lenguajes modernos eligen una semilla aleatoria al arrancar.`,
    });
    return alto(pasos);
  }
  const vacia = entrada.map(() => null);
  const pasos: PasoFilas[] = [
    {
      ...base,
      fase: "inicio",
      cinta: vacia,
      vivas: entrada.map((_, p) => p),
      mira: [],
      filas: [],
      datos: datosVuelta(0, n, 0),
      texto: `El adversario conoce tu semilla, ${semilla}. Entonces conoce cada moneda antes de que caiga.`,
    },
  ];
  const cinta: (number | null)[] = [...vacia];
  const filas: FilaEscalera[] = [];
  let suma = 0;
  for (const [i, j] of jugadas.entries()) {
    const e = j.escribe[0]!;
    cinta[e.pos] = e.valor;
    suma += j.costo;
    filas.push({
      lo: e.valor - 1,
      hi: n - 1,
      pivote: e.valor - 1,
      costo: j.costo,
    });
    pasos.push({
      ...base,
      fase: "elige",
      cinta: [...cinta],
      vivas: j.vivas.filter((p) => p !== e.pos),
      mira: [e.pos],
      filas: [...filas],
      datos: datosVuelta(i + 1, j.vivas.length - 1, suma),
      texto: `Vuelta ${i + 1}: la semilla dirá la posición ${e.pos}, y ahí escribe ${e.valor}.`,
    });
  }
  const real = quickselect(entrada, n, alAzar(semilla));
  pasos.push({
    ...pasos.at(-1)!,
    fase: "fin",
    texto: `${cifra(real.comparaciones)} comparaciones, y las mismas cada vez que repitas esta semilla. Registrada, reproduce un fallo; filtrada, convierte el azar en una regla fija.`,
  });
  return alto(pasos);
}

export type ZonaPieza = "juego" | "menores" | "iguales" | "mayores" | "fuera";

export interface Pieza {
  id: number;
  valor: number;
  zona: ZonaPieza;
  orden: number;
  pivote?: boolean;
  respuesta?: boolean;
}

export type FaseVegas =
  "inicio" | "moneda" | "parte" | "decide" | "sigue" | "fin";

export interface PasoVegas extends PasoDeEscena {
  fase: FaseVegas;
  piezas: readonly Pieza[];
  k: number;
  vuelta: number;
  comparaciones: number;
  lado?: Vuelta["lado"];
  respuesta?: number;
}

export type ModoParticion = "tres" | "dos";

export function trazarVegas(
  a: readonly number[],
  k: number,
  semilla: number,
  modo: ModoParticion,
): PasoVegas[] {
  const correrla = modo === "tres" ? quickselect : quickselectEnDos;
  const c = correrla(a, k, alAzar(semilla));
  const pasos: PasoVegas[] = [];
  let vivas = a.map((_, id) => id);
  let fuera: number[] = [];
  let suma = 0;
  const foto = (
    zona: (id: number, orden: number) => Pick<Pieza, "zona" | "orden">,
  ) =>
    a.map((valor, id) => {
      const f = fuera.indexOf(id);
      if (f >= 0) return { id, valor, zona: "fuera" as const, orden: f };
      return { id, valor, ...zona(id, vivas.indexOf(id)) };
    });
  const enJuego = () => foto((_, orden) => ({ zona: "juego", orden }));
  pasos.push({
    fase: "inicio",
    piezas: enJuego(),
    k,
    vuelta: 0,
    comparaciones: 0,
    texto: `Buscas el ${k}.º menor de ${lista(a)}, con semilla ${semilla}. Nada dice todavía qué pivote saldrá.`,
  });
  c.vueltas.forEach((v, i) => {
    const pivoteId = vivas[v.indice]!;
    const base = { k: v.k, vuelta: i + 1 };
    const conPivote = (p: Pieza[]) =>
      p.map((x) => (x.id === pivoteId ? { ...x, pivote: true } : x));
    pasos.push({
      ...base,
      fase: "moneda",
      piezas: conPivote(enJuego()),
      comparaciones: suma,
      texto: `La moneda elige la posición ${v.indice}: el pivote es ${v.pivote}.`,
    });
    suma += v.valores.length - 1;
    const contador = { menores: 0, iguales: 0, mayores: 0 };
    const zonaDe = (id: number): "menores" | "iguales" | "mayores" => {
      if (id === pivoteId) return "iguales";
      const x = a[id]!;
      if (x < v.pivote) return "menores";
      return modo === "tres" && x === v.pivote ? "iguales" : "mayores";
    };
    const repartidas = new Map(
      vivas.map((id) => {
        const zona = zonaDe(id);
        return [id, { zona, orden: contador[zona]++ }] as const;
      }),
    );
    const enMontones = () => foto((id) => repartidas.get(id)!);
    pasos.push({
      ...base,
      fase: "parte",
      piezas: conPivote(enMontones()),
      comparaciones: suma,
      texto: `Compara los ${v.valores.length - 1} valores restantes con ${v.pivote}: ${v.menores.length} menores, ${v.iguales.length} ${modo === "tres" ? "iguales" : "pivote"} y ${v.mayores.length} ${modo === "tres" ? "mayores" : "mayores o iguales"}.`,
    });
    const preguntar = i === 0 && modo === "tres";
    pasos.push({
      ...base,
      fase: "decide",
      piezas: conPivote(enMontones()),
      comparaciones: suma,
      texto: `k = ${v.k}. Los montones, en orden, ocupan los puestos 1 a ${v.menores.length}, ${v.menores.length + 1} a ${v.menores.length + v.iguales.length}, y el resto.`,
      ...(preguntar
        ? {
            pregunta: {
              texto: `k = ${v.k}, con ${v.menores.length} menores y ${v.iguales.length} iguales. ¿En qué montón está lo que buscas?`,
              opciones: ["menores", "iguales", "mayores"],
              respuesta: v.lado,
              pista: "Si k es mayor que menores + iguales, sigue en mayores.",
            },
          }
        : {}),
    });
    if (v.lado === "iguales") {
      fuera = [...fuera, ...vivas.filter((id) => id !== pivoteId)];
      vivas = [pivoteId];
      pasos.push({
        ...base,
        fase: "fin",
        piezas: enJuego().map((x) =>
          x.id === pivoteId ? { ...x, respuesta: true } : x,
        ),
        comparaciones: suma,
        lado: v.lado,
        respuesta: c.respuesta,
        texto: `k = ${v.k} cae en ${modo === "tres" ? "iguales" : "el pivote"}: la respuesta es ${c.respuesta}, tras ${veces(i + 1, "vuelta", "vueltas")} y ${cifra(suma)} comparaciones.`,
      });
      return;
    }
    const nuevaK = c.vueltas[i + 1]!.k;
    fuera = [
      ...fuera,
      ...vivas.filter((id) => repartidas.get(id)!.zona !== v.lado),
    ];
    vivas = vivas.filter((id) => repartidas.get(id)!.zona === v.lado);
    pasos.push({
      ...base,
      k: nuevaK,
      fase: "sigue",
      piezas: enJuego(),
      comparaciones: suma,
      lado: v.lado,
      texto:
        v.lado === "menores"
          ? `k = ${v.k} cabe en menores: sigue ahí con el mismo k.`
          : `k = ${v.k} supera a ${v.menores.length + v.iguales.length}: sigue en ${modo === "tres" ? "mayores" : "el resto"} con k = ${nuevaK}.`,
    });
  });
  return pasos;
}

export interface Carril {
  semilla: number;
  tamanos: readonly number[];
  comparaciones: number;
  respuesta: number;
}

export interface PasoCarriles extends PasoDeEscena {
  carriles: readonly Carril[];
  datos: DatoEscena[];
}

const CARRILES = 8;

export function trazarCarriles(
  a: readonly number[],
  k: number,
  semilla: number,
): PasoCarriles[] {
  const carriles = Array.from({ length: CARRILES }, (_, i): Carril => {
    const s = semilla + i;
    const c = quickselect(a, k, alAzar(s));
    return {
      semilla: s,
      tamanos: c.vueltas.map((v) => v.valores.length),
      comparaciones: c.comparaciones,
      respuesta: c.respuesta,
    };
  });
  const orden = [...a].sort((x, y) => x - y);
  const datos = (hechos: readonly Carril[]): DatoEscena[] => {
    const c = hechos.map((x) => x.comparaciones);
    return [
      { nombre: "Semillas", valor: String(hechos.length) },
      {
        nombre: "Comparaciones",
        valor: c.length ? `${Math.min(...c)} a ${Math.max(...c)}` : "—",
      },
      {
        nombre: "Respuestas",
        valor: hechos.length
          ? [...new Set(hechos.map((x) => x.respuesta))].join(", ")
          : "—",
        activa: true,
      },
    ];
  };
  const pasos: PasoCarriles[] = [];
  carriles.forEach((carril, i) => {
    const hechos = carriles.slice(0, i + 1);
    if (i === 2)
      pasos.push({
        carriles: carriles.slice(0, i),
        datos: datos(carriles.slice(0, i)),
        texto: `La semilla ${carril.semilla} todavía no corrió.`,
        pregunta: {
          texto: `Con la semilla ${carril.semilla}, ¿qué responderá?`,
          opciones: [
            ...new Set(
              [orden[k - 2], orden[k - 1], orden[k]].filter(
                (v) => v !== undefined,
              ),
            ),
          ].map(String),
          respuesta: String(carril.respuesta),
          pista:
            "Las monedas cambian el recorrido; el k-ésimo menor es uno solo.",
        },
      });
    pasos.push({
      carriles: hechos,
      datos: datos(hechos),
      texto: `Semilla ${carril.semilla}: ${veces(carril.tamanos.length, "vuelta", "vueltas")}, ${carril.comparaciones} comparaciones, respuesta ${carril.respuesta}.`,
    });
  });
  const c = carriles.map((x) => x.comparaciones);
  pasos.push({
    carriles,
    datos: datos(carriles),
    texto: `De ${Math.min(...c)} a ${Math.max(...c)} comparaciones y una sola respuesta. La moneda solo cambia el tiempo.`,
  });
  return pasos;
}

export interface Eje {
  desde: number;
  ancho: number;
  cuantas: number;
}

export const cubetaDe = (v: number, e: Eje) =>
  Math.max(0, Math.min(e.cuantas - 1, Math.floor((v - e.desde) / e.ancho)));

export function cubetear(valores: readonly number[], e: Eje) {
  const c = Array.from({ length: e.cuantas }, () => 0);
  for (const v of valores) c[cubetaDe(v, e)]! += 1;
  return c;
}

export const fraccionCola = (valores: readonly number[], umbral: number) =>
  valores.filter((v) => v > umbral).length / valores.length;

export interface MarcaEje {
  valor: number;
  etiqueta: string;
}

export interface PanelCorridas {
  titulo: string;
  nota?: string | undefined;
  eje: Eje;
  cubetas: readonly number[];
  etiquetas: readonly string[];
  marcas: readonly MarcaEje[];
  ultima?: number;
  aciertos?: number;
  cinta?: readonly string[];
}

export interface PasoCorridas extends PasoDeEscena {
  paneles: readonly PanelCorridas[];
  datos: DatoEscena[];
  corridas: number;
  valores: readonly number[];
}

const CUENTAS = [1, 2, 3, 5, 10, 30, 100, 300, 1000] as const;
const TOTAL = 1000;

export const SEMILLA_INICIAL = 7;

const media = (v: readonly number[]) =>
  v.reduce((s, x) => s + x, 0) / Math.max(1, v.length);

function porCuentas(
  hacer: (corridas: number, ultima: boolean) => PasoCorridas,
  pregunta?: Pregunta,
  textoPregunta = "Faltan setecientas corridas.",
) {
  const pasos = CUENTAS.map((c) => hacer(c, c === TOTAL));
  if (pregunta) {
    const previo = pasos[pasos.length - 2]!;
    pasos.splice(pasos.length - 1, 0, {
      ...previo,
      texto: textoPregunta,
      pregunta,
    });
  }
  return pasos;
}

export function lanzarHastaCara(d: (hasta: number) => number) {
  const tiradas: string[] = [];
  do tiradas.push(d(2) === 1 ? "C" : "S");
  while (tiradas.at(-1) !== "C");
  return tiradas;
}

const EJE_LANZAR: Eje = { desde: 1, ancho: 1, cuantas: 10 };
const etiquetasEnteras = (e: Eje) =>
  Array.from({ length: e.cuantas }, (_, k) =>
    k === e.cuantas - 1 ? `${e.desde + k}+` : String(e.desde + k),
  );

export function pasosMoneda(semilla: number): PasoCorridas[] {
  const d = dados(semilla);
  const corridas = Array.from({ length: TOTAL }, () => lanzarHastaCara(d));
  const todos = corridas.map((c) => c.length);
  return porCuentas(
    (n, ultima) => {
      const valores = todos.slice(0, n);
      const m = media(valores);
      const cinta = corridas[n - 1]!;
      return {
        corridas: n,
        valores,
        paneles: [
          {
            titulo: "Lanzamientos hasta sacar cara",
            eje: EJE_LANZAR,
            cubetas: cubetear(valores, EJE_LANZAR),
            etiquetas: etiquetasEnteras(EJE_LANZAR),
            marcas: [{ valor: m, etiqueta: `media ${decimal(m, 2)}` }],
            ultima: cubetaDe(valores.at(-1)!, EJE_LANZAR),
            cinta,
          },
        ],
        datos: [
          { nombre: "Corridas", valor: cifra(n) },
          { nombre: "Esta corrida", valor: String(cinta.length) },
          { nombre: "Media", valor: decimal(m, 2), activa: true },
          { nombre: "La más larga", valor: String(Math.max(...valores)) },
        ],
        texto: ultima
          ? `Mil corridas: media ${decimal(m, 2)}, y la más larga tardó ${Math.max(...valores)}. Ese promedio, ponderado por la probabilidad, se llama valor esperado: se puede predecir, y una corrida suelta no.`
          : n <= 3
            ? `Corrida ${n}: ${cinta.join(" ")}. Tardó ${veces(cinta.length, "lanzamiento", "lanzamientos")}, y cae en su barra.`
            : `${cifra(n)} corridas. La media va en ${decimal(m, 2)}.`,
      };
    },
    {
      texto: "Tras mil corridas, ¿dónde estará la media?",
      opciones: ["Cerca de 1", "Cerca de 2", "Cerca de 4"],
      respuesta: "Cerca de 2",
      pista:
        "La mitad sale a la primera, un cuarto a la segunda, un octavo a la tercera.",
    },
  );
}

export function medirQuickselect(
  entrada: readonly number[],
  k: number,
  semilla: number,
  corridas: number,
) {
  const elegir = alAzar(semilla);
  return Array.from(
    { length: corridas },
    () => quickselect(entrada, k, elegir).comparaciones,
  );
}

const ejeCosto = (n: number): Eje => ({ desde: 0, ancho: n / 2, cuantas: 17 });
const ETIQUETAS_COSTO = Array.from({ length: 17 }, (_, k) =>
  k === 16 ? "8n+" : k % 4 === 0 ? (k === 0 ? "0" : `${k / 2}n`) : "",
);

export type TipoEntrada = "ordenado" | "reves" | "barajado";

export const ENTRADAS: { id: TipoEntrada; nombre: string }[] = [
  { id: "ordenado", nombre: "Ya ordenado" },
  { id: "reves", nombre: "Al revés" },
  { id: "barajado", nombre: "Barajado" },
];

const N_MEDIDO = 1000;
const memo = new Map<string, unknown>();
function guardado<T>(clave: string, hacer: () => T): T {
  if (!memo.has(clave)) memo.set(clave, hacer());
  return memo.get(clave) as T;
}

function medirEntradas(tipo: TipoEntrada, semilla: number) {
  return guardado(`entradas:${tipo}:${semilla}`, () => {
    const n = N_MEDIDO;
    const d = dados(semilla);
    const fija = (a: readonly number[]) =>
      quickselect(a, n, reglaFija("primero")).comparaciones;
    const elegir = alAzar(semilla + 1);
    const dada =
      tipo === "ordenado"
        ? ascendente(n)
        : tipo === "reves"
          ? ascendente(n).reverse()
          : undefined;
    const unaFija = dada ? fija(dada) : 0;
    const fijo: number[] = [];
    const azar: number[] = [];
    for (let i = 0; i < TOTAL; i += 1) {
      const a = dada ?? barajar(n, d);
      fijo.push(dada ? unaFija : fija(a));
      azar.push(quickselect(a, n, elegir).comparaciones);
    }
    return { fijo, azar };
  });
}

const panelCosto = (
  titulo: string,
  valores: readonly number[],
  n: number,
  extra: Partial<PanelCorridas> = {},
): PanelCorridas => {
  const eje = ejeCosto(n);
  const m = media(valores);
  return {
    titulo,
    eje,
    cubetas: cubetear(valores, eje),
    etiquetas: ETIQUETAS_COSTO,
    marcas:
      m < 8 * n ? [{ valor: m, etiqueta: `media ${decimal(m / n)}n` }] : [],
    ultima: cubetaDe(valores.at(-1)!, eje),
    nota: m < 8 * n ? undefined : `todas en ${cifra(valores[0]!)}`,
    ...extra,
  };
};

export function pasosEntradas(
  tipo: TipoEntrada,
  semilla: number,
): PasoCorridas[] {
  const { fijo, azar } = medirEntradas(tipo, semilla);
  const n = N_MEDIDO;
  return porCuentas((c, ultima) => {
    const f = fijo.slice(0, c);
    const z = azar.slice(0, c);
    return {
      corridas: c,
      valores: z,
      paneles: [
        panelCosto("Pivote: el primero", f, n),
        panelCosto("Pivote: al azar", z, n),
      ],
      datos: [
        { nombre: "Corridas", valor: cifra(c) },
        { nombre: "Media, el primero", valor: cifra(Math.round(media(f))) },
        {
          nombre: "Media, al azar",
          valor: cifra(Math.round(media(z))),
          activa: true,
        },
      ],
      texto: !ultima
        ? `${cifra(c)} corridas con ${cifra(n)} valores, buscando el mayor. Las barras cuentan cuántas corridas gastaron cada costo.`
        : tipo === "ordenado"
          ? `El pivote fijo gasta ${cifra(f[0]!)} en cada corrida: fuera de la gráfica. La moneda no se enteró de que los datos venían ordenados.`
          : tipo === "reves"
            ? `Al revés, el primero es justo el mayor y el pivote fijo acierta en una vuelta. Es suerte de la entrada: nada la promete.`
            : `Con datos barajados el pivote fijo se porta igual que la moneda. El azar venía de los datos, y el mundo no promete eso. El análisis del programa con moneda dice «para toda entrada».`,
    };
  });
}

const costoDe = (n: number, k: number, semilla: number) =>
  guardado(`costo:${n}:${k}:${semilla}`, () =>
    medirQuickselect(ascendente(n), k, semilla, TOTAL),
  );

export function pasosCosto(
  n: number,
  k: number,
  semilla: number,
): PasoCorridas[] {
  const todos = costoDe(n, k, semilla);
  return porCuentas(
    (c, ultima) => {
      const valores = todos.slice(0, c);
      const m = media(valores);
      return {
        corridas: c,
        valores,
        paneles: [
          panelCosto("Comparaciones de cada corrida", valores, n, {
            marcas: [
              { valor: m, etiqueta: `media ${decimal(m / n)}n` },
              { valor: 8 * n, etiqueta: "cota 8n" },
            ],
          }),
        ],
        datos: [
          { nombre: "Corridas", valor: cifra(c) },
          { nombre: "Esta corrida", valor: cifra(valores.at(-1)!) },
          { nombre: "Media", valor: cifra(Math.round(m)), activa: true },
          { nombre: "La peor", valor: cifra(Math.max(...valores)) },
        ],
        texto: ultima
          ? `Media ${cifra(Math.round(m))}, la peor ${cifra(Math.max(...valores))}, y el peor caso posible es ${cifra(n2(n))}. La cota de ${cifra(8 * n)} es holgada, y la entrada era la que mató a la regla fija.`
          : `${cifra(c)} ${c === 1 ? "corrida" : "corridas"}: el mismo array, el mismo k, otras monedas. Esta gastó ${cifra(valores.at(-1)!)}.`,
      };
    },
    {
      texto: `En mil corridas, ¿alguna llegará a ${cifra(n2(n))}, el peor caso?`,
      opciones: ["Sí, seguro", "Casi seguro que no"],
      respuesta: "Casi seguro que no",
      pista: "Haría falta que la moneda cayera en un extremo en cada vuelta.",
    },
  );
}

export function pasosCola(
  n: number,
  k: number,
  semilla: number,
): PasoCorridas[] {
  const valores = costoDe(n, k, semilla);
  const m = media(valores);
  const panel = panelCosto("Comparaciones de cada corrida", valores, n, {
    marcas: [{ valor: m, etiqueta: `media ${decimal(m / n)}n` }],
  });
  const { ultima: _, ...sinUltima } = panel;
  const base = {
    corridas: TOTAL,
    valores,
    paneles: [sinUltima],
    datos: [
      { nombre: "Corridas", valor: cifra(TOTAL) },
      { nombre: "Media", valor: cifra(Math.round(m)) },
      { nombre: "La peor", valor: cifra(Math.max(...valores)) },
    ],
  };
  return [
    {
      ...base,
      texto: `Las mil corridas de antes. Mueve el control: la zona dorada es lo que pasa de c veces la media.`,
    },
    {
      ...base,
      texto: `Ahora la cuenta que no necesita medir nada.`,
      pregunta: {
        texto:
          "Markov dice: pasar de 2 veces la media ocurre como mucho el 50 % de las veces. ¿Cuánto medirás?",
        opciones: ["Cerca del 50 %", "Muy por debajo"],
        respuesta: "Muy por debajo",
        pista:
          "Es una cota para cualquier cantidad no negativa: no conoce este algoritmo.",
      },
    },
    {
      ...base,
      texto: `La desigualdad de Markov: una cantidad no negativa llega a c veces su esperado con probabilidad de 1/c como mucho. Es cierta y muy floja, como se ve al comparar.`,
    },
    {
      ...base,
      texto: `Con la cota de 8n, superar 80n ocurre como mucho 1 de cada 10 veces. El peor caso sigue siendo O(n²), solo que casi nunca llega.`,
    },
  ];
}

const LARGO_CINTA = 16;

function cintaDeUnos(d: (hasta: number) => number) {
  return barajar(LARGO_CINTA, d).map((v) => (v % 2 === 0 ? 1 : 0));
}

const EJE_TIEMPO: Eje = { desde: 1, ancho: 1, cuantas: 10 };

export function pasosDuelo(k: number, semilla: number): PasoCorridas[] {
  const d = dados(semilla);
  const cinta = cintaDeUnos(d);
  const vegas: string[][] = [];
  const monte: { miradas: string[]; ok: boolean }[] = [];
  for (let i = 0; i < TOTAL; i += 1) {
    const v: string[] = [];
    do v.push(String(cinta[d(LARGO_CINTA)]));
    while (v.at(-1) !== "1");
    vegas.push(v);
    const miradas = Array.from({ length: k }, () =>
      String(cinta[d(LARGO_CINTA)]),
    );
    monte.push({ miradas, ok: miradas.includes("1") });
  }
  return porCuentas(
    (c, ultima) => {
      const tiempos = vegas.slice(0, c).map((v) => v.length);
      const fijos = tiempos.map(() => k);
      const aciertos = monte.slice(0, c).filter((x) => x.ok).length;
      const m = media(tiempos);
      return {
        corridas: c,
        valores: tiempos,
        paneles: [
          {
            titulo: "Las Vegas: mira hasta encontrarlo",
            nota: `${cifra(c)} de ${cifra(c)} correctas`,
            eje: EJE_TIEMPO,
            cubetas: cubetear(tiempos, EJE_TIEMPO),
            etiquetas: etiquetasEnteras(EJE_TIEMPO),
            marcas: [],
            ultima: cubetaDe(tiempos.at(-1)!, EJE_TIEMPO),
            aciertos: c,
            cinta: vegas[c - 1]!,
          },
          {
            titulo: `Monte Carlo: mira ${k} y contesta`,
            nota: `${cifra(aciertos)} de ${cifra(c)} correctas`,
            eje: EJE_TIEMPO,
            cubetas: cubetear(fijos, EJE_TIEMPO),
            etiquetas: etiquetasEnteras(EJE_TIEMPO),
            marcas: [],
            ultima: cubetaDe(k, EJE_TIEMPO),
            aciertos,
            cinta: monte[c - 1]!.miradas,
          },
        ],
        datos: [
          { nombre: "Corridas", valor: cifra(c) },
          { nombre: "Las Vegas, tiempo medio", valor: decimal(m, 2) },
          {
            nombre: "Monte Carlo, fallos",
            valor: cifra(c - aciertos),
            activa: true,
          },
        ],
        texto: ultima
          ? `Las Vegas acierta siempre y su tiempo se reparte. Monte Carlo tarda siempre ${k} y falla ${cifra(c - aciertos)} de mil, cerca de 1 de cada ${2 ** k}. Si comprobar la respuesta es barato, repetir Monte Carlo hasta que pase es exactamente Las Vegas.`
          : `El mismo problema: en una cinta de ${LARGO_CINTA} casillas con la mitad de unos, encuentra un 1. Corrida ${cifra(c)}.`,
      };
    },
    {
      texto: `Con k = ${k}, ¿cuál de las dos puede contestar mal?`,
      opciones: ["Las Vegas", "Monte Carlo", "Ninguna"],
      respuesta: "Monte Carlo",
      pista: "Una deja de mirar a las k miradas, encuentre o no.",
    },
  );
}

export type CasoRondas = "una" | "dos" | "bien";

export const CASOS_RONDAS: { id: CasoRondas; nombre: string }[] = [
  { id: "una", nombre: "El 51 equivocado" },
  { id: "dos", nombre: "Dos celdas mal" },
  { id: "bien", nombre: "C correcta" },
];

const TOPE_RONDAS = 30;
const EJE_RONDAS: Eje = { desde: 1, ancho: 1, cuantas: 12 };

const cDe = (c: CasoRondas): Matriz =>
  c === "una"
    ? C_EJEMPLO
    : c === "dos"
      ? [
          [19, 23],
          [44, 50],
        ]
      : multiplicar(A_EJEMPLO, B_EJEMPLO).m;

function rondaDeDeteccion(C: Matriz, d: (hasta: number) => number) {
  for (let ronda = 1; ronda <= TOPE_RONDAS; ronda += 1) {
    const q = rondaFreivalds(A_EJEMPLO, B_EJEMPLO, C, vectorAlAzar(2, d));
    if (q.fila !== null) return ronda;
  }
  return TOPE_RONDAS + 1;
}

export function pasosRondas(caso: CasoRondas, semilla: number): PasoCorridas[] {
  const d = dados(semilla);
  const C = cDe(caso);
  const todos = Array.from({ length: TOTAL }, () => rondaDeDeteccion(C, d));
  return porCuentas((c, ultima) => {
    const valores = todos.slice(0, c);
    return {
      corridas: c,
      valores,
      paneles: [
        {
          titulo: "Ronda en que se detecta",
          eje: EJE_RONDAS,
          cubetas: cubetear(valores, EJE_RONDAS),
          etiquetas: etiquetasEnteras(EJE_RONDAS),
          marcas: [],
          ultima: cubetaDe(valores.at(-1)!, EJE_RONDAS),
        },
      ],
      datos: [
        { nombre: "Corridas", valor: cifra(c) },
        {
          nombre: "Última corrida",
          valor:
            valores.at(-1)! > TOPE_RONDAS
              ? "nunca"
              : `ronda ${valores.at(-1)!}`,
        },
      ],
      texto: !ultima
        ? `Corrida ${cifra(c)}: rondas de Freivalds hasta detectar, con monedas independientes.`
        : caso === "bien"
          ? `C es correcta: ninguna ronda dice falso, en ninguna corrida. Por eso, si dice «falso», es seguro: se llama error de un solo lado.`
          : caso === "una"
            ? `Cada ronda detiene la mitad de lo que queda: la misma forma que la moneda. Mueve k: lo dorado es lo que se escapa.`
            : `Con dos celdas mal detecta 3 de cada 4 rondas: 1/2 es el peor caso, no el de siempre.`,
    };
  });
}

export type ModoMezcla = "ejecutar" | "fija";

export const MODOS_MEZCLA: { id: ModoMezcla; nombre: string }[] = [
  { id: "ejecutar", nombre: "Mezcla al ejecutar" },
  { id: "fija", nombre: "Mezcla fija en el código" },
];

const SEMILLA_FIJA = 2718;

export function pasosMezcla(modo: ModoMezcla, semilla: number): PasoCorridas[] {
  const { azar, mezcla } = guardado(`mezcla:${modo}:${semilla}`, () => {
    const n = N_MEDIDO;
    const entrada = ascendente(n);
    const d = dados(semilla);
    const primero = reglaFija("primero");
    const azar = medirQuickselect(entrada, n, semilla + 1, TOTAL);
    let mezcla: number[];
    if (modo === "ejecutar") {
      mezcla = azar.map(
        () => quickselect(barajar(n, d), n, primero).comparaciones,
      );
    } else {
      const orden = barajar(n, dados(SEMILLA_FIJA)).map((v) => v - 1);
      const escrita = Array.from({ length: n }, () => 0);
      orden.forEach((destino, k) => {
        escrita[destino] = k + 1;
      });
      const leida = orden.map((p) => escrita[p]!);
      const costo = quickselect(leida, n, primero).comparaciones;
      mezcla = azar.map(() => costo);
    }
    return { azar, mezcla };
  });
  const n = N_MEDIDO;
  return porCuentas((c, ultima) => {
    const z = azar.slice(0, c);
    const x = mezcla.slice(0, c);
    return {
      corridas: c,
      valores: x,
      paneles: [
        panelCosto("Pivote al azar", z, n),
        panelCosto(
          modo === "ejecutar"
            ? "Mezclar al ejecutar, pivote el primero"
            : "Mezcla fija, pivote el primero",
          x,
          n,
        ),
      ],
      datos: [
        { nombre: "Corridas", valor: cifra(c) },
        { nombre: "Media, pivote al azar", valor: cifra(Math.round(media(z))) },
        {
          nombre: "Media, con mezcla",
          valor: cifra(Math.round(media(x))),
          activa: true,
        },
      ],
      texto: !ultima
        ? `${cifra(c)} corridas de los dos programas sobre la peor entrada que se les conoce.`
        : modo === "ejecutar"
          ? `Las dos formas son la misma: mezclar al ejecutar y elegir pivote al azar gastan igual.`
          : `Una mezcla fija está en el código, así que el adversario la deshace y le entrega al programa datos ordenados: ${cifra(x[0]!)} comparaciones en cada corrida.`,
    };
  });
}

export type CasoLeido =
  | { ok: true; a: number[]; k: number; semilla: number }
  | { ok: false; error: string };

export function leerCaso(
  texto: string,
  semillaDada: number,
  conSemilla: boolean,
): CasoLeido {
  const [crudo = "", crudoK = "", crudoS] = texto.split(";");
  const l = leerNumeros(crudo, { largoMin: 2 });
  if (!l.ok) return l;
  const k = leerNumeros(crudoK, {
    min: 1,
    max: l.valores.length,
    largoMin: 1,
    largoMax: 1,
  });
  if (!k.ok)
    return {
      ok: false,
      error: `Después de «;» escribe k, entre 1 y ${l.valores.length}.`,
    };
  if (!conSemilla || crudoS === undefined)
    return { ok: true, a: l.valores, k: k.valores[0]!, semilla: semillaDada };
  const s = leerSemilla(crudoS);
  if (!s.ok) return s;
  return { ok: true, a: l.valores, k: k.valores[0]!, semilla: s.valores[0]! };
}

export const leerSemilla = (texto: string) =>
  leerNumeros(texto, { min: 0, max: 999999, largoMin: 1, largoMax: 1 });

export const EJEMPLO: readonly number[] = [7, 2, 9, 4, 1, 8, 5];
export const EJEMPLO_K = 4;
export const EJEMPLO_SEMILLA = 85;
