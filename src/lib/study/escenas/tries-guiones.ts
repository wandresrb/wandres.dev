import type { FilaBarra } from "./crecimiento-guiones";
import {
  mil,
  opciones,
  type Dato,
  type Linea,
  type Medida,
  type Pregunta,
} from "./crecimiento-tipos";
import {
  Trie,
  letrasDe,
  trieCon,
  type Errores,
  type Fase,
  type Foto,
  type Id,
  type Op,
} from "./tries";
import { ESPANOL } from "./tries-palabras";
import { planoCon, radixCon } from "./tries-radix";

export interface Cuadro {
  hecho: string;
  resto: string;
  lista?: readonly string[] | undefined;
  rotulo?: string | undefined;
}

export interface MarcaTira {
  pos: number;
  rotulo?: string | undefined;
  foco?: boolean | undefined;
}

export interface Tira {
  n: number;
  banda?: { desde: number; hasta: number; tono: "foco" | "malo" } | undefined;
  marcas: readonly MarcaTira[];
}

export interface Zoom {
  modo: "array" | "lista" | "mapa";
  hijos: readonly string[];
  foco?: string | undefined;
  mirados?: number | undefined;
  capacidad?: number | undefined;
}

export interface TablaPaso {
  columnas: readonly string[];
  filas: readonly (readonly string[])[];
}

export interface PasoClase {
  texto: string;
  predice?: Pregunta | undefined;
  op?: Op | undefined;
  fase?: Fase | undefined;
  foto?: Foto | undefined;
  palabra?: string | undefined;
  leidas?: number | undefined;
  cursor?: Id | undefined;
  camino?: readonly Id[] | undefined;
  visitados?: number | undefined;
  nuevos?: number | undefined;
  resultado?: boolean | undefined;
  salida?: readonly string[] | undefined;
  sub?: Id | undefined;
  condena?: readonly Id[] | undefined;
  ultima?: string | undefined;
  cuadro?: Cuadro | undefined;
  datos?: readonly Dato[] | undefined;
  tira?: Tira | undefined;
  zoom?: Zoom | undefined;
  tabla?: TablaPaso | undefined;
  filas?: readonly FilaBarra[] | undefined;
  medida?: Medida | undefined;
  titulo?: string | undefined;
  codigo?: readonly Linea[] | undefined;
  verCuenta?: boolean | undefined;
  tocar?: boolean | undefined;
}

const CODIGO: Partial<
  Record<Op, { texto: string; fases?: readonly Fase[] }[]>
> = {
  insertar: [
    { texto: "función insertar(raiz, palabra):", fases: ["inicio"] },
    { texto: "    n ← raiz" },
    { texto: "    para cada letra c en palabra:", fases: ["baja"] },
    { texto: "        si no hay hijo c: crearlo", fases: ["crea", "parte"] },
    { texto: "        n ← hijo c de n", fases: ["baja"] },
    { texto: "    n.fin ← verdadero", fases: ["marca", "sin-marca"] },
  ],
  contiene: [
    { texto: "función contiene(raiz, palabra):", fases: ["inicio"] },
    { texto: "    n ← raiz" },
    { texto: "    para cada letra c en palabra:" },
    { texto: "        si no hay hijo c: devolver no", fases: ["falta"] },
    { texto: "        n ← hijo c de n", fases: ["baja"] },
    { texto: "    devolver n.fin", fases: ["si", "no"] },
  ],
  prefijo: [
    { texto: "función hayPrefijo(raiz, texto):", fases: ["inicio"] },
    { texto: "    n ← raiz" },
    { texto: "    para cada letra c en texto:" },
    { texto: "        si no hay hijo c: devolver no", fases: ["falta"] },
    { texto: "        n ← hijo c de n", fases: ["baja"] },
    { texto: "    devolver sí", fases: ["si"] },
  ],
  listar: [
    { texto: "función listar(n, prefijo, salida):" },
    { texto: "    si n.fin: agregar prefijo", fases: ["anota"] },
    { texto: "    si salida está llena: parar", fases: ["tope"] },
    { texto: "    para cada hijo h, en orden:", fases: ["visita"] },
    { texto: "        listar(h, prefijo + c, salida)" },
  ],
  borrar: [
    { texto: "función borrar(raiz, palabra):", fases: ["inicio"] },
    { texto: "    n ← bajar por palabra", fases: ["baja"] },
    { texto: "    si no llega o no hay fin: parar", fases: ["falta", "no"] },
    { texto: "    n.fin ← falso", fases: ["quita-marca"] },
    { texto: "    mientras n quede solo:" },
    { texto: "        quitar n de su padre", fases: ["poda"] },
    { texto: "        n ← padre de n" },
    { texto: "    parar", fases: ["para"] },
  ],
  ruta: [
    { texto: "función ruta(raiz, dir):", fases: ["inicio"] },
    { texto: "    n ← raiz, mejor ← nada" },
    { texto: "    para cada bit b en dir:" },
    { texto: "        si no hay hijo b: parar", fases: ["falta"] },
    { texto: "        n ← hijo b de n", fases: ["baja"] },
    { texto: "        si n.fin: mejor ← n.ruta", fases: ["anota"] },
    { texto: "    devolver mejor", fases: ["si"] },
  ],
  compactar: [
    { texto: "función compactar(n):" },
    { texto: "    para cada hijo h de n:" },
    { texto: "        mientras h sea una cadena:" },
    { texto: "            fundir h con su hijo", fases: ["funde"] },
    { texto: "        compactar(h)" },
  ],
};

export function lineasDe(p: PasoClase, parado: boolean): Linea[] {
  if (p.codigo)
    return p.codigo.map((l) => ({
      ...l,
      activa: Boolean(l.activa) && !parado,
    }));
  const bloque = CODIGO[p.op ?? "insertar"] ?? [];
  return bloque.map((l) => ({
    texto: l.texto,
    activa:
      !parado && p.fase !== undefined && Boolean(l.fases?.includes(p.fase)),
  }));
}

export const marcar = (lineas: readonly string[], activa?: number): Linea[] =>
  lineas.map((texto, i) => ({ texto, activa: i === activa }));

const SINO = opciones(["sí", "no"]);

const grabar = (t: Trie, accion: () => unknown, q?: Pregunta): PasoClase[] => {
  const pasos: PasoClase[] = t.grabar(accion);
  if (q) pasos[0] = { ...pasos[0]!, predice: q };
  return pasos;
};

const cuantosNuevos = (palabra: string): Pregunta => ({
  enunciado: `¿cuántos nodos nuevos crea «${palabra}»?`,
  respuesta: 0,
  opciones: opciones([0, 1, 2, 3, 4]),
  pista: "Sigue la palabra en el árbol: cada letra sin enlace crea un nodo.",
});

function nuevosDe(t: Trie, palabra: string): PasoClase[] {
  const pasos = grabar(t, () => t.insertar(palabra));
  const nuevos = pasos.at(-1)!.nuevos!;
  pasos[0] = {
    ...pasos[0]!,
    predice: { ...cuantosNuevos(palabra), respuesta: nuevos },
  };
  return pasos;
}

export function datosDe(p: PasoClase): readonly Dato[] {
  if (p.datos) return p.datos;
  if (!p.foto) return [];
  const nodos = p.foto.nodos.length - 1;
  const base: Dato[] = [{ nombre: "nodos", valor: mil(nodos) }];
  if (p.op === "ruta")
    return [
      { nombre: "bits leídos", valor: String(p.leidas ?? 0) },
      {
        nombre: "mejor ruta",
        valor: p.ultima ?? "ninguna",
        activa: Boolean(p.ultima),
      },
    ];
  if (p.op === "insertar")
    base.push(
      { nombre: "letras leídas", valor: String(p.leidas ?? 0) },
      {
        nombre: "nodos nuevos",
        valor: String(p.nuevos ?? 0),
        activa: p.fase === "crea",
      },
    );
  else if (p.op === "listar")
    base.push(
      { nombre: "nodos visitados", valor: String(p.visitados ?? 0) },
      {
        nombre: "palabras",
        valor: String(p.salida?.length ?? 0),
        activa: p.fase === "anota",
      },
    );
  else if (p.op === "contiene" || p.op === "prefijo" || p.op === "borrar")
    base.push(
      { nombre: "letras leídas", valor: String(p.leidas ?? 0) },
      {
        nombre: "respuesta",
        valor: p.resultado === undefined ? "·" : p.resultado ? "sí" : "no",
        activa: p.resultado !== undefined,
      },
    );
  return base;
}

export function cuadroDe(p: PasoClase, separador?: string): Cuadro | undefined {
  if (p.cuadro) return p.cuadro;
  if (p.palabra === undefined || p.op === "compactar") return undefined;
  const lista = p.op === "listar" ? (p.salida ?? []) : undefined;
  if (separador !== undefined) {
    const partes = p.palabra.split(separador).filter(Boolean);
    const unir = (t: string[]) => t.map((x) => separador + x).join("");
    return {
      hecho: unir(partes.slice(0, p.leidas ?? 0)),
      resto: unir(partes.slice(p.leidas ?? 0)),
      rotulo: "Ruta pedida",
    };
  }
  const letras = [...p.palabra];
  return {
    hecho: letras.slice(0, p.leidas ?? 0).join(""),
    resto: letras.slice(p.leidas ?? 0).join(""),
    rotulo:
      p.op === "ruta"
        ? "Dirección"
        : p.op === "listar"
          ? "Autocompletar"
          : "Palabra",
    lista,
  };
}

export function camino(
  t: Trie,
  palabra: string,
  texto: string,
  extra: Partial<PasoClase> = {},
): PasoClase {
  const foto = t.foto();
  const ids: Id[] = [];
  const raiz = foto.nodos[0]!;
  ids.push(raiz.id);
  const partes = t.trocear(palabra);
  for (let k = 1; k <= partes.length; k++) {
    const hasta =
      t.separador === undefined
        ? partes.slice(0, k).join("")
        : partes
            .slice(0, k)
            .map((x) => t.separador + x)
            .join("");
    const n = foto.nodos.find((m) => m.palabra === hasta);
    if (n) ids.push(n.id);
  }
  return {
    texto,
    foto,
    palabra,
    leidas: partes.length,
    camino: ids,
    cursor: ids.at(-1),
    ...extra,
  };
}

export function guionArbol(): PasoClase[] {
  const t = new Trie();
  const pasos: PasoClase[] = [
    {
      texto:
        "Empieza con un solo punto, sin letras. Se llama raíz. De ahí sale todo.",
      foto: t.foto(),
      cursor: t.raiz.id,
      camino: [t.raiz.id],
    },
  ];
  const poner = (p: string, texto: string) => {
    t.insertar(p);
    pasos.push(camino(t, p, texto));
  };
  poner(
    "sal",
    "Guardas «sal». Cada letra va en un enlace: leyendo el camino desde la raíz se deletrea la palabra.",
  );
  poner(
    "sol",
    "Guardas «sol». Empieza con la misma s, así que usa el mismo primer enlace. Solo se abre donde cambia.",
  );
  poner(
    "sala",
    "«sala» sigue donde termina «sal». Las dos comparten las tres primeras letras, guardadas una sola vez.",
  );
  poner(
    "so",
    "«so» no crea nada: su camino ya estaba. Solo pone un punto lleno donde termina.",
  );
  const sa = t.foto().nodos.find((n) => n.palabra === "sa")!;
  pasos.push({
    ...camino(t, "", ""),
    camino: [t.raiz.id],
    cursor: t.raiz.id,
    tocar: true,
    texto: "Ningún nodo lleva escrita su palabra.",
    predice: {
      enunciado: "toca el nodo al que llega el camino «sa».",
      respuesta: sa.id,
      pista: "Desde la raíz, sigue el enlace s y luego el enlace a.",
    },
  });
  pasos.push(
    camino(
      t,
      "sa",
      "Ahí está. El nodo no guarda nada: lo que dice «sa» es el camino para llegar a él. La palabra es el camino.",
    ),
  );
  return pasos;
}

export function guionInsertar(): PasoClase[] {
  const t = new Trie();
  return [
    {
      texto: "Solo la raíz. Vas a insertar palabras letra a letra.",
      foto: t.foto(),
      cursor: t.raiz.id,
      camino: [t.raiz.id],
    },
    ...grabar(t, () => t.insertar("sal")),
    ...nuevosDe(t, "sala"),
    ...nuevosDe(t, "sol"),
    ...nuevosDe(t, "so"),
  ];
}

export function guionBuscar(): PasoClase[] {
  const t = trieCon(["sal", "sala", "sol"]);
  const contar = t.grabar(() => t.prefijo("sa")).at(-1)!;
  return [
    ...grabar(t, () => t.contiene("sala")),
    ...grabar(t, () => t.contiene("sa"), {
      enunciado: "¿está «sa»?",
      respuesta: "no",
      opciones: SINO,
      pista: "Llegar no basta. Mira cómo es el último nodo.",
    }),
    ...grabar(t, () => t.contiene("solar"), {
      enunciado: "¿en qué letra de «solar» se detiene la búsqueda?",
      respuesta: "a",
      opciones: opciones(["o", "l", "a", "r"]),
      pista: "Sigue el camino hasta que falte un enlace.",
    }),
    ...grabar(t, () => t.prefijo("sa")),
    {
      ...contar,
      verCuenta: true,
      texto:
        "¿Cuántas palabras empiezan por «sa»? Si cada nodo guarda cuántas pasan por él, basta bajar y leer: 2, sin recorrer lo que cuelga.",
    },
  ];
}

export type ErrorMarca = "ninguno" | "sinMarca" | "ignoraMarca";

export const ERRORES_MARCA: Record<ErrorMarca, string> = {
  ninguno: "Ninguno",
  sinMarca: "Olvidar la marca al insertar",
  ignoraMarca: "No mirar la marca al buscar",
};

export function guionMarca(error: ErrorMarca): PasoClase[] {
  const errores: Errores = error === "ninguno" ? {} : { [error]: true };
  const t = new Trie({ errores });
  const pasos: PasoClase[] = [...grabar(t, () => t.insertar("solar"))];
  const q = {
    enunciado: "acabas de guardar solo «solar». ¿está «sol»?",
    respuesta: error === "ignoraMarca" ? "sí" : "no",
    opciones: SINO,
    pista:
      error === "ignoraMarca"
        ? "Con este error la búsqueda solo mira si el camino existe."
        : "El camino existe. ¿Qué tiene su último nodo?",
  };
  pasos.push(...grabar(t, () => t.contiene("sol"), q));
  pasos.push(...grabar(t, () => t.insertar("sol")));
  pasos.push(...grabar(t, () => t.contiene("sol")));
  pasos.push(...grabar(t, () => t.contiene("so")));
  pasos.push(
    camino(
      t,
      "sol",
      error === "sinMarca"
        ? "Insertaste «sol» y la búsqueda dice que no: el camino existe y sol no está. Para el trie, esa palabra nunca llegó."
        : error === "ignoraMarca"
          ? "«so» nunca se guardó y la búsqueda dice que sí: sin mirar la marca, todo prefijo parece una palabra."
          : "El camino dice que es un prefijo. La marca dice que es una palabra. Activa un error arriba y mira qué se rompe.",
    ),
  );
  return pasos;
}

export function guionEjemplo(): PasoClase[] {
  const t = new Trie();
  const filas: string[][] = [];
  const columnas = ["Palabra", "Nodos nuevos", "Por qué"];
  const pasos: PasoClase[] = [];
  const PALABRAS = ["casa", "casas", "caso", "cosa"];
  for (const p of PALABRAS) {
    const hechos = nuevosDe(t, p).filter((x) => x.fase !== "baja");
    const nuevos = hechos.at(-1)!.nuevos!;
    const comun = p.slice(0, p.length - nuevos);
    const antes = filas.map((f) => [...f]);
    filas.push([
      p,
      String(nuevos),
      comun ? `comparte «${comun}»` : "el trie está vacío",
    ]);
    pasos.push(
      ...hechos.map((x, i) => ({
        ...x,
        tabla: {
          columnas,
          filas: i === hechos.length - 1 ? filas.map((f) => [...f]) : antes,
        },
      })),
    );
  }
  const letras = letrasDe(PALABRAS);
  const espanol = trieCon(ESPANOL);
  pasos.push({
    foto: t.foto(),
    tabla: { columnas, filas },
    texto: `Son ${t.tamano} nodos para ${letras} letras: poco más de la mitad. Cuanto más comparten, más se ahorra.`,
  });
  pasos.push({
    titulo: `${ESPANOL.length} palabras reales del español`,
    filas: [
      { nombre: "letras escritas", valor: letrasDe(ESPANOL) },
      { nombre: "nodos del trie", valor: espanol.tamano, foco: true },
    ],
    datos: [
      { nombre: "palabras", valor: mil(ESPANOL.length) },
      {
        nombre: "ahorro",
        valor: `${Math.round((1 - espanol.tamano / letrasDe(ESPANOL)) * 100)} %`,
        activa: true,
      },
    ],
    texto:
      "Un diccionario real comparte muchísimo al principio de las palabras, y casi nada al final.",
  });
  return pasos;
}

const LISTADAS = [
  "sal",
  "sala",
  "salsa",
  "sol",
  "solar",
  "sopa",
  "casa",
  "cosa",
];

export function guionListar(): PasoClase[] {
  const t = trieCon(LISTADAS);
  const teclear = (prefijo: string, texto: string): PasoClase => {
    const ultimo = t.grabar(() => t.listar(prefijo)).at(-1)!;
    return {
      ...camino(t, prefijo, texto),
      op: "listar",
      fase: "anota",
      sub: ultimo.sub,
      salida: ultimo.salida,
      visitados: ultimo.visitados,
    };
  };
  const sa = grabar(t, () => t.listar("sa"), {
    enunciado: "¿cuál de estas palabras sale primero?",
    respuesta: "sal",
    opciones: opciones(["sala", "sal", "salsa"]),
    pista: "Un nodo se mira antes que lo que cuelga de él.",
  });
  return [
    teclear(
      "s",
      "Escribes «s». Bajas un enlace, y todo lo que cuelga de ese nodo son sugerencias.",
    ),
    ...sa,
    {
      ...sa.at(-1)!,
      fase: undefined,
      texto:
        "Las letras se visitan de la a a la z, así que las palabras salen en orden alfabético sin ordenar nada. Una tabla hash no puede hacer eso.",
    },
    ...grabar(t, () => t.listar("s", 2)),
    {
      ...t.grabar(() => t.listar("s", 2)).at(-1)!,
      texto:
        "El costo es el largo del prefijo más lo que recorres debajo. Un buscador pide las 10 primeras y para ahí.",
    },
  ];
}

export function guionBorrar(): PasoClase[] {
  const t = trieCon(["sal", "sala", "salsa", "sol"]);
  const podados = (palabra: string, enunciado: string): PasoClase[] => {
    const antes = t.tamano;
    const pasos = grabar(t, () => t.borrar(palabra));
    pasos[0] = {
      ...pasos[0]!,
      predice: {
        enunciado,
        respuesta: antes - t.tamano,
        opciones: opciones([0, 1, 2, 3, 4]),
        pista:
          "Un nodo se va solo si no tiene marca ni hijos. Empieza por el último.",
      },
    };
    return pasos;
  };
  const roto = trieCon(["sal", "sala"], { errores: { podaDeMas: true } });
  return [
    ...podados("sala", "¿cuántos nodos se van al borrar «sala»?"),
    ...podados("sal", "ahora «sal». ¿Cuántos nodos se van?"),
    ...podados("salsa", "ahora «salsa». ¿Cuántos nodos se van?"),
    {
      foto: t.foto(),
      camino: [t.raiz.id],
      cursor: t.raiz.id,
      texto:
        "Si solo quitaras la marca, el trie seguiría funcionando, aunque malgastaría nodos. Podar es limpieza. Lo que nunca se puede hacer es lo siguiente.",
    },
    ...grabar(roto, () => roto.borrar("sal")),
  ];
}

export function guionRadix(): PasoClase[] {
  const t = planoCon(["internacional", "internet"]);
  const inicio = t.tamano;
  const pasos: PasoClase[] = [
    {
      foto: t.foto(),
      texto: `${inicio} nodos para dos palabras. Mira los tramos largos: una fila de nodos, cada uno con un solo hijo. Ahí no se decide nada.`,
      datos: [{ nombre: "nodos", valor: String(inicio) }],
    },
  ];
  pasos[0] = {
    ...pasos[0]!,
    predice: {
      enunciado:
        "si fundes cada tramo sin decisiones en un solo enlace, ¿cuántos nodos quedan?",
      respuesta: 3,
      opciones: opciones([2, 3, 6, 9]),
      pista:
        "Solo hacen falta nodos donde el camino se abre o donde termina una palabra.",
    },
  };
  const funde = grabar(t, () => t.compactar());
  pasos.push(
    ...funde.map((p) => ({
      ...p,
      datos: [
        {
          nombre: "nodos",
          valor: String(p.foto!.nodos.length - 1),
          activa: true,
        },
        {
          nombre: "ahorro",
          valor: `${inicio - (p.foto!.nodos.length - 1)} nodos`,
        },
      ],
    })),
  );
  pasos.push({
    foto: t.foto(),
    datos: [{ nombre: "nodos", valor: String(t.tamano) }],
    texto:
      "Esto es un trie de radix: un enlace lleva un tramo de letras. Buscar es igual, comparando el tramo entero. Sigue costando el largo de la palabra.",
  });
  pasos.push(...grabar(t, () => t.insertar("interno")));
  pasos.push(...grabar(t, () => t.insertar("inter")));
  const compacto = radixCon(ESPANOL);
  const plano = trieCon(ESPANOL);
  pasos.push({
    titulo: `Las mismas ${ESPANOL.length} palabras`,
    filas: [
      { nombre: "trie", valor: plano.tamano },
      { nombre: "trie de radix", valor: compacto.tamano, foco: true },
      { nombre: "tope: 2 por palabra", valor: 2 * ESPANOL.length },
    ],
    datos: [
      { nombre: "palabras", valor: mil(ESPANOL.length) },
      {
        nombre: "nodos menos",
        valor: `${Math.round((1 - compacto.tamano / plano.tamano) * 100)} %`,
        activa: true,
      },
    ],
    texto:
      "Los nodos pasan a depender de cuántas palabras hay, no de cuántas letras: como mucho unos 2 por palabra.",
  });
  return pasos;
}

export function bitsDe(ip: string, largo = 32) {
  return ip
    .split(".")
    .map((o) => Number(o).toString(2).padStart(8, "0"))
    .join("")
    .slice(0, largo);
}

export function guionRuta(): PasoClase[] {
  const RUTAS = [
    ["0.0.0.0", 0, "internet"],
    ["192.168.0.0", 16, "la sede"],
    ["192.168.10.0", 24, "la oficina"],
  ] as const;
  const grande = new Trie();
  for (const [ip, largo, destino] of RUTAS)
    grande.insertar(bitsDe(ip, largo), destino);
  const destino = "192.168.10.5";
  const gana = grande.rutaMasLarga(bitsDe(destino));
  const tabla = {
    columnas: ["Ruta", "Bits que deben coincidir", "Va hacia"],
    filas: RUTAS.map(([ip, largo, a]) => [`${ip}/${largo}`, String(largo), a]),
  };
  const CIDR = [
    "función rutar(tabla, direccion):",
    "    las rutas que valen son varias",
    "    gana la que coincide en más bits",
  ];
  const t = new Trie();
  t.insertar("1", "A");
  t.insertar("10", "B");
  t.insertar("1011", "C");
  return [
    {
      tabla,
      codigo: marcar(CIDR, 1),
      cuadro: { hecho: "", resto: destino, rotulo: "Dirección" },
      texto: `Un router recibe un paquete para ${destino} y debe decidir por dónde sacarlo. /16 significa que deben coincidir los primeros 16 bits.`,
    },
    {
      tabla,
      codigo: marcar(CIDR, 2),
      cuadro: { hecho: destino, resto: "", rotulo: "Dirección" },
      datos: [{ nombre: "gana", valor: gana ?? "ninguna", activa: true }],
      texto: `Las tres rutas valen para este paquete, y gana la más larga: ${gana}. Una tabla hash no sirve, porque no sabes qué largo buscar.`,
    },
    {
      foto: t.foto(),
      texto:
        "En pequeño, con 4 bits: 1* va a A, 10* va a B y 1011 va a C. Cada ruta es un camino, con su marca al final.",
    },
    ...grabar(t, () => t.rutaMasLarga("1010"), {
      enunciado: "¿qué ruta gana para 1010?",
      respuesta: "B",
      opciones: opciones(["A", "B", "C"]),
      pista: "Baja bit a bit. Vale la última marca que pisaste.",
    }),
    ...grabar(t, () => t.rutaMasLarga("1011")),
    {
      foto: t.foto(),
      texto:
        "La búsqueda no responde «está o no está»: devuelve la mejor coincidencia del camino. Solo un árbol de prefijos da eso de forma natural.",
    },
  ];
}

export function guionSecuencias(): PasoClase[] {
  const t = new Trie({ separador: "/" });
  for (const r of [
    "/usuarios",
    "/usuarios/42",
    "/usuarios/42/fotos",
    "/tienda/carrito",
  ])
    t.insertar(r);
  return grabar(t, () => t.contiene("/usuarios/42/fotos"));
}

export function guionNumeros(): PasoClase[] {
  const NUMEROS = [3, 5, 6, 7];
  const t = trieCon(NUMEROS.map((n) => n.toString(2).padStart(3, "0")));
  return [
    {
      foto: t.foto(),
      datos: NUMEROS.map((n) => ({
        nombre: String(n),
        valor: n.toString(2).padStart(3, "0"),
      })),
      texto:
        "Un número también es una secuencia: sus bits. Se recorre desde el bit más significativo, el de mayor valor.",
    },
    {
      foto: t.foto(),
      datos: [
        {
          nombre: "de arriba abajo",
          valor: t
            .palabras()
            .map((b) => parseInt(b, 2))
            .join(", "),
          activa: true,
        },
      ],
      texto:
        "Así, los números próximos comparten prefijo y el orden del árbol es el orden numérico. Lo que importa es que cada parte tenga un orden claro y un alfabeto manejable.",
    },
  ];
}

export function guionLlevar(): PasoClase[] {
  const t = trieCon(["sal", "sala", "sol"]);
  return [
    camino(
      t,
      "sala",
      "Un trie guarda las palabras en sus caminos, y las palabras comparten su comienzo.",
    ),
    camino(
      t,
      "sala",
      "Buscar cuesta el largo de la palabra, no cuántas palabras hay: aquí, 4 pasos.",
    ),
    camino(
      t,
      "sa",
      "La marca distingue una palabra de un simple prefijo: «sa» es camino y no es palabra.",
    ),
    {
      ...camino(
        t,
        "sa",
        "A cambio de memoria te da lo que una tabla hash no puede: prefijos, orden y el prefijo más largo.",
      ),
      sub: t.foto().nodos.find((n) => n.palabra === "sa")?.id,
    },
  ];
}

export type ErrorLibre = "ninguno" | "sinMarca" | "ignoraMarca" | "podaDeMas";

export const ERRORES_LIBRE: Record<ErrorLibre, string> = {
  ...ERRORES_MARCA,
  podaDeMas: "Borrar el nodo aunque tenga hijos",
};

export const erroresDe = (e: ErrorLibre): Errores =>
  e === "ninguno" ? {} : { [e]: true };
