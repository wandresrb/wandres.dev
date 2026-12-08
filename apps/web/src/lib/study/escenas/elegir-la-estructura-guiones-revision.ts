import { costoOrdenar } from "./busqueda-costo";
import { mil, type Medida, type Pregunta, type Tabla } from "./busqueda-tipos";
import {
  corridaDe,
  ejecutar,
  medirCostos,
  NOMBRE_LARGO,
} from "./elegir-la-estructura";
import {
  carga,
  lineas,
  type Ficha,
  type LineaC,
} from "./elegir-la-estructura-guiones";
import {
  DATOS_PEDIDO,
  colaHeap,
  comparacionesLista,
  matrizDeTests,
  medirCaso,
  medirDeMas,
  medirMismoO,
  type FilaTest,
  type IdCaso,
} from "./elegir-la-estructura-revision";

export type TipoLinea = "igual" | "quita" | "pone";

export interface LineaDiff {
  texto: string;
  tipo?: TipoLinea;
}

export interface PasoR {
  texto: string;
  predice?: Pregunta | undefined;
  diff?: readonly LineaDiff[];
  tocar?: boolean;
  marcada?: number;
  medida?: Medida;
  titulo?: string;
  tabla?: Tabla;
  fichas?: readonly Ficha[];
  calculo?: string;
  pie?: string;
  codigo: readonly LineaC[];
}

const CORRER = [
  "para cada n en tamaños:",
  "    a ← correr(versión del agente, n)",
  "    b ← correr(versión arreglada, n)",
  "    comprobar(a.salida = b.salida)",
  "    dibujar(n, a.pasos, b.pasos)",
];

const correr = (activa: number) => lineas(CORRER, activa);

const TRES = [
  "función revisar(cambio):",
  "    ¿qué se hace muchas veces?",
  "    ¿cuánto cuesta cada vez?",
  "    ¿cuántas veces serán de verdad?",
  "    si n × costo es razonable: seguir",
];

const tres = (activa: number) => lineas(TRES, activa);

const iguales = (texto: readonly string[]): LineaDiff[] =>
  texto.map((t) => ({ texto: t }));

function medidaPar(
  caso: IdCaso,
  agente: string,
  arreglo: string,
  hasta?: number,
): Medida {
  const p = medirCaso(caso);
  return {
    forma: "linea",
    eje: p.map((x) => x.n),
    ejeNombre: "n",
    series: [
      { nombre: agente, valores: p.map((x) => x.a), foco: true },
      { nombre: arreglo, valores: p.map((x) => x.b) },
    ],
    ...(hasta === undefined ? {} : { hasta }),
  };
}

const CRECE = [
  { valor: "doble", etiqueta: "Se duplica" },
  { valor: "cuatro", etiqueta: "Se multiplica por 4" },
  { valor: "igual", etiqueta: "Casi igual" },
] as const;

function creceAlDoblar(pista: string): Pregunta {
  return {
    enunciado: "si n se duplica, ¿qué pasa con los pasos de esta versión?",
    respuesta: "cuatro",
    opciones: CRECE,
    pista,
  };
}

const TITULO = "Pasos contados al correr las dos versiones";

export function guionMetodo(): PasoR[] {
  const codigo = iguales([
    "para cada pedido en pedidos:",
    "    cliente ← buscar(clientes, pedido.id_cliente)",
    "    enviar(cliente, pedido)",
  ]);
  const r = ejecutar(carga({ buscar: 1000 }));
  const porVuelta = Math.round(corridaDe(r, "lista").total / 1000);
  return [
    {
      texto:
        "Cada vez más código lo escribe un agente. Funciona con los casos de ejemplo y parece limpio. Tu trabajo en una revisión es encontrar lo que los tests no ven: el costo. Ante código nuevo, haz siempre tres preguntas.",
      diff: codigo,
      fichas: [
        { titulo: "1", valor: "¿Qué se hace muchas veces?", activa: true },
        { titulo: "2", valor: "¿Cuánto cuesta cada vez?" },
        { titulo: "3", valor: "¿Cuántas veces serán de verdad?" },
      ],
      codigo: tres(0),
    },
    {
      predice: {
        enunciado: "¿qué se hace muchas veces? Toca la línea que más pesa.",
        respuesta: 1,
        pista:
          "Busca bucles y llamadas a funciones dentro de bucles. El bucle no cuesta: cuesta lo que repite.",
      },
      tocar: true,
      texto:
        "Dentro del bucle hay una llamada. Una línea corta no significa una operación barata: mira qué estructura hay detrás.",
      diff: codigo,
      marcada: 1,
      codigo: tres(1),
    },
    {
      texto: `Segunda pregunta: ¿cuánto cuesta cada vez? Si clientes es una lista de mil, buscar recorre unos ${mil(porVuelta)} nodos por vuelta.`,
      diff: codigo,
      marcada: 1,
      calculo: `1 vuelta = ${mil(porVuelta)} pasos`,
      codigo: tres(2),
    },
    {
      texto:
        "Tercera: ¿cuántas veces serán de verdad? Pregunta por los datos reales. Un O(n²) con 20 elementos está bien. Con 20 millones, no.",
      fichas: [
        {
          titulo: "20 elementos",
          valor: `${mil(20 * 20)} pasos`,
          detalle: "Va sobrado",
        },
        {
          titulo: "20 millones",
          valor: `${mil(20_000_000 * 20_000_000)} pasos`,
          detalle: "Unos cuatro días, a mil millones de pasos por segundo",
          activa: true,
          mal: true,
        },
      ],
      diff: codigo,
      codigo: tres(3),
    },
    {
      texto:
        "Si n × costo por vuelta da un número razonable, sigue adelante. Muchas revisiones se resuelven con esa multiplicación. Vamos con los cinco patrones que aparecen una y otra vez.",
      calculo: "veces × costo de cada vez",
      codigo: tres(4),
    },
  ];
}

export function guionLista(): PasoR[] {
  const original = [
    "vistos ← lista vacía",
    "para cada x en datos:",
    "    si no contiene(vistos, x): agregar(vistos, x)",
  ];
  const arreglado: LineaDiff[] = [
    { texto: original[0]!, tipo: "quita" },
    { texto: "vistos ← conjunto vacío", tipo: "pone" },
    { texto: original[1]! },
    { texto: original[2]! },
  ];
  const medida = (hasta?: number) =>
    medidaPar("lista-en-bucle", "Con lista", "Con conjunto", hasta);
  const millon = comparacionesLista(1_000_000);
  const minutos = Math.round(millon / 1e9 / 60);
  return [
    {
      texto:
        "Un agente escribió esta función para quitar duplicados. Pasa sus tests.",
      diff: iguales(original),
      codigo: correr(1),
    },
    {
      predice: {
        enunciado: "¿qué línea esconde un bucle? Tócala.",
        respuesta: 2,
        pista: "¿Qué tiene que hacer contiene sobre una lista para responder?",
      },
      tocar: true,
      texto:
        "contiene recorre la lista. Son dos bucles disfrazados: O(n²), es decir, pasos que crecen como n × n.",
      diff: iguales(original),
      marcada: 2,
      codigo: correr(1),
    },
    {
      predice: creceAlDoblar(
        "Cada vuelta recorre una lista que también creció.",
      ),
      texto:
        "Con 100 datos no se nota. Corremos las dos versiones con datos distintos, y las dos devuelven lo mismo.",
      diff: arreglado,
      medida: medida(3),
      titulo: TITULO,
      codigo: correr(4),
    },
    {
      texto: `Con un conjunto, que por dentro es una tabla hash, crece como n. Una palabra de diferencia. Con un millón de datos distintos, el bucle hace 1 + 2 + … + 10⁶ comparaciones: unas ${mil(millon)}.`,
      diff: arreglado,
      medida: medida(),
      titulo: TITULO,
      codigo: correr(4),
    },
    {
      texto: `A mil millones por segundo son más de ${minutos} minutos, frente a menos de una décima de segundo con el conjunto. Y la prueba del agente, con 100 datos, tardó microsegundos.`,
      fichas: [
        {
          titulo: "Con lista",
          valor: `más de ${minutos} min`,
          activa: true,
          mal: true,
        },
        { titulo: "Con conjunto", valor: "menos de 0,1 s" },
        {
          titulo: "Test del agente",
          valor: "microsegundos",
          detalle: "Con 100 datos",
        },
      ],
      codigo: correr(4),
    },
  ];
}

export function guionInicio(): PasoR[] {
  const original = ["mientras cola no esté vacía:", "    x ← borrar(cola, 0)"];
  const medida = (hasta?: number) =>
    medidaPar("borrar-inicio", "Array", "Buffer circular", hasta);
  const puntos = medirCaso("borrar-inicio");
  const ultimo = puntos.at(-1)!;
  return [
    {
      texto:
        "Vaciar una cola, de la primera a la última. Parece lo más inocente del mundo.",
      diff: iguales(original),
      codigo: correr(1),
    },
    {
      predice: {
        enunciado: "¿qué línea corre todo el array? Tócala.",
        respuesta: 1,
        pista:
          "Si quitas la posición 0, ¿qué tienen que hacer todos los demás?",
      },
      tocar: true,
      texto:
        "Cada borrar(0) corre todo lo que queda una casilla a la izquierda. Es el mismo costo escondido que viste en colas.",
      diff: iguales(original),
      marcada: 1,
      codigo: correr(1),
    },
    {
      predice: creceAlDoblar("n vueltas, y cada una mueve casi n valores."),
      texto: "Primero, con pocos valores.",
      diff: [
        { texto: original[0]! },
        { texto: original[1]!, tipo: "quita" },
        { texto: "    x ← quitar_frente(buffer)", tipo: "pone" },
      ],
      medida: medida(3),
      titulo: TITULO,
      codigo: correr(4),
    },
    {
      texto: `Con ${mil(ultimo.n)} valores: ${mil(ultimo.a)} movimientos contra ${mil(ultimo.b)}. Un buffer circular o una deque lo hacen en O(n) y en el mismo orden.`,
      medida: medida(),
      titulo: TITULO,
      codigo: correr(4),
    },
    {
      predice: {
        enunciado:
          "¿cuál de estas líneas, dentro de un bucle, también recorre?",
        respuesta: "las-dos",
        opciones: [
          { valor: "remove", etiqueta: "lista.remove(valor)" },
          { valor: "index", etiqueta: "lista.index(valor)" },
          { valor: "las-dos", etiqueta: "Las dos" },
        ],
        pista: "Las dos tienen que encontrar un valor sin saber dónde está.",
      },
      texto:
        "Hay una versión más escondida de este patrón: lista.remove(valor) o lista.index(valor) dentro de un bucle. Ninguna dice que recorra, y las dos lo hacen.",
      diff: iguales([
        "para cada x en pendientes:",
        "    i ← lista.index(x)",
        "    lista.remove(x)",
      ]),
      codigo: correr(1),
    },
  ];
}

export function guionOperacion(): PasoR[] {
  const original = [
    "ventas ← tabla_hash[fecha → total]",
    "suma ← 0",
    "para cada (f, t) en ventas:",
    "    si inicio ≤ f < fin: suma ← suma + t",
  ];
  const medida = (hasta?: number) =>
    medidaPar("sin-operacion", "Tabla hash", "Array ordenado por fecha", hasta);
  const puntos = medirCaso("sin-operacion");
  const ultimo = puntos.at(-1)!;
  return [
    {
      texto:
        "Sumar las ventas entre dos fechas. Cada venta está en una tabla hash por fecha.",
      diff: iguales(original),
      codigo: correr(1),
    },
    {
      predice: {
        enunciado: "¿en qué línea deja de ayudar la tabla? Tócala.",
        respuesta: 2,
        pista:
          "La tabla llega rápido a una clave exacta. ¿Sabe cuáles están entre dos fechas?",
      },
      tocar: true,
      texto:
        "La tabla no sabe de rangos: reparte las claves a propósito. Así que el código recorre todo en cada consulta.",
      diff: iguales(original),
      marcada: 2,
      codigo: correr(1),
    },
    {
      texto: `Con 20 consultas de un rango corto: ${mil(ultimo.a)} pasos contra ${mil(ultimo.b)}, sobre ${mil(ultimo.n)} fechas. Un árbol o un array ordenado por fecha responden en O(log n + k): k es lo que cae dentro del rango.`,
      diff: [
        { texto: original[0]! },
        { texto: "fechas ← array ordenado de ventas", tipo: "pone" },
        { texto: original[1]! },
        { texto: original[2]!, tipo: "quita" },
        {
          texto: "para cada (f, t) en rango(fechas, inicio, fin):",
          tipo: "pone",
        },
        { texto: original[3]!, tipo: "quita" },
        { texto: "    suma ← suma + t", tipo: "pone" },
      ],
      medida: medida(),
      titulo: TITULO,
      codigo: correr(4),
    },
    {
      predice: {
        enunciado:
          "el programa también pide ventas por fecha exacta. ¿Qué haces con la tabla?",
        respuesta: "ambas",
        opciones: [
          { valor: "tirar", etiqueta: "La tiras" },
          { valor: "ambas", etiqueta: "Mantienes las dos, de acuerdo" },
        ],
        pista: "Una estructura por cada forma de llegar a los datos.",
      },
      texto:
        "La tabla era buena elección para otras preguntas, y quizá el agente la eligió por eso. Si hacen falta las dos cosas, la solución no es tirarla: se añade un índice ordenado por fecha y se mantienen de acuerdo.",
      medida: medida(),
      titulo: TITULO,
      codigo: correr(3),
    },
  ];
}

export function guionMismo(): PasoR[] {
  const original = [
    "lista_enlazada de 10 millones",
    "para cada x: total ← total + x",
  ];
  const p = medirMismoO();
  const eje = p.map((x) => x.n);
  const pasos: Medida = {
    forma: "linea",
    eje,
    ejeNombre: "n",
    series: [
      { nombre: "Lista", valores: p.map((x) => x.pasosLista), foco: true },
      { nombre: "Array", valores: p.map((x) => x.pasosArray) },
    ],
  };
  const tiempo: Medida = {
    forma: "linea",
    eje,
    ejeNombre: "n",
    series: [
      { nombre: "Lista", valores: p.map((x) => x.msLista), foco: true },
      { nombre: "Array", valores: p.map((x) => x.msArray) },
    ],
  };
  const ultimo = p.at(-1)!;
  const veces = Math.round(ultimo.msLista / ultimo.msArray);
  return [
    {
      texto:
        "Sumar diez millones de valores guardados en una lista enlazada. El programa es correcto.",
      diff: iguales(original),
      codigo: correr(1),
    },
    {
      texto:
        "O(n), igual que con un array. Si solo cuentas pasos, las dos líneas caen una encima de la otra. Un análisis de O no da ninguna pista.",
      diff: iguales(original),
      medida: pasos,
      titulo: "Pasos de cada recorrido",
      codigo: correr(4),
    },
    {
      predice: {
        enunciado: "con los mismos pasos, ¿qué recorrido tarda más?",
        respuesta: "lista",
        opciones: [
          { valor: "lista", etiqueta: "El de la lista" },
          { valor: "igual", etiqueta: "Tardan igual" },
        ],
        pista: "Una caché trae bloques contiguos. ¿Dónde está cada nodo?",
      },
      texto: `Pasamos las mismas direcciones por una caché simulada: 1 ns si acierta, 100 ns si falla. Cada nodo es un fallo: ${mil(ultimo.fallosLista)} contra ${mil(ultimo.fallosArray)}. La lista tarda ${veces} veces más, y en una máquina real suele ser más: decenas de veces.`,
      diff: [
        { texto: original[0]!, tipo: "quita" },
        { texto: "vector de 10 millones", tipo: "pone" },
        { texto: original[1]! },
      ],
      medida: tiempo,
      titulo: "Milisegundos en la caché simulada",
      codigo: correr(4),
    },
    {
      texto:
        "Este es el más difícil de ver en una revisión. Solo un perfil de ejecución, o saber qué estructura hay detrás, lo muestra. Si solo se agrega y se recorre, un vector.",
      medida: tiempo,
      titulo: "Milisegundos en la caché simulada",
      codigo: correr(4),
    },
  ];
}

export function guionOrdenar(): PasoR[] {
  const original = [
    "para cada p en entrantes:",
    "    agregar(pendientes, p)",
    "    ordenar(pendientes)",
    "    enviar(pendientes[0]); quitar(pendientes, 0)",
  ];
  const medida = (hasta?: number) =>
    medidaPar("ordenar-en-vuelta", "Ordenar cada vuelta", "Heap", hasta);
  const porVuelta = costoOrdenar(10_000);
  const total = porVuelta * 100_000;
  const pendientes = 10_000;
  const muestra = 10_000;
  const entrantes = Array.from(
    { length: pendientes + muestra },
    (_, i) => (i * 7919) % 104_729,
  );
  const heap = colaHeap(entrantes, pendientes).ops * 10;
  const demas = medirDeMas(1000);
  return [
    {
      texto:
        "Una cola de paquetes: llega uno, se ordena todo y se envía el primero. Funciona.",
      diff: iguales(original),
      codigo: correr(1),
    },
    {
      predice: {
        enunciado: "¿qué línea repite más trabajo del necesario? Tócala.",
        respuesta: 2,
        pista:
          "Solo hace falta saber cuál es el primero. ¿Hace falta el orden de todos los demás?",
      },
      tocar: true,
      texto:
        "Es una cola de prioridad reordenada a mano. Un heap da O(log n) por vuelta.",
      diff: iguales(original),
      marcada: 2,
      codigo: correr(1),
    },
    {
      texto:
        "n es cuántos paquetes hay pendientes. Corremos mil paquetes con colas cada vez más largas, y las dos versiones envían lo mismo.",
      diff: [
        { texto: original[0]! },
        { texto: original[1]!, tipo: "quita" },
        { texto: "    push(heap, p)", tipo: "pone" },
        { texto: original[2]!, tipo: "quita" },
        { texto: original[3]!, tipo: "quita" },
        { texto: "    enviar(pop(heap))", tipo: "pone" },
      ],
      medida: medida(),
      titulo: TITULO,
      codigo: correr(4),
    },
    {
      texto: `Con 100.000 paquetes y 10.000 pendientes, cada vuelta ordena 10.000 valores: ${mil(porVuelta)} comparaciones. En total, ${mil(total)}. Con un heap, unos ${mil(heap)} pasos: contamos 10.000 vueltas y multiplicamos por 10. ${mil(Math.round(total / heap))} veces más trabajo por no elegir una estructura.`,
      fichas: [
        {
          titulo: "Ordenar cada vuelta",
          valor: mil(total),
          activa: true,
          mal: true,
        },
        { titulo: "Heap", valor: mil(heap) },
      ],
      codigo: correr(4),
    },
    {
      predice: {
        enunciado:
          "un agente usa un heap para pedir el máximo una sola vez. ¿Se señala?",
        respuesta: "si",
        opciones: [
          { valor: "si", etiqueta: "Sí: es código de más" },
          { valor: "no", etiqueta: "No: es rápido" },
        ],
        pista: "Cada estructura cuesta entenderla. ¿Hace falta aquí?",
      },
      texto: `A veces el agente comete el error contrario: un heap para el máximo una sola vez cuesta ${mil(demas.heap)} pasos y un recorrido ${mil(demas.recorrido)}. O una tabla hash para 5 valores. Esos no son lentos: son código de más. También se señalan.`,
      fichas: [
        { titulo: "Heap", valor: `${mil(demas.heap)} pasos`, mal: true },
        {
          titulo: "Recorrido",
          valor: `${mil(demas.recorrido)} pasos`,
          activa: true,
        },
      ],
      codigo: correr(4),
    },
  ];
}

const marca = (r: { pasa: boolean; detalle: string }) =>
  `${r.pasa ? "pasa" : "falla"} · ${r.detalle}`;

function tablaTests(filas: readonly FilaTest[], conBien = false): Tabla {
  return {
    columnas: conBien
      ? ["Test", "Con lista", "Con conjunto", "Sin ordenar"]
      : ["Test", "Con lista", "Con conjunto"],
    filas: filas.map((f) => [
      f.test,
      marca(f.lista),
      marca(f.conjunto),
      ...(conBien ? [marca(f.bien)] : []),
    ]),
  };
}

const PRUEBA = [
  "función juzgar(test, versión):",
  "    r ← correr(versión, test.entrada)",
  "    devolver r cumple test.espera",
];

export function guionLento(): PasoR[] {
  const m = matrizDeTests();
  return [
    {
      texto:
        "No todo fallo es de costo. Hay dos tipos, y cada uno se demuestra con un test distinto. Código lento: los resultados son correctos. Código incorrecto: da un resultado falso con alguna entrada.",
      fichas: [
        {
          titulo: "Lento",
          valor: "test de costo",
          detalle: "Un tamaño grande con límite de tiempo o de operaciones",
        },
        {
          titulo: "Incorrecto",
          valor: "test de corrección",
          detalle: "El caso concreto que falla",
        },
      ],
      codigo: lineas(PRUEBA, 0),
    },
    {
      predice: {
        enunciado: "el test de 5 eventos pasa con la lista. ¿Qué prueba eso?",
        respuesta: "nada",
        opciones: [
          { valor: "escala", etiqueta: "Que escala" },
          { valor: "nada", etiqueta: "Nada sobre el costo" },
        ],
        pista: "Con 5 datos, cualquier estructura tarda lo mismo.",
      },
      texto:
        "Si un test de corrección con pocos datos pasa, no prueba que el código escale. Pasa en las dos versiones.",
      tabla: tablaTests(m.slice(0, 1)),
      codigo: lineas(PRUEBA, 1),
    },
    {
      texto:
        "El test de costo sí las separa: un tamaño grande con tope de pasos. Falla antes y pasa después.",
      tabla: tablaTests(m.slice(0, 2)),
      codigo: lineas(PRUEBA, 2),
    },
    {
      texto:
        "Y un test de tiempo no prueba que el resultado esté bien: la versión con conjunto pasa el de costo y sigue fallando el de corrección. Pedir el test adecuado es la mitad de la revisión. La otra es no creer que todo problema es de rendimiento.",
      tabla: tablaTests(m),
      codigo: lineas(PRUEBA, 2),
    },
    {
      texto:
        "Lee con la pregunta que aprendiste en esta ruta: ¿qué se hace muchas veces, y cuánto cuesta cada vez?",
      calculo: "¿qué se hace muchas veces, y cuánto cuesta cada vez?",
      codigo: tres(1),
    },
  ];
}

export function guionEjemplo(): PasoR[] {
  const original = [
    "función deduplicar(eventos):",
    "    vistos ← lista vacía",
    "    salida ← lista vacía",
    "    ordenar(eventos, por fecha)",
    "    para cada e en eventos:",
    "        si no contiene(vistos, e.id):",
    "            agregar(vistos, e.id)",
    "            agregar(salida, e)",
    "    devolver salida",
  ];
  const arreglado: LineaDiff[] = [
    { texto: original[0]! },
    { texto: original[1]!, tipo: "quita" },
    { texto: "    vistos ← conjunto vacío", tipo: "pone" },
    ...original.slice(2).map((t) => ({ texto: t })),
  ];
  const m = matrizDeTests();
  const reales = comparacionesLista(100_000);
  const medida = medidaPar("lista-en-bucle", "Con lista", "Con conjunto");
  return [
    {
      texto:
        "Un agente propone esta función, para un servicio que recibe 100.000 eventos por minuto. Aplicamos las tres preguntas.",
      diff: iguales(original),
      codigo: tres(0),
    },
    {
      predice: {
        enunciado: "¿qué se hace muchas veces y pesa? Toca la línea.",
        respuesta: 5,
        pista: "El bucle da n vueltas. ¿Qué hay dentro que recorra algo?",
      },
      tocar: true,
      texto: "¿Qué se hace muchas veces? El bucle, n veces, y dentro contiene.",
      diff: iguales(original),
      marcada: 5,
      codigo: tres(1),
    },
    {
      texto:
        "¿Cuánto cuesta? ordenar es O(n log n), una sola vez, y aceptable. contiene sobre una lista es O(n): el bucle es O(n²).",
      diff: iguales(original),
      marcada: 3,
      codigo: tres(2),
    },
    {
      texto: `¿Cuántas veces será de verdad? 100.000 eventos dan unas ${mil(reales)} comparaciones por minuto, si son distintos. Es un problema real.`,
      diff: iguales(original),
      marcada: 5,
      calculo: `100.000 × 99.999 / 2 = ${mil(reales)}`,
      codigo: tres(3),
    },
    {
      texto: "El arreglo: vistos pasa a ser un conjunto hash. Una palabra.",
      diff: arreglado,
      medida,
      titulo: TITULO,
      codigo: correr(4),
    },
    {
      predice: {
        enunciado: "¿qué test demuestra este arreglo?",
        respuesta: "grande",
        opciones: [
          { valor: "pequeno", etiqueta: "Uno con 5 eventos" },
          { valor: "grande", etiqueta: "Uno grande con límite" },
        ],
        pista: "Los resultados ya eran buenos: el problema es de costo.",
      },
      texto:
        "Es un problema de costo, no de corrección. Un test grande con límite falla antes y pasa después. Uno con 5 eventos pasa en las dos versiones, y por tanto no prueba nada.",
      tabla: tablaTests(m.slice(0, 2)),
      pie: "Corrido aquí con 2000 eventos: 100.000 tardarían demasiado con la lista.",
      codigo: lineas(PRUEBA, 1),
    },
    {
      texto:
        "¿Algo más? Sí: mira el orden. ordenar cambia la lista que entra, lo que puede sorprender a quien llama. Y si dos eventos tienen el mismo id, se queda con el de fecha más antigua: ¿es lo que se quería?",
      diff: iguales(original),
      marcada: 3,
      tabla: tablaTests(m.slice(2), true),
      codigo: lineas(PRUEBA, 1),
    },
    {
      texto:
        "Eso sí podría ser un fallo de corrección, y se prueba con un caso de 2 eventos. Lento e incorrecto se separan, y cada uno tiene su prueba.",
      tabla: tablaTests(m, true),
      codigo: lineas(PRUEBA, 2),
    },
  ];
}

export { DATOS_PEDIDO };

export function guionPedir(): PasoR[] {
  return [
    {
      texto:
        "Las revisiones son más fáciles si el pedido es bueno. Un agente que recibe «haz una función que quite duplicados» elegirá lo primero que funcione. Este agente hace justo lo mínimo que le exiges.",
      codigo: lineas(
        ["pedido ← perfil", "entrega ← agente(pedido)", "correr(entrega)"],
        1,
      ),
    },
    {
      predice: {
        enunciado:
          "¿qué le falta al pedido? Marca datos hasta que la entrega cumpla todo.",
        respuesta: "cumple",
        pista: "Marca lo que le falta a la entrega: mira qué dice en rojo.",
      },
      texto:
        "Eso es escribir la especificación, y es la habilidad que esta ruta quería dejarte.",
      codigo: lineas(
        ["pedido ← perfil", "entrega ← agente(pedido)", "correr(entrega)"],
        2,
      ),
    },
  ];
}

export function guionRompe(): PasoR[] {
  const de = medirDeMas(1000);
  const p = medirMismoO().at(-1)!;
  const puntos = medirCaso("lista-en-bucle");
  const chico = puntos[0]!;
  const fichas = (activa: number): Ficha[] =>
    [
      ["Optimizar sin perfil", `${mil(de.heap)} pasos para ahorrar nada`],
      [
        "Confiar en la O sola",
        `${mil(p.pasosLista)} pasos iguales, ${Math.round(p.msLista / p.msArray)} veces de tiempo`,
      ],
      ["Revisar solo el estilo", "limpio y lento"],
      [
        "Test de tiempo con pocos datos",
        `${mil(chico.a)} pasos con ${chico.n} datos`,
      ],
    ].map(([titulo, valor], i) => ({
      titulo: titulo!,
      valor: valor!,
      activa: i === activa,
    }));
  return [
    {
      texto:
        "Optimizar sin perfil: elegir una estructura compleja para un caso que nunca va a llegar. Es más código por nada.",
      fichas: fichas(0),
      codigo: tres(0),
    },
    {
      texto:
        "Confiar en la O sola: dos recorridos O(n) pueden tardar muy distinto. Cuando importe, se mide.",
      fichas: fichas(1),
      codigo: tres(2),
    },
    {
      texto:
        "Revisar solo el estilo: un código limpio con una estructura equivocada sigue siendo lento.",
      fichas: fichas(2),
      codigo: tres(1),
    },
    {
      texto:
        "Pedir un test de tiempo con pocos datos: no prueba nada. Con 100 datos, la versión cuadrática termina en microsegundos.",
      fichas: fichas(3),
      codigo: tres(3),
    },
  ];
}

export function guionLlevar(): PasoR[] {
  const costos = medirCostos(1000);
  const tabla: Tabla = {
    columnas: ["Con 1000 claves", "Buscar", "Insertar", "Mínimo"],
    filas: costos.map((f) => [
      NOMBRE_LARGO[f.estructura],
      mil(f.buscar),
      mil(f.insertar),
      mil(f.minimo),
    ]),
  };
  const parte = (activa: number): Ficha[] =>
    ["Operaciones", "Frecuencia", "Garantía", "Tamaños"].map((titulo, i) => ({
      titulo,
      valor: [
        "qué se pide",
        "cuántas veces",
        "peor caso o promedio",
        "cuántos y cuánta memoria",
      ][i]!,
      activa: i === activa || activa === -1,
    }));
  const C = lineas(
    [
      "escribir el perfil",
      "comparar, con la alternativa simple",
      "elegir lo más simple que cumpla",
      "al revisar: veces × costo",
      "separar lento de incorrecto",
    ],
    0,
  );
  const activa = (i: number) =>
    C.map((l, k) => ({ texto: l.texto, activa: k === i }));
  return [
    {
      texto:
        "Antes de elegir, escribe qué se necesita: operaciones, frecuencia, garantía y tamaños.",
      fichas: parte(-1),
      codigo: activa(0),
    },
    {
      texto:
        "Compara con la tabla de costos, incluida la alternativa simple, y elige lo más simple que cumpla.",
      tabla,
      codigo: activa(2),
    },
    {
      texto:
        "Al revisar código, pregunta qué se hace muchas veces y cuánto cuesta cada vez.",
      calculo: "veces × costo de cada vez",
      codigo: activa(3),
    },
    {
      texto:
        "Separa lento de incorrecto, porque cada uno se demuestra con una prueba distinta.",
      fichas: [
        { titulo: "Lento", valor: "test de costo", activa: true },
        { titulo: "Incorrecto", valor: "test de corrección", activa: true },
      ],
      codigo: activa(4),
    },
  ];
}
