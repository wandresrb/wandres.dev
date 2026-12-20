import type { PasoDeEscena, Pregunta } from "./alg-pregunta";
import { dados, type DatoEscena } from "./quicksort";

const coma = (v: number) => String(Number(v.toFixed(2))).replace(".", ",");
const veces = (n: number, uno: string, varios: string) =>
  `${n} ${n === 1 ? uno : varios}`;
const dato = (nombre: string, valor: string, activa = false): DatoEscena => ({
  nombre,
  valor,
  activa,
});

export const PRECIO = 10;
export const ALQUILAR = "Alquilar";
export const COMPRAR = "Comprar";

export type Decision = "a" | "c";

export const costoRegla = (t: number, d: number, B: number) =>
  d < t ? d : t - 1 + B;

export const costoOpt = (d: number, B: number) => Math.min(d, B);

export const curvaRegla = (t: number, B: number, hasta: number) =>
  Array.from({ length: hasta + 1 }, (_, d) => costoRegla(t, d, B));

export const curvaOpt = (d: number, B: number) =>
  Array.from({ length: d + 1 }, (_, dia) => (d < B ? dia : dia === 0 ? 0 : B));

export function peorDelDia(t: number, B: number) {
  let peor = { d: 1, pagas: 0, opt: 1, razon: 0 };
  for (let d = 1; d <= t + 2 * B; d += 1) {
    const pagas = costoRegla(t, d, B);
    const opt = costoOpt(d, B);
    if (pagas / opt > peor.razon) peor = { d, pagas, opt, razon: pagas / opt };
  }
  return peor;
}

export const razonesPorDia = (B: number, hasta: number) =>
  Array.from({ length: hasta }, (_, i) => ({
    t: i + 1,
    razon: peorDelDia(i + 1, B).razon,
  }));

export interface FilaEsqui {
  etiqueta: string;
  pagas: number;
  opt: number;
  razon: string;
}

export interface Vestido {
  nombre: string;
  ejeX: string;
  tuya: string;
  texto: string;
}

export type FaseEsqui =
  "decide" | "revela" | "fin" | "alquila" | "compra" | "mide" | "todas";

export interface PasoEsqui extends PasoDeEscena {
  fase: FaseEsqui;
  B: number;
  dias: number;
  tuya: readonly number[];
  opt?: readonly number[] | undefined;
  hoy: number;
  ultimo?: number | undefined;
  compra?: number | undefined;
  niebla: boolean;
  temporada?: number;
  datos: DatoEscena[];
  filas: readonly FilaEsqui[];
  actual?: number | undefined;
  vistos?: readonly (number | null)[];
  vestido?: Vestido;
}

const TOPE_JUEGO = 24;

export function temporadas(semilla: number) {
  const d = dados(semilla);
  return [2 + d(5), 15 + d(TOPE_JUEGO - 14), 7 + d(TOPE_JUEGO - 6)];
}

export function trazarTemporadas(
  dias: readonly number[],
  decisiones: readonly Decision[],
  B = PRECIO,
): PasoEsqui[] {
  const pasos: PasoEsqui[] = [];
  const filas: FilaEsqui[] = [];
  let n = 0;
  let peor = 0;
  const comun = {
    B,
    dias: TOPE_JUEGO,
    filas,
  };
  for (const [s, d] of dias.entries()) {
    const tuya = [0];
    let compra: number | undefined;
    let dia = 1;
    while (compra === undefined) {
      const pagado = tuya.at(-1)!;
      const datos = (hoy: number, total: number) => [
        dato("Temporada", `${s + 1} de ${dias.length}`),
        dato("Día", String(hoy)),
        dato("Has pagado", String(total), true),
        dato("Último día", "?"),
      ];
      if (n >= decisiones.length) {
        const texto = `Día ${dia}. Llevas ${pagado} pagado. ¿Qué haces hoy?`;
        pasos.push({
          ...comun,
          filas: [...filas],
          fase: "decide",
          tuya: [...tuya],
          hoy: dia - 1,
          niebla: true,
          temporada: s + 1,
          datos: datos(dia, pagado),
          texto,
          pregunta: {
            texto,
            opciones: [ALQUILAR, COMPRAR],
            respuesta: "",
            pista: "",
          },
        });
        return pasos;
      }
      const compraHoy = decisiones[n] === "c";
      n += 1;
      tuya.push(pagado + (compraHoy ? B : 1));
      if (compraHoy) compra = dia;
      pasos.push({
        ...comun,
        filas: [...filas],
        fase: "decide",
        tuya: [...tuya],
        hoy: dia,
        compra,
        niebla: true,
        temporada: s + 1,
        datos: datos(dia, tuya.at(-1)!),
        texto: compraHoy
          ? `Día ${dia}: compraste. Ya no pagas más, vuelvas o no.`
          : `Día ${dia}: alquilaste.`,
      });
      if (dia === d) break;
      dia += 1;
    }
    const pagaste = tuya.at(-1)!;
    const opt = costoOpt(d, B);
    while (tuya.length <= d) tuya.push(pagaste);
    peor = Math.max(peor, pagaste / opt);
    filas.push({
      etiqueta: `${d} días`,
      pagas: pagaste,
      opt,
      razon: coma(pagaste / opt),
    });
    pasos.push({
      ...comun,
      filas: [...filas],
      fase: "revela",
      tuya: [...tuya],
      opt: curvaOpt(d, B),
      hoy: d,
      ultimo: d,
      compra,
      niebla: false,
      temporada: s + 1,
      actual: filas.length - 1,
      datos: [
        dato("Temporada", `${s + 1} de ${dias.length}`),
        dato("Pagaste", String(pagaste)),
        dato("Quien sabía", String(opt)),
        dato("Pagaste veces lo suyo", coma(pagaste / opt), true),
      ],
      texto: `Duró ${veces(d, "día", "días")}. Sabiéndolo, ${d < B ? "habrías alquilado todos" : "habrías comprado el primer día"} y pagado ${opt}. Pagaste ${pagaste}.`,
    });
  }
  const ultimo = pasos.at(-1)!;
  pasos.push({
    ...ultimo,
    fase: "fin",
    actual: undefined,
    datos: [dato("Tu peor temporada", `${coma(peor)} veces`, true)],
    texto: `Tu peor temporada costó ${coma(peor)} veces lo que pagó quien sabía el futuro. Nadie decide bien todos los días sin verlo: la pregunta es cuánto peor puedes llegar a estar.`,
  });
  return pasos;
}

const DIAS_REGLA = 30;
const DIAS_TABLA = [3, 9, 10, 11, 30];

export function trazarRegla(propio?: number, B = PRECIO): PasoEsqui[] {
  const t = B;
  const lista = [...new Set([...DIAS_TABLA, ...(propio ? [propio] : [])])].sort(
    (a, b) => a - b,
  );
  const filas: FilaEsqui[] = [];
  const pasos: PasoEsqui[] = [
    {
      fase: "alquila",
      B,
      dias: DIAS_REGLA,
      tuya: [0],
      opt: [0],
      hoy: 0,
      niebla: false,
      filas: [],
      datos: [
        dato("Compras el día", String(t)),
        dato("Precio", String(B)),
        dato("Días reales d", "?"),
      ],
      texto: `La regla: alquila ${t - 1} días y, si llegas al día ${t}, compra. Mírala contra varios finales posibles.`,
    },
  ];
  for (const d of lista) {
    const pagas = costoRegla(t, d, B);
    const opt = costoOpt(d, B);
    filas.push({
      etiqueta: `d = ${d}`,
      pagas,
      opt,
      razon: coma(pagas / opt),
    });
    const compro = d >= t;
    pasos.push({
      fase: compro ? "compra" : "alquila",
      B,
      dias: DIAS_REGLA,
      tuya: curvaRegla(t, B, d),
      opt: curvaOpt(d, B),
      hoy: d,
      ultimo: d,
      compra: compro ? t : undefined,
      niebla: false,
      filas: [...filas],
      actual: filas.length - 1,
      datos: [
        dato("Días reales d", String(d)),
        dato("Pagas con la regla", String(pagas), true),
        dato("OPT", String(opt)),
        dato("Cociente", coma(pagas / opt)),
      ],
      texto:
        d < t
          ? `Si dejas de ir el día ${d}, solo alquilaste: pagas lo mismo que OPT.`
          : d === t
            ? `El peor momento: alquilaste ${t - 1} días y compraste justo el último. ${t - 1} + ${B} = ${pagas}.`
            : `Ya compraste: esquiar más no te cuesta nada, y a OPT tampoco. El cociente se queda quieto.`,
      ...(d === t - 1
        ? {
            pregunta: {
              texto: `Mañana es el día ${t}. Si vuelves, compras. ¿Cuánto habrás pagado en total?`,
              opciones: [B, t - 1 + B, 2 * B].map(String),
              respuesta: String(t - 1 + B),
              pista: `Súmale el precio, ${B}, a los ${t - 1} días que ya alquilaste.`,
            },
          }
        : {}),
    });
  }
  const peor = Math.max(
    ...Array.from(
      { length: DIAS_REGLA },
      (_, i) => costoRegla(t, i + 1, B) / costoOpt(i + 1, B),
    ),
  );
  pasos.push({
    ...pasos.at(-1)!,
    actual: undefined,
    datos: [dato("El mayor cociente, d de 1 a 30", coma(peor), true)],
    texto: `Probados todos los d de 1 a ${DIAS_REGLA}, el cociente nunca pasa de ${coma(peor)}. Nunca pagas el doble de lo que pagó quien conocía el futuro, y esa promesa vale para cualquier d.`,
  });
  return pasos;
}

export function trazarPeor(B = PRECIO, propio?: number): PasoEsqui[] {
  const hasta = 2 * B + 5;
  const todas = razonesPorDia(B, hasta);
  const mitad = Math.ceil(B / 2);
  const orden = [...new Set([1, mitad, 2 * B, B, ...(propio ? [propio] : [])])];
  const mejor = todas.reduce((a, b) => (b.razon < a.razon ? b : a));
  const vistos: (number | null)[] = todas.map(() => null);
  const filas: FilaEsqui[] = [];
  const pasos: PasoEsqui[] = [];
  orden.forEach((t) => {
    const p = peorDelDia(t, B);
    vistos[t - 1] = p.razon;
    filas.push({
      etiqueta: `t = ${t}`,
      pagas: p.pagas,
      opt: p.opt,
      razon: coma(p.razon),
    });
    pasos.push({
      fase: "mide",
      B,
      dias: hasta,
      tuya: curvaRegla(t, B, p.d),
      opt: curvaOpt(p.d, B),
      hoy: p.d,
      ultimo: p.d,
      compra: p.d >= t ? t : undefined,
      niebla: false,
      filas: [...filas],
      actual: filas.length - 1,
      vistos: [...vistos],
      datos: [
        dato("Compras el día t", String(t)),
        dato("Pagas en el peor caso", String(p.pagas), true),
        dato("OPT", String(p.opt)),
        dato("Razón", coma(p.razon)),
      ],
      texto:
        t < B
          ? `Compras el día ${t} y el adversario te hace dejar de ir ese mismo día: ${t - 1} + ${B} = ${p.pagas}, y OPT habría pagado ${p.opt}. Comprar pronto es malo si dejas de ir.`
          : t > B
            ? `Compras el día ${t}: ya alquilaste ${t - 1} días, y OPT nunca paga más de ${B}. Comprar tarde es malo si sigues yendo.`
            : `Lo ya pagado casi iguala lo que cuesta comprar. Las dos sorpresas pesan lo mismo: ${t - 1} + ${B} = ${p.pagas} contra ${p.opt}.`,
      ...(t === 2 * B
        ? {
            pregunta: {
              texto:
                "Comprar pronto sale caro y comprar tarde también. ¿Qué día deja la razón más baja?",
              opciones: [mitad, B, Math.ceil((3 * B) / 2)].map(
                (x) => `Día ${x}`,
              ),
              respuesta: `Día ${B}`,
              pista: "Busca el día en que lo ya alquilado iguala el precio.",
            },
          }
        : {}),
    });
  });
  pasos.push({
    ...pasos.at(-1)!,
    fase: "todas",
    actual: undefined,
    vistos: todas.map((x) => x.razon),
    datos: [
      dato("Mejor día t", String(mejor.t), true),
      dato("Razón", coma(mejor.razon), true),
      dato("2 − 1/B", coma(2 - 1 / B)),
    ],
    texto: `Contra todos los días de 1 a ${hasta}. Toda regla determinista es un número t, y el mejor es t = ${mejor.t}, con razón ${coma(mejor.razon)}: justo 2 − 1/B. Pasado ese punto solo sube, así que ninguna regla determinista la mejora.`,
  });
  return pasos;
}

const VESTIDOS: readonly Vestido[] = [
  {
    nombre: "Un disco",
    ejeX: "Segundos sin lecturas",
    tuya: "Regla",
    texto:
      "un disco sin lecturas: seguir girando cuesta 1 por segundo, y apagarlo y encenderlo",
  },
  {
    nombre: "Un candado",
    ejeX: "Instantes de espera",
    tuya: "Regla",
    texto:
      "un hilo ante un candado: girar esperando cuesta 1 por instante, y dormirlo y despertarlo",
  },
  {
    nombre: "Una conexión",
    ejeX: "Segundos en silencio",
    tuya: "Regla",
    texto:
      "una conexión en silencio: tenerla abierta cuesta 1 por segundo, y cerrarla y volver a abrirla",
  },
];

export function trazarMismos(B = PRECIO): PasoEsqui[] {
  return VESTIDOS.map((vestido) => {
    const pagas = costoRegla(B, B, B);
    return {
      fase: "compra" as const,
      B,
      dias: 2 * B + 5,
      tuya: curvaRegla(B, B, B),
      opt: curvaOpt(B, B),
      hoy: B,
      ultimo: B,
      compra: B,
      niebla: false,
      filas: [],
      vestido,
      datos: [
        dato("Espera", String(B - 1)),
        dato("Cambiar cuesta", String(B)),
        dato("Peor caso", String(pagas)),
        dato("Razón", coma(pagas / B), true),
      ],
      texto: `Es ${vestido.texto}, ${B}. Espera tanto como costaría el cambio, y la razón es la misma: ${coma(pagas / B)}.`,
    };
  });
}

export type Pagina = string;
export type Politica = "lru" | "fifo" | "belady";

export interface Turno {
  pos: number;
  pagina: Pagina;
  acierto: boolean;
  sale?: Pagina | undefined;
  cache: readonly Pagina[];
}

export type Elegir = (
  cache: readonly Pagina[],
  pos: number,
  pagina: Pagina,
) => Pagina;

export function proximoUso(
  seq: readonly Pagina[],
  pos: number,
  pagina: Pagina,
) {
  const i = seq.indexOf(pagina, pos + 1);
  return i < 0 ? Infinity : i - pos;
}

export function elegirBelady(
  seq: readonly Pagina[],
  pos: number,
  cache: readonly Pagina[],
) {
  return cache.reduce((a, b) =>
    proximoUso(seq, pos, b) > proximoUso(seq, pos, a) ? b : a,
  );
}

function usosSiguientes(seq: readonly Pagina[]) {
  const siguiente = new Array<number>(seq.length);
  const ultimo = new Map<Pagina, number>();
  for (let i = seq.length - 1; i >= 0; i -= 1) {
    siguiente[i] = ultimo.get(seq[i]!) ?? Infinity;
    ultimo.set(seq[i]!, i);
  }
  return siguiente;
}

export function simular(
  seq: readonly Pagina[],
  k: number,
  politica: Politica | Elegir,
): Turno[] {
  const siguiente = politica === "belady" ? usosSiguientes(seq) : [];
  const usoDe = new Map<Pagina, number>();
  const cache: Pagina[] = [];
  const quitar = (p: Pagina) => cache.splice(cache.indexOf(p), 1);
  const lejana = () =>
    cache.reduce((a, b) => (usoDe.get(b)! > usoDe.get(a)! ? b : a));
  return seq.map((pagina, pos) => {
    if (politica === "belady") usoDe.set(pagina, siguiente[pos]!);
    if (cache.includes(pagina)) {
      if (politica === "lru") {
        quitar(pagina);
        cache.push(pagina);
      }
      return { pos, pagina, acierto: true, cache: [...cache] };
    }
    let sale: Pagina | undefined;
    if (cache.length >= k) {
      sale =
        politica === "belady"
          ? lejana()
          : typeof politica === "function"
            ? politica(cache, pos, pagina)
            : cache[0]!;
      quitar(sale);
    }
    cache.push(pagina);
    return { pos, pagina, acierto: false, sale, cache: [...cache] };
  });
}

export const fallos = (t: readonly Turno[]) =>
  t.filter((x) => !x.acierto).length;

export interface FilaCache {
  nombre: string;
  corto: string;
  paginas: readonly Pagina[];
  fallos: number;
  marcas: readonly (boolean | undefined)[];
  sale?: Pagina | undefined;
  foco?: Pagina | undefined;
  notas?: Readonly<Record<Pagina, string>> | undefined;
}

export type FaseCache =
  "inicio" | "acierto" | "fallo" | "desaloja" | "elige" | "revela" | "fin";

export interface PasoCache extends PasoDeEscena {
  fase: FaseCache;
  cinta: readonly (Pagina | undefined)[];
  pos: number;
  k: number;
  todas: readonly Pagina[];
  filas: readonly FilaCache[];
  datos: DatoEscena[];
  resaltar?: readonly number[];
  elegibles?: readonly Pagina[];
  orden?: boolean;
}

const distintas = (seq: readonly (Pagina | undefined)[]) =>
  [...new Set(seq.filter((x) => x !== undefined))].sort();

function fila(
  nombre: string,
  corto: string,
  largo: number,
  turnos: readonly Turno[],
  hasta: number,
  extra: Partial<FilaCache> = {},
): FilaCache {
  const vistos = turnos.slice(0, hasta + 1);
  const marcas = new Array<boolean | undefined>(largo).fill(undefined);
  for (const t of vistos) marcas[t.pos] = t.acierto;
  const ultimo = vistos.at(-1);
  return {
    nombre,
    corto,
    paginas: ultimo?.cache ?? [],
    fallos: fallos(vistos),
    marcas,
    sale: ultimo?.sale,
    foco: ultimo?.pagina,
    ...extra,
  };
}

const NOMBRES: Record<Politica, string> = {
  lru: "LRU",
  fifo: "FIFO",
  belady: "Bélády",
};

const notasDe = (
  seq: readonly Pagina[],
  pos: number,
  cache: readonly Pagina[],
) =>
  Object.fromEntries(
    cache.map((p) => {
      const d = proximoUso(seq, pos, p);
      return [p, d === Infinity ? "nunca" : `en ${d}`];
    }),
  );

function textoTurno(
  t: Turno,
  politica: Politica,
  seq: readonly Pagina[],
  antes: readonly Pagina[],
) {
  if (t.acierto) {
    if (politica === "lru")
      return `${t.pagina} está: acierto. Ahora es la más reciente.`;
    if (politica === "fifo")
      return `${t.pagina} está: acierto. Un acierto no cambia su turno de salir.`;
    return `${t.pagina} está: acierto.`;
  }
  if (!t.sale) return `${t.pagina} no está: fallo. Hay sitio y entra.`;
  if (politica === "lru")
    return `${t.pagina} no está: fallo. La caché está llena, y ${t.sale} lleva más tiempo sin usarse: sale.`;
  if (politica === "fifo")
    return `${t.pagina} no está: fallo. ${t.sale} entró hace más tiempo: sale.`;
  const usos = Object.entries(notasDe(seq, t.pos, antes))
    .map(([p, n]) => `${p} ${n}`)
    .join(", ");
  return `${t.pagina} no está: fallo. ${usos}: sale ${t.sale}, la de uso más lejano.`;
}

export function trazarPolitica(
  seq: readonly Pagina[],
  k: number,
  politica: Politica,
): PasoCache[] {
  const turnos = simular(seq, k, politica);
  const otra = politica === "fifo" ? simular(seq, k, "lru") : undefined;
  const nombre = NOMBRES[politica];
  const filasEn = (hasta: number, notas?: Record<Pagina, string>) => [
    fila(nombre, nombre, seq.length, turnos, hasta, notas ? { notas } : {}),
    ...(otra ? [fila("LRU", "LRU", seq.length, otra, hasta)] : []),
  ];
  const conPregunta =
    politica === "fifo"
      ? (turnos.find((t) => t.sale && otra![t.pos]!.sale !== t.sale) ??
        turnos.find((t) => t.sale))
      : turnos.find((t) => t.sale);
  const comun = {
    cinta: seq,
    k,
    todas: distintas(seq),
    orden: politica !== "belady",
  };
  const datosEn = (hasta: number) => {
    const vistos = turnos.slice(0, hasta + 1);
    return [
      dato("Peticiones", `${vistos.length} de ${seq.length}`),
      dato("Fallos", String(fallos(vistos)), true),
      dato("Aciertos", String(vistos.length - fallos(vistos))),
    ];
  };
  const pasos: PasoCache[] = [
    {
      ...comun,
      fase: "inicio",
      pos: -1,
      filas: filasEn(-1),
      datos: datosEn(-1),
      texto: `Caché vacía, con sitio para ${veces(k, "página", "páginas")}. Las peticiones llegan en este orden.`,
    },
  ];
  for (const t of turnos) {
    const antes = t.pos > 0 ? turnos[t.pos - 1]!.cache : [];
    const enBelady = politica === "belady" && t.sale;
    if (t === conPregunta) {
      const pregunta: Pregunta = {
        texto:
          politica === "belady"
            ? `Se pide ${t.pagina} y la caché está llena. Ves lo que viene: ¿cuál sacas?`
            : `Se pide ${t.pagina} y la caché está llena. ¿A cuál saca ${nombre}?`,
        opciones: antes,
        respuesta: t.sale!,
        pista:
          politica === "lru"
            ? "Mira cuál lleva más tiempo sin pedirse: un acierto la renueva."
            : politica === "fifo"
              ? "Mira solo cuándo entró cada una: un acierto no cuenta."
              : "Mira cuántas peticiones faltan para cada una.",
      };
      pasos.push({
        ...comun,
        fase: "elige",
        pos: t.pos,
        filas: filasEn(
          t.pos - 1,
          enBelady ? notasDe(seq, t.pos, antes) : undefined,
        ).map((f) => ({ ...f, sale: undefined, foco: undefined })),
        datos: datosEn(t.pos - 1),
        texto: `Se pide ${t.pagina} y no está.`,
        pregunta,
      });
    }
    pasos.push({
      ...comun,
      fase: t.acierto ? "acierto" : t.sale ? "desaloja" : "fallo",
      pos: t.pos,
      filas: filasEn(
        t.pos,
        enBelady ? notasDe(seq, t.pos, t.cache) : undefined,
      ),
      datos: datosEn(t.pos),
      texto: textoTurno(t, politica, seq, antes),
    });
  }
  const f = fallos(turnos);
  const a = seq.length - f;
  let cierre = `Son ${veces(f, "fallo", "fallos")} y ${veces(a, "acierto", "aciertos")}.`;
  if (otra) {
    const soloEsta = turnos.filter((t) => t.acierto && !otra[t.pos]!.acierto);
    const soloOtra = turnos.filter((t) => !t.acierto && otra[t.pos]!.acierto);
    const lista = (v: readonly Turno[]) =>
      v.map((t) => `${t.pagina} en la petición ${t.pos + 1}`).join(", ");
    cierre = `FIFO: ${f}. LRU: ${fallos(otra)}. ${soloEsta.length ? `Solo FIFO acierta ${lista(soloEsta)}. ` : ""}${soloOtra.length ? `Solo LRU acierta ${lista(soloOtra)}.` : ""}`;
  } else if (politica === "belady") {
    cierre = `Son ${veces(f, "fallo", "fallos")}. Ninguna política puede hacerlo mejor con estas peticiones. LRU haría ${fallos(simular(seq, k, "lru"))}.`;
  }
  pasos.push({
    ...comun,
    fase: "fin",
    pos: seq.length - 1,
    filas: filasEn(seq.length).map((x) => ({
      ...x,
      sale: undefined,
      foco: undefined,
    })),
    datos: datosEn(seq.length),
    texto: cierre,
  });
  return pasos;
}

interface Partida {
  seq: Pagina[];
  turnos: Turno[];
  pendiente?: { pos: number; pagina: Pagina; cache: readonly Pagina[] };
}

function jugar(
  k: number,
  total: number,
  pedir: (pos: number, cache: readonly Pagina[]) => Pagina,
  decisiones: readonly Pagina[],
  auto: boolean,
): Partida {
  const cache: Pagina[] = [];
  const seq: Pagina[] = [];
  const turnos: Turno[] = [];
  let n = 0;
  for (let pos = 0; pos < total; pos += 1) {
    const pagina = pedir(pos, cache);
    seq.push(pagina);
    if (cache.includes(pagina)) {
      turnos.push({ pos, pagina, acierto: true, cache: [...cache] });
      continue;
    }
    let sale: Pagina | undefined;
    if (cache.length >= k) {
      sale = auto ? cache[0] : decisiones[n];
      if (sale === undefined)
        return { seq, turnos, pendiente: { pos, pagina, cache: [...cache] } };
      n += 1;
      cache.splice(cache.indexOf(sale), 1);
    }
    cache.push(pagina);
    turnos.push({ pos, pagina, acierto: false, sale, cache: [...cache] });
  }
  return { seq, turnos };
}

function pasosDePartida(
  p: Partida,
  k: number,
  total: number,
  quien: string,
  todas: readonly Pagina[],
  avisoInicial: string,
): PasoCache[] {
  const { seq, turnos, pendiente } = p;
  const cintaEn = (pos: number) =>
    Array.from({ length: total }, (_, i) => (i <= pos ? seq[i] : undefined));
  const comun = { k, todas };
  const datosEn = (hasta: number) => {
    const vistos = turnos.slice(0, hasta + 1);
    return [
      dato("Peticiones", `${vistos.length} de ${total}`),
      dato("Fallos", String(fallos(vistos)), true),
      dato("Lo que viene", "?"),
    ];
  };
  const pasos: PasoCache[] = [
    {
      ...comun,
      fase: "inicio",
      cinta: cintaEn(-1),
      pos: -1,
      filas: [fila(quien, quien, total, turnos, -1)],
      datos: datosEn(-1),
      texto: avisoInicial,
    },
  ];
  for (const t of turnos)
    pasos.push({
      ...comun,
      fase: t.acierto ? "acierto" : t.sale ? "desaloja" : "fallo",
      cinta: cintaEn(t.pos),
      pos: t.pos,
      filas: [fila(quien, quien, total, turnos, t.pos)],
      datos: datosEn(t.pos),
      texto: t.acierto
        ? `${t.pagina} está: acierto. No cuesta nada.`
        : t.sale
          ? `${t.pagina} no estaba: fallo. Salió ${t.sale} y entró ${t.pagina}.`
          : `${t.pagina} no está: fallo. Hay sitio y entra.`,
    });
  if (pendiente) {
    const texto = `Se pide ${pendiente.pagina}. No está y la caché está llena. ¿Cuál sacas?`;
    pasos.push({
      ...comun,
      fase: "elige",
      cinta: cintaEn(pendiente.pos),
      pos: pendiente.pos,
      filas: [
        {
          ...fila(quien, quien, total, turnos, pendiente.pos - 1),
          sale: undefined,
          foco: undefined,
        },
      ],
      datos: datosEn(pendiente.pos - 1),
      elegibles: pendiente.cache,
      texto,
      pregunta: {
        texto,
        opciones: pendiente.cache.map((x) => `Sacar ${x}`),
        respuesta: "",
        pista: "",
      },
    });
  }
  return pasos;
}

function revelar(
  seq: readonly Pagina[],
  k: number,
  turnos: readonly Turno[],
  quien: string,
) {
  const opt = simular(seq, k, "belady");
  const n = seq.length;
  const filas = [
    { ...fila(quien, quien, n, turnos, n), foco: undefined, sale: undefined },
    {
      ...fila("Quien sabía", "Sabía", n, opt, n),
      foco: undefined,
      sale: undefined,
    },
  ];
  return { opt, filas };
}

export function trazarJuegoCache(
  seq: readonly Pagina[],
  k: number,
  decisiones: readonly Pagina[],
): PasoCache[] {
  const partida = jugar(k, seq.length, (pos) => seq[pos]!, decisiones, false);
  const pasos = pasosDePartida(
    partida,
    k,
    seq.length,
    "Tú",
    distintas(seq),
    `Eres una caché de ${veces(k, "página", "páginas")}. Las peticiones llegan de una en una: no ves la siguiente.`,
  );
  if (partida.pendiente) return pasos;
  const { opt, filas } = revelar(seq, k, partida.turnos, "Tú");
  const tuyos = fallos(partida.turnos);
  const suyos = fallos(opt);
  pasos.push({
    ...pasos.at(-1)!,
    fase: "revela",
    cinta: seq,
    pos: seq.length - 1,
    filas,
    datos: [
      dato("Tus fallos", String(tuyos)),
      dato("Quien sabía", String(suyos), true),
      dato("Veces lo suyo", coma(tuyos / suyos)),
    ],
    texto:
      tuyos === suyos
        ? `Empataste con quien vio toda la lista: ${suyos} fallos. Lo lograste sin verla, y con otras peticiones esas mismas decisiones saldrían mal.`
        : `Tú hiciste ${tuyos} fallos. Quien vio toda la lista desde el principio hizo ${suyos}. Mira qué peticiones acertó.`,
  });
  return pasos;
}

const LETRAS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";

export function trazarAdversarioCache(
  k: number,
  decisiones: readonly Pagina[],
  auto: boolean,
): PasoCache[] {
  const paginas = [...LETRAS.slice(0, k + 1)];
  const total = 4 * k;
  const pedir = (_: number, cache: readonly Pagina[]) =>
    paginas.find((p) => !cache.includes(p))!;
  const partida = jugar(k, total, pedir, decisiones, auto);
  const quien = auto ? "LRU" : "Tú";
  const pasos = pasosDePartida(
    partida,
    k,
    total,
    quien,
    paginas,
    `Hay ${k + 1} páginas y caben ${k}: siempre queda una fuera. El adversario mira la caché y pide esa.`,
  );
  if (partida.pendiente) return pasos;
  const { seq, turnos } = partida;
  const { opt, filas } = revelar(seq, k, turnos, quien);
  const propios = fallos(turnos);
  const suyos = fallos(opt);
  const cuentas = opt.filter((t) => t.sale).map((t) => t.pos);
  const huecos = cuentas.slice(1).map((p, i) => p - cuentas[i]!);
  const hueco = huecos.length ? Math.min(...huecos) : k;
  pasos.push({
    ...pasos.at(-1)!,
    fase: "revela",
    cinta: seq,
    pos: total - 1,
    filas,
    datos: [
      dato(
        quien === "Tú" ? "Tus fallos" : "Fallos de LRU",
        `${propios} de ${total}`,
        true,
      ),
      dato("Bélády, igual lista", String(suyos)),
      dato("Razón aquí", coma(propios / suyos)),
    ],
    texto: `${propios} fallos de ${total}: hagas lo que hagas, la petición es la que no está. Bélády, con las mismas peticiones, hizo ${suyos}.`,
  });
  pasos.push({
    ...pasos.at(-1)!,
    fase: "fin",
    resaltar: cuentas,
    datos: [
      dato("Peticiones entre desalojos", `al menos ${hueco}`, true),
      dato("Razón en la secuencia larga", `≥ ${k}`, true),
    ],
    texto: `Cuando Bélády falla, saca la de uso más lejano: las otras ${k - 1} se piden antes. El siguiente fallo llega, como pronto, ${veces(k, "petición", "peticiones")} después. ${quien === "Tú" ? "Tú fallas" : "LRU falla"} en todas y él, como mucho, en una de cada ${k}: ninguna regla determinista baja de ${k}.`,
  });
  return pasos;
}

export interface Planes {
  original: Turno[];
  cambiado: Turno[];
  pos: number;
  q: Pagina;
  p: Pagina;
}

export function intercambiar(
  seq: readonly Pagina[],
  k: number,
): Planes | undefined {
  const O: Pagina[] = [];
  const C: Pagina[] = [];
  const original: Turno[] = [];
  const cambiado: Turno[] = [];
  let inicio: { pos: number; q: Pagina; p: Pagina } | undefined;
  let difiere: { a: Pagina; b: Pagina } | undefined;
  const quitar = (c: Pagina[], x: Pagina) => c.splice(c.indexOf(x), 1);

  seq.forEach((x, pos) => {
    const enO = O.includes(x);
    const enC = C.includes(x);
    let saleO: Pagina | undefined;
    let saleC: Pagina | undefined;
    if (!inicio && !enO && O.length >= k) {
      const p = elegirBelady(seq, pos, O);
      const q = O.reduce((a, b) =>
        proximoUso(seq, pos, b) < proximoUso(seq, pos, a) ? b : a,
      );
      if (proximoUso(seq, pos, p) !== proximoUso(seq, pos, q)) {
        inicio = { pos, q, p };
        difiere = { a: p, b: q };
        saleO = q;
        saleC = p;
      }
    }
    if (saleO === undefined) {
      if (!enO && O.length >= k) saleO = elegirBelady(seq, pos, O);
      if (!difiere) saleC = saleO;
      else if (x === difiere.b) {
        if (saleO === difiere.a) difiere = undefined;
        else difiere = { a: difiere.a, b: saleO! };
      } else if (x === difiere.a) {
        saleC = difiere.b;
        difiere = undefined;
      } else if (!enO) {
        if (saleO === difiere.a) {
          saleC = difiere.b;
          difiere = undefined;
        } else saleC = saleO;
      }
    }
    if (saleO !== undefined) quitar(O, saleO);
    if (!enO) O.push(x);
    if (saleC !== undefined) quitar(C, saleC);
    if (!enC) C.push(x);
    original.push({ pos, pagina: x, acierto: enO, sale: saleO, cache: [...O] });
    cambiado.push({ pos, pagina: x, acierto: enC, sale: saleC, cache: [...C] });
  });
  return inicio && { original, cambiado, ...inicio };
}

export function trazarIntercambio(
  seq: readonly Pagina[],
  k: number,
): PasoCache[] {
  const planes = intercambiar(seq, k);
  if (!planes) return [];
  const { original, cambiado, pos: e, q, p } = planes;
  const filasEn = (hasta: number) => [
    fila("Plan original", "Orig.", seq.length, original, hasta),
    fila("Plan cambiado", "Camb.", seq.length, cambiado, hasta),
  ];
  const comun = { cinta: seq, k, todas: distintas(seq) };
  const datosEn = (hasta: number) => [
    dato("Fallos del original", String(fallos(original.slice(0, hasta + 1)))),
    dato(
      "Fallos del cambiado",
      String(fallos(cambiado.slice(0, hasta + 1))),
      true,
    ),
  ];
  const primeraQ = seq.indexOf(q, e + 1);
  const pasos: PasoCache[] = [];
  for (let pos = e - 1; pos < seq.length; pos += 1) {
    const o = original[pos]!;
    const c = cambiado[pos]!;
    const iguales =
      new Set(o.cache).size === c.cache.length &&
      c.cache.every((x) => o.cache.includes(x));
    if (pos === primeraQ)
      pasos.push({
        ...comun,
        fase: "elige",
        pos,
        filas: filasEn(pos - 1).map((f) => ({
          ...f,
          sale: undefined,
          foco: undefined,
        })),
        datos: datosEn(pos - 1),
        texto: `Se pide ${q}.`,
        pregunta: {
          texto: `Se pide ${q}, la página que el plan original sacó. ¿Quién falla?`,
          opciones: ["Solo el original", "Solo el cambiado", "Los dos"],
          respuesta: "Solo el original",
          pista: `Mira en qué caché sigue ${q}.`,
        },
      });
    pasos.push({
      ...comun,
      fase: o.acierto && c.acierto ? "acierto" : "desaloja",
      pos,
      filas: filasEn(pos),
      datos: datosEn(pos),
      resaltar: pos === e ? [seq.indexOf(q, e + 1)].filter((x) => x >= 0) : [],
      texto:
        pos === e - 1
          ? `Hasta aquí los dos planes hicieron lo mismo. Viene el primer desalojo con dos opciones.`
          : pos === e
            ? `Se pide ${o.pagina}. El original saca ${q}, aunque ${p} se usa más tarde. El cambiado saca ${p} y deja ${q}.`
            : pos === primeraQ
              ? `El original falla al pedir ${q}, y el cambiado acierta: ya va un fallo por delante.${iguales ? " Las dos cachés vuelven a ser iguales." : " Si más tarde le hace falta, le cuesta un fallo y queda igual."}`
              : !o.acierto && c.acierto
                ? `Solo el original falla: el cambiado gana otro fallo de ventaja.`
                : o.acierto && !c.acierto
                  ? `Solo el cambiado falla: devuelve el fallo que había ganado, y las cachés quedan iguales.`
                  : o.acierto
                    ? `${o.pagina} está en las dos cachés.`
                    : `Los dos fallan en ${o.pagina}. El cambiado imita al original.`,
    });
  }
  const fo = fallos(original);
  const fc = fallos(cambiado);
  pasos.push({
    ...pasos.at(-1)!,
    fase: "fin",
    filas: filasEn(seq.length).map((f) => ({
      ...f,
      sale: undefined,
      foco: undefined,
    })),
    datos: datosEn(seq.length),
    resaltar: [],
    texto: `Original: ${veces(fo, "fallo", "fallos")}. Cambiado: ${fc}. Sacar la de uso más lejano no costó nada, y lo mismo vale en cada desalojo.`,
  });
  return pasos;
}

export interface Tramo {
  ini: number;
  fin: number;
  nota?: string;
}

export function cortarFases(seq: readonly Pagina[], k: number): Tramo[] {
  const fases: Tramo[] = [];
  let ini = 0;
  let vistas = new Set<Pagina>();
  seq.forEach((x, pos) => {
    if (!vistas.has(x) && vistas.size === k) {
      fases.push({ ini, fin: pos });
      ini = pos;
      vistas = new Set();
    }
    vistas.add(x);
  });
  if (seq.length) fases.push({ ini, fin: seq.length });
  return fases;
}

export type FaseFases = "pide" | "corta" | "tramo" | "fin";

export interface PasoFases extends PasoDeEscena {
  fase: FaseFases;
  cinta: readonly Pagina[];
  pos: number;
  k: number;
  tramos: readonly Tramo[];
  corridos: readonly Tramo[];
  marcas: readonly (boolean | undefined)[];
  casillas: readonly Pagina[];
  titulo: string;
  marcadas: readonly Pagina[];
  sobra?: Pagina | undefined;
  datos: DatoEscena[];
}

const vacias = (n: number) => new Array<boolean | undefined>(n).fill(undefined);

export function trazarCorte(seq: readonly Pagina[], k: number): PasoFases[] {
  const fases = cortarFases(seq, k);
  const comun = {
    cinta: seq,
    k,
    corridos: [],
    marcas: vacias(seq.length),
    titulo: "Páginas distintas en esta fase",
  };
  const pasos: PasoFases[] = [
    {
      ...comun,
      fase: "pide",
      pos: -1,
      tramos: [],
      casillas: [],
      marcadas: [],
      datos: [dato("k", String(k)), dato("Fases", "0")],
      texto: `Recorre las peticiones juntando páginas distintas. La fase se cierra justo antes de la ${k + 1}.ª distinta.`,
    },
  ];
  let preguntada = false;
  fases.forEach((f, j) => {
    const vistas: Pagina[] = [];
    for (let pos = f.ini; pos < f.fin; pos += 1) {
      const x = seq[pos]!;
      const nueva = !vistas.includes(x);
      if (j > 0 && pos === f.ini) {
        const anterior = [...new Set(seq.slice(fases[j - 1]!.ini, pos))];
        const tramos = fases.slice(0, j);
        if (!preguntada) {
          preguntada = true;
          pasos.push({
            ...comun,
            fase: "pide",
            pos,
            tramos: fases.slice(0, j - 1),
            casillas: anterior,
            marcadas: [],
            datos: [
              dato("k", String(k)),
              dato("Fases cerradas", String(j - 1)),
            ],
            texto: `Se pide ${x}.`,
            pregunta: {
              texto: `Ya hay ${k} distintas (${anterior.join(", ")}) y se pide ${x}. ¿Qué pasa con la fase?`,
              opciones: ["Sigue la fase", "Empieza otra"],
              respuesta: "Empieza otra",
              pista: `Una fase tiene como mucho ${k} páginas distintas.`,
            },
          });
        }
        pasos.push({
          ...comun,
          fase: "corta",
          pos,
          tramos,
          casillas: [x],
          marcadas: [x],
          datos: [
            dato("k", String(k)),
            dato("Fases cerradas", String(j), true),
          ],
          texto: `${x} sería la ${k + 1}.ª distinta: aquí se corta, y ${x} abre la fase ${j + 1}.`,
        });
      } else {
        pasos.push({
          ...comun,
          fase: "pide",
          pos,
          tramos: fases.slice(0, j),
          casillas: [...vistas, ...(nueva ? [x] : [])],
          marcadas: [x],
          datos: [dato("k", String(k)), dato("Fases cerradas", String(j))],
          texto: nueva
            ? `${x} es nueva en la fase: van ${vistas.length + 1} de ${k}.`
            : `${x} ya estaba en la fase: no cuenta otra vez.`,
        });
      }
      if (nueva) vistas.push(x);
    }
  });
  pasos.push({
    ...pasos.at(-1)!,
    fase: "fin",
    tramos: fases,
    marcadas: [],
    datos: [dato("k", String(k)), dato("Fases", String(fases.length), true)],
    texto: `${veces(fases.length, "fase", "fases")}: ${fases.map((f) => seq.slice(f.ini, f.fin).join(" ")).join(", ")}.`,
  });
  return pasos;
}

export function trazarFasesLru(seq: readonly Pagina[], k: number): PasoFases[] {
  const fases = cortarFases(seq, k);
  const t = simular(seq, k, "lru");
  const marcasEn = (hasta: number) =>
    seq.map((_, i) => (i <= hasta ? t[i]!.acierto : undefined));
  const tramosEn = (hasta: number) =>
    fases
      .filter((f) => f.ini <= hasta)
      .map((f) => ({
        ...f,
        nota: `${fallos(t.slice(f.ini, Math.min(f.fin, hasta + 1)))} de ${k}`,
      }));
  const comun = {
    cinta: seq,
    k,
    corridos: [],
    titulo: "LRU: en oro, lo pedido en esta fase",
  };
  const pasos: PasoFases[] = [];
  fases.forEach((f, j) => {
    const usadas: Pagina[] = [];
    for (let pos = f.ini; pos < f.fin; pos += 1) {
      const x = t[pos]!;
      usadas.push(x.pagina);
      const hasta = pos - 1;
      if (j === 1 && pos === f.ini)
        pasos.push({
          ...comun,
          fase: "pide",
          pos,
          tramos: tramosEn(hasta),
          marcas: marcasEn(hasta),
          casillas: t[hasta]!.cache,
          marcadas: [],
          datos: [
            dato("Fase", String(j)),
            dato("Fallos de LRU", String(fallos(t.slice(0, pos)))),
          ],
          texto: `Empieza otra fase.`,
          pregunta: {
            texto: `Dentro de una fase, ¿cuántas veces puede fallar LRU como mucho?`,
            opciones: [String(k), String(k + 1), "Sin límite"],
            respuesta: String(k),
            pista: `Una página pedida en la fase no sale en esa fase, y la fase tiene ${k} distintas.`,
          },
        });
      const enFase = fallos(t.slice(f.ini, pos + 1));
      pasos.push({
        ...comun,
        fase: "pide",
        pos,
        tramos: tramosEn(pos),
        marcas: marcasEn(pos),
        casillas: x.cache,
        marcadas: x.cache.filter((p) => usadas.includes(p)),
        datos: [
          dato("Fase", String(j + 1)),
          dato("Fallos en la fase", `${enFase} de ${k}`, true),
        ],
        texto: x.acierto
          ? `${x.pagina} está. Una página en oro no puede salir: para ser la menos reciente tendrían que pedirse otras ${k} distintas, y eso ya sería otra fase.`
          : x.sale
            ? `${x.pagina} falla, y sale ${x.sale}, que no se ha pedido en esta fase.`
            : `${x.pagina} falla y entra.`,
      });
    }
  });
  pasos.push({
    ...pasos.at(-1)!,
    fase: "fin",
    marcadas: [],
    datos: [
      dato("Fases", String(fases.length)),
      dato("Fallos de LRU", String(fallos(t)), true),
      dato("Límite, k por fase", String(k * fases.length)),
    ],
    texto: `Cada una de las ${k} páginas de una fase falla como mucho una vez: LRU hace ${veces(fallos(t), "fallo", "fallos")}, y nunca más de ${k} por fase.`,
  });
  return pasos;
}

export function trazarTramosOpt(
  seq: readonly Pagina[],
  k: number,
): PasoFases[] {
  const fases = cortarFases(seq, k);
  if (fases.length < 2) return [];
  const opt = simular(seq, k, "belady");
  const lru = fallos(simular(seq, k, "lru"));
  const corridos: Tramo[] = [];
  const comun = { cinta: seq, k, tramos: fases };
  const marcasEn = (hasta: number) =>
    seq.map((_, i) => (i <= hasta ? opt[i]!.acierto : undefined));
  const pasos: PasoFases[] = [];
  for (let j = 0; j + 1 < fases.length; j += 1) {
    const ini = fases[j]!.ini + 1;
    const fin = fases[j + 1]!.ini + 1;
    const p = seq[ini - 1]!;
    const otras = [...new Set(seq.slice(ini, fin).filter((x) => x !== p))];
    if (j === 0)
      pasos.push({
        ...comun,
        fase: "tramo",
        pos: ini - 1,
        corridos: [],
        marcas: marcasEn(ini - 1),
        casillas: [p],
        marcadas: [p],
        titulo: `Acaba de usarse ${p}: ocupa un lugar`,
        datos: [dato("Lugares", String(k)), dato("Quedan", String(k - 1))],
        texto: `Quita la primera petición de la fase y suma la primera de la siguiente.`,
        pregunta: {
          texto: `${p} ocupa un lugar y el tramo pide ${otras.join(", ")}. ¿Puede OPT pasarlo sin fallar?`,
          opciones: ["Sí", "No"],
          respuesta: "No",
          pista: `Son ${otras.length} páginas para ${k - 1} lugares libres.`,
        },
      });
    const f = fallos(opt.slice(ini, fin));
    corridos.push({ ini, fin, nota: `${f} ✕` });
    const caben = otras.slice(0, k - 1);
    pasos.push({
      ...comun,
      fase: "tramo",
      pos: fin - 1,
      corridos: [...corridos],
      marcas: marcasEn(fin - 1),
      casillas: [p, ...caben],
      marcadas: [p],
      sobra: otras[k - 1],
      titulo: `${p} ocupa un lugar; las demás no caben`,
      datos: [
        dato("Pide, distintas de " + p, String(otras.length)),
        dato("Lugares libres", String(k - 1)),
        dato("Fallos de OPT aquí", String(f), true),
      ],
      texto: `Este tramo pide ${veces(otras.length, "página", "páginas")} distintas de ${p}, y para ellas quedan ${k - 1} lugares. Sobra al menos una: OPT falla ${veces(f, "vez", "veces")}.`,
    });
  }
  const fo = fallos(opt);
  pasos.push({
    ...pasos.at(-1)!,
    fase: "fin",
    sobra: undefined,
    datos: [
      dato("Fallos de LRU", String(lru), true),
      dato("Fallos de OPT", String(fo)),
      dato("k × OPT + k", String(k * fo + k)),
    ],
    texto: `OPT falla al menos una vez por tramo y LRU como mucho ${k} por fase. LRU hizo ${lru}, y ${k} × ${fo} + ${k} = ${k * fo + k}: el último + ${k} es la constante del arranque.`,
  });
  return pasos;
}

export type LecturaPeticiones =
  { ok: true; k: number; secuencia: Pagina[] } | { ok: false; error: string };

export function leerPeticiones(
  texto: string,
  { kMin = 1, kMax = 5, largoMin = 2, largoMax = 14 } = {},
): LecturaPeticiones {
  const [antes, despues, ...resto] = texto.split(";");
  const uso = "Escribe k, un punto y coma y las páginas: 3; A B C A.";
  if (despues === undefined || resto.length) return { ok: false, error: uso };
  if (!/^\s*\d+\s*$/.test(antes!)) return { ok: false, error: uso };
  const k = Number(antes);
  if (k < kMin || k > kMax)
    return { ok: false, error: `k debe estar entre ${kMin} y ${kMax}.` };
  const secuencia = despues.replace(/[\s,]+/g, "").toUpperCase();
  if (!/^[A-Z]*$/.test(secuencia))
    return { ok: false, error: "Cada página es una letra de la A a la Z." };
  if (secuencia.length < largoMin)
    return { ok: false, error: `Escribe al menos ${largoMin} peticiones.` };
  if (secuencia.length > largoMax)
    return { ok: false, error: `Caben hasta ${largoMax} peticiones.` };
  return { ok: true, k, secuencia: [...secuencia] };
}

export interface SerieCarga {
  nombre: string;
  valores: readonly (number | null)[];
  tono?: "heroe" | "base" | "referencia";
}

export type FaseCarga = "mide" | "fin";

export interface PasoCarga extends PasoDeEscena {
  fase: FaseCarga;
  forma: "linea" | "barras";
  marcas: readonly (string | number)[];
  ejeX: string;
  ejeY: string;
  series: readonly SerieCarga[];
  hasta: number;
  datos: DatoEscena[];
}

const porCien = (f: number, largo: number) =>
  Number(((100 * f) / largo).toFixed(1));

export const circulo = (n: number, largo: number) =>
  Array.from({ length: largo }, (_, i) => `p${i % n}`);

export function trazarCirculo(k: number): PasoCarga[] {
  const marcas = Array.from({ length: 8 }, (_, i) => Math.max(1, k - 3) + i);
  const medir = (n: number) => {
    const seq = circulo(n, n * 100);
    return {
      lru: fallos(simular(seq, k, "lru")),
      opt: fallos(simular(seq, k, "belady")),
      largo: seq.length,
    };
  };
  const medidas = marcas.map(medir);
  const lru = medidas.map((m) => porCien(m.lru, m.largo));
  const opt = medidas.map((m) => porCien(m.opt, m.largo));
  const comun = {
    forma: "linea" as const,
    marcas,
    ejeX: "Páginas en el círculo",
    ejeY: "Fallos por cada 100",
    series: [
      { nombre: "LRU", valores: lru, tono: "heroe" as const },
      { nombre: "Bélády", valores: opt, tono: "referencia" as const },
    ],
  };
  const i = marcas.indexOf(k + 1);
  const pasos: PasoCarga[] = marcas.map((n, j) => ({
    ...comun,
    fase: "mide" as const,
    hasta: j + 1,
    datos: [
      dato("Páginas en el círculo", String(n)),
      dato("Caben", String(k)),
      dato(
        "Fallos de LRU",
        `${String(lru[j]).replace(".", ",")} por 100`,
        true,
      ),
    ],
    texto:
      n <= k
        ? `Con ${n} páginas todo cabe: tras la primera vuelta, LRU acierta siempre.`
        : n === k + 1
          ? `Una sola página de más, y LRU falla en todo: cuando vuelve a una página, acaba de sacarla.`
          : `Con ${n} páginas sigue fallando en todo, y Bélády apenas va subiendo.`,
    ...(n === k
      ? {
          pregunta: {
            texto: `Todo cabe en la caché. Si el círculo crece a ${k + 1} páginas, ¿qué le pasa a LRU?`,
            opciones: ["Falla un poco más", "Falla en todo"],
            respuesta: "Falla en todo",
            pista:
              "Sigue la vuelta: ¿cuál es la menos reciente cuando llega cada petición?",
          },
        }
      : {}),
  }));
  const m = medidas[i]!;
  const razon = m.lru / m.opt;
  pasos.push({
    ...comun,
    fase: "fin",
    hasta: marcas.length,
    datos: [
      dato(`Razón medida, ${k + 1} páginas`, coma(razon), true),
      dato("Caben, k", String(k)),
    ],
    texto: `Con ${k + 1} páginas, LRU hizo ${coma(razon)} veces los fallos de Bélády: muy cerca de ${k}. Esa es la peor secuencia, y quien recorre una tabla algo mayor que su caché se la encuentra sin querer.`,
  });
  return pasos;
}

const LARGO_CARGA = 6000;

export function cargaConLocalidad(semilla: number, largo = LARGO_CARGA) {
  const d = dados(semilla);
  const pila: number[] = [];
  let nueva = 0;
  return Array.from({ length: largo }, () => {
    const fresca = pila.length === 0 || d(100) < 5;
    const hondo = Math.min(pila.length - 1, d(2 ** (1 + d(9))));
    const p = fresca ? nueva++ : pila.splice(hondo, 1)[0]!;
    pila.unshift(p);
    return `p${p}`;
  });
}

const TAMANOS = [4, 16, 64, 256];

export function trazarLocalidad(semilla: number): PasoCarga[] {
  const seq = cargaConLocalidad(semilla);
  const medir = (p: Politica) =>
    TAMANOS.map((k) => porCien(fallos(simular(seq, k, p)), seq.length));
  const [lru, fifo, opt] = [medir("lru"), medir("fifo"), medir("belady")];
  const razon = (j: number) => lru[j]! / opt[j]!;
  const comun = {
    forma: "barras" as const,
    marcas: TAMANOS,
    ejeX: "Tamaño de la caché, k",
    ejeY: "Fallos por cada 100",
    series: [
      { nombre: "LRU", valores: lru, tono: "heroe" as const },
      { nombre: "FIFO", valores: fifo, tono: "base" as const },
      { nombre: "Bélády", valores: opt, tono: "referencia" as const },
    ],
  };
  const peor = Math.max(...TAMANOS.map((_, j) => razon(j)));
  const pasos: PasoCarga[] = TAMANOS.map((k, j) => ({
    ...comun,
    fase: "mide" as const,
    hasta: j + 1,
    datos: [
      dato("k", String(k)),
      dato("La promesa, razón", String(k)),
      dato("Razón medida", coma(razon(j)), true),
    ],
    texto: `Con k = ${k}, LRU hace ${coma(razon(j))} veces los fallos de Bélády. La promesa solo dice que no pasará de ${k}.`,
    ...(j === 1
      ? {
          pregunta: {
            texto: `Con k = ${TAMANOS[2]}, la promesa de LRU es no pasar de ${TAMANOS[2]} veces. Con estas peticiones, ¿cuánto medirá?`,
            opciones: ["Cerca de 64", "Menos de 4"],
            respuesta: razon(2) < 4 ? "Menos de 4" : "Cerca de 64",
            pista: "Aquí casi todo se repite pronto: no hay adversario.",
          },
        }
      : {}),
  }));
  pasos.push({
    ...comun,
    fase: "fin",
    hasta: TAMANOS.length,
    datos: [dato("La mayor razón medida", coma(peor), true)],
    texto: `Las peticiones repiten páginas usadas hace poco, y a eso se le llama localidad. La mayor razón medida fue ${coma(peor)}. La razón competitiva es un suelo de garantía, no una predicción.`,
  });
  return pasos;
}

const K_TRAZA = 8;
const CALIENTES = 6;
const LARGO_SEMANA = 4000;

function semana(d: (n: number) => number, primera: number) {
  return Array.from({ length: LARGO_SEMANA }, () =>
    d(100) < 70 ? `p${primera + d(CALIENTES)}` : `f${d(150)}`,
  );
}

function ajustada(traza: readonly Pagina[], k: number): Elegir {
  const veces = new Map<Pagina, number>();
  for (const p of traza) veces.set(p, (veces.get(p) ?? 0) + 1);
  const fijas = new Set(
    [...veces]
      .sort((a, b) => b[1] - a[1])
      .slice(0, k - 1)
      .map(([p]) => p),
  );
  return (cache) => cache.find((p) => !fijas.has(p)) ?? cache[0]!;
}

export function trazarTraza(semilla: number): PasoCarga[] {
  const d = dados(semilla);
  const pasada = semana(d, 0);
  const lunes = semana(d, 100);
  const medir = (p: Politica | Elegir) => {
    const t = simular([...pasada, ...lunes], K_TRAZA, p);
    return [t.slice(0, LARGO_SEMANA), t.slice(LARGO_SEMANA)].map((x) =>
      porCien(fallos(x), LARGO_SEMANA),
    );
  };
  const fija = medir(ajustada(pasada, K_TRAZA));
  const lru = medir("lru");
  const opt = medir("belady");
  const comun = {
    forma: "barras" as const,
    marcas: ["Semana pasada", "El lunes"],
    ejeX: "Con qué peticiones",
    ejeY: "Fallos por cada 100",
    series: [
      { nombre: "Ajustada", valores: fija, tono: "heroe" as const },
      { nombre: "LRU", valores: lru, tono: "base" as const },
      { nombre: "Bélády", valores: opt, tono: "referencia" as const },
    ],
  };
  const texto = (v: number) => String(v).replace(".", ",");
  return [
    {
      ...comun,
      fase: "mide",
      hasta: 1,
      datos: [
        dato("Ajustada", texto(fija[0]!), true),
        dato("LRU", texto(lru[0]!)),
        dato("Bélády", texto(opt[0]!)),
      ],
      texto: `Se grabaron ${LARGO_SEMANA} peticiones y se fijaron en la caché las páginas más pedidas. Con esas mismas peticiones, gana a LRU: ${texto(fija[0]!)} fallos por cada 100 contra ${texto(lru[0]!)}.`,
      pregunta: {
        texto:
          "El lunes los usuarios piden otras páginas. ¿Cuál aguanta mejor?",
        opciones: ["La ajustada", "LRU"],
        respuesta: fija[1]! > lru[1]! ? "LRU" : "La ajustada",
        pista: "¿Qué hace cada una con una página que nunca vio?",
      },
    },
    {
      ...comun,
      fase: "fin",
      hasta: 2,
      datos: [
        dato("Ajustada", texto(fija[1]!), true),
        dato("LRU", texto(lru[1]!)),
        dato("Bélády", texto(opt[1]!)),
      ],
      texto: `El lunes la ajustada se desmorona a ${texto(fija[1]!)}, y LRU sigue en ${texto(lru[1]!)}. La traza dice qué rinde en lo habitual; la razón competitiva, qué tan mal puede ir en lo inesperado.`,
    },
  ];
}

const SEMILLAS_MARCADO = 10;

export function marcadoConMonedas(
  seq: readonly Pagina[],
  k: number,
  semilla: number,
) {
  const d = dados(semilla);
  const cache: Pagina[] = [];
  const marcadas = new Set<Pagina>();
  let total = 0;
  for (const x of seq) {
    if (cache.includes(x)) {
      marcadas.add(x);
      continue;
    }
    total += 1;
    if (cache.length >= k) {
      if (cache.every((p) => marcadas.has(p))) marcadas.clear();
      const libres = cache.filter((p) => !marcadas.has(p));
      cache.splice(cache.indexOf(libres[d(libres.length)]!), 1);
    }
    cache.push(x);
    marcadas.add(x);
  }
  return total;
}

const TAMANOS_AZAR = [2, 4, 8, 16, 32];

export function trazarAzar(semilla: number): PasoCarga[] {
  const medidas = TAMANOS_AZAR.map((k) => {
    const seq = circulo(k + 1, (k + 1) * 300);
    const opt = fallos(simular(seq, k, "belady"));
    const lru = fallos(simular(seq, k, "lru"));
    let suma = 0;
    for (let s = 0; s < SEMILLAS_MARCADO; s += 1)
      suma += marcadoConMonedas(seq, k, semilla + s);
    return {
      lru: Number((lru / opt).toFixed(2)),
      azar: Number((suma / SEMILLAS_MARCADO / opt).toFixed(2)),
    };
  });
  const comun = {
    forma: "linea" as const,
    marcas: TAMANOS_AZAR,
    ejeX: "Tamaño de la caché, k",
    ejeY: "Veces los fallos de Bélády",
    series: [
      {
        nombre: "LRU",
        valores: medidas.map((m) => m.lru),
        tono: "base" as const,
      },
      {
        nombre: "Con monedas",
        valores: medidas.map((m) => m.azar),
        tono: "heroe" as const,
      },
    ],
  };
  const pasos: PasoCarga[] = TAMANOS_AZAR.map((k, j) => ({
    ...comun,
    fase: "mide" as const,
    hasta: j + 1,
    datos: [
      dato("k", String(k)),
      dato("LRU", coma(medidas[j]!.lru)),
      dato("Con monedas", coma(medidas[j]!.azar), true),
    ],
    texto: `La peor secuencia de LRU, en círculo de ${k + 1} páginas. LRU hace ${coma(medidas[j]!.lru)} veces los fallos de Bélády. Quien decide con monedas, ${coma(medidas[j]!.azar)} de media.`,
    ...(j === 2
      ? {
          pregunta: {
            texto: `Con k = ${TAMANOS_AZAR[3]}, LRU llegará cerca de 16 veces. ¿Y quien saca al azar una página no usada en esta vuelta?`,
            opciones: ["También cerca de 16", "Bastante menos"],
            respuesta: "Bastante menos",
            pista: "El adversario escribió las peticiones sin ver las monedas.",
          },
        }
      : {}),
  }));
  const ultimo = medidas.at(-1)!;
  pasos.push({
    ...comun,
    fase: "fin",
    hasta: TAMANOS_AZAR.length,
    datos: [
      dato("LRU, k = 32", coma(ultimo.lru)),
      dato("Con monedas, k = 32", coma(ultimo.azar), true),
    ],
    texto: `Con k = 32: ${coma(ultimo.lru)} veces contra ${coma(ultimo.azar)}. En general, con azar la razón baja de k a unas log k veces en valor esperado: el adversario no puede predecir qué página pedir.`,
  });
  return pasos;
}
