import { leerNumeros } from "./alg-entrada";
import type { PasoDeEscena, Pregunta } from "./alg-pregunta";
import {
  ascendente,
  barajado,
  cifra,
  type DatoEscena,
  type PasoReparto,
} from "./quicksort";
import { contarOrdenar } from "./seleccion";

const lista = (v: readonly number[]) => `[${v.join(", ")}]`;
const decimal = (v: number) => v.toFixed(1).replace(".", ",");
const piso = (k: number) => Math.floor(Math.log2(k));
const orden = (a: readonly number[]) => [...a].sort((x, y) => x - y);
const unicas = (x: readonly string[]) => [...new Set(x)];

function preguntar(
  texto: string,
  opciones: readonly (string | number)[],
  respuesta: string | number,
  pista: string,
): Pregunta | undefined {
  const lasOpciones = unicas(opciones.map(String));
  if (lasOpciones.length < 2) return undefined;
  return { texto, opciones: lasOpciones, respuesta: String(respuesta), pista };
}

export type EtapaSort = "construir" | "extraer";

type EventoSort =
  | { tipo: "llamada"; etapa: EtapaSort; i: number; tam: number }
  | { tipo: "elige"; i: number; hijos: number[]; m: number; queda: boolean }
  | { tipo: "cambia"; i: number; m: number }
  | { tipo: "extrae"; fin: number }
  | { tipo: "extraido"; fin: number }
  | { tipo: "bajado"; etapa: EtapaSort; niveles: number };

function correrSort(
  a: number[],
  opciones: {
    error?: boolean;
    soloConstruir?: boolean;
    ver?: (e: EventoSort, comparaciones: number) => void;
  } = {},
) {
  const { error = false, soloConstruir = false, ver } = opciones;
  const n = a.length;
  let comparaciones = 0;
  const bajar = (desde: number, tam: number) => {
    let i = desde;
    let niveles = 0;
    while (2 * i + 1 < tam) {
      const izquierda = 2 * i + 1;
      let m = izquierda;
      const hayDerecha = m + 1 < tam;
      if (hayDerecha) {
        comparaciones += 1;
        if (a[m + 1]! > a[m]!) m += 1;
      }
      comparaciones += 1;
      const queda = a[i]! >= a[m]!;
      ver?.(
        {
          tipo: "elige",
          i,
          hijos: hayDerecha ? [izquierda, izquierda + 1] : [izquierda],
          m,
          queda,
        },
        comparaciones,
      );
      if (queda) break;
      [a[i], a[m]] = [a[m]!, a[i]!];
      niveles += 1;
      ver?.({ tipo: "cambia", i, m }, comparaciones);
      i = m;
    }
    return niveles;
  };
  for (let i = Math.floor(n / 2) - 1; i >= 0; i -= 1) {
    ver?.({ tipo: "llamada", etapa: "construir", i, tam: n }, comparaciones);
    const niveles = bajar(i, n);
    ver?.({ tipo: "bajado", etapa: "construir", niveles }, comparaciones);
  }
  const construir = comparaciones;
  if (!soloConstruir)
    for (let fin = n - 1; fin >= 1; fin -= 1) {
      ver?.({ tipo: "extrae", fin }, comparaciones);
      [a[0], a[fin]] = [a[fin]!, a[0]!];
      ver?.({ tipo: "extraido", fin }, comparaciones);
      const tam = error ? n : fin;
      ver?.({ tipo: "llamada", etapa: "extraer", i: 0, tam }, comparaciones);
      const niveles = bajar(0, tam);
      ver?.({ tipo: "bajado", etapa: "extraer", niveles }, comparaciones);
    }
  return { construir, extraer: comparaciones - construir };
}

export interface LlamadaBajar {
  etapa: EtapaSort;
  niveles: number;
}

export function correrHeapsort(entrada: readonly number[], error = false) {
  const a = [...entrada];
  const construir: number[][] = [];
  const extraer: { intercambio: number[]; bajado: number[] }[] = [];
  const llamadas: LlamadaBajar[] = [];
  const anotar = a.length <= 64;
  let intercambio: number[] = [];
  const cuenta = correrSort(a, {
    error,
    ver: (e) => {
      if (anotar && e.tipo === "extraido") intercambio = [...a];
      if (e.tipo !== "bajado") return;
      llamadas.push({ etapa: e.etapa, niveles: e.niveles });
      if (!anotar) return;
      if (e.etapa === "construir") construir.push([...a]);
      else extraer.push({ intercambio, bajado: [...a] });
    },
  });
  return {
    ordenado: a,
    construir,
    extraer,
    llamadas,
    comparacionesConstruir: cuenta.construir,
    comparacionesExtraer: cuenta.extraer,
  };
}

export const cotaFases = (n: number) => ({
  construir: 2 * n,
  extraer: 2 * n * Math.log2(n),
});

export type ModoEstante =
  "idea" | "construir" | "completo" | "error" | "corregido";

export type FaseEstante =
  | "inicio"
  | "llamada"
  | "extrae"
  | "colocado"
  | "mira"
  | "elige"
  | "queda"
  | "cambia"
  | "fin";

export interface PasoEstante extends PasoDeEscena {
  fase: FaseEstante;
  etapa: EtapaSort;
  a: readonly number[];
  ids: readonly number[];
  pared: number;
  tam: number;
  listos: number;
  i?: number;
  hijos: readonly number[];
  m?: number;
  movidos: readonly number[];
  heapBien: boolean;
  estanteBien: boolean;
  datos: readonly DatoEscena[];
}

const esHeapMaximo = (a: readonly number[], tam: number) => {
  for (let k = 1; k < tam; k += 1)
    if (a[k]! > a[Math.floor((k - 1) / 2)]!) return false;
  return true;
};

const estanteEnOrden = (a: readonly number[], pared: number) => {
  for (let k = pared + 1; k < a.length; k += 1)
    if (a[k - 1]! > a[k]!) return false;
  const tope = Math.max(...a.slice(0, pared));
  return pared >= a.length || a[pared]! >= tope;
};

const PREGUNTAS: Record<
  ModoEstante,
  { raiz: boolean; hijos: number; tope: boolean }
> = {
  idea: { raiz: true, hijos: 1, tope: true },
  construir: { raiz: false, hijos: 1, tope: false },
  completo: { raiz: false, hijos: 1, tope: false },
  error: { raiz: false, hijos: 0, tope: true },
  corregido: { raiz: false, hijos: 0, tope: false },
};

export function trazarEstante(
  entrada: readonly number[],
  modo: ModoEstante,
): PasoEstante[] {
  const a = [...entrada];
  const n = a.length;
  const ids = a.map((_, k) => k);
  const pasos: PasoEstante[] = [];
  const conFase1 = modo === "construir" || modo === "completo";
  const conError = modo === "error";
  const colocados = new Map<number, number>();
  const movidos = new Set<number>();
  const q = { ...PREGUNTAS[modo] };
  let etapa: EtapaSort = "construir";
  let pared = n;
  let tam = n;
  let listos = Math.floor(n / 2);
  let vuelta = 0;
  let base = 0;
  let comparaciones = 0;

  const foto = (
    fase: FaseEstante,
    texto: string,
    extra: Partial<PasoEstante> = {},
  ) => {
    if (etapa === "construir" && !conFase1 && fase !== "inicio") return;
    for (const [id, pos] of colocados) if (ids[pos] !== id) movidos.add(id);
    const heapBien = esHeapMaximo(a, Math.min(pared, n));
    const estanteBien = estanteEnOrden(a, pared);
    const oculta = Boolean(extra.pregunta);
    const datos: DatoEscena[] =
      etapa === "construir"
        ? [
            {
              nombre: "Baja la posición",
              valor: extra.i === undefined ? "—" : String(extra.i),
              activa: extra.i !== undefined,
              oculto: oculta,
            },
            {
              nombre: "Ya son heaps, desde",
              valor: listos >= n ? "Nada" : `Posición ${listos}`,
              oculto: oculta,
            },
            { nombre: "Comparaciones", valor: String(comparaciones - base) },
          ]
        : [
            {
              nombre: "Posiciones del heap",
              valor: pared > 1 ? `0 a ${pared - 1}` : "0",
            },
            conError
              ? {
                  nombre: "bajar llega hasta",
                  valor: String(tam - 1),
                  activa: true,
                }
              : {
                  nombre: "Cada padre ≥ hijos",
                  valor: heapBien ? "Sí" : "Falta bajar",
                },
            {
              nombre: "Colocados intactos",
              valor: `${colocados.size - movidos.size} de ${colocados.size}`,
              activa: movidos.size > 0,
            },
            { nombre: "Comparaciones", valor: String(comparaciones - base) },
          ];
    pasos.push({
      fase,
      etapa,
      a: [...a],
      ids: [...ids],
      pared,
      tam,
      listos,
      hijos: [],
      movidos: [...movidos],
      heapBien,
      estanteBien,
      datos,
      texto,
      ...extra,
    });
  };

  if (conFase1) {
    const padre = Math.floor(n / 2) - 1;
    foto(
      "inicio",
      `El último padre es ⌊${n} / 2⌋ − 1 = ${padre}. Detrás de él solo hay hojas, y una hoja ya es un heap de un valor.`,
      modo === "construir"
        ? {
            pregunta: preguntar(
              `El array tiene ${n} valores. ¿Por qué posición empieza a bajar?`,
              [0, padre, n - 1],
              padre,
              "Una hoja no tiene hijos: no puede bajar. Busca el último nodo que sí los tiene.",
            ),
          }
        : {},
    );
  }

  correrSort(a, {
    error: conError,
    soloConstruir: modo === "construir",
    ver: (e, c) => {
      comparaciones = c;
      switch (e.tipo) {
        case "llamada":
          tam = e.tam;
          if (e.etapa === "construir") {
            listos = e.i + 1;
            foto(
              "llamada",
              `Toca bajar la posición ${e.i}: a[${e.i}] = ${a[e.i]}.`,
              {
                i: e.i,
              },
            );
          }
          return;
        case "elige": {
          const [izq, der] = e.hijos as [number, number | undefined];
          const dicho =
            der === undefined
              ? `a[${e.i}] = ${a[e.i]} solo tiene un hijo: a[${izq}] = ${a[izq]}.`
              : `a[${e.i}] = ${a[e.i]} mira a sus hijos: a[${izq}] = ${a[izq]} y a[${der}] = ${a[der]}.`;
          if (
            q.hijos > 0 &&
            der !== undefined &&
            (conFase1 || etapa === "extraer")
          ) {
            q.hijos -= 1;
            foto("mira", dicho, {
              i: e.i,
              hijos: e.hijos,
              pregunta: preguntar(
                `${dicho} ¿Con cuál cambia?`,
                [a[izq]!, a[der]!, "Con ninguno"],
                e.queda ? "Con ninguno" : a[e.m]!,
                "Baja si es menor que su hijo mayor, y cambia con ese hijo: así el padre nuevo es mayor que los dos.",
              ),
            });
          }
          if (e.queda)
            foto(
              "queda",
              `${dicho} Ninguno lo supera: se queda y bajar termina.`,
              { i: e.i, hijos: e.hijos, m: e.m },
            );
          else
            foto(
              "elige",
              `${dicho} El mayor de los hijos, ${a[e.m]}, le gana: cambian.`,
              {
                i: e.i,
                hijos: e.hijos,
                m: e.m,
              },
            );
          return;
        }
        case "cambia":
          [ids[e.i], ids[e.m]] = [ids[e.m]!, ids[e.i]!];
          foto("cambia", `${a[e.m]} baja a la posición ${e.m}.`, { i: e.m });
          return;
        case "extrae": {
          if (etapa === "construir") {
            etapa = "extraer";
            pared = n;
            listos = 0;
            if (!conFase1) {
              base = c;
              foto(
                "inicio",
                `Este array ya es un heap máximo: cada padre es mayor o igual que sus hijos, y el mayor, ${a[0]}, está en la posición 0.`,
              );
            }
          }
          vuelta += 1;
          const pregunta =
            q.raiz && vuelta === 1
              ? preguntar(
                  `El heap llega hasta la posición ${e.fin}. ¿Qué valor debe acabar en la posición ${e.fin} del array ordenado?`,
                  [a[e.fin]!, a[1]!, a[0]!],
                  Math.max(...a.slice(0, e.fin + 1)),
                  "La última posición es para el mayor de todos, y el heap lo tiene a la vista.",
                )
              : undefined;
          foto(
            "extrae",
            `Fin = ${e.fin}. El mayor del heap, ${a[0]}, está en la raíz y cambia de sitio con a[${e.fin}] = ${a[e.fin]}.`,
            { pregunta, i: 0, hijos: [e.fin] },
          );
          return;
        }
        case "extraido":
          [ids[0], ids[e.fin]] = [ids[e.fin]!, ids[0]!];
          colocados.set(ids[e.fin]!, e.fin);
          pared = e.fin;
          tam = conError ? n : e.fin;
          foto(
            "colocado",
            conError
              ? `${a[e.fin]} queda en la posición ${e.fin}, pero bajar sigue recibiendo n = ${n}: la pared no lo protege.`
              : `${a[e.fin]} ya está en su sitio. El heap se encoge: ahora bajar solo mira hasta la posición ${e.fin - 1}.`,
            {
              ...(q.tope && vuelta === (conError ? 1 : 2)
                ? {
                    pregunta: preguntar(
                      `Acaba de colocarse a[${e.fin}] = ${a[e.fin]}. ¿Hasta qué posición puede mirar bajar ahora?`,
                      [e.fin - 1, e.fin, n - 1],
                      e.fin - 1,
                      "Lo colocado ya no pertenece al heap.",
                    ),
                  }
                : {}),
            },
          );
          return;
        default:
          return;
      }
    },
  });

  if (etapa === "construir") {
    listos = 0;
    foto(
      "fin",
      `Heap construido: ${lista(a)}. Cada padre es mayor o igual que sus hijos.`,
    );
  } else {
    const bien = a.every((v, k) => k === 0 || a[k - 1]! <= v);
    foto(
      "fin",
      bien
        ? `Ordenado: ${lista(a)}. No se usó ningún array auxiliar.`
        : `Terminó y el array es ${lista(a)}: no está ordenado.`,
    );
  }
  return pasos;
}

function crearHeap<T>(antes: (x: T, y: T) => boolean) {
  const v: T[] = [];
  const h = {
    v,
    comparaciones: 0,
    subir(desde: number, ver?: (de: number, a: number) => void) {
      let i = desde;
      while (i > 0) {
        const p = Math.floor((i - 1) / 2);
        h.comparaciones += 1;
        if (!antes(v[i]!, v[p]!)) return;
        [v[i], v[p]] = [v[p]!, v[i]!];
        ver?.(i, p);
        i = p;
      }
    },
    bajar(desde: number, ver?: (de: number, a: number) => void) {
      let i = desde;
      while (2 * i + 1 < v.length) {
        let m = 2 * i + 1;
        if (m + 1 < v.length) {
          h.comparaciones += 1;
          if (antes(v[m + 1]!, v[m]!)) m += 1;
        }
        h.comparaciones += 1;
        if (!antes(v[m]!, v[i]!)) return;
        [v[i], v[m]] = [v[m]!, v[i]!];
        ver?.(i, m);
        i = m;
      }
    },
    push(x: T) {
      v.push(x);
      h.subir(v.length - 1);
    },
    pop() {
      const raiz = v[0]!;
      const ultimo = v.pop()!;
      if (v.length > 0) {
        v[0] = ultimo;
        h.bajar(0);
      }
      return raiz;
    },
  };
  return h;
}

export function correrTopK(flujo: readonly number[], k: number) {
  const h = crearHeap<number>((x, y) => x < y);
  const estados: number[][] = [];
  const anotar = flujo.length <= 64;
  for (const x of flujo) {
    if (h.v.length < k) h.push(x);
    else {
      h.comparaciones += 1;
      if (x > h.v[0]!) {
        h.v[0] = x;
        h.bajar(0);
      }
    }
    if (anotar) estados.push([...h.v]);
  }
  return { heap: h.v, estados, comparaciones: h.comparaciones };
}

export const cotaFiltro = (n: number, k: number) => n * (1 + 2 * piso(k));

export function cotaOrdenar(n: number) {
  const h = Math.ceil(Math.log2(n));
  return n * h - 2 ** h + 1;
}

export const peorFlujo = (n: number, k: number) => [
  ...ascendente(k).reverse(),
  ...Array.from({ length: n - k }, (_, j) => k + 1 + j),
];

export type FasePortero =
  | "inicio"
  | "llega"
  | "escribe"
  | "sube"
  | "reemplaza"
  | "baja"
  | "descarta"
  | "fin";

export interface PasoPortero extends PasoDeEscena {
  fase: FasePortero;
  flujo: readonly number[];
  k: number;
  tipo: "min" | "max";
  heap: readonly number[];
  actual?: number;
  fuera: readonly number[];
  vistos: number;
  foco: readonly number[];
  comparaciones: number;
  mejores: readonly number[];
  cumple: boolean;
  hojas: readonly number[];
  datos: readonly DatoEscena[];
}

export function trazarPortero(
  flujo: readonly number[],
  k: number,
  opciones: { tipo: "min" | "max"; preguntas: "no" | "algunas" | "todas" },
): PasoPortero[] {
  const { tipo, preguntas } = opciones;
  const n = flujo.length;
  const h = crearHeap<number>((x, y) =>
    tipo === "min" ? flujo[x]! < flujo[y]! : flujo[x]! > flujo[y]!,
  );
  const fuera: number[] = [];
  const pasos: PasoPortero[] = [];
  let vistos = 0;
  const hechas = { entra: 0, fuera: 0 };

  const foto = (
    fase: FasePortero,
    texto: string,
    extra: Partial<PasoPortero> = {},
  ) => {
    const mejores = orden(flujo.slice(0, vistos)).reverse().slice(0, k);
    const enHeap = orden(h.v.map((id) => flujo[id]!)).reverse();
    const cumple = mejores.join() === enHeap.join();
    const dudoso = Boolean(extra.pregunta);
    pasos.push({
      fase,
      flujo,
      k,
      tipo,
      heap: [...h.v],
      fuera: [...fuera],
      vistos,
      foco: [],
      comparaciones: h.comparaciones,
      mejores,
      cumple,
      hojas: [],
      texto,
      datos: [
        { nombre: "Vistos", valor: `${vistos} de ${n}` },
        {
          nombre: "En memoria",
          valor: `${h.v.length} de ${k}`,
          activa: fase === "escribe",
        },
        { nombre: "Comparaciones", valor: String(h.comparaciones) },
        {
          nombre: `¿Son los ${k} mayores?`,
          valor: cumple ? "Sí" : "No",
          activa: !cumple,
          oculto: dudoso,
        },
      ],
      ...extra,
    });
  };

  foto(
    "inicio",
    tipo === "min"
      ? `Heap mínimo vacío, con sitio para ${k}. Los valores llegan de uno en uno.`
      : `El mismo programa sobre un heap máximo, con sitio para ${k}.`,
  );
  const verSube = (de: number, a: number) =>
    foto("sube", `${flujo[h.v[a]!]} es menor que su padre y sube.`, {
      foco: [a, de],
    });
  const verSubeMax = (de: number, a: number) =>
    foto("sube", `${flujo[h.v[a]!]} es mayor que su padre y sube.`, {
      foco: [a, de],
    });
  const verBaja = (de: number, a: number) =>
    foto(
      "baja",
      `${flujo[h.v[a]!]} baja: su hijo ${flujo[h.v[de]!]} ${tipo === "min" ? "era menor" : "era mayor"}.`,
      {
        foco: [de, a],
      },
    );

  flujo.forEach((x, t) => {
    if (h.v.length < k) {
      const huecos = k - h.v.length;
      foto(
        "llega",
        `Llega ${x}. ${huecos === 1 ? "Queda 1 hueco" : `Quedan ${huecos} huecos`}: entra sin compararlo.`,
        {
          actual: t,
        },
      );
      vistos = t + 1;
      h.v.push(t);
      foto("escribe", `${x} se escribe al final del array.`, {
        foco: [h.v.length - 1],
      });
      h.subir(h.v.length - 1, tipo === "min" ? verSube : verSubeMax);
      return;
    }
    const raiz = flujo[h.v[0]!]!;
    const entra = x > raiz;
    h.comparaciones += 1;
    const quiere =
      preguntas === "todas" ||
      (preguntas === "algunas" &&
        (entra ? hechas.entra < 1 : hechas.fuera < 1));
    if (quiere) hechas[entra ? "entra" : "fuera"] += 1;
    foto(
      "llega",
      entra
        ? `Llega ${x} y la raíz es ${raiz}: ${x} > ${raiz}, así que entra.`
        : tipo === "min"
          ? `Llega ${x} y la raíz es ${raiz}: ${x} no la supera. Ya hay ${k} valores mayores o iguales que él.`
          : `Llega ${x} y la raíz es ${raiz}, el mayor de los guardados: ${x} no la supera y se queda fuera.`,
      {
        actual: t,
        foco: [0],
        ...(quiere
          ? {
              pregunta: preguntar(
                `Llega ${x} y la raíz es ${raiz}. ¿Entra?`,
                ["Entra", "Se queda fuera"],
                entra ? "Entra" : "Se queda fuera",
                "Solo se mira la raíz: entra si la supera.",
              ),
            }
          : {}),
      },
    );
    vistos = t + 1;
    if (!entra) {
      fuera.push(t);
      foto("descarta", `${x} se va sin que nada cambie.`, { foco: [0] });
      return;
    }
    fuera.push(h.v[0]!);
    h.v[0] = t;
    foto("reemplaza", `${raiz} sale y ${x} ocupa la raíz.`, { foco: [0] });
    h.bajar(0, verBaja);
  });

  const guardados = h.v.map((id) => flujo[id]!);
  const ultimo = pasos.at(-1)!;
  if (tipo === "min")
    foto(
      "fin",
      `En el array quedan ${lista(guardados)}. La raíz, ${guardados[0]}, es la ${k}.ª mayor de todo el flujo.`,
    );
  else {
    const menor = Math.min(...guardados);
    const hojas = h.v.map((_, p) => p).filter((p) => 2 * p + 1 >= h.v.length);
    foto(
      "fin",
      ultimo.cumple
        ? `Con este flujo salió bien por suerte. El menor guardado, ${menor}, sigue escondido en una hoja.`
        : `Devuelve ${lista(guardados)} y los ${k} mayores eran ${lista(orden(flujo).reverse().slice(0, k))}. El que debía compararse, ${menor}, está en una hoja: para encontrarlo habría que mirarlas todas.`,
      { hojas, foco: hojas },
    );
  }
  return pasos;
}

export interface Pieza {
  id: number;
  valor: number;
  lista: number;
  pos: number;
}

export const nombreLista = (l: number) => "ABCDEF"[l] ?? String(l + 1);

function aPiezas(listas: readonly (readonly number[])[]) {
  const piezas: Pieza[] = [];
  listas.forEach((l, lista) =>
    l.forEach((valor, pos) =>
      piezas.push({ id: piezas.length, valor, lista, pos }),
    ),
  );
  return piezas;
}

type EventoMezcla =
  | { tipo: "carga"; pieza: Pieza }
  | { tipo: "saca"; pieza: Pieza; siguiente?: Pieza | undefined }
  | { tipo: "entra"; pieza: Pieza; origen: Pieza }
  | { tipo: "agotada"; origen: Pieza };

function mezclarCabezas(
  listas: readonly (readonly number[])[],
  ver?: (e: EventoMezcla, h: { v: Pieza[]; comparaciones: number }) => void,
) {
  const piezas = aPiezas(listas);
  const primero = listas.map((_, l) =>
    listas.slice(0, l).reduce((s, x) => s + x.length, 0),
  );
  const h = crearHeap<Pieza>((x, y) =>
    x.valor === y.valor ? x.id < y.id : x.valor < y.valor,
  );
  const salida: number[] = [];
  let mayorHeap = 0;
  listas.forEach((l, i) => {
    if (l.length === 0) return;
    const pieza = piezas[primero[i]!]!;
    h.push(pieza);
    mayorHeap = Math.max(mayorHeap, h.v.length);
    ver?.({ tipo: "carga", pieza }, h);
  });
  while (h.v.length > 0) {
    const origen = h.pop();
    salida.push(origen.valor);
    const siguiente =
      origen.pos + 1 < listas[origen.lista]!.length
        ? piezas[origen.id + 1]
        : undefined;
    ver?.({ tipo: "saca", pieza: origen, siguiente }, h);
    if (siguiente) {
      h.push(siguiente);
      mayorHeap = Math.max(mayorHeap, h.v.length);
      ver?.({ tipo: "entra", pieza: siguiente, origen }, h);
    } else ver?.({ tipo: "agotada", origen }, h);
  }
  return { salida, mayorHeap, comparaciones: h.comparaciones };
}

export function correrMezcla(listas: readonly (readonly number[])[]) {
  const cabezas: number[][] = [];
  const anotar = (h: { v: Pieza[] }) =>
    cabezas.push(orden(h.v.map((p) => p.valor)));
  let primera = true;
  const r = mezclarCabezas(listas, (e, h) => {
    if (e.tipo === "saca" && primera) {
      primera = false;
      const inicio = orden([...h.v.map((p) => p.valor), e.pieza.valor]);
      cabezas.push(inicio);
    }
    if (e.tipo === "entra" || e.tipo === "agotada") anotar(h);
  });
  return { ...r, cabezas };
}

export type FaseCabezas =
  "inicio" | "carga" | "mira" | "saca" | "entra" | "agotada" | "fin";

export interface PasoCabezas extends PasoDeEscena {
  fase: FaseCabezas;
  listas: readonly (readonly number[])[];
  piezas: readonly Pieza[];
  heap: readonly number[];
  salida: readonly number[];
  foco: readonly number[];
  comparaciones: number;
  cumple: boolean;
  cabezas: readonly number[];
  datos: readonly DatoEscena[];
}

export type ModoCabezas = "heap" | "todas";

export function trazarCabezas(
  listas: readonly (readonly number[])[],
  modo: ModoCabezas,
  cuantasPreguntas = 2,
): PasoCabezas[] {
  const piezas = aPiezas(listas);
  const k = listas.filter((l) => l.length > 0).length;
  const n = piezas.length;
  const pasos: PasoCabezas[] = [];
  const salida: number[] = [];
  let heap: number[] = [];
  let comparaciones = 0;

  const frentes = () =>
    listas.flatMap((_, l) => {
      const pendiente = piezas.find(
        (p) => p.lista === l && !salida.includes(p.id),
      );
      return pendiente ? [pendiente] : [];
    });
  const foto = (
    fase: FaseCabezas,
    texto: string,
    extra: Partial<PasoCabezas> = {},
  ) => {
    const cumple =
      modo === "todas" ||
      orden(frentes().map((p) => p.id)).join() === orden(heap).join();
    const enHeap = orden(heap.map((id) => piezas[id]!.valor));
    pasos.push({
      fase,
      listas,
      piezas,
      heap: [...heap],
      salida: [...salida],
      foco: [],
      comparaciones,
      cumple,
      cabezas: enHeap,
      texto,
      datos:
        modo === "heap"
          ? [
              {
                nombre: `Tamaño del heap, k = ${k}`,
                valor: String(heap.length),
                activa: true,
              },
              { nombre: "Salida", valor: `${salida.length} de ${n}` },
              { nombre: "Comparaciones", valor: String(comparaciones) },
            ]
          : [
              {
                nombre: "Frentes",
                valor: String(frentes().length),
                activa: true,
              },
              { nombre: "Salida", valor: `${salida.length} de ${n}` },
              { nombre: "Comparaciones", valor: String(comparaciones) },
            ],
      ...extra,
    });
  };

  if (modo === "todas") {
    foto(
      "inicio",
      `${k} listas ordenadas y ${n} valores. El menor de todos es el frente de alguna lista.`,
    );
    let preguntada = false;
    while (salida.length < n) {
      const f = frentes();
      const menor = f.reduce((m, p) => (p.valor < m.valor ? p : m));
      const coste = f.length - 1;
      comparaciones += coste;
      const dicho =
        coste === 0
          ? `Solo queda un frente, ${menor.valor}: sale sin comparar.`
          : `${f.length} frentes: ${f.map((p) => p.valor).join(", ")}. Hallar el menor cuesta ${coste} comparaciones, y sale ${menor.valor}.`;
      const pregunta =
        !preguntada && f.length > 2
          ? preguntar(
              `Hay ${f.length} frentes. ¿Cuántas comparaciones hacen falta para hallar el menor?`,
              [1, f.length - 1, n],
              f.length - 1,
              "Cada frente menos uno tiene que perder una comparación.",
            )
          : undefined;
      if (pregunta) preguntada = true;
      foto("mira", dicho, { foco: f.map((p) => p.id), pregunta });
      salida.push(menor.id);
      foto("saca", `${menor.valor} pasa a la salida.`);
    }
    foto(
      "fin",
      `Hechas ${comparaciones} comparaciones. Cada valor paga por mirar todos los frentes otra vez, aunque solo cambió uno.`,
    );
    return pasos;
  }

  foto("inicio", "El heap empieza vacío. Solo entra la cabeza de cada lista.");
  let preguntas = cuantasPreguntas;
  const r = mezclarCabezas(listas, (e, h) => {
    heap = h.v.map((p) => p.id);
    comparaciones = h.comparaciones;
    const de = (p: Pieza) => nombreLista(p.lista);
    if (e.tipo === "carga")
      foto(
        "carga",
        `La cabeza de la lista ${de(e.pieza)}, ${e.pieza.valor}, entra al heap.`,
        {
          foco: [e.pieza.id],
        },
      );
    else if (e.tipo === "saca") {
      salida.push(e.pieza.id);
      const sig = e.siguiente?.valor;
      const pendientes = piezas.filter(
        (p) =>
          !salida.includes(p.id) && !heap.includes(p.id) && p.valor !== sig,
      );
      const otro = pendientes.reduce<Pieza | undefined>(
        (m, p) => (!m || p.valor < m.valor ? p : m),
        undefined,
      );
      const pregunta =
        preguntas > 0 && otro
          ? preguntar(
              `${e.pieza.valor} salió de la lista ${de(e.pieza)}. ¿Qué entra ahora al heap?`,
              [sig ?? "Nada", otro.valor],
              sig ?? "Nada",
              "Entra el siguiente de la misma lista, el único frente que cambió. Si esa lista acabó, no entra nada.",
            )
          : undefined;
      if (pregunta) preguntas -= 1;
      foto(
        "saca",
        `Sale la raíz, ${e.pieza.valor}, de la lista ${de(e.pieza)}. Es el menor de todas las cabezas.`,
        { pregunta },
      );
    } else if (e.tipo === "entra")
      foto(
        "entra",
        `Entra ${e.pieza.valor}, el siguiente de esa misma lista.`,
        {
          foco: [e.pieza.id],
        },
      );
    else foto("agotada", `La lista ${de(e.origen)} se acabó: no entra nada.`);
  });
  foto(
    "fin",
    `Salida ordenada con ${n} valores y ${comparaciones} comparaciones. El heap nunca tuvo más de ${r.mayorHeap}.`,
  );
  return pasos;
}

export const MAX_EN_LISTA = 6;
export const MAX_VALORES = 14;

export function leerListas(
  texto: string,
): { ok: true; listas: number[][] } | { ok: false; error: string } {
  const trozos = texto.split("/");
  if (trozos.length < 2 || trozos.length > 6)
    return { ok: false, error: "Escribe de 2 a 6 listas, separadas con /." };
  const listas: number[][] = [];
  for (const [l, t] of trozos.entries()) {
    const r = leerNumeros(t, {
      min: 0,
      max: 99,
      largoMin: 0,
      largoMax: MAX_EN_LISTA,
    });
    if (!r.ok) return r;
    if (r.valores.some((v, k) => k > 0 && r.valores[k - 1]! > v))
      return {
        ok: false,
        error: `La lista ${nombreLista(l)} no está ordenada.`,
      };
    listas.push(r.valores);
  }
  const total = listas.reduce((s, l) => s + l.length, 0);
  if (total < 2) return { ok: false, error: "Escribe al menos 2 valores." };
  if (total > MAX_VALORES)
    return { ok: false, error: `Caben hasta ${MAX_VALORES} valores en total.` };
  return { ok: true, listas };
}

export const cotaMezclaHeap = (n: number, k: number) => n * 3 * piso(k);

export function cotaDosEnDos(k: number, largo: number) {
  let total = 0;
  for (let i = 2; i <= k; i += 1) total += largo * i - 1;
  return total;
}

const repartidas = (k: number, largo: number) =>
  Array.from({ length: k }, (_, l) =>
    Array.from({ length: largo }, (_, j) => l + j * k),
  );

export function medirMezcla(k: number, largo: number) {
  const listas = repartidas(k, largo);
  let todas = 0;
  const frentes = listas.map(() => 0);
  for (let hechos = 0; hechos < k * largo; hechos += 1) {
    let vivas = 0;
    let menor = -1;
    for (let l = 0; l < k; l += 1) {
      if (frentes[l]! >= largo) continue;
      vivas += 1;
      if (
        menor < 0 ||
        listas[l]![frentes[l]!]! < listas[menor]![frentes[menor]!]!
      )
        menor = l;
    }
    todas += vivas - 1;
    frentes[menor]! += 1;
  }
  let dosEnDos = 0;
  let acumulada = listas[0]!;
  for (let l = 1; l < k; l += 1) {
    const otra = listas[l]!;
    const junta: number[] = [];
    let i = 0;
    let j = 0;
    while (i < acumulada.length && j < otra.length) {
      dosEnDos += 1;
      if (otra[j]! < acumulada[i]!) junta.push(otra[j++]!);
      else junta.push(acumulada[i++]!);
    }
    while (i < acumulada.length) junta.push(acumulada[i++]!);
    while (j < otra.length) junta.push(otra[j++]!);
    acumulada = junta;
  }
  return { todas, dosEnDos, heap: mezclarCabezas(listas).comparaciones };
}

export interface PasoBalanza extends PasoReparto {
  llamadas?: readonly LlamadaBajar[];
}

export const N_BAJADAS = 63;

export function pasosBajadas(semilla: number): PasoBalanza[] {
  const { llamadas } = correrHeapsort(barajado(N_BAJADAS, semilla));
  const construir = llamadas.filter((l) => l.etapa === "construir");
  const extraer = llamadas.filter((l) => l.etapa === "extraer");
  const media = (x: readonly LlamadaBajar[]) =>
    x.reduce((s, l) => s + l.niveles, 0) / x.length;
  const base = {
    forma: "barras" as const,
    marcas: [],
    ejeX: "Llamada a bajar",
    ejeY: "Niveles",
    series: [],
    llamadas,
  };
  const datos = (conExtraer: boolean): DatoEscena[] => [
    { nombre: "Altura del heap", valor: `${piso(N_BAJADAS)} niveles` },
    {
      nombre: "Media al construir",
      valor: `${decimal(media(construir))} niveles`,
      activa: !conExtraer,
    },
    {
      nombre: "Media al extraer",
      valor: conExtraer ? `${decimal(media(extraer))} niveles` : "?",
      activa: conExtraer,
    },
  ];
  const ceros = construir.filter((l) => l.niveles === 0).length;
  return [
    {
      ...base,
      hasta: construir.length,
      datos: datos(false),
      texto: `Cada barra es una llamada a bajar sobre ${N_BAJADAS} valores, y su alto, los niveles que bajó. Al construir, ${ceros} de ${construir.length} no bajaron nada: empiezan casi en las hojas.`,
    },
    {
      ...base,
      hasta: construir.length,
      datos: datos(false),
      texto:
        "Ahora empieza la extracción: cada bajar sale de la raíz con un valor pequeño, que venía del fondo.",
      pregunta: {
        texto:
          "Cada bajar de la extracción empieza en la raíz. ¿Cómo serán sus barras?",
        opciones: ["Tan bajas como estas", "Casi siempre hasta el fondo"],
        respuesta: "Casi siempre hasta el fondo",
        pista:
          "El valor que sube a la raíz viene de una hoja: suele ser pequeño y tiene que volver abajo.",
      },
    },
    {
      ...base,
      hasta: llamadas.length,
      datos: datos(true),
      texto: `Las ${extraer.length} llamadas de extraer bajan ${decimal(media(extraer))} niveles de media, cerca de la altura. Solo se acortan al final, cuando el heap ya es pequeño.`,
    },
  ];
}

export const NS_FASES = [1000, 4000, 16000, 64000] as const;

export function pasosFases(semilla: number): PasoBalanza[] {
  const medidas = NS_FASES.map((n) => {
    const r = correrHeapsort(barajado(n, semilla));
    return {
      n,
      construir: r.comparacionesConstruir,
      extraer: r.comparacionesExtraer,
    };
  });
  const series = [
    {
      nombre: "Extraer",
      tono: "heroe" as const,
      valores: medidas.map((m) => m.extraer),
    },
    {
      nombre: "Construir",
      tono: "base" as const,
      valores: medidas.map((m) => m.construir),
    },
  ];
  return medidas.flatMap((m, k): PasoBalanza[] => {
    const paso = {
      forma: "linea" as const,
      marcas: medidas.map((x) => cifra(x.n)),
      ejeX: "n",
      ejeY: "Comparaciones",
      series,
      hasta: k + 1,
    };
    const datos: DatoEscena[] = [
      { nombre: "n", valor: cifra(m.n) },
      { nombre: "Construir", valor: cifra(m.construir), oculto: true },
      {
        nombre: "Construir por valor",
        valor: decimal(m.construir / m.n),
        oculto: true,
      },
      {
        nombre: "Extraer",
        valor: cifra(m.extraer),
        activa: true,
        oculto: true,
      },
    ];
    const pregunta =
      k === 2
        ? {
            texto: `Con n = ${cifra(medidas[1]!.n)}, construir hizo ${cifra(medidas[1]!.construir)}. Si n se multiplica por 4, ¿por cuánto se multiplica construir?`,
            opciones: ["Por 4", "Por casi 5", "Por 16"],
            respuesta: "Por 4",
            pista:
              "Mira la columna «por valor» de las marcas anteriores: no cambia.",
          }
        : undefined;
    return [
      {
        ...paso,
        datos,
        texto: `Con n = ${cifra(m.n)}, construir hace ${decimal(m.construir / m.n)} comparaciones por valor y extraer ${decimal(m.extraer / m.n)}.`,
        pregunta,
      },
    ];
  });
}

function crearCache() {
  const lineas = new Int32Array(64).fill(-1);
  const usos = new Float64Array(64);
  let accesos = 0;
  let fallos = 0;
  return {
    tocar(direccion: number) {
      const linea = direccion >> 3;
      const base = (linea & 15) * 4;
      accesos += 1;
      let vieja = base;
      for (let w = base; w < base + 4; w += 1) {
        if (lineas[w] === linea) {
          usos[w] = accesos;
          return;
        }
        if (usos[w]! < usos[vieja]!) vieja = w;
      }
      fallos += 1;
      lineas[vieja] = linea;
      usos[vieja] = accesos;
    },
    tasa: () => (100 * fallos) / accesos,
  };
}

export function medirCache(n: number) {
  const entrada = barajado(n, 11);

  const cacheHeap = crearCache();
  correrSort([...entrada], {
    ver: (e) => {
      if (e.tipo === "elige") {
        cacheHeap.tocar(e.i);
        for (const h of e.hijos) cacheHeap.tocar(h);
      } else if (e.tipo === "extrae") {
        cacheHeap.tocar(0);
        cacheHeap.tocar(e.fin);
      }
    },
  });

  const cacheQuick = crearCache();
  const q = [...entrada];
  const partir = (lo: number, hi: number) => {
    if (lo >= hi) return;
    const x = q[hi]!;
    cacheQuick.tocar(hi);
    let p = lo;
    for (let j = lo; j < hi; j += 1) {
      cacheQuick.tocar(j);
      if (q[j]! < x) {
        cacheQuick.tocar(p);
        [q[p], q[j]] = [q[j]!, q[p]!];
        p += 1;
      }
    }
    [q[p], q[hi]] = [q[hi]!, q[p]!];
    cacheQuick.tocar(p);
    partir(lo, p - 1);
    partir(p + 1, hi);
  };
  partir(0, n - 1);

  const cacheMerge = crearCache();
  const m = [...entrada];
  const aux = [...entrada];
  const ordenar = (lo: number, hi: number) => {
    if (lo >= hi) return;
    const mid = lo + Math.floor((hi - lo) / 2);
    ordenar(lo, mid);
    ordenar(mid + 1, hi);
    for (let k = lo; k <= hi; k += 1) {
      cacheMerge.tocar(k);
      cacheMerge.tocar(n + k);
      aux[k] = m[k]!;
    }
    let i = lo;
    let j = mid + 1;
    for (let k = lo; k <= hi; k += 1) {
      cacheMerge.tocar(k);
      if (i > mid) {
        cacheMerge.tocar(n + j);
        m[k] = aux[j++]!;
      } else if (j > hi) {
        cacheMerge.tocar(n + i);
        m[k] = aux[i++]!;
      } else {
        cacheMerge.tocar(n + i);
        cacheMerge.tocar(n + j);
        m[k] = aux[j]! < aux[i]! ? aux[j++]! : aux[i++]!;
      }
    }
  };
  ordenar(0, n - 1);

  return {
    mergesort: cacheMerge.tasa(),
    quicksort: cacheQuick.tasa(),
    heapsort: cacheHeap.tasa(),
  };
}

export const N_CACHE = 1 << 14;

export function pasosSaltos(): PasoBalanza[] {
  const m = medirCache(N_CACHE);
  const valores = [m.mergesort, m.quicksort, m.heapsort];
  const marcas = ["Merge sort", "Quicksort", "Heapsort"];
  const redondos = valores.map((v) => Math.round(v * 10) / 10);
  const paso = (hasta: number) => ({
    forma: "barras" as const,
    marcas,
    ejeX: `Ordenar ${cifra(N_CACHE)} valores`,
    ejeY: "Fallos de cada 100 accesos",
    series: [{ nombre: "Fallos", tono: "heroe" as const, valores: redondos }],
    hasta,
    datos: marcas.map((nombre, k) => ({
      nombre,
      valor: k < hasta ? `${decimal(redondos[k]!)} %` : "?",
      activa: k === hasta - 1,
      oculto: k === 2,
    })),
  });
  return [
    {
      ...paso(2),
      texto: `Caché de juguete: guarda 64 trozos de 8 valores seguidos. Merge sort y quicksort recorren el array en línea recta, y caen fuera en ${decimal(redondos[0]!)} y ${decimal(redondos[1]!)} de cada 100 accesos.`,
    },
    {
      ...paso(3),
      texto: `Heapsort falla ${decimal(redondos[2]!)} de cada 100. Cada bajar salta de i a 2i + 1: en el fondo del heap, cada salto cae lejos de lo que hay en la caché.`,
      pregunta: {
        texto: "Mismo array, misma caché. ¿Cuál de los tres falla más?",
        opciones: marcas,
        respuesta: "Heapsort",
        pista:
          "Piensa en cuánto saltan las posiciones de bajar: 0, 1, 3, 7, 15, 31…",
      },
    },
  ];
}

export type FlujoFiltro = "peor" | "azar";

function marcasDeK(n: number) {
  const tope = Math.floor((3 * n) / 4);
  const k: number[] = [];
  for (let v = 4; v < tope; v *= 4) k.push(v);
  return [...k, tope];
}

export function pasosFiltro(n: number, flujo: FlujoFiltro): PasoBalanza[] {
  const marcas = marcasDeK(n);
  const azar = barajado(n, 3);
  const ordenar = contarOrdenar(azar);
  const heap = marcas.map(
    (k) =>
      correrTopK(flujo === "peor" ? peorFlujo(n, k) : azar, k).comparaciones,
  );
  const cambio = heap.findIndex((h) => h > ordenar);
  const preguntaEn = cambio > 0 ? cambio : marcas.length - 1;
  const series = [
    { nombre: "Heap", tono: "heroe" as const, valores: heap },
    {
      nombre: "Ordenar",
      tono: "base" as const,
      valores: marcas.map(() => ordenar),
    },
    {
      nombre: "Cota del heap",
      tono: "referencia" as const,
      valores: marcas.map((k) => cotaFiltro(n, k)),
    },
  ];
  return marcas.map((k, j): PasoBalanza => {
    const gana = heap[j]! < ordenar ? "El heap" : "Ordenar";
    return {
      forma: "linea",
      marcas,
      ejeX: "k",
      ejeY: "Comparaciones",
      series,
      hasta: j + 1,
      datos: [
        { nombre: "k", valor: cifra(k) },
        {
          nombre: "Heap",
          valor: cifra(heap[j]!),
          activa: gana === "El heap",
          oculto: true,
        },
        {
          nombre: "Ordenar",
          valor: cifra(ordenar),
          activa: gana === "Ordenar",
        },
        { nombre: "Valores en memoria", valor: cifra(k) },
      ],
      texto: `Con k = ${cifra(k)} el heap hace ${cifra(heap[j]!)} comparaciones. ${gana === "El heap" ? "Gana el heap" : "Gana ordenar"} en comparaciones, y el heap guarda ${cifra(k)} valores frente a ${cifra(n)}.`,
      ...(j === preguntaEn
        ? {
            pregunta: {
              texto: `Con k = ${cifra(k)}, ¿quién hace menos comparaciones?`,
              opciones: ["El heap", "Ordenar"],
              respuesta: gana,
              pista:
                "Cada valor que entra paga hasta 2 ⌊log₂ k⌋ comparaciones más la de la raíz. Compara con la línea de ordenar.",
            },
          }
        : {}),
    };
  });
}

export const KS_MEZCLA = [2, 4, 8, 16, 32, 64] as const;
const LARGO_MEZCLA = 500;

export function pasosMezcla(): PasoBalanza[] {
  const medidas = KS_MEZCLA.map((k) => medirMezcla(k, LARGO_MEZCLA));
  const series = [
    {
      nombre: "Todas",
      tono: "base" as const,
      valores: medidas.map((m) => m.todas),
    },
    {
      nombre: "De dos en dos",
      tono: "referencia" as const,
      valores: medidas.map((m) => m.dosEnDos),
    },
    {
      nombre: "Heap",
      tono: "heroe" as const,
      valores: medidas.map((m) => m.heap),
    },
  ];
  return KS_MEZCLA.map((k, j): PasoBalanza => {
    const m = medidas[j]!;
    const n = k * LARGO_MEZCLA;
    const ultimo = j === KS_MEZCLA.length - 1;
    return {
      forma: "linea",
      marcas: [...KS_MEZCLA],
      ejeX: "k listas de 500",
      ejeY: "Comparaciones",
      series,
      hasta: j + 1,
      log: true,
      datos: [
        { nombre: "n", valor: cifra(n) },
        { nombre: "Todas las cabezas", valor: cifra(m.todas), oculto: true },
        { nombre: "De dos en dos", valor: cifra(m.dosEnDos), oculto: true },
        { nombre: "Heap", valor: cifra(m.heap), activa: true, oculto: true },
      ],
      texto:
        j === 0
          ? `Con 2 listas casi no hay diferencia: ${cifra(m.dosEnDos)} comparaciones de dos en dos y ${cifra(m.heap)} con el heap. Aquí el heap no aporta nada.`
          : `Con ${k} listas: ${cifra(m.todas)} comparando todas las cabezas, ${cifra(m.dosEnDos)} de dos en dos y ${cifra(m.heap)} con el heap.`,
      ...(ultimo
        ? {
            pregunta: {
              texto: `Con ${k} listas y n = ${cifra(n)}, ¿quién hace menos comparaciones?`,
              opciones: ["Comparar todas", "De dos en dos", "El heap"],
              respuesta: "El heap",
              pista:
                "Cada valor paga log k en el heap, y k mira todas las cabezas.",
            },
          }
        : {}),
    };
  });
}
