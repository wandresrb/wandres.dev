import {
  aristaEntre,
  comparar,
  leerAristas,
  listaDeAdyacencia,
  type Grafo,
} from "./alg-grafo";
import type { Pregunta } from "./alg-pregunta";

function fijo(texto: string): Grafo {
  const l = leerAristas(texto);
  if (!l.ok) throw new Error(l.error);
  return l.grafo;
}

export const EJEMPLO = fijo("0-1, 0-2, 1-3, 2-3, 2-4, 3-5, 4-5, 6-7");

export const REJILLA_EJEMPLO: Record<string, readonly [number, number]> = {
  "0": [0, 1],
  "1": [1, 0],
  "2": [1, 2],
  "3": [2, 1],
  "4": [2, 2],
  "5": [3, 1],
  "6": [0, 3],
  "7": [1, 3],
};

export const EJEMPLO_PESOS = fijo("0-1 2, 1-2 2, 2-3 2, 0-3 9");

export const REJILLA_PESOS: Record<string, readonly [number, number]> = {
  "0": [0, 1],
  "1": [1, 0],
  "2": [2, 0],
  "3": [3, 1],
};

export const estrella = (hojas: number) =>
  fijo(Array.from({ length: hojas }, (_, k) => `0-${k + 1}`).join(", "));

export const miles = (n: number) => String(n).replace(/\B(?=(\d{3})+$)/g, " ");

const verCola = (ids: readonly string[]) => `[${ids.join(", ")}]`;

const enOrden = (opciones: readonly string[]) => [...new Set(opciones)].sort();

export type Marcar = "al-meter" | "al-sacar";

export type FaseBfs =
  | "inicio"
  | "saca"
  | "repetido"
  | "mira"
  | "descubre"
  | "ya-visto"
  | "atendido"
  | "fin";

export interface EntradaCola {
  id: string;
  n: number;
  d: number;
}

export interface PasoBfs {
  fase: FaseBfs;
  grafo: Grafo;
  origen: string;
  u?: string;
  v?: string;
  nuevos: readonly string[];
  cola: readonly EntradaCola[];
  dist: Readonly<Record<string, number | null>>;
  padre: Readonly<Record<string, string | null>>;
  atendidos: readonly string[];
  entradas: number;
  maxCola: number;
  tamanos: readonly number[];
  marcar: Marcar;
  texto: string;
  pregunta?: Pregunta;
}

export interface OpcionesBfs {
  marcar?: Marcar;
  detalle?: "vecino" | "vertice";
  preguntarEn?: readonly string[];
}

export function trazarBfs(
  g: Grafo,
  s: string,
  opciones: OpcionesBfs = {},
): PasoBfs[] {
  const {
    marcar = "al-meter",
    detalle = "vecino",
    preguntarEn = [],
  } = opciones;
  const fino = detalle === "vecino";
  const ady = listaDeAdyacencia(g);
  const dist: Record<string, number | null> = Object.fromEntries(
    g.vertices.map((v) => [v, null]),
  );
  const padre: Record<string, string | null> = Object.fromEntries(
    g.vertices.map((v) => [v, null]),
  );
  const marcados = new Set<string>();
  const cola: EntradaCola[] = [];
  const atendidos: string[] = [];
  const tamanos: number[] = [];
  const pasos: PasoBfs[] = [];
  let entradas = 0;
  let maxCola = 0;
  let nuevos: string[] = [];

  const foto = (fase: FaseBfs, texto: string, extra: Partial<PasoBfs> = {}) =>
    pasos.push({
      fase,
      grafo: g,
      origen: s,
      nuevos: [...nuevos],
      cola: [...cola],
      dist: { ...dist },
      padre: { ...padre },
      atendidos: [...atendidos],
      entradas,
      maxCola,
      tamanos: [...tamanos],
      marcar,
      texto,
      ...extra,
    });
  const meter = (id: string) => {
    cola.push({ id, n: entradas, d: dist[id]! });
    entradas += 1;
    maxCola = Math.max(maxCola, cola.length);
  };
  const preguntaDe = (u: string): Pregunta | undefined => {
    const enCola = cola.map((e) => e.id);
    const sirve = (v: string) =>
      marcar === "al-sacar" ? !marcados.has(v) : dist[v] === null;
    const entran = ady.get(u)!.filter(sirve);
    const respuesta = verCola([...enCola, ...entran]);
    const opciones = enOrden([
      respuesta,
      verCola([
        ...enCola,
        ...ady.get(u)!.filter((v) => !atendidos.includes(v)),
      ]),
      verCola([...enCola, ...entran.filter((v) => !enCola.includes(v))]),
      verCola([...entran, ...enCola]),
      verCola([...enCola, ...ady.get(u)!]),
    ]).slice(0, 4);
    if (!opciones.includes(respuesta)) opciones[0] = respuesta;
    const opcionesFinales = enOrden(opciones);
    if (opcionesFinales.length < 2) return undefined;
    return {
      texto: `Salió ${u}. ¿Cómo queda la cola cuando termines de mirar sus vecinos?`,
      opciones: opcionesFinales,
      respuesta,
      pista:
        marcar === "al-sacar"
          ? "En esta versión solo están marcados los que ya salieron de la cola."
          : "Entra al final solo quien todavía no tiene dist.",
    };
  };

  dist[s] = 0;
  if (marcar === "al-meter") marcados.add(s);
  meter(s);
  foto(
    "inicio",
    `dist[${s}] = 0: el origen está a 0 aristas de sí mismo. La cola es [${s}].`,
  );

  while (cola.length) {
    const entrada = cola.shift()!;
    const u = entrada.id;
    nuevos = [];
    if (marcar === "al-sacar") {
      if (marcados.has(u)) {
        tamanos.push(cola.length);
        foto(
          fino ? "repetido" : "atendido",
          `Sale ${u} otra vez, ya marcado: se salta. Esa entrada a la cola no sirvió de nada.`,
          { u },
        );
        continue;
      }
      marcados.add(u);
    }
    const pregunta = preguntarEn.includes(u) ? preguntaDe(u) : undefined;
    if (fino || pregunta)
      foto(
        "saca",
        `Sale ${u}, el primero de la cola, con dist = ${dist[u]}. La cola queda ${verCola(cola.map((e) => e.id))}.`,
        { u, ...(pregunta ? { pregunta } : {}) },
      );
    for (const v of ady.get(u)!) {
      const libre = !marcados.has(v);
      if (libre) {
        dist[v] = dist[u]! + 1;
        padre[v] = u;
        if (marcar === "al-meter") marcados.add(v);
        meter(v);
        nuevos.push(v);
      }
      if (fino)
        foto(
          libre ? "descubre" : "ya-visto",
          libre
            ? `${v} no estaba marcado: dist[${v}] = ${dist[u]} + 1 = ${dist[v]}, y entra al final de la cola.`
            : marcar === "al-meter"
              ? `${v} ya tiene dist = ${dist[v]}: no vuelve a entrar.`
              : `${v} ya salió de la cola y está marcado: no entra.`,
          { u, v },
        );
    }
    atendidos.push(u);
    tamanos.push(cola.length);
    if (!fino) {
      const quien = nuevos.length
        ? `descubre ${nuevos.join(" y ")}`
        : "no descubre a nadie";
      foto(
        "atendido",
        `Sale ${u} y ${quien}. La cola queda ${verCola(cola.map((e) => e.id))}.`,
        { u },
      );
    }
  }
  nuevos = [];
  const fuera = g.vertices.filter((v) => dist[v] === null);
  foto(
    "fin",
    fuera.length
      ? `La cola se vació. ${fuera.join(" y ")} ${fuera.length === 1 ? "sigue" : "siguen"} en nada: no hay camino desde ${s}.`
      : `La cola se vació: todos los vértices tienen su distancia desde ${s}.`,
  );
  return pasos;
}

export function capasDe(
  dist: Readonly<Record<string, number | null>>,
): string[][] {
  const capas: string[][] = [];
  for (const [v, d] of Object.entries(dist))
    if (d !== null) (capas[d] ??= []).push(v);
  return capas.map((c) => c.sort(comparar));
}

export const finalDe = (g: Grafo, s: string) => trazarBfs(g, s).at(-1)!;

export interface PasoCapas {
  frente: readonly string[];
  dist: Readonly<Record<string, number>>;
  capa: number;
  sinAlcanzar: readonly string[];
  fin: boolean;
  texto: string;
  pregunta?: Pregunta;
}

export function trazarCapas(
  g: Grafo,
  s: string,
  preguntar = false,
): PasoCapas[] {
  const { dist } = finalDe(g, s);
  const capas = capasDe(dist);
  const sinAlcanzar = g.vertices.filter((v) => dist[v] === null);
  const vistos: Record<string, number> = {};
  const pasos: PasoCapas[] = capas.map((capa, k) => {
    for (const v of capa) vistos[v] = k;
    const siguiente = capas[k + 1];
    const pregunta =
      preguntar && k === 1 && siguiente
        ? {
            texto: `La onda está en ${capa.join(" y ")}. ¿A quiénes toca después?`,
            opciones: enOrden([
              siguiente.join(", "),
              [...capa, ...siguiente].join(", "),
              [...siguiente, ...(capas[k + 2] ?? capas[0]!)].join(", "),
            ]),
            respuesta: siguiente.join(", "),
            pista:
              "Son los vecinos de esta capa que la onda todavía no había tocado.",
          }
        : undefined;
    return {
      frente: capa,
      dist: { ...vistos },
      capa: k,
      sinAlcanzar: [],
      fin: false,
      texto:
        k === 0
          ? `La piedra cae en ${s}: distancia 0.`
          : `La onda llega a ${capa.join(", ")}: están a ${k} ${k === 1 ? "arista" : "aristas"} de ${s}. Es la capa ${k}.`,
      ...(pregunta ? { pregunta } : {}),
    };
  });
  pasos.push({
    frente: [],
    dist: { ...vistos },
    capa: capas.length - 1,
    sinAlcanzar,
    fin: true,
    texto: sinAlcanzar.length
      ? `La onda se apaga. ${sinAlcanzar.join(" y ")}: sin tocar, ninguna arista lleva hasta ahí.`
      : "La onda se apaga: ya tocó todos los vértices.",
  });
  return pasos;
}

export function caminosSimples(g: Grafo, s: string, t: string): string[][] {
  const ady = listaDeAdyacencia(g);
  const salida: string[][] = [];
  const camino = [s];
  const enCamino = new Set(camino);
  const ir = (u: string) => {
    if (u === t) {
      salida.push([...camino]);
      return;
    }
    for (const v of ady.get(u)!) {
      if (enCamino.has(v)) continue;
      enCamino.add(v);
      camino.push(v);
      ir(v);
      camino.pop();
      enCamino.delete(v);
    }
  };
  ir(s);
  return salida;
}

export function contarCaminosRejilla(n: number): number {
  const visto = Array.from({ length: n }, () => Array<boolean>(n).fill(false));
  const ir = (f: number, c: number): number => {
    if (f === n - 1 && c === n - 1) return 1;
    visto[f]![c] = true;
    let total = 0;
    for (const [df, dc] of LADOS) {
      const [nf, nc] = [f + df, c + dc];
      if (nf >= 0 && nc >= 0 && nf < n && nc < n && !visto[nf]![nc])
        total += ir(nf, nc);
    }
    visto[f]![c] = false;
    return total;
  };
  return ir(0, 0);
}

export interface PasoCaminos {
  camino: readonly string[];
  probados: number;
  total: number;
  mejor: number | undefined;
  fin: boolean;
  texto: string;
}

const TOPE_CAMINOS = 16;

export function trazarCaminos(g: Grafo, s: string, t: string): PasoCaminos[] {
  const todos = caminosSimples(g, s, t);
  const total = todos.length;
  const pasos: PasoCaminos[] = [
    {
      camino: [s],
      probados: 0,
      total,
      mejor: undefined,
      fin: false,
      texto: `Quieres ir de ${s} a ${t}. La forma ingenua: probar cada camino y quedarte con el más corto.`,
    },
  ];
  let mejor: number | undefined;
  todos.slice(0, TOPE_CAMINOS).forEach((camino, k) => {
    const largo = camino.length - 1;
    const gana = mejor === undefined || largo < mejor;
    if (gana) mejor = largo;
    pasos.push({
      camino,
      probados: k + 1,
      total,
      mejor,
      fin: false,
      texto: `Camino ${k + 1}: ${camino.join(", ")}. Tiene longitud ${largo}${gana ? ", el mejor hasta ahora." : "."}`,
    });
  });
  const mejores = todos.reduce<string[] | undefined>(
    (m, c) => (!m || c.length < m.length ? c : m),
    undefined,
  );
  pasos.push({
    camino: mejores ?? [],
    probados: total,
    total,
    mejor: mejores ? mejores.length - 1 : undefined,
    fin: true,
    texto: mejores
      ? `De ${total} ${total === 1 ? "camino" : "caminos"}, el más corto tiene ${mejores.length - 1} ${mejores.length === 2 ? "arista" : "aristas"}. Para saberlo hubo que probarlos todos.`
      : `No hay ningún camino de ${s} a ${t}.`,
  });
  return pasos;
}

export interface PasoLista {
  u?: string;
  arista?: readonly [string, string];
  entradas: number;
  texto: string;
  pregunta?: Pregunta;
}

export function trazarLista(g: Grafo): PasoLista[] {
  const lista = listaDeAdyacencia(g);
  const entradas = [...lista.values()].reduce((n, l) => n + l.length, 0);
  const E = g.aristas.length;
  const mayor = [...g.vertices].sort(
    (a, b) => lista.get(b)!.length - lista.get(a)!.length,
  )[0]!;
  const vecino = lista.get(mayor)!.at(-1);
  const pasos: PasoLista[] = [
    {
      entradas,
      texto: "A cada vértice le toca una lista con sus vecinos.",
    },
    {
      u: mayor,
      entradas,
      texto: `Los vecinos de ${mayor} son ${lista.get(mayor)!.join(", ") || "nadie"}. Siempre se miran de menor a mayor, y así cada recorrido sale igual.`,
    },
  ];
  if (vecino)
    pasos.push({
      arista: [mayor, vecino],
      entradas,
      texto: `La arista ${mayor}-${vecino} está en dos listas: ${vecino} en la de ${mayor}, y ${mayor} en la de ${vecino}.`,
      pregunta: {
        texto: `El grafo tiene ${E} ${E === 1 ? "arista" : "aristas"}. ¿Cuántos vecinos hay escritos en total, sumando todas las listas?`,
        opciones: enOrden([String(E), String(entradas), String(E * E)]),
        respuesta: String(entradas),
        pista: "Cada arista aparece una vez en la lista de cada extremo.",
      },
    });
  pasos.push({
    entradas,
    texto: `En total, ${entradas} entradas: 2 × ${E}. Este número volverá cuando contemos lo que cuesta recorrer el grafo.`,
  });
  return pasos;
}

export function aristasQueSaltan(g: Grafo, s: string): number {
  const { dist } = finalDe(g, s);
  return g.aristas.filter(({ a, b }) => {
    const [x, y] = [dist[a] ?? null, dist[b] ?? null];
    return x !== null && y !== null && Math.abs(x - y) > 1;
  }).length;
}

export interface PasoPrueba {
  fase: "capas" | "reto" | "existe" | "supon" | "previo" | "contra" | "cierre";
  v?: string;
  u?: string;
  camino: readonly string[];
  saltan: number;
  comprobados: number;
  texto: string;
  pregunta?: Pregunta;
}

export function trazarPrueba(g: Grafo, s: string): PasoPrueba[] {
  const { dist, padre } = finalDe(g, s);
  const alcanzados = g.vertices.filter((x) => dist[x] !== null);
  const comprobados = alcanzados.filter((t) => {
    const largos = caminosSimples(g, s, t).map((c) => c.length - 1);
    return Math.min(...largos) === dist[t];
  }).length;
  const comun = { saltan: aristasQueSaltan(g, s), comprobados, camino: [] };
  const v = alcanzados.reduce((m, x) => (dist[x]! >= dist[m]! ? x : m), s);
  const pasos: PasoPrueba[] = [
    {
      ...comun,
      fase: "capas",
      texto:
        "Cada franja es una capa. Mira las aristas: unen la misma capa o dos capas seguidas. Ninguna salta.",
      pregunta: {
        texto:
          "¿Podría una arista unir un vértice de la capa 0 con uno de la capa 2?",
        opciones: ["Sí", "No"],
        respuesta: "No",
        pista:
          "Si la capa 0 tocara a ese vértice, sería su vecino, y los vecinos de la capa 0 están en la capa 1.",
      },
    },
    {
      ...comun,
      fase: "reto",
      texto:
        "Intenta romperlo: toca dos vértices para unirlos con una arista, o toca una arista para quitarla. Los vértices se mueven a su capa, y ninguna arista salta.",
    },
  ];
  if (v !== s) {
    const camino = [v];
    while (padre[camino[0]!]) camino.unshift(padre[camino[0]!]!);
    const u = padre[v]!;
    const d = dist[v]!;
    pasos.push(
      {
        ...comun,
        fase: "existe",
        v,
        camino,
        texto: `dist nunca queda por debajo de la distancia real: dist[${v}] = ${d} porque el camino ${camino.join(", ")} existe de verdad.`,
      },
      {
        ...comun,
        fase: "supon",
        v,
        camino: [],
        texto: `¿Y por encima? Suponte que algún vértice quedó con dist mayor que su distancia real. Toma el que esté más cerca del origen entre los que fallan. Llámalo v; aquí imagínalo en ${v}.`,
      },
      {
        ...comun,
        fase: "previo",
        v,
        u,
        camino: [u, v],
        texto: `Mira el vértice u anterior a v en un camino más corto; aquí, ${u}. Está más cerca que v, así que su dist está bien, y salió de la cola en una capa anterior.`,
      },
      {
        ...comun,
        fase: "contra",
        v,
        u,
        camino: [u, v],
        texto: `Cuando salió u, o descubrió a v, o v ya estaba descubierto desde una capa igual o anterior. En los dos casos dist[v] ≤ dist[u] + 1, la distancia real. Contradicción: no existe tal vértice.`,
      },
    );
  }
  pasos.push({
    ...comun,
    fase: "cierre",
    camino: [],
    texto: `El primer descubrimiento de un vértice es el más corto, porque las capas se visitan en orden. Aquí se comprobó contra todos los caminos: ${comprobados} de ${alcanzados.length} coinciden.`,
  });
  return pasos;
}

export interface PasoPadres {
  fase: "pregunta" | "arbol" | "sube" | "invierte" | "nada";
  padre: Readonly<Record<string, string | null>>;
  dist: Readonly<Record<string, number | null>>;
  arbol: boolean;
  subida: readonly string[];
  camino: readonly string[];
  alcanzable: boolean;
  texto: string;
  pregunta?: Pregunta;
}

export function trazarPadres(g: Grafo, s: string, t: string): PasoPadres[] {
  const { dist, padre } = finalDe(g, s);
  const ady = listaDeAdyacencia(g);
  const alcanzable = dist[t] !== null;
  const comun = {
    padre,
    dist,
    arbol: true,
    subida: [],
    camino: [],
    alcanzable,
  };
  const disputado = g.vertices.find(
    (v) =>
      v !== s &&
      dist[v] !== null &&
      ady.get(v)!.filter((u) => dist[u] === dist[v]! - 1).length > 1,
  );
  const pasos: PasoPadres[] = [];
  if (disputado) {
    const candidatos = ady
      .get(disputado)!
      .filter((u) => dist[u] === dist[disputado]! - 1);
    pasos.push({
      ...comun,
      fase: "pregunta",
      arbol: false,
      texto: `Al descubrir ${disputado}, BFS anota quién lo descubrió: padre[${disputado}] = ${padre[disputado]}.`,
      pregunta: {
        texto: `${disputado} tiene dos vecinos en la capa anterior: ${candidatos.join(" y ")}. ¿Quién lo descubrió?`,
        opciones: enOrden(candidatos),
        respuesta: padre[disputado]!,
        pista: "Entre los dos, salió primero de la cola el que entró primero.",
      },
    });
  }
  pasos.push({
    ...comun,
    fase: "arbol",
    texto:
      "Al descubrir v desde u se anota padre[v] ← u. Cada flecha apunta al vértice que descubrió a otro.",
  });
  if (!alcanzable) {
    pasos.push({
      ...comun,
      fase: "nada",
      subida: [t],
      texto: `padre[${t}] = nada, y ${t} no es el origen: no hay camino hasta ahí.`,
    });
    return pasos;
  }
  const subida = [t];
  pasos.push({
    ...comun,
    fase: "sube",
    subida: [...subida],
    texto:
      t === s
        ? `${t} es el origen: el camino es solo ${t}.`
        : `Empieza en el destino, ${t}.`,
  });
  while (subida.at(-1) !== s) {
    const v = subida.at(-1)!;
    const p = padre[v]!;
    subida.push(p);
    pasos.push({
      ...comun,
      fase: "sube",
      subida: [...subida],
      texto: `padre[${v}] = ${p}.`,
    });
  }
  const camino = [...subida].reverse();
  pasos.push({
    ...comun,
    fase: "invierte",
    subida: [...subida],
    camino,
    texto: `Llegaste al origen. La lista salió al revés; invertida es el camino: ${camino.join(", ")}.`,
  });
  return pasos;
}

export interface Ruta {
  camino: readonly string[];
  tramos: number;
  minutos: number;
}

const minutosDe = (g: Grafo, c: readonly string[]) =>
  c.slice(1).reduce((n, v, k) => n + (aristaEntre(g, c[k]!, v)?.peso ?? 1), 0);

const rutaDe = (g: Grafo, camino: readonly string[]): Ruta => ({
  camino,
  tramos: camino.length - 1,
  minutos: minutosDe(g, camino),
});

export function compararPesos(g: Grafo, s: string, t: string) {
  const { padre, dist } = finalDe(g, s);
  if (dist[t] === null) return { bfs: null, barato: null };
  const camino = [t];
  while (camino[0] !== s) camino.unshift(padre[camino[0]!]!);
  const rutas = caminosSimples(g, s, t).map((c) => rutaDe(g, c));
  const barato = rutas.reduce((m, r) =>
    r.minutos < m.minutos || (r.minutos === m.minutos && r.tramos < m.tramos)
      ? r
      : m,
  );
  return { bfs: rutaDe(g, camino), barato };
}

export interface PasoPesos {
  fase: "inicio" | "bfs" | "barato" | "veredicto";
  resaltar: readonly string[];
  bfs: Ruta | null;
  barato: Ruta | null;
  acierta: boolean | undefined;
  texto: string;
  pregunta?: Pregunta;
}

export function trazarPesos(g: Grafo, s: string, t: string): PasoPesos[] {
  const { bfs, barato } = compararPesos(g, s, t);
  if (!bfs || !barato)
    return [
      {
        fase: "inicio",
        resaltar: [],
        bfs,
        barato,
        acierta: undefined,
        texto: `No hay camino de ${s} a ${t}. Elige otro destino.`,
      },
    ];
  const ver = (c: readonly string[]) => c.join(", ");
  const acierta = bfs.minutos === barato.minutos;
  const otros = caminosSimples(g, s, t).map(ver);
  const comun = { bfs, barato };
  return [
    {
      ...comun,
      fase: "inicio",
      resaltar: [],
      acierta: undefined,
      texto: `Quieres ir de ${s} a ${t}. El número sobre cada arista son minutos.`,
      ...(otros.length > 1
        ? {
            pregunta: {
              texto: "BFS no mira los números. ¿Qué camino te da?",
              opciones: enOrden(otros).slice(0, 4),
              respuesta: ver(bfs.camino),
              pista: "BFS encuentra el camino con menos aristas.",
            },
          }
        : {}),
    },
    {
      ...comun,
      fase: "bfs",
      resaltar: bfs.camino,
      acierta: undefined,
      texto: `BFS da ${ver(bfs.camino)}: ${bfs.tramos} ${bfs.tramos === 1 ? "tramo" : "tramos"} y ${bfs.minutos} minutos.`,
    },
    {
      ...comun,
      fase: "barato",
      resaltar: barato.camino,
      acierta: undefined,
      texto: `Probando todos los caminos, el más barato es ${ver(barato.camino)}: ${barato.tramos} ${barato.tramos === 1 ? "tramo" : "tramos"} y ${barato.minutos} minutos.`,
    },
    {
      ...comun,
      fase: "veredicto",
      resaltar: bfs.camino,
      acierta,
      texto: acierta
        ? "Aquí BFS acierta. Si todos los pesos son iguales siempre acierta: contar aristas equivale a sumar pesos."
        : `Si importan los minutos, BFS se equivoca por ${bfs.minutos - barato.minutos}: nunca miró los pesos. Si importan los tramos, acierta.`,
    },
  ];
}

export interface PasoLecturas {
  fase: "inicio" | "sale" | "fin";
  u?: string;
  vecinos: number;
  lista: number;
  matriz: number;
  atendidos: readonly string[];
  peorLista: number;
  peorMatriz: number;
  texto: string;
  pregunta?: Pregunta;
}

export function trazarLecturas(
  g: Grafo,
  s: string,
  preguntar = true,
): PasoLecturas[] {
  const ady = listaDeAdyacencia(g);
  const { atendidos: orden } = finalDe(g, s);
  const V = g.vertices.length;
  const E = g.aristas.length;
  const peorLista = V + 2 * E;
  const peorMatriz = V * V;
  const comun = { peorLista, peorMatriz };
  const preguntaDe = (u: string): Pregunta => {
    const k = ady.get(u)!.length;
    return {
      texto: `Ahora sale ${u}, con ${k} ${k === 1 ? "vecino" : "vecinos"}. ¿Cuántas casillas lee la matriz?`,
      opciones: enOrden([String(k), String(k + 1), String(V)]),
      respuesta: String(V),
      pista: "La matriz no sabe dónde están los vecinos: mira toda la fila.",
    };
  };
  const pregunta = (k: number) =>
    preguntar && k === 0 && orden[1] ? { pregunta: preguntaDe(orden[1]) } : {};
  const pasos: PasoLecturas[] = [
    {
      ...comun,
      fase: "inicio",
      vecinos: 0,
      lista: 0,
      matriz: 0,
      atendidos: [],
      texto: `El mismo grafo escrito de dos formas: las listas de vecinos y una matriz, con una marca en la fila u, columna v si esa arista existe. Cuenta cada lectura de BFS.`,
    },
  ];
  let lista = 0;
  let matriz = 0;
  orden.forEach((u, k) => {
    const vecinos = ady.get(u)!.length;
    lista += 1 + vecinos;
    matriz += V;
    pasos.push({
      ...comun,
      fase: "sale",
      u,
      vecinos,
      lista,
      matriz,
      atendidos: orden.slice(0, k + 1),
      texto: `Sale ${u}. La lista lee ${u} y sus ${vecinos} vecinos: ${1 + vecinos} lecturas. La matriz lee las ${V} casillas de su fila.`,
      ...pregunta(k),
    });
  });
  pasos.push({
    ...comun,
    fase: "fin",
    vecinos: 0,
    lista,
    matriz,
    atendidos: orden,
    texto: `Lista: ${lista} lecturas. Matriz: ${matriz}. Si todo se alcanzara, serían V + 2E = ${peorLista} y V² = ${peorMatriz}.`,
  });
  return pasos;
}

function azar(semilla: number) {
  let x = semilla >>> 0;
  return (n: number) => {
    x = (x + 0x6d2b79f5) >>> 0;
    let t = Math.imul(x ^ (x >>> 15), 1 | x);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) % n;
  };
}

export function medirLecturas(V: number, E: number, semilla: number) {
  const r = azar(semilla);
  const ady: number[][] = Array.from({ length: V }, () => []);
  const matriz = new Uint8Array(V * V);
  const unir = (a: number, b: number) => {
    if (a === b || matriz[a * V + b]) return false;
    matriz[a * V + b] = 1;
    matriz[b * V + a] = 1;
    ady[a]!.push(b);
    ady[b]!.push(a);
    return true;
  };
  for (let v = 1; v < V; v += 1) unir(v, r(v));
  let faltan = E - (V - 1);
  if (2 * E >= V * (V - 1)) {
    for (let a = 0; a < V; a += 1)
      for (let b = a + 1; b < V; b += 1) unir(a, b);
    faltan = 0;
  }
  while (faltan > 0) if (unir(r(V), r(V))) faltan -= 1;

  const correr = (
    leerVecinos: (u: number, ver: (v: number) => void) => void,
  ) => {
    const visto = new Uint8Array(V);
    const cola = new Int32Array(V);
    let [cabeza, fin] = [0, 1];
    visto[0] = 1;
    while (cabeza < fin) {
      const u = cola[cabeza]!;
      cabeza += 1;
      leerVecinos(u, (v) => {
        if (visto[v]) return;
        visto[v] = 1;
        cola[fin] = v;
        fin += 1;
      });
    }
  };

  let lista = 0;
  correr((u, ver) => {
    lista += 1;
    for (const v of ady[u]!) {
      lista += 1;
      ver(v);
    }
  });
  let lecturasMatriz = 0;
  correr((u, ver) => {
    for (let v = 0; v < V; v += 1) {
      lecturasMatriz += 1;
      if (matriz[u * V + v]) ver(v);
    }
  });
  return { lista, matriz: lecturasMatriz };
}

export type Densidad = "dispersos" | "densos";

export const MARCAS_V = [125, 250, 500, 1000] as const;

export interface PasoCrecer {
  hasta: number;
  marcas: readonly number[];
  series: readonly {
    nombre: string;
    valores: readonly number[];
    tono: "heroe" | "base";
  }[];
  V: number;
  E: number;
  lista: number;
  matriz: number;
  texto: string;
  pregunta?: Pregunta;
}

export function trazarCrecer(densidad: Densidad): PasoCrecer[] {
  const medidas = MARCAS_V.map((V) => {
    const E = densidad === "dispersos" ? 5 * V : (V * (V - 1)) / 2;
    return { V, E, ...medirLecturas(V, E, V) };
  });
  const series = [
    {
      nombre: "Lista",
      valores: medidas.map((m) => m.lista),
      tono: "heroe" as const,
    },
    {
      nombre: "Matriz",
      valores: medidas.map((m) => m.matriz),
      tono: "base" as const,
    },
  ];
  return medidas.map((m, k) => {
    const siguiente = medidas[k + 1];
    const veces = siguiente ? siguiente.matriz / m.matriz : 0;
    return {
      ...m,
      hasta: k + 1,
      marcas: MARCAS_V,
      series,
      texto:
        densidad === "dispersos"
          ? `Con ${m.V} vértices y ${m.E} aristas: la lista lee ${m.lista}; la matriz, ${m.matriz}.`
          : `Con ${m.V} vértices, todos unidos con todos: ${m.E} aristas. Lista y matriz leen lo mismo, ${m.lista}.`,
      ...(k === 1 && siguiente
        ? {
            pregunta: {
              texto: `Si V se duplica, de ${m.V} a ${siguiente.V}, ¿por cuánto se multiplican las lecturas de la matriz?`,
              opciones: ["× 2", "× 4", "× 8"],
              respuesta: `× ${veces}`,
              pista:
                "Cada vértice lee su fila, y las filas se hacen más largas a la vez que hay más vértices.",
            },
          }
        : {}),
    };
  });
}

export interface PasoAncho extends PasoBfs {
  capaMayor: number;
}

export function trazarAncho(g: Grafo, s: string): PasoAncho[] {
  const pasos = trazarBfs(g, s, { detalle: "vertice" });
  const final = pasos.at(-1)!;
  const capaMayor = Math.max(...capasDe(final.dist).map((c) => c.length));
  const V = g.vertices.length;
  const opciones = [...new Set([1, capaMayor, final.maxCola, V])];
  return pasos.map((p, k) => ({
    ...p,
    capaMayor,
    ...(k === 0 && opciones.length > 1
      ? {
          pregunta: {
            texto:
              "Antes de correrlo: ¿cuántos vértices llegarán a estar en la cola a la vez?",
            opciones: opciones.sort((a, b) => a - b).map(String),
            respuesta: String(final.maxCola),
            pista:
              "Busca el grupo más grande de vértices a la misma distancia.",
          },
        }
      : {}),
    texto:
      k === pasos.length - 1
        ? `La cola llegó a ${p.maxCola} a la vez, y la capa más ancha tiene ${capaMayor}. Como cada vértice entra una sola vez, nunca pasa de V − 1 = ${V - 1} si el origen ya salió.`
        : p.texto,
  }));
}

export function desplazamientosAlVaciar(n: number): number {
  const a = Array.from({ length: n }, (_, k) => k);
  let total = 0;
  while (a.length) {
    total += a.length - 1;
    a.shift();
  }
  return total;
}

export interface PasoVaciar {
  fase: "inicio" | "saca" | "fin";
  hojas: number;
  array: readonly number[];
  anillo: readonly (number | null)[];
  cabeza: number;
  desplazamientos: number;
  ultima: number;
  saltosCabeza: number;
  medido999: number;
  texto: string;
  pregunta?: Pregunta;
}

export function trazarVaciar(hojas: number): PasoVaciar[] {
  const array = Array.from({ length: hojas }, (_, k) => k + 1);
  const anillo: (number | null)[] = [null, ...array];
  const medido999 = desplazamientosAlVaciar(999);
  let cabeza = 1;
  let desplazamientos = 0;
  let saltosCabeza = 0;
  const pasos: PasoVaciar[] = [];
  const foto = (
    fase: PasoVaciar["fase"],
    ultima: number,
    texto: string,
    extra: Partial<PasoVaciar> = {},
  ) =>
    pasos.push({
      fase,
      hojas,
      array: [...array],
      anillo: [...anillo],
      cabeza,
      desplazamientos,
      ultima,
      saltosCabeza,
      medido999,
      texto,
      ...extra,
    });
  foto(
    "inicio",
    0,
    `Salió el centro y entraron sus ${hojas} hojas. Ahora hay que vaciar la cola, una salida a la vez.`,
  );
  let vuelta = 0;
  while (array.length) {
    vuelta += 1;
    const movidos = array.length - 1;
    const sale = array.shift()!;
    desplazamientos += movidos;
    anillo[cabeza] = null;
    cabeza = (cabeza + 1) % anillo.length;
    saltosCabeza += 1;
    const quedan = array.length;
    const pregunta =
      vuelta === 1 && quedan >= 1
        ? {
            pregunta: {
              texto: `Quedan ${quedan} en el array. ¿Cuántos valores se mueven en la próxima salida?`,
              opciones: enOrden([
                String(quedan - 1),
                String(quedan),
                String(1),
              ]),
              respuesta: String(quedan - 1),
              pista: "Sale el primero, y todos los demás bajan una posición.",
            },
          }
        : {};
    if (quedan)
      foto(
        "saca",
        movidos,
        `Sale ${sale}. Con borrar(0), los ${movidos} que quedaban bajan un lugar. En el buffer circular solo avanza la cabeza.`,
        pregunta,
      );
  }
  foto(
    "fin",
    0,
    `Vacía. El array hizo ${desplazamientos} desplazamientos; el buffer, ninguno. Con 999 hojas serían ${miles(medido999)}: medido, no estimado.`,
  );
  return pasos;
}

export interface Laberinto {
  filas: number;
  columnas: number;
  muros: ReadonlySet<string>;
}

export type LecturaLaberinto =
  { ok: true; laberinto: Laberinto } | { ok: false; error: string };

export function leerLaberinto(texto: string): LecturaLaberinto {
  const filas = texto
    .split("\n")
    .map((f) => f.replaceAll(" ", ""))
    .filter(Boolean);
  if (!filas.length) return { ok: false, error: "Dibuja al menos una fila." };
  const columnas = filas[0]!.length;
  if (filas.some((f) => f.length !== columnas))
    return { ok: false, error: "Todas las filas deben tener el mismo largo." };
  const muros = new Set<string>();
  for (const [f, fila] of filas.entries())
    for (const [c, marca] of [...fila].entries()) {
      if (marca === "#") muros.add(`${f},${c}`);
      else if (marca !== ".")
        return {
          ok: false,
          error: "Usa solo # para los muros y . para lo libre.",
        };
    }
  return { ok: true, laberinto: { filas: filas.length, columnas, muros } };
}

function laberintoFijo(texto: string): Laberinto {
  const l = leerLaberinto(texto);
  if (!l.ok) throw new Error(l.error);
  return l.laberinto;
}

export const LABERINTO = laberintoFijo("#...\n..#.\n.#..\n...#");

export const LABERINTOS: readonly {
  nombre: string;
  laberinto: Laberinto;
  origen: string;
  destino: string;
}[] = [
  {
    nombre: "El del texto",
    laberinto: LABERINTO,
    origen: "3,0",
    destino: "0,3",
  },
  {
    nombre: "Sin muros",
    laberinto: laberintoFijo(".....\n.....\n.....\n.....\n....."),
    origen: "0,0",
    destino: "4,4",
  },
  {
    nombre: "Serpiente",
    laberinto: laberintoFijo(".....\n####.\n.....\n.####\n....."),
    origen: "0,0",
    destino: "4,4",
  },
];

const LADOS = [
  [-1, 0],
  [1, 0],
  [0, -1],
  [0, 1],
] as const;

const NOMBRE_LADO = ["arriba", "abajo", "izquierda", "derecha"] as const;

export const libre = (l: Laberinto, f: number, c: number) =>
  f >= 0 &&
  c >= 0 &&
  f < l.filas &&
  c < l.columnas &&
  !l.muros.has(`${f},${c}`);

export const casillaDe = (id: string) =>
  id.split(",").map(Number) as [number, number];

export function vecinosCasilla(l: Laberinto, id: string): string[] {
  const [f, c] = casillaDe(id);
  return LADOS.filter(([df, dc]) => libre(l, f + df, c + dc)).map(
    ([df, dc]) => `${f + df},${c + dc}`,
  );
}

export interface PasoVecinos {
  u: string;
  mira?: readonly [number, number];
  estado?: "fuera" | "muro" | "libre";
  vecinos: readonly string[];
  fase: "inicio" | "prueba" | "fin";
  texto: string;
  pregunta?: Pregunta;
}

export function trazarVecinos(l: Laberinto, u: string): PasoVecinos[] {
  const [f, c] = casillaDe(u);
  const total = vecinosCasilla(l, u).length;
  const pasos: PasoVecinos[] = [
    {
      u,
      vecinos: [],
      fase: "inicio",
      texto: `Nadie escribió la lista de vecinos de la casilla ${u}. Se calcula ahora, probando los cuatro lados.`,
      pregunta: {
        texto: `¿Cuántos vecinos tiene la casilla ${u}?`,
        opciones: ["0", "1", "2", "3", "4"],
        respuesta: String(total),
        pista:
          "Cuenta los cuatro lados: ni fuera del dibujo ni un muro cuentan.",
      },
    },
  ];
  const vecinos: string[] = [];
  LADOS.forEach(([df, dc], k) => {
    const [nf, nc] = [f + df, c + dc];
    const dentro = nf >= 0 && nc >= 0 && nf < l.filas && nc < l.columnas;
    const estado = !dentro ? "fuera" : libre(l, nf, nc) ? "libre" : "muro";
    if (estado === "libre") vecinos.push(`${nf},${nc}`);
    pasos.push({
      u,
      mira: [nf, nc],
      estado,
      vecinos: [...vecinos],
      fase: "prueba",
      texto: `${NOMBRE_LADO[k]}: ${
        estado === "fuera"
          ? "se sale del dibujo."
          : estado === "muro"
            ? "es un muro."
            : `libre, ${nf},${nc} es vecino.`
      }`,
    });
  });
  pasos.push({
    u,
    vecinos,
    fase: "fin",
    texto: `vecinos(${u}) da ${vecinos.join(" y ") || "nada"}. Como mucho serán cuatro, y no se guardó nada.`,
  });
  return pasos;
}

export interface PasoLaberinto {
  fase: "inicio" | "saca" | "fin";
  u?: string;
  nuevos: readonly string[];
  cola: readonly string[];
  dist: Readonly<Record<string, number>>;
  miradas: number;
  libres: number;
  maxCola: number;
  camino: readonly string[];
  texto: string;
  pregunta?: Pregunta;
}

export function trazarLaberinto(
  l: Laberinto,
  origen: string,
  destino: string,
  preguntar = false,
): PasoLaberinto[] {
  const libres = l.filas * l.columnas - l.muros.size;
  const dist: Record<string, number> = { [origen]: 0 };
  const padre: Record<string, string> = {};
  const cola = [origen];
  const pasos: PasoLaberinto[] = [];
  let miradas = 0;
  let maxCola = 1;
  const foto = (
    fase: PasoLaberinto["fase"],
    texto: string,
    extra: Partial<PasoLaberinto> = {},
  ) =>
    pasos.push({
      fase,
      nuevos: [],
      cola: [...cola],
      dist: { ...dist },
      miradas,
      libres,
      maxCola,
      camino: [],
      texto,
      ...extra,
    });
  foto(
    "inicio",
    `El mismo algoritmo: una cola, un marcado al meter y una distancia. Empieza en ${origen}.`,
  );
  while (cola.length) {
    const u = cola.shift()!;
    miradas += LADOS.length;
    const nuevos: string[] = [];
    for (const v of vecinosCasilla(l, u)) {
      if (dist[v] !== undefined) continue;
      dist[v] = dist[u]! + 1;
      padre[v] = u;
      cola.push(v);
      nuevos.push(v);
    }
    maxCola = Math.max(maxCola, cola.length);
    foto(
      "saca",
      nuevos.length
        ? `Sale ${u}, a ${dist[u]} pasos. Marca ${nuevos.join(" y ")} con ${dist[u]! + 1}.`
        : `Sale ${u}, a ${dist[u]} pasos. No tiene vecinos nuevos.`,
      { u, nuevos },
    );
  }
  const d = dist[destino];
  const camino: string[] = [];
  if (d !== undefined) {
    let v: string | undefined = destino;
    while (v !== undefined) {
      camino.unshift(v);
      v = padre[v];
    }
  }
  if (preguntar && d !== undefined)
    pasos[0]!.pregunta = {
      texto: `Antes de correrlo: ¿a cuántos pasos queda la salida?`,
      opciones: [...new Set([d, d + 2, Math.max(0, d - 2)])]
        .sort((a, b) => a - b)
        .map(String),
      respuesta: String(d),
      pista: "Sigue el pasillo con el dedo: cada paso va a una casilla vecina.",
    };
  foto(
    "fin",
    d === undefined
      ? `La cola se vació y la salida ${destino} no se alcanzó: los muros la encierran.`
      : `La salida está a ${d} pasos: el camino con menos movimientos, siguiendo los padres. Costo: ${libres} casillas y ${miradas} miradas, como mucho 4 por casilla.`,
    { camino },
  );
  return pasos;
}
