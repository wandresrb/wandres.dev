import {
  mil,
  type Dato,
  type Medida,
  type Pregunta,
  type Tabla,
} from "./busqueda-tipos";
import {
  ESTRUCTURAS,
  NOMBRE,
  corridaDe,
  ejecutar,
  ganadora,
  type EstructuraCarga,
  type Op,
  type Perfil,
  type Resultado,
} from "./elegir-la-estructura";
import {
  medirMarcador,
  medirMaximoUnaVez,
  medirPequeno,
  medirPico,
} from "./elegir-la-estructura-medidas";

export interface Ficha {
  titulo: string;
  valor: string;
  detalle?: string;
  activa?: boolean;
  mal?: boolean;
}

export interface LineaC {
  texto: string;
  activa?: boolean;
}

export interface Tira {
  nombre: string;
  aciertos: readonly boolean[];
}

export interface PasoP {
  texto: string;
  predice?: Pregunta | undefined;
  perfil?: Perfil | undefined;
  sinPerfil?: boolean;
  foco?: Op | "n" | undefined;
  corrida?: Resultado | undefined;
  medida?: Medida;
  titulo?: string;
  tabla?: Tabla;
  fichas?: readonly Ficha[];
  tiras?: readonly Tira[];
  datos?: readonly Dato[];
  calculo?: string;
  pie?: string;
  codigo: readonly LineaC[];
}

export const COMPARAR = [
  "función comparar(perfil):",
  "    carga ← barajar(perfil)",
  "    para cada estructura e:",
  "        para cada op en carga:",
  "            correr(e, op)  # cuenta",
  "    devolver por pasos",
];

const PERFIL_CODIGO = [
  "perfil:",
  "    operaciones  # qué se pide",
  "    frecuencia   # cuántas veces por segundo",
  "    garantía     # peor caso o promedio",
  "    tamaños      # cuántos, de qué tamaño",
];

export const lineas = (codigo: readonly string[], activa: number) =>
  codigo.map((texto, i) => ({ texto, activa: i === activa }));

const comparar = (activa: number) => lineas(COMPARAR, activa);

export const VACIO: Perfil = {
  n: 1000,
  buscar: 0,
  insertar: 0,
  borrar: 0,
  minimo: 0,
  enOrden: 0,
};

export const carga = (p: Partial<Perfil>): Perfil => ({ ...VACIO, ...p });

export const OPCIONES_ESTRUCTURA = ESTRUCTURAS.map((e) => ({
  valor: e,
  etiqueta: NOMBRE[e],
}));

const pasosDe = (r: Resultado, e: EstructuraCarga) =>
  mil(corridaDe(r, e).total);

function quienGana(r: Resultado, pista: string): Pregunta {
  return {
    enunciado: "¿qué estructura hace menos pasos con esta carga?",
    respuesta: ganadora(r),
    opciones: OPCIONES_ESTRUCTURA,
    pista,
  };
}

export function guionProblema(): PasoP[] {
  const porNumero = ejecutar(carga({ buscar: 1000, insertar: 50 }));
  const urgente = ejecutar(carga({ insertar: 100, minimo: 900 }));
  const archivo = ejecutar(carga({ insertar: 1000 }));
  return [
    {
      texto:
        "Ya conoces más de veinte estructuras. Un compañero te pide algo rápido para guardar pedidos. La tentación es responder «un árbol rojinegro» sin preguntar qué se hace con esos pedidos.",
      calculo: "«algo rápido para guardar pedidos»",
      sinPerfil: true,
      codigo: comparar(0),
    },
    {
      texto:
        "Primer caso: mil pedidos que casi siempre se consultan por número. Arriba ves la carga, y aquí corre de verdad sobre seis estructuras.",
      perfil: porNumero.perfil,
      foco: "buscar",
      codigo: comparar(1),
    },
    {
      texto: `La tabla hash hace ${pasosDe(porNumero, "hash")} pasos y la lista, ${pasosDe(porNumero, "lista")}. Cada barra es lo que esa estructura contó mientras ejecutaba las mismas operaciones.`,
      predice: quienGana(
        porNumero,
        "La carga casi solo busca por clave exacta. ¿Cuál llega a la clave sin recorrer?",
      ),
      perfil: porNumero.perfil,
      corrida: porNumero,
      codigo: comparar(5),
    },
    {
      texto: `Los mismos pedidos, otro uso: siempre se atiende el más urgente. Ahora la tabla hash es la peor, con ${pasosDe(urgente, "hash")} pasos, porque no sabe dónde está el mínimo. El árbol y el heap lo tienen a mano, y casi empatan.`,
      predice: quienGana(
        urgente,
        "Hay que sacar el menor una y otra vez. ¿Cuál lo tiene a mano?",
      ),
      perfil: urgente.perfil,
      foco: "minimo",
      corrida: urgente,
      codigo: comparar(5),
    },
    {
      texto: `Tercer uso: los pedidos solo se archivan y casi nunca se miran. Gana lo más simple que existe, el array, con ${pasosDe(archivo, "array")} pasos: uno por pedido.`,
      predice: quienGana(
        archivo,
        "Solo se escribe. ¿Cuál agrega sin mirar lo que ya hay?",
      ),
      perfil: archivo.perfil,
      foco: "insertar",
      corrida: archivo,
      codigo: comparar(5),
    },
    {
      texto:
        "Una frase, tres ganadoras. Elegir sin saber el uso es recetar un medicamento sin preguntar por los síntomas. Antes de elegir, se escribe qué se necesita. Es también lo que hay que pedirle a un agente de IA para que no elija al azar.",
      perfil: archivo.perfil,
      corrida: archivo,
      codigo: comparar(0),
    },
  ];
}

const PARTES = [
  ["Operaciones", "¿Qué se pide? ¿Clave exacta, rango, mínimo, posición?"],
  [
    "Frecuencia",
    "Cuántas veces por segundo. Lo de una vez al día casi no cuenta.",
  ],
  ["Garantía", "¿Importa que ninguna llamada pase de 10 ms, o el promedio?"],
  ["Tamaños", "Cuántos elementos, de qué tamaño y cuánta memoria hay."],
] as const;

const EJEMPLO_COLA = [
  "altas y extracciones, del más antiguo",
  "50.000 y 50.000 por segundo",
  "menos de 1 ms, en el peor caso",
  "hasta 1 millón en espera",
];

function fichasPerfil(hasta: number, activa: number): Ficha[] {
  return PARTES.map(([titulo, detalle], i) => ({
    titulo,
    valor: i <= hasta ? EJEMPLO_COLA[i]! : "sin decir",
    detalle,
    activa: i === activa,
  }));
}

export function guionPerfil(): PasoP[] {
  const pico = medirPico(1 << 20);
  const medida = (hasta: number): Medida => ({
    forma: "linea",
    eje: pico.altas.map((a) =>
      a >= 1 << 20 ? "1M" : `${Math.round(a / 1024)}K`,
    ),
    ejeNombre: "altas hechas",
    series: [
      { nombre: "Vector que duplica", valores: pico.vector, foco: true },
      { nombre: "Buffer circular reservado", valores: pico.anillo },
    ],
    hasta,
  });
  const titulo = "Pasos de la alta más cara de cada tramo";
  const lista = ejecutar(carga({ buscar: 100 }));
  const costoLista = Math.round(corridaDe(lista, "lista").total / 100);
  return [
    {
      texto:
        "Un perfil de uso describe una necesidad sin nombrar ninguna estructura. Tiene cuatro partes. La primera: qué operaciones se piden exactamente. Aquí, una cola de eventos.",
      fichas: fichasPerfil(0, 0),
      codigo: lineas(PERFIL_CODIGO, 1),
    },
    {
      texto:
        "Segunda parte, la frecuencia: cuántas veces por segundo. Lo que pasa una vez al día casi no cuenta.",
      fichas: fichasPerfil(1, 1),
      codigo: lineas(PERFIL_CODIGO, 2),
    },
    {
      texto:
        "Tercera, la garantía: peor caso, amortizado o esperado. Esta cola promete que ninguna operación pasa de 1 ms. No basta con que el promedio sea bueno.",
      fichas: fichasPerfil(2, 2),
      codigo: lineas(PERFIL_CODIGO, 3),
    },
    {
      texto:
        "Cuarta, los tamaños: hasta un millón de eventos en espera. Con las cuatro partes ya se puede elegir, y sobre todo descartar.",
      fichas: fichasPerfil(3, 3),
      codigo: lineas(PERFIL_CODIGO, 4),
    },
    {
      texto:
        "Dos candidatas: un vector que duplica su tamaño al llenarse y un buffer circular, reservado de antemano. Las dos gastan pocos pasos de media. Corremos un millón de altas y miramos la más cara de cada tramo.",
      fichas: fichasPerfil(3, 2),
      codigo: lineas(PERFIL_CODIGO, 3),
    },
    {
      predice: {
        enunciado: "¿cuál rompe la garantía de 1 ms?",
        respuesta: "vector",
        opciones: [
          { valor: "vector", etiqueta: "El vector que duplica" },
          { valor: "anillo", etiqueta: "El buffer circular" },
        ],
        pista:
          "Mira qué le pasa a cada una justo cuando se llena. Una de las dos nunca se llena.",
      },
      texto: `La alta que llena el vector copia todo: ${mil(pico.mayorVector)} pasos dentro de una sola llamada. El buffer gasta ${pico.mayorAnillo} siempre. La garantía descarta al vector, aunque su promedio sea bueno.`,
      medida: medida(pico.altas.length),
      titulo,
      codigo: lineas(PERFIL_CODIGO, 3),
    },
    {
      texto: `Un perfil incompleto lleva a errores. «Hay que buscar por id» no dice cuántas veces. Con una lista de mil, cada búsqueda cuesta unos ${costoLista} pasos. 100 búsquedas al día son ${mil(costoLista * 100)} pasos diarios: nada. 100.000 por segundo son ${mil(costoLista * 100_000)} pasos cada segundo.`,
      fichas: [
        {
          titulo: "100 al día",
          valor: `${mil(costoLista * 100)} pasos al día`,
          detalle: "Una lista va sobrada.",
        },
        {
          titulo: "100.000 por segundo",
          valor: `${mil(costoLista * 100_000)} pasos por segundo`,
          detalle: "La misma frase, otra respuesta.",
          activa: true,
          mal: true,
        },
      ],
      codigo: lineas(PERFIL_CODIGO, 2),
    },
    {
      predice: {
        enunciado: "alguien pide «debe ser O(1)». ¿Qué le falta a esa frase?",
        respuesta: "condicion",
        opciones: [
          { valor: "condicion", etiqueta: "Decir si vale un O(1) esperado" },
          { valor: "nada", etiqueta: "Nada, ya está completa" },
        ],
        pista:
          "La tabla hash es O(1) esperado y O(n) en su peor llamada. ¿Le sirve eso a quien lo pide?",
      },
      texto:
        "Sin condición no basta: una tabla hash cumple de media y falla en la llamada que crece. Di siempre las cuatro partes.",
      fichas: fichasPerfil(3, -1),
      codigo: lineas(PERFIL_CODIGO, 0),
    },
  ];
}

const MARCADOR = [
  "función marcador():",
  "    para cada jugador que puntúa:",
  "        actualizar(jugador)",
  "    pedir los 10 mejores",
];

function filaMarcador(
  f: ReturnType<typeof medirMarcador>[number],
): readonly string[] {
  return [NOMBRE[f.estructura], mil(f.actualizar), mil(f.top), mil(f.total)];
}

const COLUMNAS_MARCADOR = ["Estructura", "Actualizar", "Top 10", "Total"];

export function guionEjemplo(): PasoP[] {
  const hoy = medirMarcador(1000, 50, ["array", "ordenado", "arbol", "heap"]);
  const manana = medirMarcador(
    100_000,
    10_000,
    ["array", "ordenado", "arbol"],
    1000,
  );
  const de = (t: typeof hoy, e: EstructuraCarga) =>
    t.find((f) => f.estructura === e)!;
  const estaciones: Dato[] = [
    { nombre: "Jugadores", valor: "1000" },
    { nombre: "Actualizaciones", valor: "50 por s" },
    { nombre: "Los 10 mejores", valor: "1 por s" },
    { nombre: "Garantía", valor: "ninguna" },
  ];
  const grandes: Dato[] = [
    { nombre: "Jugadores", valor: "100.000", activa: true },
    { nombre: "Actualizaciones", valor: "10.000 por s", activa: true },
    { nombre: "Los 10 mejores", valor: "1 por s" },
    { nombre: "Garantía", valor: "ninguna" },
  ];
  const tabla = (t: typeof hoy, hasta: number): Tabla => ({
    columnas: COLUMNAS_MARCADOR,
    filas: t.slice(0, hasta).map(filaMarcador),
  });
  const barras = (t: typeof hoy, hasta: number): Medida => ({
    forma: "barras",
    eje: t.slice(0, hasta).map((f) => NOMBRE[f.estructura]),
    ejeNombre: "pasos por segundo",
    series: [
      {
        nombre: "Actualizar",
        valores: t.slice(0, hasta).map((f) => f.actualizar),
        foco: true,
      },
      {
        nombre: "Los 10 mejores",
        valores: t.slice(0, hasta).map((f) => f.top),
      },
    ],
  });
  const titulo = "Pasos contados en un segundo de marcador";
  return [
    {
      texto:
        "Un marcador de un juego. Antes de tocar nada, el perfil: mil jugadores, 50 actualizaciones por segundo, una consulta por segundo de los 10 mejores, sin garantía estricta.",
      datos: estaciones,
      codigo: lineas(MARCADOR, 0),
    },
    {
      texto: `Con un array sin orden, cada jugador conoce su celda: actualizar es una escritura. Los 10 mejores obligan a ordenar todo, y eso cuesta ${mil(de(hoy, "array").top)} pasos.`,
      datos: estaciones,
      tabla: tabla(hoy, 1),
      medida: barras(hoy, 1),
      titulo,
      codigo: lineas(MARCADOR, 3),
    },
    {
      texto: `Con el array ordenado, los 10 mejores salen enseguida, pero cada actualización corre medio array: ${mil(de(hoy, "ordenado").actualizar)} pasos.`,
      datos: estaciones,
      tabla: tabla(hoy, 2),
      medida: barras(hoy, 2),
      titulo,
      codigo: lineas(MARCADOR, 2),
    },
    {
      texto: `El árbol paga poco en las dos columnas: ${mil(de(hoy, "arbol").total)} pasos. El heap no encaja, porque antes de actualizar hay que encontrar al jugador: ${mil(de(hoy, "heap").actualizar)} pasos.`,
      datos: estaciones,
      tabla: tabla(hoy, 4),
      medida: barras(hoy, 4),
      titulo,
      codigo: lineas(MARCADOR, 2),
    },
    {
      texto: `El árbol gana. Pero ${mil(de(hoy, "array").total)} pasos por segundo es nada para una computadora, que hace miles de millones.`,
      datos: estaciones,
      tabla: tabla(hoy, 4),
      medida: barras(hoy, 4),
      titulo,
      codigo: lineas(MARCADOR, 0),
    },
    {
      predice: {
        enunciado: "con estos ritmos, ¿cuál eliges?",
        respuesta: "array",
        opciones: [
          { valor: "array", etiqueta: "El array: lo más simple que cumple" },
          { valor: "arbol", etiqueta: "El árbol: el que menos pasos hace" },
        ],
        pista:
          "Todas caben de sobra en un segundo. ¿Cuál cuesta menos escribir y mantener?",
      },
      texto:
        "La respuesta correcta es la más simple: un array, y ordenar cuando se pide. El árbol se elige solo si los números suben. Veamos qué pasa si suben.",
      datos: grandes,
      tabla: tabla(hoy, 3),
      medida: barras(hoy, 3),
      titulo,
      codigo: lineas(MARCADOR, 1),
    },
    {
      texto: `Con 100.000 jugadores y 10.000 actualizaciones, el array ordenado haría ${mil(de(manana, "ordenado").total)} pasos por segundo, y el árbol ${mil(de(manana, "arbol").total)}. Contamos mil actualizaciones reales y multiplicamos por 10.`,
      datos: grandes,
      tabla: tabla(manana, 3),
      medida: barras(manana, 3),
      titulo,
      pie: "Las cifras son órdenes de magnitud, no predicciones. Cuando importen de verdad, se mide.",
      codigo: lineas(MARCADOR, 2),
    },
  ];
}

const REGLA = [
  "función elegir(perfil):",
  "    candidatas ← lo más simple primero",
  "    para cada c en candidatas:",
  "        si c cumple perfil: devolver c",
];

export function guionSimple(): PasoP[] {
  const pequeno = medirPequeno(50);
  const [array, arbol, lista] = pequeno;
  const soloLectura = ejecutar(carga({ buscar: 2000 }), [
    "ordenado",
    "arbol",
    "hash",
    "array",
  ]);
  const unMaximo = medirMaximoUnaVez(1000);
  const grande = ejecutar(carga({ n: 5000, buscar: 1000 }));
  const porBusqueda = Math.round(corridaDe(grande, "lista").total / 1000);
  return [
    {
      texto:
        "La regla: elige la estructura más simple que cumple el perfil. La alternativa simple va siempre en la comparación. Primer caso: solo hay 50 elementos.",
      fichas: [
        { titulo: "Elementos", valor: "50" },
        { titulo: "Operación", valor: "buscar" },
        {
          titulo: "Caché",
          valor: "fría",
          detalle: "1 ns si acierta, 100 ns si falla",
        },
      ],
      codigo: lineas(REGLA, 1),
    },
    {
      predice: {
        enunciado: "¿qué tarda menos con 50 elementos y la caché fría?",
        respuesta: "array",
        opciones: [
          { valor: "array", etiqueta: "Recorrer un array" },
          { valor: "arbol", etiqueta: "Bajar por un árbol" },
        ],
        pista:
          "Leer de la caché cuesta 1 ns y traer de memoria, 100. ¿Cuál obliga a ir a memoria más veces?",
      },
      texto: `El array da ${array!.pasos} pasos y el árbol solo ${arbol!.pasos}, pero los 50 valores del array viven juntos y solo fallan ${array!.fallos} lecturas. Cada nodo del árbol está en otro sitio: ${arbol!.fallos} fallos. Por eso el array recorrido gana a casi todo con pocos datos.`,
      medida: {
        forma: "barras",
        eje: pequeno.map((f) => f.nombre),
        ejeNombre: "nanosegundos por búsqueda, con la caché fría",
        series: [{ nombre: "Tiempo", valores: pequeno.map((f) => f.ns) }],
      },
      titulo: "Con 50 elementos",
      tabla: {
        columnas: ["Con 50 elementos", "Pasos", "Fallos de caché", "Tiempo"],
        filas: pequeno.map((f) => [
          f.nombre,
          mil(f.pasos),
          mil(f.fallos),
          `${mil(f.ns)} ns`,
        ]),
      },
      pie: `De media por búsqueda, con la caché fría. La lista tiene los pasos del array y ${mil(lista!.ns)} ns.`,
      codigo: lineas(REGLA, 3),
    },
    {
      texto: `Segundo caso: se carga una vez y solo se lee. El array ordenado hace ${pasosDe(soloLectura, "ordenado")} pasos y el árbol ${pasosDe(soloLectura, "arbol")}. Sin escrituras, el array ordenado iguala al árbol con menos memoria y menos código.`,
      perfil: soloLectura.perfil,
      foco: "buscar",
      corrida: soloLectura,
      codigo: lineas(REGLA, 2),
    },
    {
      texto: `Tercer caso: se pide el máximo una sola vez. Un recorrido cuesta ${mil(unMaximo.recorrido)} pasos. Construir un heap para esa pregunta cuesta ${mil(unMaximo.heap)}. Sin heap.`,
      tabla: {
        columnas: ["Para una sola pregunta", "Pasos"],
        filas: [
          ["Un recorrido", mil(unMaximo.recorrido)],
          ["Construir un heap", mil(unMaximo.heap)],
        ],
      },
      codigo: lineas(REGLA, 2),
    },
    {
      texto: `Elegir lo más vistoso sin mirar el perfil es el error más caro del tema. Y lo mismo al revés: con un millón de claves y 100.000 búsquedas por segundo, «por simplicidad» una lista no es simple. Ya con 5000 claves gasta ${mil(porBusqueda)} pasos por búsqueda: a esa escala, es una caída del servicio.`,
      perfil: grande.perfil,
      foco: "buscar",
      corrida: grande,
      codigo: lineas(REGLA, 3),
    },
  ];
}
