import type { PasoDeEscena, Pregunta } from "./alg-pregunta";

export const cifra = (v: number) => {
  const s = String(Math.abs(v));
  const signo = v < 0 ? "−" : "";
  return signo + (s.length < 5 ? s : s.replace(/\B(?=(\d{3})+$)/g, " "));
};

type Numeros = ArrayLike<number>;

export function ordenarContando(a: Numeros) {
  const orden = Int32Array.from({ length: a.length }, (_, i) => i);
  const aux = new Int32Array(a.length);
  let comparaciones = 0;
  const ordenar = (ini: number, fin: number) => {
    if (fin - ini < 2) return;
    const medio = ini + ((fin - ini) >> 1);
    ordenar(ini, medio);
    ordenar(medio, fin);
    aux.set(orden.subarray(ini, fin), ini);
    let i = ini;
    let j = medio;
    let k = ini;
    while (i < medio && j < fin) {
      comparaciones += 1;
      orden[k++] = a[aux[i]!]! <= a[aux[j]!]! ? aux[i++]! : aux[j++]!;
    }
    while (i < medio) orden[k++] = aux[i++]!;
    while (j < fin) orden[k++] = aux[j++]!;
  };
  ordenar(0, a.length);
  return { orden, comparaciones };
}

export function peorParaOrdenar(n: number) {
  const v = Int32Array.from({ length: n }, (_, i) => i);
  const aux = new Int32Array(n);
  const deshacer = (ini: number, fin: number) => {
    const largo = fin - ini;
    if (largo < 2) return;
    const medio = ini + (largo >> 1);
    aux.set(v.subarray(ini, fin), ini);
    let i = ini;
    let j = medio;
    for (let k = 0; k < largo; k += 1)
      if (k % 2 === 0) v[j++] = aux[ini + k]!;
      else v[i++] = aux[ini + k]!;
    deshacer(ini, medio);
    deshacer(medio, fin);
  };
  deshacer(0, n);
  return v;
}

export function linealContando(a: Numeros, x: number) {
  let comparaciones = 0;
  for (let i = 0; i < a.length; i += 1) {
    comparaciones += 1;
    if (a[i] === x) return { indice: i, comparaciones };
  }
  return { indice: -1, comparaciones };
}

export function binariaContando(a: Numeros, x: number) {
  let lo = 0;
  let hi = a.length - 1;
  let comparaciones = 0;
  while (lo <= hi) {
    const mid = lo + ((hi - lo) >> 1);
    comparaciones += 1;
    if (a[mid] === x) return { indice: mid, comparaciones };
    if (a[mid]! < x) lo = mid + 1;
    else hi = mid - 1;
  }
  return { indice: -1, comparaciones };
}

export interface Costos {
  n: number;
  ordenar: number;
  binaria: number;
  lineal: number;
}

export function medirCostos(n: number): Costos {
  const desordenado = peorParaOrdenar(n);
  const ordenado = Int32Array.from({ length: n }, (_, i) => i);
  return {
    n,
    ordenar: ordenarContando(desordenado).comparaciones,
    binaria: binariaContando(ordenado, n).comparaciones,
    lineal: linealContando(desordenado, n).comparaciones,
  };
}

export const costoAl = (c: Costos, q: number) => ({
  lineal: q * c.lineal,
  ordenado: c.ordenar + q * c.binaria,
});

export function equilibrio(c: Costos) {
  if (c.lineal <= c.binaria) return undefined;
  for (let q = 1; ; q += 1) {
    const { lineal, ordenado } = costoAl(c, q);
    if (ordenado < lineal) return q;
  }
}

export function serieEquilibrio(c: Costos, marcas: number) {
  const qs = Array.from({ length: marcas }, (_, i) => i + 1);
  return {
    marcas: qs,
    lineal: qs.map((q) => costoAl(c, q).lineal),
    ordenado: qs.map((q) => costoAl(c, q).ordenado),
  };
}

export interface PasoEquilibrio extends PasoDeEscena {
  costos: Costos;
  q: number;
  eq: number;
  lineal: number;
  ordenado: number;
  gana: "lineal" | "ordenar" | "empate";
  marcas: number;
}

export function trazarEquilibrio(n: number): PasoEquilibrio[] {
  const costos = medirCostos(n);
  const eq = equilibrio(costos)!;
  const marcas = Math.max(12, Math.ceil(eq * 1.6));
  const foto = (
    q: number,
    texto: string,
    tope = marcas,
    pregunta?: Pregunta,
  ): PasoEquilibrio => {
    const { lineal, ordenado } = costoAl(costos, q);
    const gana =
      lineal < ordenado ? "lineal" : ordenado < lineal ? "ordenar" : "empate";
    return {
      costos,
      q,
      eq,
      lineal,
      ordenado,
      gana,
      marcas: tope,
      texto,
      pregunta,
    };
  };
  const de = (q: number) => costoAl(costos, q);
  const medio = Math.ceil(eq / 2);
  const pasos = [
    foto(
      1,
      `Una búsqueda: ${cifra(de(1).lineal)} contra ${cifra(de(1).ordenado)}. Ordenar parte de ${cifra(costos.ordenar)} antes de buscar nada.`,
    ),
  ];
  if (medio > 1 && medio < eq - 1)
    pasos.push(
      foto(
        medio,
        `${medio} búsquedas: ${cifra(de(medio).lineal)} contra ${cifra(de(medio).ordenado)}. Cada búsqueda suma ${cifra(costos.lineal)} a una línea y solo ${costos.binaria} a la otra.`,
      ),
    );
  pasos.push(
    foto(
      eq - 1,
      `${eq - 1} búsquedas: ${cifra(de(eq - 1).lineal)} contra ${cifra(de(eq - 1).ordenado)}.`,
      marcas,
      {
        texto: `Con ${eq - 1} búsquedas aún gana lineal: ${cifra(de(eq - 1).lineal)} contra ${cifra(de(eq - 1).ordenado)}. ¿Y con ${eq}?`,
        opciones: ["Gana lineal", "Gana ordenar"],
        respuesta: "Gana ordenar",
        pista: `Suma ${cifra(costos.lineal)} a un lado y ${costos.binaria} al otro.`,
      },
    ),
    foto(
      eq,
      `${eq} búsquedas: ${cifra(de(eq).lineal)} contra ${cifra(de(eq).ordenado)}. Ese es el punto de equilibrio: desde aquí, ordenar gana.`,
    ),
    foto(
      100,
      `Con 100 búsquedas: ${cifra(de(100).lineal)} contra ${cifra(de(100).ordenado)}. Pasado el cruce, la ventaja crece con cada búsqueda.`,
      100,
    ),
  );
  return pasos;
}

export interface PasoRegla extends PasoDeEscena {
  n: number;
  eq: number;
  log2: number;
  division: number;
  costos: Costos;
  filas: readonly { n: number; eq: number; log2: number }[];
  k: number;
}

export function trazarRegla(ns: readonly number[]): PasoRegla[] {
  const medidas = ns.map(medirCostos);
  const filas = medidas.map((c) => ({
    n: c.n,
    eq: equilibrio(c)!,
    log2: Math.log2(c.n),
  }));
  return medidas.map((costos, k) => {
    const { n, eq, log2 } = filas[k]!;
    const division = costos.ordenar / (costos.lineal - costos.binaria);
    return {
      n,
      eq,
      log2,
      division,
      costos,
      filas,
      k,
      texto: `n = ${cifra(n)}: ${cifra(costos.ordenar)} / (${cifra(n)} − ${costos.binaria}) ≈ ${division.toFixed(1).replace(".", ",")}, así que ordenar compensa desde ${eq} búsquedas. log₂ n ≈ ${log2.toFixed(1).replace(".", ",")}.`,
    };
  });
}

export interface PasoPartir extends PasoDeEscena {
  fase: "antes" | "parte" | "ultima" | "ordenar";
  costos: Costos;
  restos: readonly number[];
  comparaciones: number;
}

export function trazarPartir(n: number): PasoPartir[] {
  const costos = medirCostos(n);
  const restos: number[] = [];
  let lo = 0;
  const hi = n - 1;
  while (lo <= hi) {
    restos.push(hi - lo + 1);
    const mid = lo + ((hi - lo) >> 1);
    lo = mid + 1;
  }
  const pasos: PasoPartir[] = [
    {
      fase: "antes",
      costos,
      restos: restos.slice(0, 1),
      comparaciones: 0,
      texto: `Hay ${cifra(n)} valores ordenados y el que buscas no está: es el peor caso.`,
      pregunta: {
        texto: `Con ${cifra(n)} valores ordenados, ¿cuántas comparaciones hace la búsqueda binaria en el peor caso?`,
        opciones: [
          ...new Set([restos.length, Math.floor(n / 2), n].map(String)),
        ],
        respuesta: String(restos.length),
        pista: "Cada comparación descarta la mitad de lo que queda.",
      },
    },
  ];
  restos.forEach((resto, k) => {
    const ultima = k === restos.length - 1;
    pasos.push({
      fase: ultima ? "ultima" : "parte",
      costos,
      restos: restos.slice(0, k + 1),
      comparaciones: k + 1,
      texto: ultima
        ? `Queda 1 valor: una última comparación. Partiste ${k} veces, más esta: ${k + 1}.`
        : `Compara con el del centro y descarta la mitad: de ${cifra(resto)} quedan ${cifra(restos[k + 1]!)}.`,
    });
  });
  const log = Math.ceil(Math.log2(n));
  pasos.push({
    fase: "ordenar",
    costos,
    restos,
    comparaciones: restos.length,
    texto: `Y el precio de entrada: ejecutamos merge sort sobre su peor array de ${cifra(n)} valores y contó ${cifra(costos.ordenar)} comparaciones. Es lo que da ${cifra(n)} · ${log} − ${cifra(2 ** log)} + 1.`,
  });
  return pasos;
}

export interface PasoCarrera extends PasoDeEscena {
  fase: "inicio" | "ordena" | "apuesta" | "busca" | "fin";
  a: readonly number[];
  x: number;
  lugar: readonly number[];
  pago: number;
  lineal: {
    i: number;
    hallado: boolean;
    acabado: boolean;
    comparaciones: number;
  };
  binaria: {
    lo: number;
    hi: number;
    mid: number | undefined;
    hallado: boolean;
    acabado: boolean;
    comparaciones: number;
  };
}

export function trazarCarrera(a: readonly number[], x: number): PasoCarrera[] {
  const { orden, comparaciones: pago } = ordenarContando(a);
  const lugar = new Array<number>(a.length);
  orden.forEach((origen, slot) => (lugar[origen] = slot));
  const fila = [...orden].map((i) => a[i]!);
  const lineal = { i: -1, hallado: false, acabado: false, comparaciones: 0 };
  const binaria = {
    lo: 0,
    hi: a.length - 1,
    mid: undefined as number | undefined,
    hallado: false,
    acabado: false,
    comparaciones: 0,
  };
  const totalLineal = linealContando(a, x).comparaciones;
  const totalBinaria = pago + binariaContando(fila, x).comparaciones;
  const identidad = a.map((_, i) => i);
  const pasos: PasoCarrera[] = [];
  const foto = (
    fase: PasoCarrera["fase"],
    texto: string,
    extra: Partial<PasoCarrera> = {},
  ) =>
    pasos.push({
      fase,
      a,
      x,
      lugar,
      pago,
      lineal: { ...lineal },
      binaria: { ...binaria },
      texto,
      ...extra,
    });
  foto(
    "inicio",
    `Dos copias de los mismos ${a.length} valores, sin ningún orden. Buscas ${x}. Arriba se mira uno por uno. Abajo aún no se puede partir nada.`,
    { lugar: identidad, pago: 0 },
  );
  foto(
    "ordena",
    `Para partir a la mitad hay que ordenar primero. Merge sort hizo ${pago} comparaciones y todavía no has buscado nada.`,
  );
  foto(
    "apuesta",
    `Las dos salen de aquí: abajo ya van ${pago} comparaciones.`,
    {
      pregunta: {
        texto: `Abajo ya se gastaron ${pago} comparaciones. Al encontrar ${x} o agotar el array, ¿quién habrá hecho menos en total?`,
        opciones: ["Lineal", "Ordenar y binaria", "Empatan"],
        respuesta:
          totalLineal < totalBinaria
            ? "Lineal"
            : totalBinaria < totalLineal
              ? "Ordenar y binaria"
              : "Empatan",
        pista: `Lineal hace como mucho ${a.length}. Abajo, a ${pago} hay que sumarle la búsqueda.`,
      },
    },
  );
  while (!lineal.acabado || !binaria.acabado) {
    const dichos: string[] = [];
    if (!lineal.acabado) {
      lineal.i += 1;
      lineal.comparaciones += 1;
      lineal.hallado = a[lineal.i] === x;
      lineal.acabado = lineal.hallado || lineal.i === a.length - 1;
      dichos.push(
        `Lineal: a[${lineal.i}] = ${a[lineal.i]}${lineal.hallado ? ", lo encontró" : ""}.`,
      );
    }
    if (!binaria.acabado) {
      const mid = binaria.lo + ((binaria.hi - binaria.lo) >> 1);
      binaria.mid = mid;
      binaria.comparaciones += 1;
      const v = fila[mid]!;
      binaria.hallado = v === x;
      dichos.push(
        `Binaria: el centro vale ${v}${binaria.hallado ? ", lo encontró" : v < x ? ", descarta la izquierda" : ", descarta la derecha"}.`,
      );
      foto("busca", dichos.join(" "));
      if (binaria.hallado) binaria.acabado = true;
      else {
        if (v < x) binaria.lo = mid + 1;
        else binaria.hi = mid - 1;
        binaria.acabado = binaria.lo > binaria.hi;
        if (binaria.acabado) binaria.mid = undefined;
      }
      continue;
    }
    foto("busca", dichos.join(" "));
  }
  const queda =
    totalLineal < totalBinaria
      ? "Con una sola búsqueda gana lineal."
      : totalBinaria < totalLineal
        ? "Aquí ordenar salió mejor."
        : "Aquí empatan.";
  foto(
    "fin",
    `Lineal: ${lineal.comparaciones}. Ordenar y buscar: ${pago} + ${binaria.comparaciones} = ${totalBinaria}. ${queda}`,
  );
  return pasos;
}

export type Inicio = "ordenado" | "suelto";

export interface Flujo {
  n: number;
  inserciones: number;
  busquedas: number;
  inicio: Inicio;
}

export interface MedidaFlujo extends Flujo {
  conOrden: number;
  sinOrden: number;
  gana: "orden" | "sin" | "empate";
}

export function medirFlujo(f: Flujo): MedidaFlujo {
  const { n, inserciones, busquedas, inicio } = f;
  const pre = inicio === "suelto" ? peorParaOrdenar(n) : undefined;
  let conOrden = pre ? ordenarContando(pre).comparaciones : 0;
  const ordenado = Array.from({ length: n }, (_, i) => i);
  for (let v = -1; v >= -inserciones; v -= 1) {
    conOrden += ordenado.length + 1;
    ordenado.unshift(v);
  }
  const final = n + inserciones;
  conOrden += busquedas * binariaContando(ordenado, final).comparaciones;
  const suelto = Array.from(pre ?? ordenado.slice(inserciones));
  let sinOrden = 0;
  for (let v = 0; v < inserciones; v += 1) {
    suelto.push(-v - 1);
    sinOrden += 1;
  }
  sinOrden += busquedas * linealContando(suelto, final).comparaciones;
  const gana =
    conOrden < sinOrden ? "orden" : sinOrden < conOrden ? "sin" : "empate";
  return { ...f, conOrden, sinOrden, gana };
}

export const INSERCIONES = [500, 250, 100, 50, 10, 0] as const;
export const BUSQUEDAS = [1, 5, 20, 50, 200, 500] as const;
export const N_MAPA = 500;

export function mapaDe(inicio: Inicio) {
  return INSERCIONES.map((inserciones) =>
    BUSQUEDAS.map((busquedas) =>
      medirFlujo({ n: N_MAPA, inserciones, busquedas, inicio }),
    ),
  );
}

export interface PasoMapa extends PasoDeEscena {
  inicio: Inicio;
  punto: MedidaFlujo;
  mapa: readonly (readonly MedidaFlujo[])[];
}

const NOMBRE_INICIO: Record<Inicio, string> = {
  ordenado: "array ya ordenado",
  suelto: "array sin ordenar",
};

export function decirPunto(p: MedidaFlujo) {
  const veces =
    Math.max(p.conOrden, p.sinOrden) / Math.min(p.conOrden, p.sinOrden);
  const lados = `Mantener el orden: ${cifra(p.conOrden)}. Sin orden: ${cifra(p.sinOrden)}.`;
  const gana =
    p.gana === "empate"
      ? "Empatan."
      : `${p.gana === "orden" ? "Gana el orden" : "Gana no ordenar"} por ${Math.round(veces)} veces.`;
  return `${cifra(p.n)} valores, ${NOMBRE_INICIO[p.inicio]}, ${cifra(p.inserciones)} inserciones y ${cifra(p.busquedas)} búsquedas. ${lados} ${gana}`;
}

export function puntoDelMapa(
  inicio: Inicio,
  inserciones: number,
  busquedas: number,
  mapa: PasoMapa["mapa"] = mapaDe(inicio),
): PasoMapa {
  const punto = medirFlujo({ n: N_MAPA, inserciones, busquedas, inicio });
  return { inicio, punto, mapa, texto: decirPunto(punto) };
}

export function trazarMapa(): PasoMapa[] {
  const ordenado = mapaDe("ordenado");
  const suelto = mapaDe("suelto");
  const primero = puntoDelMapa("ordenado", 500, 5, ordenado);
  const ambos = puntoDelMapa("ordenado", 500, 500, ordenado);
  return [
    {
      ...primero,
      pregunta: {
        texto:
          "Array ya ordenado de 500 valores, 500 inserciones y 5 búsquedas. ¿Qué cuesta menos?",
        opciones: ["Mantener el orden", "Sin mantener el orden"],
        respuesta: "Sin mantener el orden",
        pista:
          "Cada inserción en el array ordenado puede desplazar a todos los valores.",
      },
    },
    puntoDelMapa("suelto", 0, 200, suelto),
    {
      ...ambos,
      texto: `${decirPunto(ambos.punto)} Con muchas de las dos, ninguna cifra es buena.`,
    },
  ];
}

export type Operacion =
  { tipo: "poner"; v: number } | { tipo: "buscar"; v: number };

export type LecturaOperaciones =
  { ok: true; ops: Operacion[] } | { ok: false; error: string };

const MAX_OPERACIONES = 7;

export function leerOperaciones(texto: string): LecturaOperaciones {
  const trozos = texto
    .replaceAll("−", "-")
    .split(/[\s,;]+/)
    .filter(Boolean);
  if (trozos.length === 0)
    return { ok: false, error: "Escribe al menos una operación." };
  if (trozos.length > MAX_OPERACIONES)
    return { ok: false, error: `Caben hasta ${MAX_OPERACIONES} operaciones.` };
  const ops: Operacion[] = [];
  for (const t of trozos) {
    const m = /^(\?)?(-?\d+)$/.exec(t);
    const v = Number(m?.[2]);
    if (!m) return { ok: false, error: `«${t}» no es un número ni ?número.` };
    if (Math.abs(v) > 99)
      return { ok: false, error: "Usa números entre -99 y 99." };
    ops.push({ tipo: m[1] ? "buscar" : "poner", v });
  }
  return { ok: true, ops };
}

export interface Pieza {
  id: number;
  v: number;
}

export interface PasoCinta extends PasoDeEscena {
  fase: "inicio" | "anuncia" | "poner" | "buscar" | "fin";
  orden: readonly Pieza[];
  suelto: readonly Pieza[];
  ops: readonly Operacion[];
  k: number;
  nueva: number | undefined;
  miradasOrden: readonly number[];
  miradasSuelto: readonly number[];
  costoOrden: number;
  costoSuelto: number;
}

export function trazarCinta(
  inicial: readonly number[],
  ops: readonly Operacion[],
): PasoCinta[] {
  let id = 0;
  const pieza = (v: number) => ({ id: id++, v });
  let orden = inicial.map(pieza);
  let suelto = orden.map((p) => ({ ...p }));
  let costoOrden = 0;
  let costoSuelto = 0;
  let preguntada = false;
  const pasos: PasoCinta[] = [];
  const foto = (
    fase: PasoCinta["fase"],
    k: number,
    texto: string,
    extra: Partial<PasoCinta> = {},
  ) =>
    pasos.push({
      fase,
      orden,
      suelto,
      ops,
      k,
      nueva: undefined,
      miradasOrden: [],
      miradasSuelto: [],
      costoOrden,
      costoSuelto,
      texto,
      ...extra,
    });
  foto(
    "inicio",
    -1,
    `El mismo array ordenado, dos veces. Arriba, cada valor nuevo va en su sitio. Abajo, va al final.`,
  );
  ops.forEach((op, k) => {
    if (op.tipo === "poner") {
      const lugar = orden.filter((p) => p.v < op.v).length;
      const desplazados = orden.length - lugar;
      if (!preguntada && desplazados >= 2) {
        preguntada = true;
        foto("anuncia", k, `Llega el ${op.v}.`, {
          pregunta: {
            texto: `Llega el ${op.v}. Para dejarlo en su sitio, ¿cuántos valores hay que desplazar?`,
            opciones: [
              ...new Set([desplazados, 1, orden.length + 1].map(String)),
            ],
            respuesta: String(desplazados),
            pista: `Se mueven todos los que son mayores o iguales que ${op.v}.`,
          },
        });
      }
      const nueva = pieza(op.v);
      orden = [...orden.slice(0, lugar), nueva, ...orden.slice(lugar)];
      suelto = [...suelto, nueva];
      costoOrden += desplazados + 1;
      costoSuelto += 1;
      foto(
        "poner",
        k,
        `Llega el ${op.v}. Arriba ${desplazados === 0 ? "no se desplaza nada" : desplazados === 1 ? "se desplaza 1 valor" : `se desplazan ${desplazados} valores`} y se escribe el nuevo: ${desplazados === 0 ? "1 escritura" : `${desplazados + 1} escrituras`}. Abajo, 1 escritura al final.`,
        { nueva: nueva.id },
      );
      return;
    }
    const miradasOrden: number[] = [];
    let lo = 0;
    let hi = orden.length - 1;
    while (lo <= hi) {
      const mid = lo + ((hi - lo) >> 1);
      miradasOrden.push(mid);
      const v = orden[mid]!.v;
      if (v === op.v) break;
      if (v < op.v) lo = mid + 1;
      else hi = mid - 1;
    }
    const hasta = suelto.findIndex((p) => p.v === op.v);
    const miradasSuelto = Array.from(
      { length: hasta < 0 ? suelto.length : hasta + 1 },
      (_, i) => i,
    );
    costoOrden += miradasOrden.length;
    costoSuelto += miradasSuelto.length;
    foto(
      "buscar",
      k,
      `Buscas ${op.v}. Arriba, binaria: ${miradasOrden.length} ${miradasOrden.length === 1 ? "comparación" : "comparaciones"}. Abajo, sin orden, hay que mirar ${miradasSuelto.length}.`,
      { miradasOrden, miradasSuelto },
    );
  });
  foto(
    "fin",
    ops.length,
    `Total: ${costoOrden} arriba y ${costoSuelto} abajo. ${costoOrden < costoSuelto ? "Aquí compensó mantener el orden." : costoSuelto < costoOrden ? "Aquí compensó no mantenerlo." : "Aquí empatan."}`,
  );
  return pasos;
}

export const horas = (pilas: readonly number[], k: number) =>
  pilas.reduce((total, p) => total + Math.ceil(p / k), 0);

export type Variante = "correcta" | "hi-menos-uno" | "lo-sin-uno" | "suma";

export interface PasoPrimero extends PasoDeEscena {
  fase:
    "inicio" | "mid" | "consulta" | "hi" | "lo" | "fin" | "atasco" | "desborde";
  base: readonly [number, number];
  lo: number;
  hi: number;
  mid: number | undefined;
  si: boolean | undefined;
  consultas: readonly (readonly [number, boolean])[];
  cumple: { hi: boolean; bajoLo: boolean };
  acierta: boolean | undefined;
}

export interface Busqueda {
  lo: number;
  hi: number;
  predicado: (k: number) => boolean;
  decir: (k: number) => string;
  variante?: Variante;
  preguntarEn?: readonly number[];
  cierre?: (lo: number, consultas: number) => string;
}

const INT32_MAX = 2147483647;
const REVISAR_TODO = 4096;

export function trazarPrimero(b: Busqueda): PasoPrimero[] {
  const { predicado, decir, variante = "correcta", preguntarEn = [] } = b;
  const base = [b.lo, b.hi] as const;
  let { lo, hi } = b;
  const consultas: (readonly [number, boolean])[] = [];
  const pasos: PasoPrimero[] = [];
  const memo = new Map<number, boolean>();
  const pedir = (k: number) => {
    const guardado = memo.get(k);
    if (guardado !== undefined) return guardado;
    const si = predicado(k);
    memo.set(k, si);
    return si;
  };
  const bajoLo = () => {
    if (lo === base[0]) return true;
    if (lo - base[0] > REVISAR_TODO) return !pedir(lo - 1);
    for (let k = base[0]; k < lo; k += 1) if (pedir(k)) return false;
    return true;
  };
  const foto = (
    fase: PasoPrimero["fase"],
    texto: string,
    extra: Partial<PasoPrimero> = {},
  ) =>
    pasos.push({
      fase,
      base,
      lo,
      hi,
      mid: undefined,
      si: undefined,
      consultas: [...consultas],
      cumple: { hi: pedir(hi), bajoLo: bajoLo() },
      acierta: undefined,
      texto,
      ...extra,
    });
  foto(
    "inicio",
    `Candidatos de ${cifra(lo)} a ${cifra(hi)}. Nadie conoce su tira: cada casilla se calcula al preguntar.`,
  );
  let vuelta = 0;
  while (lo < hi && vuelta < 200) {
    vuelta += 1;
    const mid =
      variante === "suma"
        ? Math.trunc(((lo + hi) | 0) / 2)
        : lo + Math.floor((hi - lo) / 2);
    if (mid < lo) {
      foto(
        "desborde",
        `lo + hi vale ${cifra(lo + hi)}, más que ${cifra(INT32_MAX)}, el mayor entero de 32 bits. La suma da la vuelta y mid queda en ${cifra(mid)}: no es un candidato.`,
        { mid },
      );
      return pasos;
    }
    foto(
      "mid",
      variante === "suma"
        ? `lo = ${cifra(lo)}, hi = ${cifra(hi)}. Con la suma: mid = (lo + hi) / 2 = ${cifra(mid)}.`
        : `lo = ${cifra(lo)}, hi = ${cifra(hi)}. El centro es mid = ${cifra(lo)} + (${cifra(hi)} − ${cifra(lo)}) / 2 = ${cifra(mid)}.`,
      { mid },
    );
    const si = pedir(mid);
    consultas.push([mid, si]);
    const nuevoHi = variante === "hi-menos-uno" ? mid - 1 : mid;
    const nuevoLo = variante === "lo-sin-uno" ? mid : mid + 1;
    foto("consulta", `${decir(mid)}: ${si ? "sí" : "no"}.`, {
      mid,
      si,
      ...(preguntarEn.includes(vuelta)
        ? {
            pregunta: {
              texto: `${decir(mid)}: ${si ? "sí" : "no"}. ¿Qué línea toca ahora?`,
              opciones: si
                ? [`hi ← ${cifra(mid)}`, `hi ← ${cifra(mid - 1)}`]
                : [`lo ← ${cifra(mid)}`, `lo ← ${cifra(mid + 1)}`],
              respuesta: si ? `hi ← ${cifra(mid)}` : `lo ← ${cifra(mid + 1)}`,
              pista: si
                ? `${cifra(mid)} dijo sí: puede ser la respuesta, y no se puede tirar.`
                : `${cifra(mid)} dijo no: ya no es candidato, y todo lo de abajo tampoco.`,
            },
          }
        : {}),
    });
    if (si) {
      hi = nuevoHi;
      foto(
        "hi",
        variante === "hi-menos-uno"
          ? `hi ← ${cifra(hi)}. Se tiró ${cifra(mid)}, que dijo sí y podía ser la respuesta.`
          : `Sí: ${cifra(mid)} puede ser la respuesta y lo de arriba sobra. hi ← ${cifra(hi)}.`,
        { mid, si },
      );
    } else {
      const atasco = nuevoLo === lo;
      lo = nuevoLo;
      if (atasco) {
        foto(
          "atasco",
          `lo ← ${cifra(mid)} no cambia nada: lo sigue en ${cifra(lo)} y hi en ${cifra(hi)}. La siguiente vuelta será igual, y la otra. El bucle no termina.`,
          { mid, si },
        );
        return pasos;
      }
      foto(
        "lo",
        `No: ${cifra(mid)} y todo lo de abajo fallan. lo ← ${cifra(lo)}.`,
        { mid, si },
      );
    }
  }
  const respuesta = lo;
  const acierta =
    pedir(respuesta) && (respuesta === base[0] || !pedir(respuesta - 1));
  const n = consultas.length;
  foto(
    "fin",
    b.cierre?.(respuesta, n) ??
      (acierta
        ? `lo = hi = ${cifra(respuesta)}. La respuesta es ${cifra(respuesta)}, tras ${n} ${n === 1 ? "consulta" : "consultas"} de ${cifra(base[1] - base[0] + 1)} candidatos.`
        : `El bucle acaba y devuelve ${cifra(respuesta)}. ${decir(respuesta)}: ${pedir(respuesta) ? "sí, pero no es el primero" : "no alcanza"}.`),
    { acierta },
  );
  return pasos;
}

function busquedaPilas(
  pilas: readonly number[],
  limite: number,
): Pick<Busqueda, "lo" | "hi" | "predicado" | "decir"> {
  return {
    lo: 1,
    hi: Math.max(...pilas),
    predicado: (k) => horas(pilas, k) <= limite,
    decir: (k) => `horas(${cifra(k)}) = ${cifra(horas(pilas, k))} ≤ ${limite}`,
  };
}

export function trazarPilas(
  pilas: readonly number[],
  limite: number,
  variante: Variante = "correcta",
) {
  return trazarPrimero({
    ...busquedaPilas(pilas, limite),
    variante,
    preguntarEn: variante === "correcta" ? [1, 2] : [],
  });
}

export function trazarTira(
  pilas: readonly number[],
  limite: number,
): PasoPrimero[] {
  const { lo, hi, predicado } = busquedaPilas(pilas, limite);
  const consultas: (readonly [number, boolean])[] = [];
  const pasos: PasoPrimero[] = [];
  for (let k = lo; k <= hi; k += 1) {
    const si = predicado(k);
    const primerSi = si && !consultas.at(-1)?.[1] && k < hi;
    consultas.push([k, si]);
    pasos.push({
      fase: "consulta",
      base: [lo, hi],
      lo,
      hi,
      mid: k,
      si,
      consultas: [...consultas],
      cumple: { hi: true, bajoLo: true },
      acierta: undefined,
      texto: `A ${k} ${k === 1 ? "caja" : "cajas"} por hora tarda ${horas(pilas, k)} horas: ${si ? `alcanza, porque ${limite} horas bastan` : `no alcanza, porque solo hay ${limite}`}.`,
      ...(primerSi
        ? {
            pregunta: {
              texto: `Con ${k} ya alcanza: ${horas(pilas, k)} horas. ¿Puede ser que con ${k + 1} deje de alcanzar?`,
              opciones: ["Sí", "No"],
              respuesta: "No",
              pista: "Ir más rápido nunca tarda más.",
            },
          }
        : {}),
    });
  }
  return pasos;
}

export interface PasoPrueba extends PasoPrimero {
  parte: "Inicio" | "Conservación" | "Salida" | "Terminación";
  anchos: readonly number[];
}

export function trazarPrueba(
  pilas: readonly number[],
  limite: number,
): PasoPrueba[] {
  const run = trazarPilas(pilas, limite).map((p) => {
    const { pregunta: _, ...limpio } = p;
    return limpio;
  });
  const inicio = run[0]!;
  const fin = run.at(-1)!;
  const anchos = run
    .filter((p) => p.fase === "inicio" || p.fase === "hi" || p.fase === "lo")
    .map((p) => p.hi - p.lo);
  const sube = run.find((p) => p.fase === "hi");
  const baja = run.find((p) => p.fase === "lo");
  const pasos: PasoPrueba[] = [
    {
      ...inicio,
      parte: "Inicio",
      anchos,
      texto: `Inicio. hi = ${cifra(inicio.hi)} es la pila mayor: a esa velocidad cada pila tarda 1 hora, y sí alcanza. Por debajo de lo = 1 no hay candidatos.`,
    },
    {
      ...(sube ?? inicio),
      parte: "Conservación",
      anchos,
      si: sube ? true : undefined,
      texto: sube
        ? `Conservación, si dice sí. ${cifra(sube.mid!)} alcanza y hi pasó a ser él. La primera mitad de la frase sigue cierta, y por eso es hi ← mid y no mid − 1: ${cifra(sube.mid!)} puede ser la respuesta.`
        : "Conservación, si dice sí: con estos datos ninguna consulta dijo sí. Prueba otras pilas.",
    },
    {
      ...(baja ?? inicio),
      parte: "Conservación",
      anchos,
      si: baja ? false : undefined,
      texto: baja
        ? `Conservación, si dice no. ${cifra(baja.mid!)} no alcanza y, por la tira de no seguida de sí, todo lo anterior tampoco. lo ← mid + 1 es seguro.`
        : "Conservación, si dice no: con estos datos ninguna consulta dijo no. Prueba otras pilas.",
    },
    {
      ...fin,
      parte: "Salida",
      anchos,
      texto: `Salida. lo = hi = ${cifra(fin.lo)}: ese punto dice sí y todo lo de abajo dice no. Es el primer sí.`,
    },
    {
      ...fin,
      parte: "Terminación",
      anchos,
      texto: `Terminación. hi − lo vale ${anchos.map(cifra).join(", ")}: baja siempre. mid se redondea hacia abajo, así que es menor que hi, y las dos ramas estrechan el intervalo.`,
    },
  ];
  return pasos;
}

export type IdPredicado = "menor" | "par" | "igual";

export const PREDICADOS: {
  id: IdPredicado;
  nombre: (limite: number) => string;
  vale: (h: number, limite: number) => boolean;
}[] = [
  {
    id: "menor",
    nombre: (l) => `horas(k) ≤ ${l}`,
    vale: (h, l) => h <= l,
  },
  { id: "par", nombre: () => "horas(k) es par", vale: (h) => h % 2 === 0 },
  {
    id: "igual",
    nombre: (l) => `horas(k) = ${l}`,
    vale: (h, l) => h === l,
  },
];

export interface PasoMonotonia extends PasoPrimero {
  tira: readonly boolean[];
  cambios: number;
  primeroReal: number | undefined;
}

export function trazarMonotonia(
  pilas: readonly number[],
  limite: number,
  id: IdPredicado,
): PasoMonotonia[] {
  const def = PREDICADOS.find((p) => p.id === id)!;
  const predicado = (k: number) => def.vale(horas(pilas, k), limite);
  const lo = 1;
  const hi = Math.max(...pilas);
  const tira = Array.from({ length: hi }, (_, i) => predicado(i + lo));
  const cambios = tira.filter((v, i) => i > 0 && v !== tira[i - 1]).length;
  const primero = tira.indexOf(true);
  const primeroReal = primero < 0 ? undefined : primero + lo;
  const run = trazarPrimero({
    lo,
    hi,
    predicado,
    decir: (k) => `horas(${k}) = ${horas(pilas, k)}`,
  });
  const fin = run.at(-1)!;
  const veredicto = () => {
    if (cambios === 1 && tira[0] === false)
      return `La tira cambia una sola vez: la búsqueda devuelve ${fin.lo}, el primer sí.`;
    if (primeroReal === undefined)
      return `Ninguna velocidad cumple la condición, y la búsqueda devuelve ${fin.lo} de todos modos: un valor sin sentido.`;
    if (primeroReal !== fin.lo)
      return `La búsqueda devuelve ${fin.lo}, y el primer sí estaba en ${primeroReal}: lo descartó a ciegas.`;
    return `Devuelve ${fin.lo} y acertó por suerte: la tira cambia ${cambios} veces y descartó a ciegas. Prueba otras pilas.`;
  };
  return run.map((p, k) => ({
    ...p,
    tira,
    cambios,
    primeroReal,
    ...(k === run.length - 1 ? { texto: veredicto() } : {}),
  }));
}

export function reparto(pesos: readonly number[], capacidad: number) {
  const dias: number[][] = [[]];
  let carga = 0;
  for (const p of pesos) {
    if (carga + p > capacidad) {
      dias.push([]);
      carga = 0;
    }
    dias.at(-1)!.push(p);
    carga += p;
  }
  return dias;
}

export function trazarCamion(pesos: readonly number[], dias: number) {
  const vale = (c: number) => reparto(pesos, c).length;
  return trazarPrimero({
    lo: Math.max(...pesos),
    hi: pesos.reduce((s, p) => s + p, 0),
    predicado: (c) => vale(c) <= dias,
    decir: (c) =>
      `capacidad ${c}: ${vale(c)} ${vale(c) === 1 ? "día" : "días"}, ≤ ${dias}`,
    preguntarEn: [3],
    cierre: (c, n) =>
      `La capacidad mínima es ${c}, tras ${n} ${n === 1 ? "consulta" : "consultas"}. Cada una fue una pasada por los paquetes.`,
  });
}

export function trazarRaiz(limite: number) {
  return trazarPrimero({
    lo: 0,
    hi: limite + 1,
    predicado: (x) => x * x > limite,
    decir: (x) => `${cifra(x)}² = ${cifra(x * x)} > ${cifra(limite)}`,
    cierre: (x, n) =>
      `lo = ${cifra(x)} es el primer x cuyo cuadrado se pasa, tras ${n} consultas. Lo pedido era el mayor que cabe: ${cifra(x - 1)}, el anterior.`,
  });
}

export function trazarBisect(commits: number, roto: number) {
  return trazarPrimero({
    lo: 1,
    hi: commits,
    predicado: (c) => c >= roto,
    decir: (c) => `el commit ${cifra(c)} falla`,
    cierre: (c, n) =>
      `El commit ${cifra(c)} lo rompió. Compilaste y probaste ${n} veces de ${cifra(commits)}.`,
  });
}

export function medirConsultas(candidatos: number) {
  const lo = 1;
  let hi = candidatos;
  let consultas = 0;
  while (lo < hi) {
    hi = lo + Math.floor((hi - lo) / 2);
    consultas += 1;
  }
  return consultas;
}

export function medirUnaPorUna(candidatos: number) {
  let preguntas = 0;
  let si = false;
  for (let k = 1; !si; k += 1) {
    preguntas += 1;
    si = k === candidatos;
  }
  return preguntas;
}

export const TOPE_UNA_POR_UNA = 10_000_000;

export interface PasoConsultas extends PasoDeEscena {
  n: number;
  R: number;
  consultas: number;
  unaPorUna: number | null;
  total: number;
  filas: readonly {
    R: number;
    consultas: number;
    unaPorUna: number | null;
  }[];
  k: number;
}

export function trazarConsultas(n: number, R: number): PasoConsultas[] {
  const marcas: number[] = [];
  for (let m = 10; m < R; m *= 10) marcas.push(m);
  marcas.push(R);
  const filas = marcas.map((m) => ({
    R: m,
    consultas: medirConsultas(m),
    unaPorUna: m <= TOPE_UNA_POR_UNA ? medirUnaPorUna(m) : null,
  }));
  return filas.map((f, k) => ({
    ...f,
    n,
    filas,
    k,
    total: f.consultas * n,
    texto:
      f.unaPorUna === null
        ? `${cifra(f.R)} candidatos: ${f.consultas} consultas. Una por una serían hasta ${cifra(f.R)}: ese bucle ya no lo corremos aquí.`
        : `${cifra(f.R)} candidatos: ${f.consultas} consultas contra ${cifra(f.unaPorUna)} una por una.`,
  }));
}
