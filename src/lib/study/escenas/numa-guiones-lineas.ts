import {
  CICLOS_POR_US,
  COSTOS,
  MAQUINA,
  Maquina,
  SERVIDOR,
  type Acceso,
} from "./numa";
import {
  fotoDe,
  lineaDe,
  type CeldaF,
  type PasoN,
  type TiraF,
} from "./numa-foto";
import { dato, ns, total, uno } from "./numa-guiones";
import {
  PENSAR,
  medirCarga,
  medirDosContadores,
  perdido,
} from "./numa-medidas";
import { conCodigo, lineas, num } from "./persistente-foto";

const SUMAR = [
  "función sumar(núcleo):",
  "    línea solo mía: 4 ciclos",
  "    si no: traer e invalidar copias",
  "    cuenta ← cuenta + 1",
];

const CUENTA = 0;
const L = lineaDe(CUENTA);

export const guionRebote = () => conCodigo(pasosRebote(), SUMAR);

function pasosRebote(): PasoN[] {
  const m = new Maquina(MAQUINA);
  let ciclos = 0;
  const foto = (a?: Acceso) =>
    fotoDe(m, { linea: L, acceso: a, activos: [0, 1, 4], paginas: [0] });
  const datos = (a?: Acceso) => {
    if (a) ciclos += total(a);
    return [
      dato("esta suma", a ? num(total(a)) : "·", Boolean(a)),
      dato("rebotes", String(m.rebotes), Boolean(a?.rebote)),
      dato("en total", num(ciclos)),
    ];
  };
  const pasos: PasoN[] = [];
  let a = m.escribir(0, CUENTA);
  pasos.push({
    texto:
      "Recuerda que la caché guarda copias por líneas, trozos de 64 bytes. Esta línea guarda un contador. El núcleo 0 la trae de memoria y le suma 1. Su caché la marca M, modificada: solo él la tiene, y ya es distinta de la memoria.",
    foto: foto(a),
    datos: datos(a),
    codigo: lineas(SUMAR, 2),
  });
  a = m.escribir(0, CUENTA);
  pasos.push({
    texto: `Suma otra vez. La línea es solo suya: ${num(a.costo)} ciclos, unos ${ns(a.costo)}. Así de barato es un incremento local.`,
    foto: foto(a),
    datos: datos(a),
    codigo: lineas(SUMAR, 1),
  });
  pasos.push({
    texto: "Ahora llega el núcleo 1, que comparte el mismo contador.",
    foto: foto(),
    datos: datos(),
    predice: {
      enunciado:
        "el núcleo 1 quiere sumar. ¿Puede hacerlo en su caché, sin más?",
      respuesta: "traer",
      opciones: [
        { valor: "si", etiqueta: "Sí, cada núcleo tiene la suya" },
        { valor: "traer", etiqueta: "No, debe quitarle la línea al 0" },
      ],
      pista:
        "Si los dos sumaran sobre copias propias, cada uno tendría un valor distinto.",
    },
  });
  a = m.escribir(1, CUENTA);
  pasos.push({
    texto: `La línea salta al núcleo 1, y la copia del 0 queda I, inválida: ya no se puede usar. Costó ${num(a.costo)} ciclos, ${uno(a.costo / COSTOS.cache)} veces más que un incremento local.`,
    foto: foto(a),
    datos: datos(a),
    codigo: lineas(SUMAR, 2),
  });
  a = m.escribir(0, CUENTA);
  pasos.push({
    texto:
      "Le toca al 0. Su copia es inválida, así que vuelve a traerla e invalida la del 1. La línea rebota.",
    foto: foto(a),
    datos: datos(a),
    codigo: lineas(SUMAR, 2),
  });
  a = m.escribir(1, CUENTA);
  pasos.push({
    texto:
      "Y otra vez. Cada suma mueve 64 bytes para cambiar 8. Fíjate en quién tiene la M: nunca son dos a la vez.",
    foto: foto(a),
    datos: datos(a),
    codigo: lineas(SUMAR, 2),
  });
  pasos.push({
    texto: "Falta el otro zócalo.",
    foto: foto(),
    datos: datos(),
    predice: {
      enunciado:
        "ahora suma el núcleo 4, al otro lado del enlace. ¿Cuántos ciclos?",
      respuesta: COSTOS.vecino + COSTOS.enlace,
      opciones: [
        { valor: COSTOS.cache, etiqueta: "4" },
        { valor: COSTOS.vecino, etiqueta: "100" },
        {
          valor: COSTOS.vecino + COSTOS.enlace,
          etiqueta: String(COSTOS.vecino + COSTOS.enlace),
        },
      ],
      pista: "Es un rebote igual que antes, más lo que suma cruzar el enlace.",
    },
  });
  a = m.escribir(4, CUENTA);
  pasos.push({
    texto: `${num(a.costo)} ciclos, ${ns(a.costo)}: por eso el programa del principio cayó al pasar de 4 a 8 núcleos. Los nuevos no aportaron trabajo: alargaron el viaje de la línea.`,
    foto: foto(a),
    datos: datos(a),
    codigo: lineas(SUMAR, 2),
  });
  const ventana = 24_000;
  const g = medirCarga(
    { nucleos: 128, reparto: "compartido", lecturas: 0, pensar: PENSAR },
    SERVIDOR,
    ventana,
  );
  const fraccion = perdido(g, ventana);
  pasos.push({
    texto: `Con 128 núcleos sobre un contador global, el simulador gasta el ${uno(fraccion * 100)} % del tiempo en esperar y mover una línea de 64 bytes. Añadir núcleos lo hace ir más lento: ese era el problema del principio.`,
    foto: foto(),
    datos: [
      dato("tiempo perdido", `${uno(fraccion * 100)} %`, true),
      dato("rebotes", num(g.rebotes)),
    ],
    pie: "Servidor de 64 + 64 núcleos, 24 000 ciclos del simulador.",
  });
  return pasos;
}

const LEER_ESCRIBIR = [
  "función leer(línea):",
  "    con copia válida: 4 ciclos",
  "función escribir(línea):",
  "    invalidar las demás copias",
  "    mi copia queda modificada",
];

export const guionEscribir = () => conCodigo(pasosEscribir(), LEER_ESCRIBIR);

function pasosEscribir(): PasoN[] {
  const m = new Maquina(MAQUINA);
  const foto = (a?: Acceso | readonly Acceso[]) =>
    fotoDe(m, { linea: L, acceso: a, activos: [0, 1, 2, 3], paginas: [0] });
  const pasos: PasoN[] = [];
  const primero = m.leer(0, 0);
  pasos.push({
    texto:
      "Cada núcleo tiene su caché, y varias pueden guardar copia de la misma línea. El núcleo 0 lee: como nadie más la tiene, queda E, exclusiva.",
    foto: foto(primero),
    datos: [dato("copias", "1"), dato("rebotes", "0")],
    codigo: lineas(LEER_ESCRIBIR, 0),
  });
  const resto = [1, 2, 3].map((n) => m.leer(n, 0));
  pasos.push({
    texto:
      "Leen los otros tres. Ahora todas las copias son S, compartidas: iguales entre sí, y nadie las puede cambiar sin avisar.",
    foto: foto(resto),
    datos: [dato("copias", "4"), dato("rebotes", "0")],
    codigo: lineas(LEER_ESCRIBIR, 0),
  });
  const re = [0, 1, 2, 3].map((n) => m.leer(n, 0));
  pasos.push({
    texto: `Leen otra vez, los cuatro a la vez: ${re[0]!.costo} ciclos cada uno. Nadie necesita avisar a nadie. Leer se comparte gratis.`,
    foto: foto(re),
    datos: [
      dato("por lectura", String(re[0]!.costo), true),
      dato("copias", "4"),
      dato("rebotes", "0"),
    ],
    codigo: lineas(LEER_ESCRIBIR, 1),
  });
  pasos.push({
    texto:
      "La dificultad llega al escribir. El núcleo 0 quiere cambiar el valor.",
    foto: foto(),
    datos: [dato("copias", "4"), dato("rebotes", "0")],
    predice: {
      enunciado: "¿qué debe pasar con las copias de 1, 2 y 3?",
      respuesta: "matar",
      opciones: [
        { valor: "nada", etiqueta: "Nada: siguen como están" },
        { valor: "matar", etiqueta: "Quedan inválidas" },
      ],
      pista: "Si siguieran como están, tres núcleos leerían un valor viejo.",
    },
  });
  const e = m.escribir(0, 0);
  pasos.push({
    texto: `El núcleo 0 avisa y las tres copias quedan inválidas. Costó ${num(e.costo)} ciclos en vez de ${COSTOS.cache}, y dejó a los demás sin dato.`,
    foto: foto(e),
    datos: [
      dato("copias", "1", true),
      dato("rebotes", String(m.rebotes)),
      dato("ciclos", num(e.costo), true),
    ],
    codigo: lineas(LEER_ESCRIBIR, [3, 4]),
  });
  pasos.push({
    texto: "El núcleo 2 vuelve a leer, igual que antes.",
    foto: foto(),
    datos: [dato("copias", "1"), dato("rebotes", String(m.rebotes))],
    predice: {
      enunciado: "¿cuántos ciclos cuesta ahora esa lectura?",
      respuesta: COSTOS.vecino,
      opciones: [
        { valor: COSTOS.cache, etiqueta: "4, como antes" },
        { valor: COSTOS.vecino, etiqueta: "100" },
      ],
      pista: "Su copia ya no vale: la tiene que pedir.",
    },
  });
  const l = m.leer(2, 0);
  pasos.push({
    texto: `${num(l.costo)} ciclos: la lectura de otro núcleo paga la escritura del 0. Las reglas que acabas de ver forman un protocolo de coherencia, y sus cuatro estados dan nombre al más conocido: MESI.`,
    foto: foto(l),
    datos: [
      dato("ciclos", num(l.costo), true),
      dato("copias", "2"),
      dato("rebotes", String(m.rebotes)),
    ],
    codigo: lineas(LEER_ESCRIBIR, 1),
  });
  const leen = medirCarga({
    nucleos: 4,
    reparto: "compartido",
    lecturas: 1,
    pensar: 0,
  });
  const escriben = medirCarga({
    nucleos: 4,
    reparto: "compartido",
    lecturas: 0,
    pensar: 0,
  });
  const por = (c: typeof leen) => Math.round(CICLOS_POR_US / (c.opsPorUs / 4));
  pasos.push({
    texto: `Cuatro núcleos sin parar, sobre la misma línea. Leyendo, cada operación cuesta unos ${num(por(leen))} ciclos. Escribiendo, unos ${num(por(escriben))}: ${num(Math.round(por(escriben) / por(leen)))} veces más. El problema es siempre el mismo: una escritura en una línea compartida.`,
    tarjetas: [
      {
        titulo: "Cuatro leen",
        filas: [
          ["ciclos por operación", num(por(leen))],
          ["rebotes", num(leen.rebotes)],
        ],
      },
      {
        titulo: "Cuatro escriben",
        mal: true,
        filas: [
          ["ciclos por operación", num(por(escriben))],
          ["rebotes", num(escriben.rebotes)],
        ],
      },
    ],
    pie: "Medido en el simulador, 40 000 ciclos.",
  });
  return pasos;
}

const PEGADOS = [
  "estructura Contadores:",
  "    a: entero de 8 bytes  # hilo 1",
  "    b: entero de 8 bytes  # hilo 2",
];

const SEPARADOS = [
  "estructura Contadores:",
  "    a: entero de 8 bytes",
  "    relleno de 56 bytes",
  "    b: entero de 8 bytes",
  "    relleno de 56 bytes",
];

const OCHO = 8;

function tira(separar: boolean, focoA = false, focoB = false): TiraF {
  const celda = (texto: string, foco = false): CeldaF => ({
    texto,
    tono: foco ? "foco" : texto ? "normal" : "tenue",
  });
  const relleno = (n: number) =>
    Array.from({ length: n }, () => celda(separar ? "·" : ""));
  return {
    lineas: separar
      ? [
          [celda("a", focoA), ...relleno(OCHO - 1)],
          [celda("b", focoB), ...relleno(OCHO - 1)],
        ]
      : [[celda("a", focoA), celda("b", focoB), ...relleno(OCHO - 2)]],
  };
}

export const SUMAS_FALSO = 1000;

export function guionFalso(separar: boolean): PasoN[] {
  const codigo = separar ? SEPARADOS : PEGADOS;
  const m = new Maquina(MAQUINA);
  const A = 0;
  const B = separar ? 64 : 8;
  const foto = (a?: Acceso) =>
    fotoDe(m, {
      linea: a?.linea ?? L,
      acceso: a,
      activos: [0, 1],
      paginas: [0],
    });
  const datos = (a?: Acceso) => [
    dato("escribe", a ? `núcleo ${a.nucleo}` : "·"),
    dato("ciclos", a ? num(total(a)) : "·", Boolean(a)),
    dato("rebotes", String(m.rebotes), Boolean(a?.rebote)),
  ];
  const pasos: PasoN[] = [
    {
      texto: separar
        ? "Con relleno, cada contador vive en su línea. La estructura gasta 112 bytes más."
        : "Dos contadores sin relación: a lo escribe el hilo 1 y b el hilo 2. Juntos miden 16 bytes, así que caben en una línea de 64.",
      foto: foto(),
      tira: tira(separar),
      datos: datos(),
      codigo: lineas(codigo),
    },
    {
      texto: "Los hilos no comparten ningún dato: cada uno toca el suyo.",
      foto: foto(),
      tira: tira(separar),
      datos: datos(),
      predice: {
        enunciado: "¿rebotará alguna línea entre los dos núcleos?",
        respuesta: separar ? "no" : "si",
        opciones: [
          { valor: "si", etiqueta: "Sí" },
          { valor: "no", etiqueta: "No" },
        ],
        pista: "La caché no conoce variables: mueve líneas enteras.",
      },
    },
  ];
  let a = m.escribir(0, A);
  pasos.push({
    texto: "El núcleo 0 suma en a. Trae la línea.",
    foto: foto(a),
    tira: tira(separar, true),
    datos: datos(a),
    codigo: lineas(codigo, 1),
  });
  a = m.escribir(1, B);
  pasos.push({
    texto: separar
      ? "El núcleo 1 suma en b, que está en otra línea. No molesta a nadie."
      : "El núcleo 1 suma en b. No tocó a, pero a está en la misma línea: la copia del núcleo 0 queda inválida.",
    foto: foto(a),
    tira: tira(separar, false, true),
    datos: datos(a),
    codigo: lineas(codigo, separar ? 3 : 2),
  });
  a = m.escribir(0, A);
  pasos.push({
    texto: separar
      ? `El núcleo 0 sigue en a: ${num(a.costo)} ciclos. La línea no se ha movido.`
      : `El núcleo 0 vuelve a a: ${num(a.costo)} ciclos, y la línea rebota. Es el mismo baile de un contador compartido, sin compartir nada. Por eso se llama falso compartir.`,
    foto: foto(a),
    tira: tira(separar, true),
    datos: datos(a),
    codigo: lineas(codigo, 1),
  });
  a = m.escribir(1, B);
  pasos.push({
    texto: separar
      ? `Y el núcleo 1 en b: ${num(a.costo)} ciclos.`
      : "Y otra vez. Cada uno borra la copia del otro sin haber tocado su dato.",
    foto: foto(a),
    tira: tira(separar, false, true),
    datos: datos(a),
    codigo: lineas(codigo, separar ? 3 : 2),
  });
  const pegados = medirDosContadores(false, SUMAS_FALSO);
  const aparte = medirDosContadores(true, SUMAS_FALSO);
  const filas = (r: typeof pegados): [string, string][] => [
    ["rebotes", num(r.rebotes)],
    ["ciclos por suma", uno(r.ciclosPorSuma)],
  ];
  pasos.push({
    texto: separar
      ? `De ${num(pegados.rebotes)} rebotes a ${num(aparte.rebotes)}, en las mismas ${num(SUMAS_FALSO * 2)} sumas: se desplomaron. El programa no cambió en nada lógico. En Rust se hace con #[repr(align(64))], y la biblioteca crossbeam trae el tipo CachePadded.`
      : `${num(SUMAS_FALSO * 2)} sumas: ${num(pegados.rebotes)} rebotes. Activa el interruptor de arriba y sepáralos con relleno.`,
    tarjetas: [
      {
        titulo: "En la misma línea",
        activa: !separar,
        mal: true,
        filas: filas(pegados),
      },
      ...(separar
        ? [
            {
              titulo: "Cada uno en su línea",
              activa: true,
              filas: filas(aparte),
            },
          ]
        : []),
    ],
    tira: tira(separar),
    pie: "Dos hilos en el mismo zócalo, medidos en el simulador.",
    codigo: lineas(codigo),
    resumen: true,
  });
  const n = new Maquina(MAQUINA);
  const lecturas = [0, 1].flatMap((k) => [n.leer(k, k * 8), n.leer(k, k * 8)]);
  pasos.push({
    texto:
      "Esto no pasa con las lecturas. Si los dos hilos solo leen datos vecinos, los dos guardan su copia S y no se molestan. El problema es siempre una escritura en una línea compartida.",
    foto: fotoDe(n, {
      linea: L,
      acceso: lecturas.slice(-1),
      activos: [0, 1],
      paginas: [0],
    }),
    tira: tira(false, true, true),
    datos: [dato("rebotes", String(n.rebotes)), dato("copias", "2")],
    codigo: lineas(codigo),
  });
  return pasos;
}
