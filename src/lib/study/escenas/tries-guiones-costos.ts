import { mil, opciones, type Medida } from "./crecimiento-tipos";
import { hashDe } from "./tabla-hash";
import { letrasDe, trieCon } from "./tries";
import { marcar, type PasoClase, type Tira } from "./tries-guiones";
import {
  BYTES_ARRAY,
  CANTIDADES,
  SILABAS_POR_LARGO,
  barridoLineal,
  capacidad,
  costoPorCantidad,
  costoPorLargo,
  lineasTocadas,
  medirBytes,
  medirProblema,
  pasosPorLetra,
  primeraDesde,
  sinComienzos,
  type Problema,
} from "./tries-medidas";
import { ESPANOL, palabraDe } from "./tries-palabras";

const MB = (b: number) =>
  `${(b / 1_000_000).toLocaleString("es", { maximumFractionDigits: 1 })} MB`;

const LISTA = [
  "función sugerir(lista, prefijo):",
  "    para cada palabra en lista:",
  "        si palabra empieza por prefijo:",
  "            agregar palabra a salida",
];

export function guionProblema(): PasoClase[] {
  const p = medirProblema();
  const cuadro = { hecho: "", resto: p.prefijo, rotulo: "Autocompletar" };
  const tira = (banda?: Tira["banda"]): Tira => ({ n: p.n, banda, marcas: [] });
  const datos = (c: number, h: string) => [
    { nombre: "palabras", valor: mil(p.n) },
    { nombre: "comparaciones", valor: mil(c), activa: c > 0 },
    { nombre: "encontradas", valor: h },
  ];
  return [
    {
      cuadro,
      tira: tira(),
      datos: datos(0, "·"),
      codigo: marcar(LISTA),
      texto: `Esta barra es un diccionario de ${mil(p.n)} de palabras: todas las mezclas de tres sílabas, de «${palabraDe(0, 3)}» a «${palabraDe(p.n - 1, 3)}». El usuario escribe «sal».`,
    },
    {
      cuadro,
      tira: tira(),
      datos: datos(0, "·"),
      codigo: marcar(LISTA),
      texto: "Lo más directo es una lista: mirar el comienzo de cada palabra.",
      predice: {
        enunciado: "¿cuántas palabras hay que mirar para sugerir?",
        respuesta: p.lista.comparaciones,
        opciones: opciones([3, 20, p.lista.comparaciones]),
        pista:
          "Una lista no sabe dónde están. Las que empiezan por «sal» pueden estar en cualquier sitio.",
      },
    },
    {
      cuadro,
      tira: tira({ desde: 0, hasta: p.n, tono: "foco" }),
      datos: datos(p.lista.comparaciones, mil(p.lista.coincidencias)),
      codigo: marcar(LISTA, 2),
      texto: `${mil(p.lista.comparaciones)} comparaciones para encontrar ${p.lista.coincidencias}. Y no se hace una vez.`,
    },
    {
      cuadro: { hecho: "sal", resto: "", rotulo: "Autocompletar" },
      tira: tira({ desde: 0, hasta: p.n, tono: "malo" }),
      datos: datos(p.lista.comparaciones * 3, mil(p.lista.coincidencias)),
      codigo: marcar(LISTA, 1),
      texto: `Se repite en cada tecla: s, sa, sal. Tres teclas son ${mil(p.lista.comparaciones * 3)} comparaciones. Hay que responder antes de la siguiente tecla.`,
    },
  ];
}

const HASH = [
  "función sugerir(tabla, prefijo):",
  "    h ← hash(prefijo)",
  "    # esa cubeta no dice nada de las palabras más largas",
  "    para cada palabra en tabla:",
  "        si palabra empieza por prefijo: agregar",
];

const BINARIA = [
  "función primera(a, p):",
  "    lo ← 0, hi ← n",
  "    mientras lo < hi:",
  "        mid ← (lo + hi) / 2",
  "        si a[mid] < p: lo ← mid + 1",
  "        si no: hi ← mid",
  "    devolver lo",
];

const INSERTAR = [
  "función insertar(array, palabra):",
  "    p ← primera(array, palabra)",
  "    correr una casilla todo desde p",
  "    array[p] ← palabra",
];

type Corrida = Problema["insertar"][number];

export function guionNoBasta(): PasoClase[] {
  const p = medirProblema();
  const hecho = { hecho: "sal", resto: "", rotulo: "Autocompletar" };
  const marcas = p.hash.map((h) => ({ pos: h.pos }));
  const sondas = p.array.sondas;
  const [salsa, amor] = p.insertar as [Corrida, Corrida];
  const pasos: PasoClase[] = [
    {
      cuadro: hecho,
      tira: { n: p.n, marcas: [] },
      codigo: marcar(HASH),
      datos: [{ nombre: "estructura", valor: "tabla hash" }],
      texto:
        "Una tabla hash encuentra una palabra exacta casi en un paso. Pongamos el diccionario en una, con una cubeta por palabra.",
      predice: {
        enunciado: `las ${p.hash.length} palabras de prueba empiezan todas por «sal». ¿Caerán juntas en la tabla?`,
        respuesta: "no",
        opciones: opciones(["sí", "no"]),
        pista: "Recuerda qué hace bien una función hash con claves parecidas.",
      },
    },
    {
      cuadro: hecho,
      tira: { n: p.n, marcas },
      codigo: marcar(HASH, 1),
      datos: [
        { nombre: "estructura", valor: "tabla hash" },
        { nombre: `${p.hash[0]!.palabra} va a`, valor: mil(p.hash[0]!.pos) },
        { nombre: `${p.hash[1]!.palabra} va a`, valor: mil(p.hash[1]!.pos) },
      ],
      texto:
        "Cada marca es una palabra con «sal». Quedan repartidas por toda la tabla: repartir es justo lo que hace bien un hash.",
    },
    {
      cuadro: hecho,
      tira: {
        n: p.n,
        marcas: [
          ...marcas,
          { pos: p.hashPrefijo, rotulo: "«sal»", foco: true },
        ],
      },
      codigo: marcar(HASH, 2),
      datos: [
        { nombre: "hash de sal", valor: mil(hashDe("sal").hash) },
        { nombre: "para sugerir", valor: `${mil(p.n)} miradas`, activa: true },
      ],
      texto:
        "El hash de «sal» cae en un sitio más, sin relación con los otros. No hay forma de pedir «todo lo que empieza así» sin mirar todas las entradas.",
    },
    {
      cuadro: hecho,
      tira: {
        n: p.n,
        banda: { desde: 0, hasta: p.n, tono: "foco" },
        marcas: [],
      },
      codigo: marcar(BINARIA, 1),
      datos: [{ nombre: "estructura", valor: "array ordenado" }],
      texto:
        "Un array ordenado sí sirve: las palabras con el mismo comienzo quedan juntas. La búsqueda binaria parte la zona por la mitad.",
    },
  ];
  sondas.slice(0, 3).forEach((s, k) => {
    pasos.push({
      cuadro: hecho,
      tira: {
        n: p.n,
        banda: { desde: s.lo, hasta: s.hi, tono: "foco" },
        marcas: [{ pos: s.pos, rotulo: s.palabra, foco: true }],
      },
      codigo: marcar(BINARIA, s.palabra < p.prefijo ? 4 : 5),
      datos: [
        { nombre: "comparaciones", valor: String(k + 1), activa: true },
        { nombre: "medio", valor: s.palabra },
      ],
      texto: `«${s.palabra}» ${s.palabra < p.prefijo ? "va antes" : "va después"} de «sal»: descartas esa mitad.`,
    });
  });
  pasos.push(
    {
      cuadro: hecho,
      tira: {
        n: p.n,
        banda: { desde: p.array.pos, hasta: p.fin, tono: "foco" },
        marcas: [
          { pos: p.array.pos, rotulo: palabraDe(p.array.pos, 3), foco: true },
        ],
      },
      codigo: marcar(BINARIA, 6),
      datos: [
        { nombre: "comparaciones", valor: String(sondas.length), activa: true },
        { nombre: "letras leídas", valor: String(p.array.letras) },
        { nombre: "encontradas", valor: mil(p.fin - p.array.pos) },
      ],
      texto: `${sondas.length} comparaciones y estás en la primera. Las ${p.fin - p.array.pos} coincidencias están juntas, una zona mínima de la barra. Cada comparación lee letras, hasta el largo de la palabra.`,
    },
    {
      cuadro: { hecho: "", resto: salsa.palabra, rotulo: "Palabra nueva" },
      tira: {
        n: p.n,
        marcas: [{ pos: salsa.pos, rotulo: salsa.palabra, foco: true }],
      },
      codigo: marcar(INSERTAR, 1),
      datos: [{ nombre: "posición", valor: mil(salsa.pos) }],
      texto:
        "Buscar va bien. Ahora llega una palabra nueva, «salsa», y debe quedar en su sitio.",
      predice: {
        enunciado: "¿cuántas palabras hay que correr para hacerle hueco?",
        respuesta: salsa.mueve,
        opciones: opciones([1, 20, salsa.mueve]),
        pista:
          "En un array no hay huecos: todo lo que queda a su derecha se corre una casilla.",
      },
    },
    {
      cuadro: { hecho: salsa.palabra, resto: "", rotulo: "Palabra nueva" },
      tira: {
        n: p.n,
        banda: { desde: salsa.pos, hasta: p.n, tono: "malo" },
        marcas: [{ pos: salsa.pos, rotulo: salsa.palabra, foco: true }],
      },
      codigo: marcar(INSERTAR, 2),
      datos: [
        { nombre: "palabras corridas", valor: mil(salsa.mueve), activa: true },
      ],
      texto: `${mil(salsa.mueve)} escrituras por una palabra. Y «${amor.palabra}», que va antes de todas, mueve ${mil(amor.mueve)}.`,
    },
    {
      cuadro: hecho,
      tabla: {
        columnas: ["Estructura", "Sugerir «sal»", "Insertar"],
        filas: [
          ["lista", `${mil(p.lista.comparaciones)} comparaciones`, "1 paso"],
          ["tabla hash", `${mil(p.n)} miradas`, "1 paso, esperado"],
          [
            "array ordenado",
            `${sondas.length} comparaciones`,
            `hasta ${mil(amor.mueve)} escrituras`,
          ],
        ],
      },
      codigo: marcar(INSERTAR),
      texto:
        "Ninguna da las dos cosas. La lista y la tabla no saben de prefijos. El array sabe, pero cambiarlo es carísimo.",
    },
    {
      cuadro: hecho,
      filas: [
        { nombre: "letras escritas", valor: p.letras },
        { nombre: "comienzos distintos", valor: p.distintos, foco: true },
      ],
      titulo: `El mismo diccionario de ${mil(p.n)} palabras`,
      codigo: marcar(INSERTAR),
      texto: `Fíjate en las palabras: las ${p.fin - p.array.pos} de «sal» repiten esas tres letras, y cada búsqueda las vuelve a comparar. Solo hay ${mil(p.distintos)} comienzos distintos. La estructura que sigue nace de no repetirlos.`,
    },
  );
  return pasos;
}

const ACCESO = {
  array: ["función hijo(n, c):", "    devolver n.hijos[c − 'a']"],
  lista: [
    "función hijo(n, c):",
    "    para cada par en n.pares:",
    "        si par.letra = c: devolver par.nodo",
    "    devolver nada",
  ],
  mapa: [
    "función hijo(n, c):",
    "    i ← código(c) mod n.cubetas",
    "    buscar c en la cubeta i",
  ],
};

export function guionHijos(): PasoClase[] {
  const t = trieCon(["sal", "sala", "sol", "so"]);
  const foto = t.foto();
  const s = foto.nodos.find((n) => n.palabra === "s")!;
  const base = { foto, cursor: s.id, camino: [t.raiz.id, s.id] };
  const hijos = ["a", "o"];
  const espanol = trieCon(ESPANOL);
  const bytes = medirBytes(espanol, ESPANOL);
  const pasos = pasosPorLetra(espanol, ESPANOL);
  const m = medirProblema();
  const tablaBytes = (cuantos: number) => cuantos * BYTES_ARRAY;
  return [
    {
      ...base,
      zoom: { modo: "array", hijos },
      codigo: marcar(ACCESO.array),
      datos: [{ nombre: "hijos de este nodo", valor: "2" }],
      texto:
        "Un nodo debe decir, para cada letra, a qué hijo va. Mira de cerca el nodo «s». La forma más simple es un array con un hueco por letra.",
      predice: {
        enunciado:
          "con 26 huecos de 8 bytes cada uno, ¿cuántos bytes ocupa este nodo con solo 2 hijos?",
        respuesta: 208,
        opciones: opciones([16, 26, 208]),
        pista: "Los huecos vacíos también ocupan: 26 × 8.",
      },
    },
    {
      ...base,
      zoom: { modo: "array", hijos, foco: "o" },
      codigo: marcar(ACCESO.array, 1),
      datos: [
        { nombre: "bytes", valor: String(BYTES_ARRAY), activa: true },
        { nombre: "pasos hasta o", valor: "1" },
      ],
      texto:
        "Llegar a «o» es un cálculo: la posición 14. Un solo paso, lo más rápido posible. Pero 24 huecos están vacíos.",
    },
    {
      ...base,
      zoom: { modo: "lista", hijos, mirados: 2, foco: "o" },
      codigo: marcar(ACCESO.lista, 2),
      datos: [
        { nombre: "bytes", valor: String(hijos.length * 16), activa: true },
        { nombre: "pasos hasta o", valor: "2" },
      ],
      texto:
        "Otra forma: guardar solo los hijos que existen, como pares de letra y nodo, 16 bytes cada par. Ocupa mucho menos, y hay que mirarlos uno a uno.",
    },
    {
      ...base,
      zoom: { modo: "mapa", hijos, foco: "o", capacidad: capacidad(2) },
      codigo: marcar(ACCESO.mapa, 1),
      datos: [
        { nombre: "bytes", valor: String(capacidad(2) * 16), activa: true },
        { nombre: "pasos hasta o", valor: "1" },
      ],
      texto: `Una tabla hash pequeña por nodo está en medio: el código de la letra elige cubeta, y hay más cubetas que hijos. Aquí, ${capacidad(2)} cubetas.`,
    },
    {
      titulo: `Bytes de hijos en un trie real: ${ESPANOL.length} palabras, ${mil(bytes.nodos)} nodos`,
      filas: [
        { nombre: "array de 26", valor: bytes.array, foco: true },
        { nombre: "tabla por nodo", valor: bytes.mapa },
        { nombre: "lista de pares", valor: bytes.lista },
        { nombre: "las palabras, en texto", valor: bytes.texto },
      ],
      codigo: marcar(ACCESO.lista),
      texto:
        "Contado sobre el trie real, sumando los hijos de cada nodo. El array gasta mucho más que las palabras que guarda: casi todos sus huecos están vacíos.",
    },
    {
      tabla: {
        columnas: ["Forma", "Bytes", "Pasos por letra"],
        filas: [
          ["array de 26", mil(bytes.array), mil(pasos.array)],
          [
            "tabla por nodo",
            mil(bytes.mapa),
            pasos.mapa.toLocaleString("es", { maximumFractionDigits: 2 }),
          ],
          [
            "lista de pares",
            mil(bytes.lista),
            pasos.lista.toLocaleString("es", { maximumFractionDigits: 2 }),
          ],
        ],
      },
      codigo: marcar(ACCESO.lista),
      texto:
        "Pasos medidos buscando todas las palabras. Es un intercambio: memoria por velocidad, y la lista ni siquiera es tan lenta, porque la mayoría de los nodos tiene muy pocos hijos.",
    },
    {
      tabla: {
        columnas: ["Diccionario del millón", "Tamaño"],
        filas: [
          ["las palabras, en texto", MB(m.letras)],
          ["nodos del trie", mil(m.distintos)],
          ["hijos con array de 26", MB(tablaBytes(m.distintos))],
        ],
      },
      codigo: marcar(ACCESO.array),
      texto: `Vuelve al millón: más de ${Math.floor(tablaBytes(m.distintos) / 1_000_000 / 10) * 10} MB solo en huecos y enlaces, para ${MB(m.letras)} de texto.`,
    },
  ];
}

export function guionCosto(): PasoClase[] {
  const porN = costoPorCantidad();
  const porL = costoPorLargo();
  const n = porN.at(-1)!;
  const medidaN = (hasta: number): Medida => ({
    forma: "linea",
    eje: CANTIDADES.map(mil),
    ejeNombre: "palabras guardadas",
    hasta,
    series: [
      {
        nombre: "trie: letras leídas",
        foco: true,
        valores: porN.map((c) => c.letrasTrie),
      },
      {
        nombre: "árbol de búsqueda: letras leídas",
        valores: porN.map((c) => c.letrasArbol),
      },
    ],
  });
  const medidaL: Medida = {
    forma: "linea",
    eje: SILABAS_POR_LARGO.map((s) => s * 2),
    ejeNombre: "largo de la palabra",
    series: [
      {
        nombre: "trie: letras leídas",
        foco: true,
        valores: porL.map((c) => c.letrasTrie),
      },
      {
        nombre: "árbol de búsqueda: letras leídas",
        valores: porL.map((c) => c.letrasArbol),
      },
    ],
  };
  const CODIGO = marcar(
    [
      "para cada tamaño n:",
      "    guardar n palabras en los dos",
      "    buscar 400 palabras al azar",
      "    contar las letras leídas",
    ],
    3,
  );
  const lista = barridoLineal(100_000, 4, "bab");
  const binaria = primeraDesde(100_000, 4, "bab");
  const datosN = (i: number) => [
    { nombre: "palabras", valor: mil(CANTIDADES[i]!) },
    { nombre: "trie", valor: mil(porN[i]!.letrasTrie), activa: true },
    { nombre: "árbol", valor: Math.round(porN[i]!.letrasArbol).toString() },
  ];
  return [
    {
      medida: medidaN(1),
      codigo: CODIGO,
      titulo: "Letras leídas por búsqueda, palabras de 8 letras",
      datos: datosN(0),
      texto:
        "Un trie y un árbol de búsqueda con las mismas palabras de 8 letras. Se buscan 400 palabras al azar y se cuentan las letras leídas.",
    },
    {
      medida: medidaN(1),
      codigo: CODIGO,
      titulo: "Letras leídas por búsqueda, palabras de 8 letras",
      datos: datosN(0),
      texto: "Vas a guardar cien veces más palabras.",
      predice: {
        enunciado: `con ${mil(CANTIDADES.at(-1)!)} palabras, ¿cuántas letras lee el trie?`,
        respuesta: n.letrasTrie,
        opciones: opciones([n.letrasTrie, 16, 800]),
        pista: "El trie baja una letra por paso. ¿Cuánto mide la palabra?",
      },
    },
    ...[3, 5].map((hasta) => ({
      medida: medidaN(hasta),
      codigo: CODIGO,
      titulo: "Letras leídas por búsqueda, palabras de 8 letras",
      datos: datosN(hasta - 1),
      texto:
        hasta === 3
          ? "El trie no se mueve. El árbol baja más niveles, y en cada uno vuelve a leer letras."
          : `Con ${mil(CANTIDADES.at(-1)!)} palabras el árbol visita ${Math.round(n.nodosArbol)} nodos y lee ${Math.round(n.letrasArbol)} letras. El trie sigue en ${n.letrasTrie}: depende del largo, no de cuántas hay.`,
    })),
    {
      medida: medidaL,
      codigo: CODIGO,
      titulo: "Con 5.000 palabras, cambiando el largo",
      datos: [
        { nombre: "palabras", valor: "5.000" },
        {
          nombre: "trie, 20 letras",
          valor: mil(porL.at(-1)!.letrasTrie),
          activa: true,
        },
      ],
      texto:
        "Lo que sí lo mueve es el largo: el doble de letras, el doble de pasos. A esto se le escribe O(L), donde L es el largo de la palabra.",
    },
    {
      tabla: {
        columnas: [
          "100.000 palabras de 8 letras",
          "Buscar una",
          "Prefijo de 3",
          "Insertar",
        ],
        filas: [
          [
            "lista",
            `${mil(lista.comparaciones)} comp.`,
            `${mil(lista.comparaciones)} comp.`,
            "1 paso",
          ],
          [
            "array ordenado",
            `${binaria.sondas.length} comp. de cadena`,
            `${binaria.sondas.length}, y recorrer`,
            "corre medio array",
          ],
          [
            "tabla hash",
            "8 de hash y 1 comp.",
            "recorrer todo",
            "8 de hash, esperado",
          ],
          ["trie", "8 pasos", "3 pasos, y recorrer", "8 pasos"],
        ],
      },
      codigo: CODIGO,
      texto:
        "La misma cuenta para las cuatro estructuras. Un paso de trie es un salto de nodo, y el precio es la memoria que ya mediste.",
    },
    {
      tabla: {
        columnas: ["Pregunta", "Trie", "Tabla hash"],
        filas: [
          ["¿está la palabra?", "O(L)", "O(L) del hash, y O(1) esperado"],
          ["¿hay palabras con este prefijo?", "O(L)", "hay que recorrer todo"],
          [
            "memoria",
            "alta por nodo, comparte prefijos",
            "una entrada por palabra",
          ],
        ],
      },
      codigo: CODIGO,
      texto:
        "Frente a la tabla hash: empata en buscar una palabra y gana en todo lo que tenga que ver con prefijos.",
    },
  ];
}

export function guionRompe(): PasoClase[] {
  const CODIGO = marcar([
    "función elegir(claves):",
    "    si no pides prefijos: tabla hash",
    "    si no comparten: tabla hash",
    "    si no: trie",
  ]);
  const azar = sinComienzos(ESPANOL, 3);
  const letras = letrasDe(ESPANOL);
  const reales = trieCon(ESPANOL).tamano;
  const aleatorios = trieCon(azar).tamano;
  const UNICODE = 1_114_112;
  const lineas8 = lineasTocadas(100_000, 8);
  const lineas20 = lineasTocadas(100_000, 20);
  const tablaBytes = capacidad(ESPANOL.length) * 16 + letras;
  const bytes = medirBytes(trieCon(ESPANOL), ESPANOL);
  const n = new TextEncoder().encode("ñ").length;
  return [
    {
      tabla: {
        columnas: ["Alfabeto", "Huecos por nodo", "Bytes por nodo"],
        filas: [
          ["a a z", "26", mil(BYTES_ARRAY)],
          ["todo Unicode", mil(UNICODE), mil(UNICODE * 8)],
        ],
      },
      codigo: CODIGO,
      texto: `Alfabetos grandes. Unicode, que incluye todos los idiomas, no cabe en un array por nodo. Se trabaja por bytes, y la ñ son ${n} bytes, o se usa la versión con pares.`,
    },
    {
      titulo: `${mil(ESPANOL.length)} claves de ${mil(letras)} letras en total`,
      filas: [
        { nombre: "palabras reales", valor: reales },
        { nombre: "texto al azar, mismo largo", valor: aleatorios, foco: true },
        { nombre: "letras", valor: letras },
      ],
      codigo: marcar(
        [
          "función elegir(claves):",
          "    si no pides prefijos: tabla hash",
          "    si no comparten: tabla hash",
          "    si no: trie",
        ],
        2,
      ),
      texto:
        "Claves sin comienzos comunes. Las contraseñas guardadas como hashes son texto al azar: casi no comparten nada, y el trie es solo una forma cara de guardarlas.",
    },
    {
      tabla: {
        columnas: [`${ESPANOL.length} palabras exactas`, "Bytes"],
        filas: [
          ["tabla hash, con las palabras", mil(tablaBytes)],
          ["trie con lista de pares", mil(bytes.lista)],
          ["trie con array", mil(bytes.array)],
        ],
      },
      codigo: marcar(
        [
          "función elegir(claves):",
          "    si no pides prefijos: tabla hash",
          "    si no comparten: tabla hash",
          "    si no: trie",
        ],
        1,
      ),
      texto:
        "Búsquedas exactas. Si nunca preguntas por prefijos, una tabla hash hace lo mismo y es más simple.",
    },
    {
      tabla: {
        columnas: [
          "Saltos en memoria, 100.000 claves",
          "Trie",
          "Array ordenado",
        ],
        filas: [
          ["palabra de 8 letras", String(lineas8.trie), String(lineas8.array)],
          [
            "palabra de 20 letras",
            String(lineas20.trie),
            String(lineas20.array),
          ],
        ],
      },
      codigo: CODIGO,
      texto:
        "Fallos de caché. Cada letra es un salto a otro nodo, disperso en memoria. Con 20 letras son 20 saltos, y el array ordenado, cuyos últimos pasos son contiguos, puede ganar aunque pierda en la teoría.",
    },
  ];
}

export function guionUsos(): PasoClase[] {
  const CODIGO = marcar([
    "# la misma idea en todos:",
    "# compartir el comienzo de las claves",
  ]);
  return [
    {
      tabla: {
        columnas: ["Dónde", "Qué guarda"],
        filas: [
          ["Correctores y teclados del móvil", "palabras, para sugerir"],
          ["Tablas de enrutamiento", "prefijos de bits"],
          ["Índices de búsqueda de texto", "todos sus términos, muy compactos"],
          ["Enrutadores de aplicaciones web", "las partes de cada ruta"],
          [
            "Ethereum y otros sistemas",
            "un trie de radix combinado con hashes",
          ],
        ],
      },
      codigo: CODIGO,
      texto: "La última fila la entenderás mejor tras el tema de Merkle.",
    },
  ];
}
