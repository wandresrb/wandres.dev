import { Cinta, type FotoCeldas, type PasoCeldas } from "./cpp-celdas";
import type { SerieMedida } from "./cpp-contenedores";
import { opciones } from "./cpp-mesa";
import { Grabador, type PasoTraza } from "./cpp-traza";

export const TAMANOS = [100_000, 1_000_000, 10_000_000];

const S = (
  id: string,
  nombre: string,
  valores: readonly number[],
): SerieMedida => ({ id, nombre, valores });

export const CORRIDAS = [
  0.629, 0.556, 0.542, 0.538, 0.54, 0.518, 0.512, 0.514, 0.535, 0.558, 0.531,
  0.534,
];

export type IdMedida =
  | "optimizar"
  | "sanitizador"
  | "ruido"
  | "localidad"
  | "flat-insertar"
  | "flat-leer"
  | "corrutina";

export const TAMANOS_FLAT = [100, 1_000, 10_000, 100_000];

export const TAMANOS_TAREAS = [10, 100, 1_000, 10_000];

export const MEDIDAS_DIAGNOSTICO: Record<
  IdMedida,
  {
    titulo: string;
    series: readonly SerieMedida[];
    etiquetas: readonly string[];
    lineal?: boolean;
    unidad?: string;
  }
> = {
  optimizar: {
    titulo: "Milisegundos para sumar un vector",
    etiquetas: TAMANOS.map((n) => n.toLocaleString("es")),
    series: [
      S("o0", "-O0", [0.368, 2.752, 27.948]),
      S("o2", "-O2", [0.005, 0.042, 0.492]),
    ],
  },
  sanitizador: {
    titulo: "Milisegundos con 10 millones, con ASan y -O1 frente a -O2",
    etiquetas: ["sumar en orden", "índices al azar"],
    series: [
      S("o2", "-O2", [0.492, 19.085]),
      S("asan", "-O1 y ASan", [4.287, 40.076]),
    ],
  },
  ruido: {
    titulo: "Milisegundos de la misma suma, corrida 12 veces",
    etiquetas: CORRIDAS.map((_, k) => String(k + 1)),
    series: [S("corrida", "una corrida", CORRIDAS)],
    lineal: true,
  },
  localidad: {
    titulo: "Milisegundos para recorrer, con -O2",
    etiquetas: TAMANOS.map((n) => n.toLocaleString("es")),
    series: [
      S("vector", "vector en orden", [0.005, 0.042, 0.492]),
      S("lista", "list en orden", [0.118, 0.916, 7.772]),
      S("azar", "vector por índices al azar", [0.056, 0.557, 19.085]),
    ],
  },
  "flat-insertar": {
    titulo: "Nanosegundos por inserción, con claves al azar",
    etiquetas: TAMANOS_FLAT.map((n) => n.toLocaleString("es")),
    unidad: "ns",
    series: [
      S("map", "std::map", [81.2, 63.7, 110.0, 114.4]),
      S("flat", "std::flat_map", [32.9, 72.5, 281.2, 2892.6]),
    ],
  },
  "flat-leer": {
    titulo: "Nanosegundos por elemento, buscando o recorriendo",
    etiquetas: TAMANOS_FLAT.map((n) => n.toLocaleString("es")),
    unidad: "ns",
    series: [
      S("buscar-map", "buscar en map", [13.8, 17.8, 55.6, 81.5]),
      S("buscar-flat", "buscar en flat_map", [9.2, 13.3, 23.6, 29.7]),
      S("recorrer-map", "recorrer map", [5.0, 3.33, 6.92, 9.4]),
      S("recorrer-flat", "recorrer flat_map", [0.42, 0.08, 0.05, 0.04]),
    ],
  },
  corrutina: {
    titulo: "Microsegundos para crear, correr y terminar N tareas",
    etiquetas: TAMANOS_TAREAS.map((n) => n.toLocaleString("es")),
    unidad: "µs",
    series: [
      S("hilo", "un hilo cada una", [163.12, 1601.92, 12228.46, 114430.17]),
      S("corrutina", "una corrutina cada una", [0.38, 1.83, 16.21, 140.96]),
      S("funcion", "una llamada cada una", [0.04, 0.12, 0.88, 9.46]),
    ],
  },
};

export interface FotoCosto {
  visibles: readonly string[];
}

const veces = (a: number, b: number) => Math.round(a / b);

const medido = (id: IdMedida, serie: string, k: number) =>
  MEDIDAS_DIAGNOSTICO[id].series.find((s) => s.id === serie)!.valores[k]!;

export const SUMA_O0 = 27.948;
export const SUMA_O2 = 0.492;

function paso(
  visibles: readonly string[],
  texto: string,
  predice?: PasoTraza<FotoCosto>["predice"],
): PasoTraza<FotoCosto> {
  return { texto, lineas: [], foto: { visibles }, ...(predice && { predice }) };
}

export const CAPITULOS_MEDIDAS: Record<IdMedida, () => PasoTraza<FotoCosto>[]> =
  {
    optimizar: () => [
      paso(
        ["o0"],
        "Sumar con `-O0`, sin optimizar. Son medianas de 9 corridas en esta Mac: importa el orden de magnitud.",
      ),
      paso(["o0"], "Con `-O2` será más rápido.", {
        pregunta: "¿Cuántas veces más rápido, con 10 millones?",
        opciones: opciones([
          ["dos", "Unas 2 veces"],
          ["cincuenta", "Más de 50 veces"],
        ]),
        respuesta:
          medido("optimizar", "o0", 2) / medido("optimizar", "o2", 2) > 50
            ? "cincuenta"
            : "dos",
        pista:
          "Sin optimizar, cada `v[i]` y cada `++it` son llamadas a función de verdad.",
      }),
      paso(
        ["o0", "o2"],
        `Son ${veces(SUMA_O0, SUMA_O2)} veces, con el mismo código. Un número medido en \`-O0\` no dice nada del programa que vas a publicar, y puede invertir una comparación: la abstracción que parece cara sin optimizar suele desaparecer con \`-O2\`.`,
      ),
    ],
    sanitizador: () => [
      paso(
        ["o2"],
        "Según la documentación de Clang, ASan frena un programa unas dos veces. Depende de cuánta memoria toque tu código, y aquí se puede medir.",
      ),
      paso(["o2"], "Ahora con ASan.", {
        pregunta: "¿Cuál se frena más con ASan?",
        opciones: opciones([
          ["orden", "Sumar en orden"],
          ["azar", "Índices al azar"],
        ]),
        respuesta:
          medido("sanitizador", "asan", 0) / medido("sanitizador", "o2", 0) >
          medido("sanitizador", "asan", 1) / medido("sanitizador", "o2", 1)
            ? "orden"
            : "azar",
        pista:
          "El bucle en orden casi no hace otra cosa que acceder, y ASan añade una comprobación por acceso. Al azar, ya espera a la caché.",
      }),
      paso(
        ["o2", "asan"],
        `Unas ${veces(4.287, 0.492)} veces la suma en orden y unas ${veces(40.076, 19.085)} los índices al azar. Las dos compilaciones no son iguales: tómalo como orden de magnitud. Tampoco midas el rendimiento con un sanitizador puesto.`,
      ),
    ],
    ruido: () => [
      paso(
        ["corrida"],
        `Es la misma medición, sin que nada cambie en el código. Va de ${Math.min(...CORRIDAS)} a ${Math.max(...CORRIDAS)} ms. Hay otros procesos, cambia la frecuencia del procesador y las cachés no siempre están igual.`,
      ),
      paso(
        ["corrida"],
        "Por eso se repite y se resume. Antes de decir que algo mejoró, mira si la diferencia supera el ruido: si dos versiones se mueven en los mismos rangos, no has medido nada.",
      ),
      paso(
        ["corrida"],
        "Mide con `steady_clock`, el reloj que nunca retrocede.",
        {
          pregunta: "¿Por qué no sirve `system_clock` para medir un intervalo?",
          opciones: opciones([
            ["salta", "Es la hora del sistema y puede saltar"],
            ["lento", "Es más lento"],
          ]),
          respuesta: "salta",
          pista: "Piensa en qué pasa si la máquina ajusta su hora.",
        },
      ),
    ],
    "flat-insertar": () => [
      paso(
        ["map"],
        "Insertar en `std::map` crece despacio: O(log n) por inserción. Una corrida en esta Mac, con pares de `int`: importa la forma, no la cifra.",
      ),
      paso(["map"], "Falta `flat_map`.", {
        pregunta:
          "Con 100.000 elementos, insertar uno en `flat_map`, ¿cómo queda?",
        opciones: opciones([
          ["igual", "Parecido a `map`"],
          ["peor", "Decenas de veces peor"],
        ]),
        respuesta:
          medido("flat-insertar", "flat", 3) /
            medido("flat-insertar", "map", 3) >
          10
            ? "peor"
            : "igual",
        pista: "Insertar desplaza, y hay miles de elementos a la derecha.",
      }),
      paso(
        ["map", "flat"],
        `Unas ${veces(2892.6, 114.4)} veces con 100.000, y gana con 100: con pocos elementos, desplazar memoria contigua es barato. Por eso no basta el O: el tamaño decide.`,
      ),
    ],
    corrutina: () => [
      paso(
        ["hilo"],
        "Una tarea mínima: suma 1 y termina. Con un hilo para cada una, hay que crearlo, correrlo y esperarlo.",
      ),
      paso(["hilo"], "Ahora, una corrutina con una pausa para cada una.", {
        pregunta:
          "Con 10.000 tareas, ¿cuántas veces más barata es la corrutina?",
        opciones: opciones([
          ["cien", "Más de 100 veces"],
          ["dos", "Unas 2 veces"],
        ]),
        respuesta:
          medido("corrutina", "hilo", 3) / medido("corrutina", "corrutina", 3) >
          100
            ? "cien"
            : "dos",
        pista:
          "Un hilo le pide trabajo al sistema operativo y una pila propia. Una corrutina solo reserva su marco.",
      }),
      paso(
        ["hilo", "corrutina"],
        `Unas ${veces(114430.17, 140.96)} veces. Crear una corrutina reserva memoria, y un hilo cuesta mucho más.`,
      ),
      paso(
        ["hilo", "corrutina", "funcion"],
        `Y una llamada normal sigue siendo unas ${veces(140.96, 9.46)} veces más barata. Una corrutina es más cara que un bucle: se paga si hace falta detenerse.`,
      ),
    ],
    "flat-leer": () => [
      paso(
        ["buscar-map", "buscar-flat"],
        "Buscar es O(log n) en los dos, y `flat_map` gana por la memoria contigua.",
      ),
      paso(["buscar-map", "buscar-flat"], "Ahora recorrer todo.", {
        pregunta:
          "Con 100.000, ¿cuántas veces más rápido es recorrer `flat_map`?",
        opciones: opciones([
          ["dos", "Unas 2 veces"],
          ["cien", "Más de 100 veces"],
        ]),
        respuesta:
          medido("flat-leer", "recorrer-map", 3) /
            medido("flat-leer", "recorrer-flat", 3) >
          100
            ? "cien"
            : "dos",
        pista:
          "En `map` cada elemento es un nodo; en `flat_map`, el siguiente número del array.",
      }),
      paso(
        ["buscar-map", "buscar-flat", "recorrer-map", "recorrer-flat"],
        "Si se construye una vez y se lee mucho, `flat_map` suele ganar. Si se inserta y se borra sin parar con muchos elementos, no.",
      ),
    ],
    localidad: () => [
      paso(
        ["vector", "lista"],
        "Recorrer es O(n) en cualquier estructura. Esta lista es su mejor caso: sus nodos se crearon seguidos, casi contiguos.",
      ),
      paso(["vector", "lista"], "Falta el vector por índices al azar.", {
        pregunta:
          "El mismo vector, por índices al azar: también O(n). Con 10 millones, ¿cómo queda?",
        opciones: opciones([
          ["igual", "Como el vector en orden"],
          ["peor", "Peor que la lista"],
        ]),
        respuesta:
          medido("localidad", "azar", 2) > medido("localidad", "lista", 2)
            ? "peor"
            : "igual",
        pista: "Saltar por la memoria no cabe en la caché.",
      }),
      paso(
        ["vector", "lista", "azar"],
        `La misma complejidad y un factor de ${veces(19.085, 0.492)}. Es la **localidad** de Estructuras de datos. Para decidir entre dos opciones con el mismo O, hay que medir.`,
      ),
    ],
  };

export const media = (l: readonly number[]) =>
  l.reduce((a, b) => a + b, 0) / l.length;

export function mediana(l: readonly number[]) {
  const o = [...l].sort((a, b) => a - b);
  return o[Math.floor(o.length / 2)]!;
}

export function percentil(l: readonly number[], p: number) {
  const o = [...l].sort((a, b) => a - b);
  return o[Math.ceil(p * o.length) - 1]!;
}

export const amdahl = (f: number, k: number) => 100 - 100 * f + (100 * f) / k;

export const EJEMPLO = [10, 10, 11, 11, 12, 12, 13, 14, 90];

const redondo = (x: number) =>
  x.toLocaleString("es", { maximumFractionDigits: 1 });

function tira(c: Cinta, l: readonly number[]) {
  const o = [...l].sort((a, b) => a - b);
  c.tira("t", "nueve mediciones, ordenadas, en ms", o, false);
  return o;
}

export function pasosResumir(
  l: readonly number[] = EJEMPLO,
  preguntas = true,
): PasoCeldas[] {
  const c = new Cinta();
  const g = new Grabador<FotoCeldas>(() => c.foto());
  const codigo = [
    "media   = suma / n",
    "mediana = o[n / 2]",
    "p95     = o[techo(0,95 × n) - 1]   // rango más cercano",
  ];
  g.paso(
    0,
    () => {
      tira(c, l);
    },
    "Ejemplo inventado, para ver la cuenta. Hay que resumir nueve números en uno o dos.",
  );
  if (preguntas)
    g.pregunta(0, {
      pregunta: `La **media** es la suma entre 9. ¿Se parece a una ejecución típica?`,
      opciones: opciones([
        ["no", `No: da ${redondo(media(l))}, y casi todos están cerca de 12`],
        ["si", "Sí: para eso es la media"],
      ]),
      respuesta: () => "no",
      pista: "Mira el último dato.",
      acierto: "Un solo dato tiró de ella.",
    });
  g.paso(
    0,
    () => {
      c.cuenta("media", redondo(media(l)));
      c.pintar("t", { 8: "fuera" });
    },
    "Ningún dato se parece a ese número: el 90 tiró de ella.",
  );
  g.paso(
    1,
    () => {
      c.marca("t", "mediana", 4);
      c.cuenta("mediana", mediana(l));
    },
    "La **mediana** es el del centro, el quinto. Dice cómo fue una ejecución típica, y resiste el ruido.",
  );
  if (preguntas)
    g.pregunta(2, {
      pregunta:
        "El **percentil 95**: «el 95 % de las veces tardó esto o menos». Con posición `⌈0,95 × 9⌉`, ¿qué posición es?",
      opciones: opciones([
        ["9", "La 9: 0,95 × 9 = 8,55, y se redondea hacia arriba"],
        ["8", "La 8"],
      ]),
      respuesta: () => String(Math.ceil(0.95 * l.length)),
      pista: "`⌈x⌉` redondea hacia arriba.",
      acierto: "Se cuenta desde 1.",
    });
  g.paso(
    2,
    () => {
      c.marca("t", "p95", 8);
      c.cuenta("p95", percentil(l, 0.95));
    },
    "Las dos últimas cuentan historias distintas. Para comparar dos versiones de un cálculo, la mediana. Para un servidor importa la cola: si el percentil 99 es de dos segundos, uno de cada cien usuarios espera eso, y ese es quien se queja.",
  );
  return g.pasos.map((p) => ({ ...p, codigo }));
}

export function pasosAmdahl(f = 0.1, k = 10, preguntas = true): PasoCeldas[] {
  const c = new Cinta();
  const g = new Grabador<FotoCeldas>(() => c.foto());
  const codigo = ["total = (100 - parte) + parte / k"];
  const parte = Math.round(100 * f);
  const resto = 100 - parte;
  const queda = amdahl(f, k);
  g.paso(
    0,
    () => {
      c.tira(
        "t",
        "100 unidades de tiempo",
        [`${resto}: lo que no tocas`, `${parte}: la función`],
        false,
      );
      c.cuenta("total", 100);
    },
    "Un **perfilador** por muestreo interrumpe el programa miles de veces por segundo y anota qué función corría: las que más aparecen son donde se va el tiempo. Este dice que esa función gasta ese tanto.",
  );
  if (preguntas)
    g.pregunta(0, {
      pregunta: `La haces ${k} veces más rápida. ¿Cuánto queda del total?`,
      opciones: opciones([
        ["queda", `${redondo(queda)} unidades`],
        ["diez", `${redondo(100 / k)} unidades`],
      ]),
      respuesta: () => "queda",
      pista: "Lo que no tocaste sigue costando lo mismo.",
      acierto: "La parte que no tocaste manda.",
    });
  g.paso(
    0,
    () => {
      c.tira(
        "t",
        "después de la mejora",
        [`${resto}: igual`, `${redondo(parte / k)}: la función`],
        false,
      );
      c.cuenta("total", redondo(queda));
      c.cuenta("ganancia", `${redondo(100 - queda)} %`);
      c.cuenta("máximo posible", `${parte} %`);
    },
    `Ganas un ${redondo(100 - queda)} %, y nunca podrás ganar más del ${parte} %. Es la **ley de Amdahl**: la mejora total está limitada por la parte que no tocaste.`,
  );
  if (preguntas)
    g.paso(
      0,
      () => {
        c.tira(
          "t",
          "otra función, que gasta el 60",
          ["40", `${redondo(60 * 0.7)}`],
          false,
        );
        c.cuenta("total", redondo(amdahl(0.6, 1 / 0.7)));
        c.cuenta("ganancia", `${redondo(100 - amdahl(0.6, 1 / 0.7))} %`);
        c.cuenta("máximo posible", "60 %");
      },
      "Si otra función gasta el 60 %, hacerla solo un 30 % más rápida gana el doble. Sin perfilador, optimizas lo que crees que es lento. Se perfila con `-O2 -g`: son compatibles.",
    );
  return g.pasos.map((p) => ({ ...p, codigo }));
}
