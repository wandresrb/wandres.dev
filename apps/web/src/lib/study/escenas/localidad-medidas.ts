import {
  BYTES_ENTERO,
  BYTES_LINEA,
  CACHE_MEDIDA,
  cuentaDe,
  enFila,
  insertarEnOrden,
  nodosDispersos,
  pasadas,
  simular,
  type Config,
  type Cuenta,
} from "./localidad";
import { mil, opciones } from "./crecimiento-tipos";
import type { Base, Dato, Linea, Medida, Pregunta } from "./crecimiento-tipos";

export const CAPITULOS_MEDIDA = [
  "problema",
  "decidir",
  "insertar",
  "trucos",
  "salto",
  "tamano",
  "rompe",
  "medir",
  "aplicar",
  "usos",
] as const;
export type CapituloMedida = (typeof CAPITULOS_MEDIDA)[number];

export interface Barra {
  nombre: string;
  valor: number;
  foco?: boolean;
  rotulo?: string;
}

export interface PasoMedida extends Base {
  titulo?: string;
  filas?: readonly Barra[];
  medida?: Medida;
  mudanza?: { antes: boolean };
  datos: readonly Dato[];
  codigo: readonly Linea[];
}

export function aTiempo(ns: number) {
  const con = (v: number, unidad: string) =>
    `${v.toLocaleString("es", { maximumFractionDigits: 1 })} ${unidad}`;
  if (ns < 1000) return con(ns, "ns");
  if (ns < 1_000_000) return con(ns / 1000, "µs");
  return con(ns / 1_000_000, "ms");
}

const lineas = (...textos: readonly string[]): Linea[] =>
  textos.map((texto) => ({ texto, activa: !texto.startsWith("#") }));

const conTiempo = (nombre: string, ns: number, foco = false): Barra => ({
  nombre,
  valor: ns,
  rotulo: aTiempo(ns),
  ...(foco ? { foco } : {}),
});

const conFallos = (nombre: string, fallos: number, foco = false): Barra => ({
  nombre,
  valor: fallos,
  rotulo: `${mil(fallos)} fallos`,
  ...(foco ? { foco } : {}),
});

const CACHE_TEXTO = { nombre: "caché", valor: "2 KB" };

function paso(
  texto: string,
  cuerpo: Omit<PasoMedida, "texto" | "predice" | "datos" | "codigo"> & {
    datos?: readonly Dato[];
    codigo?: readonly Linea[];
  },
  predice?: Pregunta,
): PasoMedida {
  return {
    datos: [],
    codigo: [],
    ...cuerpo,
    texto,
    ...(predice ? { predice } : {}),
  };
}

const sumar = (cuentas: readonly Cuenta[]) =>
  cuentaDe(
    cuentas.reduce((s, c) => s + c.aciertos, 0),
    cuentas.reduce((s, c) => s + c.fallos, 0),
  );

const arrayDe = (n: number) => [...enFila(n, BYTES_ENTERO)];
const listaDe = (n: number) => nodosDispersos(n, 7);

const CODIGO_SUMA = lineas(
  "# array",
  "para i de 0 a n: s ← s + a[i]",
  "# lista",
  "para cada nodo: s ← s + nodo.valor",
);

function guionProblema(): PasoMedida[] {
  const array = simular(arrayDe(1000), CACHE_MEDIDA);
  const lista = simular(listaDe(1000), CACHE_MEDIDA);
  const pasos = [
    { nombre: "array", valor: 1000 },
    { nombre: "lista enlazada", valor: 1000 },
  ];
  const veces = (lista.ns / array.ns).toFixed(0);
  return [
    paso(
      "Dos programas suman los mismos 1000 enteros. Uno los guarda en un array y el otro en una lista enlazada. Los dos dan 1000 pasos: son O(n), y la teoría dice que cuestan lo mismo.",
      { titulo: "Pasos de cada programa", filas: pasos, codigo: CODIGO_SUMA },
    ),
    paso(
      `El array termina ${veces} veces antes. Este tiempo es un modelo didáctico que usaremos en toda la clase, con números redondos. En una máquina real la diferencia también aparece, y a menudo es mayor.`,
      {
        titulo: "Tiempo estimado de cada programa",
        filas: [
          conTiempo("array", array.ns, true),
          conTiempo("lista enlazada", lista.ns),
        ],
        codigo: CODIGO_SUMA,
      },
      {
        enunciado: "los dos son O(n). ¿Cuál termina antes?",
        respuesta: "array",
        opciones: [
          { valor: "empate", etiqueta: "Empatan" },
          { valor: "array", etiqueta: "El array" },
          { valor: "lista", etiqueta: "La lista" },
        ],
        pista:
          "La notación O cuenta pasos y da por hecho que todos cuestan igual. ¿Cuestan igual?",
      },
    ),
    paso(
      "La notación O cuenta pasos y da por hecho que todos cuestan igual. En una máquina real no es así: esta clase explica por qué.",
      {
        titulo: "Tiempo estimado de cada programa",
        filas: [
          conTiempo("array", array.ns, true),
          conTiempo("lista enlazada", lista.ns),
        ],
        codigo: CODIGO_SUMA,
      },
    ),
  ];
}

function moverLaMitad(n: number, bytes: number, config: Config) {
  const direcciones: number[] = [];
  for (let j = n; j > n / 2; j--) direcciones.push((j - 1) * bytes, j * bytes);
  return simular(direcciones, config);
}

const QUIEN = opciones(["el vector", "la lista"]);

function guionDecidir(): PasoMedida[] {
  const vuelta = pasadas(arrayDe(1000), CACHE_MEDIDA, 10);
  const vueltaLista = pasadas(listaDe(1000), CACHE_MEDIDA, 10);
  const vectorBusca = insertarEnOrden("vector", 200, 8, CACHE_MEDIDA);
  const listaBusca = insertarEnOrden("lista", 200, 8, CACHE_MEDIDA);
  const mover = moverLaMitad(1000, 8, CACHE_MEDIDA);
  const enlazar = simular(nodosDispersos(2, 3), CACHE_MEDIDA);
  const vectorGrande = insertarEnOrden("vector", 200, 256, CACHE_MEDIDA);
  const listaGrande = insertarEnOrden("lista", 200, 256, CACHE_MEDIDA);
  const pregunta = (enunciado: string, respuesta: string, pista: string) => ({
    enunciado,
    respuesta,
    opciones: QUIEN,
    pista,
  });
  return [
    paso(
      "Recorrer todo muchas veces: gana el vector, porque paga un fallo por línea y no uno por valor. La conclusión no es que las listas sean malas: con igual O, gana quien respeta la caché, y a menudo incluso con peor O si n no es enorme.",
      {
        titulo: "Recorrer 1000 enteros, 10 veces",
        filas: [
          conTiempo("vector", sumar(vuelta).ns, true),
          conTiempo("lista", sumar(vueltaLista).ns),
        ],
        codigo: lineas("repetir 10 veces:", "    recorrer todos los valores"),
      },
      pregunta(
        "recorres 1000 enteros, diez veces. ¿Quién gana?",
        "el vector",
        "Cuenta fallos: uno por línea o uno por valor.",
      ),
    ),
    paso(
      "Insertar en una posición que hay que buscar antes: la lista enlaza en O(1), pero para llegar recorre nodos dispersos. El vector recorre y desplaza, y lo hace en memoria contigua. Llegar domina el costo.",
      {
        titulo: "Insertar 200 enteros buscando su sitio",
        filas: [
          conTiempo("vector", vectorBusca.ns, true),
          conTiempo("lista", listaBusca.ns),
        ],
        codigo: lineas("buscar la posición", "hacer sitio y escribir"),
      },
      pregunta(
        "hay que buscar la posición antes de insertar. ¿Quién gana?",
        "el vector",
        "¿Qué pesa más: llegar saltando o desplazar memoria seguida?",
      ),
    ),
    paso(
      "Si ya tienes el nodo en la mano no hay viaje: la lista toca dos enlaces y no mueve nada. El vector desplaza la mitad de sus valores.",
      {
        titulo: "Insertar en medio de 1000, sin buscar",
        filas: [
          conTiempo("vector", mover.ns),
          conTiempo("lista", enlazar.ns, true),
        ],
        codigo: lineas("# ya estás en la posición", "enlazar el nodo nuevo"),
      },
      pregunta(
        "ya tienes el nodo donde insertar. ¿Quién gana?",
        "la lista",
        "Aquí nadie recorre nada. ¿Quién tiene que mover valores?",
      ),
    ),
    paso(
      "Con valores enormes que no se pueden mover barato, desplazar sale caro y la lista gana: no copia valores. Por eso se cuenta qué operación domina, en vez de memorizar «siempre vector».",
      {
        titulo: "Insertar 200 valores de 256 bytes",
        filas: [
          conTiempo("vector", vectorGrande.ns),
          conTiempo("lista", listaGrande.ns, true),
        ],
        codigo: lineas("buscar la posición", "hacer sitio y escribir"),
      },
      pregunta(
        "los mismos 200, pero de 256 bytes. ¿Quién gana?",
        "la lista",
        "Cada valor movido toca ahora cuatro líneas.",
      ),
    ),
  ];
}

const TAMANOS_INSERTAR = [25, 50, 100, 200, 400];

function medidaInsertar(bytes: readonly number[], hasta?: number): Medida {
  return {
    forma: "linea",
    eje: TAMANOS_INSERTAR,
    ejeNombre: "n, valores insertados",
    ...(hasta ? { hasta } : {}),
    series: bytes.flatMap((b, k) =>
      (["vector", "lista"] as const).map((e) => ({
        nombre: `${e}${bytes.length > 1 ? ` ${b} B` : ""}`,
        valores: TAMANOS_INSERTAR.map(
          (n) => insertarEnOrden(e, n, b, CACHE_MEDIDA).ns / 1000,
        ),
        ...(k === bytes.length - 1 && e === "lista" ? { foco: true } : {}),
      })),
    ),
  };
}

const DATOS_INSERTAR = [
  CACHE_TEXTO,
  { nombre: "eje vertical", valor: "tiempo estimado, µs" },
];

function guionInsertar(): PasoMedida[] {
  const lista = insertarEnOrden("lista", 200, 8, CACHE_MEDIDA);
  const vector = insertarEnOrden("vector", 200, 8, CACHE_MEDIDA);
  const codigo = lineas(
    "para cada valor al azar:",
    "    llegar a su posición en orden",
    "    hacer sitio y escribir",
  );
  const partes = (foco: boolean): Barra[] => [
    conTiempo("lista: llegar", lista.llegar.ns, foco),
    conTiempo("lista: hacer sitio", lista.sitio.ns),
    conTiempo("vector: llegar", vector.llegar.ns),
    conTiempo("vector: hacer sitio", vector.sitio.ns),
  ];
  return [
    paso(
      "Un experimento de Bjarne Stroustrup, creador de C++: generas n enteros al azar y los insertas uno a uno, manteniendo la secuencia ordenada, y luego los borras en posiciones al azar. La intuición dice que gana la lista, porque insertar no mueve nada. Mide la primera mitad.",
      {
        titulo: "Insertar 200 enteros en orden",
        filas: partes(false).map((b) => ({ ...b, valor: 0, rotulo: "·" })),
        codigo,
      },
    ),
    paso(
      `Cada salto de la lista es un fallo: llegar le cuesta ${aTiempo(lista.llegar.ns)}. El vector llega con una búsqueda binaria o con un recorrido contiguo, y mueve mucho más, pero memoria seguida: la operación memmove copia bloques enteros, y casi todo acierta.`,
      { titulo: "Insertar 200 enteros en orden", filas: partes(true), codigo },
      {
        enunciado: "¿quién gana en total?",
        respuesta: "el vector",
        opciones: QUIEN,
        pista:
          "Compara n/2 saltos que fallan con n/2 valores movidos en memoria seguida.",
      },
    ),
    paso(
      "Con pocos valores todo cabe en la caché y casi empatan. En cuanto los nodos dejan de caber, la lista se dispara. Stroustrup lo mostró con mediciones: para enteros, el vector gana hasta tamaños muy grandes.",
      { medida: medidaInsertar([8]), datos: DATOS_INSERTAR, codigo },
    ),
    paso(
      "Con objetos de 256 bytes la comparación cambia: desplazar toca cuatro líneas por valor y el vector queda por encima. Por eso hay que contar qué operación domina.",
      { medida: medidaInsertar([8, 256]), datos: DATOS_INSERTAR, codigo },
    ),
  ];
}

function guionTrucos(): PasoMedida[] {
  const n = 1000;
  const dispersa = simular(listaDe(n), CACHE_MEDIDA);
  const porNodo = 16;
  const nodos = nodosDispersos(Math.ceil(n / porNodo), 9);
  const agrupada = simular(
    Array.from(
      { length: n },
      (_, i) => nodos[Math.floor(i / porNodo)]! + (i % porNodo) * BYTES_ENTERO,
    ),
    CACHE_MEDIDA,
  );
  const enBloque = simular(enFila(n, 16), CACHE_MEDIDA);
  const array = simular(arrayDe(n), CACHE_MEDIDA);
  const filas = (foco: "nada" | "agrupada" | "bloque"): Barra[] => [
    conFallos("lista dispersa", dispersa.fallos),
    conFallos("nodos de 16 valores", agrupada.fallos, foco === "agrupada"),
    conFallos("nodos en un bloque", enBloque.fallos, foco === "bloque"),
    conFallos("array", array.fallos),
  ];
  return [
    paso(
      "Una lista cuyos nodos guardan 16 valores contiguos reparte el fallo entre 16 lecturas. Es la idea de los B-trees y de std::deque, la cola de doble extremo de C++.",
      {
        titulo: "Recorrer 1000 enteros",
        filas: filas("agrupada"),
        codigo: lineas("nodo: [16 valores seguidos, siguiente]"),
      },
    ),
    paso(
      "Si los nodos se crean de un mismo bloque de memoria quedan cerca entre sí. Es lo que has hecho en la app con listas sobre un Vec. Sigue siendo una lista, con mucho mejor reloj.",
      {
        titulo: "Recorrer 1000 enteros",
        filas: filas("bloque"),
        codigo: lineas(
          "bloque ← reservar n nodos seguidos",
          "nuevo nodo ← bloque[k]",
        ),
      },
    ),
  ];
}

export const SALTOS = [1, 2, 4, 8, 16, 32, 64];

export function serieSalto(bytesLinea: number) {
  return SALTOS.map((salto) => ({
    salto,
    fallos: simular(enFila(1024, BYTES_ENTERO, salto), {
      bytesLinea,
      lineas: 32,
    }).fallos,
  }));
}

function medidaSalto(hasta: number, conCorta: boolean): Medida {
  return {
    forma: "linea",
    eje: SALTOS,
    ejeNombre: "salto entre lecturas, en enteros",
    hasta,
    series: [
      {
        nombre: "línea de 64 bytes",
        valores: serieSalto(64).map((p) => p.fallos),
        foco: true,
      },
      ...(conCorta
        ? [
            {
              nombre: "línea de 32 bytes",
              valores: serieSalto(32).map((p) => p.fallos),
            },
          ]
        : []),
    ],
  };
}

function guionSalto(): PasoMedida[] {
  const codigo = lineas("para k de 0 a 1023:", "    leer(a[k × salto])");
  const datos = [
    { nombre: "lecturas", valor: "1024" },
    CACHE_TEXTO,
    { nombre: "eje vertical", valor: "fallos" },
  ];
  return [
    paso(
      "Siempre 1024 lecturas, cambiando solo el salto entre una y la siguiente. El simulador cuenta los fallos. Con salto 1, un fallo por línea.",
      { medida: medidaSalto(1, false), datos, codigo },
    ),
    paso(
      "Con salto 2, cada línea aporta 8 lecturas en vez de 16. Los fallos se duplican.",
      { medida: medidaSalto(2, false), datos, codigo },
    ),
    paso("Y otra vez con salto 4 y con salto 8.", {
      medida: medidaSalto(4, false),
      datos,
      codigo,
    }),
    paso(
      "Con salto 16 cada lectura cae en su propia línea: las 1024 fallan.",
      { medida: medidaSalto(5, false), datos, codigo },
      {
        enunciado: "con salto 8 hubo 512 fallos. ¿Cuántos habrá con salto 16?",
        respuesta: 1024,
        opciones: opciones([768, 1024, 2048]),
        pista:
          "Una línea guarda 16 enteros. ¿Cuántas lecturas caen en cada una?",
      },
    ),
    paso(
      "Ahí se aplana: no se puede fallar más que una vez por lectura. Con saltos mayores la línea ya no ayuda en nada.",
      { medida: medidaSalto(7, false), datos, codigo },
      {
        enunciado: "¿y con salto 64?",
        respuesta: 1024,
        opciones: opciones([1024, 2048, 4096]),
        pista: "¿Cuántas veces puede fallar cada una de las 1024 lecturas?",
      },
    ),
    paso(
      "Con líneas de 32 bytes el codo llega antes, en salto 8: el codo de la curva delata el tamaño de la línea. Así se mide en una máquina real.",
      { medida: medidaSalto(7, true), datos, codigo },
    ),
  ];
}

export function serieTamano(salto: number) {
  const pasosBytes = [512, 1024, 1536, 2048, 2560, 3072, 4096, 8192];
  return pasosBytes.map((bytes) => {
    const direcciones = [
      ...enFila(
        Math.floor(bytes / (BYTES_ENTERO * salto)),
        BYTES_ENTERO,
        salto,
      ),
    ];
    const [, segunda] = pasadas(direcciones, CACHE_MEDIDA, 2);
    return {
      bytes,
      porCien: (segunda!.fallos / segunda!.lecturas) * 100,
    };
  });
}

function medidaTamano(hasta: number, conSeguido: boolean): Medida {
  const una = serieTamano(16);
  return {
    forma: "linea",
    eje: una.map((p) => `${p.bytes / 1024} KB`),
    ejeNombre: "tamaño del array",
    hasta,
    series: [
      {
        nombre: "una lectura por línea",
        valores: una.map((p) => p.porCien),
        foco: true,
      },
      ...(conSeguido
        ? [
            {
              nombre: "todos los valores",
              valores: serieTamano(1).map((p) => p.porCien),
            },
          ]
        : []),
    ],
  };
}

function guionTamano(): PasoMedida[] {
  const codigo = lineas(
    "recorrer  # llena la caché",
    "recorrer  # esta se mide",
  );
  const datos = [
    CACHE_TEXTO,
    { nombre: "se mide", valor: "fallos por 100 lecturas" },
  ];
  return [
    paso(
      "Recorres el array dos veces y mides la segunda, una lectura por línea. Mientras el array cabe en la caché, la segunda pasada no falla nunca.",
      { medida: medidaTamano(4, false), datos, codigo },
    ),
    paso(
      "Con 2,5 KB caen todas. Cada línea que llega expulsa justo la que vas a necesitar después, porque es la menos reciente. Pasar el límite no empeora un poco: se cae de golpe.",
      { medida: medidaTamano(8, false), datos, codigo },
      {
        enunciado:
          "el array pasa de 2 KB, justo lo que cabe, a 2,5 KB. ¿Qué pasa con los fallos?",
        respuesta: "todas",
        opciones: [
          { valor: "igual", etiqueta: "Casi igual" },
          { valor: "poco", etiqueta: "Fallan una de cada cinco" },
          { valor: "todas", etiqueta: "Fallan todas" },
        ],
        pista:
          "Sale la menos reciente. En un recorrido, ¿cuál es esa, y cuándo la vas a pedir?",
      },
    ),
    paso(
      "Leyendo todos los valores, el salto a 6,25 fallos por 100 lecturas es el de siempre, uno de cada 16. Una máquina real tiene tres cachés, así que su curva cae tres veces, al dejar de caber en L1, en L2 y en L3.",
      { medida: medidaTamano(8, true), datos, codigo },
    ),
  ];
}

function guionRompe(): PasoMedida[] {
  const pequeno = {
    array: pasadas(arrayDe(20), CACHE_MEDIDA, 2),
    lista: pasadas(listaDe(20), CACHE_MEDIDA, 2),
  };
  const valores = simular(enFila(400, BYTES_LINEA), CACHE_MEDIDA);
  const punteros = simular(enFila(100, 8), CACHE_MEDIDA);
  return [
    paso(
      "n pequeño: con 20 elementos todo cabe en la caché. Tras la primera pasada ninguno falla, y la diferencia desaparece.",
      {
        titulo: "Recorrer 20 valores dos veces",
        filas: [
          conFallos("array, 1.ª pasada", pequeno.array[0]!.fallos),
          conFallos("lista, 1.ª pasada", pequeno.lista[0]!.fallos),
          conFallos("array, 2.ª pasada", pequeno.array[1]!.fallos, true),
          conFallos("lista, 2.ª pasada", pequeno.lista[1]!.fallos, true),
        ],
        codigo: lineas(
          "recorrer  # primera pasada",
          "recorrer  # segunda pasada",
        ),
      },
    ),
    paso(
      "Elementos enormes: mover 100 objetos de 256 bytes toca 400 líneas. Un array de punteros a esos objetos pierde localidad al leerlos, pero mover punteros es barato.",
      {
        titulo: "Mover 100 objetos",
        filas: [
          conFallos("objetos de 256 bytes", valores.fallos),
          conFallos("punteros de 8 bytes", punteros.fallos, true),
        ],
        codigo: lineas("para cada elemento: copiarlo a otro sitio"),
      },
    ),
    paso(
      "Referencias estables: guardas la dirección de a[2]. Mientras el vector no crezca, vale. El nodo de una lista, a la derecha, también tiene una referencia guardada.",
      {
        mudanza: { antes: true },
        datos: [{ nombre: "referencia a a[2]", valor: "dirección 8" }],
        codigo: lineas("r ← dirección de a[2]"),
      },
    ),
    paso(
      "El vector se llenó y se mudó a un bloque nuevo. Tu referencia sigue apuntando al sitio viejo: ya no vale. El nodo no se movió. Si tu diseño depende de eso, un vector no sirve aunque sea más rápido.",
      {
        mudanza: { antes: false },
        datos: [
          { nombre: "referencia a a[2]", valor: "dirección 8" },
          {
            nombre: "a[2] está ahora en",
            valor: "dirección 1032",
            activa: true,
          },
        ],
        codigo: lineas("vector lleno:", "    copiar todo a un bloque nuevo"),
      },
    ),
  ];
}

function guionMedir(): PasoMedida[] {
  const [uno, dos, tres] = pasadas(arrayDe(400), CACHE_MEDIDA, 3);
  const codigo = lineas(
    "# Linux: cuenta los fallos reales",
    "perf stat -e cache-misses ./programa",
  );
  return [
    paso(
      "Repite la medida: un primer recorrido siempre sale peor, porque la caché estaba vacía. Si solo mides esa pasada, mides la caché vacía.",
      {
        titulo: "400 enteros que caben en la caché",
        filas: [
          conFallos("primera pasada", uno!.fallos, true),
          conFallos("segunda pasada", dos!.fallos),
          conFallos("tercera pasada", tres!.fallos),
        ],
        codigo,
      },
      {
        enunciado:
          "estos 400 enteros caben en la caché. ¿Cuántos fallos tendrá la segunda pasada?",
        respuesta: 0,
        opciones: opciones([0, 25, 400]),
        pista: "Cuando empieza la segunda pasada, ¿qué hay ya en la caché?",
      },
    ),
    paso(
      "Mide con el tamaño real: un resultado con n = 1000 no vale con n = 100.000, porque los datos dejan de caber en L1, L2 o L3. Y usa el resultado de tu bucle de prueba: si no, el compilador puede borrarlo y medirás nada.",
      {
        titulo: "400 enteros que caben en la caché",
        filas: [
          conFallos("primera pasada", uno!.fallos),
          conFallos("segunda pasada", dos!.fallos, true),
          conFallos("tercera pasada", tres!.fallos),
        ],
        codigo,
      },
    ),
  ];
}

function guionAplicar(): PasoMedida[] {
  const n = 1000;
  const valores = simular(enFila(n, 8), CACHE_MEDIDA);
  const dispersos = nodosDispersos(n, 13);
  const punteros = simular(
    Array.from({ length: n }, (_, i) => i * 8).flatMap((d, i) => [
      d,
      (1 << 20) + dispersos[i]!,
    ]),
    CACHE_MEDIDA,
  );
  const codigo = lineas(
    "valores:  [3, 8, 1, ...]",
    "punteros: [→, →, →, ...]  # cada uno a otro sitio",
  );
  return [
    paso(
      "Antes de elegir por O, pregunta qué recorre tu programa. Si recorre mucho, prefiere memoria contigua: guardar los valores en un array suele ganar a guardar punteros a ellos.",
      {
        titulo: "Leer 1000 valores",
        filas: [
          conFallos("array de valores", valores.fallos, true),
          conFallos("array de punteros", punteros.fallos),
        ],
        codigo,
      },
      {
        enunciado: "¿cuál de los dos falla menos?",
        respuesta: "valores",
        opciones: [
          { valor: "valores", etiqueta: "Array de valores" },
          { valor: "punteros", etiqueta: "Array de punteros" },
        ],
        pista: "Cada puntero te manda a otro sitio de la memoria.",
      },
    ),
  ];
}

function guionUsos(): PasoMedida[] {
  const filas = simular(enFila(1000, 40), CACHE_MEDIDA);
  const columnas = simular(enFila(1000, 8), CACHE_MEDIDA);
  return [
    paso(
      "Una base de datos por columnas guarda cada columna contigua, y una suma lee solo lo que necesita. Es el array por campo, a lo grande.",
      {
        titulo: "Sumar una columna de 1000 filas con 5 columnas",
        filas: [
          conFallos("guardar por filas", filas.fallos),
          conFallos("guardar por columnas", columnas.fallos, true),
        ],
        codigo: lineas("para cada fila: s ← s + fila.precio"),
      },
    ),
  ];
}

export function guionMedida(capitulo: CapituloMedida): PasoMedida[] {
  return {
    problema: guionProblema,
    decidir: guionDecidir,
    insertar: guionInsertar,
    trucos: guionTrucos,
    salto: guionSalto,
    tamano: guionTamano,
    rompe: guionRompe,
    medir: guionMedir,
    aplicar: guionAplicar,
    usos: guionUsos,
  }[capitulo]();
}

export function tablaRegistros() {
  return [8, 64, 256].map((bytes) => ({
    bytes,
    porLinea: bytes <= BYTES_LINEA ? String(BYTES_LINEA / bytes) : "menos de 1",
    fallos: simular(enFila(1000, bytes), CACHE_MEDIDA).fallos,
  }));
}
