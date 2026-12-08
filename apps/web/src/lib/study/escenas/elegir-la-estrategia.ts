import type { PasoDeEscena } from "./alg-pregunta";
import { conMiles } from "./vuelta-atras";
import {
  chocan,
  compatibles,
  exactoMonedas,
  nombres,
  vorazMonedas,
  type Pedido,
} from "./voraces";

export interface Reserva extends Pedido {
  pago: number;
}

export const reservasDe = (
  filas: readonly (readonly [number, number, number])[],
) =>
  filas.map(([inicio, fin, pago], k): Reserva => ({
    id: String.fromCharCode(65 + k),
    inicio,
    fin,
    pago,
  }));

export const RESERVAS = reservasDe([
  [1, 4, 3],
  [3, 5, 5],
  [0, 6, 8],
  [5, 7, 4],
  [4, 9, 7],
  [7, 10, 3],
]);

export const textoReservas = (rs: readonly Reserva[]) =>
  rs.map((r) => `${r.inicio}-${r.fin}:${r.pago}`).join(", ");

export const HORA_FIN = 24;
export const RESERVAS_MAX = 10;
const PAGO_MAX = 99;

export type LecturaReservas =
  { ok: true; reservas: Reserva[] } | { ok: false; error: string };

export function leerReservas(texto: string): LecturaReservas {
  const trozos = texto
    .replaceAll(/[–—−]/g, "-")
    .split(/[\s,;]+/)
    .filter(Boolean);
  if (trozos.length < 2)
    return { ok: false, error: "Escribe al menos 2 reservas: 1-4:3, 3-5:5." };
  if (trozos.length > RESERVAS_MAX)
    return { ok: false, error: `Caben hasta ${RESERVAS_MAX} reservas.` };
  const filas: [number, number, number][] = [];
  for (const t of trozos) {
    const m = /^(\d+)-(\d+):(\d+)$/.exec(t);
    if (!m)
      return {
        ok: false,
        error: `Cada reserva es inicio-fin:pago: «${t}» no lo es.`,
      };
    const [inicio, fin, pago] = [Number(m[1]), Number(m[2]), Number(m[3])];
    if (fin > HORA_FIN)
      return { ok: false, error: `Usa horas de 0 a ${HORA_FIN}: «${t}».` };
    if (inicio >= fin)
      return { ok: false, error: `«${t}» termina antes de empezar.` };
    if (pago < 1 || pago > PAGO_MAX)
      return { ok: false, error: `El pago va de 1 a ${PAGO_MAX}: «${t}».` };
    filas.push([inicio, fin, pago]);
  }
  return { ok: true, reservas: reservasDe(filas) };
}

export const porFin = (rs: readonly Reserva[]) =>
  [...rs].sort((a, b) => a.fin - b.fin || a.inicio - b.inicio);

const pagoDe = (rs: readonly Reserva[], ids: readonly string[]) =>
  rs.reduce((s, r) => (ids.includes(r.id) ? s + r.pago : s), 0);

export function mejorReservas(rs: readonly Reserva[]) {
  const n = rs.length;
  let pago = 0;
  let ids: string[] = [];
  for (let mascara = 0; mascara < 2 ** n; mascara += 1) {
    const dentro = rs.filter((_, k) => mascara & (1 << k));
    const total = dentro.reduce((s, r) => s + r.pago, 0);
    if (total <= pago || !compatibles(dentro)) continue;
    pago = total;
    ids = porFin(dentro).map((r) => r.id);
  }
  return { pago, ids, revisados: 2 ** n };
}

export type Estrategia = "fin" | "pago" | "hora" | "mitad" | "tabla" | "ramas";

export const ESTRATEGIAS: Record<
  Estrategia,
  { nombre: string; corto: string }
> = {
  fin: { nombre: "Voraz: la que termina antes", corto: "Termina antes" },
  pago: { nombre: "Voraz: la que más paga", corto: "Más paga" },
  hora: { nombre: "Voraz: la que más paga por hora", corto: "Pago por hora" },
  mitad: { nombre: "Divide y vencerás: partir en dos", corto: "Partir en dos" },
  tabla: { nombre: "Programación dinámica: una tabla", corto: "Una tabla" },
  ramas: { nombre: "Vuelta atrás: todas las ramas", corto: "Todas las ramas" },
};

export type FaseBanco =
  | "espera"
  | "ordena"
  | "mira"
  | "parte"
  | "junta"
  | "explora"
  | "mejora"
  | "busca"
  | "escribe"
  | "vuelve"
  | "contraste"
  | "fin";

export interface PasoBanco extends PasoDeEscena {
  fase: FaseBanco;
  filas: readonly Reserva[];
  orden?: readonly string[];
  dentro: readonly string[];
  fuera: readonly string[];
  mira?: string;
  contra?: string;
  mejor?: readonly (number | undefined)[];
  p?: readonly (number | undefined)[];
  salto?: { i: number; p: number };
  no?: number;
  si?: string;
  mejorIds?: readonly string[];
  ops: number;
  pago: number;
}

function cronica(rs: readonly Reserva[]) {
  const filas = porFin(rs);
  const pasos: PasoBanco[] = [];
  const s = { dentro: [] as string[], fuera: [] as string[], ops: 0 };
  const foto = (
    fase: FaseBanco,
    texto: string,
    extra: Partial<PasoBanco> = {},
  ) =>
    pasos.push({
      fase,
      texto,
      filas,
      dentro: [...s.dentro],
      fuera: [...s.fuera],
      ops: s.ops,
      pago: pagoDe(rs, s.dentro),
      ...extra,
    });
  return { filas, pasos, s, foto };
}

const ORDENES: Record<
  "fin" | "pago" | "hora",
  { cmp: (a: Reserva, b: Reserva) => number; frase: string }
> = {
  fin: {
    cmp: (a, b) => a.fin - b.fin || a.inicio - b.inicio,
    frase: "de la que termina antes a la que termina después",
  },
  pago: {
    cmp: (a, b) => b.pago - a.pago || a.fin - b.fin,
    frase: "de la que más paga a la que menos",
  },
  hora: {
    cmp: (a, b) =>
      b.pago / (b.fin - b.inicio) - a.pago / (a.fin - a.inicio) ||
      a.fin - b.fin,
    frase: "de la que más paga por hora a la que menos",
  },
};

function trazarVoraz(e: "fin" | "pago" | "hora", rs: readonly Reserva[]) {
  const { filas, pasos, s, foto } = cronica(rs);
  const { cmp, frase } = ORDENES[e];
  const orden = [...filas].sort((a, b) => {
    s.ops += 1;
    return cmp(a, b);
  });
  foto(
    "ordena",
    `Ordena ${frase}: ${orden.map((r) => r.id).join(", ")}. Luego toma cada una si cabe, sin volver atrás.`,
  );
  for (const r of orden) {
    let contra: string | undefined;
    for (const id of s.dentro) {
      s.ops += 1;
      if (
        chocan(
          r,
          filas.find((f) => f.id === id)!,
        )
      ) {
        contra = id;
        break;
      }
    }
    if (contra) s.fuera.push(r.id);
    else s.dentro.push(r.id);
    foto(
      "mira",
      contra
        ? `${r.id} choca con ${contra}: queda fuera para siempre.`
        : `${r.id} cabe: entra y suma ${r.pago}.`,
      { mira: r.id, ...(contra ? { contra } : {}) },
    );
  }
  foto(
    "fin",
    `La regla acaba con ${nombres(s.dentro)}: gana ${pagoDe(rs, s.dentro)}.`,
  );
  return pasos.map((p) => ({ ...p, orden: orden.map((r) => r.id) }));
}

function trazarMitad(rs: readonly Reserva[]) {
  const { filas, pasos, s, foto } = cronica(rs);
  const porInicio = [...filas].sort((a, b) => {
    s.ops += 1;
    return a.inicio - b.inicio || a.fin - b.fin;
  });
  foto(
    "parte",
    `Ordena por inicio y parte la lista por la mitad, una y otra vez. Cada trozo se resuelve sin mirar al otro.`,
  );
  const resolver = (lista: readonly Reserva[]): Reserva[] => {
    if (lista.length === 1) return [lista[0]!];
    const m = Math.floor(lista.length / 2);
    const izq = resolver(lista.slice(0, m));
    const der = resolver(lista.slice(m));
    const suma = (l: readonly Reserva[]) => l.reduce((t, r) => t + r.pago, 0);
    const [base, otra] = suma(izq) >= suma(der) ? [izq, der] : [der, izq];
    const junta = [...base];
    const caen: string[] = [];
    for (const r of otra) {
      const choca = junta.some((d) => {
        s.ops += 1;
        return chocan(r, d);
      });
      if (choca) caen.push(r.id);
      else junta.push(r);
    }
    s.dentro = junta.map((r) => r.id);
    s.fuera = caen;
    foto(
      "junta",
      caen.length
        ? `Junta ${nombres(izq.map((r) => r.id))} con ${nombres(der.map((r) => r.id))}: chocan, y cae ${nombres(caen)}. Los trozos no eran independientes.`
        : `Junta ${nombres(izq.map((r) => r.id))} con ${nombres(der.map((r) => r.id))}: no chocan.`,
    );
    return junta;
  };
  const final = resolver(porInicio);
  s.dentro = porFin(final).map((r) => r.id);
  foto("fin", `Queda ${nombres(s.dentro)}: gana ${pagoDe(rs, s.dentro)}.`);
  return pasos;
}

function trazarTabla(rs: readonly Reserva[], preguntar = false) {
  const { filas, pasos, s, foto } = cronica(rs);
  const n = filas.length;
  const mejor: (number | undefined)[] = Array.from({ length: n + 1 });
  const p: (number | undefined)[] = Array.from({ length: n + 1 });
  mejor[0] = 0;
  s.ops += n;
  foto(
    "ordena",
    "Con las reservas por hora de fin, cada fila dice lo mejor que se gana con las reservas hasta esa. Empieza en mejor[0] = 0: sin reservas no se gana nada.",
    { mejor: [...mejor], p: [...p] },
  );
  const conP = filas.findIndex((r, k) =>
    filas.slice(0, k).some((o) => o.fin <= r.inicio),
  );
  for (let i = 1; i <= n; i += 1) {
    const r = filas[i - 1]!;
    let lo = 0;
    let hi = i - 1;
    while (lo < hi) {
      const m = Math.ceil((lo + hi) / 2);
      s.ops += 1;
      if (filas[m - 1]!.fin <= r.inicio) lo = m;
      else hi = m - 1;
    }
    p[i] = lo;
    const no = mejor[i - 1]!;
    const si = r.pago + mejor[lo]!;
    const cuenta = `${r.pago} + ${mejor[lo]} = ${si}`;
    s.ops += 1;
    const opciones = [...new Set([no, si])].sort((a, b) => a - b).map(String);
    const preguntaP: Partial<PasoBanco> =
      preguntar && i - 1 === conP
        ? {
            pregunta: {
              texto: `¿Cuál es la última reserva, en la tabla, que termina antes de que empiece ${r.id} (a las ${r.inicio})?`,
              opciones: filas.slice(0, i - 1).map((o) => o.id),
              respuesta: filas[lo - 1]!.id,
              pista:
                "Mira dónde termina cada una: solo valen las que acaban a tiempo, y de esas la última.",
            },
          }
        : {};
    const preguntaM =
      preguntar && i === n && opciones.length > 1
        ? {
            pregunta: {
              texto: `Última fila. Sin aceptar ${r.id} ganas ${no}; aceptándola, ${cuenta}. ¿Cuánto vale mejor[${i}]?`,
              opciones,
              respuesta: String(Math.max(no, si)),
              pista: "La fila guarda la mejor de las dos opciones.",
            },
          }
        : {};
    foto(
      "busca",
      lo === 0
        ? `${r.id} empieza a las ${r.inicio}: ninguna reserva anterior termina a tiempo, así que p = 0.`
        : `${r.id} empieza a las ${r.inicio}: la última que termina a tiempo es ${filas[lo - 1]!.id}, así que p = ${lo}.`,
      {
        mira: r.id,
        mejor: [...mejor],
        p: preguntaP.pregunta
          ? p.map((v, k) => (k === i ? undefined : v))
          : [...p],
        salto: { i, p: lo },
        no,
        si: cuenta,
        ...preguntaP,
        ...preguntaM,
      },
    );
    mejor[i] = Math.max(no, si);
    foto(
      "escribe",
      si > no
        ? `Aceptar ${r.id} da ${cuenta}, más que ${no}: mejor[${i}] = ${si}.`
        : `Aceptar ${r.id} da ${si} y no aceptarla da ${no}: mejor[${i}] = ${no}.`,
      {
        mira: r.id,
        mejor: [...mejor],
        p: [...p],
        salto: { i, p: lo },
        no,
        si: cuenta,
      },
    );
  }
  let i = n;
  const elegidas: string[] = [];
  while (i > 0) {
    s.ops += 1;
    if (mejor[i] === mejor[i - 1]) i -= 1;
    else {
      const r = filas[i - 1]!;
      elegidas.unshift(r.id);
      s.dentro = [...elegidas];
      foto(
        "vuelve",
        `De vuelta desde el final: mejor[${i}] cambió respecto a la fila anterior, así que ${r.id} se aceptó. Salta a la fila ${p[i]}.`,
        { mira: r.id, mejor: [...mejor], p: [...p] },
      );
      i = p[i]!;
    }
  }
  foto(
    "fin",
    `La respuesta es ${mejor[n]}: ${nombres(elegidas)}. Son ${n} filas, y cada búsqueda de p parte el tramo por la mitad.`,
    { mejor: [...mejor], p: [...p] },
  );
  return pasos;
}

function trazarRamas(rs: readonly Reserva[]) {
  const { filas, pasos, s, foto } = cronica(rs);
  foto(
    "explora",
    "Decide reserva por reserva: dentro o fuera. Si dentro choca con algo, corta esa rama. Solo se fotografían las ramas que mejoran.",
  );
  let hojas = 0;
  let mejor = -1;
  const camino: Reserva[] = [];
  const recorrer = (k: number) => {
    s.ops += 1;
    if (k === filas.length) {
      hojas += 1;
      const total = camino.reduce((t, r) => t + r.pago, 0);
      if (total > mejor) {
        mejor = total;
        s.dentro = camino.map((r) => r.id);
        foto(
          "mejora",
          `Rama ${hojas}: ${nombres(s.dentro)} gana ${total}, lo mejor hasta ahora.`,
        );
      }
      return;
    }
    const r = filas[k]!;
    const cabe = camino.every((d) => {
      s.ops += 1;
      return !chocan(r, d);
    });
    if (cabe) {
      camino.push(r);
      recorrer(k + 1);
      camino.pop();
    }
    recorrer(k + 1);
  };
  recorrer(0);
  foto(
    "fin",
    `Recorrió ${hojas} ramas enteras. La mejor fue ${nombres(s.dentro)}: gana ${mejor}.`,
  );
  return pasos;
}

export function trazarEstrategia(
  e: Estrategia,
  rs: readonly Reserva[],
  preguntar = false,
): PasoBanco[] {
  if (e === "tabla") return trazarTabla(rs, preguntar);
  if (e === "mitad") return trazarMitad(rs);
  if (e === "ramas") return trazarRamas(rs);
  return trazarVoraz(e, rs);
}

export function correr(e: Estrategia, rs: readonly Reserva[]) {
  const ultimo = trazarEstrategia(e, rs).at(-1)!;
  return { ids: ultimo.dentro, pago: ultimo.pago, ops: ultimo.ops };
}

export function pasoEspera(rs: readonly Reserva[]): PasoBanco[] {
  return [
    {
      fase: "espera",
      filas: porFin(rs),
      dentro: [],
      fuera: [],
      ops: 0,
      pago: 0,
      texto:
        "Son los pedidos de una sala. No se pueden atender dos a la vez, y cada uno paga distinto. Elige una estrategia y córrela.",
    },
  ];
}

export function trazarRegla(rs: readonly Reserva[]): PasoBanco[] {
  const pasos = trazarEstrategia("fin", rs);
  const ultimo = pasos.at(-1)!;
  const mejor = mejorReservas(rs);
  const falla = mejor.pago > ultimo.pago;
  const base = { ...ultimo, mejorIds: mejor.ids };
  const contraste: PasoBanco[] = [
    {
      ...base,
      fase: "contraste",
      texto: falla
        ? `Otra selección gana más: ${nombres(mejor.ids)} da ${mejor.pago}, y la regla dio ${ultimo.pago}. Probar todos los subconjuntos lo confirma.`
        : `Aquí la regla acertó: probar todos los subconjuntos no da más de ${mejor.pago}. Una entrada no demuestra nada: prueba otra.`,
      pregunta: {
        texto: `La regla ganó ${ultimo.pago}. ¿Existe una selección que gane más?`,
        opciones: ["Sí", "No"],
        respuesta: falla ? "Sí" : "No",
        pista: "Busca una reserva que la regla dejó fuera y que pague mucho.",
      },
    },
  ];
  const primera = ultimo.dentro[0]!;
  const suya = mejor.ids[0];
  if (falla && suya && suya !== primera) {
    const filas = ultimo.filas;
    const cambio = mejor.ids.map((id) => (id === suya ? primera : id));
    const pago = pagoDe(filas, cambio);
    if (pago < mejor.pago)
      contraste.push({
        ...base,
        fase: "contraste",
        dentro: cambio,
        pago,
        mira: primera,
        texto: `El intercambio que probaba la regla: en la mejor selección, cambia ${suya} por ${primera}, que termina antes. Sigue cabiendo, pero el pago baja de ${mejor.pago} a ${pago}. La elección ya no es segura.`,
      });
  }
  return [...pasos, ...contraste];
}

function azar(semilla: number) {
  let x = semilla >>> 0;
  return (tope: number) => {
    x = (x + 0x6d2b79f5) >>> 0;
    let t = Math.imul(x ^ (x >>> 15), 1 | x);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) % tope;
  };
}

type Azar = ReturnType<typeof azar>;

function reservasAlAzar(r: Azar, n: number, conPago: boolean) {
  return reservasDe(
    Array.from({ length: n }, () => {
      const inicio = r(10);
      return [inicio, inicio + 1 + r(5), conPago ? 1 + r(9) : 1] as const;
    }),
  );
}

export const ENTRADAS_ORACULO = 2000;
export const MARCAS_ORACULO = 100;
const FALLOS_VISTOS = 3;

export interface PasoOraculo extends PasoBanco {
  probadas: number;
  fallos: number;
  marcas: readonly boolean[];
}

export type Candidata = "fin" | "pago" | "hora" | "tabla";

export function trazarOraculo(
  e: Candidata,
  semilla = 2026,
  total = ENTRADAS_ORACULO,
): PasoOraculo[] {
  const r = azar(semilla);
  const fallidas: {
    k: number;
    rs: Reserva[];
    pago: number;
    mejor: number;
    mejorIds: string[];
    ids: readonly string[];
  }[] = [];
  const marcas: boolean[] = [];
  let fallos = 0;
  for (let k = 0; k < total; k += 1) {
    const rs = reservasAlAzar(r, 6, true);
    const suya = correr(e, rs);
    const mejor = mejorReservas(rs);
    const falla = suya.pago < mejor.pago;
    if (k < MARCAS_ORACULO) marcas.push(falla);
    if (!falla) continue;
    fallos += 1;
    if (fallidas.length < FALLOS_VISTOS)
      fallidas.push({
        k,
        rs,
        pago: suya.pago,
        mejor: mejor.pago,
        mejorIds: mejor.ids,
        ids: suya.ids,
      });
  }
  const nombre = ESTRATEGIAS[e].nombre;
  const base = {
    fase: "espera" as const,
    ops: 0,
    pago: 0,
    dentro: [],
    fuera: [],
    filas: [],
  };
  const pasos: PasoOraculo[] = [
    {
      ...base,
      probadas: 0,
      fallos: 0,
      marcas: [],
      texto: `Cada casilla es una entrada al azar de 6 reservas. ${nombre} se compara con la fuerza bruta, que prueba todos los subconjuntos.`,
      pregunta: {
        texto: `¿Caerá ${nombre} en alguna de ${conMiles(total)} entradas?`,
        opciones: ["Sí", "No"],
        respuesta: fallos > 0 ? "Sí" : "No",
        pista:
          fallos > 0
            ? "Piensa en una reserva que estorbe a dos que juntas pagan más."
            : "Esta estrategia no depende de una regla: revisa lo que guarda cada fila.",
      },
    },
  ];
  fallidas.forEach((f, q) => {
    const filas = porFin(f.rs);
    pasos.push({
      ...base,
      fase: "contraste",
      filas,
      dentro: [...f.ids],
      fuera: [],
      mejorIds: f.mejorIds,
      pago: f.pago,
      probadas: f.k + 1,
      fallos: q + 1,
      marcas: marcas.slice(0, Math.min(f.k + 1, MARCAS_ORACULO)),
      texto: `Entrada ${conMiles(f.k + 1)}: la regla gana ${f.pago} y la fuerza bruta ${f.mejor}. Un contraejemplo real, encontrado solo.`,
    });
  });
  pasos.push({
    ...base,
    fase: "fin",
    filas: pasos.at(-1)!.filas,
    dentro: pasos.at(-1)!.dentro,
    fuera: [],
    ...(pasos.at(-1)!.mejorIds ? { mejorIds: pasos.at(-1)!.mejorIds! } : {}),
    probadas: total,
    fallos,
    marcas,
    texto: fallos
      ? `Falló en ${conMiles(fallos)} de ${conMiles(total)} entradas. Tardó ${fallidas[0]!.k + 1} en caer.`
      : `Cero fallos en ${conMiles(total)} entradas. No es una demostración, pero ninguna regla falsa suele sobrevivir a esto: ahora toca escribir el invariante.`,
  });
  return pasos;
}

export const OPERACIONES_POR_SEGUNDO = 1e8;
const HOLGURA = 2;

export type IdClase = "2n" | "n3" | "n2" | "nlogn" | "n";

const CLASES: readonly {
  id: IdClase;
  nombre: string;
  uso: string;
  log: (n: number) => number;
}[] = [
  {
    id: "2n",
    nombre: "O(2ⁿ)",
    uso: "vuelta atrás, subconjuntos",
    log: (n) => n * Math.log10(2),
  },
  {
    id: "n3",
    nombre: "O(n³)",
    uso: "tablas de tres índices, Floyd-Warshall",
    log: (n) => 3 * Math.log10(n),
  },
  {
    id: "n2",
    nombre: "O(n²)",
    uso: "tablas de dos índices",
    log: (n) => 2 * Math.log10(n),
  },
  {
    id: "nlogn",
    nombre: "O(n log n)",
    uso: "ordenar, divide y vencerás, heap",
    log: (n) => Math.log10(n * Math.max(1, Math.log2(n))),
  },
  {
    id: "n",
    nombre: "O(n)",
    uso: "una pasada, hash",
    log: (n) => Math.log10(n),
  },
];

const VOLADOS = "⁰¹²³⁴⁵⁶⁷⁸⁹";
const volado = (k: number) =>
  [...String(k)].map((d) => VOLADOS[Number(d)]).join("");

const decimal = (v: number) =>
  v.toLocaleString("es", { maximumFractionDigits: 1 });

export function tiempoDe(log10: number) {
  const log = log10 - Math.log10(OPERACIONES_POR_SEGUNDO);
  if (log > 17.6) return "Más que la edad del universo";
  const s = 10 ** log;
  if (s < 0.001) return "Menos de 1 ms";
  if (s < 1) return `${decimal(s * 1000)} ms`;
  if (s < 60) return `${decimal(s)} s`;
  if (s < 3600) return `${decimal(s / 60)} min`;
  if (s < 86400) return `${decimal(s / 3600)} h`;
  if (s < 31557600) return `${decimal(s / 86400)} días`;
  const anos = s / 31557600;
  return anos < 1e6
    ? `${conMiles(Math.round(anos))} años`
    : `10${volado(Math.floor(Math.log10(anos)))} años`;
}

export interface FilaCosto {
  id: IdClase;
  nombre: string;
  uso: string;
  log10: number;
  ops: string;
  tiempo: string;
  cabe: boolean;
}

export function filasCosto(n: number): FilaCosto[] {
  return CLASES.map((c) => {
    const log10 = c.log(n);
    return {
      id: c.id,
      nombre: c.nombre,
      uso: c.uso,
      log10,
      ops:
        log10 < 6
          ? conMiles(Math.round(10 ** log10))
          : `10${volado(Math.round(log10))}`,
      tiempo: tiempoDe(log10),
      cabe: log10 <= Math.log10(OPERACIONES_POR_SEGUNDO * HOLGURA),
    };
  });
}

export interface PasoPresupuesto extends PasoDeEscena {
  n: number;
  filas: readonly FilaCosto[];
}

const TAMANOS = [20, 500, 10_000, 1_000_000, 10_000_000] as const;

const costoQueCabe = (n: number) =>
  filasCosto(n).find((f) => f.cabe)?.nombre ?? "ninguno";

export function trazarPresupuesto(propio?: number): PasoPresupuesto[] {
  const paso = (n: number, texto: string): PasoPresupuesto => ({
    n,
    filas: filasCosto(n),
    texto,
  });
  if (propio !== undefined)
    return [
      paso(
        propio,
        `Con n = ${conMiles(propio)}, lo más caro que cabe en un segundo es ${costoQueCabe(propio)}.`,
      ),
    ];
  return TAMANOS.map((n) => {
    const p = paso(
      n,
      `Con n = ${conMiles(n)}, lo más caro que cabe en un segundo es ${costoQueCabe(n)}.`,
    );
    return n === 1_000_000
      ? {
          ...p,
          texto: `${p.texto} Una tabla de n por n tardaría ${tiempoDe(12)}: hay que buscar otra cosa, sin escribir una línea.`,
          pregunta: {
            texto:
              "Hay 10⁶ registros. ¿Cabe en un segundo una tabla de n por n?",
            opciones: ["Sí", "No"],
            respuesta: "No",
            pista:
              "La tabla tiene 10⁶ × 10⁶ celdas, y caben 10⁸ operaciones por segundo.",
          },
        }
      : p;
  });
}

export type Salida = "conocido" | "divide" | "voraz" | "dinamica" | "vuelta";

export const SALIDAS: Record<Salida, string> = {
  conocido: "Ya conocido",
  divide: "Divide y vencerás",
  voraz: "Voraz",
  dinamica: "Programación dinámica",
  vuelta: "Vuelta atrás",
};

export const PREGUNTAS = [
  "¿Ya es conocido?",
  "¿Partes independientes?",
  "¿Elección segura?",
  "¿Estado pequeño?",
  "¿Toda la historia?",
] as const;

export const SALIDA_DE: readonly Salida[] = [
  "conocido",
  "divide",
  "voraz",
  "dinamica",
  "vuelta",
];

export const ENTRADAS_EXAMEN = 300;

interface Medida {
  llamadas: number;
  distintos: number;
}

export interface Examen extends Medida {
  fallosPartir: number;
  fallosVoraz: number;
}

export type IdProblema =
  | "sala-numero"
  | "sala-pago"
  | "inversiones"
  | "monedas-comunes"
  | "monedas-raras"
  | "maneras"
  | "colorear"
  | "transbordos";

interface Problema {
  nombre: string;
  enunciado: string;
  conocido?: string;
  regla: string;
  parte: string;
  recordar: string;
  examinar?: () => Examen;
}

function medirSala(rs: readonly Reserva[]): Medida {
  const filas = porFin(rs);
  const p = filas.map(
    (r, k) => filas.slice(0, k).findLastIndex((o) => o.fin <= r.inicio) + 1,
  );
  const vistos = new Set<number>();
  let llamadas = 0;
  const f = (i: number) => {
    llamadas += 1;
    vistos.add(i);
    if (i === 0) return;
    f(i - 1);
    f(p[i - 1]!);
  };
  f(filas.length);
  return { llamadas, distintos: vistos.size };
}

function examenSala(conPago: boolean): Examen {
  const r = azar(conPago ? 41 : 42);
  let fallosPartir = 0;
  let fallosVoraz = 0;
  for (let k = 0; k < ENTRADAS_EXAMEN; k += 1) {
    const rs = reservasAlAzar(r, 6, conPago);
    const mejor = mejorReservas(rs).pago;
    if (correr("mitad", rs).pago < mejor) fallosPartir += 1;
    if (correr("fin", rs).pago < mejor) fallosVoraz += 1;
  }
  return { fallosPartir, fallosVoraz, ...medirSala(RESERVAS) };
}

export function contarInversiones(a: readonly number[]): number {
  if (a.length < 2) return 0;
  const m = Math.floor(a.length / 2);
  const izq = a.slice(0, m);
  const der = a.slice(m);
  const cruzan = izq.reduce((s, x) => s + der.filter((y) => x > y).length, 0);
  return contarInversiones(izq) + contarInversiones(der) + cruzan;
}

const invBruta = (a: readonly number[]) =>
  a.reduce((s, x, i) => s + a.slice(i + 1).filter((y) => x > y).length, 0);

function examenInversiones(): Examen {
  const r = azar(43);
  let fallosPartir = 0;
  for (let k = 0; k < ENTRADAS_EXAMEN; k += 1) {
    const a = Array.from({ length: 8 }, () => r(50));
    if (contarInversiones(a) !== invBruta(a)) fallosPartir += 1;
  }
  return { fallosPartir, fallosVoraz: 0, llamadas: 15, distintos: 15 };
}

function medirMonedas(monedas: readonly number[], c: number): Medida {
  const vistos = new Set<number>();
  let llamadas = 0;
  const f = (resto: number) => {
    llamadas += 1;
    vistos.add(resto);
    for (const m of monedas) if (m <= resto) f(resto - m);
  };
  f(c);
  return { llamadas, distintos: vistos.size };
}

function examenMonedas(monedas: readonly number[]): Examen {
  const r = azar(44 + monedas.length);
  const cuantas = (c: number) => exactoMonedas(monedas, c).length;
  let fallosPartir = 0;
  let fallosVoraz = 0;
  for (let k = 0; k < ENTRADAS_EXAMEN; k += 1) {
    const c = 2 + r(60);
    const mitad = Math.floor(c / 2);
    if (cuantas(mitad) + cuantas(c - mitad) > cuantas(c)) fallosPartir += 1;
    if (vorazMonedas(monedas, c).length > cuantas(c)) fallosVoraz += 1;
  }
  return { fallosPartir, fallosVoraz, ...medirMonedas(monedas, 20) };
}

const MONEDAS_MANERAS = [1, 2, 5, 10] as const;

export function maneras(
  c: number,
  k = 0,
  medida?: Medida & { claves: Set<string> },
): number {
  if (medida) {
    medida.llamadas += 1;
    medida.claves.add(`${c}/${k}`);
  }
  if (c === 0) return 1;
  if (k === MONEDAS_MANERAS.length) return 0;
  const m = MONEDAS_MANERAS[k]!;
  return maneras(c, k + 1, medida) + (m <= c ? maneras(c - m, k, medida) : 0);
}

function examenManeras(): Examen {
  const r = azar(47);
  let fallosPartir = 0;
  let fallosVoraz = 0;
  for (let k = 0; k < ENTRADAS_EXAMEN; k += 1) {
    const c = 2 + r(40);
    const mitad = Math.floor(c / 2);
    const todas = maneras(c);
    if (maneras(mitad) * maneras(c - mitad) !== todas) fallosPartir += 1;
    if (todas !== 1) fallosVoraz += 1;
  }
  const medida = { llamadas: 0, distintos: 0, claves: new Set<string>() };
  maneras(20, 0, medida);
  return {
    fallosPartir,
    fallosVoraz,
    llamadas: medida.llamadas,
    distintos: medida.claves.size,
  };
}

export type Vecinas = readonly (readonly number[])[];

export function colorear(vecinas: Vecinas, colores = 3) {
  const n = vecinas.length;
  const puesto = Array<number>(n).fill(-1);
  const claves = new Set<string>();
  let llamadas = 0;
  let cuantas = 0;
  const f = (k: number) => {
    llamadas += 1;
    claves.add(puesto.slice(0, k).join(""));
    if (k === n) {
      cuantas += 1;
      return;
    }
    for (let c = 0; c < colores; c += 1) {
      if (vecinas[k]!.some((v) => puesto[v] === c)) continue;
      puesto[k] = c;
      f(k + 1);
      puesto[k] = -1;
    }
  };
  f(0);
  return { cuantas, llamadas, distintos: claves.size };
}

function vorazColor(vecinas: Vecinas, colores = 3) {
  const puesto = Array<number>(vecinas.length).fill(-1);
  return vecinas.every((vs, k) => {
    const c = [0, 1, 2]
      .slice(0, colores)
      .find((x) => !vs.some((v) => puesto[v] === x));
    if (c === undefined) return false;
    puesto[k] = c;
    return true;
  });
}

function mapaAlAzar(r: Azar, n: number): number[][] {
  const vecinas: number[][] = Array.from({ length: n }, () => []);
  for (let a = 0; a < n; a += 1)
    for (let b = a + 1; b < n; b += 1)
      if (r(100) < 55) {
        vecinas[a]!.push(b);
        vecinas[b]!.push(a);
      }
  return vecinas;
}

function examenColorear(): Examen {
  const r = azar(48);
  let fallosPartir = 0;
  let fallosVoraz = 0;
  const parte = (v: Vecinas, de: number, a: number) =>
    v
      .slice(de, a)
      .map((l) => l.filter((x) => x >= de && x < a).map((x) => x - de));
  for (let k = 0; k < ENTRADAS_EXAMEN; k += 1) {
    const v = mapaAlAzar(r, 6);
    const todas = colorear(v).cuantas;
    if (
      colorear(parte(v, 0, 3)).cuantas * colorear(parte(v, 3, 6)).cuantas !==
      todas
    )
      fallosPartir += 1;
    if (todas > 0 && !vorazColor(v)) fallosVoraz += 1;
  }
  const { llamadas, distintos } = colorear(mapaAlAzar(azar(5), 8));
  return { fallosPartir, fallosVoraz, llamadas, distintos };
}

export const PROBLEMAS: Record<IdProblema, Problema> = {
  "sala-numero": {
    nombre: "Sala por número",
    enunciado:
      "Una sala y muchos pedidos de reserva. Hay que aceptar el mayor número posible.",
    regla: "terminar antes",
    parte: "parte la lista de pedidos en dos",
    recordar: "hasta qué pedido has llegado",
    examinar: () => examenSala(false),
  },
  "sala-pago": {
    nombre: "Sala con pago",
    enunciado:
      "La misma sala, pero cada reserva paga un precio. Hay que ganar lo máximo.",
    regla: "terminar antes",
    parte: "parte la lista de pedidos en dos",
    recordar: "hasta qué pedido has llegado",
    examinar: () => examenSala(true),
  },
  inversiones: {
    nombre: "Contar inversiones",
    enunciado:
      "Una lista de números: ¿cuántos pares de posiciones tienen sus valores al revés?",
    regla: "ninguna",
    parte: "parte la lista en dos y suma lo que cruza al mezclar",
    recordar: "toda la lista",
    examinar: examenInversiones,
  },
  "monedas-comunes": {
    nombre: "Monedas 1, 2, 5, 10",
    enunciado:
      "Pagar una cantidad con el menor número de monedas de 1, 2, 5 y 10.",
    regla: "la moneda mayor que quepa",
    parte: "paga la mitad de la cantidad y luego la otra mitad",
    recordar: "cuánto queda por pagar",
    examinar: () => examenMonedas([1, 2, 5, 10]),
  },
  "monedas-raras": {
    nombre: "Monedas 1, 3, 4",
    enunciado: "Pagar una cantidad con el menor número de monedas de 1, 3 y 4.",
    regla: "la moneda mayor que quepa",
    parte: "paga la mitad de la cantidad y luego la otra mitad",
    recordar: "cuánto queda por pagar",
    examinar: () => examenMonedas([1, 3, 4]),
  },
  maneras: {
    nombre: "Maneras de pagar",
    enunciado:
      "Contar de cuántas maneras se paga una cantidad con monedas de 1, 2, 5 y 10.",
    regla: "la moneda mayor que quepa",
    parte: "cuenta las maneras de cada mitad y multiplícalas",
    recordar: "la cantidad y qué monedas quedan",
    examinar: examenManeras,
  },
  colorear: {
    nombre: "Colorear un mapa",
    enunciado:
      "Colorear un mapa con 3 colores, de manera que dos regiones vecinas no coincidan.",
    regla: "el primer color libre",
    parte: "colorea cada mitad del mapa por su lado",
    recordar: "el color de cada región ya puesta",
    examinar: examenColorear,
  },
  transbordos: {
    nombre: "Menos transbordos",
    enunciado: "Ir de una estación a otra con el menor número de transbordos.",
    conocido: "es un recorrido en anchura sobre un grafo sin pesos",
    regla: "ninguna",
    parte: "ninguno",
    recordar: "nada",
  },
};

export interface DatoExamen {
  nombre: string;
  valor: string;
}

export interface PasoDiagnostico extends PasoDeEscena {
  problema: string;
  nivel: number;
  respuestas: readonly boolean[];
  salida?: Salida;
  datos: readonly DatoExamen[];
}

const siNo = ["Sí", "No"];

export function trazarDiagnostico(
  id: IdProblema,
  preguntar = true,
): PasoDiagnostico[] {
  const p = PROBLEMAS[id];
  const pasos: PasoDiagnostico[] = [];
  const respuestas: boolean[] = [];
  const foto = (
    nivel: number,
    texto: string,
    datos: readonly DatoExamen[],
    respuesta?: boolean,
    pista?: string,
  ) => {
    const pregunta =
      preguntar && respuesta !== undefined
        ? {
            texto: `${p.nombre}: ${PREGUNTAS[nivel]}`,
            opciones: siNo,
            respuesta: respuesta ? "Sí" : "No",
            pista: pista ?? "",
          }
        : undefined;
    if (respuesta !== undefined) respuestas.push(respuesta);
    pasos.push({
      problema: p.nombre,
      nivel,
      respuestas: [...respuestas],
      datos,
      texto,
      ...(pregunta ? { pregunta } : {}),
    });
  };
  const salir = (s: Salida, texto: string) => {
    pasos.push({
      problema: p.nombre,
      nivel: SALIDA_DE.indexOf(s),
      respuestas: [...respuestas],
      datos: pasos.at(-1)!.datos,
      salida: s,
      texto,
    });
  };

  foto(-1, p.enunciado, []);
  if (p.conocido) {
    foto(
      0,
      `Sí: ${p.conocido}. No hace falta estrategia.`,
      [],
      true,
      "Piensa si ya viste un algoritmo que lo resuelva tal cual.",
    );
    salir(
      "conocido",
      "Reducir a lo conocido suele ser lo más barato: aquí se acaba el recorrido.",
    );
    return pasos;
  }
  foto(
    0,
    "No es un recorrido, una búsqueda ni una ordenación. Pasa a las preguntas.",
    [],
    false,
    "¿Es tal cual un recorrido de grafo, una búsqueda o una ordenación?",
  );
  const e = p.examinar!();
  const N = `${ENTRADAS_EXAMEN}`;
  const probar = (fallos: number) => [
    { nombre: "Entradas al azar", valor: N },
    { nombre: "Falló en", valor: String(fallos) },
  ];
  const parte = e.fallosPartir === 0;
  foto(
    1,
    parte
      ? `Prueba: ${p.parte}. Acertó en las ${N} entradas: las piezas no comparten nada.`
      : `Prueba: ${p.parte}. Falló en ${e.fallosPartir} de ${N} entradas: las piezas se estorban.`,
    probar(e.fallosPartir),
    parte,
    "¿Resolver una mitad te dice algo que necesita la otra?",
  );
  if (parte) {
    salir(
      "divide",
      "Partes independientes: divide y vencerás. Su costo sale de la recurrencia.",
    );
    return pasos;
  }
  const segura = e.fallosVoraz === 0;
  foto(
    2,
    segura
      ? `La regla «${p.regla}» contra la fuerza bruta: ningún fallo en ${N} entradas. Si además escribes el intercambio, es una elección segura.`
      : `La regla «${p.regla}» contra la fuerza bruta: falló en ${e.fallosVoraz} de ${N} entradas. No es segura.`,
    probar(e.fallosVoraz),
    segura,
    "¿Existe una entrada donde la regla se equivoque?",
  );
  if (segura) {
    salir(
      "voraz",
      "Una elección segura, comprobada con cada entrada: voraz, lo más barato. Falta la demostración por intercambio: sin ella, cero fallos es solo un indicio.",
    );
    return pasos;
  }
  const datosEstado = [
    { nombre: "Llamadas sin guardar", valor: conMiles(e.llamadas) },
    { nombre: "Distintas", valor: conMiles(e.distintos) },
  ];
  const pequeno = e.distintos * 2 <= e.llamadas;
  foto(
    3,
    pequeno
      ? `Para decidir basta recordar ${p.recordar}. De ${conMiles(e.llamadas)} llamadas, solo ${conMiles(e.distintos)} son distintas: las demás repiten.`
      : `Para decidir hay que recordar ${p.recordar}. De ${conMiles(e.llamadas)} llamadas, ${conMiles(e.distintos)} son distintas: casi nada se repite.`,
    datosEstado,
    pequeno,
    "¿Qué datos del pasado cambian lo que puedes hacer después?",
  );
  if (pequeno) {
    salir("dinamica", "Pocos estados que se repiten: programación dinámica.");
    return pasos;
  }
  foto(
    4,
    `Lo que puedes hacer depende de todas las elecciones anteriores, y un color mal puesto se detecta al ponerlo: se puede comprobar a medias.`,
    datosEstado,
    true,
    "Si la respuesta depende de todo lo ya puesto, no hay estado pequeño.",
  );
  salir(
    "vuelta",
    "Toda la historia y comprobación a medias: vuelta atrás. Si te recuerda a un problema NP-completo, repasa las salidas del tema anterior antes de escribir código.",
  );
  return pasos;
}

export type Casilla = readonly [fila: number, col: number];

export function tablaCaminos(n: number): number[][] {
  const t = Array.from({ length: n + 1 }, () => Array<number>(n + 1).fill(1));
  for (let f = n - 1; f >= 0; f -= 1)
    for (let c = n - 1; c >= 0; c -= 1)
      t[f]![c] = t[f + 1]![c]! + t[f]![c + 1]!;
  return t;
}

export interface PasoCuadricula extends PasoDeEscena {
  n: number;
  fase: "base" | "fila" | "fin" | "lista";
  tabla: readonly (readonly (number | undefined)[])[];
  fila?: number;
  camino?: readonly Casilla[];
  listados?: number;
  celdas: number;
  total: number;
}

export function trazarContar(n: number): PasoCuadricula[] {
  const t = tablaCaminos(n);
  const celdas = (n + 1) ** 2;
  const total = t[0]![0]!;
  const vista: (number | undefined)[][] = t.map((f) => f.map(() => undefined));
  vista[n] = [...t[n]!];
  for (let f = 0; f <= n; f += 1) vista[f]![n] = 1;
  const pasos: PasoCuadricula[] = [
    {
      n,
      fase: "base",
      tabla: vista.map((f) => [...f]),
      celdas,
      total,
      texto:
        "Desde la última fila y la última columna hay un solo camino: seguir recto hasta la esquina.",
    },
  ];
  for (let f = n - 1; f >= 0; f -= 1) {
    const antes = vista.map((l) => [...l]);
    vista[f] = [...t[f]!];
    const c = n - 1;
    pasos.push({
      n,
      fase: "fila",
      fila: f,
      tabla: vista.map((l) => [...l]),
      celdas,
      total,
      texto: `Fila ${f}: desde cada casilla sales a la derecha o hacia abajo, así que cuenta la suma de esas dos. No importa cómo llegaste.`,
      ...(f === n - 1
        ? {
            pregunta: {
              texto: `Debajo de la casilla hay ${antes[f + 1]![c]} y a su derecha ${antes[f]![n]}. ¿Cuántos caminos salen de ella?`,
              opciones: ["1", "2", "3"],
              respuesta: String(t[f]![c]),
              pista:
                "Es la suma de lo que hay abajo y lo que hay a la derecha.",
            },
          }
        : {}),
    });
  }
  pasos.push({
    n,
    fase: "fin",
    tabla: vista.map((l) => [...l]),
    celdas,
    total,
    texto: `La esquina dice ${conMiles(total)} caminos, y la tabla tiene ${conMiles(celdas)} celdas. Un solo dato del pasado, la casilla, basta.`,
  });
  return pasos;
}

const CAMINOS_VISTOS = 6;

function primerosCaminos(n: number, cuantos: number) {
  const hechos: Casilla[][] = [];
  const camino: Casilla[] = [[0, 0]];
  const andar = (f: number, c: number) => {
    if (hechos.length >= cuantos) return;
    if (f === n && c === n) {
      hechos.push([...camino]);
      return;
    }
    for (const [df, dc] of [
      [0, 1],
      [1, 0],
    ] as const) {
      const g = f + df;
      const d = c + dc;
      if (g > n || d > n) continue;
      camino.push([g, d]);
      andar(g, d);
      camino.pop();
    }
  };
  andar(0, 0);
  return hechos;
}

export function trazarListar(n: number): PasoCuadricula[] {
  const t = tablaCaminos(n);
  const total = t[0]![0]!;
  const celdas = (n + 1) ** 2;
  const base = { n, fase: "lista" as const, tabla: t, celdas, total };
  const hechos = primerosCaminos(n, CAMINOS_VISTOS);
  const pasos: PasoCuadricula[] = hechos.map((camino, k) => ({
    ...base,
    camino,
    listados: k + 1,
    texto:
      k === 0
        ? `Ahora hay que escribir cada camino. Escribir uno cuesta ${2 * n} movimientos.`
        : `Camino ${k + 1} de ${conMiles(total)}. La tabla sigue sabiendo el total, pero no ahorra escribirlos.`,
  }));
  const mov = total * 2 * n;
  const log = Math.log10(mov);
  pasos.push({
    ...base,
    fase: "fin",
    camino: hechos.at(-1)!,
    listados: Math.min(hechos.length, total),
    texto: `Listarlos todos son ${conMiles(total)} × ${2 * n} = ${conMiles(mov)} movimientos: ${tiempoDe(log)}. El costo es, como mínimo, el tamaño de la salida.`,
  });
  return pasos;
}

const VECINAS = [
  [0, 1],
  [1, 0],
  [0, -1],
  [-1, 0],
] as const;

export function contarSinRepetir(n: number) {
  const lado = n + 1;
  const visto = Array<boolean>(lado * lado).fill(false);
  const estados = new Set<number>();
  let llamadas = 0;
  let caminos = 0;
  let mascara = 0;
  const f = (x: number, y: number) => {
    llamadas += 1;
    estados.add(mascara * 2 ** 5 + x * lado + y);
    if (x === n && y === n) {
      caminos += 1;
      return;
    }
    for (const [dx, dy] of VECINAS) {
      const a = x + dx;
      const b = y + dy;
      if (a < 0 || b < 0 || a > n || b > n || visto[a * lado + b]) continue;
      visto[a * lado + b] = true;
      mascara += 2 ** (a * lado + b);
      f(a, b);
      mascara -= 2 ** (a * lado + b);
      visto[a * lado + b] = false;
    }
  };
  visto[0] = true;
  mascara = 1;
  f(0, 0);
  return { caminos, llamadas, estados: estados.size };
}

export function futuros(n: number, camino: readonly Casilla[]) {
  const lado = n + 1;
  const visto = new Set(camino.map(([x, y]) => x * lado + y));
  const f = (x: number, y: number): number => {
    if (x === n && y === n) return 1;
    let total = 0;
    for (const [dx, dy] of VECINAS) {
      const a = x + dx;
      const b = y + dy;
      const k = a * lado + b;
      if (a < 0 || b < 0 || a > n || b > n || visto.has(k)) continue;
      visto.add(k);
      total += f(a, b);
      visto.delete(k);
    }
    return total;
  };
  const [x, y] = camino.at(-1)!;
  return f(x, y);
}

export function dosHistorias(n: number) {
  const porCasilla = new Map<number, { camino: Casilla[]; quedan: number }[]>();
  const lado = n + 1;
  const camino: Casilla[] = [[0, 0]];
  const visto = new Set([0]);
  const andar = (x: number, y: number) => {
    if (x === n && y === n) return;
    if (camino.length > 1) {
      const k = x * lado + y;
      const lista = porCasilla.get(k) ?? [];
      lista.push({ camino: [...camino], quedan: futuros(n, camino) });
      porCasilla.set(k, lista);
    }
    for (const [dx, dy] of VECINAS) {
      const a = x + dx;
      const b = y + dy;
      const k = a * lado + b;
      if (a < 0 || b < 0 || a > n || b > n || visto.has(k)) continue;
      visto.add(k);
      camino.push([a, b]);
      andar(a, b);
      camino.pop();
      visto.delete(k);
    }
  };
  andar(0, 0);
  let mejor:
    | { a: Casilla[]; b: Casilla[]; quedanA: number; quedanB: number }
    | undefined;
  for (const lista of porCasilla.values())
    for (const x of lista)
      for (const y of lista) {
        if (y.quedan <= 0 || x.quedan <= y.quedan) continue;
        const brecha = x.quedan - y.quedan;
        const largo = x.camino.length + y.camino.length;
        const antes = mejor
          ? mejor.quedanA -
            mejor.quedanB -
            (mejor.a.length + mejor.b.length) / 100
          : -Infinity;
        if (brecha - largo / 100 > antes)
          mejor = {
            a: x.camino,
            b: y.camino,
            quedanA: x.quedan,
            quedanB: y.quedan,
          };
      }
  return mejor!;
}

export interface PasoHistoria extends PasoDeEscena {
  n: number;
  a: readonly Casilla[];
  b?: readonly Casilla[];
  quedanA?: number;
  quedanB?: number;
  fase: "uno" | "dos" | "cuenta";
  medida?: ReturnType<typeof contarSinRepetir>;
}

export function trazarHistoria(n: number): PasoHistoria[] {
  const h = dosHistorias(n);
  const medida = contarSinRepetir(n);
  const c = h.a.at(-1)!;
  const donde = `(${c[0]}, ${c[1]})`;
  const celdas = (n + 1) ** 2;
  return [
    {
      n,
      a: h.a,
      fase: "uno",
      quedanA: h.quedanA,
      texto: `Otra regla: te mueves en las cuatro direcciones, y ningún camino pasa dos veces por la misma casilla. Este llegó a ${donde}, y desde ahí le quedan ${h.quedanA} formas de terminar.`,
    },
    {
      n,
      a: h.a,
      b: h.b,
      fase: "dos",
      quedanA: h.quedanA,
      quedanB: h.quedanB,
      texto: `Misma casilla, distinto futuro: al segundo le quedan ${h.quedanB}. Las casillas que ya pisó le cierran salidas.`,
      pregunta: {
        texto: `Otro camino llega también a ${donde}. ¿Le quedan las mismas ${h.quedanA} formas de terminar?`,
        opciones: ["Sí", "No"],
        respuesta: "No",
        pista: "Mira qué casillas ya pisó: esas ya no se pueden usar.",
      },
    },
    {
      n,
      a: h.a,
      b: h.b,
      fase: "cuenta",
      quedanA: h.quedanA,
      quedanB: h.quedanB,
      medida,
      texto: `La casilla ya no basta: el estado es toda la historia. Vuelta atrás, de verdad, encuentra ${conMiles(medida.caminos)} caminos con ${conMiles(medida.llamadas)} llamadas, y ${conMiles(medida.estados)} estados distintos frente a ${celdas} casillas.`,
    },
  ];
}

export interface NodoLlamada {
  id: number;
  padre?: number;
  nivel: number;
  etiqueta: string;
  x: number;
  repetido?: boolean;
  guardado?: boolean;
}

function plantarArbol(nodos: NodoLlamada[]) {
  const hijos = new Map<number, NodoLlamada[]>();
  for (const n of nodos)
    if (n.padre !== undefined)
      hijos.set(n.padre, [...(hijos.get(n.padre) ?? []), n]);
  let hoja = 0;
  const poner = (n: NodoLlamada) => {
    const h = hijos.get(n.id) ?? [];
    if (!h.length) n.x = hoja++;
    else {
      h.forEach(poner);
      n.x = (h[0]!.x + h.at(-1)!.x) / 2;
    }
  };
  poner(nodos[0]!);
  return hoja;
}

export interface PasoEscalera extends PasoDeEscena {
  nodos: readonly NodoLlamada[];
  hojas: number;
  niveles: number;
  hasta: number;
  llamadas: number;
  distintas: number;
  resultado?: number;
}

export function trazarEscalera(n: number, guardar: boolean): PasoEscalera[] {
  const nodos: NodoLlamada[] = [];
  const valor = new Map<number, number>();
  const f = (k: number, nivel: number, padre?: number): number => {
    const id = nodos.length;
    const repetido = valor.has(k);
    const nodo: NodoLlamada = {
      id,
      nivel,
      etiqueta: `f(${k})`,
      x: 0,
      ...(padre === undefined ? {} : { padre }),
      ...(repetido ? { repetido } : {}),
      ...(repetido && guardar ? { guardado: true } : {}),
    };
    nodos.push(nodo);
    if (repetido && guardar) return valor.get(k)!;
    const r = k <= 1 ? 1 : f(k - 1, nivel + 1, id) + f(k - 2, nivel + 1, id);
    valor.set(k, r);
    return r;
  };
  const resultado = f(n, 0);
  const hojas = plantarArbol(nodos);
  const niveles = Math.max(...nodos.map((x) => x.nivel)) + 1;
  const tamano = (id: number): number =>
    1 +
    nodos.filter((x) => x.padre === id).reduce((s, x) => s + tamano(x.id), 0);
  const primera = nodos.find(
    (x) => x.repetido && !x.etiqueta.match(/\(([01])\)/),
  );
  const vistas = new Set<string>();
  const pasos = nodos.map((nodo, k): PasoEscalera => {
    vistas.add(nodo.etiqueta);
    const preguntar = !guardar && nodo === primera;
    const texto = nodo.guardado
      ? `${nodo.etiqueta} ya está guardada: se lee y esta rama se corta.`
      : nodo.repetido
        ? `${nodo.etiqueta} otra vez: se vuelve a calcular desde cero.`
        : `Llamada a ${nodo.etiqueta}.`;
    return {
      nodos,
      hojas,
      niveles,
      hasta: k + 1,
      llamadas: k + 1,
      distintas: vistas.size,
      texto: preguntar
        ? `${texto} Se pagan ${tamano(nodo.id)} llamadas por algo ya calculado.`
        : texto,
      ...(preguntar
        ? {
            pregunta: {
              texto: `${nodo.etiqueta} aparece otra vez, y nadie guardó el resultado. ¿Cuántas llamadas hará esta rama?`,
              opciones: [1, tamano(nodo.id), tamano(nodo.id) + 2].map(String),
              respuesta: String(tamano(nodo.id)),
              pista:
                "Es lo mismo que costó la primera vez: cuenta sus nodos en el árbol.",
            },
          }
        : {}),
    };
  });
  pasos.push({
    ...pasos.at(-1)!,
    resultado,
    texto: guardar
      ? `f(${n}) = ${resultado}, con ${nodos.length} llamadas: cada f se calcula una vez. Con una tabla son ${n + 1} celdas.`
      : `f(${n}) = ${resultado}, con ${nodos.length} llamadas para ${vistas.size} subproblemas distintos: el resto repite trabajo.`,
  });
  delete pasos.at(-1)!.pregunta;
  return pasos;
}

export interface PasoInversiones extends PasoDeEscena {
  nodos: readonly NodoLlamada[];
  hojas: number;
  niveles: number;
  hechos: readonly (readonly [id: number, etiqueta: string, cuenta: number])[];
  activo?: number;
  cruzan?: number;
  total: number;
  llamadas: number;
}

const separar = (a: readonly number[]) => a.join(" ");

export function trazarInversiones(a: readonly number[]): PasoInversiones[] {
  const nodos: NodoLlamada[] = [];
  const crear = (l: readonly number[], nivel: number, padre?: number) => {
    const id = nodos.length;
    nodos.push({
      id,
      nivel,
      etiqueta: separar(l),
      x: 0,
      ...(padre === undefined ? {} : { padre }),
    });
    if (l.length > 1) {
      const m = Math.floor(l.length / 2);
      crear(l.slice(0, m), nivel + 1, id);
      crear(l.slice(m), nivel + 1, id);
    }
  };
  crear(a, 0);
  const hojas = plantarArbol(nodos);
  const niveles = Math.max(...nodos.map((x) => x.nivel)) + 1;
  const llamadas = nodos.length;
  const base = { nodos, hojas, niveles, llamadas };
  const hechos: [number, string, number][] = [];
  const pasos: PasoInversiones[] = [
    {
      ...base,
      hechos: [],
      total: 0,
      texto: `Una inversión es un par de posiciones con los valores al revés. Se parte hasta quedar trozos de un valor: ${llamadas} trozos, ninguno repetido.`,
    },
  ];
  let total = 0;
  let id = -1;
  const orden = (l: readonly number[]): readonly number[] => {
    id += 1;
    const yo = id;
    if (l.length === 1) return l;
    const m = Math.floor(l.length / 2);
    const izq = orden(l.slice(0, m));
    const der = orden(l.slice(m));
    let i = 0;
    let cruzan = 0;
    const junto: number[] = [];
    let j = 0;
    while (i < izq.length || j < der.length) {
      if (j === der.length || (i < izq.length && izq[i]! <= der[j]!))
        junto.push(izq[i++]!);
      else {
        cruzan += izq.length - i;
        junto.push(der[j++]!);
      }
    }
    total += cruzan;
    hechos.push([yo, separar(junto), cruzan]);
    pasos.push({
      ...base,
      hechos: [...hechos],
      activo: yo,
      cruzan,
      total,
      texto: `Mezcla ${separar(izq)} con ${separar(der)}: cruzan ${cruzan}. Cada trozo ya viene ordenado, así que basta una pasada.`,
    });
    return junto;
  };
  orden(a);
  pasos.push({
    ...pasos.at(-1)!,
    texto: `Son ${total} inversiones. Ningún trozo apareció dos veces: guardar resultados no ayudaría. Es divide y vencerás, O(n log n).`,
  });
  return pasos;
}

export const PRECIOS = [1, 5, 8, 9, 10, 17, 17, 20] as const;

export function resolverBarra(precios: readonly number[]) {
  const n = precios.length;
  const r = [0];
  const corte = [0];
  for (let k = 1; k <= n; k += 1) {
    r[k] = -1;
    for (let j = 1; j <= k; j += 1) {
      const v = precios[j - 1]! + r[k - j]!;
      if (v > r[k]!) {
        r[k] = v;
        corte[k] = j;
      }
    }
  }
  return { r, corte };
}

export function tramosBarra(corte: readonly number[], n: number) {
  const tramos: number[] = [];
  for (let k = n; k > 0; k -= corte[k]!) tramos.push(corte[k]!);
  return tramos;
}

export function porMitades(precios: readonly number[]) {
  const f = (k: number): { valor: number; tramos: number[] } => {
    const entera = { valor: precios[k - 1]!, tramos: [k] };
    if (k < 2) return entera;
    const izq = f(Math.floor(k / 2));
    const der = f(k - Math.floor(k / 2));
    return izq.valor + der.valor > entera.valor
      ? { valor: izq.valor + der.valor, tramos: [...izq.tramos, ...der.tramos] }
      : entera;
  };
  return f(precios.length);
}

export function llamadasBarra(n: number): number {
  let total = 0;
  const f = (k: number) => {
    total += 1;
    for (let j = 1; j <= k; j += 1) f(k - j);
  };
  f(n);
  return total;
}

export interface PasoBarra extends PasoDeEscena {
  precios: readonly number[];
  r: readonly (number | undefined)[];
  k: number;
  tramos: readonly number[];
  mitades?: { valor: number; tramos: readonly number[] };
  llamadas: number;
}

export function trazarBarra(precios: readonly number[]): PasoBarra[] {
  const n = precios.length;
  const { r, corte } = resolverBarra(precios);
  const llamadas = llamadasBarra(n);
  const vista: (number | undefined)[] = [0];
  const pasos: PasoBarra[] = [];
  for (let k = 1; k <= n; k += 1) {
    vista[k] = r[k];
    const j = corte[k]!;
    const tramos = tramosBarra(corte, k);
    pasos.push({
      precios,
      r: [...vista],
      k,
      tramos,
      llamadas,
      texto:
        j === k
          ? `Largo ${k}: lo mejor es venderla entera por ${r[k]}.`
          : `Largo ${k}: el mejor primer corte es ${j}, que paga ${precios[j - 1]}, y lo que queda ya está en la tabla: ${precios[j - 1]} + ${r[k - j]} = ${r[k]}.`,
    });
  }
  const mitades = porMitades(precios);
  const falla = mitades.valor < r[n]!;
  pasos.push({
    ...pasos.at(-1)!,
    mitades,
    pregunta: {
      texto: `Cortar solo por la mitad, ¿gana lo mismo que probar todos los primeros cortes (${r[n]})?`,
      opciones: ["Sí", "No"],
      respuesta: falla ? "No" : "Sí",
      pista: "Mira si los tramos de arriba caen justo en la mitad.",
    },
    texto: falla
      ? `Por la mitad gana ${mitades.valor} y con todos los cortes ${r[n]}: el mejor corte no caía en el centro. Los subproblemas son los largos que quedan, y se repiten: ${n + 1} celdas frente a ${conMiles(llamadas)} llamadas.`
      : `Con estos precios la mitad también da ${r[n]}, pero nada lo garantizaba. La tabla usa ${n + 1} celdas frente a ${conMiles(llamadas)} llamadas.`,
  });
  return pasos;
}

export { conMiles };
