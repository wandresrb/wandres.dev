import { leerAristas, type Arista, type Grafo } from "./alg-grafo";
import type { PasoDeEscena, Pregunta } from "./alg-pregunta";

export const conMiles = (v: number) =>
  Math.abs(v) < 10_000
    ? String(v)
    : String(v).replaceAll(/\B(?=(\d{3})+$)/g, " ");

const unir = (v: readonly (string | number)[]) =>
  v.length < 2 ? v.join("") : `${v.slice(0, -1).join(", ")} y ${v.at(-1)}`;

function azar(semilla: number) {
  let s = semilla >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const preguntar = (
  texto: string,
  respuesta: string,
  otras: readonly string[],
  pista: string,
): Pregunta => {
  const opciones = [...new Set([respuesta, ...otras])].sort((a, b) =>
    a.localeCompare(b, "es", { numeric: true }),
  );
  return { texto, opciones, respuesta, pista };
};

export interface Libro {
  transformar: number;
  resolver: number;
  traducir: number;
}

export interface Ficha {
  id: number;
  valor: number;
}

export type FaseSuma =
  "entrada" | "pares" | "salto" | "ordena" | "punteros" | "resultado" | "masa";

export interface PasoSuma extends PasoDeEscena {
  tipo: "suma";
  fase: FaseSuma;
  fichas: readonly Ficha[];
  s: number;
  totalPares: number;
  probados: number;
  par?: readonly [number, number];
  lo?: number;
  hi?: number;
  hallado?: readonly [Ficha, Ficha];
  libro: Libro;
  masa?: { pares: number; comparaciones: number; pasos: number };
}

export function ordenarContando(v: readonly Ficha[]) {
  const niveles: { desde: number; fichas: Ficha[]; comparaciones: number }[][] =
    [];
  const orden = (
    t: readonly Ficha[],
    desde: number,
    nivel: number,
  ): Ficha[] => {
    if (t.length < 2) return [...t];
    const m = Math.floor(t.length / 2);
    const izq = orden(t.slice(0, m), desde, nivel + 1);
    const der = orden(t.slice(m), desde + m, nivel + 1);
    const salida: Ficha[] = [];
    let [i, j, comparaciones] = [0, 0, 0];
    while (i < izq.length && j < der.length) {
      comparaciones += 1;
      salida.push(izq[i]!.valor <= der[j]!.valor ? izq[i++]! : der[j++]!);
    }
    salida.push(...izq.slice(i), ...der.slice(j));
    (niveles[nivel] ??= []).push({ desde, fichas: salida, comparaciones });
    return salida;
  };
  orden(v, 0, 0);
  const actual = [...v];
  let comparaciones = 0;
  const pasadas: { fichas: Ficha[]; comparaciones: number }[] = [];
  for (const nivel of niveles.toReversed()) {
    for (const trozo of nivel) {
      actual.splice(trozo.desde, trozo.fichas.length, ...trozo.fichas);
      comparaciones += trozo.comparaciones;
    }
    pasadas.push({ fichas: [...actual], comparaciones });
  }
  return { pasadas, comparaciones };
}

function correrPunteros(orden: readonly Ficha[], s: number) {
  let [lo, hi] = [0, orden.length - 1];
  const pasos: { lo: number; hi: number; suma: number }[] = [];
  while (lo < hi) {
    const suma = orden[lo]!.valor + orden[hi]!.valor;
    pasos.push({ lo, hi, suma });
    if (suma === s) break;
    if (suma < s) lo += 1;
    else hi -= 1;
  }
  return pasos;
}

const MASA = 2000;

export function mediaSuma() {
  const r = azar(2000);
  const lista = Array.from({ length: MASA }, (_, id) => ({
    id,
    valor: 2 * Math.floor(r() * 1_000_000),
  }));
  const { pasadas, comparaciones } = ordenarContando(lista);
  const pasos = correrPunteros(pasadas.at(-1)!.fichas, 1_000_001).length;
  return { pares: (MASA * (MASA - 1)) / 2, comparaciones, pasos };
}

const PARES_VISTOS = 3;

export function trazarSuma(lista: readonly number[], s: number): PasoSuma[] {
  const n = lista.length;
  const fichas = lista.map((valor, id) => ({ id, valor }));
  const totalPares = (n * (n - 1)) / 2;
  const libro: Libro = { transformar: 0, resolver: 0, traducir: 0 };
  const pasos: PasoSuma[] = [];
  const foto = (fase: FaseSuma, texto: string, extra: Partial<PasoSuma> = {}) =>
    pasos.push({
      tipo: "suma",
      fase,
      fichas,
      s,
      totalPares,
      probados: 0,
      libro: { ...libro },
      texto,
      ...extra,
    });

  foto(
    "entrada",
    `${n} números y una pregunta: ¿hay dos que sumen ${s}? Lo directo es probar todos los pares.`,
  );
  let probados = 0;
  let parHallado: readonly [number, number] | undefined;
  buscar: for (let i = 0; i < n; i += 1)
    for (let j = i + 1; j < n; j += 1) {
      probados += 1;
      const suma = lista[i]! + lista[j]!;
      if (probados === 1)
        foto("pares", `El primer par: ${lista[i]} + ${lista[j]} = ${suma}.`, {
          par: [i, j],
          probados,
          pregunta: preguntar(
            `Con ${n} números, ¿cuántos pares distintos hay que probar, como mucho?`,
            String(totalPares),
            [String(n), String(n * n), String(2 * n)],
            "El primero se empareja con todos los demás, el segundo con los que le siguen, y así hasta el final.",
          ),
        });
      else if (probados <= PARES_VISTOS)
        foto("pares", `Par ${probados}: ${lista[i]} + ${lista[j]} = ${suma}.`, {
          par: [i, j],
          probados,
        });
      if (suma === s) {
        parHallado = [i, j];
        break buscar;
      }
    }
  foto(
    "salto",
    parHallado
      ? `Probando en orden, el par ${probados} de ${totalPares} da ${s}: ${lista[parHallado[0]]} + ${lista[parHallado[1]]}.`
      : `Los ${totalPares} pares probados y ninguno suma ${s}.`,
    { probados, ...(parHallado ? { par: parHallado } : {}) },
  );

  foto(
    "ordena",
    "Otra idea: ya sabes ordenar. Conviertes la lista en una lista ordenada, y el problema cambia de cara.",
    { probados },
  );
  const { pasadas } = ordenarContando(fichas);
  for (const p of pasadas) {
    libro.transformar = p.comparaciones;
    foto(
      "ordena",
      `Merge sort junta trozos: van ${p.comparaciones} comparaciones.`,
      { fichas: p.fichas, probados },
    );
  }
  const orden = pasadas.at(-1)?.fichas ?? fichas;
  const recorrido = correrPunteros(orden, s);
  recorrido.forEach((r, k) => {
    libro.resolver = k + 1;
    const resto =
      r.suma === s
        ? "Justo lo pedido."
        : r.suma < s
          ? `Se queda corta: ${orden[r.lo]!.valor} no llega ni con el mayor que queda. Se descarta.`
          : `Se pasa: ${orden[r.hi]!.valor} se pasa hasta con el menor que queda. Se descarta.`;
    const pregunta =
      k === 0 && r.suma !== s
        ? {
            pregunta: preguntar(
              `${orden[r.lo]!.valor} + ${orden[r.hi]!.valor} = ${r.suma}, y buscas ${s}. ¿Qué puntero avanza?`,
              r.suma < s ? "El de la izquierda" : "El de la derecha",
              ["El de la izquierda", "El de la derecha"],
              "Para subir la suma, se deja el menor; para bajarla, se deja el mayor.",
            ),
          }
        : {};
    foto(
      "punteros",
      `${orden[r.lo]!.valor} + ${orden[r.hi]!.valor} = ${r.suma}. ${resto}`,
      { fichas: orden, lo: r.lo, hi: r.hi, probados, ...pregunta },
    );
  });
  const ultimo = recorrido.at(-1);
  const hallado =
    ultimo && ultimo.suma === s
      ? ({ hallado: [orden[ultimo.lo]!, orden[ultimo.hi]!] } as const)
      : {};
  const total = libro.transformar + libro.resolver + libro.traducir;
  const lugares = ultimo ? { lo: ultimo.lo, hi: ultimo.hi } : {};
  foto(
    "resultado",
    `${hallado.hallado ? "La respuesta es sí" : "La respuesta es no"}, y es la misma de la lista original. ${libro.transformar} comparaciones al ordenar y ${libro.resolver} pasos de punteros: ${total} en total.`,
    {
      fichas: orden,
      probados,
      ...lugares,
      ...hallado,
      pregunta: preguntar(
        "¿Cuánto costó responder con esta reducción?",
        `${total} pasos`,
        [`${libro.resolver} pasos`, `${libro.transformar} pasos`],
        "Se suma todo: transformar, resolver y traducir la respuesta.",
      ),
    },
  );
  const masa = mediaSuma();
  const aqui =
    total < totalPares
      ? `Con tus ${n} números ya compensa.`
      : `Con tan pocos números no compensa: ${total} pasos contra ${totalPares} pares.`;
  foto(
    "masa",
    `${aqui} Con ${conMiles(MASA)} números sin ningún par, ejecutado aquí: ${conMiles(masa.comparaciones + masa.pasos)} pasos frente a ${conMiles(masa.pares)} pares. Ordenar es la parte cara, y aun así gana.`,
    { fichas: orden, probados, ...lugares, ...hallado, masa },
  );
  return pasos;
}

export function leerSuma(texto: string) {
  const trozos = texto
    .replaceAll("−", "-")
    .split(/[\s,;]+/)
    .filter(Boolean);
  if (trozos.some((t) => !/^\d+$/.test(t)))
    return { ok: false as const, error: "Usa enteros de 0 a 99." };
  const v = trozos.map(Number);
  if (v.length < 3)
    return {
      ok: false as const,
      error: "Escribe al menos dos números y la suma.",
    };
  if (v.length > 11)
    return { ok: false as const, error: "Caben hasta 10 números y la suma." };
  const s = v.at(-1)!;
  const lista = v.slice(0, -1);
  if (lista.some((x) => x > 99) || s > 198)
    return {
      ok: false as const,
      error: "Usa números hasta 99 y una suma hasta 198.",
    };
  return { ok: true as const, lista, s };
}

export interface Cadena {
  arista: number;
  a: number;
  b: number;
  peso: number;
  interiores: readonly number[];
}

export interface Transformado {
  n: number;
  aristas: number;
  adj: readonly (readonly number[])[];
  cadenas: readonly Cadena[];
}

export function transformar(g: Grafo, sinPesos = false): Transformado {
  const indice = new Map(g.vertices.map((v, k) => [v, k]));
  const adj: number[][] = g.vertices.map(() => []);
  const cadenas: Cadena[] = [];
  let aristas = 0;
  g.aristas.forEach((x, arista) => {
    const [a, b] = [indice.get(x.a)!, indice.get(x.b)!];
    const peso = sinPesos ? 1 : (x.peso ?? 1);
    const interiores: number[] = [];
    let u = a;
    for (let k = 1; k < peso; k += 1) {
      const nuevo = adj.length;
      adj.push([]);
      adj[u]!.push(nuevo);
      interiores.push(nuevo);
      u = nuevo;
    }
    adj[u]!.push(b);
    aristas += peso;
    cadenas.push({ arista, a, b, peso, interiores });
  });
  return { n: adj.length, aristas, adj, cadenas };
}

export function bfs(t: Pick<Transformado, "n" | "adj">, origen: number) {
  const dist = new Int32Array(t.n).fill(-1);
  const padre = new Int32Array(t.n).fill(-1);
  const cola = new Int32Array(t.n);
  let [cabeza, fin, pasos] = [0, 1, 0];
  cola[0] = origen;
  dist[origen] = 0;
  while (cabeza < fin) {
    const u = cola[cabeza++]!;
    pasos += 1;
    for (const v of t.adj[u]!) {
      pasos += 1;
      if (dist[v] !== -1) continue;
      dist[v] = dist[u]! + 1;
      padre[v] = u;
      cola[fin++] = v;
    }
  }
  return { dist, padre, pasos };
}

export function dijkstra(g: Grafo, origen: number) {
  const indice = new Map(g.vertices.map((v, k) => [v, k]));
  const adj = g.vertices.map(() => [] as { v: number; p: number }[]);
  for (const x of g.aristas)
    adj[indice.get(x.a)!]!.push({ v: indice.get(x.b)!, p: x.peso ?? 1 });
  const dist = g.vertices.map(() => Infinity);
  const fijo = g.vertices.map(() => false);
  dist[origen] = 0;
  let pasos = 0;
  for (;;) {
    let u = -1;
    dist.forEach((d, k) => {
      if (!fijo[k] && d < Infinity && (u < 0 || d < dist[u]!)) u = k;
    });
    if (u < 0) break;
    fijo[u] = true;
    pasos += 1;
    for (const { v, p } of adj[u]!) {
      pasos += 1;
      dist[v] = Math.min(dist[v]!, dist[u]! + p);
    }
  }
  return { dist, pasos };
}

export type FasePesos =
  | "original"
  | "ingenuo"
  | "cuenta"
  | "transforma"
  | "iguales"
  | "listo"
  | "capa"
  | "compara"
  | "camino";

export interface FilaDistancia {
  vertice: string;
  bfs: number;
  real: number;
}

export interface PasoPesos extends PasoDeEscena {
  tipo: "pesos";
  fase: FasePesos;
  original: Grafo;
  red: Transformado;
  hechas: readonly number[];
  foco?: number;
  alcance: Readonly<Record<number, number>>;
  frente: readonly number[];
  comparacion?: readonly FilaDistancia[];
  ruta?: readonly string[];
  rutaRed?: readonly number[];
  destino: string;
  libro: Libro;
}

const NUEVOS = "abcdefghijklmnopqrstuvwxyz";

export function nombreNuevo(g: Grafo, id: number): string {
  if (id < g.vertices.length) return g.vertices[id]!;
  const libres = [...NUEVOS].filter((l) => !g.vertices.includes(l));
  return libres[id - g.vertices.length] ?? "·";
}

function destinoDe(g: Grafo) {
  const real = dijkstra(g, 0).dist;
  const plano = bfs(transformar(g, true), 0).dist;
  const distinto = g.vertices.findLastIndex(
    (_, k) => plano[k] !== -1 && plano[k] !== real[k],
  );
  const lejano = g.vertices.findLastIndex((_, k) => plano[k]! > 0);
  return Math.max(0, distinto >= 0 ? distinto : lejano);
}

export function trazarTransforma(g: Grafo): PasoPesos[] {
  const red = transformar(g);
  const destino = destinoDe(g);
  const nombre = g.vertices[destino]!;
  const [real, plano] = [
    dijkstra(g, 0).dist[destino]!,
    bfs(transformar(g, true), 0).dist[destino]!,
  ];
  const nuevos = red.n - g.vertices.length;
  const { padre } = bfs(transformar(g, true), 0);
  const corto: string[] = [];
  for (let v = destino; v !== -1; v = padre[v]!) corto.unshift(g.vertices[v]!);
  const pasos: PasoPesos[] = [];
  let hechas: number[] = [];
  const foto = (
    fase: FasePesos,
    texto: string,
    extra: Partial<PasoPesos> = {},
  ) =>
    pasos.push({
      tipo: "pesos",
      fase,
      original: g,
      red,
      hechas,
      alcance: {},
      frente: [],
      destino: nombre,
      libro: { transformar: 0, resolver: 0, traducir: 0 },
      texto,
      ...extra,
    });
  foto(
    "original",
    `Un grafo con pesos: ${g.vertices.length} vértices y ${g.aristas.length} aristas. BFS, que encuentra el camino con menos aristas, no sabe leer pesos.`,
  );
  foto(
    "ingenuo",
    plano === real
      ? `BFS cuenta aristas: hasta ${nombre} dice ${plano}. Aquí coincide con el peso, pero solo por estos datos.`
      : `BFS dice ${plano}: cuenta aristas. El mejor camino hasta ${nombre} pesa ${real}. Cree que todas las aristas valen lo mismo.`,
    {
      pregunta: preguntar(
        `Si BFS ignora los pesos, ¿qué distancia da de ${g.vertices[0]} a ${nombre}?`,
        String(plano),
        [String(plano + 1), String(real), String(real + 1)],
        "BFS cuenta aristas. Mira cuál es el camino con menos aristas, sin leer los pesos.",
      ),
      ruta: corto,
    },
  );
  foto(
    "cuenta",
    `En vez de cambiar BFS, cambias el grafo. Cada arista de peso p se vuelve una cadena de p aristas, con p − 1 vértices nuevos en medio.`,
    {
      pregunta: preguntar(
        "¿Cuántos vértices nuevos hacen falta en total?",
        String(nuevos),
        [String(nuevos + 1), String(red.aristas), String(g.aristas.length)],
        "Una arista de peso p añade p − 1, no p: los dos extremos ya existen.",
      ),
    },
  );
  red.cadenas.forEach((c) => {
    if (c.peso === 1) return;
    hechas = [...hechas, c.arista];
    foto(
      "transforma",
      `La arista ${g.vertices[c.a]} → ${g.vertices[c.b]} de peso ${c.peso} se vuelve ${c.peso} aristas, con ${c.peso - 1} ${c.peso === 2 ? "vértice nuevo" : "vértices nuevos"}.`,
      { foco: c.arista },
    );
  });
  const unos = red.cadenas.filter((c) => c.peso === 1);
  hechas = red.cadenas.map((c) => c.arista);
  if (unos.length)
    foto(
      "iguales",
      `${unos.length === 1 ? "La arista de peso 1 se queda igual" : "Las aristas de peso 1 se quedan igual"}: ya son cadenas de una arista.`,
    );
  foto(
    "listo",
    `Grafo nuevo: ${g.vertices.length} + ${nuevos} = ${red.n} vértices y ${red.aristas} aristas, la suma de los pesos. Sin un solo peso: BFS ya lo puede leer.`,
  );
  return pasos;
}

export function trazarResponde(g: Grafo, sinPesos = false): PasoPesos[] {
  const red = transformar(g, sinPesos);
  const { dist, padre, pasos: pasosBfs } = bfs(red, 0);
  const real = dijkstra(g, 0).dist;
  const destino = destinoDe(g);
  const nombre = g.vertices[destino]!;
  const costoT = sinPesos ? 0 : red.n + red.aristas;
  const pasos: PasoPesos[] = [];
  const hechas = red.cadenas.map((c) => c.arista);
  const libro: Libro = { transformar: costoT, resolver: 0, traducir: 0 };
  const maxCapa = Math.max(...dist);
  const alcance: Record<number, number> = {};
  const foto = (
    fase: FasePesos,
    texto: string,
    extra: Partial<PasoPesos> = {},
  ) =>
    pasos.push({
      tipo: "pesos",
      fase,
      original: g,
      red,
      hechas: sinPesos ? [] : hechas,
      alcance: { ...alcance },
      frente: [],
      destino: nombre,
      libro: { ...libro },
      texto,
      ...extra,
    });
  const capaDe = (d: number) => [...dist.keys()].filter((v) => dist[v] === d);
  alcance[0] = 0;
  foto(
    "capa",
    sinPesos
      ? `El error: BFS directo sobre el grafo con pesos, sin transformar. Empieza en ${g.vertices[0]}.`
      : `BFS arranca en ${g.vertices[0]} sobre el grafo nuevo. Avanza por capas: cada capa está una arista más lejos.`,
    {
      frente: [0],
      pregunta: preguntar(
        `¿En qué capa llegará BFS al vértice ${nombre}?`,
        String(dist[destino]),
        [
          String(dist[destino]! + 1),
          String(Math.max(1, dist[destino]! - 1)),
          String(red.aristas),
        ],
        sinPesos
          ? "Sin transformar, cada arista cuenta 1."
          : "Cada arista del grafo nuevo es una capa: suma los pesos del mejor camino.",
      ),
    },
  );
  for (let d = 1; d <= maxCapa; d += 1) {
    const capa = capaDe(d);
    for (const v of capa) alcance[v] = d;
    const originales = capa.filter((v) => v < g.vertices.length);
    libro.resolver = [...dist.keys()]
      .filter((v) => dist[v] !== -1 && dist[v]! < d)
      .reduce((total, v) => total + 1 + red.adj[v]!.length, 0);
    foto(
      "capa",
      originales.length
        ? `Capa ${d}: llega a ${unir(originales.map((v) => g.vertices[v]!))}.`
        : `Capa ${d}: va por dentro de una cadena. Quien entra en una cadena la recorre entera.`,
      { frente: capa },
    );
  }
  libro.resolver = pasosBfs;
  const comparacion = g.vertices.map((vertice, k) => ({
    vertice,
    bfs: dist[k]!,
    real: real[k] === Infinity ? -1 : real[k]!,
  }));
  const iguales = comparacion.every((f) => f.bfs === f.real);
  foto(
    "compara",
    iguales
      ? "Dijkstra, sobre el grafo original con pesos, da las mismas distancias. La respuesta se conservó."
      : `Dijkstra sobre el original no da lo mismo: sin transformar, la respuesta no se conserva.`,
    { comparacion },
  );
  const rutaRed: number[] = [];
  if (dist[destino] !== -1)
    for (let v = destino; v !== -1; v = padre[v]!) rutaRed.unshift(v);
  const ruta = rutaRed
    .filter((v) => v < g.vertices.length)
    .map((v) => g.vertices[v]!);
  libro.traducir = rutaRed.length;
  foto(
    "camino",
    rutaRed.length
      ? `Los padres de BFS dan el camino. Borrando los vértices nuevos queda ${ruta.join(" → ")}: un camino del grafo original${sinPesos ? ", y no el mejor" : ""}.`
      : `BFS no llega a ${nombre}: tampoco hay camino en el original.`,
    { comparacion, ruta, rutaRed },
  );
  return pasos;
}

const NUEVOS_MAX = 12;

export function leerPesos(texto: string) {
  const l = leerAristas(texto, {
    dirigido: true,
    pesos: "si",
    pesoMin: 1,
    pesoMax: 6,
    maxVertices: 5,
    maxAristas: 6,
  });
  if (!l.ok) return l;
  const nuevos = transformar(l.grafo).n - l.grafo.vertices.length;
  if (nuevos > NUEVOS_MAX)
    return {
      ok: false as const,
      error: `Salen ${nuevos} vértices nuevos y caben ${NUEVOS_MAX}: baja los pesos.`,
    };
  if (!l.grafo.aristas.some((x) => x.a === l.grafo.vertices[0]))
    return {
      ok: false as const,
      error: `BFS arranca en ${l.grafo.vertices[0]}, y de ahí no sale ninguna arista.`,
    };
  return l;
}

const VECES_PESO = 5;

export function trazarPesosCosto(g: Grafo): PasoCurva[] {
  const escalado = (f: number): Grafo => ({
    ...g,
    aristas: g.aristas.map((x) => ({ ...x, peso: (x.peso ?? 1) * f })),
  });
  const factores = Array.from({ length: VECES_PESO }, (_, k) => 10 ** k);
  const medidas = factores.map((f) => {
    const e = escalado(f);
    const red = transformar(e);
    return {
      vertices: red.n,
      bfs: red.n + red.aristas + bfs(red, 0).pasos,
      dijkstra: dijkstra(e, 0).pasos,
    };
  });
  const series: SerieCurva[] = [
    {
      nombre: "Con BFS",
      valores: medidas.map((m) => m.bfs),
      tono: "heroe",
    },
    {
      nombre: "Dijkstra",
      valores: medidas.map((m) => m.dijkstra),
      tono: "base",
    },
  ];
  const curva = (
    hasta: number,
    texto: string,
    extra: Partial<PasoCurva> = {},
  ) => {
    const m = medidas[hasta - 1]!;
    return {
      tipo: "curva" as const,
      marcas: factores.map((f) => `× ${conMiles(f)}`),
      ejeX: "Pesos multiplicados por",
      ejeY: "Pasos",
      series,
      hasta,
      datos: [
        {
          nombre: "Vértices del grafo nuevo",
          valor: conMiles(m.vertices),
          activa: true,
        },
        { nombre: "Pasos con transformar", valor: conMiles(m.bfs) },
        { nombre: "Pasos de Dijkstra", valor: conMiles(m.dijkstra) },
      ],
      texto,
      ...extra,
    };
  };
  const ultimo = medidas.at(-1)!;
  const nueve = g.aristas.reduce((a, x) => a + (x.peso ?? 1), 0) * 1e9;
  return [
    curva(
      1,
      `Tu grafo tal cual: transformar y BFS suman ${conMiles(medidas[0]!.bfs)} pasos.`,
    ),
    curva(
      2,
      "Los mismos caminos, con los pesos por 10. Dijkstra no se entera: un peso más grande es solo un número más grande.",
      {
        pregunta: preguntar(
          "Si los pesos se multiplican por 10, ¿qué le pasa a Transformar + BFS?",
          "Se multiplica casi por 10",
          ["No cambia", "Se multiplica por 2"],
          "El grafo nuevo tiene tantas aristas como la suma de los pesos.",
        ),
      },
    ),
    curva(3, "Cada cero en los pesos es un cero más en el grafo nuevo."),
    curva(4, `Ya son ${conMiles(medidas[3]!.vertices)} vértices.`),
    curva(
      5,
      `Por ${conMiles(factores.at(-1)!)}: ${conMiles(ultimo.bfs)} pasos contra ${ultimo.dijkstra}. Con pesos cerca de 10⁹ serían unos ${conMiles(nueve)} vértices nuevos: esta reducción solo compensa con pesos pequeños.`,
    ),
  ];
}

export function esCubierta(g: Grafo, grupo: readonly string[]) {
  return g.aristas.every((x) => grupo.includes(x.a) || grupo.includes(x.b));
}

export function esIndependiente(g: Grafo, grupo: readonly string[]) {
  return g.aristas.every((x) => !(grupo.includes(x.a) && grupo.includes(x.b)));
}

export const fuera = (g: Grafo, grupo: readonly string[]) =>
  g.vertices.filter((v) => !grupo.includes(v));

function* grupos(
  v: readonly string[],
  k: number,
  desde = 0,
): Generator<string[]> {
  if (k === 0) {
    yield [];
    return;
  }
  for (let i = desde; i <= v.length - k; i += 1)
    for (const resto of grupos(v, k - 1, i + 1)) yield [v[i]!, ...resto];
}

export function existeCubierta(g: Grafo, k: number) {
  let probados = 0;
  for (const grupo of grupos(g.vertices, k)) {
    probados += 1;
    if (esCubierta(g, grupo)) return { probados, grupo };
  }
  return { probados, grupo: undefined };
}

export function existeIndependiente(g: Grafo, k: number) {
  let probados = 0;
  for (const grupo of grupos(g.vertices, k)) {
    probados += 1;
    if (esIndependiente(g, grupo)) return { probados, grupo };
  }
  return { probados, grupo: undefined };
}

export function mayorIndependiente(g: Grafo): readonly string[] {
  for (let k = g.vertices.length; k > 0; k -= 1) {
    const { grupo } = existeIndependiente(g, k);
    if (grupo) return grupo;
  }
  return [];
}

export interface PasoEspejo extends PasoDeEscena {
  tipo: "espejo";
  fase: "grupos" | "arista" | "bien" | "saca" | "rota" | "libre";
  grafo: Grafo;
  dentro: readonly string[];
  arista?: Arista;
  rotas: readonly Arista[];
  cubierta: boolean;
  independiente: boolean;
}

const rotasDe = (g: Grafo, dentro: readonly string[]) =>
  g.aristas.filter((x) => !dentro.includes(x.a) && !dentro.includes(x.b));

const fotoEspejo = (g: Grafo, dentro: readonly string[]) => ({
  tipo: "espejo" as const,
  grafo: g,
  dentro,
  rotas: rotasDe(g, dentro),
  cubierta: esCubierta(g, dentro),
  independiente: esIndependiente(g, fuera(g, dentro)),
});

export function trazarEspejo(
  g: Grafo,
  dentro: readonly string[],
): PasoEspejo[] {
  const base = fotoEspejo(g, dentro);
  const quien = dentro[0] ?? g.vertices[0]!;
  const sinQuien = dentro.filter((v) => v !== quien);
  const roto = fotoEspejo(g, sinQuien);
  return [
    {
      ...base,
      fase: "grupos",
      texto: `Dorados, ${unir(dentro)}: una cubierta tiene que tocar todas las aristas. Los de fuera, ${unir(fuera(g, dentro))}: un conjunto independiente no puede tener ninguna arista entre ellos.`,
    },
    ...g.aristas.map((arista) => {
      const toca = [arista.a, arista.b].filter((v) => dentro.includes(v));
      return {
        ...base,
        fase: "arista" as const,
        arista,
        texto: toca.length
          ? `Arista ${arista.a}–${arista.b}: la toca ${unir(toca)}. Tiene una punta dentro, así que no une a dos de fuera.`
          : `Arista ${arista.a}–${arista.b}: no la toca nadie, y une a dos de fuera.`,
      };
    }),
    {
      ...base,
      fase: "bien",
      texto: `Las ${g.aristas.length} aristas lo cumplen. Cada una tiene una punta dentro; por eso ninguna une a dos de fuera.`,
    },
    {
      ...base,
      fase: "saca",
      texto: `Saca ${quien} de la cubierta: pasa al otro grupo.`,
      pregunta: preguntar(
        `Si ${quien} pasa fuera, ¿qué se rompe?`,
        roto.rotas.length ? "Las dos cosas" : "Nada",
        ["Las dos cosas", "Solo la cubierta", "Solo el independiente"],
        "Mira las aristas de ese vértice: ¿alguna se queda con las dos puntas fuera?",
      ),
    },
    {
      ...roto,
      fase: "rota",
      texto: roto.rotas.length
        ? `${unir(roto.rotas.map((x) => `${x.a}–${x.b}`))}: sin punta dentro, y con las dos puntas fuera. Es la misma falla vista desde cada grupo.`
        : "Ese vértice no hacía falta: sus aristas siguen tocadas.",
    },
  ];
}

export function pasoEspejoLibre(
  g: Grafo,
  dentro: readonly string[],
): PasoEspejo {
  const orden = g.vertices.filter((v) => dentro.includes(v));
  const f = fotoEspejo(g, orden);
  const k = orden.length;
  const v = g.vertices.length;
  const busca = existeCubierta(g, k);
  const texto = f.cubierta
    ? `${unir(orden)} es una cubierta de tamaño ${k}, y ${unir(fuera(g, orden)) || "nadie"} es un independiente de tamaño ${v - k}.`
    : busca.grupo
      ? `Falta tocar ${unir(f.rotas.map((x) => `${x.a}–${x.b}`))}. De tamaño ${k} sí hay alguna: sigue buscando.`
      : `Falta tocar ${unir(f.rotas.map((x) => `${x.a}–${x.b}`))}. Se probaron los ${busca.probados} grupos de tamaño ${k} y ninguno es cubierta, así que tampoco hay independiente de tamaño ${v - k}.`;
  return { ...f, fase: "libre", dentro: orden, texto };
}

export type LadoFlecha = "cubierta" | "independiente";

export interface PasoFlecha extends PasoDeEscena {
  tipo: "flecha";
  fase:
    | "tienes"
    | "transforma"
    | "resuelve"
    | "traduce"
    | "demostrar"
    | "contradice"
    | "lee"
    | "alreves";
  grafo: Grafo;
  origen: LadoFlecha;
  flechaVisible: boolean;
  kOrigen: number;
  kDestino: number;
  dentro: readonly string[];
  respuesta?: "si" | "no";
  probados?: number;
  libro: Libro;
}

export function trazarFlecha(g: Grafo, k: number): PasoFlecha[] {
  const v = g.vertices.length;
  const e = g.aristas.length;
  const destino = v - k;
  const { grupo, probados } = existeIndependiente(g, destino);
  const hay = Boolean(grupo);
  const copia = v + e;
  const cubierta = grupo ? fuera(g, grupo) : [];
  const base = {
    tipo: "flecha" as const,
    grafo: g,
    origen: "cubierta" as const,
    flechaVisible: true,
    kOrigen: k,
    kDestino: destino,
    dentro: [] as readonly string[],
    libro: { transformar: 0, resolver: 0, traducir: 0 },
  };
  const direccion = ["cubierta → independiente", "independiente → cubierta"];
  const yaHecho = { transformar: copia, resolver: probados, traducir: v };
  return [
    {
      ...base,
      fase: "tienes",
      flechaVisible: false,
      texto: `Te preguntan: ¿hay cubierta de tamaño ${k}? Solo tienes un programa que resuelve conjunto independiente.`,
      pregunta: preguntar(
        "Para resolver, ¿hacia dónde va la flecha?",
        direccion[0]!,
        direccion,
        "Conviertes lo que te preguntan en lo que ya sabes resolver: la flecha apunta a la herramienta.",
      ),
    },
    {
      ...base,
      fase: "transforma",
      libro: { transformar: copia, resolver: 0, traducir: 0 },
      texto: `Copias el grafo y calculas ${v} − ${k} = ${destino}: ${copia} pasos. La pregunta ahora es si hay un independiente de tamaño ${destino}.`,
    },
    {
      ...base,
      fase: "resuelve",
      probados,
      respuesta: hay ? "si" : "no",
      dentro: grupo ?? [],
      libro: { transformar: copia, resolver: probados, traducir: 0 },
      texto: hay
        ? `El programa probó ${probados} ${probados === 1 ? "grupo" : "grupos"} y responde sí: ${unir(grupo!)}.`
        : `El programa probó los ${probados} grupos de tamaño ${destino} y responde no.`,
    },
    {
      ...base,
      fase: "traduce",
      respuesta: hay ? "si" : "no",
      dentro: cubierta,
      libro: yaHecho,
      texto: hay
        ? `Traduces: los que quedan fuera, ${unir(cubierta)}, son una cubierta de tamaño ${k}. Misma respuesta, sin programar nada de cubiertas.`
        : `Traduces: si no hay independiente de tamaño ${destino}, no hay cubierta de tamaño ${k}. La respuesta pasa tal cual.`,
    },
    {
      ...base,
      fase: "demostrar",
      flechaVisible: false,
      libro: yaHecho,
      texto:
        "Otro propósito: ahora quieres demostrar que cubierta es difícil, y sabes que independiente lo es.",
      pregunta: preguntar(
        "Para demostrar que cubierta es difícil, ¿hacia dónde va la flecha?",
        direccion[1]!,
        direccion,
        "La flecha sale del problema que ya se sabe difícil.",
      ),
    },
    {
      ...base,
      fase: "contradice",
      origen: "independiente",
      libro: yaHecho,
      kOrigen: destino,
      kDestino: k,
      texto:
        "La flecha se invierte. Si cubierta tuviera un algoritmo rápido, esta reducción daría uno rápido para independiente. Como no se conoce ninguno, cubierta no puede ser más fácil.",
    },
    {
      ...base,
      fase: "lee",
      origen: "independiente",
      libro: yaHecho,
      kOrigen: destino,
      kDestino: k,
      texto:
        "Léela siempre igual: A → B dice que A no es más difícil que B, porque B resuelve a A. El propósito decide cuál citas.",
    },
    {
      ...base,
      fase: "alreves",
      libro: yaHecho,
      texto:
        "Al revés no prueba nada. Que tu problema se resuelva con una herramienta potentísima no dice nada de tu problema: puedes reducir «sumar dos números» a un problema muy difícil, y sumar sigue siendo fácil.",
    },
  ];
}

export interface Problema {
  id: string;
  nombre: string;
  fila: number;
  x: number;
}

export const FAMILIA: {
  problemas: readonly Problema[];
  flechas: readonly (readonly [string, string])[];
  fuera: readonly string[];
} = {
  problemas: [
    { id: "sat", nombre: "SAT", fila: 0, x: 0.5 },
    { id: "3sat", nombre: "3-SAT", fila: 1, x: 0.5 },
    { id: "3col", nombre: "3 colores", fila: 2, x: 0.15 },
    { id: "ind", nombre: "Independiente", fila: 2, x: 0.5 },
    { id: "sub", nombre: "Subconjunto", fila: 2, x: 0.85 },
    { id: "cub", nombre: "Cubierta", fila: 3, x: 0.2 },
    { id: "rep", nombre: "Repartir", fila: 3, x: 0.52 },
    { id: "moc", nombre: "Mochila", fila: 3, x: 0.86 },
    { id: "ham", nombre: "Ciclo por todos", fila: 4, x: 0.25 },
    { id: "viajante", nombre: "Viajante", fila: 4, x: 0.8 },
  ],
  flechas: [
    ["sat", "3sat"],
    ["3sat", "3col"],
    ["3sat", "ind"],
    ["3sat", "sub"],
    ["ind", "cub"],
    ["sub", "rep"],
    ["sub", "moc"],
    ["cub", "ham"],
    ["ham", "viajante"],
  ],
  fuera: ["Ordenar", "Caminos mínimos", "2 colores"],
};

export interface PasoFamilia extends PasoDeEscena {
  tipo: "familia";
  fase: "mapa" | "cae" | "cook" | "todos";
  elegido: string;
  caidos: readonly string[];
  nuevos: readonly string[];
  flechas: readonly (readonly [string, string])[];
  cookLevin: boolean;
  pIgualNp: boolean;
}

const nombreDe = (id: string) =>
  FAMILIA.problemas.find((p) => p.id === id)!.nombre;

export function trazarFamilia(elegido: string): PasoFamilia[] {
  const pasos: PasoFamilia[] = [];
  const base = {
    tipo: "familia" as const,
    elegido,
    cookLevin: false,
    pIgualNp: false,
  };
  let caidos = [elegido];
  pasos.push({
    ...base,
    fase: "mapa",
    caidos,
    nuevos: [elegido],
    flechas: [],
    texto: `Cada flecha es una reducción demostrada. Imagina que alguien publica un algoritmo polinómico para ${nombreDe(elegido)}.`,
    pregunta: {
      texto: `Si ${nombreDe(elegido)} tuviera un algoritmo polinómico, ¿qué más caería?`,
      opciones: ["Nada más", "Sus vecinos del dibujo", "Todo NP"],
      respuesta: "Todo NP",
      pista:
        "A → B dice que B resuelve a A. Sigue las flechas hacia atrás, y recuerda qué dijo Cook y Levin de SAT.",
    },
  });
  for (;;) {
    const flechas = FAMILIA.flechas.filter(
      ([a, b]) => caidos.includes(b) && !caidos.includes(a),
    );
    if (!flechas.length) break;
    const nuevos = [...new Set(flechas.map(([a]) => a))];
    caidos = [...caidos, ...nuevos];
    pasos.push({
      ...base,
      fase: "cae",
      caidos,
      nuevos,
      flechas,
      texto: `${unir(nuevos.map(nombreDe))} se ${nuevos.length === 1 ? "reduce" : "reducen"} a lo que ya cayó: ${nuevos.length === 1 ? "transformar y resolver" : "transforman y resuelven"} en tiempo polinómico.`,
    });
  }
  const resto = FAMILIA.problemas
    .map((p) => p.id)
    .filter((p) => !caidos.includes(p));
  caidos = [...caidos, ...resto];
  pasos.push({
    ...base,
    fase: "cook",
    caidos,
    nuevos: resto,
    flechas: [],
    cookLevin: true,
    texto:
      "Llegó a SAT, y Cook y Levin demostraron en 1971 que todo problema de NP se reduce a SAT. Cae todo NP, incluidos los que no estaban en el camino.",
  });
  pasos.push({
    ...base,
    fase: "todos",
    caidos,
    nuevos: [],
    flechas: [],
    pIgualNp: true,
    cookLevin: true,
    texto:
      "Las dos cajas serían una: P = NP. Nadie ha encontrado ese algoritmo ni ha demostrado que no exista. Por eso esto es un «si».",
  });
  return pasos;
}

export type Coloracion = Readonly<Record<string, number>>;

export function verificar(g: Grafo, colores: Coloracion) {
  let comparaciones = 0;
  for (const x of g.aristas) {
    comparaciones += 1;
    if (colores[x.a] === colores[x.b]) return { valida: false, comparaciones };
  }
  return { valida: true, comparaciones };
}

export function bruta(g: Grafo, k: number) {
  const n = g.vertices.length;
  const indice = new Map(g.vertices.map((v, i) => [v, i]));
  const lados = g.aristas.map(
    (x) => [indice.get(x.a)!, indice.get(x.b)!] as const,
  );
  const c = new Uint8Array(n);
  let [probadas, comparaciones] = [0, 0];
  for (;;) {
    probadas += 1;
    let bien = true;
    for (const [a, b] of lados) {
      comparaciones += 1;
      if (c[a] === c[b]) {
        bien = false;
        break;
      }
    }
    if (bien)
      return {
        probadas,
        comparaciones,
        coloracion: Object.fromEntries(g.vertices.map((v, i) => [v, c[i]!])),
      };
    let i = n - 1;
    while (i >= 0 && c[i] === k - 1) c[i--] = 0;
    if (i < 0) return { probadas, comparaciones, coloracion: undefined };
    c[i]! += 1;
  }
}

export function instanciaColoreable(n: number): Grafo {
  const r = azar(7 * n + 1);
  const clase = Array.from({ length: n }, (_, i) => (i * 2) % 3);
  const candidatos: Arista[] = [];
  for (let i = 0; i < n; i += 1)
    for (let j = i + 1; j < n; j += 1)
      if (clase[i] !== clase[j])
        candidatos.push({ a: String(i), b: String(j) });
  for (let i = candidatos.length - 1; i > 0; i -= 1) {
    const j = Math.floor(r() * (i + 1));
    [candidatos[i], candidatos[j]] = [candidatos[j]!, candidatos[i]!];
  }
  return {
    vertices: Array.from({ length: n }, (_, i) => String(i)),
    aristas: candidatos.slice(0, Math.min(2 * n, candidatos.length)),
    dirigido: false,
  };
}

export interface PasoColores extends PasoDeEscena {
  tipo: "colores";
  fase:
    | "certificado"
    | "compara"
    | "choque"
    | "valido"
    | "empieza"
    | "pinta"
    | "fin"
    | "variables"
    | "familia"
    | "cuenta"
    | "decide"
    | "deduce"
    | "conflicto"
    | "vuelve"
    | "respuesta";
  grafo: Grafo;
  k: number;
  colores: Coloracion;
  arista?: Arista;
  choque?: Arista;
  comparaciones: number;
  vertice?: string;
  opciones?: number;
  valido?: boolean;
  formula?: Formula;
  visibles?: number;
  parte?: Clausula["familia"];
  valores?: readonly (boolean | undefined)[];
  estados?: readonly EstadoClausula[];
  clausula?: number;
  decisiones?: number;
  sat?: boolean;
}

export function trazarVerificar(g: Grafo, colores: Coloracion): PasoColores[] {
  const k = Math.max(...Object.values(colores), 0) + 1;
  const base = { tipo: "colores" as const, grafo: g, k, colores };
  const pasos: PasoColores[] = [
    {
      ...base,
      fase: "certificado",
      comparaciones: 0,
      texto: `Alguien te entrega esta coloración. No te dice cómo la encontró: solo tienes que comprobarla.`,
    },
  ];
  let comparaciones = 0;
  for (const arista of g.aristas) {
    comparaciones += 1;
    const [ca, cb] = [colores[arista.a]!, colores[arista.b]!];
    if (ca === cb) {
      pasos.push({
        ...base,
        fase: "choque",
        arista,
        choque: arista,
        comparaciones,
        valido: false,
        texto: `Frontera ${arista.a}–${arista.b}: las dos llevan c${ca}. Certificado rechazado tras ${comparaciones} ${comparaciones === 1 ? "comparación" : "comparaciones"}.`,
      });
      return pasos;
    }
    pasos.push({
      ...base,
      fase: "compara",
      arista,
      comparaciones,
      texto: `Frontera ${arista.a}–${arista.b}: c${ca} y c${cb}, distintos.`,
      ...(comparaciones === 2
        ? {
            pregunta: preguntar(
              `¿Cuántas comparaciones hacen falta, como mucho, para aceptar este certificado?`,
              String(g.aristas.length),
              [
                String(g.vertices.length),
                String(k ** g.vertices.length),
                String(2 * g.aristas.length),
              ],
              "Se mira cada frontera una vez, y nada más.",
            ),
          }
        : {}),
    });
  }
  pasos.push({
    ...base,
    fase: "valido",
    comparaciones,
    valido: true,
    texto: `Las ${comparaciones} fronteras están bien: certificado aceptado. Una comparación por frontera, sin buscar nada.`,
  });
  return pasos;
}

export function dosColores(g: Grafo) {
  const vecinos = new Map(g.vertices.map((v) => [v, [] as string[]]));
  for (const { a, b } of g.aristas) {
    vecinos.get(a)!.push(b);
    vecinos.get(b)!.push(a);
  }
  const colores: Record<string, number> = {};
  const vistas = new Set<string>();
  const eventos: {
    v: string;
    pintados: string[];
    colores: Coloracion;
    pasos: number;
  }[] = [];
  let pasos = 0;
  for (const inicio of g.vertices) {
    if (colores[inicio] !== undefined) continue;
    colores[inicio] = 0;
    const cola = [inicio];
    while (cola.length) {
      const v = cola.shift()!;
      pasos += 1;
      const pintados: string[] = [];
      for (const w of vecinos.get(v)!) {
        const clave = v < w ? `${v}|${w}` : `${w}|${v}`;
        if (!vistas.has(clave)) {
          vistas.add(clave);
          pasos += 1;
        }
        if (colores[w] === undefined) {
          colores[w] = 1 - colores[v]!;
          pintados.push(w);
          cola.push(w);
        } else if (colores[w] === colores[v]) {
          eventos.push({ v, pintados, colores: { ...colores }, pasos });
          return {
            posible: false,
            colores,
            eventos,
            pasos,
            choque: { a: v, b: w },
          };
        }
      }
      eventos.push({ v, pintados, colores: { ...colores }, pasos });
    }
  }
  return { posible: true, colores, eventos, pasos, choque: undefined };
}

export function trazarDos(g: Grafo): PasoColores[] {
  const r = dosColores(g);
  const base = { tipo: "colores" as const, grafo: g, k: 2, comparaciones: 0 };
  const inicio = g.vertices[0]!;
  const pasos: PasoColores[] = [
    {
      ...base,
      fase: "empieza",
      colores: { [inicio]: 0 },
      vertice: inicio,
      opciones: 1,
      texto: `Pintas ${inicio} de c0. Con dos colores, sus vecinos ya no tienen elección.`,
      pregunta: preguntar(
        `Con 2 colores, ${inicio} va de c0. ¿Cuántos colores le quedan a un vecino suyo?`,
        "1",
        ["1", "2", "3"],
        "Un vecino no puede repetir el color de al lado.",
      ),
    },
  ];
  r.eventos.forEach((e) =>
    pasos.push({
      ...base,
      fase: "pinta",
      colores: e.colores,
      vertice: e.v,
      opciones: 1,
      comparaciones: e.pasos,
      texto: e.pintados.length
        ? `Desde ${e.v}: ${unir(e.pintados)} ${e.pintados.length === 1 ? "queda obligado" : "quedan obligados"} a c${1 - e.colores[e.v]!}.`
        : `Desde ${e.v}: nada nuevo que pintar.`,
    }),
  );
  pasos.push({
    ...base,
    fase: "fin",
    colores: r.colores,
    comparaciones: r.pasos,
    valido: r.posible,
    ...(r.choque ? { choque: r.choque, arista: r.choque } : {}),
    texto: r.choque
      ? `${r.choque.a} y ${r.choque.b} son vecinos y les tocó el mismo color: con 2 colores no se puede, y nadie tuvo que probar alternativas. ${r.pasos} pasos.`
      : `Hecho en ${r.pasos} pasos, ${g.vertices.length} + ${g.aristas.length}: V + E. Sin una sola elección. Con 3 colores a cada vecino le quedarían 2 opciones: ahí es donde el problema se ramifica.`,
  });
  return pasos;
}

export type EstadoClausula = "abierta" | "cumplida" | "rota";

export interface Clausula {
  literales: readonly number[];
  familia: "al-menos" | "como-mucho" | "arista";
}

export interface Formula {
  variables: number;
  clausulas: readonly Clausula[];
}

export const variable = (v: number, c: number, k: number) => v * k + c + 1;

export function codificar(g: Grafo, k: number): Formula {
  const n = g.vertices.length;
  const indice = new Map(g.vertices.map((v, i) => [v, i]));
  const clausulas: Clausula[] = [];
  for (let v = 0; v < n; v += 1)
    clausulas.push({
      familia: "al-menos",
      literales: Array.from({ length: k }, (_, c) => variable(v, c, k)),
    });
  for (let v = 0; v < n; v += 1)
    for (let c = 0; c < k; c += 1)
      for (let d = c + 1; d < k; d += 1)
        clausulas.push({
          familia: "como-mucho",
          literales: [-variable(v, c, k), -variable(v, d, k)],
        });
  for (const x of g.aristas)
    for (let c = 0; c < k; c += 1)
      clausulas.push({
        familia: "arista",
        literales: [
          -variable(indice.get(x.a)!, c, k),
          -variable(indice.get(x.b)!, c, k),
        ],
      });
  return { variables: n * k, clausulas };
}

export const estadoClausula = (
  c: Clausula,
  valores: readonly (boolean | undefined)[],
): EstadoClausula => {
  let abierta = false;
  for (const l of c.literales) {
    const v = valores[Math.abs(l)];
    if (v === undefined) abierta = true;
    else if (v === l > 0) return "cumplida";
  }
  return abierta ? "abierta" : "rota";
};

export type EventoSat =
  | { tipo: "decide"; variable: number; valor: boolean }
  | { tipo: "deduce"; variable: number; valor: boolean; clausula: number }
  | { tipo: "conflicto"; clausula: number }
  | { tipo: "vuelve"; variable: number; valor: boolean };

export function dpll(f: Formula) {
  const valores: (boolean | undefined)[] = Array(f.variables + 1).fill(
    undefined,
  );
  const eventos: { evento: EventoSat; valores: (boolean | undefined)[] }[] = [];
  const anotar = (evento: EventoSat) =>
    eventos.push({ evento, valores: [...valores] });

  const deducir = (rastro: number[]) => {
    for (let cambio = true; cambio;) {
      cambio = false;
      for (let i = 0; i < f.clausulas.length; i += 1) {
        const c = f.clausulas[i]!;
        const e = estadoClausula(c, valores);
        if (e === "rota") {
          anotar({ tipo: "conflicto", clausula: i });
          return false;
        }
        if (e !== "abierta") continue;
        const libres = c.literales.filter(
          (l) => valores[Math.abs(l)] === undefined,
        );
        if (libres.length !== 1) continue;
        const l = libres[0]!;
        valores[Math.abs(l)] = l > 0;
        rastro.push(Math.abs(l));
        anotar({
          tipo: "deduce",
          variable: Math.abs(l),
          valor: l > 0,
          clausula: i,
        });
        cambio = true;
      }
    }
    return true;
  };

  const buscar = (): boolean => {
    const rastro: number[] = [];
    const bien = deducir(rastro);
    if (bien) {
      const v = valores.findIndex((x, i) => i > 0 && x === undefined);
      if (v < 0) return true;
      for (const valor of [true, false]) {
        valores[v] = valor;
        anotar({
          tipo: valor ? "decide" : "vuelve",
          variable: v,
          valor,
        });
        if (buscar()) return true;
      }
      valores[v] = undefined;
    }
    for (const r of rastro) valores[r] = undefined;
    return false;
  };

  const sat = buscar();
  return { sat, eventos, valores };
}

function coloresDe(
  g: Grafo,
  k: number,
  valores: readonly (boolean | undefined)[],
): Coloracion {
  const salida: Record<string, number> = {};
  g.vertices.forEach((v, i) => {
    for (let c = 0; c < k; c += 1)
      if (valores[variable(i, c, k)] === true) salida[v] = c;
  });
  return salida;
}

export function trazarCodificar(g: Grafo, k: number): PasoColores[] {
  const formula = codificar(g, k);
  const [n, m] = [g.vertices.length, g.aristas.length];
  const familia = (f: Clausula["familia"]) =>
    formula.clausulas.filter((c) => c.familia === f).length;
  const [uno, dos, tres] = [
    familia("al-menos"),
    familia("como-mucho"),
    familia("arista"),
  ];
  const base = {
    tipo: "colores" as const,
    grafo: g,
    k,
    colores: {},
    comparaciones: 0,
    formula,
  };
  const pasos: PasoColores[] = [
    {
      ...base,
      fase: "variables",
      visibles: 0,
      texto: `Una variable por cada vértice y color: ${n} × ${k} = ${formula.variables}. La fórmula es la entrada del solucionador: la vas a escribir a partir del grafo.`,
    },
    {
      ...base,
      fase: "familia",
      parte: "al-menos",
      visibles: uno,
      texto: `Primera familia: cada vértice lleva al menos un color. ${uno} ${uno === 1 ? "cláusula" : "cláusulas"}, una por vértice.`,
    },
    {
      ...base,
      fase: "familia",
      parte: "como-mucho",
      visibles: uno + dos,
      texto: `Segunda familia: como mucho un color. Sin ella, un vértice podría llevar dos. Una cláusula por vértice y par de colores: ${dos}.`,
    },
  ];
  g.aristas.forEach((x, i) =>
    pasos.push({
      ...base,
      fase: "familia",
      parte: "arista",
      arista: x,
      visibles: uno + dos + (i + 1) * k,
      texto: `Arista ${x.a}–${x.b}: una cláusula por color, para que las dos puntas no lo compartan.`,
    }),
  );
  pasos.push({
    ...base,
    fase: "cuenta",
    visibles: formula.clausulas.length,
    texto: `${uno} + ${dos} + ${tres} = ${formula.clausulas.length} cláusulas. La fórmula n + n × k(k − 1)/2 + m × k da lo mismo con n = ${n}, m = ${m} y k = ${k}: crece de forma polinómica, así que la reducción vale.`,
  });
  return pasos;
}

export function trazarResuelve(g: Grafo, k: number): PasoColores[] {
  const formula = codificar(g, k);
  const { sat, eventos, valores } = dpll(formula);
  const base = {
    tipo: "colores" as const,
    grafo: g,
    k,
    comparaciones: 0,
    formula,
    visibles: formula.clausulas.length,
  };
  const nombre = (variable: number) => {
    const v = Math.floor((variable - 1) / k);
    return `x(${g.vertices[v]}, ${(variable - 1) % k})`;
  };
  const estados = (val: readonly (boolean | undefined)[]) =>
    formula.clausulas.map((c) => estadoClausula(c, val));
  const legible = (i: number) => formula.clausulas[i]!.literales.join(" ");
  const inicial: (boolean | undefined)[] = Array(formula.variables + 1).fill(
    undefined,
  );
  let decisiones = 0;
  const pasos: PasoColores[] = [
    {
      ...base,
      fase: "decide",
      colores: {},
      valores: inicial,
      estados: estados(inicial),
      decisiones: 0,
      texto: `El solucionador no sabe nada de grafos: solo ve ${formula.variables} variables y ${formula.clausulas.length} cláusulas.`,
    },
  ];
  eventos.forEach(({ evento, valores: val }) => {
    const comun = {
      ...base,
      colores: coloresDe(g, k, val),
      valores: val,
      estados: estados(val),
    };
    if (evento.tipo === "decide") decisiones += 1;
    if (evento.tipo === "decide")
      pasos.push({
        ...comun,
        fase: "decide",
        decisiones,
        texto: `Elige: ${nombre(evento.variable)} cierta. Es la variable ${evento.variable}.`,
      });
    else if (evento.tipo === "vuelve")
      pasos.push({
        ...comun,
        fase: "vuelve",
        decisiones,
        texto: `Regresa: esa elección llevó a una contradicción. Prueba ${nombre(evento.variable)} falsa.`,
      });
    else if (evento.tipo === "deduce")
      pasos.push({
        ...comun,
        fase: "deduce",
        decisiones,
        clausula: evento.clausula,
        texto: `La cláusula ${legible(evento.clausula)} obliga: variable ${evento.variable} ${evento.valor ? "cierta" : "falsa"}.`,
      });
    else
      pasos.push({
        ...comun,
        fase: "conflicto",
        decisiones,
        clausula: evento.clausula,
        texto: `La cláusula ${legible(evento.clausula)} ya no se puede cumplir: contradicción.`,
      });
  });
  const final = coloresDe(g, k, valores);
  const cuenta = verificar(g, final);
  pasos.push({
    ...base,
    fase: "respuesta",
    colores: sat ? final : {},
    valores: sat ? valores : inicial,
    estados: estados(sat ? valores : inicial),
    decisiones,
    sat,
    texto: sat
      ? `Responde sí. Sus valores dan una coloración y, como certificado, se comprueba en ${cuenta.comparaciones} comparaciones.`
      : `Responde no, tras agotar todas las ramas: este grafo no se puede colorear con ${k} colores. Por dentro es una vuelta atrás con muy buenas podas.`,
  });
  return pasos;
}

export type LecturaColorear =
  { ok: true; grafo: Grafo; k: number } | { ok: false; error: string };

export function leerColorear(texto: string): LecturaColorear {
  const m = /(?:^|[,;\s])k\s*=\s*(\d+)/.exec(texto);
  if (!m) return { ok: false, error: "Añade cuántos colores, como k=3." };
  const k = Number(m[1]);
  if (k < 2 || k > 3) return { ok: false, error: "Usa k=2 o k=3." };
  const l = leerAristas(texto.replace(m[0], ""), {
    pesos: "no",
    maxVertices: 5,
    maxAristas: 7,
  });
  return l.ok ? { ok: true, grafo: l.grafo, k } : l;
}

export interface SerieCurva {
  nombre: string;
  valores: readonly (number | null)[];
  tono: "heroe" | "base" | "referencia";
}

export interface PasoCurva extends PasoDeEscena {
  tipo: "curva";
  marcas: readonly string[];
  ejeX: string;
  ejeY: string;
  series: readonly SerieCurva[];
  hasta: number;
  datos: readonly { nombre: string; valor: string; activa?: boolean }[];
  extrapolado?: { posibles30: number; dias30: number; anios60: number };
}

export const REGIONES_MIN = 6;
const POR_SEGUNDO = 1e9;
const SEGUNDOS_DIA = 86_400;
const SEGUNDOS_ANIO = 365.25 * SEGUNDOS_DIA;

export function trazarEncontrar(hastaRegiones: number): PasoCurva[] {
  const ns = Array.from(
    { length: hastaRegiones - REGIONES_MIN + 1 },
    (_, i) => REGIONES_MIN + i,
  );
  const medidas = ns.map((n) => {
    const g = instanciaColoreable(n);
    const b = bruta(g, 3);
    const v = verificar(g, b.coloracion!);
    return {
      n,
      fronteras: g.aristas.length,
      verificar: v.comparaciones,
      probadas: b.probadas,
      posibles: 3 ** n,
    };
  });
  const series: SerieCurva[] = [
    {
      nombre: "Verificar",
      valores: medidas.map((m) => m.verificar),
      tono: "heroe",
    },
    {
      nombre: "Encontrar",
      valores: medidas.map((m) => m.probadas),
      tono: "base",
    },
  ];
  const marcas = ns.map(String);
  const foto = (
    hasta: number,
    texto: string,
    extra: Partial<PasoCurva> = {},
  ): PasoCurva => {
    const m = medidas[hasta - 1]!;
    return {
      tipo: "curva",
      marcas,
      ejeX: "Regiones del mapa",
      ejeY: "Operaciones",
      series,
      hasta,
      datos: [
        { nombre: "Regiones", valor: String(m.n) },
        { nombre: "Verificar", valor: conMiles(m.verificar), activa: true },
        { nombre: "Encontrar", valor: conMiles(m.probadas) },
      ],
      texto,
      ...extra,
    };
  };
  const primero = medidas[0]!;
  const posibles30 = 3 ** 30;
  const pasos = [
    foto(
      1,
      `Un mapa de ${primero.n} regiones y ${primero.fronteras} fronteras. Verificar: ${primero.verificar} comparaciones. Encontrar, probando coloraciones en orden: ${conMiles(primero.probadas)} hasta dar con una.`,
    ),
    ...medidas.slice(1).map((m, k) =>
      foto(
        k + 2,
        `${m.n} regiones: verificar sube a ${m.verificar}, y encontrar a ${conMiles(m.probadas)} pruebas de ${conMiles(m.posibles)} posibles.`,
        k === 0
          ? {
              pregunta: preguntar(
                "Una región más, ¿por cuánto se multiplican las coloraciones posibles?",
                "Por 3",
                ["Por 1", "Por 2", "Por 3"],
                "La región nueva puede llevar cualquiera de los 3 colores, con cada coloración que ya había.",
              ),
            }
          : {},
      ),
    ),
  ];
  pasos.push(
    foto(
      medidas.length,
      `Con 30 regiones y 60 fronteras, sin ejecutarlo, solo la cuenta: verificar son 60 comparaciones. La fuerza bruta prueba hasta 3³⁰, unas 2 × 10¹⁴ coloraciones: a mil millones por segundo, más de dos días. Con 60 regiones, más de un billón de años.`,
      {
        datos: [
          { nombre: "Regiones", valor: "30 (cuenta)" },
          { nombre: "Verificar", valor: "60", activa: true },
          { nombre: "Encontrar", valor: conMiles(posibles30) },
        ],
        extrapolado: {
          posibles30,
          dias30: posibles30 / POR_SEGUNDO / SEGUNDOS_DIA,
          anios60: 3 ** 60 / POR_SEGUNDO / SEGUNDOS_ANIO,
        },
      },
    ),
  );
  return pasos;
}

export function repartir(numeros: readonly number[]) {
  const total = numeros.reduce((a, b) => a + b, 0);
  const meta = Math.floor(total / 2);
  const columnas = meta + 1;
  const celdas = (numeros.length + 1) * columnas;
  if (total % 2) return { posible: false, celdas, meta };
  const llega = new Uint8Array(columnas);
  llega[0] = 1;
  for (const x of numeros)
    for (let s = meta; s >= x; s -= 1) if (llega[s - x]) llega[s] = 1;
  return { posible: llega[meta] === 1, celdas, meta };
}

const CIFRAS_MEDIDAS = 4;
const CIFRAS_MAX = 15;

const volado = (e: number) =>
  [...String(e)].map((d) => "⁰¹²³⁴⁵⁶⁷⁸⁹"[Number(d)]).join("");

function cifra(v: number) {
  if (v < 1e7) return conMiles(v);
  const e = Math.floor(Math.log10(v));
  const m = (v / 10 ** e).toFixed(2).replace(".", ",");
  return `${m} · 10${volado(e)}`;
}

export function trazarDigitos(n: number): PasoCurva[] {
  const exponentes = Array.from({ length: CIFRAS_MAX }, (_, i) => i + 1);
  const peor = exponentes.map((e) => (n + 1) * ((n * 10 ** e) / 2 + 1));
  const subconjuntos = 2 ** n;
  const medidas = exponentes.map((e) => {
    if (e > CIFRAS_MEDIDAS) return null;
    const r = azar(100 * e + n);
    const lista = Array.from(
      { length: n },
      () => 1 + Math.floor(r() * 10 ** e),
    );
    return repartir(lista).celdas;
  });
  const series: SerieCurva[] = [
    { nombre: "Medidas", valores: medidas, tono: "heroe" },
    { nombre: "Peor caso", valores: peor, tono: "base" },
    {
      nombre: "Subconjuntos",
      valores: exponentes.map(() => subconjuntos),
      tono: "referencia",
    },
  ];
  const foto = (
    hasta: number,
    texto: string,
    extra: Partial<PasoCurva> = {},
  ): PasoCurva => {
    const e = exponentes[hasta - 1]!;
    return {
      tipo: "curva",
      marcas: exponentes.map((x) => `10${volado(x)}`),
      ejeX: "Cada número llega hasta",
      ejeY: "Celdas",
      series,
      hasta,
      datos: [
        { nombre: "Dígitos de cada número", valor: String(e + 1) },
        {
          nombre: "Celdas, peor caso",
          valor: cifra(peor[hasta - 1]!),
          activa: true,
        },
        { nombre: "Subconjuntos", valor: cifra(subconjuntos) },
      ],
      texto,
      ...extra,
    };
  };
  const cruce = exponentes.findIndex((_, i) => peor[i]! > subconjuntos);
  return [
    foto(
      1,
      `${n} números de hasta 10: la tabla es diminuta frente a los ${cifra(subconjuntos)} subconjuntos.`,
    ),
    foto(
      2,
      `Hasta 100: ${n + 1} filas por ${n * 50 + 1} columnas, ${cifra(peor[1]!)} celdas, y la suma total llega a ${n * 100}.`,
    ),
    foto(3, "Un dígito más en cada número.", {
      pregunta: preguntar(
        "Si cada número gana un dígito, ¿por cuánto se multiplica la tabla?",
        "Por 10",
        ["Por 2", "Por 10", "No cambia"],
        "Las columnas van hasta la mitad de la suma, y la suma crece con el valor de los números.",
      ),
    }),
    foto(
      4,
      `Medido hasta 10⁴: esta tabla se llenó de verdad, y cada dígito la multiplicó por 10.`,
    ),
    foto(
      Math.max(CIFRAS_MEDIDAS + 1, cruce + 1),
      "Desde aquí, solo la cuenta: esta tabla ya no se llena. Ya pasa de los subconjuntos: sería mejor probarlos todos.",
    ),
    foto(
      CIFRAS_MAX,
      `Hasta 10¹⁵: unas ${cifra(peor.at(-1)!)} celdas. El mismo problema, con la misma n. Solo cambiaron los dígitos.`,
    ),
  ];
}
