import {
  aristaEntre,
  comparar,
  leerAristas,
  listaDeAdyacencia,
  type Arista,
  type Grafo,
} from "./alg-grafo";
import type { Pregunta } from "./alg-pregunta";
import {
  hayCiclo,
  trazarDfs,
  type Barra,
  type Estado,
  type PasoDfs,
} from "./dfs";

function fijo(texto: string): Grafo {
  const l = leerAristas(texto, { dirigido: true });
  if (!l.ok) throw new Error(l.error);
  return l.grafo;
}

export const VESTIR = fijo(
  "Cal->Zap, Pan->Zap, Pan->Cin, Cam->Cin, Cam->Cha, Cin->Cha",
);

export const PRENDAS: Record<string, string> = {
  Cal: "calcetines",
  Cam: "camisa",
  Cha: "chaqueta",
  Cin: "cinturón",
  Pan: "pantalón",
  Zap: "zapatos",
};

export const ARRANQUE_VESTIR = ["Cha", "Zap", "Cin", "Cal", "Cam", "Pan"];

export const VUELTA = fijo("Cal->Zap, Zap->Pan, Pan->Cal, Cam->Cal");

export const ARRANQUE_VUELTA = ["Zap", "Cal", "Cam", "Pan"];

export const MODULOS = fijo("1->0, 1->2, 0->3, 2->3, 3->4");

export const REJILLA_MODULOS: Record<string, readonly [number, number]> = {
  "1": [0, 1],
  "0": [1, 0],
  "2": [1, 2],
  "3": [2, 1],
  "4": [3, 1],
};

export const ARRANQUE_MODULOS = ["0", "1", "2", "3", "4"];

export const DOS_PIEZAS = fijo("0->1, 0->2, 1->2, 3->4, 4->5, 5->3");

export const REJILLA_DOS_PIEZAS: Record<string, readonly [number, number]> = {
  "0": [0, 1],
  "1": [1, 0],
  "2": [1, 2],
  "3": [2.4, 0],
  "4": [3.4, 1],
  "5": [2.4, 2],
};

export const CASA = fijo(
  "Pla->Cim, Per->Cim, Cim->Mur, Mur->Tec, Mur->Ele, Mur->Tub, Tec->Pin, Ele->Pin, Tub->Pin",
);

export const TAREAS: Record<string, string> = {
  Pla: "planos",
  Per: "permiso",
  Cim: "cimientos",
  Mur: "muros",
  Tec: "techo",
  Ele: "electricidad",
  Tub: "tuberías",
  Pin: "pintura",
};

export const REJILLA_CASA: Record<string, readonly [number, number]> = {
  Pla: [0, 0],
  Per: [0, 2],
  Cim: [1, 1],
  Mur: [2, 1],
  Tec: [3, 0],
  Ele: [3, 1],
  Tub: [3, 2],
  Pin: [4, 1],
};

export const CASA_CON_CICLO: Grafo = {
  ...CASA,
  aristas: [...CASA.aristas, { a: "Tec", b: "Mur" }],
};

export const NEGATIVOS = fijo(
  "0->1 3, 0->2 5, 1->2 -4, 1->3 6, 2->3 2, 2->4 3, 3->5 1, 4->5 2",
);

export const RUTA = fijo(
  "0->1 3, 0->2 2, 1->3 4, 2->3 1, 2->4 6, 3->5 2, 4->5 1",
);

export const MAL_NUMERADO = fijo("2->0 1, 0->1 4, 2->1 9");

const y = (l: readonly string[]) =>
  l.length > 1 ? `${l.slice(0, -1).join(", ")} y ${l.at(-1)}` : (l[0] ?? "");

const conMenos = (n: number) => (n < 0 ? `−${-n}` : String(n));

export function haciaAtras(g: Grafo, lista: readonly string[]): Arista[] {
  const lugar = new Map(lista.map((v, k) => [v, k]));
  return g.aristas.filter((x) => {
    const [a, b] = [lugar.get(x.a), lugar.get(x.b)];
    return a !== undefined && b !== undefined && a > b;
  });
}

export const esOrden = (g: Grafo, lista: readonly string[]) =>
  lista.length === g.vertices.length && !haciaAtras(g, lista).length;

export function moverA(
  lista: readonly string[],
  pieza: string,
  destino: string,
): string[] {
  const lugar = lista.indexOf(destino);
  const resto = lista.filter((v) => v !== pieza);
  return [...resto.slice(0, lugar), pieza, ...resto.slice(lugar)];
}

const gradosDe = (g: Grafo) => {
  const grado: Record<string, number> = Object.fromEntries(
    g.vertices.map((v) => [v, 0]),
  );
  for (const { b } of g.aristas) grado[b] = grado[b]! + 1;
  return grado;
};

export function todosLosOrdenes(g: Grafo): string[][] {
  const ady = listaDeAdyacencia(g);
  const grado = gradosDe(g);
  const puesto = new Set<string>();
  const lista: string[] = [];
  const todos: string[][] = [];
  const probar = () => {
    if (lista.length === g.vertices.length) {
      todos.push([...lista]);
      return;
    }
    for (const u of g.vertices) {
      if (puesto.has(u) || grado[u]) continue;
      puesto.add(u);
      lista.push(u);
      for (const v of ady.get(u)!) grado[v] = grado[v]! - 1;
      probar();
      for (const v of ady.get(u)!) grado[v] = grado[v]! + 1;
      lista.pop();
      puesto.delete(u);
    }
  };
  probar();
  return todos;
}

export function minimoHaciaAtras(g: Grafo): number {
  const n = g.vertices.length;
  const lugar = new Map(g.vertices.map((v, k) => [v, k]));
  const salen = g.vertices.map((u) =>
    g.aristas.filter((x) => x.a === u).map((x) => lugar.get(x.b)!),
  );
  const mejor = new Array<number>(1 << n).fill(Infinity);
  mejor[0] = 0;
  for (let puestos = 0; puestos < 1 << n; puestos += 1)
    for (let v = 0; v < n; v += 1) {
      if (puestos & (1 << v)) continue;
      const atras = salen[v]!.filter((w) => puestos & (1 << w)).length;
      const con = puestos | (1 << v);
      mejor[con] = Math.min(mejor[con]!, mejor[puestos]! + atras);
    }
  return mejor[(1 << n) - 1]!;
}

export function ordenPorDfs(g: Grafo): {
  orden: string[] | null;
  ciclo: readonly string[] | null;
} {
  const f = trazarDfs(g).at(-1)!;
  const ciclo = f.ciclos[0] ?? null;
  return { orden: ciclo ? null : [...f.salida].reverse(), ciclo };
}

export function cadenaMasLarga(g: Grafo): number {
  const ady = listaDeAdyacencia(g);
  const largo: Record<string, number> = {};
  for (const u of ordenPorDfs(g).orden ?? []) {
    largo[u] = Math.max(largo[u] ?? 1, 1);
    for (const v of ady.get(u)!)
      largo[v] = Math.max(largo[v] ?? 1, largo[u] + 1);
  }
  return Math.max(0, ...Object.values(largo));
}

export type Variante = "bien" | "sin-invertir" | "un-arranque";

export type FaseCierre = PasoDfs["fase"] | "ciclo" | "postorden" | "invierte";

export interface PasoCierre extends Omit<PasoDfs, "fase" | "pregunta"> {
  fase: FaseCierre;
  lista: readonly string[] | null;
  faltan: readonly string[];
  vale: boolean | null;
  pregunta?: Pregunta;
}

export function trazarCierre(
  g: Grafo,
  variante: Variante = "bien",
  preguntar = false,
): PasoCierre[] {
  const s = g.vertices[0]!;
  const crudo = trazarDfs(g, variante === "un-arranque" ? { desde: s } : {});
  const corte = crudo.findIndex(
    (p) => p.fase === "mira" && p.llega === "abierto",
  );
  const vividos = corte < 0 ? crudo.slice(0, -1) : crudo.slice(0, corte + 1);
  const pasos: PasoCierre[] = vividos.map(({ pregunta: _, ...p }) => ({
    ...p,
    lista: null,
    faltan: [],
    vale: null,
  }));
  const ultimo = pasos.at(-1)!;
  const sigue = (
    fase: FaseCierre,
    texto: string,
    extra: Partial<PasoCierre> = {},
  ) => pasos.push({ ...ultimo, fase, texto, ...extra });

  if (corte >= 0) {
    sigue(
      "ciclo",
      `Una arista llegó a un abierto: ${ultimo.ciclos[0]!.join(" → ")}. Toda lista tendría una de ellas hacia atrás, así que no existe orden y el algoritmo se detiene.`,
      { vale: false },
    );
    return pasos;
  }

  const salida = [...ultimo.salida];
  const faltan = g.vertices.filter((v) => ultimo.estado[v] === "sin-visitar");
  const atras = haciaAtras(g, salida).length;
  sigue(
    "postorden",
    atras
      ? `Esta es la lista de salidas: ${salida.join(", ")}. Mira las flechas: ${
          atras === 1 ? "la que hay va" : `las ${atras} van`
        } hacia atrás, por debajo de la fila.`
      : `Esta es la lista de salidas: ${salida.join(", ")}. Entre ellos no hay flechas.`,
    { lista: salida },
  );
  if (variante === "sin-invertir") {
    sigue(
      "fin",
      `Este código devuelve la lista tal cual: ${salida.join(", ")}. ${
        atras === 1 ? "Una arista va" : `Las ${atras} aristas van`
      } hacia atrás: es el orden contrario al que se pedía.`,
      { lista: salida, vale: false },
    );
    return pasos;
  }
  const lista = [...salida].reverse();
  sigue(
    "invierte",
    `Se invierte la lista. El último en cerrar queda primero, y cada flecha cambia de lado.`,
    { lista },
  );
  const vale = esOrden(g, lista);
  sigue(
    "fin",
    vale
      ? `Orden: ${lista.join(", ")}. ${
          g.aristas.length === 1
            ? "La arista va"
            : `Las ${g.aristas.length} aristas van`
        } hacia adelante.`
      : hayCiclo(g)
        ? `Devuelve ${lista.join(", ")} y no vio ningún ciclo, pero lo hay: está entre ${y(faltan)}, adonde esta llamada nunca llegó.`
        : `Devuelve ${lista.join(", ")}, y faltan ${y(faltan)}: desde ${s} no se llega ahí.`,
    { lista, vale, faltan },
  );
  if (preguntar && variante === "bien") {
    const k = pasos.findIndex((p) => p.fase === "postorden");
    pasos[k - 1] = {
      ...pasos[k - 1]!,
      pregunta: {
        texto:
          "Ya salieron todos. Si pones la lista de salidas en una fila, ¿hacia dónde apuntarán las aristas?",
        opciones: [
          "Todas a la derecha",
          "Todas a la izquierda",
          "Unas y otras",
        ],
        respuesta: "Todas a la izquierda",
        pista:
          "Si u → v es una arista, v se cierra antes que u: queda a su izquierda.",
      },
    };
    pasos[k] = {
      ...pasos[k]!,
      pregunta: {
        texto:
          "Toda arista va al revés de lo que se pide. ¿Qué hay que hacerle a la lista?",
        opciones: ["Ordenarla por número", "Invertirla", "Nada"],
        respuesta: "Invertirla",
        pista: "Busca lo único que le da la vuelta a todas a la vez.",
      },
    };
  }
  return pasos;
}

export interface PasoArista {
  fase: "inicio" | "arista" | "fin";
  u?: string;
  v?: string;
  caso?: Estado;
  cierraU?: number;
  cierraV?: number;
  vistas: number;
  reloj: number;
  barras: readonly Barra[];
  total: number;
  filas: number;
  texto: string;
  pregunta?: Pregunta;
}

export function trazarAristas(g: Grafo): PasoArista[] {
  const crudo = trazarDfs(g);
  const f = crudo.at(-1)!;
  const cierre = new Map(f.barras.map((b) => [b.id, b.sale!]));
  const comun = { barras: f.barras, total: f.reloj, filas: f.filas };
  const pasos: PasoArista[] = [
    {
      ...comun,
      fase: "inicio",
      vistas: 0,
      reloj: 0,
      texto: `Cada barra es una llamada: empieza al abrirse y termina al cerrarse. Hay que ver que, en cada arista u → v, la barra de v termine antes que la de u.`,
    },
  ];
  const decir: Record<Estado, (u: string, v: string) => string> = {
    "sin-visitar": (u, v) =>
      `${u} → ${v}: ${v} está sin visitar. Se abre ahora, dentro de ${u}, así que se cierra antes de que ${u} termine.`,
    cerrado: (u, v) =>
      `${u} → ${v}: ${v} ya está cerrado. Se cerró antes, y ${u} sigue abierto.`,
    abierto: (u, v) =>
      `${u} → ${v}: ${v} sigue abierto. Eso es un ciclo, y en un grafo sin ciclos no ocurre.`,
  };
  for (const p of crudo) {
    const entra = p.fase === "entra" && p.hilo.length > 1;
    if (!entra && p.fase !== "mira") continue;
    const u = entra ? p.hilo.at(-2)! : p.u!;
    const v = entra ? p.u! : p.v!;
    const caso: Estado = entra ? "sin-visitar" : p.llega!;
    pasos.push({
      ...comun,
      fase: "arista",
      u,
      v,
      caso,
      cierraU: cierre.get(u)!,
      cierraV: cierre.get(v)!,
      vistas: pasos.length,
      reloj: entra ? p.reloj - 1 : p.reloj,
      texto: decir[caso](u, v),
    });
  }
  const total = pasos.length - 1;
  pasos.push({
    ...comun,
    fase: "fin",
    vistas: total,
    reloj: f.reloj,
    texto: `En ${total === 1 ? "la arista" : `las ${total} aristas`}, v se cerró antes que u. Al invertir la lista de salidas, u queda antes que v: toda arista va hacia adelante.`,
  });
  const primera = pasos[1];
  if (primera?.fase === "arista")
    pasos[0] = {
      ...pasos[0]!,
      pregunta: {
        texto: `DFS mira la arista ${primera.u} → ${primera.v} con ${primera.u} abierto. ¿Quién se cerrará primero?`,
        opciones: [primera.u!, primera.v!].sort(comparar),
        respuesta: primera.v!,
        pista: "Una llamada no termina hasta que terminan las que hizo.",
      },
    };
  const k = pasos.findIndex((p) => p.caso === "cerrado");
  if (k > 0) {
    const m = pasos[k]!;
    pasos[k - 1] = {
      ...pasos[k - 1]!,
      pregunta: {
        texto: `Ahora ${m.u} va a mirar a ${m.v}. ¿Cómo encontrará a ${m.v}?`,
        opciones: ["Sin visitar", "Abierto", "Cerrado"],
        respuesta: "Cerrado",
        pista: `Mira la barra de ${m.v}: ¿sigue creciendo en esta columna?`,
      },
    };
  }
  return pasos;
}

export interface PasoKahn {
  fase: "inicio" | "saca" | "resta" | "fin" | "atasco";
  u?: string;
  v?: string;
  libera?: boolean;
  grado: Readonly<Record<string, number>>;
  listas: readonly string[];
  salida: readonly string[];
  quitadas: readonly string[];
  restadas: number;
  quedan: readonly string[];
  ciclo: readonly string[];
  texto: string;
  pregunta?: Pregunta;
}

export function cicloEntre(g: Grafo, quedan: readonly string[]): string[] {
  const resto = new Set(quedan);
  const atras: string[] = [];
  let v = quedan[0];
  while (v !== undefined && !atras.includes(v)) {
    atras.push(v);
    const actual: string = v;
    v = g.aristas
      .filter((x) => x.b === actual && resto.has(x.a))
      .map((x) => x.a)
      .sort(comparar)[0];
  }
  if (v === undefined) return [];
  return [v, ...atras.slice(atras.indexOf(v)).reverse()];
}

export function trazarKahn(
  g: Grafo,
  primeros: readonly string[] = [],
): PasoKahn[] {
  const ady = listaDeAdyacencia(g);
  const grado = gradosDe(g);
  const listas = g.vertices.filter((v) => !grado[v]);
  const salida: string[] = [];
  const quitadas: string[] = [];
  const pasos: PasoKahn[] = [];
  let restadas = 0;
  const foto = (
    fase: PasoKahn["fase"],
    texto: string,
    extra: Partial<PasoKahn> = {},
  ) =>
    pasos.push({
      fase,
      grado: { ...grado },
      listas: [...listas],
      salida: [...salida],
      quitadas: [...quitadas],
      restadas,
      quedan: g.vertices.filter((v) => !salida.includes(v)),
      ciclo: [],
      texto,
      ...extra,
    });

  foto(
    "inicio",
    listas.length
      ? `Cuenta las flechas que entran a cada uno: ese número es su grado de entrada. ${y(listas)} ${listas.length === 1 ? "tiene" : "tienen"} 0: no ${listas.length === 1 ? "depende" : "dependen"} de nadie.`
      : `Cuenta las flechas que entran a cada uno: ese número es su grado de entrada. Ninguno tiene 0.`,
  );
  while (listas.length) {
    const pedido = primeros[salida.length];
    const u =
      pedido !== undefined && listas.includes(pedido) ? pedido : listas[0]!;
    listas.splice(listas.indexOf(u), 1);
    salida.push(u);
    const vecinos = ady.get(u)!;
    foto(
      "saca",
      vecinos.length
        ? `${u} tiene grado 0: sale y va a la lista. Ahora se borran sus flechas.`
        : `${u} tiene grado 0: sale y va a la lista. No tiene flechas que borrar.`,
      { u },
    );
    for (const v of vecinos) {
      grado[v] = grado[v]! - 1;
      restadas += 1;
      quitadas.push(`${u}|${v}`);
      const libera = grado[v] === 0;
      if (libera) listas.push(v);
      foto(
        "resta",
        libera
          ? `Se borra ${u} → ${v}, y ${v} llega a 0: ya no espera a nadie.`
          : `Se borra ${u} → ${v}, y ${v} baja a ${grado[v]}: todavía ${grado[v] === 1 ? "espera a uno" : `espera a ${grado[v]}`}.`,
        { u, v, libera },
      );
    }
  }
  const quedan = g.vertices.filter((v) => !salida.includes(v));
  if (!quedan.length) {
    foto(
      "fin",
      `Salieron los ${g.vertices.length}, y se restó una vez por arista: ${restadas}. Orden: ${salida.join(", ")}.`,
    );
    return pasos;
  }
  const ciclo = cicloEntre(g, quedan);
  foto(
    "atasco",
    `Nadie tiene grado 0, y ${quedan.length === 1 ? "queda uno" : `quedan ${quedan.length}`}: ${y(quedan)}. Cada uno espera a otro de ellos. Yendo hacia atrás se cae en un ciclo: ${ciclo.join(" → ")}.`,
    { ciclo },
  );
  return pasos;
}

export function trazarGrados(g: Grafo): PasoKahn[] {
  const pasos = trazarKahn(g);
  const libres = (k: number) => {
    let n = 0;
    for (let j = k + 1; pasos[j]?.fase === "resta"; j += 1)
      if (pasos[j]!.libera) n += 1;
    return n;
  };
  const sacas = pasos.flatMap((p, k) => (p.fase === "saca" ? [k] : []));
  const mayor = Math.max(0, ...sacas.map(libres));
  const k = sacas.find((j) => libres(j) === mayor);
  const copia = [...pasos];
  const ceros = pasos[0]!.listas.length;
  copia[0] = {
    ...copia[0]!,
    pregunta: {
      texto:
        "Mira las flechas. ¿Cuántos se pueden hacer ya, sin esperar a nadie?",
      opciones: [...new Set([0, 1, 2, 3, ceros])]
        .sort((a, b) => a - b)
        .map(String),
      respuesta: String(ceros),
      pista: "Busca los que no reciben ninguna flecha.",
    },
  };
  if (k !== undefined && mayor > 0) {
    const u = pasos[k]!.u!;
    const salen = listaDeAdyacencia(g).get(u)!.length;
    copia[k] = {
      ...copia[k]!,
      pregunta: {
        texto: `Sale ${u}. Cuando se borren sus flechas, ¿cuántos quedarán con grado 0?`,
        opciones: Array.from({ length: salen + 1 }, (_, n) => String(n)),
        respuesta: String(mayor),
        pista: `Mira el grado de quienes reciben una flecha de ${u}: solo llegan a 0 los que tienen 1.`,
      },
    };
  }
  return copia;
}

export interface PasoRonda {
  fase: "inicio" | "ronda" | "fin";
  enCurso: readonly string[];
  espera: readonly string[];
  hechas: readonly string[];
  rondas: readonly (readonly string[])[];
  personas: number;
  texto: string;
  pregunta?: Pregunta;
}

export function trazarRondas(g: Grafo, personas: number): PasoRonda[] {
  const ady = listaDeAdyacencia(g);
  const grado = gradosDe(g);
  const listas = g.vertices.filter((v) => !grado[v]);
  const hechas: string[] = [];
  const rondas: string[][] = [];
  const pasos: PasoRonda[] = [];
  const quien = personas === 1 ? "Una persona" : `${personas} personas`;
  const comun = { personas };
  pasos.push({
    ...comun,
    fase: "inicio",
    enCurso: [],
    espera: [...listas],
    hechas: [],
    rondas: [],
    texto: `${quien}, y cada tarea dura una ronda. Una tarea empieza cuando terminó todo lo que la precede.`,
  });
  while (listas.length) {
    const enCurso = listas.splice(0, personas);
    rondas.push(enCurso);
    pasos.push({
      ...comun,
      fase: "ronda",
      enCurso,
      espera: [...listas],
      hechas: [...hechas],
      rondas: rondas.map((r) => [...r]),
      texto: `Ronda ${rondas.length}: ${y(enCurso)}${enCurso.length > 1 ? " a la vez" : ""}.${
        listas.length
          ? ` ${y(listas)} ${listas.length === 1 ? "está lista" : "están listas"}, pero no hay más personas.`
          : ""
      }`,
    });
    hechas.push(...enCurso);
    for (const u of enCurso)
      for (const v of ady.get(u)!) {
        grado[v] = grado[v]! - 1;
        if (!grado[v]) listas.push(v);
      }
  }
  const cadena = cadenaMasLarga(g);
  pasos.push({
    ...comun,
    fase: "fin",
    enCurso: [],
    espera: [],
    hechas: [...hechas],
    rondas: rondas.map((r) => [...r]),
    texto: `${rondas.length} rondas. La cadena de dependencias más larga tiene ${cadena} tareas, y con más gente no baja de ${cadena}.`,
  });
  const opciones = [...new Set([cadena, rondas.length, g.vertices.length])]
    .sort((a, b) => a - b)
    .map(String);
  if (opciones.length > 1)
    pasos[0] = {
      ...pasos[0]!,
      pregunta: {
        texto: `Con ${personas === 1 ? "una persona" : `${personas} personas`}, ¿cuántas rondas tarda la obra?`,
        opciones,
        respuesta: String(rondas.length),
        pista:
          "Cuenta por columnas del dibujo, y recuerda que cada persona hace una tarea por ronda.",
      },
    };
  return pasos;
}

export type Objetivo = "minimo" | "maximo";

export interface PasoRelajar {
  fase: "inicio" | "procesa" | "salta" | "relaja" | "fin";
  orden: readonly string[];
  k: number;
  u?: string;
  v?: string;
  peso?: number;
  antes?: number | null;
  propuesto?: number;
  mejora?: boolean;
  dist: Readonly<Record<string, number | null>>;
  padre: Readonly<Record<string, string | null>>;
  relajadas: number;
  camino: readonly string[];
  correcta: boolean;
  texto: string;
  pregunta?: Pregunta;
}

export interface OpcionesRelajar {
  objetivo?: Objetivo;
  orden?: readonly string[];
  preguntar?: boolean;
}

const verDist = (d: number | null | undefined) =>
  d === null || d === undefined ? "nada" : conMenos(d);

const sumando = (w: number) => (w < 0 ? `(−${-w})` : String(w));

export function trazarRelajar(
  g: Grafo,
  s: string,
  opciones: OpcionesRelajar = {},
): PasoRelajar[] {
  const { objetivo = "minimo", preguntar = false } = opciones;
  const orden = opciones.orden ?? ordenPorDfs(g).orden!;
  const ady = listaDeAdyacencia(g);
  const dist: Record<string, number | null> = Object.fromEntries(
    g.vertices.map((v) => [v, null]),
  );
  const padre: Record<string, string | null> = Object.fromEntries(
    g.vertices.map((v) => [v, null]),
  );
  dist[s] = 0;
  const pasos: PasoRelajar[] = [];
  let relajadas = 0;
  const foto = (
    fase: PasoRelajar["fase"],
    k: number,
    texto: string,
    extra: Partial<PasoRelajar> = {},
  ) =>
    pasos.push({
      fase,
      orden,
      k,
      dist: { ...dist },
      padre: { ...padre },
      relajadas,
      camino: [],
      correcta: true,
      texto,
      ...extra,
    });

  foto(
    "inicio",
    -1,
    `Se procesará en este orden: ${orden.join(", ")}. Todo empieza sin distancia, salvo el origen: dist[${s}] = 0.`,
  );
  orden.forEach((u, k) => {
    const du = dist[u] ?? null;
    if (du === null) {
      foto(
        "salta",
        k,
        `${u} no tiene distancia: desde ${s} todavía no se llegó a él. Se salta, y sus flechas no empujan nada.`,
        { u },
      );
      return;
    }
    const vecinos = ady.get(u)!;
    foto(
      "procesa",
      k,
      vecinos.length
        ? `Turno de ${u}. Su distancia es ${conMenos(du)}, y ahora la empuja por sus flechas.`
        : `Turno de ${u}, con distancia ${conMenos(du)}. No tiene flechas que empujar.`,
      { u },
    );
    for (const v of vecinos) {
      const peso = aristaEntre(g, u, v)!.peso ?? 0;
      const propuesto = du + peso;
      const antes = dist[v] ?? null;
      const mejora =
        antes === null ||
        (objetivo === "minimo" ? propuesto < antes : propuesto > antes);
      if (mejora) {
        dist[v] = propuesto;
        padre[v] = u;
      }
      relajadas += 1;
      const cuenta = `${conMenos(du)} + ${sumando(peso)} = ${conMenos(propuesto)}`;
      foto(
        "relaja",
        k,
        antes === null
          ? `${u} → ${v}: ${cuenta}. ${v} no tenía nada, así que se queda con ${conMenos(propuesto)}.`
          : mejora
            ? `${u} → ${v}: ${cuenta}. Es ${objetivo === "minimo" ? "menos" : "más"} que ${conMenos(antes)}: dist[${v}] cambia.`
            : `${u} → ${v}: ${cuenta}. No ${objetivo === "minimo" ? "baja de" : "supera a"} ${conMenos(antes)}: dist[${v}] no cambia.`,
        { u, v, peso, antes, propuesto, mejora },
      );
    }
  });

  const real = opciones.orden
    ? ordenPorDfs(g).orden
      ? trazarRelajar(g, s, { objetivo }).at(-1)!.dist
      : dist
    : dist;
  const errado = g.vertices.find((v) => dist[v] !== real[v]);
  const alcanzados = orden.filter((v) => dist[v] !== null);
  const destino =
    objetivo === "minimo"
      ? alcanzados.at(-1)!
      : alcanzados.reduce((a, b) => (dist[b]! >= dist[a]! ? b : a));
  const camino = [destino];
  while (padre[camino[0]!]) camino.unshift(padre[camino[0]!]!);
  const costo = conMenos(dist[destino]!);
  foto(
    "fin",
    orden.length,
    errado !== undefined
      ? `dist[${errado}] quedó en ${verDist(dist[errado])}, y lo correcto es ${verDist(real[errado])}: un vértice tuvo su turno antes de que le llegara su distancia, y ya no empujó nada.`
      : objetivo === "minimo"
        ? `Listo: cada arista se relajó una vez como máximo. El camino mínimo a ${destino} es ${camino.join(", ")}, con costo ${costo}.`
        : `Listo: el camino más largo llega a ${destino} y suma ${costo}, por ${camino.join(", ")}. En un proyecto, esa cadena es la ruta crítica.`,
    { camino, correcta: errado === undefined },
  );
  if (!preguntar) return pasos;
  const baja = pasos.findIndex(
    (p) => p.fase === "relaja" && p.mejora && p.antes !== null,
  );
  const igual = pasos.findIndex(
    (p) => p.fase === "relaja" && p.mejora === false,
  );
  if (baja > 0) {
    const m = pasos[baja]!;
    pasos[baja - 1] = {
      ...pasos[baja - 1]!,
      pregunta: {
        texto: `${m.u} va a empujar por ${m.u} → ${m.v}, que pesa ${conMenos(m.peso!)}. ¿Cuánto valdrá dist[${m.v}]?`,
        opciones: [...new Set([m.propuesto!, m.antes!, m.peso!].map(conMenos))],
        respuesta: conMenos(m.propuesto!),
        pista: `Suma dist[${m.u}] y el peso, y ${objetivo === "minimo" ? "quédate con el menor" : "quédate con el mayor"}.`,
      },
    };
  }
  if (igual > 0) {
    const m = pasos[igual]!;
    pasos[igual - 1] = {
      ...pasos[igual - 1]!,
      pregunta: {
        texto: `dist[${m.v}] vale ${conMenos(m.antes!)}, y ${m.u} va a empujar por una arista de ${conMenos(m.peso!)}. ¿Cambia?`,
        opciones: ["Sí", "No"],
        respuesta: "No",
        pista: `Haz la cuenta: dist[${m.u}] + ${conMenos(m.peso!)}. Solo cambia si ${objetivo === "minimo" ? "baja" : "supera lo que había"}.`,
      },
    };
  }
  return pasos;
}
