import { mil, type Medida } from "./busqueda-tipos";
import { Anillo } from "./buffer-y-deque";
import {
  NOMBRE_LARGO,
  OPERACIONES,
  corridaDe,
  crear,
  ejecutar,
  ganadora,
  medirCostos,
  type Estructura,
  type Op,
  type Perfil,
  type Resultado,
} from "./elegir-la-estructura";
import {
  BYTES_ENLACE,
  medirAnchura,
  medirGarantia,
  medirMezclas,
  memoriaPara,
  paseoArray,
  paseoLista,
  tirasDeCache,
} from "./elegir-la-estructura-medidas";
import {
  COMPARAR,
  OPCIONES_ESTRUCTURA,
  carga,
  lineas,
  type PasoP,
} from "./elegir-la-estructura-guiones";

const comparar = (activa: number) => lineas(COMPARAR, activa);

export const PASOS_OP = [
  0, 1, 2, 5, 10, 20, 50, 100, 200, 500, 1000, 2000, 5000, 10_000, 20_000,
] as const;
export const PASOS_RECORRIDO = [0, 1, 2, 5, 10, 20] as const;
export const PASOS_N = [
  50, 100, 500, 1000, 5000, 10_000, 100_000, 500_000, 1_000_000,
] as const;

const TOPE_N = 5000;
const TOPE_ACCIONES = 3000;

export interface Escalado {
  perfil: Perfil;
  factor: number;
}

export function aEscala(p: Perfil): Escalado {
  const acciones = OPERACIONES.reduce((s, op) => s + p[op], 0);
  const factor = Math.ceil(Math.max(1, p.n / TOPE_N, acciones / TOPE_ACCIONES));
  if (factor === 1) return { perfil: p, factor };
  const bajar = (v: number) =>
    v === 0 ? 0 : Math.max(1, Math.round(v / factor));
  return {
    factor,
    perfil: {
      n: bajar(p.n),
      buscar: bajar(p.buscar),
      insertar: bajar(p.insertar),
      borrar: bajar(p.borrar),
      minimo: bajar(p.minimo),
      enOrden: p.enOrden,
    },
  };
}

export const FRASE =
  "«necesitamos saber qué usuarios están conectados ahora mismo»";

export const OBJETIVO_FRASE: Perfil = {
  n: 500_000,
  buscar: 20_000,
  insertar: 2000,
  borrar: 2000,
  minimo: 0,
  enOrden: 0,
};

export const LISTO = "listo";

export function medirUltimos(n: number, ultimos: number) {
  const tabla = crear(
    "hash",
    Array.from({ length: n }, (_, i) => i * 3 + 1),
    n,
  );
  tabla.enOrden();
  const conTabla = tabla.ops;
  const anillo = new Anillo<number>(ultimos);
  for (let i = 0; i < n; i++)
    if (anillo.lleno) anillo.sobrescribir(i);
    else anillo.agregarAtras(i);
  return { conTabla, conDeque: anillo.orden().length };
}

export interface PasoFrase extends PasoP {
  pide?: Partial<Perfil>;
}

export function guionFrase(): PasoFrase[] {
  const { perfil, factor } = aEscala(OBJETIVO_FRASE);
  const r = ejecutar(perfil);
  const ultimos = medirUltimos(perfil.n, 20);
  const filas = (hasta: number) =>
    [
      [
        "¿Qué operaciones?",
        "conectar, desconectar, ¿está conectado?, cuántos hay, listar a todos para un panel",
        "hay clave exacta, y un recorrido raro",
      ],
      [
        "¿Con qué frecuencia?",
        "2000 conexiones y 2000 desconexiones por segundo, 20.000 consultas, un listado por minuto",
        "escribir no es raro",
      ],
      [
        "¿Qué garantía?",
        "99 % de las consultas bajo 1 ms; un listado puede tardar",
        "un promedio bueno alcanza",
      ],
      [
        "¿Cuántos datos?",
        "hasta 500.000 usuarios, y 100 bytes por usuario",
        "unos 50 MB, cabe en memoria",
      ],
    ].slice(0, hasta);
  const tabla = (hasta: number) => ({
    columnas: ["Pregunta", "Respuesta", "Qué decide"],
    filas: filas(hasta),
  });
  return [
    {
      texto:
        "Lo normal es que te llegue una frase, no un perfil. Veamos cómo se convierte. Hay que hacerle cuatro preguntas a quien la dijo.",
      calculo: FRASE,
      codigo: comparar(0),
    },
    {
      texto:
        "Primera: ¿qué operaciones? Conectar es insertar, desconectar es borrar, y «¿está conectado?» es buscar. Los listados son un recorrido raro.",
      tabla: tabla(1),
      codigo: comparar(0),
    },
    {
      texto:
        "Segunda: ¿con qué frecuencia? La respuesta está en la tabla, y ahora la pasas tú a los deslizadores.",
      tabla: tabla(2),
      codigo: comparar(0),
    },
    {
      texto:
        "Escribir no es raro: 4000 de cada 24.000 operaciones cambian algo. El listado es uno por minuto: frente a 24.000 por segundo no se nota, así que se anota aparte y su deslizador queda en 0.",
      predice: {
        enunciado:
          "¿cómo queda el perfil? Pon 20.000 búsquedas, 2000 inserciones y 2000 borrados.",
        respuesta: LISTO,
        pista: "Cada deslizador muestra su valor a la derecha.",
      },
      pide: { buscar: 20_000, insertar: 2000, borrar: 2000 },
      tabla: tabla(2),
      foco: "buscar",
      codigo: comparar(0),
    },
    {
      texto:
        "Tercera: ¿qué garantía? 99 de cada 100 consultas por debajo de 1 ms, y un listado puede tardar.",
      tabla: tabla(3),
      codigo: comparar(0),
    },
    {
      texto:
        "Un promedio bueno alcanza. Cuarta pregunta: ¿cuántos datos? Hasta 500.000 usuarios de 100 bytes cada uno.",
      predice: {
        enunciado: "¿qué pide esa garantía?",
        respuesta: "promedio",
        opciones: [
          { valor: "promedio", etiqueta: "Un promedio bueno alcanza" },
          { valor: "peor", etiqueta: "Peor caso estricto" },
        ],
        pista: "Se tolera que una de cada cien llamadas tarde más.",
      },
      tabla: tabla(3),
      codigo: comparar(0),
    },
    {
      texto: "Eso son unos 50 MB: cabe en memoria.",
      predice: {
        enunciado: "¿cuántos elementos? Pon 500.000 en su deslizador.",
        respuesta: LISTO,
        pista: "Es el último deslizador.",
      },
      pide: { n: 500_000 },
      tabla: tabla(4),
      foco: "n",
      calculo: "500.000 × 100 bytes = 50 MB",
      codigo: comparar(0),
    },
    {
      texto: `Perfil listo: conjunto con clave exacta, 24.000 operaciones por segundo, tiempo esperado bajo 1 ms, 500.000 elementos y un recorrido por minuto. Medio millón no cabe en esta página, así que corre una versión ${factor} veces menor con la misma forma: ${mil(perfil.n)} elementos.`,
      codigo: comparar(1),
    },
    {
      predice: {
        enunciado: "¿qué estructura hace menos pasos con este perfil?",
        respuesta: ganadora(r),
        opciones: OPCIONES_ESTRUCTURA,
        pista: "Casi todo es clave exacta, y nadie pide orden.",
      },
      texto: `La respuesta sale sola: una tabla hash con un contador. El árbol también cumpliría, y haría ${mil(corridaDe(r, "arbol").total)} pasos frente a ${mil(corridaDe(r, "hash").total)}, sin aportar nada, porque nadie pide orden.`,
      corrida: r,
      perfil: OBJETIVO_FRASE,
      codigo: comparar(5),
    },
    {
      texto: `Y si la frase sigue: «y mostrar a los últimos 20 conectados»? Aparece otra operación. La tabla no guarda el orden de llegada: tendría que mirar todo, ${mil(ultimos.conTabla)} pasos cada vez. Una deque aparte, o una lista doble, con los últimos, los da en ${ultimos.conDeque}. Una sola frase más cambia la estructura. Por eso se preguntan todas.`,
      tabla: {
        columnas: ["Mostrar los últimos 20", "Pasos"],
        filas: [
          ["Solo la tabla hash", mil(ultimos.conTabla)],
          ["Tabla y una deque", mil(ultimos.conDeque)],
        ],
      },
      codigo: comparar(0),
    },
  ];
}

export type Columna = "buscar" | "insertar" | "borrar" | "minimo" | "rango";

export const COLUMNAS: readonly { id: Columna; nombre: string }[] = [
  { id: "buscar", nombre: "Buscar clave" },
  { id: "insertar", nombre: "Insertar" },
  { id: "borrar", nombre: "Borrar" },
  { id: "minimo", nombre: "Mínimo" },
  { id: "rango", nombre: "Rango" },
];

export const PROMESAS: Record<
  Estructura,
  Record<Columna, string> & { condicion: string }
> = {
  array: {
    buscar: "O(n)",
    insertar: "O(1) am.",
    borrar: "O(n)",
    minimo: "O(n)",
    rango: "O(n)",
    condicion: "contiguo, simple",
  },
  ordenado: {
    buscar: "O(log n)",
    insertar: "O(n)",
    borrar: "O(n)",
    minimo: "O(1)",
    rango: "O(log n + k)",
    condicion: "contiguo",
  },
  lista: {
    buscar: "O(n)",
    insertar: "O(1)*",
    borrar: "O(1)*",
    minimo: "O(n)",
    rango: "O(n)",
    condicion: "*con el nodo en la mano",
  },
  hash: {
    buscar: "O(1) esp.",
    insertar: "O(1) esp. am.",
    borrar: "O(1) esp.",
    minimo: "O(n)",
    rango: "O(n)",
    condicion: "peor caso O(n)",
  },
  arbol: {
    buscar: "O(log n)",
    insertar: "O(log n)",
    borrar: "O(log n)",
    minimo: "O(log n)",
    rango: "O(log n + k)",
    condicion: "peor caso",
  },
  heap: {
    buscar: "O(n)",
    insertar: "O(log n)",
    borrar: "solo el mínimo",
    minimo: "O(1)",
    rango: "O(n)",
    condicion: "contiguo",
  },
};

export interface PasoTabla {
  texto: string;
  predice?: PasoP["predice"];
  columna?: Columna;
  fila?: Estructura;
  codigo: readonly { texto: string; activa?: boolean }[];
}

const MEDIR = [
  "función celda(e, op, n):",
  "    llena e con n claves",
  "    repite op 40 veces y cuenta",
  "    devolver pasos / 40",
];

export function guionTabla(): PasoTabla[] {
  const uno = medirCostos(1000);
  const lista = uno.find((f) => f.estructura === "lista")!;
  const heap = uno.find((f) => f.estructura === "heap")!;
  return [
    {
      texto:
        "Con el perfil en la mano, se compara. Esta es la tabla de costos de toda la ruta, y está viva: debajo de cada promesa va lo que esa estructura acaba de contar con n claves. Mueve n.",
      codigo: lineas(MEDIR, 2),
    },
    {
      texto:
        "Sube n de 100 a 5000 y mira qué celdas casi no cambian. Compara la columna de buscar.",
      columna: "buscar",
      codigo: lineas(MEDIR, 3),
    },
    {
      predice: {
        enunciado:
          "al buscar, ¿qué celda se queda en 1 o 2 pasos con cualquier n?",
        respuesta: "hash",
        opciones: [
          { valor: "hash", etiqueta: "La tabla hash" },
          { valor: "ordenado", etiqueta: "El array ordenado" },
          { valor: "arbol", etiqueta: "El árbol" },
        ],
        pista: "O(log n) crece poco, pero crece. ¿Cuál no depende de n?",
      },
      texto: `La fila de la tabla hash promete O(1) esperado, y se nota. Su condición va en la última columna: en el peor caso es O(n), si todas las claves caen juntas.`,
      fila: "hash",
      columna: "buscar",
      codigo: lineas(MEDIR, 3),
    },
    {
      texto: `La lista promete borrar en O(1), con un asterisco: con el nodo en la mano. Si solo tienes la clave, hay que encontrarlo: aquí mide ${mil(lista.borrar)} pasos. Una promesa sin su condición engaña.`,
      fila: "lista",
      columna: "borrar",
      codigo: lineas(MEDIR, 2),
    },
    {
      texto: `El heap da el mínimo en ${heap.minimo} paso. Solo sabe borrar ese. Para borrar otra clave tiene que recorrer: ${mil(heap.borrar)} pasos. Por eso esa columna dice «solo el mínimo».`,
      fila: "heap",
      columna: "minimo",
      codigo: lineas(MEDIR, 2),
    },
    {
      texto:
        "Ninguna fila gana en todas las columnas. Por eso no hay una estructura mejor: hay una columna que tu perfil usa más. Esa la dice el perfil.",
      codigo: lineas(MEDIR, 0),
    },
  ];
}

export interface Respuesta {
  texto: string;
  va: string;
}

export interface Pregunta {
  id: string;
  texto: string;
  respuestas: readonly Respuesta[];
}

export interface Hoja {
  id: string;
  estructura: string;
}

export const HOJAS: readonly Hoja[] = [
  { id: "array", estructura: "Un array recorrido" },
  { id: "vector", estructura: "Vector" },
  { id: "extremos", estructura: "Pila, cola o deque" },
  { id: "heap", estructura: "Heap" },
  { id: "seguro", estructura: "Árbol, o tabla con semilla" },
  { id: "hash", estructura: "Tabla hash" },
  { id: "ordenado", estructura: "Array ordenado" },
  { id: "balanceado", estructura: "Árbol balanceado o B-tree" },
  { id: "btree", estructura: "B-tree" },
  { id: "lsm", estructura: "LSM" },
  { id: "bloom", estructura: "Filtro de Bloom" },
  { id: "sucinta", estructura: "Estructura sucinta" },
];

export const PREGUNTAS: readonly Pregunta[] = [
  {
    id: "tamano",
    texto: "¿Cuántos elementos hay?",
    respuestas: [
      { texto: "Pocas decenas", va: "array" },
      { texto: "Más", va: "acceso" },
    ],
  },
  {
    id: "acceso",
    texto: "¿Cómo accedes?",
    respuestas: [
      { texto: "Por posición", va: "vector" },
      { texto: "Por los extremos", va: "extremos" },
      { texto: "Por clave exacta", va: "clave" },
      { texto: "Por orden o rango", va: "orden" },
      { texto: "El siguiente más importante", va: "heap" },
      { texto: "No cabe en memoria", va: "aproximar" },
    ],
  },
  {
    id: "clave",
    texto: "¿Hay adversario, o hace falta peor caso?",
    respuestas: [
      { texto: "Sí", va: "seguro" },
      { texto: "No", va: "hash" },
    ],
  },
  {
    id: "orden",
    texto: "¿Cómo se escribe?",
    respuestas: [
      { texto: "Se escribe poco", va: "ordenado" },
      { texto: "Mucho, en memoria", va: "balanceado" },
      { texto: "Está en disco", va: "disco" },
    ],
  },
  {
    id: "disco",
    texto: "En disco, ¿qué pesa más?",
    respuestas: [
      { texto: "Leer", va: "btree" },
      { texto: "Escribir", va: "lsm" },
    ],
  },
  {
    id: "aproximar",
    texto: "¿Qué se puede aproximar?",
    respuestas: [
      { texto: "Basta un «seguro que no»", va: "bloom" },
      { texto: "Los datos no cambian", va: "sucinta" },
    ],
  },
];

export const preguntaDe = (id: string) => PREGUNTAS.find((p) => p.id === id);
export const hojaDe = (id: string) => HOJAS.find((h) => h.id === id);

export function recorrerArbol(elegidas: readonly string[]) {
  const camino = ["tamano"];
  for (const e of elegidas) {
    const p = preguntaDe(camino.at(-1)!);
    if (!p?.respuestas.some((r) => r.va === e)) break;
    camino.push(e);
  }
  return camino;
}

const DECIDIR = [
  "función decidir():",
  "    p ← primera pregunta",
  "    mientras p no sea una hoja:",
  "        p ← siguiente(p, tu respuesta)",
  "    devolver p",
];

export interface PasoDecision {
  texto: string;
  predice?: PasoP["predice"];
  meta?: string;
  codigo: readonly { texto: string; activa?: boolean }[];
}

export function guionDecision(): PasoDecision[] {
  const caso = (
    enunciado: string,
    meta: string,
    pista: string,
  ): PasoDecision => ({
    texto: `Llegaste. ${hojaDe(meta)!.estructura} es lo que pide este caso.`,
    predice: { enunciado, respuesta: meta, pista },
    meta,
    codigo: lineas(DECIDIR, 3),
  });
  return [
    {
      texto:
        "Una secuencia de preguntas, útil cuando dudas. Cada respuesta descarta una parte del árbol. Tócalas para recorrerlo con tres casos.",
      codigo: lineas(DECIDIR, 1),
    },
    caso(
      "¿a qué hoja llega este caso? Un millón de sesiones que se consultan por id, sin nadie que ataque.",
      "hash",
      "Son muchos, por clave exacta y sin adversario.",
    ),
    caso(
      "¿a qué hoja llega este caso? Una cola de impresión con 30 trabajos.",
      "array",
      "Empieza por la primera pregunta: ¿cuántos hay?",
    ),
    caso(
      "¿a qué hoja llega este caso? Un historial por fecha, en disco, con muchas más escrituras que lecturas.",
      "lsm",
      "Se accede por rango, está en disco y pesa escribir.",
    ),
    {
      texto:
        "Este árbol no sustituye a pensar, pero evita elegir por costumbre. Sus hojas son solo el punto de partida: después se corre el perfil.",
      codigo: lineas(DECIDIR, 4),
    },
  ];
}

export function guionCombinar(): PasoP[] {
  const perfil = carga({
    buscar: 900,
    insertar: 200,
    borrar: 200,
    minimo: 200,
  });
  const r = ejecutar(perfil, ["hash", "arbol", "heap", "array", "hash+arbol"]);
  const soloDos = ejecutar(perfil, ["hash", "arbol", "heap", "array"]);
  const dos = corridaDe(r, "hash+arbol");
  const raro = ejecutar(
    carga({ buscar: 900, insertar: 200, borrar: 200, minimo: 1 }),
    ["hash", "hash+arbol"],
  );
  const hash = (x: Resultado) => mil(corridaDe(x, "hash").total);
  return [
    {
      texto:
        "Muchas veces, ninguna estructura sola cumple el perfil. Aquí hay que buscar por clave exacta y también sacar el mínimo.",
      perfil,
      foco: "minimo",
      codigo: comparar(0),
    },
    {
      texto: `La tabla busca rápido y tarda en el mínimo: ${hash(soloDos)} pasos. El árbol hace las dos cosas, con ${mil(corridaDe(soloDos, "arbol").total)}, pero paga log n al buscar. Probemos con las dos a la vez, cada una sobre los mismos datos.`,
      corrida: soloDos,
      perfil,
      codigo: comparar(4),
    },
    {
      predice: {
        enunciado:
          "guardar todo dos veces, ¿sale más caro o más barato que solo el árbol?",
        respuesta: dos.total < corridaDe(r, "arbol").total ? "barato" : "caro",
        opciones: [
          { valor: "barato", etiqueta: "Más barato" },
          { valor: "caro", etiqueta: "Más caro" },
        ],
        pista: `Cada escritura se paga dos veces, y cada búsqueda baja a un paso. Aquí hay 900 búsquedas y 600 cambios.`,
      },
      texto: `El patrón general: una estructura por cada forma de llegar a los datos. La tabla responde por clave, el árbol por orden: ${mil(dos.porOp.buscar)} pasos en buscar y ${mil(dos.porOp.minimo)} en el mínimo. Una caché LRU hace lo mismo con tabla y lista, y un índice ordenado con árbol y tabla.`,
      corrida: r,
      perfil,
      codigo: comparar(5),
    },
    {
      texto: `Se paga con un invariante: las dos deben estar de acuerdo. Cada alta y cada baja escriben en las dos, y aquí eso son ${mil(dos.porOp.insertar + dos.porOp.borrar)} pasos. Si una se olvida, la otra miente.`,
      fichas: [
        {
          titulo: "Tabla hash",
          valor: `${dos.final.length} claves`,
          detalle: "Por clave exacta",
        },
        {
          titulo: "Árbol",
          valor: `${dos.final.length} claves`,
          detalle: "Por orden",
        },
        {
          titulo: "Invariante",
          valor: "las mismas claves",
          detalle: "Comprobado al final de la corrida",
          activa: true,
        },
      ],
      codigo: comparar(4),
    },
    {
      texto: `Antes de combinar, pregunta si la operación rara se puede resolver con un recorrido. Con un solo mínimo, la tabla sola hace ${hash(raro)} pasos y la pareja ${mil(corridaDe(raro, "hash+arbol").total)}.`,
      corrida: raro,
      perfil: raro.perfil,
      foco: "minimo",
      codigo: comparar(5),
    },
  ];
}

const DICCIONARIO = [
  "función mezcla(lecturas, altas):",
  "    para cada estructura e:",
  "        correr(e, lecturas + altas)",
];

export function guionFrecuencia(): PasoP[] {
  const filas = medirMezclas(1000);
  const medida = (hasta: number): Medida => ({
    forma: "linea",
    eje: filas.map((f) => f.rotulo),
    ejeNombre: "lecturas : altas",
    series: [
      { nombre: "Árbol", valores: filas.map((f) => f.arbol) },
      {
        nombre: "Array ordenado",
        valores: filas.map((f) => f.ordenado),
        foco: true,
      },
    ],
    hasta,
  });
  const titulo = "Pasos de 1001 operaciones sobre 1000 claves";
  const primero = filas[0]!;
  const ultimo = filas.at(-1)!;
  return [
    {
      texto: `Las mismas operaciones con otras frecuencias dan otra respuesta. Un diccionario con 1000 lecturas por cada alta: ${mil(primero.ordenado)} pasos sobre un array ordenado y ${mil(primero.arbol)} sobre un árbol. Casi igual, y el array es contiguo y más simple.`,
      medida: medida(1),
      titulo,
      codigo: lineas(DICCIONARIO, 2),
    },
    {
      predice: {
        enunciado: "al crecer las altas, ¿qué le pasa al array ordenado?",
        respuesta: "sube",
        opciones: [
          { valor: "sube", etiqueta: "Se dispara" },
          { valor: "igual", etiqueta: "Sigue junto al árbol" },
        ],
        pista: "Cada alta corre, de media, medio array.",
      },
      texto:
        "Cada punto es una corrida con otra mezcla. Con una alta por cada lectura, el array ordenado ya es mucho peor.",
      medida: medida(4),
      titulo,
      codigo: lineas(DICCIONARIO, 2),
    },
    {
      texto: `Con 1000 altas por cada lectura: ${mil(ultimo.ordenado)} pasos contra ${mil(ultimo.arbol)}. Conviene un árbol, o un LSM si los datos están en disco. Ninguna operación cambió: cambió cuántas veces se pide cada una.`,
      medida: medida(filas.length),
      titulo,
      codigo: lineas(DICCIONARIO, 2),
    },
  ];
}

const LIMITE_MB = 100;
const CLAVES_MEMORIA = 10_000_000;

const INSERTAR = [
  "para cada clave:",
  "    antes ← pasos",
  "    insertar(e, clave)",
  "    costo ← pasos − antes  # uno por llamada",
];

export function guionGarantia(): PasoP[] {
  const g = medirGarantia(2000);
  const medida: Medida = {
    forma: "linea",
    eje: g.eje,
    ejeNombre: "inserciones hechas",
    series: [
      { nombre: "Tabla hash", valores: g.hash, foco: true },
      { nombre: "Árbol balanceado", valores: g.arbol },
    ],
  };
  const titulo = "Pasos de la inserción más cara de cada tramo de 50";
  const memoria = memoriaPara(CLAVES_MEMORIA);
  const cabe = memoria.filter((f) => f.megas <= LIMITE_MB);
  return [
    {
      texto: `2000 inserciones. En total, la tabla hash gana sin discusión: ${mil(g.totalHash)} pasos contra ${mil(g.totalArbol)} del árbol. Si solo miraras el total, elegirías la tabla.`,
      datos: [
        { nombre: "Total tabla", valor: mil(g.totalHash), activa: true },
        { nombre: "Total árbol", valor: mil(g.totalArbol) },
      ],
      codigo: lineas(INSERTAR, 0),
    },
    {
      predice: {
        enunciado:
          "en un sistema de pagos, ¿qué llamada puede fallarle a la tabla?",
        respuesta: "crece",
        opciones: [
          { valor: "crece", etiqueta: "La que la hace crecer" },
          { valor: "ninguna", etiqueta: "Ninguna: es O(1)" },
        ],
        pista:
          "Cuando se llena, recoloca todas sus claves dentro de una sola inserción.",
      },
      texto: `Inserción por inserción, la historia cambia. La llamada que hace crecer la tabla, el rehash, cuesta ${mil(g.peorHash)} pasos y congela esa respuesta. La peor del árbol, ${mil(g.peorArbol)}.`,
      medida,
      titulo,
      datos: [
        { nombre: "Peor tabla", valor: mil(g.peorHash), activa: true },
        { nombre: "Peor árbol", valor: mil(g.peorArbol) },
      ],
      codigo: lineas(INSERTAR, 3),
    },
    {
      texto:
        "Si las respuestas de un sistema con pagos no toleran un pico, el árbol balanceado, más lento de media y con peor caso garantizado, se convierte en la buena elección. La garantía cambió la respuesta, sin tocar ninguna operación.",
      medida,
      titulo,
      codigo: lineas(INSERTAR, 3),
    },
    {
      texto: `Ahora decide la memoria: solo tienes ${LIMITE_MB} MB para 10 millones de claves. Eso son 10 bytes por clave.`,
      tabla: {
        columnas: ["Bytes de cada pieza", ""],
        filas: [
          ["Clave", "8"],
          ["Enlace", `${BYTES_ENLACE}`],
        ],
      },
      codigo: lineas(INSERTAR, 2),
    },
    {
      predice: {
        enunciado: "¿cuáles caben en esos 100 MB?",
        respuesta: "pocas",
        opciones: [
          { valor: "todas", etiqueta: "Las cuatro que has visto" },
          { valor: "pocas", etiqueta: "Solo las compactas" },
        ],
        pista: "Una clave ocupa 8 bytes y cada enlace, otros 8.",
      },
      texto: `Con 10 millones de claves, cada enlace pesa. Solo caben ${cabe.map((f) => f.nombre).join(" y ")}. El filtro de Bloom no guarda las claves: responde «seguro que no», con 1 % de falsos positivos. Una estructura compacta puede ser lo único que cabe.`,
      medida: {
        forma: "barras",
        eje: memoria.map((f) => f.nombre),
        ejeNombre: "megabytes para 10 millones de claves",
        series: [{ nombre: "Memoria", valores: memoria.map((f) => f.megas) }],
      },
      titulo: `Tienes ${LIMITE_MB} MB`,
      tabla: {
        columnas: ["Para 10 millones", "Bytes por clave", "Memoria"],
        filas: memoria.map((f) => [
          f.nombre,
          String(f.bytesPorClave).replace(".", ","),
          `${mil(f.megas)} MB${f.megas > LIMITE_MB ? " · no cabe" : ""}`,
        ]),
      },
      codigo: lineas(INSERTAR, 2),
    },
  ];
}

export function guionCostes(): PasoP[] {
  const n = 32_000;
  const array = paseoArray(n);
  const lista = paseoLista(n);
  const anchura = medirAnchura(10_000, 255);
  const veces = Math.round(lista.ns / array.ns);
  const nodos = (v: number) =>
    String(Math.round(v * 10) / 10).replace(".", ",");
  const LEER = [
    "para cada nodo en el camino:",
    "    leer(nodo)",
    "    si falla: traerlo  # 100 ns",
  ];
  return [
    {
      texto: `La tabla cuenta pasos y olvida varias cosas que también cuentan. La primera, la caché. Recorrer ${mil(n)} valores da ${mil(array.pasos)} pasos en un array y en una lista. Mismos pasos, y la lista tarda ${veces} veces más: ${mil(lista.fallos)} fallos contra ${mil(array.fallos)}.`,
      tiras: tirasDeCache(),
      fichas: [
        {
          titulo: "Array",
          valor: `${mil(array.fallos)} fallos`,
          detalle: `${mil(Math.round(array.ns / 1000))} µs`,
        },
        {
          titulo: "Lista",
          valor: `${mil(lista.fallos)} fallos`,
          detalle: `${mil(Math.round(lista.ns / 1000))} µs`,
          activa: true,
          mal: true,
        },
      ],
      codigo: lineas(LEER, 2),
    },
    {
      texto: `Pasa igual entre un árbol binario y un B-tree: los dos son O(log n). Con 10.000 claves, una búsqueda visita ${nodos(anchura.estrecho)} nodos en el AVL y ${nodos(anchura.ancho)} en un B-tree de 255 claves por nodo. Cada nodo puede ser un fallo de caché: diferencias así, de hasta diez veces, en el tiempo real.`,
      fichas: [
        {
          titulo: "Árbol binario",
          valor: `${nodos(anchura.estrecho)} nodos`,
          detalle: "Un fallo de caché por nodo",
          activa: true,
        },
        {
          titulo: "B-tree",
          valor: `${nodos(anchura.ancho)} nodos`,
          detalle: "Muchas claves juntas en cada uno",
        },
      ],
      codigo: lineas(LEER, 1),
    },
    {
      texto:
        "La memoria: con 100 millones de claves, un enlace de 8 bytes por clave son 800 MB. No aparece en ninguna columna.",
      calculo: "100.000.000 × 8 bytes = 800 MB",
      codigo: lineas(LEER, 0),
    },
    {
      texto:
        "La simplicidad: cada línea que escribes hay que mantenerla. Usa la estructura de la biblioteca estándar salvo que tengas una razón medida.",
      fichas: [
        {
          titulo: "Biblioteca estándar",
          valor: "ya probada",
          detalle: "La opción por defecto",
          activa: true,
        },
        {
          titulo: "Escrita a mano",
          valor: "tuya para siempre",
          detalle: "Solo con una razón medida",
        },
      ],
      codigo: lineas(LEER, 0),
    },
    {
      texto:
        "La concurrencia: una estructura que varios hilos deben compartir puede obligar a cambiar de elección. La mejor en un solo hilo puede ser la peor con un candado encima de todo.",
      fichas: [
        { titulo: "Caché", valor: "tiempo real" },
        { titulo: "Memoria", valor: "bytes" },
        { titulo: "Simplicidad", valor: "mantenimiento" },
        { titulo: "Concurrencia", valor: "candados", activa: true },
      ],
      codigo: lineas(LEER, 0),
    },
  ];
}

export interface Reto {
  id: string;
  texto: string;
}

export const RETOS: readonly Reto[] = [
  { id: "heap", texto: "Haz que gane el heap." },
  { id: "ordenado", texto: "Haz que gane el array ordenado." },
  { id: "diez", texto: "Haz que la tabla hash gane por 10 veces o más." },
  { id: "hash-ultima", texto: "Haz que la tabla hash quede última." },
  {
    id: "acertar",
    texto: "Acierta la ganadora antes de ejecutar, tres veces.",
  },
];

export function retosLogrados(r: Resultado): string[] {
  const out: string[] = [];
  const primera = r.corridas[0]!;
  const segunda = r.corridas[1]!;
  if (primera.estructura === "heap") out.push("heap");
  if (primera.estructura === "ordenado") out.push("ordenado");
  if (primera.estructura === "hash" && segunda.total >= primera.total * 10)
    out.push("diez");
  if (r.corridas.at(-1)!.estructura === "hash") out.push("hash-ultima");
  return out;
}

export const OP_FADER: readonly (Op | "n")[] = [...OPERACIONES, "n"];
export const PASOS_DE = (id: Op | "n") =>
  id === "n" ? PASOS_N : id === "enOrden" ? PASOS_RECORRIDO : PASOS_OP;

export { NOMBRE_LARGO };
