import type { PasoDeEscena, Pregunta } from "./alg-pregunta";

export type Bit = 0 | 1;

export interface Ronda {
  p: readonly Bit[];
  y: Bit;
}

const ronda = (d: string): Ronda => {
  const bits = [...d].map((c) => (c === "1" ? 1 : 0) as Bit);
  return { p: bits.slice(0, -1), y: bits.at(-1)! };
};

export const EJEMPLO: readonly Ronda[] = [
  "1101",
  "1010",
  "0111",
  "1101",
  "0011",
  "1100",
].map(ronda);

export const dec = (v: number, cifras = 2) =>
  v.toLocaleString("es", { maximumFractionDigits: cifras });

const LETRAS: Record<number, string> = {
  1: "1",
  0.5: "½",
  0.25: "¼",
  0.125: "⅛",
};

export function fraccion(w: number) {
  if (w === 0) return "0";
  if (LETRAS[w]) return LETRAS[w];
  const d = 1 / w;
  return Number.isInteger(d) && Number.isInteger(Math.log2(d))
    ? `1/${d}`
    : dec(w, 3);
}

export const nombre = (i: number) => `E${i}`;

export const NOMBRES_SERVIDOR = ["CPU", "Latencia", "Historial"];

export const lista = (v: readonly string[]) =>
  v.length < 2 ? (v[0] ?? "") : `${v.slice(0, -1).join(", ")} y ${v.at(-1)}`;

const lado = (b: Bit) => (b === 1 ? "1" : "0");

const pregunta = (
  texto: string,
  opciones: readonly string[],
  respuesta: string,
  pista: string,
): Pregunta => ({
  texto,
  opciones: [...new Set(opciones)],
  respuesta,
  pista,
});

function azar(semilla: number) {
  let s = semilla >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export type LecturaRondas =
  { ok: true; rondas: Ronda[] } | { ok: false; error: string };

export const MAX_RONDAS = 8;

export function leerRondas(texto: string): LecturaRondas {
  const trozos = texto.split(/[\s,;]+/).filter(Boolean);
  if (trozos.length < 2)
    return { ok: false, error: "Escribe al menos 2 rondas." };
  if (trozos.length > MAX_RONDAS)
    return { ok: false, error: `Caben hasta ${MAX_RONDAS} rondas.` };
  for (const t of trozos) {
    if (!/^[01]+$/.test(t))
      return { ok: false, error: `«${t}» solo puede llevar ceros y unos.` };
    if (t.length < 3 || t.length > 4)
      return {
        ok: false,
        error:
          "Cada ronda lleva un dígito por experto, 2 o 3 expertos, y la respuesta real al final.",
      };
  }
  if (new Set(trozos.map((t) => t.length)).size > 1)
    return {
      ok: false,
      error: "Todas las rondas deben tener los mismos dígitos.",
    };
  return { ok: true, rondas: trozos.map(ronda) };
}

export type LecturaBits =
  { ok: true; bits: Bit[] } | { ok: false; error: string };

export function leerBits(texto: string, largoMax = 12): LecturaBits {
  const limpio = texto.replace(/[\s,;]+/g, "");
  if (!limpio) return { ok: false, error: "Escribe unos y ceros." };
  if (!/^[01]+$/.test(limpio))
    return { ok: false, error: "Solo valen ceros y unos." };
  if (limpio.length > largoMax)
    return { ok: false, error: `Caben hasta ${largoMax} rondas.` };
  return { ok: true, bits: [...limpio].map((c) => (c === "1" ? 1 : 0)) };
}

export type Regla = "realidad" | "discrepa" | "expulsa";

export interface Vuelta {
  antes: readonly number[];
  S1: number;
  S0: number;
  predice: Bit;
  y: Bit;
  falla: boolean;
  fallan: readonly boolean[];
  castigados: readonly boolean[];
  despues: readonly number[];
  errores: readonly number[];
  m: number;
}

export function correr(
  rondas: readonly Ronda[],
  regla: Regla = "realidad",
  factor = 0.5,
): Vuelta[] {
  const n = rondas[0]?.p.length ?? 0;
  let w: number[] = Array.from({ length: n }, () => 1);
  const errores = Array.from({ length: n }, () => 0);
  let m = 0;
  return rondas.map(({ p, y }) => {
    const antes = w;
    let S1 = 0;
    let S0 = 0;
    p.forEach((b, i) => {
      if (b === 1) S1 += antes[i]!;
      else S0 += antes[i]!;
    });
    const predice: Bit = S1 >= S0 ? 1 : 0;
    const falla = predice !== y;
    if (falla) m += 1;
    const fallan = p.map((b) => b !== y);
    fallan.forEach((f, i) => {
      if (f) errores[i]! += 1;
    });
    const castigados =
      regla === "discrepa" ? p.map((b) => b !== predice) : fallan;
    const castigo = regla === "expulsa" ? 0 : factor;
    w = antes.map((v, i) => (castigados[i] ? v * castigo : v));
    return {
      antes,
      S1,
      S0,
      predice,
      y,
      falla,
      fallan,
      castigados,
      despues: w,
      errores: [...errores],
      m,
    };
  });
}

export function cotaErrores(n: number, k: number, eps = 0.5) {
  const baja = Math.log(2 / (2 - eps));
  const coef = -Math.log(1 - eps) / baja;
  const precio = Math.log(n) / baja;
  return { cota: coef * k + precio, coef, precio };
}

export const COTA_FACTOR = cotaErrores(2, 1).coef;

export type FaseBalanza =
  "inicio" | "dicen" | "pesa" | "revela" | "castiga" | "fin";

export interface PasoBalanza extends PasoDeEscena {
  fase: FaseBalanza;
  n: number;
  ronda: number;
  T: number;
  w: readonly number[];
  p?: readonly Bit[] | undefined;
  enPlato: boolean;
  S1?: number | undefined;
  S0?: number | undefined;
  predice?: Bit | undefined;
  y?: Bit | undefined;
  falla?: boolean | undefined;
  castigados?: readonly boolean[] | undefined;
  errores: readonly number[];
  m: number;
  historia: readonly { y: Bit; falla: boolean }[];
}

const pesos = (w: readonly number[]) => lista(w.map(fraccion));

function trasCastigo(v: Vuelta, regla: Regla) {
  const quienes = v.castigados.flatMap((c, i) => (c ? [nombre(i)] : []));
  const nadie = quienes.length === 0;
  if (regla === "discrepa")
    return nadie
      ? "Todos votaron como el algoritmo: nadie pierde peso, aunque hayan fallado."
      : `Con esta regla pierde peso quien votó distinto del algoritmo: ${lista(quienes)}.`;
  if (nadie) return "Todos acertaron: nadie pierde peso.";
  const fuera = regla === "expulsa";
  const uno = quienes.length === 1;
  const accion = fuera
    ? `${uno ? "se va" : "se van"} del juego, con peso 0`
    : "su peso se divide entre 2";
  const base = `${lista(quienes)} ${uno ? "falló" : "fallaron"}: ${accion}.`;
  const mayor = Math.max(...v.antes);
  const arrastra =
    !fuera &&
    v.falla &&
    v.fallan[v.antes.indexOf(mayor)] &&
    v.antes.filter((w) => w === mayor).length === 1;
  return arrastra
    ? `${base} El más pesado arrastró al algoritmo a un error, y por eso pierde la mitad.`
    : base;
}

function cierre(v: Vuelta, regla: Regla) {
  const k = Math.min(...v.errores);
  const mejor = v.errores.indexOf(k);
  if (regla === "discrepa")
    return `El algoritmo falló ${v.m} y el mejor experto ${k}. Castigar al que discrepa premia seguir a la mayoría, y la realidad no entra en la cuenta.`;
  if (regla === "expulsa") {
    const quedan = v.despues.filter((w) => w > 0).length;
    return `El algoritmo falló ${v.m} y el mejor experto ${k}. ${quedan === 0 ? "Ya no queda nadie que vote" : `Quedan ${quedan} en el juego`}: quien falla una vez no vuelve, aunque sea el mejor.`;
  }
  return `Fallos de cada experto: ${lista(v.errores.map(String))}. El algoritmo falló ${v.m}. El mejor, ${nombre(mejor)}, tiene el peso más alto: ${dec(v.despues[mejor]!, 4)}. Nadie le dijo cuál era.`;
}

export function trazarBalanza(
  rondas: readonly Ronda[],
  regla: Regla = "realidad",
  op: { preguntar?: boolean; detalle?: number } = {},
): PasoBalanza[] {
  const { preguntar = false, detalle = 0 } = op;
  const vueltas = correr(rondas, regla);
  const n = rondas[0]?.p.length ?? 0;
  const T = rondas.length;
  const pasos: PasoBalanza[] = [];
  const base = (r: number, hasta: number) => {
    const previa = vueltas[r - 1];
    return {
      n,
      ronda: r,
      T,
      w: vueltas[r]?.antes ?? [],
      p: rondas[r]?.p,
      enPlato: false,
      errores: previa?.errores ?? Array.from({ length: n }, () => 0),
      m: previa?.m ?? 0,
      historia: vueltas
        .slice(0, hasta)
        .map((v) => ({ y: v.y, falla: v.falla })),
    };
  };
  pasos.push({
    ...base(0, 0),
    p: undefined,
    fase: "inicio",
    texto: `${n} expertos, todos con peso 1: nadie sabe aún quién es bueno. Cada bloque es el voto de un experto, y su altura es su peso.`,
  });
  vueltas.forEach((v, r) => {
    const conDetalle = r < detalle;
    const quiere = preguntar && r > 0;
    const pidePrediccion = quiere && r % 2 === 1;
    const pideCastigo = quiere && r % 2 === 0;
    if (conDetalle || pidePrediccion)
      pasos.push({
        ...base(r, r),
        fase: "dicen",
        texto: `Ronda ${r + 1}. Cada experto dice 0 o 1. Pesan ${pesos(v.antes)}.`,
        pregunta: pidePrediccion
          ? pregunta(
              `Ronda ${r + 1}. Con estos pesos y estos votos, ¿qué predice el algoritmo?`,
              ["1", "0"],
              lado(v.predice),
              "Suma el peso de los que dicen 1 y el de los que dicen 0: gana el lado que pesa más.",
            )
          : undefined,
      });
    const empate = v.S1 === v.S0;
    pasos.push({
      ...base(r, r),
      fase: "pesa",
      enPlato: true,
      S1: v.S1,
      S0: v.S0,
      predice: v.predice,
      texto: empate
        ? `Ronda ${r + 1}. Cada bloque cae del lado que votó. Empate a ${dec(v.S1, 4)}: se resuelve a favor de 1.`
        : `Ronda ${r + 1}. Cada bloque cae del lado que votó: ${dec(v.S1, 4)} contra ${dec(v.S0, 4)}. El algoritmo predice ${lado(v.predice)}.`,
    });
    const correcto = lista(
      v.castigados.flatMap((c, i) => (c ? [nombre(i)] : [])),
    );
    if (conDetalle || pideCastigo) {
      const estaVa = correcto || "Nadie";
      const conMayoria = lista(
        rondas[r]!.p.flatMap((b, i) => (b !== v.predice ? [nombre(i)] : [])),
      );
      const todos = lista(rondas[r]!.p.map((_, i) => nombre(i)));
      pasos.push({
        ...base(r, r + 1),
        fase: "revela",
        enPlato: true,
        S1: v.S1,
        S0: v.S0,
        predice: v.predice,
        y: v.y,
        falla: v.falla,
        texto: `La respuesta real es ${lado(v.y)}. El algoritmo ${v.falla ? "falla" : "acierta"}.`,
        pregunta: pideCastigo
          ? pregunta(
              `La respuesta real es ${lado(v.y)}. ¿Quién pierde peso?`,
              [estaVa, conMayoria || "Nadie", todos],
              estaVa,
              regla === "discrepa"
                ? "Con esta regla importa quién votó distinto del algoritmo."
                : "Compara cada experto con la respuesta real, no con lo que dijo el algoritmo.",
            )
          : undefined,
      });
    }
    pasos.push({
      ...base(r, r + 1),
      fase: "castiga",
      w: v.despues,
      errores: v.errores,
      m: v.m,
      y: v.y,
      predice: v.predice,
      falla: v.falla,
      castigados: v.castigados,
      S1: v.S1,
      S0: v.S0,
      texto: `La respuesta era ${lado(v.y)}. ${trasCastigo(v, regla)}`,
    });
  });
  const fin = vueltas.at(-1)!;
  pasos.push({
    ...base(T - 1, T),
    p: undefined,
    fase: "fin",
    w: fin.despues,
    errores: fin.errores,
    m: fin.m,
    texto: cierre(fin, regla),
  });
  return pasos;
}

export function trazarProtocolo(rondas: readonly Ronda[]): PasoBalanza[] {
  const vueltas = correr(rondas);
  const n = rondas[0]?.p.length ?? 0;
  const T = rondas.length;
  const vacio = Array.from({ length: n }, () => 0);
  const pasos: PasoBalanza[] = [];
  vueltas.forEach((v, r) => {
    const comun = {
      n,
      ronda: r,
      T,
      w: v.antes,
      p: rondas[r]!.p,
      enPlato: false,
      m: 0,
    };
    const antes = vueltas[r - 1]?.errores ?? vacio;
    const historia = (hasta: number) =>
      vueltas.slice(0, hasta).map((x) => ({ y: x.y, falla: false }));
    pasos.push({
      ...comun,
      fase: "dicen",
      errores: antes,
      historia: historia(r),
      texto: `Ronda ${r + 1}. Los tres predicen si el servidor aguantará: 1 es que sí, 0 es que no.`,
    });
    const fallan = v.fallan.flatMap((f, i) =>
      f ? [NOMBRES_SERVIDOR[i]!] : [],
    );
    pasos.push({
      ...comun,
      fase: "castiga",
      y: v.y,
      castigados: v.fallan,
      errores: v.errores,
      historia: historia(r + 1),
      texto: `Pasó ${lado(v.y)}. ${fallan.length ? `${lista(fallan)} ${fallan.length === 1 ? "falló" : "fallaron"}.` : "Todos acertaron."}`,
    });
  });
  const fin = vueltas.at(-1)!;
  pasos.push({
    n,
    ronda: T - 1,
    T,
    w: fin.despues,
    enPlato: false,
    m: 0,
    fase: "fin",
    errores: fin.errores,
    historia: vueltas.map((x) => ({ y: x.y, falla: false })),
    texto: `Fallos: ${lista(fin.errores.map(String))}. Nadie acertó siempre. El que lleva menos fallos lo es hasta ahora: nada dice que acertará en la siguiente ronda.`,
  });
  return pasos;
}

export type FaseLider = "inicio" | "sigue" | "responde" | "decide" | "fin";

export interface PasoLider extends PasoDeEscena {
  fase: FaseLider;
  T: number;
  ronda: number;
  sigues?: 0 | 1 | undefined;
  tuya?: Bit | undefined;
  y?: Bit | undefined;
  errores: readonly [number, number];
  m: number;
  historia: readonly { tuya: Bit; y: Bit }[];
}

const dicho = (e: 0 | 1): Bit => (e === 0 ? 1 : 0);

export function trazarLider(reales?: readonly Bit[], T = 6): PasoLider[] {
  const total = reales?.length ?? T;
  const pasos: PasoLider[] = [];
  const errores: [number, number] = [0, 0];
  const historia: { tuya: Bit; y: Bit }[] = [];
  let m = 0;
  const foto = () => ({
    T: total,
    errores: [...errores] as [number, number],
    m,
    historia: [...historia],
  });
  pasos.push({
    ...foto(),
    fase: "inicio",
    ronda: 0,
    texto: `E0 dice siempre 1 y E1 dice siempre 0. Sigues al que lleva menos errores; si empatan, a E0.${reales ? "" : " El adversario mira a quién sigues antes de responder."}`,
  });
  for (let r = 0; r < total; r += 1) {
    const sigues: 0 | 1 = errores[1] < errores[0] ? 1 : 0;
    const tuya = dicho(sigues);
    const y = reales ? reales[r]! : ((1 - tuya) as Bit);
    const conPregunta = !reales && r === 1;
    pasos.push({
      ...foto(),
      fase: "sigue",
      ronda: r,
      sigues: conPregunta ? undefined : sigues,
      tuya: conPregunta ? undefined : tuya,
      texto: `Ronda ${r + 1}. ${errores[0] === errores[1] ? "Empate en errores, así que sigues a E0" : `Sigues a ${nombre(sigues)}, que lleva menos errores`} y dices ${tuya}.`,
      pregunta: conPregunta
        ? pregunta(
            `Ronda 2. E0 lleva ${errores[0]} y E1 lleva ${errores[1]}. ¿A quién sigues?`,
            ["E0", "E1"],
            nombre(sigues),
            "Se sigue al que lleva menos errores.",
          )
        : undefined,
    });
    if (!reales && r === 2)
      pasos.push({
        ...foto(),
        fase: "sigue",
        ronda: r,
        sigues,
        tuya,
        texto: `Ronda ${r + 1}. Dices ${tuya}.`,
        pregunta: pregunta(
          `Dices ${tuya}. El adversario ya lo vio. ¿Qué responde?`,
          ["0", "1"],
          lado(y),
          "Quiere que falles: responde lo contrario de lo que dijiste.",
        ),
      });
    errores[0] += y !== dicho(0) ? 1 : 0;
    errores[1] += y !== dicho(1) ? 1 : 0;
    if (tuya !== y) m += 1;
    historia.push({ tuya, y });
    pasos.push({
      ...foto(),
      fase: "responde",
      ronda: r,
      sigues,
      tuya,
      y,
      texto:
        tuya === y
          ? `La respuesta es ${y}: aciertas. Falló ${nombre(y === 1 ? 1 : 0)}.`
          : `La respuesta es ${y}: fallas, junto con ${nombre(sigues)}. El otro experto acaba de acertar.`,
    });
  }
  const k = Math.min(...errores);
  pasos.push({
    ...foto(),
    fase: "fin",
    ronda: total - 1,
    texto:
      m === total
        ? `Fallaste ${m} de ${total}. Los expertos: ${errores[0]} y ${errores[1]}. Saltas siempre al que acaba de acertar, justo cuando le toca fallar.`
        : `Fallaste ${m} de ${total}; el mejor experto, ${k}. Esta secuencia no te castigó tanto: prueba a alternar 0 y 1.`,
  });
  return pasos;
}

export const DIGO_1 = "Digo 1";
export const DIGO_0 = "Digo 0";

export function trazarApuesta(decisiones: readonly Bit[], T = 6): PasoLider[] {
  const pasos: PasoLider[] = [];
  const errores: [number, number] = [0, 0];
  const historia: { tuya: Bit; y: Bit }[] = [];
  let m = 0;
  const foto = () => ({
    T,
    errores: [...errores] as [number, number],
    m,
    historia: [...historia],
  });
  for (let r = 0; r < T; r += 1) {
    const d = decisiones[r];
    const texto = `Ronda ${r + 1}. Elige lo que quieras: el adversario lo verá antes de responder.`;
    pasos.push({
      ...foto(),
      fase: "decide",
      ronda: r,
      texto,
      pregunta:
        d === undefined
          ? { texto, opciones: [DIGO_1, DIGO_0], respuesta: "", pista: "" }
          : undefined,
    });
    if (d === undefined) return pasos;
    const y = (1 - d) as Bit;
    errores[0] += y !== 1 ? 1 : 0;
    errores[1] += y !== 0 ? 1 : 0;
    m += 1;
    historia.push({ tuya: d, y });
    pasos.push({
      ...foto(),
      fase: "responde",
      ronda: r,
      tuya: d,
      y,
      texto: `Dijiste ${d}, así que responde ${y}. Uno de los dos expertos falla; tú, también.`,
    });
  }
  const k = Math.min(...errores);
  pasos.push({
    ...foto(),
    fase: "fin",
    ronda: T - 1,
    texto: `Fallaste ${T} de ${T}, y el mejor experto ${k}. Cada ronda exactamente un experto falla, así que entre los dos suman ${T}: el mejor falla ${T / 2} o menos. Ninguna regla sin azar baja de 2 veces el mejor.`,
  });
  return pasos;
}

export type FaseTecho = "inicio" | "vota" | "corta" | "fin";

export interface PasoTecho extends PasoDeEscena {
  fase: FaseTecho;
  n: number;
  ronda: number;
  w: readonly number[];
  fallan?: readonly boolean[] | undefined;
  algFalla?: boolean | undefined;
  W: number;
  antes?: number | undefined;
  techo: number;
  m: number;
  mejor: number;
  kMejor: number;
}

const suma = (v: readonly number[]) => v.reduce((a, b) => a + b, 0);

export function trazarTecho(
  rondas: readonly Ronda[],
  preguntar = false,
): PasoTecho[] {
  const v = correr(rondas);
  const n = rondas[0]?.p.length ?? 0;
  const fin = v.at(-1)!;
  const mejor = fin.errores.indexOf(Math.min(...fin.errores));
  let preguntado = !preguntar;
  const pasos: PasoTecho[] = [
    {
      fase: "inicio",
      n,
      ronda: 0,
      w: v[0]!.antes,
      W: n,
      techo: n,
      m: 0,
      mejor,
      kMejor: 0,
      texto: `Cada trozo de la barra es el peso de un experto; toda la barra es W, la suma de todos. Empieza en W = ${n}.`,
    },
  ];
  v.forEach((r, i) => {
    const W = suma(r.antes);
    const malo = suma(r.antes.filter((_, e) => r.fallan[e]));
    const mPrevia = v[i - 1]?.m ?? 0;
    const comun = {
      n,
      ronda: i,
      fallan: r.fallan,
      algFalla: r.falla,
      mejor,
    };
    const preguntaAqui = r.falla && !preguntado;
    if (preguntaAqui) preguntado = true;
    pasos.push({
      ...comun,
      fase: "vota",
      w: r.antes,
      W,
      techo: n * 0.75 ** mPrevia,
      m: mPrevia,
      kMejor: v[i - 1]?.errores[mejor] ?? 0,
      texto: r.falla
        ? `Ronda ${i + 1}: el algoritmo falló. Lo rayado pesa ${dec(malo, 4)} de ${dec(W, 4)}: al menos la mitad, porque ese lado ganó la votación.`
        : `Ronda ${i + 1}: el algoritmo acertó. Lo rayado pesa ${dec(malo, 4)} de ${dec(W, 4)}: como mucho la mitad.`,
      pregunta: preguntaAqui
        ? pregunta(
            `Ronda ${i + 1}: el algoritmo falló. ¿Cuánto del peso estaba, como mínimo, en lo rayado?`,
            ["Al menos la mitad", "Menos de la mitad", "Todo"],
            "Al menos la mitad",
            "El algoritmo siguió al lado que pesaba más, y ese lado se equivocó.",
          )
        : undefined,
    });
    const nuevo = suma(r.despues);
    pasos.push({
      ...comun,
      fase: "corta",
      w: r.despues,
      W: nuevo,
      antes: W,
      techo: n * 0.75 ** r.m,
      m: r.m,
      kMejor: r.errores[mejor]!,
      texto: r.falla
        ? `Lo rayado se parte entre 2: W pasa de ${dec(W, 4)} a ${dec(nuevo, 4)}. Se perdió al menos un cuarto, así que queda ¾ de W o menos.`
        : `W pasa de ${dec(W, 4)} a ${dec(nuevo, 4)}. Los pesos nunca suben: las rondas en que acierta no estorban.`,
    });
  });
  const W = suma(fin.despues);
  const k = fin.errores[mejor]!;
  pasos.push({
    fase: "fin",
    n,
    ronda: rondas.length - 1,
    w: fin.despues,
    W,
    techo: n * 0.75 ** fin.m,
    m: fin.m,
    mejor,
    kMejor: k,
    texto: `Quedó (½)^${k} = ${dec(0.5 ** k, 4)} ≤ W = ${dec(W, 4)} ≤ ${n} × (¾)^${fin.m} = ${dec(n * 0.75 ** fin.m, 4)}. W no puede bajar del peso del mejor, y cada error del algoritmo lo empuja hacia abajo.`,
  });
  return pasos;
}

export type FaseCuna = "techo" | "suelo" | "corre" | "cruce" | "fin";

export interface PasoCuna extends PasoDeEscena {
  fase: FaseCuna;
  n: number;
  k: number;
  eps: number;
  cota: number;
  coef: number;
  precio: number;
  puntos: readonly { m: number; l: number }[];
  verTecho: boolean;
  verSuelo: boolean;
  verCruce: boolean;
}

function camino(v: readonly Vuelta[], n: number) {
  return [
    { m: 0, l: Math.log2(n) },
    ...v.map((r) => ({ m: r.m, l: Math.log2(suma(r.despues)) })),
  ];
}

export function trazarCuna(rondas: readonly Ronda[]): PasoCuna[] {
  const v = correr(rondas);
  const n = rondas[0]?.p.length ?? 0;
  const fin = v.at(-1)!;
  const k = Math.min(...fin.errores);
  const c = cotaErrores(n, k);
  const puntos = camino(v, n);
  const comun = {
    n,
    k,
    eps: 0.5,
    cota: c.cota,
    coef: c.coef,
    precio: c.precio,
  };
  const pasos: PasoCuna[] = [
    {
      ...comun,
      fase: "techo",
      puntos: puntos.slice(0, 1),
      verTecho: true,
      verSuelo: false,
      verCruce: false,
      texto: `A la derecha, los errores del algoritmo; hacia arriba, W en escala de potencias de 2. El techo baja con cada error: W ≤ ${n} × (¾)^m.`,
    },
    {
      ...comun,
      fase: "suelo",
      puntos: puntos.slice(0, 1),
      verTecho: true,
      verSuelo: true,
      verCruce: false,
      texto: `El mejor experto falló ${k} veces: pesa (½)^${k}, y W no puede ser menor que el peso de uno. Ese es el suelo.`,
    },
  ];
  for (let i = 1; i < puntos.length; i += 1)
    pasos.push({
      ...comun,
      fase: "corre",
      puntos: puntos.slice(0, i + 1),
      verTecho: true,
      verSuelo: true,
      verCruce: false,
      texto: v[i - 1]!.falla
        ? `Ronda ${i}: un error más. El punto salta a la derecha y baja.`
        : `Ronda ${i}: acierto. El punto no avanza a la derecha; como mucho, baja.`,
    });
  const techoEntero = Math.floor(c.cota);
  pasos.push({
    ...comun,
    fase: "cruce",
    puntos,
    verTecho: true,
    verSuelo: true,
    verCruce: false,
    texto: `Techo y suelo se cruzan en m = ${dec(c.cota)}. Más allá el techo queda bajo el suelo, y eso no puede pasar.`,
    pregunta: pregunta(
      `Con ${n} expertos y un mejor de ${k} errores, ¿cuántos errores puede llegar a cometer el algoritmo, como máximo?`,
      [String(techoEntero), String(techoEntero + 4), String(k)],
      String(techoEntero),
      "Mira dónde se cruzan la línea que baja y la línea plana.",
    ),
  });
  pasos.push({
    ...comun,
    fase: "fin",
    puntos,
    verTecho: true,
    verSuelo: true,
    verCruce: true,
    texto: `m ≤ (k + log₂ ${n}) / log₂(4/3) = ${dec(c.cota)}, y en esta secuencia m = ${fin.m}. Sin suponer nada sobre la entrada: dos fuerzas opuestas, y entre ellas queda encerrado m.`,
  });
  return pasos;
}

export function trazarCota(n: number, k: number): PasoCuna[] {
  const sinError = cotaErrores(n, 0);
  const c = cotaErrores(n, k);
  const comun = {
    n,
    eps: 0.5,
    coef: c.coef,
    precio: c.precio,
    puntos: [],
    verTecho: true,
    verSuelo: true,
    verCruce: true,
  };
  return [
    {
      ...comun,
      fase: "techo",
      k: 0,
      cota: sinError.cota,
      texto: `Si el mejor no fallara nunca, k = 0 y el suelo queda en 1. Con ${n} expertos, log₂ ${n} = ${dec(Math.log2(n))}: el algoritmo falla como mucho ${dec(sinError.cota, 1)} veces. Es lo que cuesta no saber quién es el mejor.`,
    },
    {
      ...comun,
      fase: "suelo",
      k,
      cota: c.cota,
      texto: `Con k = ${k} el suelo baja y el cruce se aleja: ${dec(c.coef)} × ${k} más ${dec(c.precio, 1)}, en total ${dec(c.cota, 1)}. Cada error del mejor le da al algoritmo unos 2,41 errores de margen.`,
    },
    {
      ...comun,
      fase: "fin",
      k,
      cota: c.cota,
      texto: `m ≤ ${dec(c.coef)} × (${k} + ${dec(Math.log2(n))}) = ${dec(c.cota, 1)}, sea cual sea la secuencia. Más expertos cuestan poco: n pasa por un logaritmo.`,
    },
  ];
}

const EPSILONES = [0.5, 0.25, 0.1, 0.01];

export function trazarSuave(
  rondas: readonly Ronda[],
  eps?: number,
): PasoCuna[] {
  const lista = eps === undefined ? EPSILONES : [0.5, eps];
  const n = rondas[0]?.p.length ?? 0;
  return lista.map((e) => {
    const v = correr(rondas, "realidad", 1 - e);
    const fin = v.at(-1)!;
    const k = Math.min(...fin.errores);
    const c = cotaErrores(n, k, e);
    return {
      fase: "fin",
      n,
      k,
      eps: e,
      cota: c.cota,
      coef: c.coef,
      precio: c.precio,
      puntos: camino(v, n),
      verTecho: true,
      verSuelo: true,
      verCruce: true,
      texto: `Con ε = ${dec(e)}: ${dec(c.coef)} errores por cada error del mejor, y ${dec(c.precio, 1)} por no saber quién es. ${e === 0.5 ? "Es dividir entre 2." : "La constante baja hacia 2, y a cambio sube el precio de no saber."}`,
    };
  });
}

export interface Seg {
  nombre: string;
  valor: number;
  falla?: boolean | undefined;
}

export interface Tira {
  titulo: string;
  segs: readonly Seg[];
}

export interface DatoVista {
  nombre: string;
  valor: string;
  activa?: boolean;
}

export interface SerieCurva {
  nombre: string;
  valores: readonly (number | null)[];
  tono?: "heroe" | "base" | "referencia";
}

export interface Curva {
  forma: "linea" | "barras";
  marcas: readonly (string | number)[];
  ejeX: string;
  ejeY: string;
  series: readonly SerieCurva[];
  hasta?: number;
}

export type FaseSorteo =
  | "reparto"
  | "fallan"
  | "sortea"
  | "corta"
  | "juega"
  | "mide"
  | "clasifica"
  | "sube"
  | "fin";

export interface PasoSorteo extends PasoDeEscena {
  fase: FaseSorteo;
  tiras: readonly Tira[];
  datos: readonly DatoVista[];
  tiros?: readonly number[];
  medido?: number;
  M?: number;
  k?: number;
  curva?: Curva;
  reaccion?: { sin: number | null; con: number | null };
  erroresVoto?: number;
  brecha?: number;
}

const dato = (nombre: string, valor: string, activa = false): DatoVista => ({
  nombre,
  valor,
  activa,
});

const SORTEOS = 1000;

export function trazarRonda(
  quienes: readonly number[] = [0, 2],
  semilla = 5,
): PasoSorteo[] {
  const eps = 0.5;
  const w = [1, 0.5, 0.25];
  const W = suma(w);
  const septimos = w.map((v) => Math.round((v * 7) / W));
  const falla = w.map((_, i) => quienes.includes(i));
  const partes = septimos.reduce((a, s, i) => a + (falla[i] ? s : 0), 0);
  const F = partes / 7;
  const nombres = lista(quienes.map(nombre));
  const tira = (v: readonly number[], marcar: boolean): Tira[] => [
    {
      titulo: "Peso de cada experto",
      segs: v.map((valor, i) => ({
        nombre: nombre(i),
        valor,
        falla: marcar && falla[i],
      })),
    },
  ];
  const azaroso = azar(semilla);
  const tiros: number[] = [];
  let caen = 0;
  for (let t = 0; t < SORTEOS; t += 1) {
    const u = azaroso() * W;
    let acum = 0;
    const elegido = w.findIndex((v) => {
      acum += v;
      return u < acum;
    });
    if (falla[elegido]) caen += 1;
    if (tiros.length < 60) tiros.push(u / W);
  }
  const medido = caen / SORTEOS;
  const despues = w.map((v, i) => (falla[i] ? v * (1 - eps) : v));
  const nuevo = suma(despues);
  const uno = quienes.length === 1;
  const base = [dato("W", dec(W, 4)), dato("ε", dec(eps))];
  return [
    {
      fase: "reparto",
      tiras: tira(w, false),
      datos: [...base, dato("Fallar", "?"), dato("Sorteos", "0")],
      texto: `En vez de votar, sorteas un experto y sigues lo que diga. Cada uno ocupa en la cinta lo que pesa: ${septimos.map((s) => `${s}/7`).join(", ")}.`,
    },
    {
      fase: "fallan",
      tiras: tira(w, true),
      datos: [
        ...base,
        dato("Fallar", `${partes}/7`, true),
        dato("Sorteos", "0"),
      ],
      texto: `${nombres} ${uno ? "falla" : "fallan"} esta ronda: lo rayado ocupa ${partes}/7 de la cinta. Esa fracción se llama F, y es tu probabilidad de fallar.`,
      pregunta: pregunta(
        `${nombres} ${uno ? "falla" : "fallan"} esta ronda. ¿Qué probabilidad tienes de haber fallado?`,
        [`${partes}/7`, `${7 - partes}/7`, "1/2"],
        `${partes}/7`,
        "Sumas lo que ocupan en la cinta quienes fallan.",
      ),
    },
    {
      fase: "sortea",
      tiras: tira(w, true),
      tiros,
      medido,
      datos: [
        ...base,
        dato("Fallar", `${partes}/7`),
        dato("Sorteos", `${caen} de ${SORTEOS} fallan`, true),
      ],
      texto: `Sorteada ${SORTEOS} veces, cayó en lo rayado ${dec(medido * 100, 1)} % de las veces. F = ${partes}/7 es ${dec(F * 100, 1)} %.`,
    },
    {
      fase: "corta",
      tiras: tira(despues, true),
      datos: [
        dato("W", dec(nuevo, 4), true),
        dato("ε", dec(eps)),
        dato("Fallar", `${partes}/7`),
        dato("W × (1 − εF)", dec(W * (1 - eps * F), 4)),
      ],
      texto: `Quien falló pierde la parte ε de su peso. W baja de ${dec(W, 4)} a ${dec(nuevo, 4)}, justo ${dec(W, 4)} × (1 − ½ × ${partes}/7). Si F es grande, W cae mucho: el adversario no puede repetirlo gratis.`,
    },
  ];
}

export function trazarDuelo(reales?: readonly Bit[], T = 8): PasoSorteo[] {
  const eps = 0.5;
  const total = reales?.length ?? T;
  const w = [1, 1];
  const errores = [0, 0];
  let M = 0;
  const tira = (falla?: readonly boolean[]): Tira[] => [
    {
      titulo: "Probabilidad de seguir a cada experto",
      segs: w.map((valor, i) => ({
        nombre: i === 0 ? "E0 dice 1" : "E1 dice 0",
        valor,
        falla: falla?.[i],
      })),
    },
  ];
  const datos = (r: number, F?: number) => [
    dato("Ronda", `${r} de ${total}`),
    dato("F", F === undefined ? "?" : dec(F, 3), F !== undefined),
    dato("Tus errores esperados", dec(M, 2)),
    dato("Mejor experto", String(Math.min(...errores))),
  ];
  const pasos: PasoSorteo[] = [
    {
      fase: "reparto",
      tiras: tira(),
      datos: datos(0),
      M: 0,
      k: 0,
      texto: reales
        ? "Los mismos dos expertos, ahora sorteados. Tú eliges las respuestas reales."
        : "Los mismos dos expertos, ahora sorteados. El adversario ve los pesos, pero no el resultado del sorteo.",
    },
  ];
  for (let r = 0; r < total; r += 1) {
    const W = suma(w);
    const Fsi0 = w[0]! / W;
    const Fsi1 = w[1]! / W;
    const y: Bit = reales ? reales[r]! : Fsi1 > Fsi0 ? 1 : 0;
    if (!reales && r === 1)
      pasos.push({
        fase: "juega",
        tiras: tira(),
        datos: datos(r),
        M,
        k: Math.min(...errores),
        texto: `E0 ocupa ${dec(Fsi0 * 100, 0)} % y E1 ${dec(Fsi1 * 100, 0)} %.`,
        pregunta: pregunta(
          `El adversario quiere que F sea lo más grande posible. ¿Qué responde en la ronda ${r + 1}?`,
          ["1", "0"],
          lado(y),
          "Con respuesta 1 falla E1; con respuesta 0 falla E0. Le conviene que falle el que ocupa más cinta.",
        ),
      });
    const falla = [y !== 1, y !== 0];
    const F = falla[0] ? Fsi0 : Fsi1;
    M += F;
    falla.forEach((f, i) => {
      if (f) errores[i]! += 1;
    });
    const antes = tira(falla);
    const antesDatos = datos(r + 1, F);
    pasos.push({
      fase: "juega",
      tiras: antes,
      datos: antesDatos,
      M,
      k: Math.min(...errores),
      texto: `Ronda ${r + 1}: la respuesta es ${y}. Lo rayado es tu probabilidad de fallar, ${dec(F, 3)}. Ya no hay una respuesta que te haga fallar con certeza.`,
    });
    falla.forEach((f, i) => {
      if (f) w[i]! *= 1 - eps;
    });
  }
  const k = Math.min(...errores);
  pasos.push({
    fase: "fin",
    tiras: tira(),
    datos: datos(total),
    M,
    k,
    texto: `Errores esperados: ${dec(M)} de ${total}. El mejor experto: ${k}. Sin dado, el adversario te hacía fallar las ${total}. Con ε más pequeño te acercas más al mejor.`,
  });
  return pasos;
}

export type Escenario = "adversario" | "uno-bueno" | "nadie" | "cambia";

export interface OpcionesHedge {
  suelo?: number;
  normalizar?: boolean;
  ventana?: number;
}

export function jugarHedge(
  escenario: Escenario,
  n: number,
  T: number,
  eps: number,
  semilla: number,
  op: OpcionesHedge = {},
) {
  const { suelo = 0, normalizar = true, ventana = 0 } = op;
  const r = azar(semilla);
  const w = new Float64Array(n).fill(1);
  const fallos = new Float64Array(n);
  const p = new Uint8Array(n);
  const ventanas: number[] = [];
  let M = 0;
  let acum = 0;
  let tocados = 0;
  for (let t = 0; t < T; t += 1) {
    let W = 0;
    let unos = 0;
    let y = r() < 0.5 ? 0 : 1;
    for (let i = 0; i < n; i += 1) {
      let dice: number;
      if (escenario === "uno-bueno" && i === 0) dice = r() < 0.9 ? y : 1 - y;
      else if (escenario === "cambia" && i === (t < T / 2 ? 0 : 1)) dice = y;
      else dice = r() < 0.5 ? 0 : 1;
      p[i] = dice;
      W += w[i]!;
      if (dice === 1) unos += w[i]!;
    }
    if (escenario === "adversario") y = unos > W - unos ? 0 : 1;
    const F = (y === 1 ? W - unos : unos) / W;
    M += F;
    acum += F;
    if (ventana && (t + 1) % ventana === 0) {
      ventanas.push(acum / ventana);
      acum = 0;
    }
    let nuevo = 0;
    for (let i = 0; i < n; i += 1) {
      if (p[i] !== y) {
        fallos[i]! += 1;
        w[i]! *= 1 - eps;
      }
      nuevo += w[i]!;
      tocados += 1;
    }
    if (normalizar)
      for (let i = 0; i < n; i += 1) {
        const v = w[i]! / nuevo;
        w[i] = suelo ? Math.max(v, suelo) : v;
      }
  }
  return { M, k: Math.min(...fallos), tocados, ventanas };
}

export const cotaArrepentimiento = (n: number, T: number) =>
  2 * Math.sqrt(T * Math.log(n));

export const MARCAS_T = [100, 200, 400, 800, 1600, 3200, 6400, 12800];

const NOMBRE_ESCENARIO: Record<Escenario, string> = {
  adversario: "El adversario elige cada respuesta viendo los pesos.",
  "uno-bueno": "Uno de los expertos acierta 9 de cada 10.",
  nadie: "Todos aciertan a cara o cruz.",
  cambia: "Un experto es perfecto hasta la mitad; luego lo es otro.",
};

export function trazarArrepentimiento(
  escenario: Escenario,
  n: number,
  vista: "total" | "por-ronda",
): PasoSorteo[] {
  const filas = MARCAS_T.map((T) => {
    const eps = Math.min(0.5, Math.sqrt(Math.log(n) / T));
    const j = jugarHedge(escenario, n, T, eps, 2026 + T);
    return { T, eps, ...j, r: j.M - j.k, cota: cotaArrepentimiento(n, T) };
  });
  const porRonda = vista === "por-ronda";
  const redondo = (v: number) => Math.round(v * 100) / 100;
  const curva = (hasta: number): Curva => ({
    forma: "linea",
    marcas: MARCAS_T,
    ejeX: "Rondas T",
    ejeY: porRonda ? "% de las rondas" : "Rondas de más",
    hasta,
    series: [
      {
        nombre: "Arrepentimiento medido",
        tono: "heroe",
        valores: filas.map((f) => redondo(porRonda ? (100 * f.r) / f.T : f.r)),
      },
      {
        nombre: "Cota",
        tono: "referencia",
        valores: filas.map((f) =>
          redondo(porRonda ? (100 * f.cota) / f.T : f.cota),
        ),
      },
    ],
  });
  return filas.flatMap((f, i) => {
    const datos = [
      dato("Rondas T", String(f.T)),
      dato("ε", dec(f.eps, 3)),
      dato("Tus errores esperados", dec(f.M, 1)),
      dato("Mejor experto", String(f.k)),
      dato(
        porRonda ? "Por ronda" : "Arrepentimiento",
        porRonda ? `${dec((100 * f.r) / f.T, 2)} %` : dec(f.r, 1),
        true,
      ),
      dato("Pesos tocados", String(f.tocados)),
    ];
    const paso: PasoSorteo = {
      fase: "mide",
      tiras: [],
      datos,
      curva: curva(i + 1),
      texto:
        i === 0
          ? `${NOMBRE_ESCENARIO[escenario]} ${n} expertos, ${f.T} rondas: fallaste ${dec(f.M, 1)} esperados y el mejor ${f.k}. La diferencia, ${dec(f.r, 1)}, se llama arrepentimiento.`
          : porRonda
            ? `Con ${f.T} rondas, el arrepentimiento es ${dec((100 * f.r) / f.T, 2)} % de ellas.`
            : `Con ${f.T} rondas: ${dec(f.M, 1)} contra ${f.k}, ${dec(f.r, 1)} de más. La cota dice ${dec(f.cota, 0)}.`,
    };
    if (i !== 3) return [paso];
    return [
      {
        ...paso,
        curva: curva(i),
        datos: datos.map((d) => (d.activa ? { ...d, valor: "?" } : d)),
        texto: `Vamos a medir con ${f.T} rondas, el doble que antes.`,
        pregunta: pregunta(
          porRonda
            ? "Si las rondas se duplican, ¿qué le pasa al arrepentimiento por ronda?"
            : "Si las rondas se duplican, ¿qué le pasa al arrepentimiento?",
          porRonda
            ? ["Baja", "Sigue igual", "Sube"]
            : ["Crece menos que el doble", "Se duplica", "No cambia"],
          porRonda ? "Baja" : "Crece menos que el doble",
          "La cota crece como la raíz de T: 2 × √(T × ln n).",
        ),
      },
      paso,
    ];
  });
}

const CUIDADO = { n: 4, T: 2000, eps: 0.1, ventana: 40, semilla: 41 };

function reaccionDe(ventanas: readonly number[], ventana: number) {
  const mitad = Math.floor(ventanas.length / 2);
  const k = ventanas.slice(mitad).findIndex((v) => v < 0.25);
  return k === -1 ? null : (k + 1) * ventana;
}

export function trazarCuidado(sueloPct = 1): PasoSorteo[] {
  const { n, T, eps, ventana, semilla } = CUIDADO;
  const nadie = jugarHedge("nadie", n, T, eps, semilla);
  const sin = jugarHedge("cambia", n, T, eps, semilla, { ventana });
  const con = jugarHedge("cambia", n, T, eps, semilla, {
    ventana,
    suelo: sueloPct / 100,
  });
  const marcas = sin.ventanas.map((_, i) => (i + 1) * ventana);
  const tarde = sin.ventanas.slice(sin.ventanas.length / 2);
  const mediaTarde = (100 * suma(tarde)) / tarde.length;
  const pct = (v: readonly number[]) => v.map((x) => Math.round(x * 100));
  const reaccion = {
    sin: reaccionDe(sin.ventanas, ventana),
    con: reaccionDe(con.ventanas, ventana),
  };
  const conReaccion = reaccion.con ? `${reaccion.con} rondas` : "No reacciona";
  return [
    {
      fase: "mide",
      tiras: [],
      datos: [
        dato("Expertos", String(n)),
        dato("Rondas", String(T)),
        dato("Tú fallas", `${dec((100 * nadie.M) / T, 1)} %`, true),
        dato("Mejor experto", `${dec((100 * nadie.k) / T, 1)} %`),
      ],
      curva: {
        forma: "barras",
        marcas: ["Tú", "Mejor experto"],
        ejeX: "Si nadie es bueno",
        ejeY: "% de errores",
        series: [
          {
            nombre: "Errores",
            tono: "heroe",
            valores: [(100 * nadie.M) / T, (100 * nadie.k) / T].map(
              (v) => Math.round(v * 10) / 10,
            ),
          },
        ],
      },
      texto: `Cuatro expertos que aciertan a cara o cruz. Rindes igual que el mejor, y el mejor falla ${dec((100 * nadie.k) / T, 1)} %. La garantía se cumple y el resultado sigue siendo malo.`,
    },
    {
      fase: "mide",
      tiras: [],
      datos: [
        dato("Cambio en la ronda", String(T / 2)),
        dato("ε", dec(eps)),
        dato("Reacciona en", "No reacciona", true),
      ],
      curva: {
        forma: "linea",
        marcas,
        ejeX: "Ronda",
        ejeY: "% de errores",
        series: [
          { nombre: "Sin suelo", tono: "base", valores: pct(sin.ventanas) },
        ],
      },
      texto: `A mitad de partida el experto perfecto deja de serlo y otro toma su lugar. Tras ${T / 2} rondas su sustituto pesa casi nada, y el peso acumulado no lo deja volver: hasta el final fallas ${dec(mediaTarde, 0)} %, como con una moneda.`,
    },
    {
      fase: "fin",
      tiras: [],
      reaccion,
      datos: [
        dato("Cambio en la ronda", String(T / 2)),
        dato("Suelo", `${sueloPct} % de W`),
        dato("Sin suelo", "No reacciona"),
        dato("Con suelo", conReaccion, true),
      ],
      curva: {
        forma: "linea",
        marcas,
        ejeX: "Ronda",
        ejeY: "% de errores",
        series: [
          { nombre: "Sin suelo", tono: "base", valores: pct(sin.ventanas) },
          { nombre: "Con suelo", tono: "heroe", valores: pct(con.ventanas) },
        ],
      },
      texto: `Con un suelo del ${sueloPct} %, ningún experto baja de esa parte de W. El sustituto vuelve a contar en ${conReaccion.toLowerCase()}. Es lo que hacen los sistemas reales: poner un suelo a los pesos u olvidar poco a poco.`,
    },
  ];
}

const signo = (b: Bit) => (b === 1 ? "+" : "−");

export function trazarBoost(
  etiquetas: readonly Bit[] = [1, 1, 0, 0, 1, 1],
  rondas = 3,
): PasoSorteo[] {
  const N = etiquetas.length;
  let w: number[] = Array.from({ length: N }, () => 1 / N);
  const voto: { umbral: number; arriba: Bit; alfa: number }[] = [];
  const dice = (x: number, u: number, a: Bit): Bit =>
    x >= u ? a : ((1 - a) as Bit);
  const conjunto = (x: number) => {
    let s = 0;
    for (const h of voto)
      s += (dice(x, h.umbral, h.arriba) === 1 ? 1 : -1) * h.alfa;
    return s >= 0 ? 1 : 0;
  };
  const erroresVoto = () =>
    etiquetas.filter((e, x) => conjunto(x) !== e).length;
  const tira = (v: readonly number[], falla?: readonly boolean[]): Tira[] => [
    {
      titulo: "Peso de cada ejemplo",
      segs: v.map((valor, x) => ({
        nombre: `${x + 1}${signo(etiquetas[x]!)}`,
        valor,
        falla: falla?.[x],
      })),
    },
  ];
  const pasos: PasoSorteo[] = [
    {
      fase: "reparto",
      tiras: tira(w),
      erroresVoto: N,
      datos: [
        dato("Ronda", "0"),
        dato("Regla", "—"),
        dato("Error con peso", "—"),
        dato("Fallos del voto", "—"),
      ],
      texto: `Seis ejemplos en una línea, cada uno con su etiqueta: ${etiquetas.map(signo).join(" ")}. Aquí los pesos los tienen los ejemplos, no los expertos.`,
    },
  ];
  for (let r = 0; r < rondas; r += 1) {
    let mejor = { umbral: 0, arriba: 1 as Bit, e: Infinity };
    for (let u = 0; u <= N; u += 1)
      for (const arriba of [1, 0] as const) {
        const e = suma(w.filter((_, x) => dice(x, u, arriba) !== etiquetas[x]));
        if (e < mejor.e - 1e-12) mejor = { umbral: u, arriba, e };
      }
    const { umbral, arriba, e } = mejor;
    const falla = etiquetas.map((l, x) => dice(x, umbral, arriba) !== l);
    const nombreRegla =
      umbral === 0
        ? `todo ${signo(arriba)}`
        : `${signo((1 - arriba) as Bit)} hasta ${umbral}, luego ${signo(arriba)}`;
    const base = (fallos: string) => [
      dato("Ronda", String(r + 1)),
      dato("Regla", nombreRegla),
      dato("Error con peso", dec(e, 3)),
      dato("Fallos del voto", fallos, true),
    ];
    const previos = voto.length ? String(erroresVoto()) : "—";
    pasos.push({
      fase: "clasifica",
      tiras: tira(w, falla),
      erroresVoto: voto.length ? erroresVoto() : N,
      datos: base(previos),
      texto: `La mejor regla simple para estos pesos es «${nombreRegla}». Falla lo rayado.`,
    });
    if (e === 0) {
      voto.push({ umbral, arriba, alfa: 1 });
      break;
    }
    const alfa = 0.5 * Math.log((1 - e) / e);
    voto.push({ umbral, arriba, alfa });
    const nuevos = w.map((v, x) => (falla[x] ? v * ((1 - e) / e) : v));
    const W = suma(nuevos);
    w = nuevos.map((v) => v / W);
    pasos.push({
      fase: "sube",
      tiras: tira(w),
      erroresVoto: erroresVoto(),
      datos: base(String(erroresVoto())),
      texto: `Lo mal clasificado gana peso y el resto lo pierde. La próxima regla tendrá que atender a esos ejemplos. El voto de las reglas que hay falla ${erroresVoto()}.`,
    });
  }
  const fallos = erroresVoto();
  pasos.push({
    fase: "fin",
    tiras: tira(w),
    erroresVoto: fallos,
    datos: [
      dato("Reglas", String(voto.length)),
      dato("Fallos del voto", String(fallos), true),
    ],
    texto:
      fallos === 0
        ? `${voto.length} reglas simples, votando con peso, clasifican bien los seis. Ninguna lo lograba sola. Es la misma regla con los papeles cambiados, y sube al que falla en vez de bajarlo.`
        : `Con ${voto.length} reglas el voto aún falla ${fallos}. Estas etiquetas piden más rondas.`,
  });
  return pasos;
}

const JUGADAS = ["Piedra", "Papel", "Tijera"];
const MARCAS_JUEGO = [1, 10, 100, 1000, 10000];

const perdidas = (rival: readonly number[]) =>
  [0, 1, 2].map((i) => rival[(i + 1) % 3]! + rival[i]! / 2);

const reparto = (w: readonly number[]) => {
  const W = suma(w);
  return w.map((v) => v / W);
};

export function trazarPiedra(eps = 0.05): PasoSorteo[] {
  let a = [4, 1, 1];
  let b = [1, 1, 4];
  const sumaA = [0, 0, 0];
  const sumaB = [0, 0, 0];
  const pasos: PasoSorteo[] = [];
  let t = 0;
  for (const marca of MARCAS_JUEGO) {
    let hoyA = reparto(a);
    while (t < marca) {
      hoyA = reparto(a);
      const hoyB = reparto(b);
      hoyA.forEach((v, i) => (sumaA[i]! += v));
      hoyB.forEach((v, i) => (sumaB[i]! += v));
      const pa = perdidas(hoyB);
      const pb = perdidas(hoyA);
      a = reparto(a.map((v, i) => v * (1 - eps * pa[i]!)));
      b = reparto(b.map((v, i) => v * (1 - eps * pb[i]!)));
      t += 1;
    }
    const mediaA = sumaA.map((v) => v / t);
    const mediaB = sumaB.map((v) => v / t);
    const brecha = Math.max(
      ...[...mediaA, ...mediaB].map((v) => Math.abs(v - 1 / 3)),
    );
    const segs = (v: readonly number[]) =>
      v.map((valor, i) => ({ nombre: JUGADAS[i]!, valor }));
    pasos.push({
      fase: "juega",
      tiras: [
        { titulo: "A, en esta ronda", segs: segs(hoyA) },
        { titulo: "A, en promedio", segs: segs(mediaA) },
        { titulo: "B, en promedio", segs: segs(mediaB) },
      ],
      brecha,
      datos: [
        dato("Rondas", String(t)),
        dato("ε", dec(eps)),
        dato("Lejos de ⅓", dec(brecha, 3), true),
      ],
      texto:
        t === 1
          ? "A abusa de la piedra y B de la tijera. Cada jugada es un experto, y su peso baja según lo que pierda contra el rival."
          : `Tras ${t} rondas. La mezcla de cada ronda sigue dando vueltas, pero el promedio se acerca a un tercio de cada jugada, la estrategia que nadie puede explotar.`,
    });
  }
  return pasos;
}
