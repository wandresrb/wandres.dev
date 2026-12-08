import {
  dato,
  directorioDe,
  filaDe,
  lineas,
  num,
  pct,
  textoBits,
  tira,
  tonoRank,
  zoomDe,
  type PasoS,
} from "./sucintas-foto";
import { medirLecturas, medirMemoria, tiraReal } from "./sucintas-medidas";
import { OCHO } from "./sucintas-guiones-rank";
import { MANO, Rank, mascara, memoriaDe, selectBinario } from "./sucintas";

const DIECISEIS = textoBits("1011 0010 1100 0001");

const codigoRank = (superbloque: number, bloque: number) => [
  "función rank(i):",
  `    s ← i / ${superbloque}`,
  `    b ← i / ${bloque}`,
  `    r ← i mod ${bloque}`,
  "    trozo ← palabra[b] & máscara(r)",
  "    devolver absoluto[s] + relativo[b]",
  "           + count_ones(trozo)",
];
const RANK = codigoRank(512, 64);
const RANK_MANO = codigoRank(8, 4);

export function zoomRank(r: Rank, i: number, hasta: 1 | 2 | 3) {
  const t = r.traza(i);
  return zoomDe(r, {
    marca: i,
    ...filaDe(r, t.superbloque),
    ...(hasta === 1
      ? { relativos: undefined, primerBloque: undefined }
      : { focoBloque: t.bloque }),
    ...(hasta === 3 ? { palabra: r.palabra(t.bloque), resto: t.resto } : {}),
  });
}

export const LA_I = 3019;

export function guionConstante(): PasoS[] {
  const m = new Rank(DIECISEIS, MANO);
  const bits = DIECISEIS;
  const h = m.traza(13);
  const r = tiraReal();
  const i = LA_I;
  const t = r.traza(i);
  const conDir = (o: Parameters<typeof directorioDe>[1] = {}) =>
    directorioDe(m, o);
  const pasoReal = (v: number): Partial<PasoS> => {
    const q = r.traza(v);
    return {
      zoom: zoomRank(r, v, 3),
      datos: [
        dato("rank(i)", num(q.total), true),
        dato("de 1 en 1", num(v)),
        dato("con saltos", q.lecturas),
      ],
    };
  };
  return [
    {
      texto: `Contar de 1 en 1 funciona, pero cuesta: rank(13) mira 13 bits. Sobre mil millones, cada consulta miraría hasta mil millones.`,
      tira: tira(bits, { cursor: 13, tono: tonoRank(13) }),
      codigo: lineas(["para k en [0, i):", "    cuenta ← cuenta + bits[k]"], 1),
      datos: [dato("pasos", 13, true), dato("rank(13)", h.total)],
    },
    {
      texto:
        "Idea: dejar cuentas ya hechas, como los totales al pie de cada página de un libro de cuentas. Cada 8 bits apuntas cuántos unos hay antes. A ese trozo le llamamos superbloque.",
      tira: tira(bits, {
        directorio: { ...conDir(), relativos: [] },
      }),
      codigo: lineas(RANK_MANO, 1),
      datos: [dato("superbloque 0", 0), dato("superbloque 1", m.absolutos[1]!)],
    },
    {
      texto:
        "Dentro de cada superbloque, cada 4 bits apuntas cuántos unos llevas desde que empezó ese superbloque. Ese trozo es un bloque. Las dos filas de cuentas son el directorio.",
      tira: tira(bits, { directorio: conDir() }),
      codigo: lineas(RANK_MANO, 2),
      datos: [dato("bloques", 5), dato("cuentas", 6)],
    },
    {
      texto:
        "rank(13). La posición 13 cae en el superbloque 1: su cuenta dice que antes hay 4 unos. No miraste ningún bit.",
      tira: tira(bits, {
        cursor: 13,
        tono: (k) => (k >= 8 ? "normal" : "tenue"),
        directorio: conDir({ focoSuper: 1 }),
      }),
      codigo: lineas(RANK_MANO, 1),
      datos: [dato("absoluto", h.absoluto, true), dato("pasos", 1)],
    },
    {
      texto:
        "Dentro, cae en el segundo bloque. Su cuenta suma 2 unos más desde el inicio del superbloque.",
      tira: tira(bits, {
        cursor: 13,
        tono: (k) => (k >= 12 ? "normal" : "tenue"),
        directorio: conDir({ focoSuper: 1, focoBloque: 3 }),
      }),
      codigo: lineas(RANK_MANO, 2),
      datos: [
        dato("absoluto", h.absoluto),
        dato("relativo", h.relativo, true),
        dato("pasos", 2),
      ],
    },
    {
      texto:
        "Solo falta el trozo del bloque que queda antes de la línea: el bit 12.",
      tira: tira(bits, {
        cursor: 13,
        tono: (k) => (k === 12 ? "normal" : "tenue"),
        directorio: conDir({ focoSuper: 1, focoBloque: 3 }),
      }),
      codigo: lineas(RANK_MANO, 3),
      predice: {
        enunciado: "¿cuánto vale rank(13)?",
        respuesta: h.total,
        opciones: [
          { valor: 5, etiqueta: "5" },
          { valor: 6, etiqueta: "6" },
          { valor: 7, etiqueta: "7" },
        ],
        pista: "Suma la cuenta del superbloque, la del bloque y lo que falta.",
      },
    },
    {
      texto:
        "4 + 2 + 0 = 6. Compruébalo contando a mano: seis unos antes de la 13. Fueron dos cuentas y un trocito.",
      tira: tira(bits, {
        cursor: 13,
        tono: tonoRank(13),
        directorio: conDir({ focoSuper: 1, focoBloque: 3 }),
      }),
      codigo: lineas(RANK_MANO, 5),
      datos: [dato("rank(13)", h.total, true), dato("pasos", 3)],
    },
    {
      texto: `Ahora a tamaño real: ${num(r.n)} bits. Cada bloque mide 64 bits, lo que un procesador lee de golpe, y por eso se llama palabra. Un superbloque son 8 palabras, 512 bits. En la franja, más oscuro es más unos. Calculemos rank(${num(i)}).`,
      zoom: zoomDe(r, { marca: i }),
      codigo: lineas(RANK, 0),
      datos: [dato("bits", num(r.n)), dato("unos", num(r.unos))],
    },
    {
      texto: `Primero, de 1 en 1. Tras 64 pasos solo has cruzado una palabra.`,
      zoom: zoomDe(r, { marca: i, recorrido: 64 }),
      codigo: lineas(["para k en [0, i):", "    cuenta ← cuenta + bits[k]"], 1),
      datos: [dato("pasos", 64, true), dato("cuenta", num(r.rank(64)))],
    },
    {
      texto: `Hasta llegar a ${num(i)} son ${num(i)} pasos, uno por bit.`,
      zoom: zoomDe(r, { marca: i, recorrido: i }),
      codigo: lineas(["para k en [0, i):", "    cuenta ← cuenta + bits[k]"], 1),
      datos: [dato("pasos", num(i), true), dato("cuenta", num(t.total))],
    },
    {
      texto: "Ahora con el directorio. Cada superbloque mide 512 bits.",
      zoom: zoomDe(r, { marca: i }),
      codigo: lineas(RANK, 1),
      predice: {
        enunciado: `¿en qué superbloque cae la posición ${num(i)}?`,
        respuesta: t.superbloque,
        opciones: [
          { valor: 3, etiqueta: "El 3" },
          { valor: t.superbloque, etiqueta: `El ${t.superbloque}` },
          { valor: 7, etiqueta: "El 7" },
        ],
        pista: `Divide ${num(i)} entre 512 y quédate con la parte entera.`,
      },
    },
    {
      texto: `Salto directo al superbloque ${t.superbloque}: antes de él hay ${num(t.absoluto)} unos. Un paso.`,
      zoom: zoomRank(r, i, 1),
      codigo: lineas(RANK, 1),
      datos: [dato("absoluto", num(t.absoluto), true), dato("pasos", 1)],
    },
    {
      texto: `Abre sus 8 palabras. La nuestra es la número ${t.bloque - t.superbloque * r.porSuper}, contando desde 0, y lleva ${t.relativo} unos desde el inicio del superbloque. Dos pasos.`,
      zoom: zoomRank(r, i, 2),
      codigo: lineas(RANK, 2),
      datos: [
        dato("absoluto", num(t.absoluto)),
        dato("relativo", t.relativo, true),
        dato("pasos", 2),
      ],
    },
    {
      texto: `Quedan los ${t.resto} primeros bits de esta palabra. No se recorren: el procesador los cuenta de un golpe, ${t.enPalabra} unos. Tres pasos.`,
      zoom: zoomRank(r, i, 3),
      codigo: lineas(RANK, 6),
      datos: [
        dato("relativo", t.relativo),
        dato("palabra", t.enPalabra, true),
        dato("pasos", 3),
      ],
    },
    {
      texto: `${num(t.absoluto)} + ${t.relativo} + ${t.enPalabra} = ${num(t.total)}. El mismo resultado que los ${num(i)} pasos, en 3. Mueve i: siempre son 3, sea cual sea n. A eso se le llama tiempo constante, O(1).`,
      etiqueta: "Seguir",
      mando: {
        nombre: "Posición i",
        min: 0,
        max: r.n - 1,
        salto: 1,
        inicial: i,
        rotulo: num,
        aplicar: pasoReal,
      },
      codigo: lineas(RANK, 5),
    },
  ];
}

const MASCARA = [
  "función contar_primeros(palabra, r):",
  "    máscara ← (1 << r) − 1",
  "    trozo ← palabra & máscara",
  "    devolver count_ones(trozo)",
] as const;

export function guionPalabra(): PasoS[] {
  const r = tiraReal();
  const t = r.traza(LA_I);
  const palabra = r.palabra(t.bloque);
  const unos = palabra.reduce((s, b) => s + b, 0);
  const zoomPalabra = (resto?: number) => ({ bits: palabra, resto });
  const m3 = mascara(3);
  return [
    {
      texto:
        "Esta es la palabra de antes, con sus 64 bits reales. Un procesador lee 64 bits de golpe: son una sola cosa para él, como un número.",
      palabra: zoomPalabra(),
      codigo: lineas(MASCARA),
      datos: [dato("bits", 64)],
    },
    {
      texto:
        "Contar sus unos con un bucle son 64 vueltas. Hoy hay una instrucción que lo hace de una vez: POPCNT en x86 y CNT en ARM, de uno o pocos ciclos. Se llama popcount, y en Rust count_ones.",
      palabra: zoomPalabra(64),
      codigo: lineas(MASCARA, 3),
      datos: [dato("count_ones", unos, true), dato("vueltas", 0)],
    },
    {
      texto: `Pero rank solo quiere los primeros bits. Para contar 3, primero se apagan los demás con una máscara: un número con 3 unos abajo, (1 << 3) − 1, que en binario es 111.`,
      palabra: zoomPalabra(3),
      codigo: lineas(MASCARA, 1),
      datos: [dato("máscara", m3.bajo.toString(2), true)],
      pie: "La posición 0 de la palabra es su bit más bajo: en el dibujo va a la izquierda.",
    },
    {
      texto: `El & deja un 1 solo donde la palabra y la máscara tienen 1. Lo apagado no se cuenta. Ahora con los ${t.resto} bits de nuestra consulta.`,
      palabra: zoomPalabra(t.resto),
      codigo: lineas(MASCARA, 2),
      predice: {
        enunciado: `¿cuántos unos cuenta count_ones en esos ${t.resto} bits?`,
        respuesta: t.enPalabra,
        opciones: [t.enPalabra - 2, t.enPalabra, t.enPalabra + 2].map((v) => ({
          valor: v,
          etiqueta: String(v),
        })),
        pista: "Cuenta solo los bits encendidos, a la izquierda.",
      },
    },
    {
      texto: `${t.enPalabra} unos, en una sola instrucción. Por eso el último paso de rank es tan barato como leer una casilla.`,
      palabra: zoomPalabra(t.resto),
      codigo: lineas(MASCARA, 3),
      datos: [dato("count_ones", t.enPalabra, true), dato("instrucciones", 1)],
    },
  ];
}

const CUENTAS = [
  "por superbloque: 32 bits cada 512",
  "por bloque:       9 bits cada 64",
] as const;

export function guionExtra(): PasoS[] {
  const m = memoriaDe(6400);
  const fila = (
    nombre: string,
    extra: number,
    o: { foco?: boolean; mal?: boolean } = {},
  ) => ({
    nombre,
    datos: m.n,
    extra,
    rotulo: `+${pct(extra / m.n)}`,
    ...o,
  });
  const a = fila("Una cuenta por posición", m.cadaPosicion, { mal: true });
  const b = fila("Una cuenta por bloque", m.cadaBloque);
  const c = fila("Dos niveles", m.dosNiveles);
  const d = fila("Dos niveles, empaquetado", m.empaquetado, { foco: true });
  const filas = medirMemoria();
  return [
    {
      texto: `¿Cuánto cuesta el directorio? Con 6.400 bits, lo primero que se te ocurre: guardar rank de cada posición, 6.400 enteros de 32 bits. Son ${num(m.cadaPosicion)} bits, 32 veces los datos.`,
      reparto: [a],
      codigo: lineas(["cuentas ← 6400 × 32"], 0),
      datos: [
        dato("datos", "6.400 bits"),
        dato("cuentas", num(m.cadaPosicion), true),
      ],
    },
    {
      texto: `Una cuenta solo al inicio de cada bloque: 100 enteros de 32 bits, ${num(m.cadaBloque)} bits. Un 50 % más que los datos. Mejor, pero aún caro.`,
      reparto: [a, b],
      codigo: lineas(["cuentas ← 100 × 32"], 0),
      datos: [dato("cuentas", num(m.cadaBloque), true)],
    },
    {
      texto:
        "Dos niveles. Una cuenta grande de 32 bits cada 512, y cuentas pequeñas por bloque, que vuelven a 0 en cada superbloque.",
      reparto: [a, b],
      codigo: lineas(CUENTAS),
      predice: {
        enunciado: "¿por qué la cuenta de cada bloque cabe en solo 9 bits?",
        respuesta: "tope",
        opciones: [
          { valor: "tope", etiqueta: "Nunca pasa de 512" },
          { valor: "mitad", etiqueta: "Solo cuenta la mitad de los bits" },
          { valor: "comprime", etiqueta: "Está comprimida" },
        ],
        pista:
          "Vuelve a 0 en cada superbloque, y un superbloque solo tiene 512 bits. Con 9 bits se escribe hasta 511.",
      },
    },
    {
      texto: `32 por 512 es un 6,25 %. 9 por 64 es un 14 %. Medido sobre los 6.400 bits: ${num(m.dosNiveles)} bits, un ${pct(m.dosNiveles / m.n)}.`,
      reparto: [a, b, c],
      codigo: lineas(CUENTAS, [0, 1]),
      datos: [
        dato("directorio", num(m.dosNiveles), true),
        dato("extra", pct(m.dosNiveles / m.n)),
      ],
    },
    {
      texto: `Las implementaciones reales aprietan más: una palabra de 64 bits cada 2.048 bits, con una cuenta grande y tres pequeñas. Son ${num(m.empaquetado)} bits: casi todo son datos. A cambio, rank cuenta hasta 8 palabras en vez de una.`,
      reparto: [a, b, c, d],
      codigo: lineas(["64 bits cada 2048 → 3,125 %"], 0),
      datos: [
        dato("directorio", num(m.empaquetado), true),
        dato("extra", pct(m.empaquetado / m.n)),
      ],
    },
    {
      texto:
        "Medido en directorios construidos de verdad. Con más bits, el redondeo pesa menos y el empaquetado se asienta en un 3 %. Son unas pocas lecturas fijas: la memoria extra no crece con las consultas.",
      tabla: {
        columnas: ["bits", "dos niveles", "empaquetado"],
        filas: filas.map((f) => [
          num(f.n),
          pct(f.dosNiveles / f.n),
          pct(f.empaquetado / f.n),
        ]),
      },
      codigo: lineas(["64 bits cada 2048 → 3,125 %"], 0),
    },
  ];
}

const BINARIA = [
  "función select(j):",
  "    lo ← 0",
  "    hi ← n",
  "    mientras lo < hi:",
  "        mid ← (lo + hi) / 2",
  "        si rank(mid + 1) > j: hi ← mid",
  "        si no: lo ← mid + 1",
  "    devolver lo",
] as const;

const DIRECTO = [
  "función select(j):",
  "    s ← último superbloque que no pasa de j",
  "    resta ← j − absoluto[s]",
  "    b ← último bloque que no pasa de resta",
  "    saltar los unos que faltan en palabra[b]",
] as const;

export function guionSelect(): PasoS[] {
  const m = new Rank(OCHO, MANO);
  const b = selectBinario(m, 2);
  const r = tiraReal();
  const j = 1500;
  const s = r.select(j)!;
  const l = medirLecturas();
  const pasos: PasoS[] = [
    {
      texto:
        "Con rank era fácil saber en qué bloque mirar: dividías la posición. Con select(j) no sabes de antemano dónde cae el uno número j. Pero rank siempre sube al avanzar, así que se puede buscar partiendo por la mitad.",
      tira: tira(OCHO, { ordinales: true }),
      codigo: lineas(BINARIA, 0),
      datos: [dato("j", 2), dato("lo", 0), dato("hi", 8)],
    },
  ];
  b.sondeos.forEach((p, k) => {
    const mayor = p.cuenta > 2;
    pasos.push({
      texto: `Quedan las posiciones de ${p.lo} a ${p.hi - 1}. Se prueba la del medio, ${p.mid}: rank(${p.mid + 1}) = ${p.cuenta}, ${mayor ? "mayor que 2: el uno está aquí o antes" : "no es mayor que 2: el uno está después"}.`,
      tira: tira(OCHO, {
        cursor: p.mid + 1,
        tono: (i) =>
          i === p.mid ? "foco" : i >= p.lo && i < p.hi ? "normal" : "tenue",
      }),
      codigo: lineas(BINARIA, mayor ? 5 : 6),
      datos: [
        dato("lo", p.lo),
        dato("hi", p.hi),
        dato("mid", p.mid, true),
        dato("rank", p.cuenta),
      ],
      ...(k === 1
        ? {
            predice: {
              enunciado: `quedan solo las posiciones ${p.mid + 1} a ${p.hi - 1}. ¿Dónde termina select(2)?`,
              respuesta: b.posicion,
              opciones: [
                { valor: 2, etiqueta: "En 2" },
                { valor: 3, etiqueta: "En 3" },
                { valor: 4, etiqueta: "En 4" },
              ],
              pista: "El rango que queda solo tiene una posición.",
            },
          }
        : {}),
    });
  });
  pasos.push(
    {
      texto: `Termina con lo = ${b.posicion}: la persona número 2 está en la posición ${b.posicion}. Fueron ${b.sondeos.length} rangos, O(log n) llamadas a rank.`,
      tira: tira(OCHO, {
        cursor: b.posicion + 1,
        tono: (i) => (i === b.posicion ? "foco" : "tenue"),
        ordinales: true,
      }),
      codigo: lineas(BINARIA, 7),
      datos: [
        dato("select(2)", b.posicion, true),
        dato("rank usados", b.sondeos.length),
      ],
    },
    {
      texto: `Se puede ahorrar buscando directo en el directorio, que ya guarda cuentas ordenadas. Busquemos el uno número ${num(j)} en la tira real. Cada superbloque dice cuántos unos hay antes.`,
      zoom: zoomDe(r, { rangoSuper: [0, r.absolutos.length] }),
      codigo: lineas(DIRECTO, 1),
      datos: [dato("j", num(j)), dato("lecturas", 0)],
    },
  );
  let leidas = 0;
  for (const p of s.enSuper) {
    leidas++;
    const v = r.absolutos[p.mid]!;
    pasos.push({
      texto: `Quedan ${p.hi - p.lo} superbloques. El ${p.mid} tiene ${num(v)} unos antes: ${v <= j ? `no llega a ${num(j)}, así que está ahí o después` : `pasa de ${num(j)}, así que está antes`}.`,
      zoom: zoomDe(r, { rangoSuper: [p.lo, p.hi], focoSuper: p.mid }),
      codigo: lineas(DIRECTO, 1),
      datos: [dato("j", num(j)), dato("lecturas", leidas, true)],
    });
  }
  const resta = j - r.absolutos[s.superbloque]!;
  const base = filaDe(r, s.superbloque);
  pasos.at(-1)!.predice = {
    enunciado: "¿en qué superbloque se queda la búsqueda?",
    respuesta: s.superbloque,
    opciones: [s.superbloque - 1, s.superbloque, s.superbloque + 1].map(
      (v) => ({
        valor: v,
        etiqueta: `El ${v}`,
      }),
    ),
    pista: `Es el último cuyo número de arriba no pasa de ${num(j)}.`,
  };
  for (const p of s.enBloque) {
    leidas++;
    const v = r.relativos[p.mid]!;
    pasos.push({
      texto: `Dentro del superbloque ${s.superbloque} buscamos el uno ${resta} (${num(j)} − ${num(r.absolutos[s.superbloque]!)}). Esta palabra lleva ${v}: ${v <= resta ? "aún no pasa, sigue a la derecha" : "se pasa, vuelve a la izquierda"}.`,
      zoom: zoomDe(r, {
        ...base,
        rangoBloque: [p.lo - base.primerBloque!, p.hi - base.primerBloque!],
        focoBloque: p.mid,
      }),
      codigo: lineas(DIRECTO, 3),
      datos: [dato("buscado", resta), dato("lecturas", leidas, true)],
    });
  }
  leidas += 2;
  pasos.push(
    {
      texto: `Queda saltar ${s.saltados} ${s.saltados === 1 ? "uno" : "unos"} dentro de la palabra ${s.bloque}, y aparece: el uno número ${num(j)} está en la posición ${num(s.posicion)}.`,
      zoom: zoomDe(r, {
        ...base,
        focoBloque: s.bloque,
        palabra: r.palabra(s.bloque),
        foco: s.posicion - s.bloque * r.config.bloque,
        marca: s.posicion,
      }),
      codigo: lineas(DIRECTO, 4),
      datos: [dato("select", num(s.posicion), true), dato("lecturas", leidas)],
    },
    {
      texto: `En ${num(2000)} consultas reales, buscar en el directorio costó ${num(l.select)} lecturas de media, y la búsqueda sobre rank ${num(l.selectBinario)}. Existen construcciones que lo hacen en tiempo constante con otro resumen pequeño.`,
      filas: [
        {
          nombre: "Sobre rank",
          valor: l.selectBinario,
          rotulo: `${num(l.selectBinario)} lecturas`,
        },
        {
          nombre: "En el directorio",
          valor: l.select,
          rotulo: `${num(l.select)} lecturas`,
          foco: true,
        },
      ],
      titulo: `select sobre ${num(r.n)} bits, media real`,
      codigo: lineas(DIRECTO, 1),
    },
  );
  return pasos;
}
