import {
  distanciaASegmento,
  leerAristas,
  type Arista,
  type Caja,
  type Grafo,
  type LecturaGrafo,
  type Posiciones,
} from "./alg-grafo";
import type { PasoDeEscena, Pregunta } from "./alg-pregunta";
import { miles } from "./bfs";

export const ORIGEN = "s";
export const DESTINO = "t";

const LIMITES = {
  dirigido: true,
  pesos: "si",
  pesoMin: 1,
  pesoMax: 30,
  maxVertices: 8,
  maxAristas: 12,
} as const;

export function leerRed(texto: string): LecturaGrafo {
  const l = leerAristas(texto, LIMITES);
  if (!l.ok) return l;
  for (const v of [ORIGEN, DESTINO])
    if (!l.grafo.vertices.includes(v))
      return {
        ok: false,
        error: `Falta ${v}: el agua sale de s y llega a t.`,
      };
  return l;
}

function fija(texto: string): Grafo {
  const l = leerRed(texto);
  if (!l.ok) throw new Error(l.error);
  return l.grafo;
}

export const RED = fija("s->a 3, s->b 2, a->b 3, a->t 2, b->t 2");
export const TEXTO_RED = "s->a 3, s->b 2, a->b 3, a->t 2, b->t 2";

export const EJEMPLOS_RED = [
  { nombre: "La del tema", texto: TEXTO_RED },
  { nombre: "Del ejercicio", texto: "s->a 4, s->b 2, a->b 3, a->t 1, b->t 4" },
  {
    nombre: "Tres depósitos",
    texto: "s->a 4, s->b 3, a->c 3, b->a 2, b->c 2, a->t 2, c->t 5",
  },
  { nombre: "Sin paso", texto: "s->a 3, b->t 2" },
];

export const claveDe = (x: Arista) => `${x.a}|${x.b}`;
const clave = (u: string, v: string) => `${u}|${v}`;

export type Residual = Readonly<Record<string, number>>;
export type Flujo = Readonly<Record<string, number>>;

export const libre = (r: Residual, u: string, v: string) => r[clave(u, v)] ?? 0;

const tramos = (c: readonly string[]) =>
  c.slice(1).map((v, k) => [c[k]!, v] as const);

export const flechas = (c: readonly string[]) => c.join(" → ");
const pipa = (x: Arista) => `${x.a} → ${x.b}`;

export const enCamino = (c: readonly string[], u: string, v: string) =>
  tramos(c).some(([p, q]) => p === u && q === v);

export function residualDe(g: Grafo): Residual {
  const r: Record<string, number> = {};
  for (const x of g.aristas) {
    r[clave(x.a, x.b)] = x.peso ?? 0;
    r[clave(x.b, x.a)] ??= 0;
  }
  return r;
}

export function flujoDe(g: Grafo, r: Residual): Flujo {
  return Object.fromEntries(
    g.aristas.map((x) => [
      claveDe(x),
      Math.max(0, (x.peso ?? 0) - libre(r, x.a, x.b)),
    ]),
  );
}

const aguaEn = (f: Flujo, x: Arista) => f[claveDe(x)] ?? 0;

export function valorDe(g: Grafo, f: Flujo) {
  let v = 0;
  for (const x of g.aristas) {
    if (x.a === ORIGEN) v += aguaEn(f, x);
    if (x.b === ORIGEN) v -= aguaEn(f, x);
  }
  return v;
}

export const esRetroceso = (g: Grafo, u: string, v: string) =>
  !g.aristas.some((x) => x.a === u && x.b === v);

export function arcosVivos(g: Grafo, r: Residual): Arista[] {
  const salida: Arista[] = [];
  for (const u of g.vertices)
    for (const v of g.vertices)
      if (libre(r, u, v) > 0) salida.push({ a: u, b: v, peso: libre(r, u, v) });
  return salida;
}

export function caminoPorCapas(g: Grafo, r: Residual): string[] | null {
  const padre = new Map<string, string>([[ORIGEN, ORIGEN]]);
  const cola = [ORIGEN];
  while (cola.length) {
    const u = cola.shift()!;
    for (const v of g.vertices) {
      if (padre.has(v) || libre(r, u, v) <= 0) continue;
      padre.set(v, u);
      if (v === DESTINO) {
        const camino = [v];
        while (camino[0] !== ORIGEN) camino.unshift(padre.get(camino[0]!)!);
        return camino;
      }
      cola.push(v);
    }
  }
  return null;
}

export function caminoEnProfundidad(g: Grafo, r: Residual): string[] | null {
  const vistos = new Set([ORIGEN]);
  const entrar = (u: string): string[] | null => {
    if (u === DESTINO) return [u];
    for (const v of g.vertices) {
      if (vistos.has(v) || libre(r, u, v) <= 0) continue;
      vistos.add(v);
      const resto = entrar(v);
      if (resto) return [u, ...resto];
    }
    return null;
  };
  return entrar(ORIGEN);
}

export function caminosLibres(g: Grafo, r: Residual): string[][] {
  const salida: string[][] = [];
  const entrar = (actual: string[]) => {
    const u = actual.at(-1)!;
    if (u === DESTINO) {
      salida.push(actual);
      return;
    }
    for (const v of g.vertices)
      if (!actual.includes(v) && libre(r, u, v) > 0) entrar([...actual, v]);
  };
  entrar([ORIGEN]);
  return salida;
}

export const libresDe = (r: Residual, c: readonly string[]) =>
  tramos(c).map(([u, v]) => libre(r, u, v));

export const cuelloDe = (r: Residual, c: readonly string[]) =>
  Math.min(...libresDe(r, c));

export function empujar(
  r: Residual,
  c: readonly string[],
  b: number,
  retroceso = true,
): Residual {
  const nuevo = { ...r };
  for (const [u, v] of tramos(c)) {
    nuevo[clave(u, v)] = libre(nuevo, u, v) - b;
    if (retroceso) nuevo[clave(v, u)] = libre(nuevo, v, u) + b;
  }
  return nuevo;
}

export type Busqueda = "profundidad" | "anchura";

const buscar = (g: Grafo, r: Residual, b: Busqueda) =>
  b === "anchura" ? caminoPorCapas(g, r) : caminoEnProfundidad(g, r);

export function flujoMaximo(g: Grafo) {
  let r = residualDe(g);
  for (;;) {
    const c = caminoPorCapas(g, r);
    if (!c) break;
    r = empujar(r, c, cuelloDe(r, c));
  }
  const flujo = flujoDe(g, r);
  return { r, flujo, valor: valorDe(g, flujo) };
}

export interface Revision {
  sale: number;
  llega: number;
  excedidas: readonly Arista[];
  descuadrados: readonly string[];
  balance: Readonly<Record<string, { entra: number; sale: number }>>;
  valido: boolean;
}

export function revisar(g: Grafo, f: Flujo): Revision {
  const balance: Record<string, { entra: number; sale: number }> = {};
  for (const v of g.vertices) balance[v] = { entra: 0, sale: 0 };
  for (const x of g.aristas) {
    balance[x.a]!.sale += aguaEn(f, x);
    balance[x.b]!.entra += aguaEn(f, x);
  }
  const excedidas = g.aristas.filter((x) => aguaEn(f, x) > (x.peso ?? 0));
  const descuadrados = g.vertices.filter(
    (v) =>
      v !== ORIGEN && v !== DESTINO && balance[v]!.entra !== balance[v]!.sale,
  );
  const o = balance[ORIGEN]!;
  const d = balance[DESTINO]!;
  return {
    sale: o.sale - o.entra,
    llega: d.entra - d.sale,
    excedidas,
    descuadrados,
    balance,
    valido: !excedidas.length && !descuadrados.length,
  };
}

export interface PasoReglas extends PasoDeEscena {
  fase: "mira" | "capacidad" | "conservacion" | "valor" | "libre";
  flujo: Flujo;
  libre?: boolean | undefined;
}

export function trazarReglas(g: Grafo): PasoReglas[] {
  const camino = caminoPorCapas(g, residualDe(g));
  const pasos: PasoReglas[] = [
    {
      fase: "mira",
      flujo: {},
      texto:
        "s es la planta y t el barrio. Cada línea es una tubería: el agua solo va en el sentido de la flecha, y lo ancha que es dice cuántos litros por segundo deja pasar. Eso es su capacidad.",
    },
  ];
  const primera = g.aristas.find((x) => x.a === ORIGEN);
  if (primera) {
    const c = primera.peso ?? 0;
    const f = { [claveDe(primera)]: c + 1 };
    pasos.push(
      {
        fase: "capacidad",
        flujo: f,
        texto: `Un plan manda ${c + 1} por ${pipa(primera)}.`,
        pregunta: {
          texto: `${pipa(primera)} tiene capacidad ${c}. ¿Se puede mandar ${c + 1} por ella?`,
          opciones: ["Sí", "No"],
          respuesta: "No",
          pista: "La capacidad es el límite de esa tubería.",
        },
      },
      {
        fase: "capacidad",
        flujo: f,
        texto: `Primera regla: en ninguna tubería pasa más que su capacidad. Se llama regla de capacidad, y por eso ${pipa(primera)} está marcada.`,
      },
    );
  }
  if (camino && camino.length > 2) {
    const [u, v] = tramos(camino)[0]!;
    const x = g.aristas.find((y) => y.a === u && y.b === v)!;
    const f = { [claveDe(x)]: Math.min(2, x.peso ?? 0) };
    const entra = f[claveDe(x)]!;
    pasos.push(
      {
        fase: "conservacion",
        flujo: f,
        texto: `${v} es un depósito de paso: no guarda nada. Este plan le manda ${entra} y no saca nada.`,
        pregunta: {
          texto: `Entran ${entra} en ${v} y salen 0. ¿Es posible?`,
          opciones: ["Sí", "No"],
          respuesta: "No",
          pista: "Un depósito de paso no guarda agua: ¿a dónde se iría?",
        },
      },
      {
        fase: "conservacion",
        flujo: f,
        texto: `Segunda regla: en cada vértice que no sea s ni t, lo que entra es igual a lo que sale. Se llama regla de conservación, y ${v} no la cumple.`,
      },
    );
  }
  if (camino) {
    const r = residualDe(g);
    const b = cuelloDe(r, camino);
    pasos.push({
      fase: "valor",
      flujo: flujoDe(g, empujar(r, camino, b)),
      texto: `Un plan que cumple las dos reglas se llama flujo: ${b} por ${flechas(camino)}. Lo que sale de s es lo que llega a t, y ese número es el valor del flujo.`,
    });
  }
  pasos.push({
    fase: "libre",
    flujo: {},
    libre: true,
    texto:
      "Tu turno. Toca una tubería para sumarle 1. Si te pasas de su capacidad se desborda, y un toque más la vacía. Haz que llegue a t todo lo que puedas sin romper las reglas.",
  });
  return pasos;
}

export function sumarUno(f: Flujo, x: Arista): Flujo {
  const ahora = aguaEn(f, x) + 1;
  return { ...f, [claveDe(x)]: ahora > (x.peso ?? 0) + 1 ? 0 : ahora };
}

export type FaseVoraz =
  | "inicio"
  | "busca"
  | "cuello"
  | "aplica"
  | "atasco"
  | "optimo"
  | "culpa"
  | "acierta"
  | "libre";

export interface PasoVoraz extends PasoDeEscena {
  fase: FaseVoraz;
  flujo: Flujo;
  valor: number;
  camino: readonly string[];
  cuello?: number | undefined;
  maximo: number;
  culpa?: Arista | undefined;
  libre?: boolean | undefined;
}

const opcionesCuello = (libres: readonly number[]) => {
  const b = Math.min(...libres);
  const lista = new Set([
    b,
    Math.max(...libres),
    libres.reduce((n, x) => n + x, 0),
  ]);
  if (lista.size < 2) lista.add(b + 1);
  return [...lista].sort((x, y) => x - y).map(String);
};

const preguntaCuello = (libres: readonly number[], c: readonly string[]) => ({
  texto: `Por ${flechas(c)} queda libre ${libres.join(", ")} en cada tramo. ¿Cuánta agua cabe?`,
  opciones: opcionesCuello(libres),
  respuesta: String(Math.min(...libres)),
  pista: "El agua se atasca en el tramo más estrecho.",
});

export function trazarVoraz(g: Grafo): PasoVoraz[] {
  const { flujo: mejor, valor: maximo } = trazarFord(g).at(-1)!;
  const pasos: PasoVoraz[] = [];
  let r = residualDe(g);
  let flujo = flujoDe(g, r);
  let valor = 0;
  const foto = (
    fase: FaseVoraz,
    texto: string,
    extra: Partial<PasoVoraz> = {},
  ) => pasos.push({ fase, flujo, valor, camino: [], maximo, texto, ...extra });

  foto(
    "inicio",
    "La idea que se le ocurre a casi todo el mundo: busca un camino de s a t con espacio, manda por él todo lo que quepa y repite hasta que no quede ninguno.",
  );
  let primero = true;
  for (;;) {
    const c = caminoEnProfundidad(g, r);
    if (!c) break;
    const libres = libresDe(r, c);
    const b = Math.min(...libres);
    foto(
      "busca",
      primero
        ? `Un camino posible: ${flechas(c)}.`
        : `Queda un camino con espacio: ${flechas(c)}.`,
      {
        camino: c,
        ...(primero ? { pregunta: preguntaCuello(libres, c) } : {}),
      },
    );
    foto(
      "cuello",
      `Lo libre en cada tramo es ${libres.join(", ")}, y lo que cabe es el mínimo: ${b}. A ese tramo más estrecho se le llama cuello de botella.`,
      { camino: c, cuello: b },
    );
    r = empujar(r, c, b, false);
    flujo = flujoDe(g, r);
    valor = valorDe(g, flujo);
    foto("aplica", `Mandas ${b}. El valor sube a ${valor}.`, {
      camino: c,
      cuello: b,
    });
    primero = false;
  }
  foto("atasco", "Mira las tuberías que quedan sin llenar.", {
    pregunta: {
      texto: "¿Queda algún camino de s a t con espacio en todos sus tramos?",
      opciones: ["Sí", "No"],
      respuesta: "No",
      pista: "Sigue las flechas desde s solo por tuberías que no estén llenas.",
    },
  });
  foto("atasco", `No queda ninguno: el método se detiene con valor ${valor}.`);
  if (valor < maximo) {
    const v = revisar(g, mejor);
    const culpa = g.aristas.find((x) => aguaEn(flujo, x) > aguaEn(mejor, x));
    foto(
      "optimo",
      `Sin embargo, ${maximo} es posible. El número junto a cada depósito dice lo que entra y lo que sale, y coinciden; al barrio llegan ${v.llega}.`,
      { flujo: mejor, valor: maximo },
    );
    if (culpa)
      foto(
        "culpa",
        `¿Qué salió mal? El plan voraz mandó ${aguaEn(flujo, culpa)} por ${pipa(culpa)}, y el plan bueno solo manda ${aguaEn(mejor, culpa)}. Esa agua ocupó un lugar que hacía falta para otra. Una decisión voraz no se puede deshacer.`,
        { culpa },
      );
  } else
    foto(
      "acierta",
      maximo
        ? `Aquí el voraz llegó a ${maximo}, que es el máximo. Tuvo suerte con el orden: nada lo garantiza. Prueba la red del tema.`
        : "No hay ningún camino de s a t: el máximo es 0.",
    );
  foto(
    "libre",
    "Tu turno: elige tú los caminos, uno a uno. ¿Hay un orden que no se atasque?",
    { flujo: {}, valor: 0, libre: true },
  );
  return pasos;
}

export interface Fila {
  n: number;
  camino: readonly string[];
  cuello: number;
  valor: number;
  retrocede: boolean;
}

export interface Cambio {
  arista: Arista;
  delta: number;
}

export type FaseFord = "inicio" | "busca" | "cuello" | "aplica" | "fin";

export interface PasoFord extends PasoDeEscena {
  fase: FaseFord;
  r: Residual;
  flujo: Flujo;
  valor: number;
  camino: readonly string[];
  cuello?: number | undefined;
  cambios: readonly Cambio[];
  filas: readonly Fila[];
  maximo: number;
}

export interface OpcionesFord {
  busqueda?: Busqueda;
  retroceso?: boolean;
  preguntar?: boolean;
  desde?: Residual;
  intro?: string;
}

const diferencia = (g: Grafo, antes: Flujo, ahora: Flujo): Cambio[] =>
  g.aristas.flatMap((arista) => {
    const delta = aguaEn(ahora, arista) - aguaEn(antes, arista);
    return delta ? [{ arista, delta }] : [];
  });

const contarCambios = (cambios: readonly Cambio[]) =>
  cambios.map(
    (c) =>
      `${c.delta > 0 ? "suma" : "resta"} ${Math.abs(c.delta)} a ${pipa(c.arista)}`,
  );

const enLista = (t: readonly string[]) =>
  t.length < 2 ? (t[0] ?? "") : `${t.slice(0, -1).join(", ")} y ${t.at(-1)}`;

const aplicar = (
  g: Grafo,
  p: PasoFord,
  c: readonly string[],
  retroceso: boolean,
): PasoFord => {
  const b = cuelloDe(p.r, c);
  const r = empujar(p.r, c, b, retroceso);
  const flujo = flujoDe(g, r);
  const valor = valorDe(g, flujo);
  const cambios = diferencia(g, p.flujo, flujo);
  const texto = enLista(contarCambios(cambios));
  return {
    ...p,
    fase: "aplica",
    r,
    flujo,
    valor,
    camino: c,
    cuello: b,
    cambios,
    filas: [
      ...p.filas,
      {
        n: p.filas.length + 1,
        camino: c,
        cuello: b,
        valor,
        retrocede: tramos(c).some(([u, v]) => esRetroceso(g, u, v)),
      },
    ],
    texto: `Sobre el agua real: ${texto}. El valor sube a ${valor}.`,
    pregunta: undefined,
  };
};

const decirFin = (valor: number, maximo: number, retroceso: boolean) =>
  !retroceso
    ? valor < maximo
      ? `Se detiene con ${valor}, y el máximo es ${maximo}. Sin sumar en el otro sentido no hay aristas de regreso: lo mandado no se puede deshacer, y esto es otra vez el voraz.`
      : `Llegó a ${maximo} sin arrepentirse: este orden tuvo suerte. Prueba otra red.`
    : `No queda camino de s a t en la red residual: el método para con valor ${valor}.`;

const cerrar = (p: PasoFord, retroceso: boolean): PasoFord => ({
  ...p,
  fase: "fin",
  camino: [],
  cuello: undefined,
  cambios: [],
  pregunta: undefined,
  texto: decirFin(p.valor, p.maximo, retroceso),
});

export function trazarFord(g: Grafo, o: OpcionesFord = {}): PasoFord[] {
  const { busqueda = "profundidad", retroceso = true, preguntar = false } = o;
  const r = o.desde ?? residualDe(g);
  const flujo = flujoDe(g, r);
  const inicio: PasoFord = {
    fase: "inicio",
    r,
    flujo,
    valor: valorDe(g, flujo),
    camino: [],
    cambios: [],
    filas: [],
    maximo: flujoMaximo(g).valor,
    texto:
      o.intro ??
      "Una red muestra el agua real; la otra, lo que aún se puede mover. Sin agua, la red residual es igual a las capacidades, y las aristas de regreso valen 0.",
  };
  const pasos = [inicio];
  let actual = inicio;
  let preguntoRegreso = false;
  for (;;) {
    const c = buscar(g, actual.r, busqueda);
    if (!c) break;
    const libres = libresDe(actual.r, c);
    const regreso = tramos(c).find(([u, v]) => esRetroceso(g, u, v));
    const pide =
      preguntar && (!actual.filas.length || (regreso && !preguntoRegreso));
    if (regreso && pide) preguntoRegreso = true;
    pasos.push({
      ...actual,
      fase: "busca",
      camino: c,
      cuello: undefined,
      cambios: [],
      texto: regreso
        ? `Aparece un camino que usa una arista de regreso: ${flechas(c)}. El tramo ${regreso[0]} → ${regreso[1]} cancela agua de ${regreso[1]} → ${regreso[0]}.`
        : `Un camino de s a t en la red residual: ${flechas(c)}.`,
      ...(pide ? { pregunta: preguntaCuello(libres, c) } : {}),
    });
    pasos.push({
      ...actual,
      fase: "cuello",
      camino: c,
      cuello: Math.min(...libres),
      cambios: [],
      pregunta: undefined,
      texto: `Lo libre es ${libres.join(", ")}: el cuello de botella es ${Math.min(...libres)}. Un camino así se llama camino aumentante, porque siempre sube el valor.`,
    });
    actual = aplicar(g, actual, c, retroceso);
    pasos.push(actual);
  }
  pasos.push(cerrar(actual, retroceso));
  return pasos;
}

export function avanzarMano(
  g: Grafo,
  p: PasoFord,
  camino: readonly string[],
): PasoFord[] {
  const hecho = aplicar(g, p, camino, true);
  return caminoPorCapas(g, hecho.r) ? [hecho] : [hecho, cerrar(hecho, true)];
}

export const residualVoraz = (g: Grafo): Residual =>
  trazarFord(g, { retroceso: false }).at(-1)!.r;

export function residualAtascado(g: Grafo): Residual {
  const f = flujoDe(g, residualVoraz(g));
  const r = { ...residualDe(g) };
  for (const x of g.aristas) {
    r[clave(x.a, x.b)] = libre(r, x.a, x.b) - aguaEn(f, x);
    r[clave(x.b, x.a)] = libre(r, x.b, x.a) + aguaEn(f, x);
  }
  return r;
}

export interface PasoConstruir extends PasoDeEscena {
  flujo: Flujo;
  r: Residual;
  foco?: Arista | undefined;
  completa: boolean;
}

export function trazarConstruir(g: Grafo): PasoConstruir[] {
  const r = residualAtascado(g);
  const flujo = flujoDe(g, r);
  const parcial: Record<string, number> = {};
  const pasos: PasoConstruir[] = [
    {
      flujo,
      r: {},
      completa: false,
      texto:
        "Aquí se quedó el voraz. Una idea lo arregla: mandar agua hacia atrás por una tubería que ya lleva agua equivale a cancelar parte de esa agua. Abajo se anota, tubería por tubería, lo que se puede hacer.",
    },
  ];
  let pregunto = false;
  for (const x of g.aristas) {
    const c = x.peso ?? 0;
    const f = aguaEn(flujo, x);
    const pide = !pregunto && f > 0 && f < c;
    if (pide) {
      pregunto = true;
      pasos.push({
        flujo,
        r: { ...parcial },
        foco: x,
        completa: false,
        texto: `${pipa(x)} tiene capacidad ${c} y lleva ${f}.`,
        pregunta: {
          texto: `Si quisieras que ${pipa(x)} llevara menos, ¿cuánto podrías cancelar como mucho?`,
          opciones: [...new Set([c - f, f, c])]
            .sort((p, q) => p - q)
            .map(String),
          respuesta: String(f),
          pista: "Solo se puede cancelar el agua que ya pasa por ella.",
        },
      });
    }
    parcial[clave(x.a, x.b)] = libre(r, x.a, x.b);
    parcial[clave(x.b, x.a)] = libre(r, x.b, x.a);
    pasos.push({
      flujo,
      r: { ...parcial },
      foco: x,
      completa: false,
      texto: `${pipa(x)}: capacidad ${c}, lleva ${f}. ${
        c - f > 0
          ? `Se pueden añadir ${c - f}: arista ${pipa(x)} con ${c - f}.`
          : "Está llena: no se puede añadir nada."
      } ${
        f > 0
          ? `Se pueden cancelar ${f}: arista de regreso ${x.b} → ${x.a} con ${f}.`
          : "No lleva nada que cancelar."
      }`,
    });
  }
  pasos.push({
    flujo,
    r,
    completa: true,
    texto:
      "Este grafo auxiliar se llama red residual. Cada arista dice cuánto más se puede empujar en ese sentido; las punteadas son de regreso.",
  });
  return pasos;
}

export interface Corte {
  lado: readonly string[];
  capacidad: number;
  cruzan: readonly Arista[];
  regresan: readonly Arista[];
}

export function corteDe(g: Grafo, lado: readonly string[]): Corte {
  const S = new Set(lado);
  const cruzan = g.aristas.filter((x) => S.has(x.a) && !S.has(x.b));
  return {
    lado,
    capacidad: cruzan.reduce((n, x) => n + (x.peso ?? 0), 0),
    cruzan,
    regresan: g.aristas.filter((x) => !S.has(x.a) && S.has(x.b)),
  };
}

export function cortes(g: Grafo): Corte[] {
  const interiores = g.vertices.filter((v) => v !== ORIGEN && v !== DESTINO);
  const salida: Corte[] = [];
  for (let m = 0; m < 1 << interiores.length; m += 1)
    salida.push(
      corteDe(g, [ORIGEN, ...interiores.filter((_, k) => (m >> k) & 1)]),
    );
  return salida;
}

export const llaves = (vs: readonly string[]) => `{${vs.join(", ")}}`;

const suma = (c: Corte) =>
  c.cruzan.map((x) => String(x.peso)).join(" + ") || "0";

export type FaseCapacidad = "corte" | "suma" | "regreso" | "libre";

export interface PasoCapacidad extends PasoDeEscena {
  fase: FaseCapacidad;
  lado: readonly string[];
  ver: boolean;
  libre?: boolean | undefined;
}

export function trazarCapacidad(g: Grafo): PasoCapacidad[] {
  const todos = cortes(g);
  const grande = g.vertices.filter((v) => v !== DESTINO);
  const c = corteDe(g, grande);
  const T = g.vertices.filter((v) => !grande.includes(v));
  const pasos: PasoCapacidad[] = [
    {
      fase: "corte",
      lado: grande,
      ver: false,
      texto: `Traza una frontera: de un lado S = ${llaves(grande)}, que contiene a s, y del otro T = ${llaves(T)}, que contiene a t. Partir los vértices así se llama corte.`,
    },
    {
      fase: "corte",
      lado: grande,
      ver: false,
      texto: "Las tuberías doradas van de S a T.",
      pregunta: {
        texto:
          "La capacidad del corte es la suma de las capacidades que van de S a T. ¿Cuánto vale?",
        opciones: [
          ...new Set([
            c.capacidad,
            c.capacidad + 1,
            Math.max(1, c.capacidad - 1),
            g.aristas.reduce((n, x) => n + (x.peso ?? 0), 0),
          ]),
        ]
          .sort((p, q) => p - q)
          .map(String),
        respuesta: String(c.capacidad),
        pista: "Suma solo los números de las tuberías doradas.",
      },
    },
    {
      fase: "suma",
      lado: grande,
      ver: true,
      texto: `${suma(c)} = ${c.capacidad}. Es como una frontera con pocos puentes: no pasa más de lo que dejan pasar los puentes.`,
    },
  ];
  const conRegreso = todos.find((x) => x.regresan.length);
  if (conRegreso) {
    const x = conRegreso.regresan[0]!;
    pasos.push(
      {
        fase: "regreso",
        lado: conRegreso.lado,
        ver: false,
        texto: `Otro corte: S = ${llaves(conRegreso.lado)}. La tubería punteada, ${pipa(x)}, va de T a S.`,
        pregunta: {
          texto: `¿Se cuenta ${pipa(x)} en la capacidad de este corte?`,
          opciones: ["Sí", "No"],
          respuesta: "No",
          pista: "Solo cuenta lo que lleva agua de S hacia T.",
        },
      },
      {
        fase: "regreso",
        lado: conRegreso.lado,
        ver: true,
        texto: `No: esa agua vuelve hacia s y no ayuda a llegar a t. Cuentan ${suma(conRegreso)}, que suman ${conRegreso.capacidad}.`,
      },
    );
  }
  pasos.push({
    fase: "libre",
    lado: [ORIGEN],
    ver: true,
    libre: true,
    texto: `Tu turno. Esta red tiene ${todos.length} cortes. Toca un vértice para cambiarlo de lado y busca el de menor capacidad.`,
  });
  return pasos;
}

export interface PasoCota extends PasoDeEscena {
  fase: "cortes" | "pregunta" | "cota" | "aplica" | "encuentro";
  flujo: Flujo;
  valor: number;
}

export function trazarCota(g: Grafo): PasoCota[] {
  const todos = cortes(g);
  const menor = Math.min(...todos.map((c) => c.capacidad));
  const vacio = flujoDe(g, residualDe(g));
  const pasos: PasoCota[] = [
    {
      fase: "cortes",
      flujo: vacio,
      valor: 0,
      texto: `Abajo están los ${todos.length} cortes de esta red: cada barra cuenta los cortes de esa capacidad. La línea es el flujo, por ahora 0.`,
    },
    {
      fase: "pregunta",
      flujo: vacio,
      valor: 0,
      texto:
        "Todo lo que llega a t tiene que cruzar la frontera de cada corte.",
      pregunta: {
        texto: "¿Puede el valor de un flujo superar la capacidad de un corte?",
        opciones: ["Sí", "No"],
        respuesta: "No",
        pista: "Mira qué tiene que atravesar el agua para llegar a t.",
      },
    },
    {
      fase: "cota",
      flujo: vacio,
      valor: 0,
      texto:
        "No: ningún flujo puede superar la capacidad de ningún corte. La línea nunca pasará a la derecha de ninguna barra. Empuja agua y mírala.",
    },
  ];
  for (const p of trazarFord(g))
    if (p.fase === "aplica")
      pasos.push({
        fase: "aplica",
        flujo: p.flujo,
        valor: p.valor,
        texto: `Por ${flechas(p.camino)} entran ${p.cuello} más. El flujo vale ${p.valor}.`,
      });
  const ultimo = pasos.at(-1)!;
  pasos.push({
    fase: "encuentro",
    flujo: ultimo.flujo,
    valor: ultimo.valor,
    texto: `El flujo vale ${ultimo.valor} y el menor corte, ${menor}. El flujo no puede crecer, porque ese corte lo impide. Ningún corte puede ser menor, porque ese flujo ya pasa por todos. Los dos son óptimos, y el corte es un certificado: quien desconfíe solo tiene que sumar.`,
  });
  return pasos;
}

export interface PasoCertificado extends PasoDeEscena {
  fase: "inicio" | "alcanza" | "cierra" | "revisa" | "fin";
  vista: "residual" | "real";
  lado: readonly string[];
  arco?: readonly [string, string] | undefined;
  foco?: Arista | undefined;
  r: Residual;
  flujo: Flujo;
  valor: number;
  capacidad: number;
}

export function alcanzables(g: Grafo, r: Residual): string[] {
  return ordenDeAlcance(g, r).map((p) => p.v);
}

function ordenDeAlcance(g: Grafo, r: Residual) {
  const salida: { v: string; desde?: string }[] = [{ v: ORIGEN }];
  for (let k = 0; k < salida.length; k += 1) {
    const u = salida[k]!.v;
    for (const v of g.vertices)
      if (libre(r, u, v) > 0 && !salida.some((p) => p.v === v))
        salida.push({ v, desde: u });
  }
  return salida;
}

export function trazarCertificado(g: Grafo): PasoCertificado[] {
  const { r, flujo, valor } = trazarFord(g).at(-1)!;
  const orden = ordenDeAlcance(g, r);
  const lado = orden.map((p) => p.v);
  const c = corteDe(g, lado);
  const comun = { r, flujo, valor, capacidad: c.capacidad };
  const pasos: PasoCertificado[] = [
    {
      ...comun,
      fase: "inicio",
      vista: "residual",
      lado: [ORIGEN],
      texto:
        "El método paró porque no queda camino en la red residual. Eso solo no demuestra nada: el voraz también paró. Mira hasta dónde se llega desde s.",
    },
  ];
  orden.slice(1).forEach((p, k) => {
    const regreso = esRetroceso(g, p.desde!, p.v);
    pasos.push({
      ...comun,
      fase: "alcanza",
      vista: "residual",
      lado: lado.slice(0, k + 2),
      arco: [p.desde!, p.v],
      texto: `Desde ${p.desde} se llega a ${p.v}: ${
        regreso
          ? `hay una arista de regreso con ${libre(r, p.desde!, p.v)}`
          : `a ${p.desde} → ${p.v} le queda ${libre(r, p.desde!, p.v)} libre`
      }.`,
    });
  });
  pasos.push({
    ...comun,
    fase: "cierra",
    vista: "residual",
    lado,
    texto: `A t no se llega. Llama S a lo que se alcanza, ${llaves(lado)}, y T al resto. Vuelve a las tuberías reales y mira las que cruzan entre los dos grupos.`,
  });
  let pregunto = false;
  for (const x of c.cruzan) {
    if (!pregunto) {
      pregunto = true;
      pasos.push({
        ...comun,
        fase: "revisa",
        vista: "real",
        lado,
        texto: `${pipa(x)} va de S a T, y ${x.b} no se alcanzó.`,
        pregunta: {
          texto: `¿Cómo tiene que estar ${pipa(x)}?`,
          opciones: ["Llena", "Con espacio"],
          respuesta: "Llena",
          pista: `Con espacio, ${x.b} sería alcanzable y estaría en S.`,
        },
      });
    }
    pasos.push({
      ...comun,
      fase: "revisa",
      vista: "real",
      lado,
      foco: x,
      texto: `${pipa(x)} lleva ${aguaEn(flujo, x)} de ${x.peso}: va de S a T y está llena. Si le quedara espacio, ${x.b} estaría en S.`,
    });
  }
  for (const x of c.regresan)
    pasos.push({
      ...comun,
      fase: "revisa",
      vista: "real",
      lado,
      foco: x,
      texto: `${pipa(x)} va de T a S y lleva 0. Si llevara algo, su arista de regreso permitiría alcanzar ${x.a}.`,
    });
  pasos.push({
    ...comun,
    fase: "fin",
    vista: "real",
    lado,
    texto: `Lo que cruza hacia t es exactamente su capacidad, y nada vuelve: el flujo vale ${valor} y el corte, ${c.capacidad}. Esto pasa siempre que el método para.`,
  });
  return pasos;
}

export type Eleccion = "peor" | "anchura";

export function diamante(C: number): Grafo {
  const aristas = [
    { a: "s", b: "a", peso: C },
    { a: "s", b: "b", peso: C },
    { a: "a", b: "b", peso: 1 },
    { a: "a", b: "t", peso: C },
    { a: "b", b: "t", peso: C },
  ];
  return { vertices: ["a", "b", "s", "t"], aristas, dirigido: true };
}

export function contarCaminos(g: Grafo, e: Eleccion) {
  let r = residualDe(g);
  let n = 0;
  for (;;) {
    const c =
      e === "anchura"
        ? caminoPorCapas(g, r)
        : caminosLibres(g, r).reduce<string[] | null>(
            (m, x) => (!m || cuelloDe(r, x) < cuelloDe(r, m) ? x : m),
            null,
          );
    if (!c) return n;
    r = empujar(r, c, cuelloDe(r, c));
    n += 1;
  }
}

export interface PasoCosto extends PasoDeEscena {
  clave: "diamante" | "zigzag" | "cuenta" | "medido" | "bfs" | "entero";
  C: number;
  g: Grafo;
  flujo: Flujo;
  camino: readonly string[];
  malos: number;
  buenos: number;
  ver: boolean;
  marcas: readonly number[];
  series: readonly {
    nombre: string;
    valores: readonly number[];
    tono: "heroe" | "base";
  }[];
  hasta: number;
}

const MARCAS = [1, 10, 100, 1000, 10000];

export function trazarCosto(C: number): PasoCosto[] {
  const g = diamante(C);
  const malos = contarCaminos(g, "peor");
  const buenos = contarCaminos(g, "anchura");
  const series = [
    {
      nombre: "Eligiendo el camino más estrecho",
      valores: MARCAS.map((m) => contarCaminos(diamante(m), "peor")),
      tono: "heroe" as const,
    },
    {
      nombre: "Con BFS",
      valores: MARCAS.map((m) => contarCaminos(diamante(m), "anchura")),
      tono: "base" as const,
    },
  ];
  const comun = {
    C,
    g,
    camino: [] as readonly string[],
    malos,
    buenos,
    ver: false,
    marcas: MARCAS,
    series,
    hasta: 0,
  };
  const r0 = residualDe(g);
  const c1 = ["s", "a", "b", "t"];
  const c2 = ["s", "b", "a", "t"];
  const r1 = empujar(r0, c1, 1);
  const r2 = empujar(r1, c2, 1);
  const n = miles(C);
  return [
    {
      ...comun,
      clave: "diamante",
      flujo: flujoDe(g, r0),
      texto: `Cada búsqueda de camino cuesta O(V + E) con BFS o DFS, donde V son los vértices y E las aristas. Lo que falta saber es cuántas búsquedas hay. En esta red, s → a → t y s → b → t bastarían: dos caminos de ${n}.`,
    },
    {
      ...comun,
      clave: "zigzag",
      flujo: flujoDe(g, r1),
      camino: c1,
      texto: `Pero elige mal: ${flechas(c1)} pasa por el puente estrecho y solo sube 1.`,
    },
    {
      ...comun,
      clave: "zigzag",
      flujo: flujoDe(g, r2),
      camino: c2,
      texto: `Y ahora ${flechas(c2)} usa el regreso del puente: otro camino que solo sube 1, y el puente vuelve a quedar libre.`,
    },
    {
      ...comun,
      clave: "cuenta",
      flujo: flujoDe(g, r2),
      texto: `El máximo es ${miles(2 * C)}.`,
      pregunta: {
        texto: `Si sigues eligiendo así, subiendo de 1 en 1, ¿cuántos caminos hacen falta?`,
        opciones: [...new Set([2, C, 2 * C])].sort((p, q) => p - q).map(String),
        respuesta: String(malos),
        pista: `Cada camino sube 1, y hay que llegar a ${miles(2 * C)}.`,
      },
    },
    {
      ...comun,
      clave: "medido",
      flujo: flujoDe(g, flujoMaximo(g).r),
      ver: true,
      hasta: MARCAS.length,
      texto: `Ejecutado aquí: ${miles(malos)} caminos. Con capacidades enteras cada camino sube al menos 1, así que hay como mucho F, el valor máximo. Ford-Fulkerson cuesta O(E · F) en el peor caso, y F crece con las capacidades.`,
    },
    {
      ...comun,
      clave: "bfs",
      flujo: flujoDe(g, flujoMaximo(g).r),
      ver: true,
      hasta: MARCAS.length,
      texto:
        "Con BFS siempre son 2, sin importar C. Edmonds-Karp toma el camino con menos aristas, y eso limita los pasos a O(V · E), sin mirar las capacidades: O(V · E²) en total.",
    },
    {
      ...comun,
      clave: "entero",
      flujo: flujoDe(g, flujoMaximo(g).r),
      ver: true,
      hasta: MARCAS.length,
      texto:
        "Una consecuencia pequeña que importa mucho: si las capacidades son enteras, cada cuello de botella es entero y el flujo final también. Por eso el modelo sirve para decidir cosas indivisibles.",
    },
  ];
}

export interface Disponibilidad {
  personas: readonly string[];
  turnos: readonly string[];
  puede: Readonly<Record<string, readonly string[]>>;
}

export interface Cupo {
  porPersona: number;
  porTurno: number;
}

const UNO: Cupo = { porPersona: 1, porTurno: 1 };

export const TURNOS: Disponibilidad = {
  personas: ["Ana", "Beto", "Cami"],
  turnos: ["lun", "mar", "mié"],
  puede: { Ana: ["lun", "mar"], Beto: ["lun"], Cami: ["mar", "mié"] },
};

export const TEXTO_TURNOS = "Ana: lun mar; Beto: lun; Cami: mar mié";

const MAX_NOMBRE = 4;
const MAX_LADO = 4;

export type LecturaTurnos =
  { ok: true; datos: Disponibilidad } | { ok: false; error: string };

export function leerTurnos(texto: string): LecturaTurnos {
  const falla = (error: string): LecturaTurnos => ({ ok: false, error });
  const filas = texto
    .split(/[;\n]+/)
    .map((f) => f.trim())
    .filter(Boolean);
  if (!filas.length)
    return falla("Escribe al menos una persona: Ana: lun mar.");
  const puede: Record<string, string[]> = {};
  const turnos: string[] = [];
  for (const fila of filas) {
    const m = /^([^:\s]+)\s*:\s*(.+)$/u.exec(fila);
    if (!m) return falla(`«${fila}» no se entiende. Escribe Ana: lun mar.`);
    const [, nombre, lista] = m as unknown as [string, string, string];
    if (puede[nombre]) return falla(`${nombre} aparece dos veces.`);
    const suyos = lista.split(/[\s,]+/).filter(Boolean);
    for (const n of [nombre, ...suyos]) {
      if (n === ORIGEN || n === DESTINO)
        return falla(`«${n}» está reservado para el origen y el destino.`);
      if ([...n].length > MAX_NOMBRE)
        return falla(`«${n}» es muy largo: usa hasta ${MAX_NOMBRE} letras.`);
    }
    puede[nombre] = [...new Set(suyos)];
    for (const t of suyos) if (!turnos.includes(t)) turnos.push(t);
  }
  const personas = Object.keys(puede);
  const doble = personas.find((p) => turnos.includes(p));
  if (doble) return falla(`«${doble}» no puede ser persona y turno a la vez.`);
  if (personas.length > MAX_LADO)
    return falla(`Caben hasta ${MAX_LADO} personas.`);
  if (turnos.length > MAX_LADO) return falla(`Caben hasta ${MAX_LADO} turnos.`);
  return { ok: true, datos: { personas, turnos, puede } };
}

export function redDeTurnos(d: Disponibilidad, cupo: Cupo = UNO): Grafo {
  return {
    vertices: [ORIGEN, ...d.personas, ...d.turnos, DESTINO],
    aristas: [
      ...d.personas.map((p) => ({ a: ORIGEN, b: p, peso: cupo.porPersona })),
      ...d.personas.flatMap((p) =>
        d.puede[p]!.map((t) => ({ a: p, b: t, peso: 1 })),
      ),
      ...d.turnos.map((t) => ({ a: t, b: DESTINO, peso: cupo.porTurno })),
    ],
    dirigido: true,
  };
}

export interface Asignada {
  persona: string;
  turno: string;
}

export const asignacionDe = (d: Disponibilidad, f: Flujo): Asignada[] =>
  d.personas.flatMap((persona) =>
    d.puede[persona]!.flatMap((turno) =>
      f[clave(persona, turno)] ? [{ persona, turno }] : [],
    ),
  );

export type Nivel = "pares" | "origen" | "red";

export interface PasoTurnos extends PasoDeEscena {
  fase:
    | "lista"
    | "toma"
    | "sin-turno"
    | "cuenta"
    | "construye"
    | "busca"
    | "cuello"
    | "aplica"
    | "fin";
  nivel: Nivel;
  flujo: Flujo;
  camino: readonly string[];
  valor: number;
  maximo: number;
  asignadas: readonly Asignada[];
  fuera?: readonly string[] | undefined;
}

const flujoDeAsignadas = (a: readonly Asignada[]): Flujo =>
  Object.fromEntries(a.map((x) => [clave(x.persona, x.turno), 1]));

const decirQuien = (d: Disponibilidad) =>
  d.personas
    .map((p) =>
      d.puede[p]!.length
        ? `${p} puede ${enLista(d.puede[p]!)}`
        : `${p} no puede ninguno`,
    )
    .join(". ");

export function trazarVorazTurnos(
  d: Disponibilidad,
  cupo: Cupo = UNO,
): PasoTurnos[] {
  const maximo = flujoMaximo(redDeTurnos(d, cupo)).valor;
  const asignadas: Asignada[] = [];
  const fuera: string[] = [];
  const comun = {
    nivel: "pares" as const,
    camino: [],
    maximo,
  };
  const foto = (
    fase: PasoTurnos["fase"],
    texto: string,
    pregunta?: Pregunta,
  ): PasoTurnos => ({
    ...comun,
    fase,
    flujo: flujoDeAsignadas(asignadas),
    valor: asignadas.length,
    asignadas: [...asignadas],
    fuera: [...fuera],
    texto,
    pregunta,
  });
  const pasos = [
    foto(
      "lista",
      `${decirQuien(d)}. Cada persona hace un turno como mucho y cada turno lo cubre una persona como mucho. ¿Cuántos turnos se pueden cubrir?`,
    ),
  ];
  for (const p of d.personas) {
    const libreTurno = d.puede[p]!.find(
      (t) => !asignadas.some((a) => a.turno === t),
    );
    if (libreTurno) {
      asignadas.push({ persona: p, turno: libreTurno });
      pasos.push(
        foto("toma", `${p} toma ${libreTurno}, el primero que le sirve.`),
      );
    } else {
      fuera.push(p);
      pasos.push(foto("sin-turno", `A ${p} no le queda ningún turno libre.`));
    }
  }
  const n = asignadas.length;
  pasos.push(
    foto("cuenta", "Este reparto voraz ya no se mueve.", {
      texto: "¿Cuántos turnos quedaron cubiertos?",
      opciones: [...new Set([n, n + 1, d.turnos.length])]
        .sort((x, y) => x - y)
        .map(String),
      respuesta: String(n),
      pista: "Cuenta las líneas marcadas.",
    }),
    foto(
      "cuenta",
      n < maximo
        ? `Cubre ${n}, y se pueden cubrir ${maximo}. Hace falta mover a alguien que ya tenía turno. Este problema se llama emparejamiento en un grafo bipartito.`
        : `Cubre ${n}, que es el máximo: aquí el orden tuvo suerte. Este problema se llama emparejamiento en un grafo bipartito.`,
    ),
  );
  return pasos;
}

export function trazarConstruirRed(
  d: Disponibilidad,
  cupo: Cupo = UNO,
): PasoTurnos[] {
  const comun = {
    fase: "construye" as const,
    flujo: {},
    camino: [],
    valor: 0,
    maximo: flujoMaximo(redDeTurnos(d, cupo)).valor,
    asignadas: [],
  };
  return [
    {
      ...comun,
      nivel: "pares",
      texto:
        "El problema se convierte en flujo con una construcción que hay que aprender de memoria, porque se usa siempre. Empieza con quién puede qué: cada línea tendrá capacidad 1.",
    },
    {
      ...comun,
      nivel: "origen",
      texto:
        "Primero, un origen s con una arista de capacidad 1 hacia cada persona. Esa capacidad 1 dice que una persona hace un turno como mucho.",
    },
    {
      ...comun,
      nivel: "red",
      texto:
        "Después, un destino t con una arista de capacidad 1 desde cada turno. Dice que un turno lo cubre una persona como mucho.",
    },
    {
      ...comun,
      nivel: "red",
      texto:
        "Como las capacidades son enteras, el flujo máximo es entero: cada arista lleva 0 o 1. Una arista persona-turno con flujo 1 significa que esa persona hace ese turno, y el valor del flujo es el número de turnos cubiertos.",
    },
  ];
}

export function trazarReasigna(
  d: Disponibilidad,
  cupo: Cupo = UNO,
  preguntar = true,
): PasoTurnos[] {
  const g = redDeTurnos(d, cupo);
  let pregunto = false;
  return trazarFord(g).flatMap((p): PasoTurnos[] => {
    const asignadas = asignacionDe(d, p.flujo);
    const comun = {
      nivel: "red" as const,
      flujo: p.flujo,
      camino: p.camino,
      valor: p.valor,
      maximo: p.maximo,
      asignadas,
    };
    if (p.fase === "inicio")
      return [
        {
          ...comun,
          fase: "lista",
          texto:
            "Ahora el método busca los caminos. Sin agua, nadie tiene turno.",
        },
      ];
    if (p.fase === "busca") {
      const regreso = tramos(p.camino).find(([u, v]) => esRetroceso(g, u, v));
      if (!regreso)
        return [
          {
            ...comun,
            fase: "busca",
            texto: `Un camino libre: ${flechas(p.camino)}.`,
          },
        ];
      const [turno, persona] = regreso;
      const pide = preguntar && !pregunto;
      pregunto = true;
      return [
        {
          ...comun,
          fase: "busca",
          texto: `No hay camino directo: ${turno} → t está llena. El camino que aparece es ${flechas(p.camino)}.`,
          ...(pide
            ? {
                pregunta: {
                  texto: `La arista ${turno} → ${persona} va al revés de ${persona} → ${turno}. ¿Qué dice?`,
                  opciones: [
                    `${persona} deja ${turno}`,
                    `${persona} hace dos turnos`,
                  ],
                  respuesta: `${persona} deja ${turno}`,
                  pista: "Una arista de regreso cancela agua que ya pasaba.",
                },
              }
            : {}),
        },
      ];
    }
    if (p.fase === "cuello") return [];
    if (p.fase === "aplica") {
      const sale = p.cambios
        .filter((c) => c.delta < 0 && c.arista.a !== ORIGEN)
        .map((c) => `${c.arista.a} deja ${c.arista.b}`);
      const entra = p.cambios
        .filter(
          (c) => c.delta > 0 && c.arista.a !== ORIGEN && c.arista.b !== DESTINO,
        )
        .map((c) => `${c.arista.a} toma ${c.arista.b}`);
      return [
        {
          ...comun,
          fase: "aplica",
          texto: `${enLista([...sale, ...entra])}. Turnos cubiertos: ${p.valor}.${
            sale.length
              ? " El arrepentimiento de la red residual es, en este lenguaje, reasignar a alguien."
              : ""
          }`,
        },
      ];
    }
    return [
      {
        ...comun,
        fase: "fin",
        texto: `No queda camino: ${p.valor} ${p.valor === 1 ? "turno cubierto" : "asignaciones"}. ${
          asignadas.map((a) => `${a.persona} hace ${a.turno}`).join(", ") ||
          "Nadie tiene turno"
        }.`,
      },
    ];
  });
}

const AIRE_X = 24;
const AIRE_Y = 14;
const COLUMNA_MIN = 72;
const COLUMNA_MAX = 200;
const FILA = 56;

export function columnasDe(g: Grafo, ancho: number): string[][] {
  const hondo = new Map<string, number>([[ORIGEN, 0]]);
  const cola = [ORIGEN];
  while (cola.length) {
    const u = cola.shift()!;
    for (const x of g.aristas)
      if (x.a === u && !hondo.has(x.b) && x.b !== DESTINO) {
        hondo.set(x.b, hondo.get(u)! + 1);
        cola.push(x.b);
      }
  }
  const interiores = g.vertices.filter((v) => v !== ORIGEN && v !== DESTINO);
  const mas = Math.max(1, ...interiores.map((v) => hondo.get(v) ?? 1));
  const caben = Math.floor((ancho - 2 * (22 + AIRE_X)) / COLUMNA_MIN) + 1;
  const huecos = Math.max(1, Math.min(mas, caben - 2));
  const columnas: string[][] = Array.from({ length: huecos }, () => []);
  for (const v of interiores) {
    const d = (hondo.get(v) ?? 1) - 1;
    columnas[Math.round((d * (huecos - 1)) / Math.max(1, mas - 1))]!.push(v);
  }
  return [[ORIGEN], ...columnas.filter((c) => c.length), [DESTINO]];
}

export function colocarColumnas(
  columnas: readonly (readonly string[])[],
  caja: Caja,
): Posiciones {
  const { ancho, alto, radio } = caja;
  const margenX = radio + AIRE_X;
  const margenY = radio + AIRE_Y;
  const paso = Math.min(
    COLUMNA_MAX,
    (ancho - 2 * margenX) / Math.max(1, columnas.length - 1),
  );
  const x0 = (ancho - paso * (columnas.length - 1)) / 2;
  const salida: Posiciones = {};
  columnas.forEach((col, k) => {
    const filas = col.length - 1;
    col.forEach((v, i) => {
      salida[v] = {
        x: Math.round(x0 + k * paso),
        y: Math.round(
          filas ? margenY + (i * (alto - 2 * margenY)) / filas : alto / 2,
        ),
      };
    });
  });
  return salida;
}

function despejar(g: Grafo, p: Posiciones, caja: Caja) {
  const { alto, radio } = caja;
  const margen = radio + AIRE_Y;
  const claro = radio + 8;
  const separados = (v: string, y: number) =>
    y >= margen &&
    y <= alto - margen &&
    Object.entries(p).every(
      ([w, q]) =>
        w === v || Math.hypot(q.x - p[v]!.x, q.y - y) >= 2 * radio + 2,
    );
  for (let vuelta = 0; vuelta < 4; vuelta += 1)
    for (const x of g.aristas)
      for (const v of g.vertices) {
        if (v === x.a || v === x.b) continue;
        const q = p[v]!;
        const { d, ny } = distanciaASegmento(q, p[x.a]!, p[x.b]!);
        if (d >= claro) continue;
        const salto = radio + 12;
        const y = [
          ny > 0 ? q.y + salto : q.y - salto,
          ny > 0 ? q.y - salto : q.y + salto,
        ].find((c) => separados(v, c));
        if (y !== undefined) p[v] = { x: q.x, y };
      }
}

export function colocarRed(g: Grafo, caja: Caja): Posiciones {
  const p = colocarColumnas(columnasDe(g, caja.ancho), caja);
  despejar(g, p, caja);
  return p;
}

export function altoRed(g: Grafo, ancho: number) {
  const filas = Math.max(...columnasDe(g, ancho).map((c) => c.length));
  return Math.max(ancho < 480 ? 268 : 300, 2 * 36 + (filas - 1) * FILA);
}

export const columnasTurnos = (d: Disponibilidad, n: Nivel) => [
  ...(n === "pares" ? [] : [[ORIGEN]]),
  d.personas,
  d.turnos,
  ...(n === "red" ? [[DESTINO]] : []),
];

export const altoTurnos = (d: Disponibilidad, ancho: number) =>
  Math.max(
    ancho < 480 ? 268 : 300,
    2 * 36 + (Math.max(d.personas.length, d.turnos.length) - 1) * FILA,
  );

export function subredDe(g: Grafo, n: Nivel): Grafo {
  if (n === "red") return g;
  const fuera = n === "pares" ? [ORIGEN, DESTINO] : [DESTINO];
  return {
    ...g,
    vertices: g.vertices.filter((v) => !fuera.includes(v)),
    aristas: g.aristas.filter(
      (x) => !fuera.includes(x.a) && !fuera.includes(x.b),
    ),
  };
}
