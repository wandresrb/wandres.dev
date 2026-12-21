import {
  comparar,
  leerAristas,
  listaDeAdyacencia,
  type Grafo,
} from "./alg-grafo";
import type { Pregunta } from "./alg-pregunta";
import { finalDe, miles } from "./bfs";

function fijo(texto: string, dirigido = false): Grafo {
  const l = leerAristas(texto, { dirigido });
  if (!l.ok) throw new Error(l.error);
  return l.grafo;
}

export const EJEMPLO = fijo("0->1, 0->2, 1->3, 2->3, 3->4, 5->4", true);

export const CON_CICLO = fijo("0->1, 0->2, 1->3, 2->3, 3->4, 5->4, 4->1", true);

export const REJILLA_EJEMPLO: Record<string, readonly [number, number]> = {
  "0": [0, 1],
  "1": [1, 0],
  "2": [1, 2],
  "3": [2, 1],
  "4": [3, 1],
  "5": [3, 2],
};

export const PILA_EJEMPLO = fijo("0-1, 0-2, 1-3, 2-3, 3-4");

export const REJILLA_PILA: Record<string, readonly [number, number]> = {
  "0": [0, 1],
  "1": [1, 0],
  "2": [1, 2],
  "3": [2, 1],
  "4": [3, 1],
};

export const PIEZAS = fijo("0-1, 1-2, 3-4, 6-7, 7-8, 6-8, 5");

export const REJILLA_PIEZAS: Record<string, readonly [number, number]> = {
  "0": [0, 0],
  "1": [1, 0],
  "2": [2, 0],
  "3": [0, 1],
  "4": [1, 1],
  "5": [2, 1],
  "6": [0, 2],
  "7": [1, 2],
  "8": [0.5, 3],
};

export type Estado = "sin-visitar" | "abierto" | "cerrado";

export type Marca = "tres-estados" | "booleano";

export type FaseDfs = "inicio" | "arranque" | "entra" | "mira" | "sale" | "fin";

export interface Barra {
  id: string;
  fila: number;
  entra: number;
  sale: number | null;
}

export interface Vista {
  a: string;
  b: string;
  llega: Estado;
}

export interface PasoDfs {
  fase: FaseDfs;
  grafo: Grafo;
  u?: string;
  v?: string;
  llega?: Estado;
  estado: Readonly<Record<string, Estado>>;
  padre: Readonly<Record<string, string | null>>;
  hilo: readonly string[];
  maxHilo: number;
  filas: number;
  entrada: readonly string[];
  salida: readonly string[];
  barras: readonly Barra[];
  reloj: number;
  vistas: readonly Vista[];
  ciclos: readonly (readonly string[])[];
  alarmas: number;
  leidos: Readonly<Record<string, number>>;
  lecturas: number;
  arranques: readonly string[];
  marca: Marca;
  texto: string;
  pregunta?: Pregunta;
}

export interface OpcionesDfs {
  desde?: string;
  marca?: Marca;
  relato?: "algoritmo" | "hilo";
}

const y = (l: readonly string[]) =>
  l.length > 1 ? `${l.slice(0, -1).join(", ")} y ${l.at(-1)}` : (l[0] ?? "");

const enOrden = (opciones: readonly string[]) => [...new Set(opciones)].sort();

export function trazarDfs(g: Grafo, opciones: OpcionesDfs = {}): PasoDfs[] {
  const { desde, marca = "tres-estados", relato = "algoritmo" } = opciones;
  const enHilo = relato === "hilo";
  const conMiradas = !enHilo && g.dirigido;
  const booleano = marca === "booleano";
  const ady = listaDeAdyacencia(g);
  const estado: Record<string, Estado> = Object.fromEntries(
    g.vertices.map((v) => [v, "sin-visitar" as Estado]),
  );
  const padre: Record<string, string | null> = Object.fromEntries(
    g.vertices.map((v) => [v, null]),
  );
  const leidos: Record<string, number> = Object.fromEntries(
    g.vertices.map((v) => [v, 0]),
  );
  const hilo: string[] = [];
  const entrada: string[] = [];
  const salida: string[] = [];
  const barras: Barra[] = [];
  const vistas: Vista[] = [];
  const ciclos: string[][] = [];
  const arranques: string[] = [];
  const pasos: PasoDfs[] = [];
  let reloj = 0;
  let maxHilo = 0;
  let alarmas = 0;
  let lecturas = 0;

  const foto = (fase: FaseDfs, texto: string, extra: Partial<PasoDfs> = {}) =>
    pasos.push({
      fase,
      grafo: g,
      estado: { ...estado },
      padre: { ...padre },
      hilo: [...hilo],
      maxHilo,
      filas: 0,
      entrada: [...entrada],
      salida: [...salida],
      barras: barras.map((b) => ({ ...b })),
      reloj,
      vistas: [...vistas],
      ciclos: [...ciclos],
      alarmas,
      leidos: { ...leidos },
      lecturas,
      arranques: [...arranques],
      marca,
      texto,
      ...extra,
    });

  const visitar = (u: string) => {
    const quien = hilo.at(-1);
    estado[u] = "abierto";
    hilo.push(u);
    maxHilo = Math.max(maxHilo, hilo.length);
    entrada.push(u);
    lecturas += 1;
    barras.push({ id: u, fila: hilo.length - 1, entra: reloj, sale: null });
    const barra = barras.at(-1)!;
    reloj += 1;
    foto(
      "entra",
      enHilo
        ? quien === undefined
          ? `Empiezas en ${u}. Atas el hilo aquí.`
          : `De ${quien} sales por la primera puerta sin pisar: ${u}. El hilo se alarga.`
        : quien === undefined
          ? `Entra en ${u}: se abre su llamada y va a la lista de entradas.`
          : `${quien} encuentra a ${u} sin visitar y lo llama. ${u} se abre, y ${quien} sigue abierto esperándolo.`,
      { u },
    );
    for (const v of ady.get(u)!) {
      leidos[u] = (leidos[u] ?? 0) + 1;
      lecturas += 1;
      const llega = estado[v]!;
      if (conMiradas || llega === "sin-visitar")
        vistas.push({ a: u, b: v, llega });
      if (llega === "sin-visitar") {
        padre[v] = u;
        visitar(v);
        continue;
      }
      if (!conMiradas) continue;
      const cierra = llega === "abierto";
      const camino = cierra ? [...hilo.slice(hilo.indexOf(v)), v] : [];
      if (cierra) ciclos.push(camino);
      if (booleano || cierra) alarmas += 1;
      if (booleano) {
        foto(
          "mira",
          `${u} mira a ${v}: ya está visitado, y este código avisa de un ciclo. Con un solo dato no puede saber más.`,
          { u, v, llega },
        );
      } else {
        foto(
          "mira",
          cierra
            ? `${u} mira a ${v}, y ${v} está abierto: su llamada sigue activa, así que se llegó a ${u} desde ${v}. Esta arista lo cierra: ciclo ${camino.join(" → ")}.`
            : `${u} mira a ${v}, y ${v} está cerrado: ya se terminó con él y no se llegó a ${u}. No se entra, y no hay ciclo.`,
          { u, v, llega },
        );
      }
    }
    estado[u] = "cerrado";
    hilo.pop();
    salida.push(u);
    barra.sale = reloj;
    reloj += 1;
    const vuelve = hilo.at(-1);
    foto(
      "sale",
      enHilo
        ? vuelve === undefined
          ? `Desde ${u} no hay nada nuevo, y estás donde ataste el hilo: se acabó.`
          : `Desde ${u} ya no hay puerta nueva. Recoges hilo y vuelves a ${vuelve}.`
        : vuelve === undefined
          ? `${u} no tiene más vecinos por mirar: se cierra. Esta llamada era la primera, y no queda ninguna abierta.`
          : `${u} no tiene más vecinos por mirar: se cierra, va a la lista de salidas y sigue ${vuelve}.`,
      { u },
    );
  };

  foto(
    "inicio",
    enHilo
      ? `Vas a recorrer con un hilo: avanzas mientras haya una puerta nueva, y cuando no la hay, vuelves un paso.`
      : `Todos los vértices empiezan sin visitar.`,
  );
  if (desde !== undefined) {
    arranques.push(desde);
    visitar(desde);
  } else {
    for (const u of g.vertices) {
      if (estado[u] !== "sin-visitar") continue;
      if (arranques.length)
        foto(
          "arranque",
          `El bucle de dfs sigue, y ${u} sigue sin visitar: ninguna llamada llegó a él. Arranca otro visitar.`,
          { u },
        );
      arranques.push(u);
      visitar(u);
    }
  }
  const fuera = g.vertices.filter((v) => estado[v] === "sin-visitar");
  foto(
    "fin",
    enHilo
      ? fuera.length
        ? `El hilo está recogido. Pisaste ${entrada.length} de ${g.vertices.length}: a ${y(fuera)} no lleva ninguna arista desde ${desde}.`
        : `El hilo está recogido y pisaste todos los vértices.`
      : fuera.length
        ? `Se acabó visitar(${desde}), y ${y(fuera)} ${fuera.length === 1 ? "sigue" : "siguen"} sin visitar: desde ${desde} no se llega ahí.`
        : booleano
          ? `Terminó. El código avisó de ${alarmas} ${alarmas === 1 ? "ciclo" : "ciclos"}, y ${ciclos.length ? `de verdad hay ${ciclos.length}` : "no hay ninguno"}.`
          : `Terminó: entradas ${entrada.join(", ")}; salidas ${salida.join(", ")}.${g.dirigido ? ` ${ciclos.length ? `Ciclos: ${ciclos.length}.` : "Ningún ciclo."}` : ""}`,
  );
  return pasos.map((p) => ({ ...p, filas: maxHilo }));
}

export const hayCiclo = (g: Grafo) => trazarDfs(g).at(-1)!.ciclos.length > 0;

function preguntaSiguiente(pasos: readonly PasoDfs[], k: number) {
  const p = pasos[k];
  const sig = pasos[k + 1];
  const u = p?.hilo.at(-1);
  if (!p || !u || !sig || (sig.fase !== "entra" && sig.fase !== "sale"))
    return undefined;
  const vecinos = listaDeAdyacencia(p.grafo).get(u)!;
  const opciones = [...vecinos.map((v) => `Entra en ${v}`), `Sale de ${u}`];
  if (opciones.length < 2) return undefined;
  return {
    texto: `Estás en ${u}. ¿Qué pasa ahora?`,
    opciones,
    respuesta: sig.fase === "entra" ? `Entra en ${sig.u}` : `Sale de ${u}`,
    pista:
      "Entra en el vecino más bajo que siga sin visitar. Si no queda ninguno, sale.",
  };
}

const conPregunta = (
  pasos: PasoDfs[],
  ...preguntas: readonly (readonly [number, Pregunta | undefined])[]
) => {
  const copia = [...pasos];
  for (const [k, pregunta] of preguntas)
    if (k >= 0 && pregunta) copia[k] = { ...copia[k]!, pregunta };
  return copia;
};

const cruces = (pasos: readonly PasoDfs[]) => {
  const fondo = pasos.findIndex(
    (p, k) => p.fase === "entra" && pasos[k + 1]?.fase === "sale",
  );
  const rama = pasos.findIndex(
    (p, k) => p.fase === "sale" && k > fondo && pasos[k + 1]?.fase === "entra",
  );
  return { fondo, rama };
};

export function trazarHilo(g: Grafo, s: string): PasoDfs[] {
  const pasos = trazarDfs(g, { desde: s, relato: "hilo" });
  const { fondo, rama } = cruces(pasos);
  return conPregunta(
    pasos,
    [fondo, preguntaSiguiente(pasos, fondo)],
    [rama, preguntaSiguiente(pasos, rama)],
  );
}

export function trazarEstados(g: Grafo): PasoDfs[] {
  const pasos = trazarDfs(g);
  const { maxHilo } = pasos.at(-1)!;
  const V = g.vertices.length;
  const opciones = [...new Set([1, 2, maxHilo, V])]
    .sort((a, b) => a - b)
    .map(String);
  const k = pasos.findIndex((p) => p.fase === "mira");
  const mira = pasos[k];
  return conPregunta(
    pasos,
    [
      0,
      opciones.length > 1
        ? {
            texto: "¿Cuántos vértices llegarán a estar abiertos a la vez?",
            opciones,
            respuesta: String(maxHilo),
            pista:
              "Un vértice sigue abierto mientras se explora lo que hay debajo de él.",
          }
        : undefined,
    ],
    [
      k - 1,
      mira
        ? {
            texto: `${mira.u} va a mirar a ${mira.v}. ¿Entra en él?`,
            opciones: ["Sí", "No"],
            respuesta: mira.llega === "sin-visitar" ? "Sí" : "No",
            pista: "Solo se entra en un vértice sin visitar.",
          }
        : undefined,
    ],
  );
}

export function trazarOrden(g: Grafo): PasoDfs[] {
  const pasos = trazarDfs(g);
  const f = pasos.at(-1)!;
  const primero = f.salida[0]!;
  const { rama } = cruces(pasos);
  return conPregunta(
    pasos,
    [
      0,
      {
        texto: "¿Qué vértice sale primero?",
        opciones: enOrden([
          primero,
          f.entrada[0]!,
          f.salida.at(-1)!,
          f.entrada.at(-1)!,
        ]),
        respuesta: primero,
        pista: "Sale primero el que no tiene adónde ir.",
      },
    ],
    [rama, preguntaSiguiente(pasos, rama)],
  );
}

export type Arranque = "uno" | "bucle";

export function trazarArranque(g: Grafo, modo: Arranque, s: string): PasoDfs[] {
  if (modo === "uno") return trazarDfs(g, { desde: s });
  const pasos = trazarDfs(g);
  const k = pasos.findIndex((p) => p.fase === "arranque");
  const sig = pasos[k];
  return conPregunta(pasos, [
    k - 1,
    sig
      ? {
          texto: `La primera llamada terminó. ¿Qué hace dfs ahora?`,
          opciones: enOrden(["Terminar", `Arrancar desde ${sig.u}`]),
          respuesta: `Arrancar desde ${sig.u}`,
          pista:
            "El bucle mira todos los vértices, no solo los que se alcanzaron.",
        }
      : undefined,
  ]);
}

export function trazarCiclos(g: Grafo, marca: Marca): PasoDfs[] {
  const pasos = trazarDfs(g, { marca });
  if (marca === "booleano") return pasos;
  const pregunta = (k: number): Pregunta | undefined => {
    const m = pasos[k + 1];
    if (!m) return undefined;
    return {
      texto: `${m.u} va a mirar a ${m.v}, que ya está visitado. ¿Cierra un ciclo?`,
      opciones: ["Sí", "No"],
      respuesta: m.llega === "abierto" ? "Sí" : "No",
      pista:
        "Mira si su llamada sigue activa: eso dice si el hilo pasa por él.",
    };
  };
  const antes = (llega: Estado) =>
    pasos.findIndex((_, k) => pasos[k + 1]?.llega === llega);
  const [a, b] = [antes("abierto"), antes("cerrado")];
  return conPregunta(pasos, [a, pregunta(a)], [b, pregunta(b)]);
}

export function trazarCosto(g: Grafo): PasoDfs[] {
  const pasos = trazarDfs(g);
  const f = pasos.at(-1)!;
  const V = g.vertices.length;
  const E = g.aristas.length;
  const total = f.lecturas;
  const medido = medirCosto(1000, 5000, 7);
  const cuenta = g.dirigido
    ? `V + E = ${V} + ${E}`
    : `V + 2E = ${V} + ${2 * E}`;
  const ultimo: PasoDfs = {
    ...f,
    texto: `${total} lecturas: ${cuenta}. Con 1000 vértices y 5000 aristas dirigidas elegidas al azar, medido: ${medido}.`,
  };
  return conPregunta(
    [...pasos.slice(0, -1), ultimo],
    [
      0,
      {
        texto: `Son ${V} vértices y ${E} aristas. ¿Cuántas lecturas hará el recorrido?`,
        opciones: [...new Set([V, E, total, V * V])]
          .sort((a, b) => a - b)
          .map(String),
        respuesta: String(total),
        pista: `Cada vértice se abre una vez, y al abrirse lee su lista${g.dirigido ? "" : ": en un grafo sin dirección, cada arista está en dos listas"}.`,
      },
    ],
  );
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

export function medirCosto(V: number, E: number, semilla: number): number {
  const r = azar(semilla);
  const ady: number[][] = Array.from({ length: V }, () => []);
  const vistas = new Set<number>();
  while (vistas.size < E) {
    const [a, b] = [r(V), r(V)];
    if (a === b || vistas.has(a * V + b)) continue;
    vistas.add(a * V + b);
    ady[a]!.push(b);
  }
  const visto = new Uint8Array(V);
  let lecturas = 0;
  for (let s = 0; s < V; s += 1) {
    if (visto[s]) continue;
    visto[s] = 1;
    const pendientes = [s];
    while (pendientes.length) {
      const u = pendientes.pop()!;
      lecturas += 1;
      for (const v of ady[u]!) {
        lecturas += 1;
        if (visto[v]) continue;
        visto[v] = 1;
        pendientes.push(v);
      }
    }
  }
  return lecturas;
}

export interface PasoCamino {
  fase: "inicio" | "dfs" | "bfs" | "veredicto";
  resaltar: readonly string[];
  dfs: readonly string[] | null;
  bfs: readonly string[] | null;
  texto: string;
  pregunta?: Pregunta;
}

const aristas = (n: number) => `${n} ${n === 1 ? "arista" : "aristas"}`;

export function trazarCamino(g: Grafo, s: string, t: string): PasoCamino[] {
  const { padre, estado } = trazarDfs(g, { desde: s }).at(-1)!;
  if (estado[t] === "sin-visitar")
    return [
      {
        fase: "inicio",
        resaltar: [],
        dfs: null,
        bfs: null,
        texto: `Desde ${s} no se llega a ${t}. Toca otro destino.`,
      },
    ];
  const dfs = [t];
  while (dfs[0] !== s) dfs.unshift(padre[dfs[0]!]!);
  const dePadres = finalDe(g, s).padre;
  const bfs = [t];
  while (bfs[0] !== s) bfs.unshift(dePadres[bfs[0]!]!);
  const [ld, lb] = [dfs.length - 1, bfs.length - 1];
  const camino = { dfs, bfs };
  const opciones = [...new Set([lb, ld, ld + 1])]
    .sort((a, b) => a - b)
    .map(String);
  return [
    {
      ...camino,
      fase: "inicio",
      resaltar: [],
      texto: `DFS va de ${s} a ${t}.`,
      pregunta: {
        texto: `Desde ${s}, con los vecinos de menor a mayor, ¿con cuántas aristas llega DFS a ${t}?`,
        opciones,
        respuesta: String(ld),
        pista: "Sigue la primera salida sin mirar nada más.",
      },
    },
    ...dfs.slice(1).map((_, k) => ({
      ...camino,
      fase: "dfs" as const,
      resaltar: dfs.slice(0, k + 2),
      texto:
        k === ld - 1
          ? `DFS llega a ${t} con ${aristas(ld)}: ${dfs.join(", ")}.`
          : `DFS entra en ${dfs[k + 1]}.`,
    })),
    {
      ...camino,
      fase: "bfs",
      resaltar: bfs,
      texto: `BFS llega con ${aristas(lb)}: ${bfs.join(", ")}.`,
    },
    {
      ...camino,
      fase: "veredicto",
      resaltar: ld === lb ? dfs : bfs,
      texto:
        ld === lb
          ? `Aquí coinciden en largo, por suerte del orden de los vecinos. DFS no lo garantiza.`
          : `DFS usó ${ld - lb} ${ld - lb === 1 ? "arista" : "aristas"} de más. Se metió por la primera salida y no miró nada más. Para la menor cantidad de aristas, usa BFS.`,
    },
  ];
}

export interface PasoContraste {
  fase: "inicio" | "bfs" | "dfs" | "cierre";
  cola: number;
  llamadas: number;
  vistos: 0 | 1 | 2;
  texto: string;
  pregunta?: Pregunta;
}

export function trazarContraste(g: Grafo, s: string): PasoContraste[] {
  const cola = finalDe(g, s).maxCola;
  const llamadas = trazarDfs(g, { desde: s }).at(-1)!.maxHilo;
  const gana = cola === llamadas ? "Igual" : cola > llamadas ? "BFS" : "DFS";
  const comun = { cola, llamadas };
  return [
    {
      ...comun,
      fase: "inicio",
      vistos: 0,
      texto: `Los dos recorren lo mismo desde ${s}. Cambia lo que guardan mientras tanto.`,
      pregunta: {
        texto: "¿Cuál guarda más vértices a la vez en este grafo?",
        opciones: ["BFS", "DFS", "Igual"],
        respuesta: gana,
        pista:
          "BFS guarda lo ancho de una capa. DFS guarda lo largo de una rama.",
      },
    },
    {
      ...comun,
      fase: "bfs",
      vistos: 1,
      texto: `BFS llega a ${cola} en la cola: lo ancho del grafo.`,
    },
    {
      ...comun,
      fase: "dfs",
      vistos: 2,
      texto: `DFS llega a ${llamadas} llamadas abiertas: lo profundo del grafo.`,
    },
    {
      ...comun,
      fase: "cierre",
      vistos: 2,
      texto:
        "Los dos pueden llegar a guardar del orden de V. Cuál gasta más depende de la forma del grafo.",
    },
  ];
}

export type MarcarPila = "al-sacar" | "al-meter";

export interface EntradaPila {
  id: string;
  n: number;
  repetida: boolean;
}

export interface PasoPila {
  fase: "inicio" | "saca" | "mete" | "descarta" | "fin";
  u?: string;
  pila: readonly EntradaPila[];
  orden: readonly string[];
  marcados: readonly string[];
  maxPila: number;
  recursion: readonly string[];
  coincide: boolean;
  llamadas: number;
  marcar: MarcarPila;
  texto: string;
  pregunta?: Pregunta;
}

const verPila = (ids: readonly string[]) => `[${ids.join(", ")}]`;

export function trazarPila(
  g: Grafo,
  s: string,
  marcar: MarcarPila,
): PasoPila[] {
  const ady = listaDeAdyacencia(g);
  const fin = trazarDfs(g, { desde: s }).at(-1)!;
  const recursion = fin.entrada;
  const marcados = new Set<string>();
  const pila: EntradaPila[] = [];
  const orden: string[] = [];
  const pasos: PasoPila[] = [];
  let entradas = 0;
  let maxPila = 0;
  const meter = (id: string) => {
    const repetida = pila.some((e) => e.id === id);
    pila.push({ id, n: entradas, repetida });
    entradas += 1;
    maxPila = Math.max(maxPila, pila.length);
  };
  const foto = (
    fase: PasoPila["fase"],
    texto: string,
    extra: Partial<PasoPila> = {},
  ) =>
    pasos.push({
      fase,
      pila: [...pila],
      orden: [...orden],
      marcados: [...marcados],
      maxPila,
      recursion,
      coincide: false,
      llamadas: fin.maxHilo,
      marcar,
      texto,
      ...extra,
    });

  meter(s);
  if (marcar === "al-meter") marcados.add(s);
  foto("inicio", `La pila empieza con ${s}. El tope es el extremo derecho.`);
  let preguntada = false;
  while (pila.length) {
    const u = pila.pop()!.id;
    if (marcar === "al-sacar" && marcados.has(u)) {
      foto(
        "descarta",
        `Sale ${u}, ya visitado: se descarta y no pasa nada. Esta entrada quedó vieja.`,
        { u },
      );
      continue;
    }
    if (marcar === "al-sacar") marcados.add(u);
    orden.push(u);
    const entran = [...ady.get(u)!]
      .sort((a, b) => comparar(b, a))
      .filter((v) => !marcados.has(v));
    const enPila = pila.map((e) => e.id);
    const repite = entran.some((v) => enPila.includes(v));
    const respuesta = verPila([...enPila, ...entran]);
    const opciones = enOrden([
      respuesta,
      verPila([...enPila, ...entran.filter((v) => !enPila.includes(v))]),
      verPila([...enPila, ...[...entran].reverse()]),
    ]);
    const pregunta: Pregunta | undefined =
      repite && !preguntada && opciones.length > 1
        ? {
            texto: `Sale ${u}. ¿Cómo queda la pila cuando metas sus vecinos sin visitar?`,
            opciones,
            respuesta,
            pista:
              "Entran de mayor a menor, y todavía no se marcó ninguno: un vértice puede entrar otra vez.",
          }
        : undefined;
    if (pregunta) preguntada = true;
    foto(
      "saca",
      `Sale ${u}, el del tope. ${marcar === "al-sacar" ? "Se marca ahora, al sacarlo. " : ""}Es el visitado número ${orden.length}.`,
      { u, ...(pregunta ? { pregunta } : {}) },
    );
    for (const v of entran) {
      if (marcar === "al-meter") marcados.add(v);
      meter(v);
    }
    foto(
      "mete",
      entran.length
        ? `Entran ${y(entran)}, de mayor a menor, para que el menor quede en el tope.${
            marcar === "al-meter"
              ? " Se marcan ya, y ningún camino más profundo podrá adelantarlos."
              : repite
                ? " Uno ya estaba en la pila, y entra otra vez: así un camino más profundo llega antes."
                : ""
          }`
        : `${u} no tiene vecinos sin visitar: no entra nadie.`,
      { u },
    );
  }
  const coincide = orden.join() === recursion.join();
  foto(
    "fin",
    coincide
      ? `Orden ${orden.join(", ")}: el mismo de la recursión.`
      : `Orden ${orden.join(", ")}. La recursión da ${recursion.join(", ")}. Visitó ${orden.length}, pero no en profundidad.`,
    { coincide },
  );
  return pasos;
}

export function trazarMemoria(g: Grafo, s: string): PasoPila[] {
  const pasos = trazarPila(g, s, "al-sacar");
  const f = pasos.at(-1)!;
  const V = g.vertices.length;
  const opciones = [...new Set([1, V, f.maxPila, g.aristas.length])]
    .filter((n) => n > 0)
    .sort((a, b) => a - b)
    .map(String);
  const copia = pasos.map(({ pregunta: _, ...p }): PasoPila => p);
  if (opciones.length > 1)
    copia[0] = {
      ...copia[0]!,
      pregunta: {
        texto: `Hay ${V} vértices y ${aristas(g.aristas.length)}. ¿Cuántas entradas llegará a tener la pila a la vez?`,
        opciones,
        respuesta: String(f.maxPila),
        pista:
          "Cada vértice que sale mete a todos sus vecinos sin visitar, aunque ya estén en la pila.",
      },
    };
  copia[copia.length - 1] = {
    ...copia.at(-1)!,
    texto: `La pila llegó a ${f.maxPila} entradas con ${V} vértices y ${aristas(g.aristas.length)}. La recursión, en este grafo, llega a ${f.llamadas} llamadas.`,
  };
  return copia;
}

export interface MedidaRecursion {
  llamadas: number;
  desborda: boolean;
}

export function medirRecursion(n: number): MedidaRecursion {
  const visitado = new Uint8Array(n);
  let llamadas = 0;
  const visitar = (u: number) => {
    visitado[u] = 1;
    llamadas += 1;
    const v = u + 1;
    if (v < n && !visitado[v]) visitar(v);
  };
  try {
    visitar(0);
    return { llamadas, desborda: false };
  } catch (e) {
    if (e instanceof RangeError) return { llamadas, desborda: true };
    throw e;
  }
}

export function medirConPila(n: number) {
  const visitado = new Uint8Array(n);
  const pila = [0];
  let visitados = 0;
  let maxPila = 1;
  while (pila.length) {
    const u = pila.pop()!;
    if (visitado[u]) continue;
    visitado[u] = 1;
    visitados += 1;
    if (u + 1 < n && !visitado[u + 1]) pila.push(u + 1);
    maxPila = Math.max(maxPila, pila.length);
  }
  return { visitados, maxPila };
}

export const LARGOS = [1000, 10000, 100000, 1000000] as const;

export interface PasoCadena {
  n: number;
  medido: boolean;
  llamadas: number;
  desborda: boolean;
  visitados: number;
  maxPila: number;
  texto: string;
  pregunta?: Pregunta;
}

export function trazarCadena(
  medir?: (n: number) => MedidaRecursion,
): PasoCadena[] {
  const llega = !medir?.(LARGOS.at(-1)!).desborda;
  return LARGOS.map((n, k) => {
    const m = medir?.(n);
    const propia = m ? medirConPila(n) : { visitados: 0, maxPila: 0 };
    const llamadas = m?.llamadas ?? 0;
    const desborda = m?.desborda ?? false;
    return {
      n,
      medido: Boolean(m),
      llamadas,
      desborda,
      ...propia,
      texto: !m
        ? "Midiendo en tu navegador…"
        : desborda
          ? `Cadena de ${miles(n)}: la recursión se quedó sin pila en la llamada ${miles(llamadas)}, y el programa falla. La pila propia visitó los ${miles(propia.visitados)}.`
          : `Cadena de ${miles(n)}: la recursión abre ${miles(llamadas)} llamadas a la vez y llega al final. La pila propia también.`,
      ...(k === 0
        ? {
            pregunta: {
              texto:
                "Una cadena: 0 → 1 → 2 → … Cada vértice espera al siguiente. ¿Qué le pasa a la recursión con un millón?",
              opciones: [
                "Llega al final",
                "Se queda sin pila",
                "Depende de las aristas",
              ],
              respuesta: llega ? "Llega al final" : "Se queda sin pila",
              pista:
                "Cada llamada abierta ocupa memoria en una pila de tamaño fijo.",
            },
          }
        : {}),
    };
  });
}

export type Arrancar = "vertices" | "aristas";

export interface PasoPiezas {
  fase: "inicio" | "arranca" | "marca" | "fin";
  u?: string;
  c: number;
  comp: Readonly<Record<string, number | null>>;
  grupos: readonly (readonly string[])[];
  arranques: readonly string[];
  sueltos: readonly string[];
  padre: Readonly<Record<string, string | null>>;
  texto: string;
  pregunta?: Pregunta;
}

export function trazarPiezas(
  g: Grafo,
  arrancar: Arrancar,
  preguntar = true,
): PasoPiezas[] {
  const ady = listaDeAdyacencia(g);
  const comp: Record<string, number | null> = Object.fromEntries(
    g.vertices.map((v) => [v, null]),
  );
  const padre: Record<string, string | null> = Object.fromEntries(
    g.vertices.map((v) => [v, null]),
  );
  const grupos: string[][] = [];
  const arranques: string[] = [];
  const pasos: PasoPiezas[] = [];
  let c = 0;
  const foto = (
    fase: PasoPiezas["fase"],
    texto: string,
    extra: Partial<PasoPiezas> = {},
  ) =>
    pasos.push({
      fase,
      c,
      comp: { ...comp },
      padre: { ...padre },
      grupos: grupos.map((x) => [...x]),
      arranques: [...arranques],
      sueltos: [],
      texto,
      ...extra,
    });
  const marcar = (u: string, de: string | null) => {
    comp[u] = c;
    padre[u] = de;
    grupos[c]!.push(u);
    foto(
      "marca",
      de === null
        ? `comp[${u}] = ${c}.`
        : `Desde ${de} se llega a ${u}: comp[${u}] = ${c}.`,
      { u },
    );
    for (const v of ady.get(u)!) if (comp[v] === null) marcar(v, u);
  };
  const arranque = (u: string) => {
    arranques.push(u);
    grupos.push([]);
    foto("arranca", `${u} sigue sin pieza: aquí empieza la pieza ${c}.`, { u });
    marcar(u, null);
    c += 1;
  };

  foto(
    "inicio",
    arrancar === "vertices"
      ? "Ninguna máquina tiene pieza. El bucle mira los vértices en orden."
      : "Este código no mira los vértices: arranca desde las puntas de cada arista.",
  );
  if (arrancar === "vertices") {
    for (const u of g.vertices) if (comp[u] === null) arranque(u);
  } else {
    for (const { a } of g.aristas) if (comp[a] === null) arranque(a);
  }
  const sueltos = g.vertices.filter((v) => comp[v] === null);
  foto(
    "fin",
    sueltos.length
      ? `Dice ${c} ${c === 1 ? "pieza" : "piezas"}, y son ${c + sueltos.length}. ${y(sueltos)} no tiene aristas, así que este código nunca lo mira.`
      : `${c} ${c === 1 ? "pieza" : "piezas"}, con ${arranques.length} ${arranques.length === 1 ? "arranque" : "arranques"}: uno por pieza.`,
    { sueltos },
  );
  if (!preguntar || arrancar === "aristas") return pasos;
  const k = pasos.findIndex(
    (p, n) => p.fase === "marca" && pasos[n + 1]?.fase === "arranca",
  );
  const sig = pasos[k + 1];
  if (k < 0 || !sig) return pasos;
  const libres = g.vertices.filter((v) => pasos[k]!.comp[v] === null);
  const opciones = enOrden(libres.slice(0, 4));
  if (opciones.length < 2) return pasos;
  pasos[k] = {
    ...pasos[k]!,
    pregunta: {
      texto: `La pieza ${pasos[k]!.c} terminó. ¿Desde dónde arranca la siguiente?`,
      opciones,
      respuesta: sig.u!,
      pista: "El bucle sigue en orden, buscando el primero sin pieza.",
    },
  };
  return pasos;
}

function conexo(V: number, E: number, r: (n: number) => number) {
  const ady: number[][] = Array.from({ length: V }, () => []);
  const vistas = new Set<number>();
  const unir = (a: number, b: number) => {
    const [x, y] = a < b ? [a, b] : [b, a];
    if (a === b || vistas.has(x * V + y)) return false;
    vistas.add(x * V + y);
    ady[a]!.push(b);
    ady[b]!.push(a);
    return true;
  };
  for (let v = 1; v < V; v += 1) unir(v, r(v));
  while (vistas.size < E) unir(r(V), r(V));
  return ady;
}

function recorrer(ady: readonly (readonly number[])[], s: number): number {
  const visto = new Uint8Array(ady.length);
  visto[s] = 1;
  const pendientes = [s];
  let lecturas = 0;
  while (pendientes.length) {
    const u = pendientes.pop()!;
    lecturas += 1;
    for (const v of ady[u]!) {
      lecturas += 1;
      if (visto[v]) continue;
      visto[v] = 1;
      pendientes.push(v);
    }
  }
  return lecturas;
}

export interface MedidaPieza {
  V: number;
  E: number;
  recorridos: number;
  porRecorrido: number;
  total: number;
}

export function medirReinicio(piezas: readonly (readonly [number, number])[]) {
  const r = azar(piezas.length * 31 + 7);
  const medidas: MedidaPieza[] = piezas.map(([V, E]) => {
    const ady = conexo(V, E, r);
    let total = 0;
    for (let s = 0; s < V; s += 1) total += recorrer(ady, s);
    return { V, E, recorridos: V, porRecorrido: recorrer(ady, 0), total };
  });
  return {
    piezas: medidas,
    bien: medidas.reduce((n, m) => n + m.porRecorrido, 0),
    mal: medidas.reduce((n, m) => n + m.total, 0),
  };
}

export interface PasoReinicio {
  fase: "bien" | "pieza" | "fin";
  piezas: readonly MedidaPieza[];
  muros: number;
  bien: number;
  mal: number;
  acumulado: number;
  texto: string;
  pregunta?: Pregunta;
}

const aristasDe = (V: number) =>
  Math.max(V - 1, Math.min(Math.round(2.5 * V), (V * (V - 1)) / 2));

export function trazarReinicio(tamanos: readonly number[]): PasoReinicio[] {
  const { piezas, bien, mal } = medirReinicio(
    tamanos.map((V) => [V, aristasDe(V)]),
  );
  const V = tamanos.reduce((a, b) => a + b, 0);
  const comun = { piezas, bien, mal };
  const pasos: PasoReinicio[] = [
    {
      ...comun,
      fase: "bien",
      muros: 0,
      acumulado: bien,
      texto: `Sin reiniciar: ${piezas.length} ${piezas.length === 1 ? "recorrido" : "recorridos"}, uno por pieza. ${miles(bien)} lecturas, cada línea es un recorrido.`,
      pregunta: {
        texto:
          "Ahora alguien reinicia lo visitado y lanza desde cada vértice. ¿Cuántos recorridos hace?",
        opciones: enOrden([String(piezas.length), String(V), String(V * V)]),
        respuesta: String(V),
        pista: "Uno por cada vértice, aunque el resultado no cambie.",
      },
    },
  ];
  let acumulado = 0;
  piezas.forEach((p, k) => {
    acumulado += p.total;
    pasos.push({
      ...comun,
      fase: "pieza",
      muros: k + 1,
      acumulado,
      texto: `La pieza de ${p.V} vértices se recorre entera ${p.recorridos} veces: ${p.recorridos} × ${miles(p.porRecorrido)} = ${miles(p.total)} lecturas.`,
    });
  });
  pasos.push({
    ...comun,
    fase: "fin",
    muros: piezas.length,
    acumulado: mal,
    texto: `${miles(mal)} lecturas contra ${miles(bien)}: ${Math.round(mal / bien)} veces más, por el mismo resultado. Medido corriendo cada recorrido.`,
  });
  return pasos;
}
