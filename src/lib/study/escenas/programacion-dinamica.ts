import type { PasoDeEscena, Pregunta } from "./alg-pregunta";

export type Camino = readonly number[];

const miles = (v: number) => v.toLocaleString("es");

export function contarEscalera(n: number, guardar: boolean) {
  const memo = new Map<number, number>();
  const vistos = new Set<number>();
  let llamadas = 0;
  const e = (k: number): number => {
    llamadas += 1;
    vistos.add(k);
    if (k <= 1) return 1;
    const guardado = guardar ? memo.get(k) : undefined;
    if (guardado !== undefined) return guardado;
    const r = e(k - 1) + e(k - 2);
    if (guardar) memo.set(k, r);
    return r;
  };
  const resultado = e(n);
  return { resultado, llamadas, distintos: vistos.size };
}

export function caminosHasta(n: number): Camino[] {
  const todos: Camino[] = [];
  const ir = (p: number, camino: Camino) => {
    if (p === n) {
      todos.push(camino);
      return;
    }
    ir(p + 1, [...camino, 1]);
    if (p + 2 <= n) ir(p + 2, [...camino, 2]);
  };
  ir(0, []);
  return todos;
}

export interface PasoSaltos extends PasoDeEscena {
  n: number;
  linea: string;
  peldano: number;
  camino: Camino;
  hallados: readonly Camino[];
  rotulos: Readonly<Record<number, number>>;
  desde1?: readonly Camino[];
  desde2?: readonly Camino[];
  origenes?: readonly number[];
  veces: readonly number[];
  lecturas: readonly number[];
  notas: readonly (number | undefined)[];
  llamadas: number;
}

const vacioSaltos = (n: number) => ({
  n,
  peldano: 0,
  camino: [] as Camino,
  hallados: [] as readonly Camino[],
  rotulos: {},
  veces: Array<number>(n + 1).fill(0),
  lecturas: Array<number>(n + 1).fill(0),
  notas: Array<number | undefined>(n + 1).fill(undefined),
  llamadas: 0,
});

export function trazarContar(n: number): PasoSaltos[] {
  const pasos: PasoSaltos[] = [];
  const hallados: Camino[] = [];
  const foto = (linea: string, p: number, camino: Camino, texto: string) =>
    pasos.push({
      ...vacioSaltos(n),
      linea,
      peldano: p,
      camino,
      hallados: [...hallados],
      texto,
    });
  const ir = (p: number, camino: Camino, atras: boolean) => {
    if (p === n) {
      hallados.push(camino);
      foto(
        "anota",
        p,
        camino,
        `Arriba: ${camino.join(" + ")}. Con esta, ${hallados.length} ${hallados.length === 1 ? "manera" : "maneras"}.`,
      );
      return;
    }
    if (camino.length > 0)
      foto(
        atras ? "dos" : "uno",
        p,
        camino,
        atras
          ? `Vuelves al peldaño ${p - 2} y pruebas el salto de 2: caes en el ${p}.`
          : `Salto de 1: estás en el peldaño ${p}.`,
      );
    ir(p + 1, [...camino, 1], false);
    if (p + 2 <= n) ir(p + 2, [...camino, 2], true);
  };
  foto(
    "inicio",
    0,
    [],
    `Sales del suelo, el peldaño 0. Para no olvidar ninguna manera, siempre pruebas primero el salto de 1.`,
  );
  ir(0, [], false);
  const total = hallados.length;
  foto(
    "fin",
    n,
    hallados.at(-1)!,
    `No quedan saltos por probar: ${total} ${total === 1 ? "manera" : "maneras"} de subir ${n} ${n === 1 ? "peldaño" : "peldaños"}.`,
  );
  return pasos;
}

export function trazarUltimo(n: number): PasoSaltos[] {
  const todos = caminosHasta(n);
  const uno = todos.filter((c) => c.at(-1) === 1);
  const dos = todos.filter((c) => c.at(-1) === 2);
  const base = { ...vacioSaltos(n), peldano: n };
  const opciones = [
    ...new Set([dos.length, uno.length, dos.length + 1, todos.length]),
  ]
    .sort((a, b) => a - b)
    .map(String);
  return [
    {
      ...base,
      linea: "suma",
      desde1: [],
      desde2: [],
      origenes: [n - 1, n - 2],
      texto: `Mira solo el final. Para pisar el peldaño ${n}, el último salto fue de 1, desde el ${n - 1}, o de 2, desde el ${n - 2}. No hay otra.`,
    },
    {
      ...base,
      linea: "suma",
      peldano: n,
      camino: uno[0]!,
      desde1: uno,
      desde2: [],
      origenes: [n - 1],
      rotulos: { [n - 1]: uno.length },
      texto: `Estas ${uno.length} acaban con salto de 1. Quítale ese salto a cada una: quedan justo las maneras de llegar al ${n - 1}, sin que falte ni sobre ninguna.`,
    },
    {
      ...base,
      linea: "suma",
      desde1: uno,
      desde2: [],
      origenes: [n - 1, n - 2],
      rotulos: { [n - 1]: uno.length },
      texto: `Eso es: las maneras de llegar al ${n - 2}, más un salto. Sigue para verlas.`,
      pregunta: {
        texto: `¿Cuántas maneras acaban con salto de 2, desde el peldaño ${n - 2}?`,
        opciones,
        respuesta: String(dos.length),
        pista: `Quítale el último salto: son las maneras de llegar al peldaño ${n - 2}. Súbelo a mano si hace falta.`,
      },
    },
    {
      ...base,
      linea: "suma",
      camino: dos[0]!,
      desde1: uno,
      desde2: dos,
      origenes: [n - 2],
      rotulos: { [n - 1]: uno.length, [n - 2]: dos.length },
      texto: `Las ${dos.length} que acaban con salto de 2 son las maneras de llegar al ${n - 2}, más ese salto.`,
    },
    {
      ...base,
      linea: "suma",
      desde1: uno,
      desde2: dos,
      origenes: [n - 1, n - 2],
      rotulos: {
        [n - 1]: uno.length,
        [n - 2]: dos.length,
        [n]: todos.length,
      },
      texto: `Las dos pilas no comparten nada y lo cubren todo: e(${n}) = e(${n - 1}) + e(${n - 2}) = ${uno.length} + ${dos.length} = ${todos.length}. Un problema se escribió con dos más pequeños.`,
    },
    {
      ...base,
      linea: "base",
      peldano: 0,
      desde1: uno,
      desde2: dos,
      rotulos: { 0: 1, 1: 1, [n]: todos.length },
      texto:
        "Esto no puede bajar para siempre. Abajo hay dos respuestas directas: una manera de estar en el 0, no hacer nada, y una de llegar al 1.",
    },
  ];
}

export function trazarLlamadas(n: number, guardar: boolean): PasoSaltos[] {
  const pasos: PasoSaltos[] = [];
  const veces = Array<number>(n + 1).fill(0);
  const lecturas = Array<number>(n + 1).fill(0);
  const notas = Array<number | undefined>(n + 1).fill(undefined);
  const resueltos = new Map<number, number>();
  let llamadas = 0;
  let preguntado = false;
  const foto = (linea: string, k: number, texto: string, pregunta?: Pregunta) =>
    pasos.push({
      ...vacioSaltos(n),
      linea,
      peldano: k,
      veces: [...veces],
      lecturas: [...lecturas],
      notas: [...notas],
      llamadas,
      texto,
      ...(pregunta ? { pregunta } : {}),
    });
  const preguntaDe = (k: number, valor: number): Pregunta | undefined => {
    if (preguntado || k < 2 || !resueltos.has(k)) return undefined;
    preguntado = true;
    const costo = contarEscalera(k, false).llamadas;
    return {
      texto: `Se pide e(${k}) otra vez, y ya se sabe que da ${valor}. ¿Cuántas llamadas hará esta vez, contando esta?`,
      opciones: ["1", String(costo)],
      respuesta: guardar ? "1" : String(costo),
      pista: guardar
        ? "Antes de recurrir, mira si la nota ya existe."
        : "Esta versión no recuerda nada: repite todo lo que hizo la primera vez.",
    };
  };
  const e = (k: number): number => {
    llamadas += 1;
    veces[k]! += 1;
    if (k <= 1) {
      foto("base", k, `e(${k}): caso base, devuelve 1.`);
      return 1;
    }
    const previo = resueltos.get(k);
    if (guardar && notas[k] !== undefined) {
      lecturas[k]! += 1;
      foto(
        "consulta",
        k,
        `e(${k}) ya tiene nota: devuelve ${notas[k]} sin bajar más.`,
        preguntaDe(k, notas[k]!),
      );
      return notas[k]!;
    }
    foto(
      "llama",
      k,
      veces[k] === 1
        ? `Primera vez que se pide e(${k}): necesita e(${k - 1}) y e(${k - 2}).`
        : `e(${k}) otra vez, vez número ${veces[k]}. Lo calcula entero de nuevo.`,
      previo === undefined ? undefined : preguntaDe(k, previo),
    );
    const r = e(k - 1) + e(k - 2);
    resueltos.set(k, r);
    if (guardar) {
      notas[k] = r;
      foto("guarda", k, `e(${k}) = ${r}. Se anota en su peldaño.`);
    }
    return r;
  };
  const r = e(n);
  const distintos = veces.filter((v) => v > 0).length;
  foto(
    "fin",
    n,
    `Resultado: ${r}. Fueron ${llamadas} llamadas sobre solo ${distintos} peldaños.`,
  );
  return pasos;
}

export type CapituloCrece = "crece" | "guardado";

export interface PasoCrece extends PasoDeEscena {
  hasta: number;
  conGuardar: boolean;
  marcas: readonly number[];
  sin: readonly number[];
  con: readonly number[];
  distintos: readonly number[];
}

const MARCAS = [5, 10, 15, 20, 25, 30] as const;

export function trazarCrece(capitulo: CapituloCrece): PasoCrece[] {
  const marcas = [...MARCAS];
  const sin = marcas.map((n) => contarEscalera(n, false).llamadas);
  const con = marcas.map((n) => contarEscalera(n, true).llamadas);
  const distintos = marcas.map((n) => contarEscalera(n, false).distintos);
  const base = { marcas, sin, con, distintos };
  if (capitulo === "guardado") {
    return [
      {
        ...base,
        hasta: 6,
        conGuardar: false,
        texto: `La curva que ya conoces: ${miles(sin[5]!)} llamadas con n = 30.`,
      },
      {
        ...base,
        hasta: 6,
        conGuardar: false,
        texto: "Sigue para ver la medida.",
        pregunta: {
          texto:
            "Guardando, cada n se calcula una vez. Con n = 30, ¿cuántas llamadas hace?",
          opciones: ["31", String(con[5]), miles(Math.round(sin[5]! / 2))],
          respuesta: String(con[5]),
          pista:
            "Se calculan 29 valores, de n = 2 a 30. Cada uno hace dos llamadas, y a eso se suma la primera.",
        },
      },
      {
        ...base,
        hasta: 6,
        conGuardar: true,
        texto: `${con[5]} llamadas: una por empezar y dos por cada n calculado. La curva dorada sube en línea recta con n.`,
      },
      {
        ...base,
        hasta: 6,
        conGuardar: true,
        texto: `Cada raya del eje multiplica por 10. Con n = 30, la curva de arriba hace ${miles(Math.round(sin[5]! / con[5]!))} veces las llamadas de la de abajo.`,
      },
    ];
  }
  const frase = (k: number) =>
    `n = ${marcas[k]}: ${miles(sin[k]!)} llamadas para ${distintos[k]} peldaños.`;
  const opciones = [sin[2]! * 2, sin[3]!, sin[3]! * 10]
    .sort((a, b) => a - b)
    .map(miles);
  return [
    { ...base, hasta: 1, conGuardar: false, texto: frase(0) },
    { ...base, hasta: 2, conGuardar: false, texto: frase(1) },
    {
      ...base,
      hasta: 3,
      conGuardar: false,
      texto: `${frase(2)} Cada 5 peldaños más, las llamadas se multiplican por más de 11.`,
    },
    {
      ...base,
      hasta: 3,
      conGuardar: false,
      texto: "Sigue para ver la medida.",
      pregunta: {
        texto: "Con n = 20, ¿cuántas llamadas habrá?",
        opciones,
        respuesta: miles(sin[3]!),
        pista: `La curva no suma: multiplica. De n = 10 a 15 pasó de ${sin[1]} a ${miles(sin[2]!)}.`,
      },
    },
    { ...base, hasta: 4, conGuardar: false, texto: frase(3) },
    { ...base, hasta: 5, conGuardar: false, texto: frase(4) },
    {
      ...base,
      hasta: 6,
      conGuardar: false,
      texto: `${frase(5)} Cada 10 peldaños más, las llamadas se multiplican por más de 100, y por eso sube recta en un eje donde cada raya multiplica por 10. Con n = 100 no terminaría nunca.`,
    },
  ];
}

export interface CeldaMapa {
  id: string;
  x: number;
  y: number;
}

export interface GolpeMapa {
  tipo: "calcula" | "consulta" | "guarda";
  id: string;
  leido?: number;
  real?: number;
  origen?: string;
  mal?: boolean;
  valor?: number;
}

export interface Mapa {
  nombre: string;
  raiz: string;
  aristas?: readonly (readonly [string, string])[];
  celdas: readonly CeldaMapa[];
  columnas: number;
  filas: number;
  rotuloCol: (x: number) => string;
  rotuloFil: (y: number) => string;
  golpes: readonly GolpeMapa[];
  llamadas: number;
  distintos: number;
  resultado: number;
  notaPorFila?: boolean;
  correcto?: number;
  guarda: boolean;
}

function cerrarMapa(
  parcial: Omit<
    Mapa,
    "llamadas" | "distintos" | "celdas" | "columnas" | "filas"
  > & {
    posicion: (id: string) => { x: number; y: number };
    columnas?: number;
    filas?: number;
  },
): Mapa {
  const { posicion, ...resto } = parcial;
  const ids = [...new Set(parcial.golpes.map((g) => g.id))];
  const celdas = ids.map((id) => ({ id, ...posicion(id) }));
  return {
    ...resto,
    celdas,
    columnas: parcial.columnas ?? Math.max(...celdas.map((c) => c.x)) + 1,
    filas: parcial.filas ?? Math.max(...celdas.map((c) => c.y)) + 1,
    llamadas: parcial.golpes.filter((g) => g.tipo !== "guarda").length,
    distintos: ids.length,
  };
}

export function mapaEscalera(n: number): Mapa {
  const golpes: GolpeMapa[] = [];
  const e = (k: number): number => {
    golpes.push({ tipo: "calcula", id: String(k) });
    return k <= 1 ? 1 : e(k - 1) + e(k - 2);
  };
  const resultado = e(n);
  return cerrarMapa({
    nombre: "Escalera",
    raiz: `escalera(${n})`,
    golpes,
    resultado,
    guarda: false,
    rotuloCol: (x) => `e(${x})`,
    rotuloFil: () => "",
    filas: 1,
    columnas: n + 1,
    posicion: (id) => ({ x: Number(id), y: 0 }),
  });
}

export function mapaArbol(niveles: number): Mapa {
  const golpes: GolpeMapa[] = [];
  const total = 2 ** niveles - 1;
  const lugar = new Map<string, { x: number; y: number }>();
  let columna = 0;
  const colocar = (v: number, y: number) => {
    if (v > total) return;
    colocar(2 * v, y + 1);
    lugar.set(String(v), { x: columna++, y });
    colocar(2 * v + 1, y + 1);
  };
  colocar(1, 0);
  const aristas: [string, string][] = [];
  const suma = (v: number): number => {
    if (v > total) return 0;
    golpes.push({ tipo: "calcula", id: String(v) });
    if (2 * v <= total)
      aristas.push([String(v), String(2 * v)], [String(v), String(2 * v + 1)]);
    return v + suma(2 * v) + suma(2 * v + 1);
  };
  const resultado = suma(1);
  return cerrarMapa({
    nombre: "Suma de un árbol",
    raiz: "suma(raíz)",
    golpes,
    aristas,
    resultado,
    guarda: false,
    rotuloCol: () => "",
    rotuloFil: () => "",
    posicion: (id) => lugar.get(id)!,
  });
}

export function mapaMerge(n: number): Mapa {
  const golpes: GolpeMapa[] = [];
  const lugar = new Map<string, { x: number; y: number }>();
  const aristas: [string, string][] = [];
  const partir = (lo: number, hi: number, y: number) => {
    const id = `${lo}-${hi}`;
    golpes.push({ tipo: "calcula", id });
    lugar.set(id, { x: lo + hi, y });
    if (lo === hi) return;
    const mid = Math.floor((lo + hi) / 2);
    aristas.push([id, `${lo}-${mid}`], [id, `${mid + 1}-${hi}`]);
    partir(lo, mid, y + 1);
    partir(mid + 1, hi, y + 1);
  };
  partir(0, n - 1, 0);
  return cerrarMapa({
    nombre: "Merge sort",
    raiz: `ordenar(0, ${n - 1})`,
    golpes,
    aristas,
    resultado: n,
    guarda: false,
    rotuloCol: () => "",
    rotuloFil: () => "",
    posicion: (id) => lugar.get(id)!,
  });
}

export function mapaMonedas(
  cantidad: number,
  monedas: readonly number[],
  guardar: boolean,
): Mapa {
  const golpes: GolpeMapa[] = [];
  const memo = new Map<string, number>();
  const f = (k: number, m: number): number => {
    const id = `${k},${m}`;
    if (guardar && memo.has(id)) {
      golpes.push({ tipo: "consulta", id });
      return memo.get(id)!;
    }
    golpes.push({ tipo: "calcula", id });
    const r =
      k === 0
        ? 1
        : k < 0 || m === 0
          ? 0
          : f(k - monedas[m - 1]!, m) + f(k, m - 1);
    if (guardar) memo.set(id, r);
    return r;
  };
  const resultado = f(cantidad, monedas.length);
  const menor = Math.min(0, ...golpes.map((g) => Number(g.id.split(",")[0])));
  return cerrarMapa({
    nombre: "Pagar con monedas",
    raiz: `maneras(${cantidad}, ${monedas.length})`,
    golpes,
    resultado,
    guarda: guardar,
    columnas: cantidad - menor + 1,
    filas: monedas.length + 1,
    rotuloCol: (x) => String(x + menor),
    rotuloFil: (y) => String(y),
    posicion: (id) => {
      const [k, m] = id.split(",").map(Number) as [number, number];
      return { x: k - menor, y: m };
    },
  });
}

function tablaSubsecuencia(a: string, b: string) {
  const t = Array.from({ length: a.length + 1 }, () =>
    Array<number>(b.length + 1).fill(0),
  );
  for (let i = a.length - 1; i >= 0; i--)
    for (let j = b.length - 1; j >= 0; j--)
      t[i]![j] =
        a[i] === b[j]
          ? 1 + t[i + 1]![j + 1]!
          : Math.max(t[i + 1]![j]!, t[i]![j + 1]!);
  return t;
}

export function mapaSubsecuencia(
  a: string,
  b: string,
  clave: "ij" | "i",
): Mapa {
  const golpes: GolpeMapa[] = [];
  const real = tablaSubsecuencia(a, b);
  const memo = new Map<string, { valor: number; origen: string }>();
  const f = (i: number, j: number): number => {
    const id = `${i},${j}`;
    if (i === a.length || j === b.length) {
      golpes.push({ tipo: "calcula", id });
      return 0;
    }
    const llave = clave === "i" ? String(i) : id;
    const nota = memo.get(llave);
    if (nota) {
      const verdad = real[i]![j]!;
      golpes.push({
        tipo: "consulta",
        id,
        leido: nota.valor,
        real: verdad,
        origen: nota.origen,
        ...(nota.valor === verdad ? {} : { mal: true }),
      });
      return nota.valor;
    }
    golpes.push({ tipo: "calcula", id });
    const r =
      a[i] === b[j] ? 1 + f(i + 1, j + 1) : Math.max(f(i + 1, j), f(i, j + 1));
    memo.set(llave, { valor: r, origen: id });
    golpes.push({ tipo: "guarda", id, valor: r });
    return r;
  };
  const resultado = f(0, 0);
  return cerrarMapa({
    nombre: "Subsecuencia común",
    raiz: "f(0, 0)",
    golpes,
    resultado,
    correcto: real[0]![0]!,
    guarda: true,
    ...(clave === "i" ? { notaPorFila: true } : {}),
    columnas: b.length + 1,
    filas: a.length + 1,
    rotuloCol: (x) => b[x] ?? "fin",
    rotuloFil: (y) => a[y] ?? "fin",
    posicion: (id) => {
      const [i, j] = id.split(",").map(Number) as [number, number];
      return { x: j, y: i };
    },
  });
}

export interface PasoMapa extends PasoDeEscena {
  hechos: number;
}

const LOTES = 11;

export function trazarMapa(mapa: Mapa): PasoMapa[] {
  const { golpes, llamadas, distintos } = mapa;
  const sobra = llamadas - distintos;
  const repite = sobra > 0;
  const pasos: PasoMapa[] = [];
  pasos.push(
    mapa.correcto !== undefined
      ? {
          hechos: 0,
          texto: `Cada casilla es la pregunta f(i, j): fila i, columna j. El dorado marca lo que ya se guardó en la memoria.`,
        }
      : {
          hechos: 0,
          texto: "Sigue y mira dónde caen las llamadas.",
          pregunta: {
            texto: `${mapa.raiz}: cada casilla es un subproblema. ¿Alguna recibirá más de una llamada?`,
            opciones: ["Sí", "No"],
            respuesta: repite ? "Sí" : "No",
            pista: repite
              ? "Busca dos caminos de llamadas que lleguen a los mismos argumentos."
              : "Cada llamada recibe un trozo distinto: no comparten nada.",
          },
        },
  );
  const malo = golpes.findIndex((g) => g.mal);
  const cortes = new Set<number>();
  const lote = Math.max(1, Math.ceil(golpes.length / LOTES));
  for (let h = lote; h < golpes.length; h += lote) cortes.add(h);
  if (malo >= 0) {
    for (const h of cortes)
      if (Math.abs(h - malo - 1) < lote / 2) cortes.delete(h);
    cortes.add(malo + 1);
  }
  for (const h of [...cortes].sort((a, b) => a - b)) {
    const g = golpes[h - 1]!;
    if (h === malo + 1) {
      pasos.push({
        hechos: h,
        texto: `Es otra pregunta: la respuesta de esa casilla es ${g.real} y se usó ${g.leido}. Nada falla: el número equivocado sigue subiendo.`,
        pregunta: {
          texto: `f(${g.id.replace(",", ", ")}) encuentra un ${g.leido} en la memoria de su fila, escrito por f(${g.origen!.replace(",", ", ")}). ¿Son la misma pregunta?`,
          opciones: ["Sí", "No"],
          respuesta: "No",
          pista:
            "Tienen el mismo i y otro j: empiezan a comparar en otra letra de la segunda palabra.",
        },
      });
    } else {
      const hechas = golpes.slice(0, h).filter((x) => x.tipo !== "guarda");
      const vistas = new Set(hechas.map((x) => x.id)).size;
      pasos.push({
        hechos: h,
        texto: `${hechas.length} llamadas, ${vistas} ${vistas === 1 ? "casilla distinta" : "casillas distintas"}.`,
      });
    }
  }
  const final =
    mapa.correcto !== undefined
      ? mapa.resultado === mapa.correcto
        ? `Devuelve ${mapa.resultado}, y es correcto: cada subproblema tiene su propia casilla de memoria.`
        : `Devuelve ${mapa.resultado}, y la respuesta correcta es ${mapa.correcto}. La memoria mezcló preguntas distintas.`
      : sobra > 0
        ? mapa.guarda
          ? `${llamadas} llamadas: ${distintos} calculan y ${sobra} solo consultan lo guardado.`
          : `${llamadas} llamadas para ${distintos} subproblemas: ${sobra} repiten trabajo ya hecho.`
        : `${llamadas} llamadas y ${distintos} subproblemas: ninguno se repite. Guardar no evitaría ni una llamada.`;
  pasos.push({ hechos: golpes.length, texto: final });
  return pasos;
}

export interface EstadoCelda {
  veces: number;
  consultas: number;
  valor?: number;
  mal?: boolean;
}

export function fotoMapa(mapa: Mapa, hechos: number) {
  const celdas = new Map<string, EstadoCelda>();
  const notasFila = new Map<number, number>();
  let llamadas = 0;
  let ultimo: string | undefined;
  for (const g of mapa.golpes.slice(0, hechos)) {
    const c = celdas.get(g.id) ?? { veces: 0, consultas: 0 };
    ultimo = g.id;
    if (g.tipo === "guarda") {
      if (mapa.notaPorFila) notasFila.set(Number(g.id.split(",")[0]), g.valor!);
      else c.valor = g.valor!;
    } else {
      llamadas += 1;
      c.veces += 1;
      if (g.tipo === "consulta") c.consultas += 1;
      if (g.mal) c.mal = true;
    }
    celdas.set(g.id, c);
  }
  return { celdas, notasFila, llamadas, ultimo };
}

export type Valor = number | undefined;

export interface LecturaTabla {
  desde: number;
  valor: number;
  moneda?: number;
  total: number;
  gana: boolean;
}

export interface PasoTabla extends PasoDeEscena {
  t: readonly Valor[];
  a?: number;
  lecturas: readonly LecturaTabla[];
  linea: string;
  vivas?: readonly [number, number];
  ruta?: readonly number[];
  usadas?: readonly number[];
}

export const texto = (v: number | undefined) =>
  v === undefined ? "" : v === Infinity ? "∞" : String(v);

export function trazarEscaleraTabla(n: number, conBase: boolean): PasoTabla[] {
  const pasos: PasoTabla[] = [];
  const t: Valor[] = Array<Valor>(n + 1).fill(undefined);
  const foto = (
    linea: string,
    a: number | undefined,
    lecturas: readonly LecturaTabla[],
    relato: string,
    pregunta?: Pregunta,
  ) =>
    pasos.push({
      t: [...t],
      lecturas,
      linea,
      texto: relato,
      ...(a === undefined ? {} : { a }),
      ...(pregunta ? { pregunta } : {}),
    });
  foto(
    "crea",
    undefined,
    [],
    `Una casilla por peldaño: t[i] será el número de maneras de llegar a i.`,
  );
  t[0] = conBase ? 1 : 0;
  foto(
    "base",
    0,
    [],
    conBase
      ? "t[0] = 1: una sola manera de estar en el suelo. Nadie la calcula: se escribe a mano."
      : "Sin caso base, t[0] se queda en 0.",
  );
  if (n >= 1) {
    t[1] = conBase ? 1 : 0;
    foto(
      "base",
      1,
      [],
      conBase
        ? "t[1] = 1: tampoco depende de nadie. Es el otro caso base."
        : "Y t[1] también se queda en 0.",
    );
  }
  const preguntaEn = conBase && n >= 4 ? Math.min(4, n) : undefined;
  for (let i = 2; i <= n; i++) {
    const x = t[i - 1]!;
    const y = t[i - 2]!;
    const lecturas: LecturaTabla[] = [
      { desde: i - 1, valor: x, total: x + y, gana: true },
      { desde: i - 2, valor: y, total: x + y, gana: true },
    ];
    if (i === preguntaEn)
      foto(
        "suma",
        i,
        lecturas,
        "Las dos casillas se suman: sigue para escribirlo.",
        {
          texto: `t[${i - 1}] = ${x} y t[${i - 2}] = ${y}. ¿Cuánto vale t[${i}]?`,
          opciones: [...new Set([x + y, x * y + 1, x + y + 1, y])]
            .sort((p, q) => p - q)
            .map(String),
          respuesta: String(x + y),
          pista:
            "El último salto vino de uno de los dos peldaños anteriores: suma las dos casillas.",
        },
      );
    t[i] = x + y;
    foto(
      "suma",
      i,
      lecturas,
      `t[${i}] = t[${i - 1}] + t[${i - 2}] = ${x} + ${y} = ${x + y}.`,
    );
  }
  foto(
    "fin",
    undefined,
    [],
    conBase
      ? `Devuelve t[${n}] = ${t[n]}. Ninguna llamada: un recorrido de izquierda a derecha.`
      : `Devuelve 0 maneras, y el programa no falla. Toda la tabla se apoyó en algo que nadie escribió.`,
  );
  return pasos;
}

function leerMonedasTabla(
  t: readonly Valor[],
  a: number,
  monedas: readonly number[],
) {
  const validas = monedas.filter((m) => m <= a);
  const lecturas = validas.map((m) => {
    const valor = t[a - m]!;
    return { desde: a - m, valor, moneda: m, total: valor + 1, gana: false };
  });
  const mejor = Math.min(Infinity, ...lecturas.map((l) => l.total));
  return {
    mejor,
    lecturas: lecturas.map((l) => ({
      ...l,
      gana: l.total === mejor && mejor !== Infinity,
    })),
  };
}

const lecturaEn = (ls: readonly LecturaTabla[]) =>
  ls
    .map((l) => `con ${l.moneda} queda t[${l.desde}] = ${texto(l.valor)}`)
    .join(", ");

export function trazarMonedasTabla(
  cantidad: number,
  monedas: readonly number[],
  conBase: boolean,
): PasoTabla[] {
  const pasos: PasoTabla[] = [];
  const t: Valor[] = Array<Valor>(cantidad + 1).fill(undefined);
  const mayor = Math.max(...monedas);
  const foto = (
    linea: string,
    a: number | undefined,
    lecturas: readonly LecturaTabla[],
    relato: string,
    pregunta?: Pregunta,
  ) =>
    pasos.push({
      t: [...t],
      lecturas,
      linea,
      texto: relato,
      ...(a === undefined ? {} : { a }),
      ...(pregunta ? { pregunta } : {}),
    });
  t[0] = conBase ? 0 : Infinity;
  foto(
    "base",
    0,
    [],
    conBase
      ? "t[0] = 0: pagar nada no pide ninguna moneda. Es el caso base."
      : "Sin caso base, t[0] es ∞: nada dice que pagar 0 sea posible.",
  );
  const preguntaEn = conBase
    ? Math.min(cantidad, Math.max(mayor + 3, Math.floor((cantidad * 3) / 4)))
    : undefined;
  for (let a = 1; a <= cantidad; a++) {
    const { mejor, lecturas } = leerMonedasTabla(t, a, monedas);
    if (a === preguntaEn && mejor !== Infinity) {
      const q = [...new Set([mejor, mejor + 1, Math.max(1, mejor - 1), a])]
        .sort((p, q2) => p - q2)
        .map(String);
      foto(
        "mira",
        a,
        lecturas.map((l) => ({ ...l, gana: false })),
        "El menor más 1: sigue para escribirlo.",
        {
          texto: `Para pagar ${a}: ${lecturaEn(lecturas)}. ¿Cuánto vale t[${a}]?`,
          opciones: q,
          respuesta: String(mejor),
          pista:
            "Toma el menor de esos valores y súmale 1, la moneda que acabas de usar.",
        },
      );
    }
    t[a] = mejor;
    foto(
      "elige",
      a,
      lecturas,
      lecturas.length === 0
        ? `Ninguna moneda cabe en ${a}: t[${a}] = ∞.`
        : mejor === Infinity
          ? `Pagar ${a}: ${lecturaEn(lecturas)}. Todo es ∞, así que t[${a}] = ∞: esa cantidad no se puede pagar.`
          : `Pagar ${a}: ${lecturaEn(lecturas)}. El menor más 1: t[${a}] = ${mejor}.`,
    );
  }
  const fin = t[cantidad]!;
  foto(
    "fin",
    undefined,
    [],
    !conBase
      ? "Toda la tabla acabó en ∞. Sin una celda que no dependa de nadie, no hay de dónde partir."
      : fin === Infinity
        ? `t[${cantidad}] = ∞: con esas monedas no se puede pagar ${cantidad}.`
        : `Devuelve t[${cantidad}] = ${fin}: ${fin} ${fin === 1 ? "moneda" : "monedas"} para pagar ${cantidad}.`,
  );
  return pasos;
}

export function minimoConVentana(
  cantidad: number,
  monedas: readonly number[],
): number {
  const lado = Math.max(...monedas);
  const anillo = Array<number>(lado).fill(Infinity);
  anillo[0] = 0;
  for (let a = 1; a <= cantidad; a++) {
    let mejor = Infinity;
    for (const m of monedas)
      if (m <= a) mejor = Math.min(mejor, anillo[(a - m) % lado]! + 1);
    anillo[a % lado] = mejor;
  }
  return anillo[cantidad % lado]!;
}

export function trazarVentana(
  cantidad: number,
  monedas: readonly number[],
): PasoTabla[] {
  const lado = Math.max(...monedas);
  const celdas = trazarMonedasTabla(cantidad, monedas, true).filter(
    (p) => !p.pregunta,
  );
  const pasos = celdas.map((p): PasoTabla => {
    const a = p.a ?? cantidad;
    const lo = Math.max(0, a - lado + 1);
    const hechos = p.t.map((v, k) => (k < lo ? undefined : v));
    return {
      ...p,
      t: hechos,
      vivas: [lo, a],
      linea: p.linea === "fin" ? "fin" : "ventana",
      texto:
        p.a === undefined
          ? `Devuelve ${texto(minimoConVentana(cantidad, monedas))}, lo mismo que con la tabla entera, guardando ${lado} ${lado === 1 ? "celda" : "celdas"} de ${cantidad + 1}.`
          : a < lado
            ? `t[${a}] mira como mucho ${lado} lugares atrás: todavía cabe todo.`
            : `t[${a}] listo. Nadie volverá a leer t[${lo - 1}]: se borra.`,
    };
  });
  return pasos;
}

export function trazarVuelta(
  cantidad: number,
  monedas: readonly number[],
): PasoTabla[] {
  const t = trazarMonedasTabla(cantidad, monedas, true).at(-1)!.t;
  if (t[cantidad] === Infinity)
    return [
      {
        t,
        lecturas: [],
        linea: "vuelve",
        usadas: [],
        ruta: [],
        texto: `t[${cantidad}] = ∞: no hay manera de pagar, así que no hay monedas que mostrar.`,
      },
    ];
  const pasos: PasoTabla[] = [
    {
      t,
      lecturas: [],
      a: cantidad,
      linea: "vuelve",
      ruta: [cantidad],
      usadas: [],
      texto: `La tabla dice ${texto(t[cantidad])}, pero no cuáles. Empieza en la última celda y pregunta: ¿qué moneda explica este valor?`,
    },
  ];
  let a = cantidad;
  const ruta = [cantidad];
  const usadas: number[] = [];
  while (a > 0) {
    const { lecturas, mejor } = leerMonedasTabla(t, a, monedas);
    const elegida = lecturas.find((l) => l.total === mejor)!;
    const desde = a;
    a = elegida.desde;
    ruta.push(a);
    usadas.push(elegida.moneda!);
    pasos.push({
      t,
      lecturas,
      a: desde,
      linea: "elige",
      ruta: [...ruta],
      usadas: [...usadas],
      texto: `t[${desde}] = ${texto(t[desde])} sale de t[${a}] = ${texto(t[a])} más una moneda de ${elegida.moneda}.`,
    });
  }
  const orden = [...usadas].sort((p, q) => q - p);
  pasos.push({
    t,
    lecturas: [],
    linea: "fin",
    ruta,
    usadas,
    texto: `En 0 se acaba el camino: ${orden.join(" + ")} = ${cantidad}. Las celdas guardan el valor; las monedas se deducen al volver.`,
  });
  return pasos;
}

export type OrdenFilas = "baja" | "sube";

export interface LecturaMatriz {
  i: number;
  j: number;
  valor: number;
  vacia: boolean;
}

export type Matriz = readonly (readonly Valor[])[];

export interface PasoMatriz extends PasoDeEscena {
  t: Matriz;
  celda?: readonly [number, number];
  lecturas: readonly LecturaMatriz[];
  caso?: "base" | "iguales" | "distintas";
  correcta?: boolean;
  buenas: number;
  llenas: number;
  linea: string;
}

export function rellenarCelda(
  s: string,
  t: Matriz,
  i: number,
  j: number,
): {
  valor: number;
  lecturas: LecturaMatriz[];
  vacias: (readonly [number, number])[];
  caso: "base" | "iguales" | "distintas";
} {
  const lee = (x: number, y: number): LecturaMatriz => ({
    i: x,
    j: y,
    valor: t[x]?.[y] ?? 0,
    vacia: x <= y && t[x]?.[y] === undefined,
  });
  if (i === j) return { valor: 1, lecturas: [], vacias: [], caso: "base" };
  const lecturas =
    s[i] === s[j]
      ? j === i + 1
        ? []
        : [lee(i + 1, j - 1)]
      : [lee(i + 1, j), lee(i, j - 1)];
  const valor =
    s[i] === s[j]
      ? 2 + (lecturas[0]?.valor ?? 0)
      : Math.max(lecturas[0]!.valor, lecturas[1]!.valor);
  return {
    valor,
    lecturas,
    vacias: lecturas.filter((l) => l.vacia).map((l) => [l.i, l.j] as const),
    caso: s[i] === s[j] ? "iguales" : "distintas",
  };
}

export function resolverPalindromo(s: string): number[][] {
  const n = s.length;
  const t = Array.from({ length: n }, () => Array<number>(n).fill(0));
  for (let i = n - 1; i >= 0; i--) {
    t[i]![i] = 1;
    for (let j = i + 1; j < n; j++)
      t[i]![j] =
        s[i] === s[j]
          ? 2 + (j === i + 1 ? 0 : t[i + 1]![j - 1]!)
          : Math.max(t[i + 1]![j]!, t[i]![j - 1]!);
  }
  return t;
}

export function palindromoDosFilas(s: string): number {
  const n = s.length;
  let abajo = Array<number>(n).fill(0);
  for (let i = n - 1; i >= 0; i--) {
    const fila = Array<number>(n).fill(0);
    fila[i] = 1;
    for (let j = i + 1; j < n; j++)
      fila[j] =
        s[i] === s[j]
          ? 2 + (j === i + 1 ? 0 : abajo[j - 1]!)
          : Math.max(abajo[j]!, fila[j - 1]!);
    abajo = fila;
  }
  return abajo[n - 1]!;
}

const nombreCelda = (i: number, j: number) => `t[${i}][${j}]`;

export function trazarPalindromo(s: string, orden: OrdenFilas): PasoMatriz[] {
  const n = s.length;
  const real = resolverPalindromo(s);
  const t: Valor[][] = Array.from({ length: n }, () =>
    Array<Valor>(n).fill(undefined),
  );
  const pasos: PasoMatriz[] = [];
  let buenas = 0;
  let llenas = 0;
  const copia = () => t.map((f) => [...f]);
  const base = () => ({ t: copia(), lecturas: [], buenas, llenas });
  pasos.push({
    ...base(),
    linea: "crea",
    texto: `Cada casilla t[i][j] es la respuesta para el trozo de la letra i a la j. Abajo a la izquierda no hay casillas: ahí i sería mayor que j.`,
  });
  const filas = Array.from({ length: n }, (_, k) =>
    orden === "baja" ? n - 1 - k : k,
  );
  for (const i of filas) {
    for (let j = i; j < n; j++) {
      const { valor, lecturas, caso, vacias } = rellenarCelda(s, t, i, j);
      const ultima = i === filas.at(-1) && j === n - 1;
      const relato = () =>
        caso === "base"
          ? `${nombreCelda(i, j)} = 1: una sola letra se lee igual al revés. Caso base.`
          : vacias.length > 0
            ? `${nombreCelda(i, j)} lee ${vacias.map(([x, y]) => nombreCelda(x, y)).join(" y ")}, que nadie ha llenado: un 0 falso. Escribe ${valor} y ${valor === real[i]![j] ? "acierta de casualidad" : `lo correcto era ${real[i]![j]}`}.`
            : caso === "iguales"
              ? `${s[i]} = ${s[j]}: esas dos letras abrazan al trozo de dentro. ${nombreCelda(i, j)} = ${valor}.`
              : `${s[i]} ≠ ${s[j]}: una de las dos sobra. Se queda con el mejor de los dos vecinos: ${valor}.`;
      if (ultima && orden === "baja" && caso !== "base") {
        const opciones = [...new Set([valor, valor - 1, valor + 1])]
          .filter((v) => v > 0)
          .sort((p, q) => p - q)
          .map(String);
        pasos.push({
          ...base(),
          celda: [i, j],
          lecturas,
          caso,
          linea: caso,
          texto: "Sigue para escribirla.",
          pregunta: {
            texto: `Última casilla: s[${i}] = ${s[i]} y s[${j}] = ${s[j]}. ¿Cuánto vale ${nombreCelda(i, j)}?`,
            opciones,
            respuesta: String(valor),
            pista:
              caso === "iguales"
                ? "Las dos letras suman 2 alrededor del trozo de dentro."
                : "Las letras no coinciden: gana la mayor de las dos casillas marcadas.",
          },
        });
      }
      t[i]![j] = valor;
      llenas += 1;
      if (valor === real[i]![j]) buenas += 1;
      pasos.push({
        ...base(),
        celda: [i, j],
        lecturas,
        caso,
        correcta: valor === real[i]![j],
        linea: caso,
        texto: relato(),
      });
    }
  }
  const final = t[0]![n - 1]!;
  const verdad = real[0]![n - 1]!;
  pasos.push({
    ...base(),
    linea: "fin",
    texto:
      orden === "baja"
        ? `Devuelve t[0][${n - 1}] = ${final}. Todas las casillas contienen su respuesta.`
        : final === verdad
          ? `Devuelve ${final}: esta vez acierta, pero ${llenas - buenas} de ${llenas} casillas tienen un número equivocado.`
          : `Devuelve ${final} y lo correcto es ${verdad}. Nada falló: el programa terminó sin errores, con un número incorrecto.`,
  });
  return pasos;
}

export type LecturaMonedas =
  | { ok: true; cantidad: number; monedas: number[] }
  | { ok: false; error: string };

export function leerMonedas(
  texto: string,
  maxCantidad = 15,
  maxMoneda = maxCantidad,
): LecturaMonedas {
  const trozos = texto.split(/[\s,;]+/).filter(Boolean);
  if (trozos.length < 2)
    return {
      ok: false,
      error: "Escribe la cantidad y después al menos una moneda.",
    };
  if (trozos.length > 6)
    return { ok: false, error: "Caben una cantidad y hasta 5 monedas." };
  const numeros = trozos.map(Number);
  if (!numeros.every((v) => Number.isInteger(v) && v >= 1))
    return { ok: false, error: "Usa enteros desde 1." };
  const [cantidad, ...monedas] = numeros as [number, ...number[]];
  if (cantidad > maxCantidad)
    return { ok: false, error: `La cantidad llega hasta ${maxCantidad}.` };
  if (monedas.some((m) => m > maxMoneda))
    return { ok: false, error: `Las monedas llegan hasta ${maxMoneda}.` };
  return {
    ok: true,
    cantidad,
    monedas: [...new Set(monedas)].sort((a, b) => a - b),
  };
}

export type LecturaPalabras =
  { ok: true; palabras: string[] } | { ok: false; error: string };

export function leerPalabras(
  texto: string,
  cuantas: number,
  largoMax = 6,
): LecturaPalabras {
  const palabras = texto
    .toLowerCase()
    .split(/[\s,;]+/)
    .filter(Boolean);
  if (palabras.length !== cuantas)
    return {
      ok: false,
      error:
        cuantas === 1 ? "Escribe una palabra." : `Escribe ${cuantas} palabras.`,
    };
  if (!palabras.every((p) => /^[a-z]+$/.test(p)))
    return { ok: false, error: "Solo letras de la a a la z, sin tildes." };
  if (palabras.some((p) => p.length > largoMax))
    return { ok: false, error: `Caben hasta ${largoMax} letras por palabra.` };
  return { ok: true, palabras };
}
