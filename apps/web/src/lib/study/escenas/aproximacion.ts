import type { Arista, Grafo } from "./alg-grafo";
import type { PasoDeEscena } from "./alg-pregunta";

export const RED = "a-b, a-c, b-d, c-d, d-e, e-f, c-f";

const LIMITE = 2;

export const numero = (x: number) =>
  String(Math.round(x * 10 ** LIMITE) / 10 ** LIMITE).replace(".", ",");

const nombre = (x: Arista) => `${x.a}-${x.b}`;
const lista = (xs: readonly string[]) =>
  xs.length < 2
    ? (xs[0] ?? "")
    : `${xs.slice(0, -1).join(", ")} y ${xs.at(-1)!}`;
const conjunto = (xs: readonly string[]) => `{${xs.join(", ")}}`;

const cubre = (x: Arista, C: ReadonlySet<string>) => C.has(x.a) || C.has(x.b);

export const sinCubrir = (g: Grafo, C: Iterable<string>) => {
  const dentro = new Set(C);
  return g.aristas.filter((x) => !cubre(x, dentro));
};

export const esCobertura = (g: Grafo, C: Iterable<string>) =>
  sinCubrir(g, C).length === 0;

export const comparten = (x: Arista, y: Arista) =>
  x.a === y.a || x.a === y.b || x.b === y.a || x.b === y.b;

export const coincideEmparejamiento = (M: readonly Arista[]) =>
  M.every((x, i) => M.slice(i + 1).every((y) => !comparten(x, y)));

function* grupos<T>(xs: readonly T[], k: number, desde = 0): Generator<T[]> {
  if (k === 0) {
    yield [];
    return;
  }
  for (let i = desde; i <= xs.length - k; i += 1)
    for (const resto of grupos(xs, k - 1, i + 1)) yield [xs[i]!, ...resto];
}

const combinaciones = (n: number, k: number) => {
  let c = 1;
  for (let i = 0; i < k; i += 1) c = (c * (n - i)) / (i + 1);
  return Math.round(c);
};

export interface Optimo {
  vertices: readonly string[];
  probados: number;
  total: number;
}

export function coberturaOptima(g: Grafo): Optimo {
  const total = 2 ** g.vertices.length;
  let probados = 0;
  for (let k = 0; k <= g.vertices.length; k += 1)
    for (const grupo of grupos(g.vertices, k)) {
      probados += 1;
      if (esCobertura(g, grupo)) return { vertices: grupo, probados, total };
    }
  return { vertices: g.vertices, probados, total };
}

export function coberturaDoble(g: Grafo) {
  const C = new Set<string>();
  const M: Arista[] = [];
  for (const x of g.aristas) {
    if (cubre(x, C)) continue;
    C.add(x.a).add(x.b);
    M.push(x);
  }
  return { C: [...C].sort(), M };
}

function gradosDe(g: Grafo, C: ReadonlySet<string> = new Set()) {
  const grados: Record<string, number> = Object.fromEntries(
    g.vertices.map((v) => [v, 0]),
  );
  for (const x of g.aristas) {
    if (cubre(x, C)) continue;
    grados[x.a]! += 1;
    grados[x.b]! += 1;
  }
  return grados;
}

function elegirVoraz(g: Grafo, grados: Readonly<Record<string, number>>) {
  return g.vertices.reduce((mejor, v) =>
    grados[v]! > grados[mejor]! ? v : mejor,
  );
}

export function coberturaVoraz(g: Grafo): string[] {
  const vecinos = new Map(g.vertices.map((v) => [v, [] as string[]]));
  for (const x of g.aristas) {
    vecinos.get(x.a)!.push(x.b);
    vecinos.get(x.b)!.push(x.a);
  }
  const grados = gradosDe(g);
  const C: string[] = [];
  const dentro = new Set<string>();
  for (;;) {
    const v = elegirVoraz(g, grados);
    if (!grados[v]) return C;
    C.push(v);
    dentro.add(v);
    grados[v] = 0;
    for (const w of vecinos.get(v)!) if (!dentro.has(w)) grados[w]! -= 1;
  }
}

export interface PasoTodos extends PasoDeEscena {
  n: number;
  celdas: number;
  probados: number;
  total: number;
  hallada: boolean;
  optimo?: readonly string[] | undefined;
  cifras: number;
  totalTexto: string;
}

const miles = (x: bigint) => x.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ".");

const cuenta = (n: number) => {
  const total = 2n ** BigInt(n);
  const cifras = total.toString().length;
  return {
    n,
    cifras,
    totalTexto: cifras > 9 ? `${cifras} cifras` : miles(total),
  };
};

export function trazarTodos(g: Grafo): PasoTodos[] {
  const n = g.vertices.length;
  const opt = coberturaOptima(g);
  const base = {
    ...cuenta(n),
    celdas: opt.total,
    total: opt.total,
    probados: 0,
    hallada: false,
  };
  const pasos: PasoTodos[] = [
    {
      ...base,
      texto: `Cada casilla es un grupo de routers. Con ${n} routers hay ${opt.total}: cada router está o no está, ${n} veces. Hay que mirar los grupos, de menor a mayor.`,
    },
  ];
  let probados = 0;
  for (let k = 0; k < opt.vertices.length; k += 1) {
    const c = combinaciones(n, k);
    probados += c;
    pasos.push({
      ...base,
      probados,
      texto:
        k === 0
          ? "El grupo vacío no toca ningún enlace."
          : `Grupos de ${k}: hay ${c}, y ninguno toca todos los enlaces.`,
    });
  }
  const k = opt.vertices.length;
  pasos.push({
    ...base,
    probados: opt.probados,
    hallada: true,
    optimo: opt.vertices,
    texto: `De los grupos de ${k}, ${conjunto(opt.vertices)} sí toca todos. Como ninguno menor sirvió, el mínimo es ${k}. Costó mirar ${opt.probados} grupos.`,
  });
  const fin = { ...base, probados: opt.probados, hallada: true };
  pasos.push({
    ...fin,
    optimo: opt.vertices,
    texto: "Sí: cada router más multiplica las casillas por dos.",
    pregunta: {
      texto: `Agregas un router a la red. ¿Cuántos grupos hay ahora?`,
      opciones: [`${opt.total + 1}`, `${opt.total + n}`, `${opt.total * 2}`],
      respuesta: `${opt.total * 2}`,
      pista:
        "Cada grupo que ya tenías aparece dos veces: sin el router nuevo y con él.",
    },
  });
  pasos.push({
    ...fin,
    ...cuenta(n + 1),
    celdas: opt.total * 2,
    optimo: opt.vertices,
    texto: `Con ${n + 1} routers, ${opt.total * 2} grupos: las casillas nuevas son los mismos grupos, ahora con el router nuevo.`,
  });
  pasos.push({
    ...fin,
    ...cuenta(30),
    celdas: opt.total * 2,
    optimo: opt.vertices,
    texto:
      "Con 30 routers, unos mil millones. Una máquina aún puede, pero ya no caben en ninguna pantalla.",
  });
  pasos.push({
    ...fin,
    ...cuenta(300),
    celdas: opt.total * 2,
    optimo: opt.vertices,
    texto:
      "Con 300 routers, un número de 91 cifras. Ninguna máquina alcanza, y nadie conoce un método polinómico para este problema.",
  });
  return pasos;
}

export type FaseRed =
  | "libre"
  | "revela"
  | "inicio"
  | "mira"
  | "agrega"
  | "salta"
  | "elige"
  | "compara"
  | "fin"
  | "elegidas"
  | "obliga"
  | "cota"
  | "doble"
  | "junta"
  | "valida"
  | "razon";

export interface PasoRed extends PasoDeEscena {
  fase: FaseRed;
  C: readonly string[];
  M: readonly Arista[];
  arista?: Arista | undefined;
  foco?: string | undefined;
  grados?: Readonly<Record<string, number>> | undefined;
  optimo?: readonly string[] | undefined;
  cota?: number | undefined;
  doble?: number | undefined;
}

export const pasosLibres = (g: Grafo): PasoRed[] => [
  { fase: "libre", C: [], M: [], texto: "" },
  {
    fase: "revela",
    C: [],
    M: [],
    optimo: coberturaOptima(g).vertices,
    texto: "",
  },
];

const preguntaArista = (cubierta: boolean, x: Arista) => ({
  texto: `Mira ${nombre(x)}. ¿Qué hace el bucle?`,
  opciones: ["La salta", "Mete sus dos extremos"],
  respuesta: cubierta ? "La salta" : "Mete sus dos extremos",
  pista: cubierta
    ? `Un extremo de ${nombre(x)} ya está en C: esa arista ya está cubierta.`
    : `Ni ${x.a} ni ${x.b} están en C: nadie cubre esta arista.`,
});

export function trazarDoble(g: Grafo): PasoRed[] {
  const C = new Set<string>();
  const M: Arista[] = [];
  const foto = () => ({ C: [...C], M: [...M] });
  const pasos: PasoRed[] = [
    {
      fase: "inicio",
      ...foto(),
      texto:
        "C empieza vacío. El bucle mira las aristas en el orden en que están escritas.",
    },
  ];
  const dentro = new Set<string>();
  const cubiertaAlMirar = g.aristas.map((x) => {
    const ya = cubre(x, dentro);
    if (!ya) dentro.add(x.a).add(x.b);
    return ya;
  });
  const salto = cubiertaAlMirar.indexOf(true);
  const preguntar =
    salto < 0
      ? [g.aristas.length - 1]
      : [salto, cubiertaAlMirar.indexOf(false, salto + 1)];
  g.aristas.forEach((x, k) => {
    const ya = cubre(x, C);
    if (preguntar.includes(k))
      pasos.push({
        fase: "mira",
        ...foto(),
        arista: x,
        texto: `Mira ${nombre(x)}.`,
        pregunta: preguntaArista(ya, x),
      });
    if (ya) {
      pasos.push({
        fase: "salta",
        ...foto(),
        arista: x,
        texto: `${nombre(x)} ya está cubierta por ${C.has(x.a) ? x.a : x.b}: no hace nada.`,
      });
      return;
    }
    C.add(x.a).add(x.b);
    M.push(x);
    pasos.push({
      fase: "agrega",
      ...foto(),
      arista: x,
      texto: `Nadie cubre ${nombre(x)}: entran ${x.a} y ${x.b}, los dos. C tiene ${C.size}.`,
    });
  });
  const opt = coberturaOptima(g).vertices;
  pasos.push({
    fase: "fin",
    ...foto(),
    optimo: opt,
    texto: `Devuelve ${C.size} vértices. Probando todos los grupos, el óptimo es ${opt.length}: ${conjunto(opt)}. La razón medida es ${C.size} / ${opt.length} = ${numero(C.size / opt.length)}.`,
  });
  return pasos;
}

export function trazarPruebaCobertura(g: Grafo): PasoRed[] {
  const { C, M } = coberturaDoble(g);
  const opt = coberturaOptima(g).vertices;
  const base = { C, M };
  const nombres = lista(M.map(nombre));
  const pasos: PasoRed[] = [
    {
      fase: "elegidas",
      ...base,
      texto: `Las aristas gruesas son las que el algoritmo eligió de verdad: ${nombres}. Llámalas M.`,
    },
    {
      fase: "elegidas",
      ...base,
      texto:
        "No pueden: si una arista compartiera un vértice con una ya elegida, ese vértice ya estaría en C y el bucle la habría saltado. Unas aristas sin vértices comunes forman un emparejamiento.",
      pregunta: {
        texto: "¿Pueden dos aristas de M compartir un vértice?",
        opciones: ["Sí", "No"],
        respuesta: "No",
        pista:
          "Piensa qué hace el bucle con una arista que toca algo que ya está en C.",
      },
    },
  ];
  M.forEach((x, k) => {
    const foco = opt.find((v) => v === x.a || v === x.b)!;
    pasos.push({
      fase: "obliga",
      ...base,
      arista: x,
      foco,
      optimo: opt,
      cota: k + 1,
      texto: `Toda cobertura debe tocar ${nombre(x)}. La mejor, ${conjunto(opt)}, la toca con ${foco}, y ${foco} no sirve para ninguna otra arista de M.`,
    });
  });
  const m = M.length;
  pasos.push(
    {
      fase: "cota",
      ...base,
      optimo: opt,
      cota: m,
      texto: `Un vértice no toca dos aristas de M, así que toda cobertura gasta al menos ${m}. OPT ≥ |M| = ${m}: las barras significan «cuántos tiene». Esto vale sin haber calculado OPT.`,
    },
    {
      fase: "doble",
      ...base,
      optimo: opt,
      cota: m,
      texto: `El algoritmo mete dos vértices por cada arista de M: |C| = 2 × |M| = ${C.length}.`,
    },
    {
      fase: "junta",
      ...base,
      optimo: opt,
      cota: m,
      texto: `Se juntan las dos líneas: |C| = 2 × |M| ≤ 2 × OPT. Al meter los dos extremos, cada vértice extra paga una arista que seguro obliga al óptimo a gastar uno.`,
    },
    {
      fase: "valida",
      ...base,
      optimo: opt,
      cota: m,
      texto:
        "Falta ver que C sirve. Cuando el bucle mira una arista, o ya estaba cubierta o la cubre en ese momento: al terminar ninguna queda sin cubrir.",
    },
    {
      fase: "razon",
      ...base,
      optimo: opt,
      cota: m,
      texto: `Medido aquí: ${C.length} frente a ${opt.length}, razón ${numero(C.length / opt.length)}. Nunca pasará de 2. Cambia el grafo y compruébalo.`,
    },
  );
  return pasos;
}

export function trazarVoraz(g: Grafo): PasoRed[] {
  const C: string[] = [];
  const dentro = new Set<string>();
  const doble = coberturaDoble(g).C.length;
  const base = { M: [] as Arista[], doble };
  const pasos: PasoRed[] = [
    {
      fase: "inicio",
      ...base,
      C: [],
      grados: gradosDe(g),
      texto:
        "El número junto a cada vértice es su grado: cuántas aristas sin cubrir toca. La idea natural es elegir siempre el mayor. Si empatan, el primero.",
    },
  ];
  for (let vuelta = 0; ; vuelta += 1) {
    const grados = gradosDe(g, dentro);
    const v = elegirVoraz(g, grados);
    const cuantas = grados[v]!;
    if (!cuantas) break;
    if (vuelta === 0)
      pasos.push({
        fase: "mira",
        ...base,
        C: [],
        grados,
        texto: "Mira el vértice de mayor grado.",
        pregunta: {
          texto: "¿Cuántas aristas cubre de un golpe su primera elección?",
          opciones: [cuantas - 1, cuantas, cuantas + 1]
            .filter((x) => x > 0)
            .map(String),
          respuesta: String(cuantas),
          pista:
            "Busca el número más alto de los que ves junto a los vértices.",
        },
      });
    C.push(v);
    dentro.add(v);
    pasos.push({
      fase: "elige",
      ...base,
      C: [...C],
      foco: v,
      grados: gradosDe(g, dentro),
      texto: `Elige ${v}: cubre ${cuantas} ${cuantas === 1 ? "arista" : "aristas"} de un golpe. Los grados bajan.`,
    });
  }
  const opt = coberturaOptima(g).vertices;
  const gana =
    C.length < doble
      ? "La voraz"
      : C.length > doble
        ? "La de factor 2"
        : "Empatan";
  pasos.push({
    fase: "compara",
    ...base,
    C: [...C],
    grados: gradosDe(g, dentro),
    texto: `La voraz terminó con ${C.length}.`,
    pregunta: {
      texto:
        "La de factor 2 metió sus vértices en esta misma red. ¿Cuál usó menos?",
      opciones: ["La voraz", "La de factor 2", "Empatan"],
      respuesta: gana,
      pista: `La de factor 2 devuelve ${doble} vértices aquí.`,
    },
  });
  pasos.push({
    fase: "fin",
    ...base,
    C: [...C],
    optimo: opt,
    grados: gradosDe(g, dentro),
    texto:
      C.length === opt.length
        ? `La voraz llega al óptimo, ${opt.length}, y parece mejor que la otra. Solo esta entrada lo dice: nada promete que siempre sea así.`
        : `La voraz usa ${C.length} y el óptimo ${opt.length}. Y aquí no promete nada: solo se puede medir.`,
  });
  return pasos;
}

export interface VerticeDerecha {
  id: string;
  grado: number;
  vecinos: readonly string[];
}

export interface FamiliaTrampa {
  k: number;
  izquierda: readonly string[];
  derecha: readonly VerticeDerecha[];
  grafo: Grafo;
}

export function familiaTrampa(k: number): FamiliaTrampa {
  const izquierda = Array.from({ length: k }, (_, i) => `L${i}`);
  const derecha: VerticeDerecha[] = [];
  for (let j = k; j >= 2; j -= 1)
    for (let g = 0; g < Math.floor(k / j); g += 1)
      derecha.push({
        id: `R${derecha.length}`,
        grado: j,
        vecinos: izquierda.slice(g * j, (g + 1) * j),
      });
  return {
    k,
    izquierda,
    derecha,
    grafo: {
      vertices: [...izquierda, ...derecha.map((d) => d.id)],
      aristas: derecha.flatMap((d) =>
        d.vecinos.map((l) => ({ a: d.id, b: l })),
      ),
      dirigido: false,
    },
  };
}

export function optimoBipartito(f: FamiliaTrampa): number {
  const vecinos = new Map(f.izquierda.map((l) => [l, [] as string[]]));
  for (const d of f.derecha)
    for (const l of d.vecinos) vecinos.get(l)!.push(d.id);
  const pareja = new Map<string, string>();
  const aumentar = (l: string, vistos: Set<string>): boolean => {
    for (const r of vecinos.get(l)!) {
      if (vistos.has(r)) continue;
      vistos.add(r);
      const otra = pareja.get(r);
      if (otra === undefined || aumentar(otra, vistos)) {
        pareja.set(r, l);
        return true;
      }
    }
    return false;
  };
  return f.izquierda.filter((l) => aumentar(l, new Set())).length;
}

export interface PasoTrampa extends PasoDeEscena {
  fase: "inicio" | "mira" | "elige" | "fin";
  grados: Readonly<Record<string, number>>;
  elegidos: readonly string[];
  foco?: string | undefined;
  cubiertas: number;
  total: number;
  opt?: number | undefined;
}

export function trazarTrampa(k: number): PasoTrampa[] {
  const f = familiaTrampa(k);
  const g = f.grafo;
  const total = g.aristas.length;
  const dentro = new Set<string>();
  const foto = () => ({
    grados: gradosDe(g, dentro),
    elegidos: [...dentro],
    cubiertas: total - sinCubrir(g, dentro).length,
    total,
  });
  const primero = f.derecha[0]!.grado;
  const pasos: PasoTrampa[] = [
    {
      fase: "inicio",
      ...foto(),
      texto: `A la izquierda, ${k} vértices. A la derecha, grupos que los tocan: ${f.derecha.length} vértices. Cada círculo muestra sus aristas sin cubrir. Toda arista toca la izquierda.`,
    },
    {
      fase: "mira",
      ...foto(),
      texto: "Mira los grados de los dos lados.",
      pregunta: {
        texto: "¿De qué lado es el primer vértice que elige la voraz?",
        opciones: ["Izquierda", "Derecha"],
        respuesta: "Derecha",
        pista: `Compara el mayor número de cada columna: a la derecha hay un ${primero}.`,
      },
    },
  ];
  for (;;) {
    const grados = gradosDe(g, dentro);
    const v = elegirVoraz(g, grados);
    const cuantas = grados[v]!;
    if (!cuantas) break;
    dentro.add(v);
    const hecho = foto();
    const izquierda = Math.max(...f.izquierda.map((l) => hecho.grados[l]!));
    pasos.push({
      fase: "elige",
      ...hecho,
      foco: v,
      texto: `Elección ${dentro.size}: un vértice de grado ${cuantas}, a la derecha. Sus vecinos pierden una arista: en la izquierda el mayor grado queda en ${izquierda}.`,
    });
  }
  const opt = optimoBipartito(f);
  pasos.push({
    fase: "fin",
    ...foto(),
    opt,
    texto:
      dentro.size === opt
        ? `La voraz usa ${dentro.size} y el óptimo también: con k = ${k} la trampa aún no muerde. Sube k.`
        : `La voraz gastó ${dentro.size}: toda la derecha. El óptimo son los ${opt} de la izquierda. Razón ${numero(dentro.size / opt)}.`,
  });
  return pasos;
}

export interface FilaTrampa {
  k: number;
  voraz: number;
  doble: number;
  opt: number;
  razon: number;
  suma: number;
}

export function medirTrampa(ks: readonly number[]): FilaTrampa[] {
  return ks.map((k) => {
    const f = familiaTrampa(k);
    const voraz = coberturaVoraz(f.grafo).length;
    const opt = optimoBipartito(f);
    let suma = 0;
    for (let j = 2; j <= k; j += 1) suma += k / j;
    return {
      k,
      voraz,
      doble: coberturaDoble(f.grafo).C.length,
      opt,
      razon: voraz / opt,
      suma,
    };
  });
}

const MARCAS_K = [6, 8, 12, 16, 24, 32, 48, 64, 96, 128, 192, 256];

export interface PasoTecho extends PasoDeEscena {
  filas: readonly FilaTrampa[];
  hasta: number;
}

export function trazarTecho(kMax: number): PasoTecho[] {
  const ks = [...new Set([...MARCAS_K.filter((k) => k < kMax), kMax])];
  const filas = medirTrampa(ks);
  return filas.map((f, k) => {
    const sigue = filas[k + 1];
    const cruza = f.razon <= 2 && sigue !== undefined && sigue.razon > 2;
    return {
      filas,
      hasta: k + 1,
      texto: `Con k = ${f.k}: la voraz usa ${f.voraz}, el óptimo ${f.opt}. Razón ${numero(f.razon)}.${
        sigue
          ? ""
          : " La curva no se aplana hacia ningún número: sube con el logaritmo de k, sin techo."
      }`,
      pregunta: cruza
        ? {
            texto: "Sube k otra vez. ¿La razón de la voraz pasa de 2?",
            opciones: ["Se queda por debajo", "Pasa de 2"],
            respuesta: "Pasa de 2",
            pista:
              "Nada detiene a esta curva: cada tamaño de la familia agrega grupos a la derecha.",
          }
        : undefined,
    };
  });
}

export const garantia = (m: number) => 2 - 1 / m;

const sumar = (xs: readonly number[]) => xs.reduce((s, x) => s + x, 0);

export function repartirTareas(tareas: readonly number[], m: number) {
  const cargas = new Array<number>(m).fill(0);
  const reparto = tareas.map((t) => {
    const s = cargas.indexOf(Math.min(...cargas));
    cargas[s]! += t;
    return s;
  });
  return { reparto, cargas };
}

export function repartoOptimo(tareas: readonly number[], m: number) {
  const orden = tareas.map((_, i) => i).sort((a, b) => tareas[b]! - tareas[a]!);
  const inicio = repartirTareas(tareas, m);
  let mejor = Math.max(...inicio.cargas);
  let reparto = inicio.reparto;
  const piso = Math.max(Math.ceil(sumar(tareas) / m), ...tareas);
  const cargas = new Array<number>(m).fill(0);
  const actual = new Array<number>(tareas.length).fill(0);
  const buscar = (k: number) => {
    if (mejor === piso) return;
    if (k === orden.length) {
      mejor = Math.max(...cargas);
      reparto = [...actual];
      return;
    }
    const tarea = orden[k]!;
    const vistas = new Set<number>();
    for (let s = 0; s < m; s += 1) {
      if (vistas.has(cargas[s]!)) continue;
      vistas.add(cargas[s]!);
      if (cargas[s]! + tareas[tarea]! >= mejor) continue;
      cargas[s]! += tareas[tarea]!;
      actual[tarea] = s;
      buscar(k + 1);
      cargas[s]! -= tareas[tarea]!;
    }
  };
  buscar(0);
  return { makespan: mejor, reparto };
}

export type FaseReparto =
  | "inicio"
  | "mira"
  | "coloca"
  | "fin"
  | "optimo"
  | "larga"
  | "promedio"
  | "manda"
  | "ultima"
  | "momento"
  | "todos"
  | "resta"
  | "suma"
  | "cotas"
  | "factor";

export interface PasoReparto extends PasoDeEscena {
  fase: FaseReparto;
  tareas: readonly number[];
  m: number;
  reparto: readonly number[];
  colocadas: number;
  cargas: readonly number[];
  marcada?: number | undefined;
  nivel?: number | undefined;
  opt?: number | undefined;
  larga?: number | undefined;
  promedio?: number | undefined;
  makespan?: number | undefined;
}

const cargasDe = (
  tareas: readonly number[],
  reparto: readonly number[],
  m: number,
  colocadas: number,
) => {
  const cargas = new Array<number>(m).fill(0);
  for (let i = 0; i < colocadas; i += 1) cargas[reparto[i]!]! += tareas[i]!;
  return cargas;
};

const opcionesCarga = (x: number) =>
  [x - 1, x, x + 1].filter((v) => v > 0).map(String);

export function trazarRepartir(tareas: readonly number[], m: number) {
  const { reparto, cargas } = repartirTareas(tareas, m);
  const n = tareas.length;
  const opt = repartoOptimo(tareas, m);
  const mk = Math.max(...cargas);
  const base = { tareas, m, reparto };
  const foto = (colocadas: number) => ({
    ...base,
    colocadas,
    cargas: cargasDe(tareas, reparto, m, colocadas),
  });
  const pasos: PasoReparto[] = [
    {
      fase: "inicio",
      ...foto(0),
      texto: `${m} servidores vacíos y ${n} tareas en fila. Cada tarea va al servidor con menor carga; si empatan, al de número menor.`,
    },
  ];
  const desigual = reparto.findIndex((_, i) => {
    const c = cargasDe(tareas, reparto, m, i);
    return Math.min(...c) !== Math.max(...c);
  });
  tareas.forEach((t, i) => {
    const antes = foto(i);
    const s = reparto[i]!;
    if (i === desigual)
      pasos.push({
        fase: "mira",
        ...antes,
        marcada: i,
        texto: `Llega una tarea de ${t}.`,
        pregunta: {
          texto: `Llega una tarea de ${t}. ¿A qué servidor va?`,
          opciones: Array.from({ length: m }, (_, k) => `Servidor ${k}`),
          respuesta: `Servidor ${s}`,
          pista: "Busca la columna más baja; si empatan, la de número menor.",
        },
      });
    else if (i === n - 1)
      pasos.push({
        fase: "mira",
        ...antes,
        marcada: i,
        texto: `Llega la última tarea, de ${t}.`,
        pregunta: {
          texto: `Llega la última tarea, de ${t}. ¿En cuánto acaba el servidor más cargado?`,
          opciones: opcionesCarga(mk),
          respuesta: String(mk),
          pista: `Súmale ${t} a la columna más baja y compara con las demás.`,
        },
      });
    pasos.push({
      fase: "coloca",
      ...foto(i + 1),
      marcada: i,
      texto: `La tarea de ${t} va al servidor ${s}, que tenía ${antes.cargas[s]!}. Ahora tiene ${antes.cargas[s]! + t}.`,
    });
  });
  pasos.push({
    fase: "fin",
    ...foto(n),
    makespan: mk,
    texto: `Se acabó la fila. El servidor más cargado termina en ${mk}: ese tiempo es el makespan.`,
  });
  const g = garantia(m);
  pasos.push({
    fase: "optimo",
    tareas,
    m,
    reparto: opt.reparto,
    colocadas: n,
    cargas: cargasDe(tareas, opt.reparto, m, n),
    opt: opt.makespan,
    makespan: mk,
    texto:
      mk === opt.makespan
        ? `La búsqueda exacta tampoco baja de ${mk}: aquí la regla acertó. La garantía es ${numero(g)}.`
        : `La búsqueda exacta reparte así: ${opt.makespan}. Razón medida: ${mk} / ${opt.makespan} = ${numero(mk / opt.makespan)}, dentro de la garantía de ${numero(g)}.`,
  });
  return pasos;
}

export function trazarCotas(tareas: readonly number[], m: number) {
  const { reparto, cargas } = repartirTareas(tareas, m);
  const n = tareas.length;
  const opt = repartoOptimo(tareas, m);
  const mk = Math.max(...cargas);
  const larga = Math.max(...tareas);
  const suma = sumar(tareas);
  const promedio = suma / m;
  const base = { tareas, m, reparto, colocadas: n, cargas, makespan: mk };
  const pasos: PasoReparto[] = [
    {
      fase: "fin",
      ...base,
      texto: `La regla terminó en ${mk}. ¿Es mucho o poco? Sin saber OPT, hacen falta números que seguro no lo superan.`,
    },
    {
      fase: "larga",
      ...base,
      nivel: larga,
      larga,
      marcada: tareas.indexOf(larga),
      texto: `Primera cota: esta tarea no se parte. Nadie termina antes que ella, así que OPT ≥ ${larga}.`,
    },
    {
      fase: "promedio",
      ...base,
      nivel: promedio,
      larga,
      promedio,
      texto: `Segunda cota: las tareas suman ${suma}, y entre ${m} servidores tocan a ${numero(promedio)}. El más cargado no puede quedar por debajo del promedio: OPT ≥ ${numero(promedio)}.`,
    },
  ];
  const mayor = Math.max(larga, promedio);
  const textoLarga = `La tarea más larga: ${numero(larga)}`;
  const textoPromedio = `El promedio: ${numero(promedio)}`;
  if (larga !== promedio)
    pasos.push({
      fase: "manda",
      ...base,
      nivel: mayor,
      larga,
      promedio,
      texto: `Las dos son ciertas a la vez, así que OPT ≥ ${numero(mayor)}.`,
      pregunta: {
        texto: "¿Cuál de las dos dice más sobre OPT?",
        opciones: [textoLarga, textoPromedio],
        respuesta: larga > promedio ? textoLarga : textoPromedio,
        pista: "Una cota más alta deja menos lugar: gana la mayor.",
      },
    });
  pasos.push({
    fase: "optimo",
    tareas,
    m,
    reparto: opt.reparto,
    colocadas: n,
    cargas: cargasDe(tareas, opt.reparto, m, n),
    nivel: opt.makespan,
    opt: opt.makespan,
    larga,
    promedio,
    makespan: mk,
    texto:
      opt.makespan === Math.ceil(mayor - 1e-9)
        ? `La búsqueda exacta da ${opt.makespan}: la cota llegó justo al óptimo, sin buscar.`
        : `La búsqueda exacta da ${opt.makespan}: la cota se quedó abajo, pero no lo superó.`,
  });
  return pasos;
}

export function trazarPruebaReparto(tareas: readonly number[], m: number) {
  const { reparto, cargas } = repartirTareas(tareas, m);
  const n = tareas.length;
  const mk = Math.max(...cargas);
  const servidor = cargas.indexOf(mk);
  const marcada = reparto.lastIndexOf(servidor);
  const t = tareas[marcada]!;
  const L = mk - t;
  const suma = sumar(tareas);
  const opt = repartoOptimo(tareas, m).makespan;
  const g = garantia(m);
  const larga = Math.max(...tareas);
  const promedio = suma / m;
  const final = { tareas, m, reparto, colocadas: n, cargas, makespan: mk };
  const momento = {
    ...final,
    colocadas: marcada,
    cargas: cargasDe(tareas, reparto, m, marcada),
    marcada,
    nivel: L,
  };
  const pasos: PasoReparto[] = [
    {
      fase: "ultima",
      ...final,
      marcada,
      texto: `El más cargado es el servidor ${servidor}, con ${mk}. Sea t su última tarea, aquí ${t}, y L su carga justo antes de recibirla, aquí ${L}.`,
    },
    {
      fase: "momento",
      ...momento,
      texto: `Vuelve al momento en que llegó t.`,
      pregunta: {
        texto: `Cuando llegó t, ¿podía algún servidor tener menos de ${L}?`,
        opciones: ["Sí", "No"],
        respuesta: "No",
        pista: `t fue al servidor con menor carga, y ese tenía ${L}.`,
      },
    },
    {
      fase: "todos",
      ...momento,
      texto: `Como se eligió el de menor carga, todos llegaban al menos a L = ${L}: la línea no deja a nadie por debajo.`,
    },
    {
      fase: "resta",
      ...momento,
      texto: `${m} servidores con al menos ${L} son ${m * L} de trabajo, y sin contar t todo suma ${suma - t}. L es como mucho el promedio: L ≤ (suma − t) / m = ${numero((suma - t) / m)}.`,
    },
    {
      fase: "suma",
      ...final,
      marcada,
      nivel: mk,
      texto: `El makespan es L + t. Con esa línea queda L + t ≤ suma / m + t × (1 − 1/m), que aquí es ${numero(promedio + t * (1 - 1 / m))}.`,
    },
    {
      fase: "cotas",
      ...final,
      larga,
      promedio,
      opt,
      texto: `Y aquí entran las dos cotas, una por sumando: suma / m ≤ OPT y t ≤ OPT. El total queda L + t ≤ OPT + OPT × (1 − 1/m).`,
    },
    {
      fase: "factor",
      ...final,
      larga,
      promedio,
      opt,
      texto: `El factor es 2 − 1/m: con ${m} servidores, ${numero(g)}. Medido aquí: ${mk} / ${opt} = ${numero(mk / opt)}. Prueba otra lista: no lo pasará.`,
    },
  ];
  return pasos;
}
