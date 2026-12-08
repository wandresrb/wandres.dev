import { leerNumeros } from "./alg-entrada";
import type { PasoDeEscena, Pregunta } from "./alg-pregunta";

export const cifra = (v: number) => String(v).replace(/\B(?=(\d{3})+$)/g, " ");

export const lista = (v: readonly number[]) => `[${v.join(", ")}]`;

const esOrdenado = (a: readonly number[]) =>
  a.every((v, k) => k === 0 || a[k - 1]! <= v);

const opciones = (...valores: (string | number)[]) => [
  ...new Set(valores.map(String)),
];

export type Lado = "izq" | "der";
export type VarianteMezcla = "correcta" | "pegar" | "sin-resto";
export type FaseMezcla = "inicio" | "compara" | "toma" | "resto" | "fin";

export interface Colocado {
  lado: Lado;
  k: number;
  valor: number;
}

export interface PasoMezcla extends PasoDeEscena {
  fase: FaseMezcla;
  izq: readonly number[];
  der: readonly number[];
  i: number;
  j: number;
  r: readonly Colocado[];
  comparaciones: number;
  toma?: Lado;
  mayorR: number | undefined;
  menorFalta: number | undefined;
  cumple: boolean;
  ordenado: boolean;
  faltan: readonly number[];
  parte?: string;
}

export interface OpcionesMezcla {
  variante?: VarianteMezcla;
  preguntar?: "todas" | "ninguna" | readonly number[];
}

export function trazarMezcla(
  izq: readonly number[],
  der: readonly number[],
  { variante = "correcta", preguntar = "ninguna" }: OpcionesMezcla = {},
): PasoMezcla[] {
  const pasos: PasoMezcla[] = [];
  const r: Colocado[] = [];
  let i = 0;
  let j = 0;
  let comparaciones = 0;
  const foto = (
    fase: FaseMezcla,
    texto: string,
    extra: Partial<PasoMezcla> = {},
  ) => {
    const faltan = [...izq.slice(i), ...der.slice(j)];
    const enR = r.map((c) => c.valor);
    const mayorR = enR.length ? Math.max(...enR) : undefined;
    const menorFalta = faltan.length ? Math.min(...faltan) : undefined;
    pasos.push({
      fase,
      izq,
      der,
      i,
      j,
      r: [...r],
      comparaciones,
      mayorR,
      menorFalta,
      cumple:
        esOrdenado(enR) &&
        (mayorR === undefined ||
          menorFalta === undefined ||
          mayorR <= menorFalta),
      ordenado: esOrdenado(enR),
      faltan,
      texto,
      ...extra,
    });
  };
  const copiar = (lado: Lado) => {
    const propia = lado === "izq" ? izq : der;
    const desde = lado === "izq" ? i : j;
    for (let k = desde; k < propia.length; k++)
      r.push({ lado, k, valor: propia[k]! });
    if (lado === "izq") i = izq.length;
    else j = der.length;
  };

  foto(
    "inicio",
    `Dos listas ordenadas y r vacío. i y j señalan el valor que va al frente de cada una.`,
  );

  if (variante === "pegar") {
    copiar("izq");
    foto("resto", `Copia izq tal cual: ${lista(izq)}.`, { toma: "izq" });
    copiar("der");
    foto("resto", `Pega der detrás: ${lista(der)}. No comparó nada.`, {
      toma: "der",
    });
    foto("fin", cierre(r));
    return pasos;
  }

  let vuelta = 0;
  while (i < izq.length && j < der.length) {
    const x = izq[i]!;
    const y = der[j]!;
    const gana: Lado = y < x ? "der" : "izq";
    vuelta += 1;
    comparaciones += 1;
    const conPregunta =
      preguntar === "todas" ||
      (preguntar !== "ninguna" && preguntar.includes(vuelta));
    foto(
      "compara",
      y < x
        ? `Frentes ${x} y ${y}. ¿${y} < ${x}? Sí: gana el de der.`
        : `Frentes ${x} y ${y}. ¿${y} < ${x}? No: gana el de izq.`,
      conPregunta
        ? {
            pregunta: {
              texto: `Frentes: ${x} en izq y ${y} en der. ¿Cuál va a r?`,
              opciones: [`${x} de izq`, `${y} de der`],
              respuesta: gana === "der" ? `${y} de der` : `${x} de izq`,
              pista:
                x === y
                  ? "Son iguales, y la condición pide der[j] < izq[i]: sin menor estricto gana izq."
                  : "Va el menor de los dos frentes.",
            },
          }
        : {},
    );
    if (gana === "der") {
      r.push({ lado: "der", k: j, valor: y });
      j += 1;
      foto("toma", `El ${y} pasa a r y j avanza a ${j}.`, { toma: "der" });
    } else {
      r.push({ lado: "izq", k: i, valor: x });
      i += 1;
      foto("toma", `El ${x} pasa a r e i avanza a ${i}.`, { toma: "izq" });
    }
  }

  const queda: Lado = i < izq.length ? "izq" : "der";
  const restos = queda === "izq" ? izq.slice(i) : der.slice(j);
  if (variante === "sin-resto") {
    foto(
      "fin",
      `El bucle acabó y devuelve r. En ${queda} quedaban ${lista(restos)}: esos valores no salieron de la mezcla.`,
    );
    return pasos;
  }
  if (restos.length) {
    copiar(queda);
    foto(
      "resto",
      `${queda === "izq" ? "der" : "izq"} se acabó. Lo que queda en ${queda}, ${lista(restos)}, se copia sin comparar.`,
      { toma: queda },
    );
  }
  foto("fin", cierre(r, comparaciones));
  return pasos;
}

function cierre(r: readonly Colocado[], comparaciones?: number) {
  const v = r.map((c) => c.valor);
  const k = v.findIndex((x, p) => p > 0 && v[p - 1]! > x);
  if (k > 0)
    return `Devuelve ${lista(v)}: no está ordenado, porque el ${v[k]} va detrás del ${v[k - 1]}.`;
  return comparaciones === undefined
    ? `Devuelve ${lista(v)}.`
    : `Devuelve ${lista(v)} con ${comparaciones} ${comparaciones === 1 ? "comparación" : "comparaciones"}, y ${v.length} ${v.length === 1 ? "valor" : "valores"} en total.`;
}

export function trazarMontones(
  izq: readonly number[],
  der: readonly number[],
): PasoMezcla[] {
  return trazarMezcla(izq, der, { preguntar: [3] }).map((p) => {
    const x = p.izq[p.i];
    const y = p.der[p.j];
    const puesta = p.r.at(-1)?.valor;
    const texto = {
      inicio:
        "Dos montones ordenados por nota, con la más baja arriba. Quieres uno solo, también ordenado.",
      compara: `Miras solo las dos hojas de arriba: ${x} y ${y}.`,
      toma: `La nota más baja de las dos es ${puesta}: esa hoja pasa al montón final. Debajo aparece la siguiente.`,
      resto:
        "Un montón se acabó. Lo que queda en el otro ya está en orden y es mayor que lo colocado: pasa entero, sin mirar.",
      fin: `Un solo montón, ordenado. Cada paso colocó una hoja: ${p.r.length} hojas, como mucho ${p.r.length} pasos.`,
    }[p.fase];
    return {
      ...p,
      texto,
      ...(p.pregunta
        ? {
            pregunta: {
              texto: `Arriba hay un ${x} y un ${y}. ¿Cuál pasa al montón final?`,
              opciones: opciones(`El ${x}`, `El ${y}`),
              respuesta: `El ${Math.min(x!, y!)}`,
              pista: "Va la nota más baja de las dos.",
            },
          }
        : {}),
    };
  });
}

export function trazarInvarianteMezcla(
  izq: readonly number[],
  der: readonly number[],
): PasoMezcla[] {
  const pasos = trazarMezcla(izq, der);
  const llegadas = pasos.filter((p) => p.fase === "compara");
  const fin = pasos.at(-1)!;
  const resto = pasos.find((p) => p.fase === "resto") ?? fin;
  const n = izq.length + der.length;
  return [
    ...llegadas.map((p, k) =>
      k === 0
        ? {
            ...p,
            parte: "Inicio",
            texto:
              "Inicio. r está vacío: ningún valor de r puede superar a lo que falta. La frase es cierta sin hacer nada.",
          }
        : {
            ...p,
            parte: "Conservación",
            texto: `Conservación. r llega hasta ${p.mayorR} y lo que falta empieza en ${p.menorFalta}. El menor de lo que falta siempre está en un frente, porque cada lista está ordenada: por eso basta mirar ${p.izq[p.i]} y ${p.der[p.j]}.`,
          },
    ),
    {
      ...resto,
      parte: "Salida",
      texto: `Salida. Una lista se acabó, y lo que quedaba en la otra es mayor o igual que todo r: copiarlo deja ${lista(fin.r.map((c) => c.valor))}, con todos los valores y en orden.`,
    },
    {
      ...fin,
      parte: "Terminación",
      texto: `Terminación. i + j sube 1 en cada vuelta y no pasa de ${n}: el bucle tenía que acabar.`,
    },
  ];
}

export type LecturaListas =
  { ok: true; izq: number[]; der: number[] } | { ok: false; error: string };

export function leerListas(
  texto: string,
  { ordenadas = true, total = 10 } = {},
): LecturaListas {
  const trozos = texto.split(";");
  if (trozos.length !== 2)
    return { ok: false, error: "Separa las dos listas con un punto y coma." };
  const limites = { min: 0, max: 99, largoMin: 1, largoMax: total };
  const izq = leerNumeros(trozos[0]!, limites);
  if (!izq.ok) return izq;
  const der = leerNumeros(trozos[1]!, limites);
  if (!der.ok) return der;
  if (izq.valores.length + der.valores.length > total)
    return { ok: false, error: `Caben hasta ${total} valores en total.` };
  if (ordenadas && !(esOrdenado(izq.valores) && esOrdenado(der.valores)))
    return {
      ok: false,
      error: "Cada lista debe estar ordenada de menor a mayor.",
    };
  return { ok: true, izq: izq.valores, der: der.valores };
}

export interface NodoOrden {
  id: string;
  lo: number;
  hi: number;
  nivel: number;
  padre?: string;
}

export interface FichaOrden {
  id: number;
  valor: number;
  nivel: number;
  col: number;
}

export type FaseOrden =
  "inicio" | "parte" | "base" | "espera" | "mezcla" | "fin";

export interface MezclaHecha {
  izq: number[];
  der: number[];
  r: number[];
  comparaciones: number;
}

export interface PasoOrden extends PasoDeEscena {
  fase: FaseOrden;
  nodos: readonly NodoOrden[];
  fichas: readonly FichaOrden[];
  foco?: string;
  comparaciones: number;
  sumandos: readonly number[];
  mezcla?: MezclaHecha;
  empates: number;
  cruces: number;
}

export type CondicionOrden = "<" | "≤";

export interface OpcionesOrden {
  hojas?: boolean;
  condicion?: CondicionOrden;
  preguntarEn?: readonly number[];
}

const idNodo = (lo: number, hi: number) => `${lo}-${hi}`;

export function nodosDe(n: number): NodoOrden[] {
  const nodos: NodoOrden[] = [];
  const visitar = (lo: number, hi: number, nivel: number, padre?: string) => {
    const id = idNodo(lo, hi);
    nodos.push({ id, lo, hi, nivel, ...(padre ? { padre } : {}) });
    if (hi - lo < 2) return;
    const mid = lo + Math.floor((hi - lo) / 2);
    visitar(lo, mid, nivel + 1, id);
    visitar(mid, hi, nivel + 1, id);
  };
  visitar(0, n, 0);
  return nodos;
}

function mezclarTramo(
  a: readonly number[],
  orden: number[],
  lo: number,
  mid: number,
  hi: number,
  condicion: CondicionOrden,
) {
  const izq = orden.slice(lo, mid);
  const der = orden.slice(mid, hi);
  const r: number[] = [];
  let i = 0;
  let j = 0;
  let comparaciones = 0;
  let empates = 0;
  while (i < izq.length && j < der.length) {
    const x = a[izq[i]!]!;
    const y = a[der[j]!]!;
    comparaciones += 1;
    if (x === y) empates += 1;
    if (condicion === "<" ? y < x : y <= x) r.push(der[j++]!);
    else r.push(izq[i++]!);
  }
  r.push(...izq.slice(i), ...der.slice(j));
  const hecha: MezclaHecha = {
    izq: izq.map((id) => a[id]!),
    der: der.map((id) => a[id]!),
    r: r.map((id) => a[id]!),
    comparaciones,
  };
  r.forEach((id, k) => (orden[lo + k] = id));
  return { hecha, empates };
}

function contarCruces(a: readonly number[], orden: readonly number[]) {
  let c = 0;
  for (let p = 0; p < orden.length; p++)
    for (let q = p + 1; q < orden.length; q++)
      if (a[orden[p]!] === a[orden[q]!] && orden[p]! > orden[q]!) c += 1;
  return c;
}

const etiquetaMezcla = (m: MezclaHecha) => `${lista(m.izq)} + ${lista(m.der)}`;

function mezclasDe(a: readonly number[], condicion: CondicionOrden) {
  const orden = a.map((_, k) => k);
  const hechas: MezclaHecha[] = [];
  const visitar = (lo: number, hi: number) => {
    if (hi - lo < 2) return;
    const mid = lo + Math.floor((hi - lo) / 2);
    visitar(lo, mid);
    visitar(mid, hi);
    hechas.push(mezclarTramo(a, orden, lo, mid, hi, condicion).hecha);
  };
  visitar(0, a.length);
  return hechas;
}

export function trazarOrden(
  a: readonly number[],
  { hojas = true, condicion = "<", preguntarEn = [] }: OpcionesOrden = {},
): PasoOrden[] {
  const todos = nodosDe(a.length);
  const nodo = new Map(todos.map((n) => [n.id, n]));
  const hechas = mezclasDe(a, condicion);
  const pasos: PasoOrden[] = [];
  const orden = a.map((_, k) => k);
  const fichas = a.map((valor, id) => ({ id, valor, nivel: 0, col: id }));
  const vistos: NodoOrden[] = [todos[0]!];
  const sumandos: number[] = [];
  let comparaciones = 0;
  let empates = 0;
  const foto = (
    fase: FaseOrden,
    texto: string,
    extra: Partial<PasoOrden> = {},
  ) =>
    pasos.push({
      fase,
      nodos: [...vistos],
      fichas: fichas.map((f) => ({ ...f })),
      comparaciones,
      sumandos: [...sumandos],
      empates,
      cruces: contarCruces(a, orden),
      texto,
      ...extra,
    });
  const valores = (lo: number, hi: number) =>
    orden.slice(lo, hi).map((id) => a[id]!);

  foto(
    "inicio",
    `merge_sort recibe ${lista(a)}: ${a.length} ${a.length === 1 ? "valor" : "valores"}.`,
  );
  const ordenar = (lo: number, hi: number) => {
    const n = nodo.get(idNodo(lo, hi))!;
    if (hi - lo < 2) {
      if (hojas)
        foto(
          "base",
          `${lista(valores(lo, hi))} tiene un solo valor: ya está ordenado y vuelve tal como llegó.`,
          { foco: n.id },
        );
      return;
    }
    const mid = lo + Math.floor((hi - lo) / 2);
    const izq = nodo.get(idNodo(lo, mid))!;
    const der = nodo.get(idNodo(mid, hi))!;
    vistos.push(izq, der);
    for (const id of orden.slice(lo, hi)) fichas[id]!.nivel = n.nivel + 1;
    foto(
      "parte",
      `Parte ${lista(valores(lo, hi))} en ${lista(valores(lo, mid))} y ${lista(valores(mid, hi))}. Partir no compara nada.`,
      { foco: n.id },
    );
    ordenar(lo, mid);
    ordenar(mid, hi);
    const k = sumandos.length;
    const m = hechas[k]!;
    if (preguntarEn.includes(k) && hechas[k + 1]) {
      foto("espera", `Toca mezclar ${etiquetaMezcla(m)}.`, {
        pregunta: {
          texto: "¿Qué mezcla viene ahora?",
          opciones: opciones(
            etiquetaMezcla(m),
            etiquetaMezcla(hechas[k + 1]!),
            ...(hechas[k + 2] ? [etiquetaMezcla(hechas[k + 2]!)] : []),
          ).sort(),
          respuesta: etiquetaMezcla(m),
          pista:
            "Una mezcla solo corre cuando sus dos partes ya están ordenadas, y toda la izquierda acaba antes de empezar la derecha.",
        },
      });
    }
    const { hecha, empates: nuevos } = mezclarTramo(
      a,
      orden,
      lo,
      mid,
      hi,
      condicion,
    );
    comparaciones += hecha.comparaciones;
    empates += nuevos;
    sumandos.push(hecha.comparaciones);
    orden.slice(lo, hi).forEach((id, p) => {
      fichas[id]!.nivel = n.nivel;
      fichas[id]!.col = lo + p;
    });
    foto(
      "mezcla",
      `Mezcla ${sumandos.length}: ${lista(hecha.izq)} con ${lista(hecha.der)} da ${lista(hecha.r)}, con ${hecha.comparaciones} ${hecha.comparaciones === 1 ? "comparación" : "comparaciones"}.${nuevos ? ` ${nuevos === 1 ? "Hubo un empate" : `Hubo ${nuevos} empates`}: ${condicion === "<" ? "gana la izquierda" : "gana la derecha"}.` : ""}`,
      { foco: n.id, mezcla: hecha },
    );
  };
  ordenar(0, a.length);
  foto(
    "fin",
    `Ordenado: ${lista(valores(0, a.length))}. En total, ${comparaciones} ${comparaciones === 1 ? "comparación" : "comparaciones"} en ${sumandos.length} ${sumandos.length === 1 ? "mezcla" : "mezclas"}.`,
  );
  return pasos;
}

export function trazarPruebaOrden(a: readonly number[]): PasoOrden[] {
  const pasos = trazarOrden(a);
  const base = pasos.find((p) => p.fase === "base");
  const mezcla = pasos.filter((p) => p.fase === "mezcla").at(-1);
  const fin = pasos.at(-1)!;
  const bajada: number[] = [];
  for (let n = a.length; n >= 1; n = Math.floor(n / 2)) bajada.push(n);
  const sobre = mezcla?.mezcla;
  return [
    {
      ...(base ?? fin),
      fase: base ? "base" : "fin",
      texto: `Caso base. Un array de 0 o 1 valores ya está ordenado: no hay nada que pueda ir mal.`,
    },
    {
      ...(mezcla ?? fin),
      texto: sobre
        ? `Paso. Si las llamadas menores devuelven ${lista(sobre.izq)} y ${lista(sobre.der)} ordenadas, la mezcla, cuya corrección ya viste, devuelve todo ordenado.`
        : "Paso. Con un solo valor no hay mezcla. Prueba un array más largo.",
    },
    {
      ...pasos[0]!,
      fase: "parte",
      texto: `Terminación. Con longitud 2 o más, las dos mitades son estrictamente más cortas: ${bajada.join(", ")}. Toda llamada acaba llegando al caso base.`,
    },
    {
      ...fin,
      texto: `Juntas, las tres partes valen para cualquier array, no solo para este: ${lista(a)} acaba en orden porque cada llamada recibe sus mitades en orden.`,
    },
  ];
}

export interface FilaNivel {
  nivel: number;
  mezclas: number;
  colocados: number;
  comparaciones: number;
}

export interface PasoNiveles extends PasoDeEscena {
  fase: "inicio" | "espera" | "nivel" | "fin";
  nodos: readonly NodoOrden[];
  fichas: readonly FichaOrden[];
  filas: readonly FilaNivel[];
  nivel?: number;
}

export function trazarNiveles(
  a: readonly number[],
  preguntar = false,
): PasoNiveles[] {
  const todos = nodosDe(a.length);
  const hondo = Math.max(...todos.map((n) => n.nivel));
  const orden = a.map((_, k) => k);
  const hojaDe = new Map(
    todos.filter((n) => n.hi - n.lo === 1).map((n) => [n.lo, n.nivel]),
  );
  const fichas = a.map((valor, id) => ({
    id,
    valor,
    nivel: hojaDe.get(id) ?? 0,
    col: id,
  }));
  const filas: FilaNivel[] = [];
  const pasos: PasoNiveles[] = [];
  const foto = (
    fase: PasoNiveles["fase"],
    texto: string,
    extra: Partial<PasoNiveles> = {},
  ) =>
    pasos.push({
      fase,
      nodos: todos,
      fichas: fichas.map((f) => ({ ...f })),
      filas: [...filas],
      texto,
      ...extra,
    });

  foto(
    "inicio",
    `Abajo están los ${a.length} valores sueltos. Ahora cuenta el trabajo por niveles, sin seguir el orden de las llamadas.`,
  );
  let preguntado = !preguntar;
  for (let nivel = hondo - 1; nivel >= 0; nivel--) {
    const delNivel = todos.filter((n) => n.nivel === nivel && n.hi - n.lo > 1);
    const colocados = delNivel.reduce((s, n) => s + n.hi - n.lo, 0);
    if (!preguntado && colocados === a.length) {
      preguntado = true;
      foto(
        "espera",
        `Este nivel tiene ${delNivel.length} ${delNivel.length === 1 ? "mezcla" : "mezclas"}.`,
        {
          nivel,
          pregunta: {
            texto: `Este nivel tiene ${delNivel.length} ${delNivel.length === 1 ? "mezcla" : "mezclas"}. ¿Cuántos valores colocan entre todas?`,
            opciones: opciones(
              delNivel.length,
              a.length,
              a.length * (hondo - nivel),
            ).sort((x, y) => Number(x) - Number(y)),
            respuesta: String(a.length),
            pista:
              "Mira la fila: cada valor está en una sola mezcla del nivel, y cada mezcla coloca los suyos una vez.",
          },
        },
      );
    }
    let comparaciones = 0;
    for (const n of delNivel) {
      const mid = n.lo + Math.floor((n.hi - n.lo) / 2);
      const { hecha } = mezclarTramo(a, orden, n.lo, mid, n.hi, "<");
      comparaciones += hecha.comparaciones;
      orden.slice(n.lo, n.hi).forEach((id, p) => {
        fichas[id]!.nivel = nivel;
        fichas[id]!.col = n.lo + p;
      });
    }
    filas.push({
      nivel,
      mezclas: delNivel.length,
      colocados,
      comparaciones,
    });
    foto(
      "nivel",
      `${delNivel.length} ${delNivel.length === 1 ? "mezcla coloca" : "mezclas colocan"} ${colocados} valores con ${comparaciones} comparaciones.`,
      { nivel },
    );
  }
  const colocados = filas.reduce((s, f) => s + f.colocados, 0);
  const total = filas.reduce((s, f) => s + f.comparaciones, 0);
  foto(
    "fin",
    `${filas.length} ${filas.length === 1 ? "nivel" : "niveles"}, cada uno con unos ${a.length} valores: ${colocados} colocados y ${total} comparaciones.`,
  );
  return pasos;
}

export interface PasoEscala extends PasoDeEscena {
  n: number;
  niveles: number;
  filas: readonly FilaNivel[];
  tramos: readonly (readonly number[] | undefined)[];
  comparaciones: number;
}

const TRAMOS_MAX = 48;

export function trazarEscala(n: number, semilla = 11): PasoEscala[] {
  const c = contarOrden(alAzar(n, semilla));
  const niveles = c.porNivel.length;
  const colocadosTotal = c.colocadosPorNivel.reduce((s, v) => s + v, 0);
  const anchos: (number[] | undefined)[] = [];
  let actuales: number[] = [n];
  for (let d = 0; d < niveles; d++) {
    const distingue = actuales.length <= TRAMOS_MAX;
    anchos.push(distingue ? actuales : undefined);
    if (distingue)
      actuales = actuales.flatMap((v) =>
        v < 2 ? [] : [Math.floor(v / 2), Math.ceil(v / 2)],
      );
  }
  const fila = (nivel: number): FilaNivel => ({
    nivel,
    mezclas: c.mezclasPorNivel[nivel]!,
    colocados: c.colocadosPorNivel[nivel]!,
    comparaciones: c.porNivel[nivel]!,
  });
  const pasos: PasoEscala[] = [];
  const foto = (
    hasta: number,
    texto: string,
    extra: Partial<PasoEscala> = {},
  ) =>
    pasos.push({
      n,
      niveles,
      filas: Array.from({ length: hasta }, (_, d) => fila(d)),
      tramos: anchos,
      comparaciones: c.porNivel.slice(0, hasta).reduce((s, v) => s + v, 0),
      texto,
      ...extra,
    });
  for (let d = 0; d < niveles; d++) {
    const f = fila(d);
    foto(
      d + 1,
      `Nivel ${d}: ${cifra(f.mezclas)} ${f.mezclas === 1 ? "mezcla coloca" : "mezclas colocan"} ${cifra(f.colocados)} valores.`,
      d === 2 && niveles > 3
        ? {
            pregunta: {
              texto: `Con n = ${cifra(n)} hay ${niveles} niveles. Si duplicas n, ¿cuántos habrá?`,
              opciones: opciones(niveles + 1, niveles * 2),
              respuesta: String(niveles + 1),
              pista:
                "Cada nivel parte a la mitad: duplicar n solo añade un corte más.",
            },
          }
        : {},
    );
  }
  foto(
    niveles,
    `${niveles} niveles colocaron ${cifra(colocadosTotal)} valores, unos n × log₂ n. La ejecución hizo ${cifra(c.comparaciones)} comparaciones.`,
  );
  return pasos;
}

function generador(semilla: number) {
  let s = semilla >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function alAzar(n: number, semilla: number) {
  const azar = generador(semilla);
  const a = Int32Array.from({ length: n }, (_, k) => k);
  for (let k = n - 1; k > 0; k--) {
    const p = Math.floor(azar() * (k + 1));
    const t = a[k]!;
    a[k] = a[p]!;
    a[p] = t;
  }
  return a;
}

export function conInversiones(n: number, k: number, semilla: number) {
  const azar = generador(semilla);
  const maximo = (n * (n - 1)) / 2;
  const cuenta = new Int32Array(n);
  let resto = k;
  for (let i = 1; i < n; i++) {
    cuenta[i] = Math.floor((i * k) / maximo);
    resto -= cuenta[i]!;
  }
  while (resto > 0) {
    const i = 1 + Math.floor(azar() * (n - 1));
    if (cuenta[i]! < i) {
      cuenta[i]! += 1;
      resto -= 1;
    }
  }
  const a = new Int32Array(n);
  for (let v = 0; v < n; v++) {
    const donde = v - cuenta[v]!;
    a.copyWithin(donde + 1, donde, v);
    a[donde] = v;
  }
  return a;
}

export function peorCaso(n: number): number[] {
  const repartir = (v: number[]): number[] => {
    if (v.length < 2) return v;
    const izq = v.filter((_, k) => k % 2 === 1);
    const der = v.filter((_, k) => k % 2 === 0);
    return [...repartir(izq), ...repartir(der)];
  };
  return repartir([...Array(n).keys()]);
}

export function contarOrden(entrada: Int32Array | readonly number[]) {
  const a = Int32Array.from(entrada);
  const aux = new Int32Array(a.length);
  const porNivel: number[] = [];
  const colocadosPorNivel: number[] = [];
  const mezclasPorNivel: number[] = [];
  let comparaciones = 0;
  const ordenar = (lo: number, hi: number, nivel: number) => {
    if (hi - lo < 2) return;
    const mid = lo + Math.floor((hi - lo) / 2);
    ordenar(lo, mid, nivel + 1);
    ordenar(mid, hi, nivel + 1);
    let x = lo;
    let y = mid;
    let k = lo;
    let propias = 0;
    while (x < mid && y < hi) {
      propias += 1;
      aux[k++] = a[y]! < a[x]! ? a[y++]! : a[x++]!;
    }
    while (x < mid) aux[k++] = a[x++]!;
    while (y < hi) aux[k++] = a[y++]!;
    a.set(aux.subarray(lo, hi), lo);
    comparaciones += propias;
    porNivel[nivel] = (porNivel[nivel] ?? 0) + propias;
    colocadosPorNivel[nivel] = (colocadosPorNivel[nivel] ?? 0) + hi - lo;
    mezclasPorNivel[nivel] = (mezclasPorNivel[nivel] ?? 0) + 1;
  };
  ordenar(0, a.length, 0);
  return { comparaciones, porNivel, colocadosPorNivel, mezclasPorNivel };
}

export function comparacionesInsercion(
  entrada: Int32Array | readonly number[],
) {
  const a = Int32Array.from(entrada);
  let c = 0;
  for (let i = 1; i < a.length; i++) {
    const clave = a[i]!;
    let j = i - 1;
    while (j >= 0) {
      c += 1;
      if (a[j]! <= clave) break;
      a[j + 1] = a[j]!;
      j -= 1;
    }
    a[j + 1] = clave;
  }
  return c;
}

export interface PasoEncima extends PasoDeEscena {
  fase: "inicio" | "compara" | "escribe" | "fin";
  a: readonly number[];
  mitad: number;
  i: number;
  j: number;
  k: number;
  perdidos: readonly number[];
  escrita?: number;
}

export function trazarEncima(
  izq: readonly number[],
  der: readonly number[],
): PasoEncima[] {
  const a = [...izq, ...der];
  const original = [...a];
  const mitad = izq.length;
  let i = 0;
  let j = mitad;
  let k = 0;
  const pasos: PasoEncima[] = [];
  const perdidos = () => {
    const quedan = [...a];
    return original.filter((v) => {
      const p = quedan.indexOf(v);
      if (p < 0) return true;
      quedan.splice(p, 1);
      return false;
    });
  };
  const foto = (
    fase: PasoEncima["fase"],
    texto: string,
    extra: Partial<PasoEncima> = {},
  ) =>
    pasos.push({
      fase,
      a: [...a],
      mitad,
      i,
      j,
      k,
      perdidos: perdidos(),
      texto,
      ...extra,
    });
  foto(
    "inicio",
    "Las dos listas ocupan el mismo array. i y j leen, y k escribe el resultado desde la posición 0.",
  );
  let primera = true;
  const escribir = (
    origen: number,
    texto: (v: number, b: number) => string,
  ) => {
    const v = a[origen]!;
    const borrado = a[k]!;
    a[k] = v;
    foto("escribe", texto(v, borrado), { escrita: k });
    k += 1;
  };
  while (i < mitad && j < a.length) {
    const x = a[i]!;
    const y = a[j]!;
    const usaDer = y < x;
    const destino = a[k]!;
    foto("compara", `a[i] = ${x} y a[j] = ${y}. El menor va a a[${k}].`, {
      ...(primera && usaDer
        ? {
            pregunta: {
              texto: `El ${y} se escribe en a[${k}], donde hoy está el ${destino}. ¿Qué valor deja de existir en el array?`,
              opciones: opciones(destino, y),
              respuesta: String(destino),
              pista: "Escribir en una casilla borra lo que había en ella.",
            },
          }
        : {}),
    });
    primera = false;
    const origen = usaDer ? j++ : i++;
    escribir(origen, (v, b) =>
      b === v
        ? `a[${k}] ya valía ${v}.`
        : `a[${k}] ← ${v}. El ${b} estaba ahí y aún no se había colocado.`,
    );
  }
  while (i < mitad) {
    const origen = i;
    i += 1;
    escribir(origen, (v) => `Queda izq: a[${k}] ← ${v}.`);
  }
  while (j < a.length) {
    const origen = j;
    j += 1;
    escribir(origen, (v) => `Queda der: a[${k}] ← ${v}.`);
  }
  foto(
    "fin",
    perdidos().length
      ? `Acaba con ${lista(a)}. Se perdieron ${lista(perdidos())}: la mezcla leyó casillas que ella misma había pisado.`
      : `Acaba con ${lista(a)}. Esta vez no se pisó nada: las listas ya venían en orden. Prueba con otras.`,
  );
  return pasos;
}

export interface PasoAuxiliar extends Omit<PasoMezcla, "fase"> {
  fase: FaseMezcla | "vuelve";
  escrituras: number;
}

export function trazarAuxiliar(
  izq: readonly number[],
  der: readonly number[],
): PasoAuxiliar[] {
  const pasos: PasoAuxiliar[] = trazarMezcla(izq, der).map((p) => ({
    ...p,
    texto:
      p.fase === "toma"
        ? p.texto.replace("pasa a r", "pasa a aux")
        : p.fase === "inicio"
          ? "Las dos listas no se tocan mientras se leen. El resultado se escribe en aux, un array aparte del mismo tamaño."
          : p.fase === "fin"
            ? `aux ya tiene ${lista(p.r.map((c) => c.valor))}, sin haber pisado nada.`
            : p.texto,
    escrituras: p.r.length,
  }));
  const fin = pasos.at(-1)!;
  pasos.push({
    ...fin,
    fase: "vuelve",
    escrituras: fin.r.length * 2,
    texto: `aux se copia sobre a. Cada valor se escribió dos veces: ${fin.r.length * 2} escrituras y ${fin.r.length} celdas extra.`,
  });
  return pasos;
}

export interface NodoLista {
  id: number;
  valor: number;
  fila: 0 | 1;
  col: number;
}

export interface PasoLista extends PasoDeEscena {
  fase: "inicio" | "compara" | "enlaza" | "resto" | "fin";
  nodos: readonly NodoLista[];
  sig: readonly (number | null)[];
  cabeza: number | null;
  cola: number | null;
  p: number | null;
  q: number | null;
  comparaciones: number;
  cambios: number;
}

export function trazarLista(
  izq: readonly number[],
  der: readonly number[],
): PasoLista[] {
  const nodos: NodoLista[] = [
    ...izq.map((valor, k) => ({ id: k, valor, fila: 0 as const, col: k })),
    ...der.map((valor, k) => ({
      id: izq.length + k,
      valor,
      fila: 1 as const,
      col: k,
    })),
  ];
  const sig: (number | null)[] = nodos.map((n, k) => {
    const siguiente = nodos[k + 1];
    return siguiente && siguiente.fila === n.fila ? siguiente.id : null;
  });
  let p: number | null = 0;
  let q: number | null = izq.length;
  let cabeza: number | null = null;
  let cola: number | null = null;
  let comparaciones = 0;
  let cambios = 0;
  const pasos: PasoLista[] = [];
  const foto = (fase: PasoLista["fase"], texto: string, extra = {}) =>
    pasos.push({
      fase,
      nodos,
      sig: [...sig],
      cabeza,
      cola,
      p,
      q,
      comparaciones,
      cambios,
      texto,
      ...extra,
    });
  const enlazar = (id: number) => {
    if (cola === null) cabeza = id;
    else sig[cola] = id;
    cambios += 1;
    cola = id;
  };
  foto(
    "inicio",
    "Dos listas enlazadas: cada nodo guarda su valor y dónde está el siguiente. No hay casillas en fila que respetar.",
  );
  while (p !== null && q !== null) {
    const x: number = nodos[p]!.valor;
    const y: number = nodos[q]!.valor;
    comparaciones += 1;
    foto("compara", `Frentes ${x} y ${y}.`);
    const toma: number = y < x ? q : p;
    const siguiente: number | null = sig[toma]!;
    if (y < x) q = siguiente;
    else p = siguiente;
    enlazar(toma);
    foto(
      "enlaza",
      `El ${nodos[toma]!.valor} se engancha al final. Ningún valor se copió: cambió un enlace.`,
    );
  }
  const resto: number | null = p ?? q;
  if (resto !== null) {
    sig[cola!] = resto;
    cambios += 1;
    foto(
      "resto",
      "Lo que queda ya está enlazado en orden: basta un enlace para colgarlo entero.",
    );
  }
  foto(
    "fin",
    `Lista mezclada, con ${cambios} enlaces cambiados y 0 celdas nuevas. Ningún valor cambió de sitio.`,
  );
  return pasos;
}

export interface MedidaMemoria {
  n: number;
  vivas: readonly number[];
  pico: number;
  ultimaMezcla: number;
  marcos: number;
  marcaIzquierda: number;
  marcaUltima: number;
}

const MUESTRAS = 64;

export function medirMemoria(n: number): MedidaMemoria {
  const eventos: number[] = [];
  let vivas = 0;
  let marcos = 0;
  let pico = 0;
  let eventoIzquierda = 0;
  let eventoUltima = 0;
  const cambiar = (d: number) => {
    vivas += d;
    pico = Math.max(pico, vivas);
    eventos.push(vivas);
  };
  const ordenar = (largo: number, hondo: number): number => {
    marcos = Math.max(marcos, hondo);
    if (largo <= 1) return 0;
    const mitad = Math.floor(largo / 2);
    cambiar(mitad);
    const izq = ordenar(mitad, hondo + 1);
    if (izq) cambiar(-mitad);
    const l = izq || mitad;
    if (hondo === 1) eventoIzquierda = eventos.length;
    cambiar(largo - mitad);
    const der = ordenar(largo - mitad, hondo + 1);
    if (der) cambiar(-(largo - mitad));
    const d = der || largo - mitad;
    if (hondo === 1) eventoUltima = eventos.length;
    cambiar(largo);
    cambiar(-(l + d));
    return largo;
  };
  ordenar(n, 1);
  const paso = Math.max(1, eventos.length / MUESTRAS);
  const muestra: number[] = [];
  for (let k = 0; k < eventos.length; k += paso) {
    const tramo = eventos.slice(Math.floor(k), Math.floor(k + paso));
    muestra.push(Math.max(...tramo));
  }
  muestra.push(eventos.at(-1)!);
  const marca = (e: number) => Math.ceil(e / paso);
  return {
    n,
    vivas: muestra,
    pico,
    ultimaMezcla: 2 * n,
    marcos,
    marcaIzquierda: marca(eventoIzquierda),
    marcaUltima: marca(eventoUltima),
  };
}

export interface PasoMedida<F> extends PasoDeEscena {
  filas: readonly F[];
  hasta: number;
}

export type PasoMemoria = PasoMedida<number> & { medida: MedidaMemoria };

export function pasosMemoria(m: MedidaMemoria): PasoMemoria[] {
  const paso = (hasta: number, texto: string, pregunta?: Pregunta) => ({
    medida: m,
    filas: m.vivas,
    hasta,
    texto,
    ...(pregunta ? { pregunta } : {}),
  });
  return [
    paso(
      1,
      `Empieza con n = ${cifra(m.n)}. Cada llamada copia su mitad y cada mezcla pide un r nuevo. Esta curva cuenta las celdas extra vivas en cada momento.`,
    ),
    paso(
      m.marcaIzquierda,
      `La mitad izquierda ya volvió ordenada. Sus copias intermedias se liberaron, pero esa mitad sigue viva: ${cifra(Math.floor(m.n / 2))} celdas.`,
    ),
    paso(
      m.marcaUltima,
      "Las dos mitades están listas. Antes de la última mezcla, una pregunta.",
      {
        texto: `Falta la última mezcla. ¿Cuántas celdas extra habrá vivas mientras corre?`,
        opciones: opciones(m.n, 2 * m.n, m.n * m.marcos).sort(
          (x, y) => Number(x) - Number(y),
        ),
        respuesta: String(2 * m.n),
        pista: `Las dos mitades siguen vivas mientras se leen, y r mide ${cifra(m.n)}.`,
      },
    ),
    paso(
      m.vivas.length,
      `Pico medido: ${cifra(m.pico)} celdas extra, unas 2n. Con un solo auxiliar son n, y la pila suma ${m.marcos} marcos, unos log₂ n. Las dos versiones gastan Θ(n).`,
    ),
  ];
}

export interface FilaEntrada {
  id: "azar" | "reves" | "ordenada" | "casi";
  nombre: string;
  insercion: number;
  mezcla: number;
  conviene: "Inserción" | "Merge sort";
}

export function medirEntradas(n: number): FilaEntrada[] {
  const entradas: [FilaEntrada["id"], string, Int32Array][] = [
    ["azar", "Al azar", alAzar(n, 3)],
    ["reves", "Al revés", Int32Array.from({ length: n }, (_, k) => n - 1 - k)],
    ["ordenada", "Ordenada", Int32Array.from({ length: n }, (_, k) => k)],
    ["casi", "10 inversiones", conInversiones(n, 10, 5)],
  ];
  return entradas.map(([id, nombre, a]) => {
    const insercion = comparacionesInsercion(a);
    const mezcla = contarOrden(a).comparaciones;
    return {
      id,
      nombre,
      insercion,
      mezcla,
      conviene: insercion < mezcla ? "Inserción" : "Merge sort",
    };
  });
}

export function pasosEntradas(filas: readonly FilaEntrada[]) {
  return filas.map((f, k): PasoMedida<FilaEntrada> => ({
    filas,
    hasta: k + 1,
    texto: `${f.nombre}: inserción ${cifra(f.insercion)}, merge sort ${cifra(f.mezcla)}. Conviene ${f.conviene === "Inserción" ? "la inserción" : "merge sort"}.`,
    pregunta: {
      texto: `Entrada: ${f.nombre.toLowerCase()}. ¿Quién hace menos comparaciones?`,
      opciones: ["Inserción", "Merge sort"],
      respuesta: f.conviene,
      pista:
        "La inserción paga por cada inversión; merge sort paga casi lo mismo con cualquier entrada.",
    },
  }));
}

export interface FilaCruce {
  inversiones: number;
  insercion: number;
  mezcla: number;
}

export function medirCruce(n: number): FilaCruce[] {
  const maximo = (n * (n - 1)) / 2;
  const nlogn = Math.round(n * Math.log2(n));
  const marcas = [
    0,
    10,
    n,
    Math.round(nlogn / 2),
    nlogn,
    2 * nlogn,
    8 * nlogn,
    Math.round(maximo / 2),
    maximo,
  ].filter((v) => v <= maximo);
  const unicas = [...new Set(marcas)].sort((x, y) => x - y);
  return unicas.map((inversiones) => {
    const a =
      inversiones === maximo
        ? Int32Array.from({ length: n }, (_, k) => n - 1 - k)
        : conInversiones(n, inversiones, 13);
    return {
      inversiones,
      insercion: comparacionesInsercion(a),
      mezcla: contarOrden(a).comparaciones,
    };
  });
}

export function pasosCruce(filas: readonly FilaCruce[]) {
  const cruce = filas.findIndex((f) => f.insercion > f.mezcla);
  const pregunta = Math.min(filas.length - 1, Math.max(1, cruce + 1));
  return filas.map((f, k): PasoMedida<FilaCruce> => {
    const gana = f.insercion < f.mezcla ? "Inserción" : "Merge sort";
    return {
      filas,
      hasta: k + 1,
      texto:
        k === cruce
          ? `Con ${cifra(f.inversiones)} inversiones las curvas ya se cruzaron: inserción ${cifra(f.insercion)}, merge sort ${cifra(f.mezcla)}. El cruce quedó entre ${cifra(filas[k - 1]?.inversiones ?? 0)} y ${cifra(f.inversiones)}.`
          : `${cifra(f.inversiones)} inversiones: inserción ${cifra(f.insercion)}, merge sort ${cifra(f.mezcla)}.`,
      ...(k === pregunta
        ? {
            pregunta: {
              texto: `Con ${cifra(f.inversiones)} inversiones, ¿quién hace menos comparaciones?`,
              opciones: ["Inserción", "Merge sort"],
              respuesta: gana,
              pista: "La inserción cuesta unos n + inversiones.",
            },
          }
        : {}),
    };
  });
}
