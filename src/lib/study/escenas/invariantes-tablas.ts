import {
  Carrito,
  comprobar,
  nombreOp,
  type Fallos,
  type Foto,
  type Operacion,
  type Pregunta,
} from "./invariantes";
import {
  bancoCaja,
  bancoRegistro,
  bancoVector,
  bancoVisitas,
  cajaCuadra,
  historialVacio,
  opsCaja,
  opsRegistro,
  opsVector,
  opsVisitas,
  registroCuadra,
  revisar,
  vectorSano,
  visitasCuadran,
  type Fila,
} from "./invariantes-mesa";
import { medirGuardar } from "./invariantes-prueba";

export interface PasoMesa {
  texto: string;
  predice?: Pregunta | undefined;
  tocaFila?: boolean;
  afirmacion: string;
  filas: readonly Fila[];
  hasta: number;
  foco?: number | undefined;
  veredicto?: { texto: string; bien: boolean } | undefined;
  codigo: readonly string[];
  activas?: readonly number[];
}

export type CapituloMesa = "reconocer" | "culpable" | "vector" | "registro";

function revelar(
  base: Omit<PasoMesa, "texto" | "hasta" | "foco">,
  textos: readonly string[],
  desde = 0,
): PasoMesa[] {
  return textos.map((texto, k) => ({
    ...base,
    texto,
    hasta: desde + k + 1,
    foco: desde + k,
  }));
}

const CODIGO_VISITAS = [
  "función visita(c, fecha):",
  "    agregar fecha a c.historial",
  "    c.visitas ← c.visitas + 1",
];

function guionReconocer(): PasoMesa[] {
  const uno = "visitas = longitud de historial";
  const dos = "historial está vacío";
  const filasUno = revisar(bancoVisitas, visitasCuadran, opsVisitas);
  const filasDos = revisar(bancoVisitas, historialVacio, opsVisitas);
  const base = { codigo: CODIGO_VISITAS };
  return [
    {
      ...base,
      texto:
        "Un contador guarda visitas y su historial de fechas. ¿Esta afirmación es un invariante? La prueba: mira si vale al crear, y por cada operación supón que vale antes y mira si vale después.",
      afirmacion: uno,
      filas: filasUno,
      hasta: 0,
    },
    ...revelar({ ...base, afirmacion: uno, filas: filasUno }, [
      "Al crear: 0 visitas y una lista vacía. Vale.",
      `Supón que vale antes. Probamos visita en los ${filasUno[1]!.probados} estados pequeños donde vale, y en todos sigue valiendo.`,
      "Lo mismo al olvidar la más vieja: bajan las dos cosas.",
    ]),
    {
      ...base,
      texto:
        "Vale al crear y ninguna operación la rompe. No hizo falta probar secuencias largas: cada operación se revisa por separado.",
      afirmacion: uno,
      filas: filasUno,
      hasta: 3,
      veredicto: { texto: "Es un invariante", bien: true },
    },
    {
      ...base,
      texto: "Otra afirmación. También es cierta al crear.",
      afirmacion: dos,
      filas: filasDos,
      hasta: 1,
    },
    {
      ...base,
      texto: "Se rompe con la primera visita. Era cierta solo al principio.",
      predice: {
        enunciado: "si historial está vacío y llega una visita, ¿sigue vacío?",
        respuesta: "no",
        opciones: [
          { valor: "si", etiqueta: "Sí, sigue vacío" },
          { valor: "no", etiqueta: "No, deja de estarlo" },
        ],
        pista: "visita agrega una fecha a la lista.",
      },
      afirmacion: dos,
      filas: filasDos,
      hasta: 2,
      foco: 1,
      veredicto: { texto: "Vale a veces: no es un invariante", bien: false },
    },
  ];
}

const AGREGAR = [
  "función agregar(c, precio):",
  "    meter precio en c.precios",
  "    c.total ← c.total + precio",
];

const CODIGO_QUITAR = {
  olvida: [
    ...AGREGAR,
    "función quitar(c, pos):",
    "    borrar la posición pos de c.precios",
  ],
  bien: [
    ...AGREGAR,
    "función quitar(c, pos):",
    "    c.total ← c.total − c.precios[pos]",
    "    borrar la posición pos de c.precios",
  ],
  "al-reves": [
    ...AGREGAR,
    "función quitar(c, pos):",
    "    borrar la posición pos de c.precios",
    "    c.total ← c.total − c.precios[pos]",
  ],
};

function guionCulpable(): PasoMesa[] {
  const afirmacion = "total = suma de precios";
  const con = (forma: keyof typeof CODIGO_QUITAR) => ({
    afirmacion,
    filas: revisar(bancoCaja, cajaCuadra, opsCaja(forma)),
    codigo: CODIGO_QUITAR[forma],
  });
  return [
    {
      ...con("olvida"),
      texto:
        "Ahora la misma prueba con el carrito. Encontrarás al culpable sin ejecutar el programa completo: una operación a la vez, contra la regla escrita.",
      hasta: 0,
    },
    {
      ...con("olvida"),
      texto: "quitar. La lista baja, total no cambia, y la regla se rompe.",
      predice: {
        enunciado:
          "revisa las tres filas. ¿Cuál rompe la regla? Toca la operación.",
        respuesta: 2,
        pista: "Compara qué cambia en precios y qué cambia en total.",
      },
      tocaFila: true,
      hasta: 3,
      foco: 2,
      veredicto: { texto: "quitar es la culpable", bien: false },
    },
    {
      ...con("bien"),
      texto: "El arreglo es una línea: restar el precio. Las tres filas valen.",
      hasta: 3,
      foco: 2,
      veredicto: { texto: "Es un invariante", bien: true },
      activas: [4],
    },
    {
      ...con("al-reves"),
      texto:
        "¿Y si borras primero? Después de borrar, esa posición guarda otro precio. El orden importa: hay que restar antes, porque luego ya no está.",
      hasta: 3,
      foco: 2,
      veredicto: { texto: "Restar después de borrar la rompe", bien: false },
      activas: [4, 5],
    },
  ];
}

const CODIGO_VECTOR = (arreglado: boolean) => [
  "función agregar(v, x):",
  ...(arreglado
    ? ["    v.datos[v.longitud] ← x", "    v.longitud ← v.longitud + 1"]
    : ["    v.longitud ← v.longitud + 1", "    v.datos[v.longitud] ← x"]),
  "función quitar_ultimo(v):",
  ...(arreglado ? ["    si v.longitud = 0: devolver nada"] : []),
  "    v.longitud ← v.longitud − 1",
];

function guionVector(): PasoMesa[] {
  const afirmacion =
    "0 ≤ longitud ≤ capacidad, y las primeras longitud celdas tienen valor";
  const roto = {
    afirmacion,
    filas: revisar(bancoVector, vectorSano, opsVector(false)),
    codigo: CODIGO_VECTOR(false),
  };
  return [
    {
      ...roto,
      texto:
        "Otra estructura: un array con espacio de sobra. longitud dice cuántas celdas están en uso y capacidad cuántas hay. Las posiciones válidas van de 0 a longitud − 1. Revisemos esta versión.",
      hasta: 0,
    },
    ...revelar(roto, [
      "crear: longitud 0 y capacidad 3. Se cumple.",
      "agregar sube longitud antes de escribir: el valor cae una celda más allá, y la celda que entró en uso queda con basura. Si era la última, escribe fuera del bloque.",
      "quitar_ultimo con el array vacío: longitud baja a −1. Solo se ve en ese caso, y una prueba con ejemplos normales no lo tocaría.",
    ]),
    {
      afirmacion,
      filas: revisar(bancoVector, vectorSano, opsVector(true)),
      codigo: CODIGO_VECTOR(true),
      texto:
        "Dos fallos encontrados sin ejecutar el programa. Se arreglan escribiendo antes de subir longitud y comprobando el caso vacío.",
      hasta: 3,
      veredicto: { texto: "Ahora sí se cumple siempre", bien: true },
      activas: [1, 2, 4],
    },
  ];
}

const CODIGO_CORREO = (arreglado: boolean) => [
  "función cambiar_correo(r, u, nuevo):",
  ...(arreglado
    ? [
        "    borrar por_correo[u.correo]",
        "    u.correo ← nuevo",
        "    por_correo[nuevo] ← u",
      ]
    : ["    u.correo ← nuevo"]),
];

function guionRegistro(): PasoMesa[] {
  const afirmacion =
    "cada usuario está en por_correo bajo su correo, y al revés";
  const roto = {
    afirmacion,
    filas: revisar(bancoRegistro, registroCuadra, opsRegistro(false)),
    codigo: CODIGO_CORREO(false),
  };
  const bien = {
    afirmacion,
    filas: revisar(bancoRegistro, registroCuadra, opsRegistro(true)),
    codigo: CODIGO_CORREO(true),
  };
  return [
    {
      ...roto,
      texto:
        "Un registro guarda una lista de usuarios y una tabla que va de cada correo a su usuario, para hallar a alguien sin recorrer la lista. Dos datos que dependen uno del otro.",
      hasta: 0,
    },
    ...revelar(roto, [
      "Al crear no hay nadie. Se cumple.",
      "registrar escribe en los dos sitios. Se cumple.",
      "cambiar_correo parece inocente, pero la tabla sigue guardando a ana bajo el correo viejo. Buscar por el nuevo no la encuentra.",
    ]),
    {
      ...bien,
      texto:
        "Quien cambia un dato usado como clave de otra estructura debe actualizar las dos: tres líneas.",
      hasta: 3,
      veredicto: { texto: "Se cumple siempre", bien: true },
      activas: [1, 2, 3],
    },
    {
      ...bien,
      texto:
        "Mientras corren esas tres líneas, la regla no se cumple. Si dos partes del programa corren a la vez (se llaman hilos), una puede leer en medio y ver un estado a medias. Por eso esos tramos se protegen con candados.",
      hasta: 3,
      activas: [1, 2],
    },
  ];
}

export function guionMesa(c: CapituloMesa): readonly PasoMesa[] {
  return {
    reconocer: guionReconocer,
    culpable: guionCulpable,
    vector: guionVector,
    registro: guionRegistro,
  }[c]();
}

export type Luz = "espera" | "bien" | "mal" | "no-corre";

export interface PasoContrato {
  codigo: readonly string[];
  texto: string;
  predice?: Pregunta | undefined;
  op: string;
  antes: Foto;
  despues?: Foto | undefined;
  pre: { texto: string; luz: Luz };
  invAntes: Luz;
  post: { texto: string; luz: Luz };
  invDespues: Luz;
  culpa?: string | undefined;
}

interface Llamada {
  precios: readonly number[];
  fallos?: Fallos;
  o: Operacion;
  pre: (c: Carrito) => { texto: string; cumple: boolean };
  post: (antes: Foto, c: Carrito) => { texto: string; cumple: boolean };
  decir: readonly [string, string, string];
  predice?: Pregunta;
  culpa?: string;
  codigo: readonly string[];
}

const QUITAR_CONTRATO = (conResta: boolean) => [
  "# exige: que la posición exista",
  "# promete: total baja ese precio",
  "función quitar(c, pos):",
  "    si pos no existe: rechazar",
  ...(conResta ? ["    c.total ← c.total − c.precios[pos]"] : []),
  "    borrar la posición pos de c.precios",
];

const hayPosicion = (pos: number) => (c: Carrito) => ({
  texto: `la posición ${pos} existe`,
  cumple: pos < c.items.length,
});

const unoMenos = (pos: number) => (antes: Foto, c: Carrito) => {
  const precio = antes.items[pos]?.precio ?? 0;
  return {
    texto: `total bajó ${precio}`,
    cumple: c.total === antes.total - precio,
  };
};

const estaElPrecio = (precio: number) => (_: Foto, c: Carrito) => ({
  texto: `${precio} está en precios`,
  cumple: c.precios.includes(precio),
});

const LLAMADAS: readonly Llamada[] = [
  {
    precios: [3, 8, 15],
    o: { op: "agregar", precio: 12 },
    pre: () => ({ texto: "el carrito tiene sitio", cumple: true }),
    post: estaElPrecio(12),
    codigo: [
      "# exige: que haya sitio",
      "# promete: el precio queda en la lista",
      ...AGREGAR,
    ],
    decir: [
      "Cada operación tiene un contrato. Una precondición: lo que exige a quien la llama.",
      "La operación corre.",
      "Una postcondición: lo que promete al terminar. Y el invariante vale antes y después de todas.",
    ],
  },
  {
    precios: [3, 8, 15],
    o: { op: "quitar", pos: 9 },
    pre: hayPosicion(9),
    post: () => ({ texto: "no se corrió", cumple: true }),
    codigo: QUITAR_CONTRATO(true),
    decir: [
      "Ahora alguien pide quitar(9) en un carrito de 3 precios.",
      "La operación no debe correr: la exigencia no se cumple. Puede rechazar la llamada, y el carrito queda intacto.",
      "Falló la precondición: el error está en quien llamó, no en quitar.",
    ],
    culpa: "quien llama",
  },
  {
    precios: [3, 8, 15],
    fallos: { quitarSinRestar: true },
    o: { op: "quitar", pos: 0 },
    pre: hayPosicion(0),
    post: unoMenos(0),
    codigo: QUITAR_CONTRATO(false),
    decir: [
      "Por último, una llamada válida a un quitar con la línea olvidada.",
      "La operación corre, sin errores.",
      "La precondición se cumplió y aun así la promesa falla: el error está dentro de quitar.",
    ],
    predice: {
      enunciado:
        "la llamada era válida y total no bajó. ¿Quién tiene la culpa?",
      respuesta: "quitar",
      opciones: [
        { valor: "llama", etiqueta: "Quien llama" },
        { valor: "quitar", etiqueta: "La operación" },
      ],
      pista: "¿Se cumplió lo que quitar exigía a quien la llamó?",
    },
    culpa: "la operación",
  },
];

const luz = (si: boolean): Luz => (si ? "bien" : "mal");
const sano = (f: Foto) => comprobar(f).every((r) => r.cumple);

export function guionContrato(): readonly PasoContrato[] {
  return LLAMADAS.flatMap((l) => {
    const c = Carrito.desde(l.precios, l.fallos ?? {});
    const antes = c.foto();
    const pre = l.pre(c);
    const op = nombreOp(l.o);
    const base = {
      op,
      codigo: l.codigo,
      antes,
      invAntes: luz(sano(antes)),
      pre: { texto: pre.texto, luz: luz(pre.cumple) },
    };
    if (pre.cumple) c.ejecutar(l.o);
    const despues = c.foto();
    const post = l.post(antes, c);
    return [
      {
        ...base,
        texto: l.decir[0],
        post: { texto: post.texto, luz: "espera" as Luz },
        invDespues: "espera" as Luz,
      },
      {
        ...base,
        texto: l.decir[1],
        despues,
        post: {
          texto: post.texto,
          luz: pre.cumple ? ("espera" as Luz) : ("no-corre" as Luz),
        },
        invDespues: "espera" as Luz,
      },
      {
        ...base,
        texto: l.decir[2],
        predice: l.predice,
        despues,
        post: {
          texto: post.texto,
          luz: pre.cumple ? luz(post.cumple) : ("no-corre" as Luz),
        },
        invDespues: luz(sano(despues)),
        culpa: l.culpa,
      },
    ];
  });
}

export interface PasoGuardar {
  texto: string;
  predice?: Pregunta | undefined;
  hasta: number;
}

export const LECTURAS = [0, 5, 10, 20, 40, 80] as const;
export const PRECIOS_GUARDAR = 8;

export const medidasGuardar = () =>
  LECTURAS.map((l) => medirGuardar(PRECIOS_GUARDAR, l));

export function guionGuardar(): readonly PasoGuardar[] {
  return [
    {
      texto: `Un carrito de ${PRECIOS_GUARDAR} precios que cambia 100 veces. Sin lecturas, guardar total solo da trabajo: 100 escrituras a cambio de nada.`,
      hasta: 1,
    },
    {
      texto:
        "Con pocas lecturas gana sumar cuando haga falta: no hay nada que se pueda desincronizar.",
      hasta: 3,
    },
    {
      texto:
        "Entre 10 y 20 lecturas se cruzan, y desde ahí guardar gana cada vez por más. Un dato guardado se justifica cuando recalcularlo sale demasiado caro.",
      predice: {
        enunciado:
          "si el total se lee cada vez más, ¿qué línea queda por debajo?",
        respuesta: "guardar",
        opciones: [
          { valor: "guardar", etiqueta: "Guardar total" },
          { valor: "sumar", etiqueta: "Sumar al leer" },
        ],
        pista: "Sumar cuesta 8 pasos por lectura. Leer total, 1.",
      },
      hasta: LECTURAS.length,
    },
    {
      texto:
        "Es el intercambio de memoria por tiempo, con un tercer factor que la gráfica no dibuja: el riesgo de que los dos datos dejen de coincidir.",
      hasta: LECTURAS.length,
    },
  ];
}

export type Forma = "celdas" | "cadena" | "arbol";

export interface Famoso {
  id: string;
  titulo: string;
  regla: string;
  forma: Forma;
  datos: readonly number[];
  rotos: readonly number[];
  cumple: (d: readonly number[]) => boolean;
  detalle: (d: readonly number[]) => string;
  luego: string;
}

const ordenados = (d: readonly number[]) =>
  d.every((v, k) => k === 0 || d[k - 1]! <= v);

export const FAMOSOS: readonly Famoso[] = [
  {
    id: "capacidad",
    titulo: "Un array con espacio de sobra",
    regla: "longitud ≤ capacidad",
    forma: "celdas",
    datos: [3, 4],
    rotos: [5, 4],
    cumple: ([l, c]) => l! <= c!,
    detalle: ([l, c]) => `${l} ${l! <= c! ? "≤" : ">"} ${c}`,
    luego: "Lo verás como vector dinámico.",
  },
  {
    id: "orden",
    titulo: "Un array ordenado",
    regla: "cada valor ≤ el siguiente",
    forma: "celdas",
    datos: [3, 8, 15, 22],
    rotos: [3, 25, 15, 22],
    cumple: ordenados,
    detalle: (d) =>
      ordenados(d) ? d.join(" ≤ ") : "25 > 15: un vecino fuera de orden",
    luego: "Permite búsquedas que descartan la mitad de un golpe.",
  },
  {
    id: "cola",
    titulo: "Una cadena que recuerda su último eslabón",
    regla: "el puntero final señala al último",
    forma: "cadena",
    datos: [3, 3],
    rotos: [3, 2],
    cumple: ([n, f]) => n === f,
    detalle: ([n, f]) =>
      n === f ? `señala al eslabón ${f} de ${n}` : `señala al ${f}, y hay ${n}`,
    luego: "Lo verás como lista enlazada.",
  },
  {
    id: "monticulo",
    titulo: "Una pirámide con el menor arriba",
    regla: "cada padre ≤ sus dos hijos",
    forma: "arbol",
    datos: [2, 5, 9],
    rotos: [7, 5, 9],
    cumple: ([a, b, c]) => a! <= b! && a! <= c!,
    detalle: ([a, b, c]) => `${a} ${a! <= b! ? "≤" : ">"} ${b} y ${c}`,
    luego: "Lo verás como heap: da el mínimo en un paso.",
  },
  {
    id: "busqueda",
    titulo: "Un árbol partido en menores y mayores",
    regla: "a la izquierda, menores; a la derecha, mayores",
    forma: "arbol",
    datos: [8, 3, 12],
    rotos: [8, 10, 12],
    cumple: ([a, b, c]) => b! < a! && a! < c!,
    detalle: ([a, b, c]) => `${b} ${b! < a! ? "<" : ">"} ${a} < ${c}`,
    luego: "Lo verás como árbol de búsqueda.",
  },
];
