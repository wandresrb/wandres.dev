import {
  CacheLru,
  guionCache,
  leer,
  poner,
  type Errores,
  type Fase,
  type Operacion,
  type PasoLru,
} from "./cache-lru";
import type { FilaBarra } from "./crecimiento-guiones";
import {
  opciones,
  type Dato,
  type Linea,
  type Medida,
  type Pregunta,
} from "./crecimiento-tipos";

export interface Bitacora {
  columnas: readonly string[];
  filas: readonly (readonly string[])[];
}

export interface Carril {
  nombre: string;
  dentro: readonly string[];
  entra?: string | undefined;
  sale?: string | undefined;
  aciertos: number;
  marcas: readonly boolean[];
}

export interface Carrera {
  lecturas: readonly string[];
  i: number;
  carriles: readonly Carril[];
}

export interface Barrido {
  titulo: string;
  celdas: readonly { rotulo: string; detalle?: string }[];
  miradas: number;
  foco?: number;
}

export interface Regla {
  limite: number;
  bloques: readonly {
    clave: string;
    mb: number;
    entra?: boolean;
    sale?: boolean;
  }[];
}

export type PasoClase = Omit<Partial<PasoLru>, "texto" | "predice"> & {
  texto: string;
  predice?: Pregunta | undefined;
  datos?: readonly Dato[] | undefined;
  medida?: Medida | undefined;
  filas?: readonly FilaBarra[] | undefined;
  titulo?: string | undefined;
  tabla?: Bitacora | undefined;
  carrera?: Carrera | undefined;
  barrido?: Barrido | undefined;
  regla?: Regla | undefined;
  tasa?: number | undefined;
  deslizar?: boolean | undefined;
  soloOrden?: boolean | undefined;
  sinCentinelas?: boolean | undefined;
  verChequeo?: boolean | undefined;
  resalta?: "tabla" | "lista" | undefined;
  codigo?: readonly Linea[] | undefined;
};

type Bloque = {
  texto: string;
  fases?: readonly Fase[];
  lineas?: readonly number[];
};

const LEER: Bloque[] = [
  { texto: "función leer(c, clave):" },
  { texto: "    n ← c.tabla[clave]", fases: ["busca"] },
  { texto: "    si no hay: devolver nada", fases: ["fallo"] },
  {
    texto: "    mover n a la cabeza",
    fases: ["suelta", "engancha", "al-frente", "sin-mover", "resucita"],
  },
  { texto: "    devolver n.valor", fases: ["acierto"] },
];

const LEER_CON_TIEMPO: Bloque[] = [
  LEER[0]!,
  LEER[1]!,
  LEER[2]!,
  { texto: "    si n.caduca ≤ ahora:", fases: ["caduca"] },
  { texto: "        quitar n de las dos; devolver nada", fases: ["caduca"] },
  LEER[3]!,
  LEER[4]!,
];

const PONER: Bloque[] = [
  { texto: "función poner(c, clave, valor):" },
  { texto: "    si clave está en c.tabla:", fases: ["busca"] },
  { texto: "        actualizar el valor", fases: ["actualiza"] },
  {
    texto: "        mover el nodo a la cabeza",
    fases: ["suelta", "engancha", "al-frente"],
  },
  { texto: "        devolver" },
  { texto: "    si tamaño(c) = capacidad:", fases: ["lleno"] },
  { texto: "        v ← fin.anterior", fases: ["elige"] },
  { texto: "        quitar v de la lista", fases: ["quita-lista"] },
  {
    texto: "        quitar v.clave de c.tabla",
    fases: ["quita-tabla", "olvida-tabla"],
  },
  { texto: "    añadir nodo en cabeza y en c.tabla", fases: ["crea"] },
];

const MOVER: Bloque[] = [
  { texto: "función mover(n):" },
  { texto: "    # soltar" },
  { texto: "    n.anterior.siguiente ← n.siguiente", lineas: [0] },
  { texto: "    n.siguiente.anterior ← n.anterior", lineas: [1] },
  { texto: "    # enganchar tras cab" },
  { texto: "    n.anterior ← cab", lineas: [2] },
  { texto: "    n.siguiente ← cab.siguiente", lineas: [3] },
  { texto: "    cab.siguiente.anterior ← n", lineas: [4] },
  { texto: "    cab.siguiente ← n", lineas: [5] },
];

const MEDIR = [
  "función medir(c, lecturas):",
  "    para cada clave en lecturas:",
  "        si leer(c, clave) = nada:",
  "            poner(c, clave, valor)",
  "        si no: aciertos ← aciertos + 1",
  "    devolver aciertos / lecturas",
];

export function lineasDe(p: PasoClase, parado: boolean): Linea[] {
  if (p.codigo)
    return p.codigo.map((l) => ({
      ...l,
      activa: Boolean(l.activa) && !parado,
    }));
  if (p.medida || p.filas)
    return MEDIR.map((texto, i) => ({
      texto,
      activa: !parado && i === MEDIR.length - 1,
    }));
  if (p.fase === "escribe")
    return MOVER.map((l) => ({
      texto: l.texto,
      activa: !parado && p.linea !== undefined && l.lineas?.includes(p.linea),
    })) as Linea[];
  const conTiempo = p.foto?.nodos.some((n) => n.caduca !== undefined);
  const bloque = p.op === "poner" ? PONER : conTiempo ? LEER_CON_TIEMPO : LEER;
  return bloque.map((l) => ({
    texto: l.texto,
    activa:
      !parado && p.fase !== undefined && Boolean(l.fases?.includes(p.fase)),
  }));
}

const lineas = (textos: readonly string[], activa?: number): Linea[] =>
  textos.map((texto, i) => ({ texto, activa: i === activa }));

const CONTRATO = [
  "leer(clave) → valor o nada",
  "poner(clave, valor)",
  "# las dos la dejan como la más reciente",
  "# si no cabe, poner expulsa",
];

export function guionPide(): PasoClase[] {
  const c = new CacheLru({ capacidad: 3 });
  const conContrato = (activa: number) => ({
    codigo: lineas(CONTRATO, activa),
  });
  const ultimo = (o: Operacion, texto: string): PasoClase => ({
    ...c.ejecutar(o).at(-1)!,
    ...conContrato(o.op === "leer" ? 0 : 1),
    texto,
    soloOrden: true,
  });
  return [
    {
      ...conContrato(0),
      ...c.inicio(
        "Una caché con sitio para 3 claves. Por ahora no importa cómo está hecha: solo lo que hace.",
      ),
      soloOrden: true,
    },
    ultimo(poner("a", 1), "poner(a, 1) guarda a. Es lo más reciente."),
    ultimo(poner("b", 2), "poner(b, 2): b pasa delante."),
    ultimo(poner("c", 3), "poner(c, 3): ya está llena."),
    ultimo(
      leer("a"),
      "leer(a) devuelve 1, y además a pasa a ser lo más reciente. Leer cambia el orden.",
    ),
    ultimo(
      poner("d", 4),
      "poner(d, 4) no cabe, así que expulsa a b, el que lleva más tiempo sin usarse.",
    ),
    {
      ...conContrato(1),
      ...c.inicio(
        "Eso es lo que se pide: leer, poner y expulsar, los tres en O(1), es decir, sin que el tiempo dependa de cuántas claves haya.",
      ),
      soloOrden: true,
      tabla: {
        columnas: ["Operación", "Qué hace", "Costo"],
        filas: [
          ["leer", "devuelve el valor; pasa a ser la más reciente", "O(1)"],
          ["poner", "guarda; pasa a ser la más reciente", "O(1)"],
          ["expulsar", "saca la que lleva más tiempo sin usarse", "O(1)"],
        ],
      },
    },
  ];
}

const AL_INICIO: readonly Operacion[] = [
  poner("b", 2),
  poner("c", 3),
  poner("a", 1),
];

export function guionJuntas(): PasoClase[] {
  const { cache, pasos } = guionCache({ capacidad: 3 }, AL_INICIO, "");
  const preparado: PasoClase = {
    ...pasos.at(-1)!,
    fase: "inicio",
    texto:
      "Arriba, la tabla: por cada clave guarda una referencia a su nodo. Abajo, la lista: de izquierda a derecha, de lo más reciente a lo más viejo.",
  };
  delete preparado.nodo;
  delete preparado.entrada;
  delete preparado.llamada;
  const lista: PasoClase = {
    ...preparado,
    resalta: "lista",
    texto:
      "La lista guarda el orden de uso. cab y fin son dos nodos falsos que siempre están ahí: pronto verás para qué.",
  };
  const tabla: PasoClase = {
    ...preparado,
    resalta: "tabla",
    texto:
      "Cada flecha que baja es la referencia de una entrada a su nodo. Por ella se llega al nodo sin recorrer la lista.",
  };
  return [
    preparado,
    lista,
    tabla,
    ...cache.ejecutar(leer("b")),
    ...cache.ejecutar(poner("d", 4)),
  ];
}

const preparar = (opciones: { capacidad: number; detalle?: boolean }) => {
  const c = new CacheLru(opciones);
  [poner("c", 3), poner("b", 2), poner("a", 1)].forEach((o) => c.ejecutar(o));
  return c;
};

export function guionPunteros(): PasoClase[] {
  const c = preparar({ capacidad: 3, detalle: true });
  const escrituras = c.ejecutar(leer("b")).slice(1, -1) as PasoClase[];
  const sin = preparar({ capacidad: 3 });
  const inicio = sin.inicio(
    "Lista a, b, c. Leemos b: la tabla ya nos dio su nodo. Falta llevarlo a la cabeza, y cada puntero que cambia es una escritura.",
  );
  const fin = escrituras.at(-1)!;
  return [
    { ...inicio, llamada: "leer(b)" },
    ...escrituras,
    {
      ...fin,
      enlaces: [],
      texto: "Soltar costó 2 escrituras y enganchar, 4. En total, 6.",
      predice: {
        enunciado:
          "Con un millón de nodos, ¿cuántos punteros escribe este mismo mover?",
        respuesta: 6,
        opciones: opciones([6, 20, 1_000_000]),
        pista:
          "Mira qué nodos tocó: el que se mueve, sus dos vecinos, cab y el primero. Ninguno más.",
      },
    },
    {
      ...fin,
      enlaces: [],
      texto:
        "Las mismas 6: ningún bucle depende del tamaño. La lista debe ser doble: b conoce a su anterior. En una lista simple tendrías que recorrerla desde la cabeza para encontrar a a, y volvería a ser O(n).",
    },
    {
      ...fin,
      enlaces: [],
      texto:
        "Mira lo que acaba de pasar: leer escribió 6 punteros. Por eso, si varios hilos del programa (flujos de ejecución simultáneos) comparten la caché, no basta con que solo lean: hay que coordinarlos.",
    },
  ];
}

const SOLTAR = [
  "función soltar(n):",
  "    n.anterior.siguiente ← n.siguiente",
  "    n.siguiente.anterior ← n.anterior",
];

export function guionCentinelas(): PasoClase[] {
  const c = preparar({ capacidad: 3 });
  const f = c.foto();
  const base = { ...c.inicio(""), codigo: lineas(SOLTAR) };
  const a = f.lista[0]!;
  const ult = f.lista.at(-1)!;
  const crudo = { ...base, sinCentinelas: true };
  const conCent = new CacheLru({ capacidad: 3, detalle: true });
  [poner("c", 3), poner("b", 2), poner("a", 1)].forEach((o) =>
    conCent.ejecutar(o),
  );
  const pasos = conCent
    .ejecutar(leer("c"))
    .filter((p) => p.fase === "escribe" && (p.linea ?? 9) < 2);
  return [
    {
      ...crudo,
      nodo: a,
      texto:
        "Quita los nodos falsos de la lista. Soltar son dos líneas. Pruébalas con a, el primero.",
    },
    {
      ...crudo,
      nodo: a,
      codigo: lineas(SOLTAR, 1),
      texto:
        "a no tiene anterior, así que n.anterior.siguiente no existe y el programa revienta. Habría que añadir un caso para la cabeza.",
    },
    {
      ...crudo,
      nodo: ult,
      codigo: lineas(SOLTAR, 2),
      texto:
        "Y otro para la cola: c no tiene siguiente. Son tres casos para algo que debía ser una sola idea.",
    },
    {
      ...base,
      nodo: ult,
      texto:
        "Vuelven cab y fin, dos centinelas: nodos falsos que siempre existen. Ahora todo nodo real tiene anterior y siguiente.",
    },
    ...pasos.map((p, k) => ({
      ...p,
      fase: "inicio" as const,
      codigo: lineas(SOLTAR, k + 1),
      llamada: "soltar(c)",
      escrituras: k + 1,
      texto:
        k === 0
          ? "La misma línea con c, la última: su anterior existe."
          : "Y su siguiente es fin. Las dos líneas valen siempre, sin ningún caso aparte.",
    })),
    {
      ...base,
      codigo: lineas([
        "más reciente: cab.siguiente",
        "más vieja:    fin.anterior",
      ]),
      resalta: "lista",
      texto:
        "De regalo, los extremos quedan a un paso: lo más reciente es cab.siguiente y lo más viejo, fin.anterior.",
    },
  ];
}

export function guionEjemplo(): PasoClase[] {
  const { pasos } = guionCache(
    { capacidad: 2, predecirSale: [3] },
    [
      poner(1, "a"),
      poner(2, "b"),
      leer(1),
      poner(3, "c"),
      leer(2),
      poner(1, "z"),
    ],
    "Capacidad 2, con centinelas. Mira las dos estructuras a la vez en cada operación.",
  );
  const out: PasoClase[] = [...pasos];
  const k = out.findIndex((p) => p.llamada === "leer(2)" && p.fase === "fallo");
  out[k] = {
    ...out[k]!,
    predice: {
      enunciado: "leer(2). ¿Qué devuelve?",
      respuesta: "nada",
      opciones: opciones(["b", "nada"]),
      pista: "Mira si la tabla todavía tiene la clave 2.",
    },
  };
  const final = out.at(-1)!;
  out.push({
    ...final,
    fase: "inicio",
    enlaces: [],
    texto:
      "Fíjate en el 1: fue el primero en entrar y sigue dentro. Una política que solo mire quién entró antes (FIFO) lo habría expulsado.",
  });
  return out;
}

export const ERRORES = {
  ninguno: { nombre: "Sin error", errores: {} },
  tabla: {
    nombre: "Olvidar borrar de la tabla al expulsar",
    errores: { olvidarTabla: true },
  },
  mover: {
    nombre: "No mover al frente al leer",
    errores: { noMover: true },
  },
} satisfies Record<string, { nombre: string; errores: Errores }>;

export type ErrorLru = keyof typeof ERRORES;

const APERTURA_INVARIANTE: Record<ErrorLru, string> = {
  ninguno:
    "Dos estructuras guardan lo mismo, así que deben estar de acuerdo. Abajo se comprueba en cada paso: cuántos nodos, cuántas entradas y si coinciden.",
  tabla:
    "Mismas operaciones, con el error más clásico. Vigila la cuenta de abajo cuando llegue la expulsión.",
  mover:
    "Mismas operaciones, con otro error. Las cuentas seguirán bien: vigila el orden.",
};

export function guionInvariante(error: ErrorLru): PasoClase[] {
  const { pasos, cache } = guionCache(
    { capacidad: 2, errores: ERRORES[error].errores },
    [
      poner(1, "a"),
      poner(2, "b"),
      leer(1),
      poner(3, "c"),
      leer(2),
      leer(1),
      poner(4, "d"),
    ],
    APERTURA_INVARIANTE[error],
  );
  const q = cache.chequeo();
  const cierre = {
    ninguno:
      "Toda operación tocó las dos estructuras o ninguna. Revisa cada función con esa pregunta: la expulsión es donde suele romperse.",
    tabla: `La tabla dijo que estaba y devolvió un valor expulsado. Peor aún: tamaño(c) ya no es igual a la capacidad, así que la caché dejó de expulsar y crece sin límite: ${q.nodos} nodos con capacidad 2.`,
    mover:
      "No se perdió ningún nodo, pero se expulsó el 1, que se acababa de leer, y sobrevivió el 2. Sin mover al leer, la caché es FIFO.",
  }[error];
  return [
    ...pasos.map((p) => ({ ...p, verChequeo: true })),
    {
      ...pasos.at(-1)!,
      fase: "inicio" as const,
      verChequeo: true,
      enlaces: [],
      texto: cierre,
    },
  ];
}

export function trazaBucle(): PasoClase[] {
  const ops = Array.from({ length: 8 }, (_, i) => "ABCD"[i % 4]!);
  const c = new CacheLru({ capacidad: 3 });
  const pasos: PasoClase[] = [
    {
      ...c.inicio(
        "Capacidad 3, y un programa que lee A, B, C, D, A, B, C, D… en bucle.",
      ),
    },
  ];
  ops.forEach((k, i) => {
    c.ejecutar(leer(k));
    const final = c.ejecutar(poner(k, "")).at(-1)!;
    const salida: PasoClase = {
      ...final,
      llamada: `lee ${k}`,
      enlaces: [],
      op: "leer",
      fase: "fallo",
      texto:
        i < 3
          ? `${k} no estaba. Normal: la caché empieza vacía.`
          : `${k} no estaba: acababa de salir, porque era la más vieja.`,
    };
    if (i === 3)
      salida.predice = {
        enunciado: "Sigue el bucle. Tras 8 lecturas, ¿cuántos aciertos habrá?",
        respuesta: 0,
        opciones: opciones([0, 4, 7]),
        pista:
          "Mira qué clave acaba de salir y cuál es la siguiente en leerse.",
      };
    pasos.push(salida);
  });
  return pasos;
}

export function guionCaduca(): PasoClase[] {
  const c = new CacheLru({ capacidad: 3, ttl: 10 });
  const pasos: PasoClase[] = [
    c.inicio(
      "Otro motivo para sacar algo: los datos caducan. Si el original cambia, la copia queda vieja. Cada valor vivirá 10 unidades de tiempo.",
    ),
  ];
  const conHora = (p: PasoLru, t: number): PasoClase => ({
    ...p,
    datos: [
      { nombre: "operación", valor: p.llamada ?? "·" },
      { nombre: "reloj", valor: `t = ${t}`, activa: p.fase === "caduca" },
      { nombre: "resultado", valor: p.resultado ?? "·" },
    ],
  });
  let t = 0;
  const correr = (o: Operacion) =>
    pasos.push(...c.ejecutar(o).map((p) => conHora(p, t)));
  correr(poner("a", 1));
  c.avanzar(4);
  t = 4;
  correr(poner("b", 2));
  c.avanzar(3);
  t = 7;
  correr(leer("a"));
  c.avanzar(4);
  t = 11;
  const k = pasos.length;
  correr(leer("a"));
  const q = pasos.findIndex((p, i) => i >= k && p.fase === "caduca");
  pasos[q] = {
    ...pasos[q]!,
    predice: {
      enunciado:
        "a entró en t = 0 y se leyó en t = 7. Ahora es t = 11. ¿La lectura acierta?",
      respuesta: "no",
      opciones: [
        { valor: "si", etiqueta: "Sí: se usó hace poco" },
        { valor: "no", etiqueta: "No: caducó en t = 10" },
      ],
      pista: "Leer refresca el orden de uso, no la hora de caducidad.",
    },
  };
  pasos.push({
    ...pasos.at(-1)!,
    fase: "inicio",
    texto:
      "Cada nodo guarda su hora de caducidad y leer la comprueba. Saber cuándo invalidar una copia es uno de los problemas más difíciles de los sistemas: LRU solo decide qué sacar cuando no cabe.",
  });
  return pasos;
}

export function guionLlevar(): PasoClase[] {
  const c = new CacheLru({ capacidad: 3 });
  AL_INICIO.forEach((o) => c.ejecutar(o));
  const base = { ...c.inicio(""), enlaces: [] };
  return [
    {
      ...base,
      texto:
        "LRU expulsa lo que lleva más tiempo sin usarse, y lo hace en O(1) porque cada estructura aporta lo que a la otra le falta.",
    },
    { ...base, resalta: "tabla", texto: "La tabla llega al nodo en un paso." },
    {
      ...base,
      resalta: "lista",
      texto:
        "La lista doble mantiene el orden y mueve un nodo con 6 escrituras.",
    },
    {
      ...base,
      verChequeo: true,
      texto: "Las dos deben seguir de acuerdo tras cada operación.",
    },
    {
      ...base,
      texto:
        "Y es una apuesta: funciona si lo reciente se repite, y falla ante recorridos y bucles grandes.",
    },
  ];
}

export const nuevaCache = (capacidad: number, error: ErrorLru) =>
  new CacheLru({ capacidad, errores: ERRORES[error].errores });
