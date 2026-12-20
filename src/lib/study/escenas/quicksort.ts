import type { PasoDeEscena, Pregunta } from "./alg-pregunta";

export interface DatoEscena {
  nombre: string;
  valor: string;
  activa?: boolean;
  oculto?: boolean;
}

export const cifra = (v: number) => {
  const s = String(v);
  return s.length < 5 ? s : s.replace(/\B(?=(\d{3})+$)/g, " ");
};

const lista = (v: readonly number[]) => `[${v.join(", ")}]`;
const veces = (n: number, uno: string, varios: string) =>
  `${n} ${n === 1 ? uno : varios}`;
const estaOrdenado = (x: readonly number[]) =>
  x.every((v, k) => k === 0 || x[k - 1]! <= v);
const unicos = (x: readonly number[]) => [...new Set(x)].sort((p, q) => p - q);

export function dados(semilla: number) {
  let s = semilla >>> 0;
  return (hasta: number) => {
    s = (s + 0x6d2b79f5) | 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return Math.floor((((t ^ (t >>> 14)) >>> 0) / 4294967296) * hasta);
  };
}

function cinta(a: readonly number[]) {
  const celdas = [...a];
  const ids = a.map((_, k) => k);
  const posicion = [...ids];
  return {
    celdas,
    posicion,
    cambiar(x: number, y: number) {
      if (x === y) return;
      [celdas[x], celdas[y]] = [celdas[y]!, celdas[x]!];
      [ids[x], ids[y]] = [ids[y]!, ids[x]!];
      posicion[ids[x]!] = x;
      posicion[ids[y]!] = y;
    },
  };
}

export type TipoZona =
  "pequenos" | "iguales" | "grandes" | "sin-mirar" | "pivote";

export interface Zona {
  tipo: TipoZona;
  desde: number;
  hasta: number;
}

export interface Marca {
  nombre: string;
  pos: number;
  carril: 0 | 1 | 2;
}

export type FaseParticion =
  | "elige"
  | "cuenta"
  | "separa"
  | "ordenado"
  | "lados"
  | "inicio"
  | "compara"
  | "intercambia"
  | "menor"
  | "mayor"
  | "igual"
  | "coloca"
  | "fin";

export interface FilaParticion {
  j: number | undefined;
  valor: number | undefined;
  pasa: boolean | undefined;
  celdas: readonly number[];
  i: number;
}

export interface PasoParticion extends PasoDeEscena {
  fase: FaseParticion;
  a: readonly number[];
  celdas: readonly number[];
  posicion: readonly number[];
  idPivote: number;
  pivote: number;
  zonas: readonly Zona[];
  marcas: readonly Marca[];
  foco: readonly number[];
  datos: readonly DatoEscena[];
  filas: readonly FilaParticion[];
  ordenado?: readonly number[];
  comparaciones: number;
  intercambios: number;
  zonasBien: boolean;
}

function comprobarZonas(
  celdas: readonly number[],
  zonas: readonly Zona[],
  pivote: number,
  estricto: boolean,
) {
  const pasa: Partial<Record<TipoZona, (v: number) => boolean>> = {
    pequenos: (v) => (estricto ? v < pivote : v <= pivote),
    iguales: (v) => v === pivote,
    grandes: (v) => v > pivote,
    pivote: (v) => v === pivote,
  };
  return zonas.every((z) =>
    celdas.slice(z.desde, z.hasta).every((v) => pasa[z.tipo]?.(v) ?? true),
  );
}

const zonasLomuto = (i: number, j: number, hi: number): Zona[] => [
  { tipo: "pequenos", desde: 0, hasta: i },
  { tipo: "grandes", desde: i, hasta: j },
  { tipo: "sin-mirar", desde: j, hasta: hi },
  { tipo: "pivote", desde: hi, hasta: hi + 1 },
];

const zonasFinales = (p: number, n: number): Zona[] => [
  { tipo: "pequenos", desde: 0, hasta: p },
  { tipo: "pivote", desde: p, hasta: p + 1 },
  { tipo: "grandes", desde: p + 1, hasta: n },
];

export function trazarParticion(
  a: readonly number[],
  preguntar = false,
): PasoParticion[] {
  const hi = a.length - 1;
  const pivote = a[hi]!;
  const m = cinta(a);
  const pasos: PasoParticion[] = [];
  const filas: FilaParticion[] = [];
  const preguntadas = new Set([0, Math.floor(hi / 2), hi - 1]);
  let i = 0;
  let j = 0;
  let comparaciones = 0;
  let intercambios = 0;

  const foto = (
    fase: FaseParticion,
    texto: string,
    zonas: Zona[],
    extra: Partial<PasoParticion> = {},
  ) =>
    pasos.push({
      fase,
      texto,
      a,
      celdas: [...m.celdas],
      posicion: [...m.posicion],
      idPivote: hi,
      pivote,
      zonas,
      marcas: [
        { nombre: "i", pos: i, carril: 0 },
        { nombre: "j", pos: j, carril: 1 },
      ],
      foco: [],
      datos: [
        { nombre: "i", valor: String(i), activa: fase === "intercambia" },
        { nombre: "j", valor: String(j), activa: fase === "compara" },
        { nombre: "pivote", valor: String(pivote) },
        { nombre: "Comparaciones", valor: String(comparaciones) },
      ],
      filas: [...filas],
      comparaciones,
      intercambios,
      zonasBien: comprobarZonas(m.celdas, zonas, pivote, false),
      ...extra,
    });

  foto(
    "inicio",
    `El pivote es el último valor, ${pivote}. i y j empiezan en 0: todavía no se ha mirado nada.`,
    zonasLomuto(i, j, hi),
  );
  for (j = 0; j < hi; j += 1) {
    const v = m.celdas[j]!;
    const pasa = v <= pivote;
    comparaciones += 1;
    const pregunta: Pregunta | undefined =
      preguntar && preguntadas.has(j)
        ? {
            texto: `a[${j}] = ${v} y el pivote es ${pivote}. ¿Qué hace el bucle?`,
            opciones: ["Intercambia a[i] y a[j]", "Solo avanza j"],
            respuesta: pasa ? "Intercambia a[i] y a[j]" : "Solo avanza j",
            pista: "Se intercambia solo lo que es menor o igual que el pivote.",
          }
        : undefined;
    if (!pasa) filas.push({ j, valor: v, pasa, celdas: [...m.celdas], i });
    foto(
      "compara",
      pasa
        ? `¿${v} ≤ ${pivote}? Sí: es de los pequeños y tiene que ir a la zona de la izquierda.`
        : `¿${v} ≤ ${pivote}? No: es grande. Basta avanzar j, y la zona de grandes crece sola.`,
      zonasLomuto(i, j, hi),
      { foco: [j], ...(pregunta ? { pregunta } : {}) },
    );
    if (pasa) {
      const conUno = i === j;
      m.cambiar(i, j);
      intercambios += 1;
      i += 1;
      filas.push({ j, valor: v, pasa, celdas: [...m.celdas], i });
      foto(
        "intercambia",
        conUno
          ? `a[${j}] ya está donde va, porque no hay grandes en medio: se intercambia consigo mismo. i pasa a ${i}.`
          : `El ${v} cambia de sitio con el primer grande, y las dos zonas avanzan una casilla. i pasa a ${i}.`,
        zonasLomuto(i, j + 1, hi),
        { foco: [i - 1, j] },
      );
    }
  }
  foto(
    "coloca",
    `j llegó al pivote: no queda nada sin mirar. ${i === 0 ? "Ningún valor resultó pequeño." : `${i === 1 ? "El primero es pequeño" : `Los ${i} primeros son pequeños`}, y el resto, grandes.`}`,
    zonasLomuto(i, hi, hi),
    {
      foco: [hi],
      ...(preguntar
        ? {
            pregunta: {
              texto: `j llegó al pivote. ¿Con qué posición se intercambia el ${pivote} para quedar entre las dos zonas?`,
              opciones: unicos([0, i, hi, Math.max(0, i - 1)]).map(String),
              respuesta: String(i),
              pista: "i marca el primer grande: es donde acaban los pequeños.",
            },
          }
        : {}),
    },
  );
  m.cambiar(i, hi);
  intercambios += 1;
  filas.push({
    j: undefined,
    valor: undefined,
    pasa: undefined,
    celdas: [...m.celdas],
    i,
  });
  foto(
    "fin",
    `El ${pivote} cae en la posición ${i} y la función devuelve ${i}. Hizo ${veces(comparaciones, "comparación", "comparaciones")} con ${a.length} valores, y solo intercambió: ningún array extra.`,
    zonasFinales(i, a.length),
    { foco: [i], marcas: [] },
  );
  return pasos;
}

export function trazarPruebaParticion(a: readonly number[]): PasoParticion[] {
  const pasos = trazarParticion(a);
  const k = (fase: FaseParticion) => pasos.find((p) => p.fase === fase);
  const inicio = pasos[0]!;
  const grande = pasos.find(
    (p) => p.fase === "compara" && (p.celdas[p.foco[0]!] ?? 0) > p.pivote,
  );
  const pequeno = k("intercambia");
  const salida = k("coloca")!;
  const fin = k("fin")!;
  return [
    {
      ...inicio,
      texto:
        "Inicio. i = j: las zonas de pequeños y de grandes están vacías. La frase habla de valores que no existen, así que no puede fallar.",
    },
    {
      ...(grande ?? inicio),
      texto: grande
        ? `Conservación, valor grande. ${grande.celdas[grande.foco[0]!]} > ${grande.pivote}: al avanzar j, entra en la zona de grandes, que ya estaba justo a su izquierda. La frase sigue.`
        : "Conservación, valor grande: aquí ningún valor supera al pivote. Prueba otro array para verlo.",
    },
    {
      ...(pequeno ?? inicio),
      texto: pequeno
        ? `Conservación, valor pequeño. El ${pequeno.celdas[pequeno.foco[0]!]} va a a[i], justo detrás de los pequeños, y el primer grande pasa al final de los grandes. Las dos zonas crecen y la frase sigue.`
        : "Conservación, valor pequeño: aquí ningún valor es menor o igual que el pivote. Prueba otro array para verlo.",
    },
    {
      ...salida,
      texto: `Salida. j = hi, así que no queda nada sin mirar. La frase dice ahora que todo el trozo está repartido en pequeños y grandes. El último intercambio pone el pivote entre ellos.`,
    },
    {
      ...fin,
      texto: `Terminación. hi − j es un entero, baja 1 en cada vuelta y no baja de 0: empezó en ${a.length - 1} y llegó a 0.`,
    },
  ];
}

export function trazarIdea(
  a: readonly number[],
  elegido: number,
): PasoParticion[] {
  const n = a.length;
  const hi = n - 1;
  const pivote = a[elegido]!;
  const m = cinta(a);
  const ordenado = [...a].sort((p, q) => p - q);
  const inicial = {
    a,
    idPivote: elegido,
    pivote,
    marcas: [],
    filas: [],
    comparaciones: 0,
    intercambios: 0,
  };
  const pasos: PasoParticion[] = [];
  const foto = (
    fase: FaseParticion,
    texto: string,
    extra: Partial<PasoParticion> = {},
  ) => {
    const zonas = extra.zonas ?? [];
    pasos.push({
      ...inicial,
      fase,
      texto,
      celdas: [...m.celdas],
      posicion: [...m.posicion],
      zonas,
      foco: [],
      datos: [],
      zonasBien: comprobarZonas(m.celdas, zonas, pivote, false),
      ...extra,
    });
  };
  const cuenta = (p: number, sabido: boolean) => [
    { nombre: "pivote", valor: String(pivote) },
    { nombre: "≤ pivote", valor: sabido ? String(p) : "?" },
    { nombre: `> pivote`, valor: sabido ? String(hi - p) : "?" },
    {
      nombre: "Posición final",
      valor: sabido ? String(p) : "?",
      activa: sabido,
    },
  ];

  const p = a.filter((v, k) => k !== elegido && v <= pivote).length;
  const candidatas = unicos(
    [p, p - 1, p + 1, elegido, 0, hi].filter((x) => x >= 0 && x <= hi),
  );

  foto(
    "elige",
    `El ${pivote} es el pivote: el valor contra el que se mide todo. Tú eliges cuál: cambia de pivote con los botones de abajo.`,
    { foco: [elegido], datos: cuenta(p, false) },
  );
  foto(
    "cuenta",
    `A su izquierda deben quedar los otros valores menores o iguales que ${pivote}: son ${p}. Por eso cae en la posición ${p}.`,
    {
      foco: [elegido],
      datos: cuenta(p, false),
      pregunta: {
        texto: `Se reparte el array alrededor del ${pivote}: a la izquierda, los menores o iguales; a la derecha, los mayores. ¿En qué posición acabará el ${pivote}?`,
        opciones: candidatas
          .sort((x, y) => Math.abs(x - p) - Math.abs(y - p))
          .slice(0, 4)
          .sort((x, y) => x - y)
          .map(String),
        respuesta: String(p),
        pista:
          "Cuenta cuántos de los otros valores son menores o iguales que él: las posiciones empiezan en 0.",
      },
    },
  );
  m.cambiar(elegido, hi);
  let i = 0;
  for (let j = 0; j < hi; j += 1)
    if (m.celdas[j]! <= pivote) {
      m.cambiar(i, j);
      i += 1;
    }
  m.cambiar(i, hi);
  const zonas = zonasFinales(i, n);
  const izq = m.celdas.slice(0, p);
  const der = m.celdas.slice(p + 1);
  foto(
    "separa",
    `Repartidos: ${veces(izq.length, "valor", "valores")} a la izquierda y ${veces(der.length, "valor", "valores")} a la derecha. Reordenar así alrededor del pivote se llama partición.`,
    { zonas, foco: [p], datos: cuenta(p, true) },
  );
  foto(
    "ordenado",
    `Compara con el array ya ordenado: el ${pivote} está en la misma posición. Tiene antes justo los valores que deben ir antes, así que es su posición final: no se moverá nunca más.`,
    { zonas, foco: [p], datos: cuenta(p, true), ordenado },
  );
  const ambos = estaOrdenado(izq) && estaOrdenado(der);
  foto(
    "lados",
    `La izquierda es ${lista(izq)} y la derecha ${lista(der)}. ${ambos ? "Aquí salieron en orden por casualidad: partir" : "No están ordenadas: partir"} solo separa. Falta ordenar cada lado, y cada uno es un problema más pequeño del mismo tipo.`,
    { zonas, foco: [p], datos: cuenta(p, true), ordenado },
  );
  return pasos;
}

export function trazarTres(a: readonly number[]): PasoParticion[] {
  const hi = a.length - 1;
  const pivote = a[hi]!;
  const c = cinta(a);
  const pasos: PasoParticion[] = [];
  let m = 0;
  let i = 0;
  let g = hi - 1;
  let comparaciones = 0;
  let intercambios = 0;
  const zonas = (): Zona[] => [
    { tipo: "pequenos", desde: 0, hasta: m },
    { tipo: "iguales", desde: m, hasta: i },
    { tipo: "sin-mirar", desde: i, hasta: g + 1 },
    { tipo: "grandes", desde: g + 1, hasta: hi },
    { tipo: "pivote", desde: hi, hasta: hi + 1 },
  ];
  const foto = (
    fase: FaseParticion,
    texto: string,
    extra: Partial<PasoParticion> = {},
  ) => {
    const z = extra.zonas ?? zonas();
    pasos.push({
      fase,
      texto,
      a,
      celdas: [...c.celdas],
      posicion: [...c.posicion],
      idPivote: hi,
      pivote,
      zonas: z,
      marcas: [
        { nombre: "m", pos: m, carril: 0 },
        { nombre: "i", pos: i, carril: 1 },
        { nombre: "g", pos: Math.max(g, 0), carril: 2 },
      ],
      foco: [],
      datos: [
        { nombre: "m", valor: String(m), activa: fase === "menor" },
        { nombre: "i", valor: String(i), activa: fase === "igual" },
        { nombre: "g", valor: String(g), activa: fase === "mayor" },
        { nombre: "pivote", valor: String(pivote) },
      ],
      filas: [],
      comparaciones,
      intercambios,
      zonasBien: comprobarZonas(c.celdas, z, pivote, true),
      ...extra,
    });
  };

  foto(
    "inicio",
    `Pivote ${pivote}. Ahora hay cuatro zonas y tres marcas: antes de m, los menores; de m a i, los iguales; después de g, los mayores.`,
  );
  while (i <= g) {
    const v = c.celdas[i]!;
    comparaciones += 1;
    foto("compara", `Se mira a[${i}] = ${v} contra el pivote ${pivote}.`, {
      foco: [i],
    });
    if (v < pivote) {
      c.cambiar(m, i);
      intercambios += 1;
      m += 1;
      i += 1;
      foto("menor", `${v} < ${pivote}: pasa con los menores. m e i avanzan.`, {
        foco: [m - 1],
      });
    } else if (v > pivote) {
      c.cambiar(i, g);
      intercambios += 1;
      g -= 1;
      foto(
        "mayor",
        `${v} > ${pivote}: va al final, con los mayores. i no avanza: el valor que llegó aún no se ha mirado.`,
        { foco: [g + 1] },
      );
    } else {
      i += 1;
      foto("igual", `${v} = ${pivote}: se queda en la zona de iguales.`, {
        foco: [i - 1],
      });
    }
  }
  const fin = g + 1;
  c.cambiar(fin, hi);
  intercambios += 1;
  g = fin;
  const final: Zona[] = [
    { tipo: "pequenos", desde: 0, hasta: m },
    { tipo: "iguales", desde: m, hasta: fin + 1 },
    { tipo: "grandes", desde: fin + 1, hasta: a.length },
  ];
  foto(
    "fin",
    `Todo mirado, y el pivote se une a los iguales: las posiciones ${m} a ${fin} ya son finales. Quedan ${veces(m, "valor", "valores")} a la izquierda y ${veces(hi - fin, "valor", "valores")} a la derecha: solo esos lados se ordenan después.`,
    { zonas: final, marcas: [] },
  );
  return pasos;
}

export function igualesEnOrden(p: {
  a: readonly number[];
  posicion: readonly number[];
}) {
  return p.a.every((v, x) =>
    p.a.every((w, y) => y <= x || v !== w || p.posicion[x]! < p.posicion[y]!),
  );
}

export function trazarIguales(a: readonly number[]): PasoParticion[] {
  const repetidos = new Set(a).size < a.length;
  const pasos = trazarParticion(a);
  return pasos.map((p, k) => {
    const enOrden = igualesEnOrden(p);
    const fin = k === pasos.length - 1;
    const antes = pasos[k - 1];
    const salto = antes && igualesEnOrden(antes) && !enOrden;
    return {
      ...p,
      datos: [
        { nombre: "pivote", valor: String(p.pivote) },
        { nombre: "Intercambios", valor: String(p.intercambios) },
        {
          nombre: "¿Iguales en su orden?",
          valor: repetidos ? (enOrden ? "Sí" : "No") : "Sin iguales",
          activa: !enOrden,
        },
      ],
      texto: fin
        ? !repetidos
          ? "Sin valores repetidos no hay orden que perder. Prueba con un array que los tenga."
          : enOrden
            ? "Esta vez los iguales conservaron su orden, por los datos. Nada lo asegura: prueba otro array."
            : "Mismos valores, pero los iguales cambiaron de orden: un intercambio saltó por encima de uno de ellos. Un algoritmo que los deja como llegaron se llama estable, y quicksort no lo es."
        : salto
          ? "Este intercambio salta por encima de un valor igual: los iguales ya no están en su orden."
          : p.texto,
    };
  });
}

export type Regla = "ultimo" | "medio" | "azar";

export interface OpcionesQuicksort {
  regla?: "ultimo" | "azar";
  semilla?: number;
  tres?: boolean;
  conPivote?: boolean;
  preguntas?: "posicion" | "costo";
}

export interface Trozo {
  lo: number;
  hi: number;
  prof: number;
  valores: readonly number[];
  fijos?: { desde: number; hasta: number };
  comparaciones: number;
  central?: boolean;
}

export interface PasoTrozos extends PasoDeEscena {
  fase: "llama" | "parte" | "base" | "cuelga" | "fin";
  a: readonly number[];
  celdas: readonly number[];
  posicion: readonly number[];
  trozos: readonly Trozo[];
  activo: number | undefined;
  fijos: readonly boolean[];
  comparaciones: number;
  particiones: number;
  llamadas: number;
  pila: number;
  pilaMax: number;
  porNivel: readonly number[];
  centrales: number;
  medidos: number;
  datos: readonly DatoEscena[];
}

const LIMITE_REPETIDAS = 3;

export const TROZO_MEDIDO = 4;

const ladoCentral = (izq: number, der: number, m: number) =>
  Math.max(izq, der) * 4 <= m * 3;

export function trazarQuicksort(
  a: readonly number[],
  o: OpcionesQuicksort = {},
): PasoTrozos[] {
  const n = a.length;
  const c = cinta(a);
  const azar = dados(o.semilla ?? 1);
  const pasos: PasoTrozos[] = [];
  const trozos: Trozo[] = [];
  const fijos = a.map(() => false);
  const porNivel: number[] = [];
  let comparaciones = 0;
  let particiones = 0;
  let llamadas = 0;
  let pila = 0;
  let pilaMax = 0;
  let centrales = 0;
  let medidos = 0;
  let colgado = false;
  let unilateral = true;

  const foto = (
    fase: PasoTrozos["fase"],
    texto: string,
    activo: number | undefined,
    pregunta?: Pregunta,
  ) => {
    const total: DatoEscena = {
      nombre: "Comparaciones",
      valor: String(comparaciones),
      activa: fase === "parte",
      oculto: fase === "fin",
    };
    pasos.push({
      fase,
      texto,
      a,
      celdas: [...c.celdas],
      posicion: [...c.posicion],
      trozos: trozos.map((t) => ({ ...t })),
      activo,
      fijos: [...fijos],
      comparaciones,
      particiones,
      llamadas,
      pila,
      pilaMax,
      porNivel: [...porNivel],
      centrales,
      medidos,
      datos: [
        { nombre: "Particiones", valor: String(particiones) },
        total,
        {
          nombre: "Marcos en la pila",
          valor: String(pila),
          activa: fase === "llama",
        },
        o.regla === "azar"
          ? {
              nombre: "Pivotes centrales",
              valor: medidos ? `${centrales} de ${medidos}` : "—",
              activa: fase === "parte",
            }
          : { nombre: "Pila máxima", valor: String(pilaMax) },
      ],
      ...(pregunta ? { pregunta } : {}),
    });
  };

  const preguntaLlamada = (
    lo: number,
    hi: number,
    p: number,
  ): Pregunta | undefined => {
    const m = hi - lo + 1;
    if (particiones !== 2 || m < 2) return undefined;
    if (o.preguntas === "costo")
      return {
        texto: `Este trozo tiene ${m} valores. ¿Cuántas comparaciones costará partirlo?`,
        opciones: unicos([m - 1, m, m + 1, Math.max(1, m - 2)]).map(String),
        respuesta: String(m - 1),
        pista: "Cada valor se compara una vez con el pivote, menos el pivote.",
      };
    if (o.preguntas === "posicion") {
      const pivote = c.celdas[hi]!;
      return {
        texto: `El pivote de este trozo es ${pivote}. ¿En qué posición del array quedará?`,
        opciones: unicos([lo, p, hi, Math.floor((lo + hi) / 2)]).map(String),
        respuesta: String(p),
        pista: `Empieza en lo = ${lo} y suma cuántos valores del trozo son menores o iguales que él.`,
      };
    }
    return undefined;
  };

  const anticipar = (lo: number, hi: number) => {
    const pivote = c.celdas[hi]!;
    let k = lo;
    for (let j = lo; j < hi; j += 1) if (c.celdas[j]! <= pivote) k += 1;
    return k;
  };

  const lomuto = (lo: number, hi: number) => {
    const pivote = c.celdas[hi]!;
    let i = lo;
    for (let j = lo; j < hi; j += 1) {
      comparaciones += 1;
      if (c.celdas[j]! <= pivote) {
        c.cambiar(i, j);
        i += 1;
      }
    }
    c.cambiar(i, hi);
    return [i, i] as const;
  };

  const tresZonas = (lo: number, hi: number) => {
    const pivote = c.celdas[hi]!;
    let m = lo;
    let i = lo;
    let g = hi - 1;
    while (i <= g) {
      const v = c.celdas[i]!;
      comparaciones += 1;
      if (v < pivote) {
        c.cambiar(m, i);
        m += 1;
        i += 1;
      } else if (v > pivote) {
        c.cambiar(i, g);
        g -= 1;
      } else i += 1;
    }
    c.cambiar(g + 1, hi);
    return [m, g + 1] as const;
  };

  const ordenar = (lo: number, hi: number, prof: number, rep: number) => {
    if (colgado) return;
    llamadas += 1;
    pila += 1;
    pilaMax = Math.max(pilaMax, pila);
    if (lo >= hi) {
      if (lo === hi) {
        fijos[lo] = true;
        trozos.push({
          lo,
          hi,
          prof,
          valores: [c.celdas[lo]!],
          fijos: { desde: lo, hasta: lo },
          comparaciones: 0,
        });
        porNivel[prof] ??= 0;
        foto(
          "base",
          `Un trozo de un solo valor, el ${c.celdas[lo]}, ya está ordenado: la llamada vuelve sin hacer nada.`,
          trozos.length - 1,
        );
      }
      pila -= 1;
      return;
    }
    if (rep >= LIMITE_REPETIDAS) {
      colgado = true;
      trozos.push({
        lo,
        hi,
        prof,
        valores: c.celdas.slice(lo, hi + 1),
        comparaciones: 0,
      });
      foto(
        "cuelga",
        `Otra vez el trozo de ${lo} a ${hi}, igual que la llamada anterior. El pivote es su mayor valor, cae al final y el trozo no se reduce. Esto no acaba: la pila crece hasta que el programa se detiene.`,
        trozos.length - 1,
      );
      return;
    }
    const m = hi - lo + 1;
    if (o.regla === "azar") {
      c.cambiar(lo + azar(m), hi);
    }
    const id = trozos.length;
    trozos.push({
      lo,
      hi,
      prof,
      valores: c.celdas.slice(lo, hi + 1),
      comparaciones: 0,
    });
    particiones += 1;
    const previstaP = anticipar(lo, hi);
    foto(
      "llama",
      rep > 0
        ? `La llamada izquierda incluye el pivote: otra vez el trozo de ${lo} a ${hi}, con ${m} valores.`
        : `quicksort(a, ${lo}, ${hi}): ${m} valores. Partirlos costará ${m - 1} ${m === 2 ? "comparación" : "comparaciones"}.`,
      id,
      preguntaLlamada(lo, hi, previstaP),
    );
    const [p1, p2] = o.tres ? tresZonas(lo, hi) : lomuto(lo, hi);
    const costo = m - 1;
    porNivel[prof] = (porNivel[prof] ?? 0) + costo;
    for (let k = p1; k <= p2; k += 1) fijos[k] = true;
    const izq = p1 - lo;
    const der = hi - p2;
    if (Math.min(izq, der) > 0 || p2 > p1) unilateral = false;
    const central = ladoCentral(izq, der, m);
    if (m >= TROZO_MEDIDO) {
      medidos += 1;
      if (central) centrales += 1;
    }
    trozos[id] = {
      lo,
      hi,
      prof,
      valores: c.celdas.slice(lo, hi + 1),
      fijos: { desde: p1, hasta: p2 },
      comparaciones: costo,
      ...(m >= TROZO_MEDIDO ? { central } : {}),
    };
    const pivote = c.celdas[p1]!;
    foto(
      "parte",
      p2 > p1
        ? `Pivote ${pivote}: los ${p2 - p1 + 1} iguales caen juntos en las posiciones ${p1} a ${p2}. Quedan ${izq} y ${der} valores a los lados.`
        : o.regla === "azar" && m >= TROZO_MEDIDO
          ? `El dado eligió el ${pivote}: cae en la posición ${p1}. Lados de ${izq} y ${der}: ${central ? "cayó en la mitad central." : "un lado se queda con más de 3/4."}`
          : izq === 0 || der === 0
            ? `Pivote ${pivote}: cae en la posición ${p1}, y un lado queda vacío. El otro tiene ${Math.max(izq, der)} valores: solo se quitó uno.`
            : `Pivote ${pivote}: cae en la posición ${p1}, con ${izq} a la izquierda y ${der} a la derecha.`,
      id,
    );
    if (o.conPivote) {
      ordenar(lo, p1, prof + 1, p1 === hi ? rep + 1 : 0);
      ordenar(p1 + 1, hi, prof + 1, 0);
    } else {
      ordenar(lo, p1 - 1, prof + 1, 0);
      ordenar(p2 + 1, hi, prof + 1, 0);
    }
    if (!colgado) pila -= 1;
  };

  ordenar(0, n - 1, 0, 0);
  if (colgado) return pasos;

  const cuenta =
    unilateral && n > 2
      ? `Cada partición quitó un solo valor: ${n - 1} + ${n - 2} + … + 1 = ${comparaciones}, y la pila llegó a ${pilaMax} marcos.`
      : `La pila llegó a ${pilaMax} marcos.`;
  const total = comparaciones;
  const n1 = (n * (n - 1)) / 2;
  const opciones = unicos([
    total,
    n1,
    Math.round(n * Math.log2(n)),
    Math.max(1, n - 1),
  ]).map(String);
  foto(
    "fin",
    o.conPivote
      ? `Con este array terminó: cada pivote fue el menor de su trozo, y el error no se vio. Prueba con otro.`
      : `Ordenado: ${lista(c.celdas)}, con ${total} comparaciones en ${particiones} ${particiones === 1 ? "partición" : "particiones"}. ${cuenta} Al volver no hay nada que mezclar.`,
    undefined,
    o.preguntas === "costo"
      ? {
          texto:
            "Suma la columna de comparaciones por nivel. ¿Cuántas hizo en total?",
          opciones,
          respuesta: String(total),
          pista: "Cada fila de la derecha es lo que costó ese nivel: súmalas.",
        }
      : undefined,
  );
  return pasos;
}

export function trazarPruebaQuicksort(a: readonly number[]): PasoTrozos[] {
  const pasos = trazarQuicksort(a);
  const base = pasos.find((p) => p.fase === "base");
  const parte = pasos.find((p) => p.fase === "parte") ?? pasos[0]!;
  const fin = pasos.at(-1)!;
  return [
    {
      ...(base ?? parte),
      texto:
        "Caso base. Un trozo con 0 o 1 valores ya está ordenado, y la llamada no lo toca. Ahí la función acierta.",
    },
    {
      ...parte,
      texto: `Trozo más grande. Supón que la función ordena bien cualquier trozo más pequeño que este; esa suposición se llama hipótesis de inducción. Partir deja el pivote en su sitio.`,
    },
    {
      ...fin,
      fase: "parte",
      texto: `Los dos lados son estrictamente menores, porque el pivote se quedó fuera. Por la hipótesis, las dos llamadas los ordenan.`,
    },
    {
      ...fin,
      texto:
        "Izquierda ordenada, pivote, derecha ordenada, y todo lo de la izquierda es menor o igual que lo de la derecha: el trozo entero está ordenado. La inducción sobre el tamaño cierra la prueba.",
    },
  ];
}

export const ascendente = (n: number) =>
  Array.from({ length: n }, (_, k) => k + 1);
export const descendente = (n: number) => ascendente(n).reverse();

export function barajado(n: number, semilla: number) {
  const a = ascendente(n);
  const azar = dados(semilla);
  for (let k = n - 1; k > 0; k -= 1) {
    const r = azar(k + 1);
    [a[k], a[r]] = [a[r]!, a[k]!];
  }
  return a;
}

export function mejorEntrada(n: number) {
  const armar = (v: readonly number[]): number[] => {
    if (v.length <= 1) return [...v];
    const c = Math.floor((v.length - 1) / 2);
    const izq = armar(v.slice(0, c));
    const der = armar(v.slice(c + 1));
    return der.length
      ? [...izq, der.at(-1)!, ...der.slice(0, -1), v[c]!]
      : [...izq, v[c]!];
  };
  return armar(ascendente(n));
}

export function trampaDelMedio(n: number) {
  const lugar = Array.from({ length: n }, (_, k) => k);
  const a = new Array<number>(n);
  for (let hi = n - 1; hi >= 0; hi -= 1) {
    const medio = hi >> 1;
    a[lugar[medio]!] = hi + 1;
    [lugar[medio], lugar[hi]] = [lugar[hi]!, lugar[medio]!];
  }
  return a;
}

export interface Corrida {
  comparaciones: number;
  profundidad: number;
  particiones: number;
  centrales: number;
  medidos: number;
  ordenado: Int32Array;
}

export function correr(
  entrada: readonly number[],
  regla: Regla,
  semilla = 1,
): Corrida {
  const a = Int32Array.from(entrada);
  const azar = dados(semilla);
  const pilaLo = [0];
  const pilaHi = [a.length - 1];
  const pilaProf = [1];
  let comparaciones = 0;
  let profundidad = 0;
  let particiones = 0;
  let centrales = 0;
  let medidos = 0;
  while (pilaLo.length) {
    const lo = pilaLo.pop()!;
    const hi = pilaHi.pop()!;
    const prof = pilaProf.pop()!;
    if (prof > profundidad) profundidad = prof;
    if (lo >= hi) continue;
    const m = hi - lo + 1;
    if (regla !== "ultimo") {
      const r = regla === "medio" ? (lo + hi) >> 1 : lo + azar(m);
      const t = a[r]!;
      a[r] = a[hi]!;
      a[hi] = t;
    }
    const pivote = a[hi]!;
    let i = lo;
    for (let j = lo; j < hi; j += 1)
      if (a[j]! <= pivote) {
        const t = a[i]!;
        a[i] = a[j]!;
        a[j] = t;
        i += 1;
      }
    a[hi] = a[i]!;
    a[i] = pivote;
    comparaciones += m - 1;
    particiones += 1;
    if (m >= TROZO_MEDIDO) {
      medidos += 1;
      if (ladoCentral(i - lo, hi - i, m)) centrales += 1;
    }
    pilaLo.push(lo, i + 1);
    pilaHi.push(i - 1, hi);
    pilaProf.push(prof + 1, prof + 1);
  }
  return {
    comparaciones,
    profundidad,
    particiones,
    centrales,
    medidos,
    ordenado: a,
  };
}

export function correrIntrosort(entrada: readonly number[]) {
  const a = Int32Array.from(entrada);
  const CORTO = 16;
  let comparaciones = 0;
  let cambios = 0;

  const insercion = (lo: number, hi: number) => {
    for (let i = lo + 1; i <= hi; i += 1) {
      const clave = a[i]!;
      let j = i - 1;
      while (j >= lo) {
        comparaciones += 1;
        if (a[j]! <= clave) break;
        a[j + 1] = a[j]!;
        j -= 1;
      }
      a[j + 1] = clave;
    }
  };

  const hundir = (lo: number, tam: number, inicio: number) => {
    let k = inicio;
    const v = a[lo + k]!;
    while (2 * k + 1 < tam) {
      let h = 2 * k + 1;
      if (h + 1 < tam) {
        comparaciones += 1;
        if (a[lo + h + 1]! > a[lo + h]!) h += 1;
      }
      comparaciones += 1;
      if (a[lo + h]! <= v) break;
      a[lo + k] = a[lo + h]!;
      k = h;
    }
    a[lo + k] = v;
  };

  const montones = (lo: number, hi: number) => {
    const tam = hi - lo + 1;
    for (let k = (tam >> 1) - 1; k >= 0; k -= 1) hundir(lo, tam, k);
    for (let t = tam - 1; t > 0; t -= 1) {
      const x = a[lo]!;
      a[lo] = a[lo + t]!;
      a[lo + t] = x;
      hundir(lo, t, 0);
    }
  };

  const limite = 2 * Math.floor(Math.log2(Math.max(2, a.length)));
  const ordenar = (lo: number, hi: number, nivel: number) => {
    if (hi - lo + 1 <= CORTO) return insercion(lo, hi);
    if (nivel === 0) {
      cambios += 1;
      return montones(lo, hi);
    }
    const pivote = a[hi]!;
    let i = lo;
    for (let j = lo; j < hi; j += 1) {
      comparaciones += 1;
      if (a[j]! <= pivote) {
        const t = a[i]!;
        a[i] = a[j]!;
        a[j] = t;
        i += 1;
      }
    }
    a[hi] = a[i]!;
    a[i] = pivote;
    ordenar(lo, i - 1, nivel - 1);
    ordenar(i + 1, hi, nivel - 1);
  };
  ordenar(0, a.length - 1, limite);
  return { comparaciones, cambios, ordenado: a };
}

export interface SerieReparto {
  nombre: string;
  valores: readonly (number | null)[];
  tono?: "heroe" | "base" | "referencia";
}

export interface PasoReparto extends PasoDeEscena {
  forma: "linea" | "barras";
  marcas: readonly (string | number)[];
  ejeX: string;
  ejeY: string;
  series: readonly SerieReparto[];
  log?: boolean;
  hasta?: number;
  datos: readonly DatoEscena[];
}

export const TAMANOS = [125, 250, 500, 1000, 2000] as const;
const CORRIDAS_MEDIA = 15;

export type Metrica = "comparaciones" | "profundidad";

const memo = new Map<string, unknown>();
function guardado<T>(clave: string, hacer: () => T): T {
  if (!memo.has(clave)) memo.set(clave, hacer());
  return memo.get(clave) as T;
}

export interface FilaExtremos {
  n: number;
  peor: Corrida;
  mejor: Corrida;
}

export const medirExtremos = () =>
  guardado("extremos", () =>
    TAMANOS.map((n): FilaExtremos => ({
      n,
      peor: correr(ascendente(n), "ultimo"),
      mejor: correr(mejorEntrada(n), "ultimo"),
    })),
  );

const comparacionesDe = (a: readonly number[], regla: Regla) => {
  if (regla !== "azar") return correr(a, regla).comparaciones;
  let suma = 0;
  for (let s = 1; s <= CORRIDAS_MEDIA; s += 1)
    suma += correr(a, regla, s).comparaciones;
  return Math.round(suma / CORRIDAS_MEDIA);
};

export function pasosExtremos(metrica: Metrica): PasoReparto[] {
  const filas = medirExtremos();
  const valor = (c: Corrida) => c[metrica];
  const ejeY = metrica === "comparaciones" ? "Comparaciones" : "Marcos de pila";
  const base = {
    forma: "linea" as const,
    marcas: filas.map((f) => cifra(f.n)),
    ejeX: "n, valores",
    ejeY,
    log: true,
    series: [
      {
        nombre: "Ya ordenado",
        valores: filas.map((f) => valor(f.peor)),
        tono: "heroe" as const,
      },
      {
        nombre: "Mejor reparto",
        valores: filas.map((f) => valor(f.mejor)),
        tono: "base" as const,
      },
    ],
  };
  const datos = (k: number, oculto = false): DatoEscena[] => [
    { nombre: "n", valor: cifra(filas[k]!.n) },
    {
      nombre: "Ya ordenado",
      valor: cifra(valor(filas[k]!.peor)),
      oculto,
      activa: true,
    },
    { nombre: "Mejor reparto", valor: cifra(valor(filas[k]!.mejor)) },
  ];
  const mil = TAMANOS.indexOf(1000);
  const pasos: PasoReparto[] = filas.map((f, k) => ({
    ...base,
    hasta: k + 1,
    datos: datos(k, k === mil && metrica === "comparaciones"),
    texto:
      k === 0
        ? `Dos arrays de ${f.n} valores, el mismo programa: se cuenta cada ${metrica === "comparaciones" ? "comparación" : "marco de la pila"}.`
        : k === mil
          ? `Con n = 1000: ${cifra(valor(f.mejor))} con el mejor reparto y ${cifra(valor(f.peor))} con el array ordenado.`
          : `n = ${cifra(f.n)}: ${cifra(valor(f.peor))} con el array ordenado y ${cifra(valor(f.mejor))} con el mejor reparto.`,
  }));
  if (metrica === "comparaciones") {
    const f = filas[mil]!;
    pasos[mil] = {
      ...pasos[mil]!,
      pregunta: {
        texto:
          "Con n = 1000 y el array ya ordenado, ¿cuántas comparaciones hace?",
        opciones: [
          cifra(f.mejor.comparaciones),
          "11 000",
          cifra(f.peor.comparaciones),
        ],
        respuesta: cifra(f.peor.comparaciones),
        pista: "Cada partición quita un solo valor: suma n(n − 1)/2.",
      },
    };
  }
  pasos.push({
    ...base,
    hasta: filas.length,
    datos: datos(mil),
    texto: `Las dos curvas son el mismo algoritmo con la misma n. Lo que cambia es dónde cae el pivote.`,
  });
  return pasos;
}

export type EntradaRegla = "ordenado" | "trampa" | "azar";

export const ENTRADAS_REGLA: { id: EntradaRegla; nombre: string }[] = [
  { id: "ordenado", nombre: "Ya ordenado" },
  { id: "trampa", nombre: "Trampa para el del medio" },
  { id: "azar", nombre: "Barajado" },
];

const entradaDe = (e: EntradaRegla, n: number) =>
  e === "ordenado"
    ? ascendente(n)
    : e === "trampa"
      ? trampaDelMedio(n)
      : barajado(n, 7);

export interface FilaReglas {
  n: number;
  ultimo: number;
  medio: number;
  azar: number;
}

export const medirReglas = (entrada: EntradaRegla) =>
  guardado(`reglas:${entrada}`, () =>
    TAMANOS.map((n): FilaReglas => {
      const a = entradaDe(entrada, n);
      return {
        n,
        ultimo: comparacionesDe(a, "ultimo"),
        medio: comparacionesDe(a, "medio"),
        azar: comparacionesDe(a, "azar"),
      };
    }),
  );

const CIERRE_REGLA: Record<EntradaRegla, string> = {
  ordenado:
    "El último se hunde y el del medio vuela. Parece resuelto, pero cambia la entrada a la trampa.",
  trampa:
    "Esta entrada se construyó corriendo la regla del medio al revés, para que tome siempre el mayor. Ahora se hunde él. Toda regla fija tiene su entrada mala; la del azar, no.",
  azar: "Con datos barajados, las tres reglas se parecen. El problema no está aquí: está en quien te da una entrada que tu regla no aguanta.",
};

export function pasosReglas(entrada: EntradaRegla): PasoReparto[] {
  const filas = medirReglas(entrada);
  const base = {
    forma: "linea" as const,
    marcas: filas.map((f) => cifra(f.n)),
    ejeX: "n, valores",
    ejeY: "Comparaciones",
    log: true,
    series: [
      {
        nombre: "El último",
        valores: filas.map((f) => f.ultimo),
        tono: "base" as const,
      },
      {
        nombre: "El del medio",
        valores: filas.map((f) => f.medio),
        tono: "referencia" as const,
      },
      {
        nombre: "Al azar",
        valores: filas.map((f) => f.azar),
        tono: "heroe" as const,
      },
    ],
  };
  const datos = (k: number): DatoEscena[] => [
    { nombre: "El último", valor: cifra(filas[k]!.ultimo) },
    { nombre: "El del medio", valor: cifra(filas[k]!.medio) },
    { nombre: "Al azar, media", valor: cifra(filas[k]!.azar), activa: true },
  ];
  const ultimo = filas.length - 1;
  return [
    {
      ...base,
      hasta: 1,
      datos: datos(0),
      texto: `Tres reglas para elegir el pivote sobre la misma entrada. La del azar es la media de ${CORRIDAS_MEDIA} corridas.`,
    },
    {
      ...base,
      hasta: 4,
      datos: datos(3),
      texto: `Con n = 1000: ${cifra(filas[3]!.ultimo)} con el último, ${cifra(filas[3]!.medio)} con el del medio y ${cifra(filas[3]!.azar)} al azar.`,
    },
    {
      ...base,
      hasta: filas.length,
      datos: datos(ultimo),
      texto: CIERRE_REGLA[entrada],
    },
  ];
}

export function pasosHastaUno(n: number, factor: number) {
  let v = n;
  let k = 0;
  while (v > 1) {
    v *= factor;
    k += 1;
  }
  return k;
}

const serieCaida = (n: number, factor: number, largo: number) => {
  const pasos = pasosHastaUno(n, factor);
  return Array.from({ length: largo }, (_, k) =>
    k <= pasos ? Math.max(1, n * factor ** k) : null,
  );
};

export function pasosReduccion(n: number): PasoReparto[] {
  const mitad = pasosHastaUno(n, 1 / 2);
  const tres = pasosHastaUno(n, 3 / 4);
  const base = {
    forma: "linea" as const,
    marcas: Array.from({ length: tres + 1 }, (_, k) => k),
    ejeX: "Particiones buenas",
    ejeY: "Tamaño del trozo",
    log: true,
    series: [
      {
        nombre: "Se queda con 3/4",
        valores: serieCaida(n, 3 / 4, tres + 1),
        tono: "heroe" as const,
      },
      {
        nombre: "Se queda con la mitad",
        valores: serieCaida(n, 1 / 2, tres + 1),
        tono: "base" as const,
      },
    ],
  };
  const datos = (conMitad: boolean, conTres: boolean): DatoEscena[] => [
    { nombre: "n", valor: cifra(n) },
    { nombre: "A la mitad", valor: conMitad ? `${mitad} pasos` : "—" },
    {
      nombre: "A 3/4",
      valor: conTres ? `${tres} pasos` : "—",
      activa: conTres,
    },
  ];
  return [
    {
      ...base,
      hasta: 1,
      datos: datos(false, false),
      texto: `Un trozo de ${cifra(n)} valores. Cada partición buena lo reduce: ¿cuántas hacen falta para llegar a 1?`,
    },
    {
      ...base,
      hasta: mitad + 1,
      datos: datos(true, false),
      texto: `Partiendo siempre por la mitad, ${mitad} pasos.`,
    },
    {
      ...base,
      hasta: tres + 1,
      datos: datos(true, true),
      texto: `Quedándose con 3/4, ${tres} pasos: ${(tres / mitad).toFixed(1).replace(".", ",")} veces más, y los dos crecen como log n. Con pivote al azar, una de cada dos particiones es buena: unos ${2 * tres} niveles.`,
    },
  ];
}

export type EntradaEsperado = "ordenado" | "azar" | "iguales";

export const ENTRADAS_ESPERADO: { id: EntradaEsperado; nombre: string }[] = [
  { id: "ordenado", nombre: "Ya ordenado" },
  { id: "azar", nombre: "Barajado" },
  { id: "iguales", nombre: "Todos iguales" },
];

export const N_ESPERADO = 1000;
const PEOR_POSIBLE = (N_ESPERADO * (N_ESPERADO - 1)) / 2;

export function corridasAzar(
  a: readonly number[],
  corridas: number,
  semilla: number,
) {
  const cuentas: number[] = [];
  let centrales = 0;
  let medidos = 0;
  for (let k = 0; k < corridas; k += 1) {
    const c = correr(a, "azar", semilla * 1009 + k);
    cuentas.push(c.comparaciones);
    centrales += c.centrales;
    medidos += c.medidos;
  }
  return { cuentas, centrales, medidos };
}

function histograma(cuentas: readonly number[]) {
  const min = Math.min(...cuentas);
  const max = Math.max(...cuentas);
  if (min === max) return { marcas: [cifra(min)], valores: [cuentas.length] };
  const paso = Math.max(250, Math.ceil((max - min) / 10 / 250) * 250);
  const desde = Math.floor(min / paso) * paso;
  const cubos = Math.floor((max - desde) / paso) + 1;
  const valores = new Array<number>(cubos).fill(0);
  for (const c of cuentas) valores[Math.floor((c - desde) / paso)]! += 1;
  return {
    marcas: valores.map((_, k) => cifra(desde + k * paso)),
    valores,
  };
}

export function pasosEsperado(
  entrada: EntradaEsperado,
  semilla: number,
): PasoReparto[] {
  const n = N_ESPERADO;
  const a =
    entrada === "ordenado"
      ? ascendente(n)
      : entrada === "azar"
        ? barajado(n, 7)
        : new Array<number>(n).fill(5);
  const tandas = entrada === "iguales" ? [2, 6, 12] : [20, 100, 300];
  const { cuentas, centrales, medidos } = corridasAzar(
    a,
    tandas.at(-1)!,
    semilla,
  );
  const foto = (k: number, oculto = false): Omit<PasoReparto, "texto"> => {
    const vistas = cuentas.slice(0, k);
    const h = histograma(vistas);
    const media = Math.round(vistas.reduce((s, c) => s + c, 0) / k);
    return {
      forma: "barras",
      marcas: h.marcas,
      ejeX: "Comparaciones de una corrida",
      ejeY: "Corridas",
      series: [{ nombre: "Corridas", valores: h.valores, tono: "heroe" }],
      datos: [
        { nombre: "Corridas", valor: String(k) },
        { nombre: "Media", valor: cifra(media), activa: !oculto },
        { nombre: "La mayor", valor: cifra(Math.max(...vistas)), oculto },
        { nombre: "Lo peor posible", valor: cifra(PEOR_POSIBLE) },
      ],
    };
  };
  const [t1, t2, t3] = tandas as [number, number, number];
  const mayor = Math.max(...cuentas);
  const media = Math.round(cuentas.reduce((s, c) => s + c, 0) / t3);
  const redondo = cifra(Math.round(mayor / 1000) * 1000);
  const parte = medidos ? Math.round((100 * centrales) / medidos) : 0;
  if (entrada === "iguales")
    return [
      {
        ...foto(t1),
        texto: `Todos los valores iguales, y el pivote sigue al azar. ${t1} corridas: mira cuánto costó cada una.`,
      },
      {
        ...foto(t2),
        texto: "Da igual qué valor salga en el dado: todos son iguales.",
      },
      {
        ...foto(t3),
        texto: `Todas cuestan ${cifra(mayor)}, justo lo peor posible. Con iguales el azar no ayuda: a[j] ≤ pivote siempre es cierto y todo cae a la izquierda.`,
      },
    ];
  return [
    {
      ...foto(t1),
      texto: `Cada corrida ordena los mismos ${cifra(n)} valores con otros dados. ${t1} corridas ya dibujan una forma.`,
    },
    {
      ...foto(t2, true),
      texto: `En ${t2} corridas ninguna se acercó a lo peor posible. Los dados no se repiten y la cuenta casi no se mueve.`,
      pregunta: {
        texto: `Lo peor posible son ${cifra(PEOR_POSIBLE)} comparaciones. Tras ${t3} corridas, ¿cuánto costará la más cara?`,
        opciones: [
          `Unas ${redondo}`,
          "Unas 100 000",
          `Unas ${cifra(PEOR_POSIBLE)}`,
        ],
        respuesta: `Unas ${redondo}`,
        pista: "Mira la forma de las barras: casi todo está junto a la media.",
      },
    },
    {
      ...foto(t3),
      texto: `${t3} corridas: media ${cifra(media)}, y la más cara, ${cifra(mayor)}. En trozos de ${TROZO_MEDIDO} o más, el ${parte} % de los pivotes cayó en la mitad central.`,
    },
  ];
}

export interface FilaIntro {
  n: number;
  solo: number;
  intro: number;
  cambios: number;
}

export const medirIntrosort = () =>
  guardado("introsort", () =>
    TAMANOS.map((n): FilaIntro => {
      const a = ascendente(n);
      const r = correrIntrosort(a);
      return {
        n,
        solo: correr(a, "ultimo").comparaciones,
        intro: r.comparaciones,
        cambios: r.cambios,
      };
    }),
  );

export function pasosIntrosort(): PasoReparto[] {
  const filas = medirIntrosort();
  const base = {
    forma: "linea" as const,
    marcas: filas.map((f) => cifra(f.n)),
    ejeX: "n, valores",
    ejeY: "Comparaciones",
    log: true,
    series: [
      {
        nombre: "Quicksort solo",
        valores: filas.map((f) => f.solo),
        tono: "base" as const,
      },
      {
        nombre: "Introsort",
        valores: filas.map((f) => f.intro),
        tono: "heroe" as const,
      },
    ],
  };
  const datos = (k: number): DatoEscena[] => [
    { nombre: "n", valor: cifra(filas[k]!.n) },
    { nombre: "Quicksort solo", valor: cifra(filas[k]!.solo) },
    { nombre: "Introsort", valor: cifra(filas[k]!.intro), activa: true },
    { nombre: "Veces que cambió a heapsort", valor: String(filas[k]!.cambios) },
  ];
  const ultimo = filas.length - 1;
  return [
    {
      ...base,
      hasta: 1,
      datos: datos(0),
      texto:
        "El mismo pivote malo y la misma entrada ordenada, con un vigilante: si la recursión baja demasiado, ese trozo pasa a heapsort.",
    },
    {
      ...base,
      hasta: 4,
      datos: datos(3),
      texto: `Con n = 1000, quicksort solo hace ${cifra(filas[3]!.solo)}. El vigilante corta la caída tras ${2 * Math.floor(Math.log2(1000))} niveles.`,
    },
    {
      ...base,
      hasta: filas.length,
      datos: datos(ultimo),
      texto: `El peor caso ya no se alcanza: ${cifra(filas[ultimo]!.intro)} contra ${cifra(filas[ultimo]!.solo)}. Por debajo de 16 valores, además, ordena la inserción.`,
    },
  ];
}
