import type { Medida } from "./crecimiento-tipos";
import { opciones } from "./crecimiento-tipos";
import {
  COSTOS,
  MAQUINA,
  Maquina,
  TablaParticionada,
  type Acceso,
} from "./numa";
import { fotoDe, type ParticionF, type PasoN } from "./numa-foto";
import { dato, total, uno } from "./numa-guiones";
import { LECTURAS, NUCLEOS, medirMezcla, medirNucleos } from "./numa-medidas";
import { conCodigo, lineas, num } from "./persistente-foto";

const POR_NUCLEO = [
  "contadores ← 4, cada uno en su línea",
  "función sumar():  # núcleo c",
  "    contadores[c] ← contadores[c] + 1",
  "función leer():",
  "    devolver la suma de todos",
];

const LINEA = 64;
const dir = (k: number) => k * LINEA;

export const guionContador = () => conCodigo(pasosContador(), POR_NUCLEO);

function pasosContador(): PasoN[] {
  const m = new Maquina(MAQUINA);
  const activos = [0, 1, 2, 3];
  const valores = () =>
    Object.fromEntries(activos.map((k) => [k, String(m.valor(dir(k)))]));
  const foto = (acceso?: Acceso | readonly Acceso[]) =>
    fotoDe(m, { acceso, activos, valores: valores(), paginas: [0] });
  const sumas = (n: number, veces: number, cuanto = 1) =>
    Array.from({ length: veces }, () => m.sumar(n, dir(n), cuanto)).at(-1)!;
  const pasos: PasoN[] = [
    {
      texto:
        "Quieres contar peticiones en un servidor de 4 núcleos. Con un contador global, la línea rebota en cada petición. La idea que resuelve casi todo es no compartir: un contador por núcleo, cada uno en su línea.",
      foto: foto(),
      datos: [dato("sumas", "0"), dato("rebotes", "0")],
      codigo: lineas(POR_NUCLEO, 0),
    },
  ];
  let a = sumas(0, 3);
  pasos.push({
    texto: `El núcleo 0 suma 3 veces. Solo la primera trae la línea. La última cuesta ${a.costo} ciclos.`,
    foto: foto(a),
    datos: [dato("sumas", "3"), dato("rebotes", String(m.rebotes))],
    codigo: lineas(POR_NUCLEO, 2),
  });
  a = sumas(2, 2);
  pasos.push({
    texto: "El núcleo 2 suma 2 veces, en su contador. No se cruza con nadie.",
    foto: foto(a),
    datos: [dato("sumas", "5"), dato("rebotes", String(m.rebotes))],
    codigo: lineas(POR_NUCLEO, 2),
  });
  a = sumas(1, 1);
  pasos.push({
    texto: "El núcleo 1 suma 1 vez. Y ahora alguien pregunta el total.",
    foto: foto(a),
    datos: [dato("sumas", "6"), dato("rebotes", String(m.rebotes))],
    codigo: lineas(POR_NUCLEO, 2),
  });
  pasos.push({
    texto: "El total no está guardado en ninguna parte.",
    foto: foto(),
    datos: [dato("sumas", "·"), dato("rebotes", String(m.rebotes))],
    predice: {
      enunciado: "mira los cuatro contadores. ¿Qué devuelve leer()?",
      respuesta: 6,
      opciones: opciones([3, 5, 6]),
      pista: "leer suma lo que hay en los cuatro.",
    },
  });
  const lecturas = activos.map((k) => m.leer(3, dir(k)));
  const costoLeer = lecturas.reduce((s, l) => s + total(l), 0);
  pasos.push({
    texto: `Devuelve 6, pero tuvo que ir por las 4 líneas: ${num(costoLeer)} ciclos.`,
    foto: foto(lecturas),
    datos: [dato("leer()", "6", true), dato("ciclos", num(costoLeer), true)],
    codigo: lineas(POR_NUCLEO, 4),
  });
  pasos.push({
    texto: `Cambiaste el costo de sitio. Sumar ya no toca nada compartido; leer recorre todo. Es un gran negocio si escribes millones de veces por segundo y lees una vez por minuto, y un mal negocio si lees sin parar.`,
    tarjetas: [
      {
        titulo: "sumar()",
        activa: true,
        filas: [
          ["ciclos", String(COSTOS.cache)],
          ["toca", "1 línea, la suya"],
        ],
      },
      {
        titulo: "leer()",
        filas: [
          ["ciclos", num(costoLeer)],
          ["toca", "4 líneas"],
        ],
      },
    ],
    datos: [],
  });
  const lector = new Maquina(MAQUINA);
  const inicio = [3, 1, 2, 0];
  inicio.forEach((v, k) => lector.fijar(dir(k), v));
  const valoresL = () =>
    Object.fromEntries(activos.map((k) => [k, String(lector.valor(dir(k)))]));
  const fotoL = (acceso?: Acceso) =>
    fotoDe(lector, { acceso, activos, valores: valoresL(), paginas: [0] });
  let visto = lector.valor(dir(0));
  const primera = lector.leer(3, dir(0));
  pasos.push({
    texto: `También cambió lo que promete. El total real es 6. El núcleo 3 empieza a leer y ve un 3 en el contador 0.`,
    foto: fotoL(primera),
    datos: [dato("total real", "6"), dato("lleva leído", String(visto), true)],
    codigo: lineas(POR_NUCLEO, 4),
  });
  const s0 = lector.sumar(0, dir(0), 5);
  pasos.push({
    texto:
      "Antes de que siga, el núcleo 0 suma 5. El total real pasa a 11, pero el lector ya pasó por ahí.",
    foto: fotoL(s0),
    datos: [dato("total real", "11"), dato("lleva leído", String(visto))],
    codigo: lineas(POR_NUCLEO, 2),
  });
  const s1 = lector.sumar(1, dir(1), 3);
  pasos.push({
    texto: "El núcleo 1 suma 3. El total real pasa a 14.",
    foto: fotoL(s1),
    datos: [dato("total real", "14"), dato("lleva leído", String(visto))],
    codigo: lineas(POR_NUCLEO, 2),
  });
  for (const k of [1, 2, 3]) {
    lector.leer(3, dir(k));
    visto += lector.valor(dir(k));
  }
  pasos.push({
    texto: `El lector termina y devuelve ${visto}. El total fue 6, 11 y 14: nunca fue ${visto}. Para una métrica da igual; para un saldo bancario, no. Esa es la pregunta antes de copiar la técnica.`,
    foto: fotoL(),
    datos: [dato("total real", "14"), dato("leer()", String(visto), true)],
    codigo: lineas(POR_NUCLEO, 4),
  });
  return pasos;
}

const ATENDER = [
  "función atender(k):",
  "    p ← hash(k) mod 4",
  "    si p soy yo: hacerlo aquí",
  "    si no: a la cola del núcleo p",
];

export const HASHES = { ana: 13, luis: 6, eva: 8, sol: 11, mar: 22 } as const;

export const PETICIONES: readonly (readonly [string, keyof typeof HASHES])[] = [
  ["poner", "ana"],
  ["leer", "luis"],
  ["poner", "eva"],
  ["leer", "ana"],
  ["poner", "sol"],
  ["poner", "mar"],
];

const COLA = 1 << 20;

export function enviar(m: Maquina, desde: number, dueno: number) {
  const direccion = COLA + dueno * LINEA;
  const mete = m.escribir(desde, direccion);
  const saca = m.escribir(dueno, direccion);
  return { mete, saca };
}

function cuadros(
  t: TablaParticionada,
  nueva?: string,
  foco?: number,
): ParticionF[] {
  return Array.from({ length: t.n }, (_, id) => ({
    id,
    nucleo: id,
    claves: t.claves(id),
    nueva,
    tono: foco === undefined ? "normal" : foco === id ? "foco" : "tenue",
  }));
}

export const guionTabla = () => conCodigo(pasosTabla(), ATENDER);

function pasosTabla(): PasoN[] {
  const t = new TablaParticionada(4, HASHES);
  const m = new Maquina(MAQUINA);
  const activos = [0, 1, 2, 3];
  const foto = (acceso?: Acceso) => fotoDe(m, { acceso, activos, paginas: [] });
  const pasos: PasoN[] = [
    {
      texto:
        "Lo mismo con una tabla. En vez de una tabla con un candado, cuatro tablas: la clave decide su partición, su trozo, con hash(k) mod 4, y cada partición tiene un núcleo dueño. Llegan 6 peticiones, y entran por el núcleo 0.",
      foto: foto(),
      particiones: cuadros(t),
      datos: [dato("petición", "·"), dato("hash", "·"), dato("partición", "·")],
      codigo: lineas(ATENDER, 0),
    },
  ];
  for (const [op, k] of PETICIONES) {
    const h = t.hash(k);
    const p = t.particionDe(k);
    const pregunta = k === "mar" || k === "sol";
    if (pregunta)
      pasos.push({
        texto: `Llega ${op} ${k}.`,
        foto: foto(),
        particiones: cuadros(t),
        datos: [
          dato(op, k, true),
          dato("hash", String(h)),
          dato("partición", "?"),
        ],
        codigo: lineas(ATENDER, 1),
        predice: {
          enunciado: `hash(${k}) es ${h}. ¿Qué partición la atiende?`,
          respuesta: p,
          opciones: opciones([0, 1, 2, 3]),
          pista: `Es el resto de dividir ${h} entre 4.`,
        },
      });
    const viaje = p === 0 ? undefined : enviar(m, 0, p);
    if (op === "poner") t.poner(k, h);
    pasos.push({
      texto:
        p === 0
          ? `${op} ${k}: ${h} mod 4 = 0. El núcleo 0 es el dueño y lo hace él mismo.`
          : `${op} ${k}: ${h} mod 4 = ${p}. El núcleo 0 no la toca: deja un mensaje en la cola del núcleo ${p}, y la respuesta vuelve igual.`,
      foto: foto(viaje?.saca),
      particiones: cuadros(t, k, p),
      datos: [
        dato(op, k, true),
        dato("hash", String(h)),
        dato("partición", String(p), true),
      ],
      codigo: lineas(ATENDER, p === 0 ? 2 : 3),
    });
  }
  pasos.push({
    texto:
      "Cada núcleo trabaja con su trozo y ninguno espera a otro. ana siempre va al núcleo 1, así que sus datos siempre están en su caché y en su zócalo. Como solo un hilo toca cada partición, no hacen falta candados ni operaciones atómicas. Esto se llama thread-per-core, o shared-nothing: nada compartido.",
    foto: foto(),
    particiones: cuadros(t),
    datos: [],
  });
  const directo = new TablaParticionada(4, {
    k4: 4,
    k8: 8,
    k12: 12,
    k16: 16,
    k20: 20,
    k24: 24,
  });
  for (const k of ["k4", "k8", "k12", "k16", "k20", "k24"]) directo.poner(k, 1);
  pasos.push({
    texto:
      "La mezcla previa del hash importa. Si la partición fuera k mod 4, sin mezclar, y tus claves fueran múltiplos de 4, todas caerían en la partición 0: cuatro núcleos y uno solo trabajando.",
    particiones: cuadros(directo, undefined, 0),
    datos: [dato("claves", "4, 8, 12, …"), dato("partición", "0", true)],
    codigo: lineas(ATENDER, 1),
  });
  return pasos;
}

const PRECIO = [
  "función leer_total():",
  "    total ← 0",
  "    para cada núcleo c:",
  "        total ← total + contadores[c]",
  "    devolver total",
];

export const guionPrecio = () => conCodigo(pasosPrecio(), PRECIO);

function pasosPrecio(): PasoN[] {
  const m = new Maquina(MAQUINA);
  const todos = Array.from({ length: 8 }, (_, k) => k);
  todos.forEach((k) => m.sumar(k, dir(k)));
  const lecturas = todos.map((k) => m.leer(0, dir(k)));
  const porNucleo = lecturas.reduce((s, l) => s + total(l), 0);
  const unico = new Maquina(MAQUINA);
  unico.sumar(5, 0);
  const sola = total(unico.leer(0, 0));
  const pasos: PasoN[] = [
    {
      texto: `Nada de esto es gratis. Con 8 núcleos, leer el total recorre 8 líneas, y varias cruzan el enlace: ${num(porNucleo)} ciclos. Con un contador único, una lectura: ${num(sola)}.`,
      foto: fotoDe(m, { acceso: lecturas, paginas: [0] }),
      datos: [
        dato("leer, por núcleo", num(porNucleo), true),
        dato("leer, contador único", num(sola)),
      ],
      pie: "Ciclos, medidos en el simulador.",
    },
    {
      texto: `Y gasta memoria. Cada contador debe ocupar su línea para que no vuelva el falso compartir: de 8 bytes pasas a ${8 * LINEA}, 8 líneas de ${LINEA}.`,
      tarjetas: [
        { titulo: "Contador único", filas: [["bytes", "8"]] },
        {
          titulo: "Uno por núcleo",
          mal: true,
          filas: [["bytes", String(8 * LINEA)]],
        },
      ],
      datos: [],
    },
  ];
  const c = new Maquina(MAQUINA);
  const ida = enviar(c, 0, 1);
  const vuelta = enviar(c, 1, 0);
  const cola = [ida, vuelta].reduce(
    (s, v) => s + total(v.mete) + total(v.saca),
    0,
  );
  const cand = new Maquina(MAQUINA);
  cand.sumar(0, 0, 1, true);
  const candado = total(cand.sumar(0, 0, 1, true));
  pasos.push({
    texto: `Tampoco la cola es gratis. Pedirle algo a otro núcleo y recibir la respuesta mueve cuatro veces una línea: ${num(cola)} ciclos, frente a ${candado} de un candado libre, que es una suma atómica sobre una línea que ya tienes.`,
    foto: fotoDe(c, { acceso: [ida.saca, vuelta.saca], paginas: [] }),
    datos: [
      dato("cola, ida y vuelta", num(cola), true),
      dato("candado libre", String(candado)),
    ],
    pie: "Ciclos, medidos en el simulador.",
  });
  const t = new TablaParticionada(4, HASHES);
  const pa = t.particionDe("ana");
  const pb = t.particionDe("luis");
  const d = new Maquina(MAQUINA);
  const a1 = enviar(d, 0, pa);
  const a2 = enviar(d, 0, pb);
  const cruce = [a1, a2].reduce((s, v) => s + total(v.mete) + total(v.saca), 0);
  pasos.push({
    texto: `¿Y pasar saldo de ana a luis? Son las particiones ${pa} y ${pb}: hay que coordinar dos núcleos, y restar y sumar no ocurren a la vez. Solo los dos mensajes de ida ya cuestan ${num(cruce)} ciclos. Toda la simplicidad se pierde justo ahí.`,
    foto: fotoDe(d, {
      acceso: [a1.saca, a2.saca],
      activos: [0, pa, pb],
      paginas: [],
    }),
    datos: [
      dato("particiones", `${pa} y ${pb}`, true),
      dato("mensajes", num(cruce)),
    ],
  });
  pasos.push({
    texto:
      "Antes de particionar, tres preguntas. Las tres se contestan mirando quién escribe, no el código.",
    tabla: {
      columnas: ["Pregunta", "Qué mirar"],
      filas: [
        ["¿Qué núcleo debe poseer este dato?", "quien más lo escribe"],
        [
          "¿Se comparte para leer o para escribir?",
          "leer se comparte bien; escribir, no",
        ],
        [
          "¿Una petición toca varias particiones?",
          "si es lo común, particionar no ayuda",
        ],
      ],
    },
    datos: [],
  });
  return pasos;
}

const MEZCLA = [
  "repetir en 8 núcleos:",
  "    si toca leer: leer_total()",
  "    si no: sumar()",
];

const pct = (l: number) => `${l} %`;

export const guionCuando = () => conCodigo(pasosCuando(), MEZCLA);

function pasosCuando(): PasoN[] {
  const unica = medirMezcla("compartido");
  const nuc = medirMezcla("separado");
  const medida = (hasta: number): Medida => ({
    forma: "linea",
    eje: LECTURAS.map(pct),
    ejeNombre: "lecturas del total",
    hasta,
    series: [
      { nombre: "contador único", valores: unica },
      { nombre: "uno por núcleo", valores: nuc, foco: true },
    ],
  });
  const titulo = "Operaciones por µs con 8 núcleos, medidas en el simulador";
  const k80 = LECTURAS.indexOf(80);
  const cruce = LECTURAS.findIndex((_, i) => unica[i]! > nuc[i]!);
  return [
    {
      texto: `Si todo es sumar, no hay discusión: ${uno(nuc[0]!)} operaciones por µs contra ${uno(unica[0]!)}.`,
      medida: medida(1),
      titulo,
      datos: [
        dato("contador único", uno(unica[0]!)),
        dato("uno por núcleo", uno(nuc[0]!), true),
      ],
    },
    {
      texto: `Con la mitad de lecturas se desploma: ${uno(nuc[1]!)}. Cada lectura recoge líneas que otros acaban de escribir. Aun así gana, y al 80 % sigue ganando: ${uno(nuc[k80]!)} contra ${uno(unica[k80]!)}.`,
      medida: medida(k80 + 1),
      titulo,
      datos: [
        dato("contador único", uno(unica[k80]!)),
        dato("uno por núcleo", uno(nuc[k80]!), true),
      ],
      codigo: lineas(MEZCLA, 1),
    },
    {
      texto: "Sigue subiendo la proporción de lecturas.",
      medida: medida(k80 + 1),
      titulo,
      predice: {
        enunciado: "si solo se lee el total, ¿qué gana?",
        respuesta: "unico",
        opciones: [
          { valor: "unico", etiqueta: "El contador único" },
          { valor: "nucleo", etiqueta: "Uno por núcleo" },
        ],
        pista: "Sin escrituras, el único es una línea que todos copian.",
      },
    },
    {
      texto: `Con solo lecturas gana el único: ${uno(unica.at(-1)!)} contra ${uno(nuc.at(-1)!)}. El cruce llega hacia el ${LECTURAS[cruce]} %. Particionar sale a cuenta cuando se escribe mucho, y deja de salir cuando casi todo es leer.`,
      medida: medida(LECTURAS.length),
      titulo,
      datos: [
        dato("contador único", uno(unica.at(-1)!), true),
        dato("uno por núcleo", uno(nuc.at(-1)!)),
      ],
    },
  ];
}

const REPARTOS = [
  "función sumar():",
  "    compartido: suma_atomica(cuenta)",
  "    falso: mi contador, misma línea",
  "    por núcleo: mi contador, mi línea",
];

export const guionGrafica = () => conCodigo(pasosGrafica(), REPARTOS);

function pasosGrafica(): PasoN[] {
  const compartido = medirNucleos("compartido");
  const falso = medirNucleos("falso");
  const separado = medirNucleos("separado");
  const medida = (hasta: number): Medida => ({
    forma: "linea",
    eje: NUCLEOS,
    ejeNombre: "núcleos",
    hasta,
    series: [
      { nombre: "compartido", valores: compartido },
      { nombre: "falso compartir", valores: falso },
      { nombre: "por núcleo", valores: separado, foco: true },
    ],
  });
  const titulo = "Operaciones por µs, cada punto es una corrida del simulador";
  const fila = (k: number) => [
    dato("compartido", uno(compartido[k]!)),
    dato("falso", uno(falso[k]!)),
    dato("por núcleo", uno(separado[k]!), true),
  ];
  return [
    {
      texto:
        "Las tres formas juntas: un contador compartido, contadores pegados en una línea y uno por núcleo. Hasta cuatro núcleos parecen primas: todos caben en un zócalo y aún queda tiempo entre sumas.",
      medida: medida(4),
      titulo,
      datos: fila(3),
    },
    {
      texto: "Al quinto núcleo se enciende el otro zócalo.",
      medida: medida(4),
      titulo,
      predice: {
        enunciado: "¿qué curvas caen con 8 núcleos?",
        respuesta: "dos",
        opciones: [
          { valor: "todas", etiqueta: "Las tres" },
          { valor: "dos", etiqueta: "Compartido y falso compartir" },
          { valor: "ninguna", etiqueta: "Ninguna" },
        ],
        pista: "¿Cuáles obligan a una línea a cruzar el enlace?",
      },
    },
    {
      texto: `Compartido y falso compartir caen juntas: para la caché son lo mismo, aunque en una los datos sean uno y en la otra sean ocho. La suma atómica del compartido solo le quita un poco más. Por núcleo sigue recto: ${uno(separado[7]!)} contra ${uno(compartido[7]!)}, ${uno(separado[7]! / compartido[7]!)} veces más.`,
      medida: medida(8),
      titulo,
      datos: fila(7),
    },
  ];
}
