import type { Medida } from "./crecimiento-tipos";
import { COSTOS, MAQUINA, Maquina, type Config } from "./numa";
import { fotoDe, lineaDe, type PasoN } from "./numa-foto";
import { dato, total, uno } from "./numa-guiones";
import {
  PENSAR,
  direccionDe,
  medirCarga,
  medirClavePopular,
} from "./numa-medidas";
import { conCodigo, lineas, num } from "./persistente-foto";

const MEDIR = [
  "para cada n en 1, 2, 4, 8, 16:",
  "    correr con n hilos",
  "    apuntar trabajo por segundo",
];

const HILOS = [1, 2, 4, 8, 16];
const OCHO_MAS_OCHO: Config = { ...MAQUINA, nucleosPorZocalo: 8 };
const DIECISEIS_MAS: Config = { ...MAQUINA, nucleosPorZocalo: 16 };

const curva = (reparto: "compartido" | "separado", config: Config) =>
  HILOS.map(
    (nucleos) =>
      medirCarga(
        { nucleos, reparto, lecturas: 0, pensar: PENSAR },
        config,
        24_000,
      ).opsPorUs,
  );

export const guionMedir = () => conCodigo(pasosMedir(), MEDIR);

function pasosMedir(): PasoN[] {
  const sube = curva("separado", OCHO_MAS_OCHO);
  const plana = curva("compartido", DIECISEIS_MAS);
  const cae = curva("compartido", OCHO_MAS_OCHO);
  const medida: Medida = {
    forma: "linea",
    eje: HILOS,
    ejeNombre: "hilos",
    series: [
      { nombre: "escala", valores: sube },
      { nombre: "se aplana", valores: plana },
      { nombre: "cae", valores: cae, foco: true },
    ],
  };
  const r = medirCarga({
    nucleos: 8,
    reparto: "compartido",
    lecturas: 0,
    pensar: PENSAR,
    tabla: "uno",
  });
  const peor = r.maquina.lineaMasRebotada();
  const remotos = r.remotos / (r.remotos + r.locales || 1);
  return [
    {
      texto:
        "Antes de tocar nada, una prueba muy simple delata el problema: corre el programa con 1, 2, 4, 8 y 16 hilos y dibuja cuánto trabajo hace. Si la curva se aplana, hay algo compartido. Si cae, hay líneas rebotando.",
      medida,
      titulo: "Operaciones por µs de tres programas, medidas en el simulador",
    },
    {
      texto:
        "Si cae, el siguiente paso es encontrar la línea. numastat muestra los accesos remotos y perf c2c las líneas que rebotan, con su dirección exacta. Suele ser una sola variable.",
      tabla: {
        columnas: ["Herramienta", "Qué señala", "En esta corrida"],
        filas: [
          ["numastat", "accesos a memoria remota", `${uno(remotos * 100)} %`],
          [
            "perf c2c",
            "la línea que más rebota",
            `0x${((peor?.linea ?? 0) * 64).toString(16)}: ${num(peor?.rebotes ?? 0)} veces`,
          ],
        ],
      },
      pie: "Lo que dirían sobre una corrida del simulador: 8 hilos, un contador, tabla en un zócalo.",
    },
  ];
}

const PREGUNTAS = [
  ["¿Hay un problema medido?", "si no, no hagas nada"],
  ["¿Las escrituras se concentran en pocas líneas?", "separa esas líneas"],
  ["¿Cada operación toca una sola clave?", "particiona"],
  [
    "¿Las operaciones cruzan particiones?",
    "busca otra clave o acepta el candado",
  ],
] as const;

const escalera = (hasta: number, foco = hasta) => ({
  preguntas: PREGUNTAS,
  hasta,
  foco,
});

const DECIDIR = [
  "sin problema medido: nada",
  "escrituras en pocas líneas: separarlas",
  "una clave por operación: particionar",
  "cruzan: otra clave, o el candado",
];

export function guionDecidir(): PasoN[] {
  return [
    {
      texto:
        "Hazte estas preguntas en orden. La primera es la que más se salta.",
      escalera: escalera(0),
      codigo: lineas(DECIDIR, 0),
    },
    {
      texto:
        "Si el problema existe y las escrituras caen en pocas líneas, a veces basta con separar esas líneas.",
      escalera: escalera(1),
      codigo: lineas(DECIDIR, 1),
    },
    {
      texto:
        "Si cada operación toca una sola clave, particionar la tabla entera funciona.",
      escalera: escalera(2),
      codigo: lineas(DECIDIR, 2),
    },
    {
      texto:
        "Si las operaciones cruzan particiones, busca otra clave de partición.",
      escalera: escalera(3),
      codigo: lineas(DECIDIR, 3),
    },
    {
      texto: "Prueba con un caso.",
      escalera: escalera(3),
      codigo: lineas(DECIDIR),
      predice: {
        enunciado:
          "mediste que 8 hilos van peor que 4, y perf c2c señala un contador de visitas que se lee una vez por minuto. ¿Qué haces?",
        respuesta: "nucleo",
        opciones: [
          { valor: "nucleo", etiqueta: "Un contador por núcleo" },
          { valor: "toda", etiqueta: "Particionar toda la tabla" },
          { valor: "nada", etiqueta: "Nada" },
        ],
        pista: "El problema está medido y es una sola línea.",
      },
    },
    {
      texto:
        "Un contador por núcleo: el problema es una línea, y se lee muy poco. Particionar la tabla sería pagar mucho más para arreglar lo mismo.",
      escalera: escalera(3, 1),
      codigo: lineas(DECIDIR, 1),
    },
  ];
}

const ROMPE = [
  "dueño ← hash(k) mod n",
  "repartir claves no reparte carga",
  "fijar cada hilo a su núcleo",
  "leer se comparte; escribir, no",
];

export function guionRompe(): PasoN[] {
  const eje = [1, 2, 4, 8];
  const parejo = eje.map((n) => medirClavePopular(n, 0));
  const popular = eje.map((n) => medirClavePopular(n, 0.3));
  const medida: Medida = {
    forma: "linea",
    eje,
    ejeNombre: "núcleos",
    series: [
      { nombre: "claves parejas", valores: parejo },
      { nombre: "una clave con el 30 %", valores: popular, foco: true },
    ],
  };

  const m = new Maquina(MAQUINA);
  m.colocar(0, 0);
  for (let k = 0; k < 32; k++) m.leer(0, k * 64);
  const antes = m.leer(0, 31 * 64);
  const despues = m.leer(4, 40 * 64);

  const bajo = (reparto: "compartido" | "separado") =>
    medirCarga({ nucleos: 4, reparto, lecturas: 0, pensar: 8000 }).opsPorUs;
  const candado = bajo("compartido");
  const partido = bajo("separado");

  const leen = medirCarga({
    nucleos: 8,
    reparto: "compartido",
    lecturas: 1,
    pensar: PENSAR,
  });
  return [
    {
      texto: `Una clave muy popular. Si el 30 % de las peticiones va a una sola clave, su núcleo se satura: pasar de 4 a 8 núcleos solo te lleva de ${uno(popular[2]!)} a ${uno(popular[3]!)} peticiones por µs, cuando con claves parejas darías ${uno(parejo[3]!)}. Particionar reparte claves, no carga.`,
      medida,
      titulo: "Peticiones por µs, medidas en el simulador",
      codigo: lineas(ROMPE, [0, 1]),
    },
    {
      texto: `Hilos que migran. Si el sistema operativo mueve un hilo del núcleo 0 al 4, su memoria se queda atrás: lo que costaba ${antes.costo} ciclos en su caché pasa a ${num(total(despues))}. Por eso estos sistemas fijan cada hilo a un núcleo.`,
      foto: fotoDe(m, { acceso: despues, activos: [0, 4], paginas: [0] }),
      datos: [
        dato("antes de migrar", `${antes.costo} ciclos`),
        dato("después", `${num(total(despues))} ciclos`, true),
      ],
      codigo: lineas(ROMPE, 2),
    },
    {
      texto: `Particionar antes de medir. Con poca contención, cuatro núcleos en un zócalo hacen ${uno(candado)} operaciones por µs con todo compartido y ${uno(partido)} particionando. Lo simple va casi igual de rápido.`,
      tarjetas: [
        { titulo: "Compartido", filas: [["ops por µs", uno(candado)]] },
        { titulo: "Particionado", filas: [["ops por µs", uno(partido)]] },
      ],
      pie: "Cuatro hilos que comparten solo una vez cada 8000 ciclos.",
    },
    {
      texto: `Mucha lectura compartida. Si los datos casi no cambian, compartirlos es perfecto: en esta corrida, ocho núcleos leen la misma línea con ${num(leen.rebotes)} rebotes. Cada caché guarda su copia y nadie invalida nada.`,
      foto: fotoDe(leen.maquina, {
        linea: lineaDe(direccionDe("compartido", 0)),
        paginas: [],
      }),
      datos: [
        dato("rebotes", num(leen.rebotes), true),
        dato("ops por µs", uno(leen.opsPorUs)),
      ],
      codigo: lineas(ROMPE, 3),
    },
  ];
}

const DUENO = ["p ← hash(k) mod n", "enviar la petición al dueño de p"];

const mezclar = (x: number) => {
  let h = Math.imul(x ^ (x >>> 15), 0x2c1b3c6d);
  h = Math.imul(h ^ (h >>> 12), 0x297a2d39);
  return (h ^ (h >>> 15)) >>> 0;
};

export const guionUsos = () => conCodigo(pasosUsos(), DUENO);

function pasosUsos(): PasoN[] {
  const m = new Maquina(MAQUINA);
  const ocho = Array.from({ length: 8 }, (_, k) => k);
  const valores = (f: (k: number) => string) =>
    Object.fromEntries(ocho.map((k) => [k, f(k)]));
  const colas = Array.from({ length: 8 }, () => 0);
  const flujos = 8000;
  const perCpu = medirCarga({
    nucleos: 8,
    reparto: "separado",
    lecturas: 0,
    pensar: PENSAR,
  });
  for (let c = 0; c < flujos; c++) colas[mezclar(c) % 8]!++;
  return [
    {
      texto:
        "La idea de un dueño por dato aparece en muchos sitios. En ScyllaDB y Redpanda, cada núcleo tiene su partición de los datos y las peticiones viajan a él.",
      foto: fotoDe(m, {
        valores: valores((k) => `parte ${k}`),
        paginas: [],
      }),
      datos: [dato("sistema", "ScyllaDB"), dato("dueño", "cada núcleo")],
    },
    {
      texto:
        "En el núcleo de Linux, las variables por CPU son tu contador por núcleo: estadísticas que se escriben sin parar y se suman al leerlas. Estos son los contadores de una corrida del simulador.",
      foto: fotoDe(m, {
        valores: valores((k) =>
          num(perCpu.maquina.valor(direccionDe("separado", k))),
        ),
        paginas: [],
      }),
      datos: [dato("sistema", "Linux"), dato("dueño", "cada CPU")],
    },
    {
      texto: `Las tarjetas de red reparten las conexiones entre varias colas con un hash. Aquí, ${num(flujos)} conexiones pasadas por un hash: cada núcleo recibe casi las mismas, y una conexión vuelve siempre al mismo.`,
      foto: fotoDe(m, {
        valores: valores((k) => num(colas[k]!)),
        paginas: [],
      }),
      datos: [dato("sistema", "tarjeta de red"), dato("dueño", "cada cola")],
    },
    {
      texto: `Redis va más lejos: un solo hilo para sus datos. Sin compartir nada, no hay nada que coordinar. Sea un dueño por núcleo o uno para todo, la pregunta es siempre quién escribe.`,
      foto: fotoDe(m, { activos: [0], valores: { 0: "todo" }, paginas: [] }),
      datos: [dato("sistema", "Redis"), dato("dueño", "un solo hilo")],
    },
  ];
}

const LLEVAR = [
  "el dato, cerca de quien lo escribe",
  "dos escritores no comparten línea",
  "particionar: un dueño por dato",
];

export function guionLlevar(): PasoN[] {
  const m = new Maquina(MAQUINA);
  m.colocar(0, 0);
  m.leer(0, 0);
  const lejos = m.leer(4, 64);
  const r = new Maquina(MAQUINA);
  r.escribir(0, 0);
  const rebote = r.escribir(1, 0);
  const p = new Maquina(MAQUINA);
  const sumas = [0, 1, 2, 3, 4, 5, 6, 7].map((k) => {
    p.escribir(k, k * 4096);
    return p.escribir(k, k * 4096);
  });
  return [
    {
      texto: `La memoria tiene distancias: leer al otro lado del enlace cuesta ${num(lejos.costo)} ciclos en vez de ${COSTOS.memoria}. El dato debe vivir cerca de quien lo escribe.`,
      foto: fotoDe(m, { acceso: lejos, activos: [0, 4] }),
      codigo: lineas(LLEVAR, 0),
    },
    {
      texto: `Las escrituras compartidas son caras porque invalidan las copias de los demás: ${num(rebote.costo)} ciclos frente a ${COSTOS.cache}. Dos escritores no deben compartir una línea, ni siquiera por accidente.`,
      foto: fotoDe(r, {
        linea: 0,
        acceso: rebote,
        activos: [0, 1],
        paginas: [0],
      }),
      codigo: lineas(LLEVAR, 1),
    },
    {
      texto:
        "Particionar elimina el problema cuando las operaciones tocan una sola partición, y lo traslada de sitio cuando no: cada núcleo escribe lo suyo, sin rebotes, y leerlo todo cuesta más.",
      foto: fotoDe(p, { acceso: sumas, paginas: [] }),
      datos: [dato("rebotes", String(p.rebotes), true)],
      codigo: lineas(LLEVAR, 2),
    },
  ];
}
