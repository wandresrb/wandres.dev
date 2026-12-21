import type { Medida } from "./crecimiento-tipos";
import { contar, type Caso } from "./sin-bloqueo";
import { anilloSpsc, contador } from "./sin-bloqueo-casos";
import type { Tarjeta } from "./segment-trees-foto";
import type { PasoCas } from "./sin-bloqueo-foto";
import { guion, reto } from "./sin-bloqueo-guiones";
import { HILOS, promedio, type Carga } from "./sin-bloqueo-medidas";

const uno = (v: number) => Number(v.toFixed(2));
const lineas = (caso: Caso, i: number) =>
  caso.programas[i]!.codigo.map((texto) => ({ texto }));
const CODIGO = lineas(contador("cas"), 0);

const AVISO = "Simulado, no medido en un procesador real.";

const serie = (
  nombre: string,
  carga: Partial<Carga>,
  f: (r: ReturnType<typeof promedio>) => number,
  foco?: boolean,
) => ({
  nombre,
  valores: HILOS.map((hilos) => uno(f(promedio({ ...carga, hilos })))),
  ...(foco ? { foco } : {}),
});

const reintentos = (hasta?: number): Medida => ({
  forma: "linea",
  eje: [...HILOS],
  ejeNombre: "hilos",
  series: [
    serie("sin trabajo privado", {}, (r) => r.reintentos, true),
    serie("10 pasos privados", { trabajo: 10 }, (r) => r.reintentos),
    serie("50 pasos privados", { trabajo: 50 }, (r) => r.reintentos),
  ],
  ...(hasta ? { hasta } : {}),
});

function caudal(rebote: number): Medida {
  return {
    forma: "linea",
    eje: [...HILOS],
    ejeNombre: "hilos",
    series: [
      serie("CAS", { rebote }, (r) => r.caudal, true),
      serie("candado", { rebote, modo: "candado" }, (r) => r.caudal),
    ],
  };
}

const vistas = new Map<number, Partial<PasoCas>>();

function memoria(clave: number, hacer: () => Partial<PasoCas>) {
  if (!vistas.has(clave)) vistas.set(clave, hacer());
  return vistas.get(clave)!;
}

function medidaContencion(trabajo: number): Partial<PasoCas> {
  const a = promedio({ hilos: 8, trabajo });
  return {
    medida: {
      forma: "linea",
      eje: [...HILOS],
      ejeNombre: "hilos",
      series: [
        serie(
          "reintentos por operación",
          { trabajo },
          (r) => r.reintentos,
          true,
        ),
      ],
    },
    datos: [
      { nombre: "con 8 hilos", valor: `${uno(a.reintentos)} reintentos` },
      { nombre: "peor racha", valor: String(a.peorRacha) },
    ],
  };
}

export function guionRapido(): PasoCas[] {
  return [
    {
      texto: `¿Y la velocidad? El simulador corre el contador con CAS en varios núcleos: en cada ronda, cada hilo da un paso. Cuenta los CAS que fallan por cada suma lograda. ${AVISO}`,
      predice: {
        enunciado:
          "Sin trabajo privado, de 8 a 16 hilos, ¿qué pasa con los reintentos por operación?",
        respuesta: "doble",
        opciones: [
          { valor: "igual", etiqueta: "Se quedan igual" },
          { valor: "doble", etiqueta: "Casi se duplican" },
        ],
        pista: "Todos pelean por la misma casilla, y solo uno gana cada vez.",
      },
      titulo: "Reintentos por operación",
      medida: reintentos(4),
      codigo: CODIGO,
    },
    {
      texto:
        "Si todos llegan a la vez, gana uno y pierden los demás. Si cada hilo pasa tiempo en su trabajo privado, la pelea baja. A esa pelea por el mismo dato se le llama contención.",
      titulo: "Reintentos por operación",
      medida: reintentos(),
      codigo: CODIGO,
    },
    {
      texto: `Mueve la contención tú. Más pasos privados entre sumas, menos choques. ${AVISO}`,
      titulo: "Reintentos por operación, según el trabajo privado",
      mando: {
        nombre: "Pasos privados entre sumas",
        min: 0,
        max: 100,
        salto: 10,
        inicial: 10,
        rotulo: String,
        aplicar: (v) => memoria(v, () => medidaContencion(v)),
      },
      ...medidaContencion(10),
      codigo: CODIGO,
    },
    {
      texto: `Falta el coste real. Para escribir, un núcleo necesita el trozo de memoria, la línea de caché, solo para él, y traerla de otro núcleo tarda. Aquí eliges cuánto. En 0 gana CAS; súbelo y mira quién gana. Un candado deja dormir a los que esperan; CAS los tiene a todos peleando. ${AVISO}`,
      titulo: "Sumas por cada 1000 rondas",
      mando: {
        nombre: "Rondas para traer la línea",
        min: 0,
        max: 40,
        salto: 5,
        inicial: 5,
        rotulo: String,
        aplicar: (v) => memoria(1000 + v, () => ({ medida: caudal(v) })),
      },
      medida: caudal(5),
      codigo: CODIGO,
    },
    {
      texto:
        "Un mutex sin contención casi no cuesta nada, y bajo mucha contención un buen mutex puede dar más. Lo que da la versión sin bloqueo es otra cosa: progreso, y seguridad frente a interbloqueos. Mide antes de elegir. Y si la eliges, usa una biblioteca probada, como crossbeam en Rust.",
      tabla: {
        columnas: ["", "Mutex", "Sin bloqueo"],
        filas: [
          ["si un hilo se detiene", "puede parar a todos", "los demás siguen"],
          ["dificultad", "baja", "muy alta"],
          [
            "rendimiento",
            "depende; a menudo igual o mejor",
            "depende de la contención",
          ],
        ],
      },
      codigo: CODIGO,
    },
  ];
}

export function guionRepetir(): PasoCas[] {
  const veces = Math.round(
    promedio({ hilos: 2, rebote: 20, espera: true }).caudal /
      promedio({ hilos: 2, rebote: 20 }).caudal,
  );
  const codigo = [
    { texto: "espera ← 1" },
    { texto: "repetir:" },
    { texto: "  v ← leer c" },
    { texto: "  si CAS(c, v, v + 1): devolver" },
    { texto: "  dormir(azar(0, espera))", activa: true },
    { texto: "  espera ← espera × 2", activa: true },
  ];
  return [
    {
      texto: `Un CAS fallido no es gratis: hay que releer y volver a preparar. Por eso se suele esperar un instante, cada vez más largo, antes de repetir. ${AVISO}`,
      titulo: "Reintentos por operación, sin trabajo privado",
      medida: {
        forma: "linea",
        eje: [...HILOS],
        ejeNombre: "hilos",
        series: [
          serie("repite enseguida", {}, (r) => r.reintentos),
          serie("espera y repite", { espera: true }, (r) => r.reintentos, true),
        ],
      },
      codigo,
    },
    {
      texto: `Reduce la pelea sobre la misma línea de caché. Con 2 hilos, y la línea costando 20 rondas, las sumas logradas se multiplican por ${veces}. Con muchos hilos la ventaja se gasta: siguen siendo muchos por un solo dato.`,
      titulo: "Sumas por cada 1000 rondas, con la línea costando 20",
      medida: {
        forma: "barras",
        eje: HILOS.slice(1, 5),
        ejeNombre: "hilos",
        series: [
          {
            nombre: "repite enseguida",
            valores: HILOS.slice(1, 5).map((hilos) =>
              uno(promedio({ hilos, rebote: 20 }).caudal),
            ),
          },
          {
            nombre: "espera y repite",
            foco: true,
            valores: HILOS.slice(1, 5).map((hilos) =>
              uno(promedio({ hilos, rebote: 20, espera: true }).caudal),
            ),
          },
        ],
      },
      codigo,
    },
  ];
}

export function guionSpsc(): PasoCas[] {
  const caso = anilloSpsc(3, 5);
  const pequeno = anilloSpsc(2, 3);
  const { conteo } = contar(pequeno, (m) => m.mem.salidas["B"]!.join(" "));
  const total = Object.values(conteo).reduce((a, b) => a + b, 0);
  return [
    ...guion(
      caso,
      "Lo más útil de esta familia es algo más simple: un buffer circular con un solo productor y un solo consumidor. Cada índice lo escribe un solo hilo: fin el productor, inicio el consumidor.",
      [
        { hilo: "A", texto: "El productor lee inicio con Acquire. Hay sitio." },
        {
          hilo: "A",
          texto: "Deja el valor en la casilla. Aún no cuenta: fin no se movió.",
        },
        {
          hilo: "A",
          texto: "Publica fin con Release. Solo entonces el consumidor lo ve.",
        },
      ],
    ),
    {
      texto: `Nadie repitió nada: no hay CAS, porque nunca dos hilos escriben la misma casilla. Basta leer el índice del otro con Acquire y publicar el propio con Release. El modelo probó las ${total} intercalaciones de un caso pequeño: todas entregan todo y en orden.`,
      predice: reto(
        "reparte tú. Llena el buffer hasta que el productor tenga que esperar.",
        "Terminaron sin que se llenara. Dale turnos seguidos al productor.",
      ),
      juego: {
        modos: [
          {
            id: "spsc",
            etiqueta: "",
            caso: () => anilloSpsc(3, 5),
            meta: (m) => !m.hilos[0]!.fin && !m.puede(0),
          },
        ],
      },
      codigo: lineas(caso, 0),
    },
    {
      texto:
        "Sin candados, sin repeticiones, sin problema de memoria. Es lo que se usa entre un hilo de audio, que nunca puede esperar, y el resto del programa, y en muchas colas de red. Es el buffer circular que ya conoces más dos reglas de orden.",
      codigo: lineas(caso, 1),
    },
  ];
}

export function guionCosto(): PasoCas[] {
  const filas = HILOS.slice(1).map((n) => ({
    nombre: `${n} hilos`,
    valor: promedio({ hilos: n }).peorRacha,
    foco: n === 32,
  }));
  return [
    {
      texto:
        "Sin competencia, push y pop cuestan O(1): un número fijo de pasos. Con competencia no hay cota para un hilo concreto, aunque el sistema siempre avance. Y la memoria es un nodo por valor, más lo que retenga la reclamación.",
      tabla: {
        columnas: ["Operación", "Costo", "Condición"],
        filas: [
          ["push, pop", "O(1)", "sin competencia"],
          [
            "push, pop",
            "sin cota para un hilo concreto",
            "con competencia; el sistema siempre avanza",
          ],
          ["memoria", "un nodo por valor", "más lo que retenga la reclamación"],
        ],
      },
      codigo: CODIGO,
    },
    {
      texto: `Esa falta de cota se ve: es la racha más larga de fallos de una sola operación. ${AVISO}`,
      titulo: "Peor racha de CAS fallidos seguidos",
      filas,
      codigo: CODIGO,
    },
    {
      texto:
        "Cada CAS es mucho más caro que una instrucción normal: decenas de ciclos, porque debe hacerse con la línea de caché en exclusiva. Con muchos hilos sobre una sola cabeza, esa línea rebota entre núcleos. La pila de Treiber es un punto único de contención, igual que un candado.",
      titulo: "Peor racha de CAS fallidos seguidos",
      filas,
      codigo: CODIGO,
    },
  ];
}

export function guionRompe(): PasoCas[] {
  const tarjetas = (activa: number) =>
    (
      [
        {
          titulo: "Varias palabras",
          filas: [
            ["CAS cambia", "1 palabra"],
            ["lista doble", "2 enlaces"],
          ],
        },
        {
          titulo: "Liberar memoria",
          filas: [["sin recolector", "el problema principal"]],
        },
        {
          titulo: "Probarla",
          filas: [["una prueba que pasa", "no demuestra nada"]],
        },
        {
          titulo: "Rendimiento gratis",
          filas: [
            [
              "16 hilos, línea 5",
              `${Math.round(promedio({ hilos: 16, rebote: 5, modo: "candado" }).caudal)} candado, ${Math.round(promedio({ hilos: 16, rebote: 5 }).caudal)} CAS`,
            ],
          ],
        },
      ] satisfies Tarjeta[]
    ).map((t, i) => ({ ...t, activa: i === activa }));
  return [
    {
      texto:
        "CAS actualiza una sola palabra. Una lista doble exige cambiar dos enlaces de forma atómica, y por eso una lista doble sin bloqueo es muchísimo más difícil.",
      tarjetas: tarjetas(0),
      codigo: CODIGO,
    },
    {
      texto: "Liberar memoria: sin recolector, es el problema principal.",
      tarjetas: tarjetas(1),
      codigo: CODIGO,
    },
    {
      texto:
        "Probarla: los fallos dependen de cruces rarísimos, como acabas de contar.",
      tarjetas: tarjetas(2),
      codigo: CODIGO,
    },
    {
      texto:
        "Tratarla como rendimiento gratis: un candado bien usado casi nunca es el cuello de botella.",
      tarjetas: tarjetas(3),
      codigo: CODIGO,
    },
  ];
}

export function guionUsos(): PasoCas[] {
  const tarjetas = (activa: number) =>
    (
      [
        {
          titulo: "Contadores atómicos",
          filas: [["están", "en todas partes"]],
        },
        {
          titulo: "Colas de trabajo",
          filas: [["ejemplo", "planificador de Tokio"]],
        },
        { titulo: "RCU", filas: [["ejemplo", "núcleo de Linux"]] },
      ] satisfies Tarjeta[]
    ).map((t, i) => ({ ...t, activa: i === activa }));
  return [
    {
      texto: "Los contadores atómicos están en todas partes.",
      tarjetas: tarjetas(0),
      codigo: CODIGO,
    },
    {
      texto:
        "Las colas de trabajo de los planificadores, como la de Tokio, usan estructuras sin bloqueo.",
      tarjetas: tarjetas(1),
      codigo: CODIGO,
    },
    {
      texto:
        "El núcleo de Linux usa RCU para que lectores sin candados convivan con escritores. La versión para reutilizar es una biblioteca bien probada, no la tuya.",
      tarjetas: tarjetas(2),
      codigo: CODIGO,
    },
  ];
}

export function guionLlevar(): PasoCas[] {
  const tarjetas = (activa: number) =>
    (
      [
        {
          titulo: "El patrón",
          filas: [
            ["1", "lees"],
            ["2", "preparas en privado"],
            ["3", "publicas con un CAS"],
            ["si falla", "repites"],
          ],
        },
        {
          titulo: "Lo que ganas",
          filas: [
            ["progreso", "sí"],
            ["velocidad", "no siempre"],
          ],
        },
        {
          titulo: "Lo que pagas",
          filas: [
            ["ABA", "sí"],
            ["orden de memoria", "sí"],
            ["cuándo liberar", "sí"],
          ],
        },
      ] satisfies Tarjeta[]
    ).map((t, i) => ({ ...t, activa: i === activa }));
  return [
    {
      texto:
        "Un CAS junta comprobar y escribir en un solo paso, y permite publicar un cambio solo si nada cambió desde que miraste.",
      tarjetas: tarjetas(0),
      codigo: CODIGO,
    },
    {
      texto: "Lo que se gana es progreso, no necesariamente velocidad.",
      tarjetas: tarjetas(1),
      codigo: CODIGO,
    },
    {
      texto:
        "Y lo que se paga es complejidad: ABA, el orden de la memoria y cuándo liberar.",
      tarjetas: tarjetas(2),
      codigo: CODIGO,
    },
  ];
}
