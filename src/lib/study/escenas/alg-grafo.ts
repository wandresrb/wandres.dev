export interface Arista {
  a: string;
  b: string;
  peso?: number;
}

export interface Grafo {
  vertices: readonly string[];
  aristas: readonly Arista[];
  dirigido: boolean;
}

export interface OpcionesGrafo {
  dirigido?: boolean;
  pesos?: "no" | "si" | "opcional";
  pesoMin?: number;
  pesoMax?: number;
  maxVertices?: number;
  maxAristas?: number;
}

export type LecturaGrafo =
  { ok: true; grafo: Grafo } | { ok: false; error: string };

const NOMBRE = /^[\p{L}\d_]+$/u;
const TRAMO = /^([\p{L}\d_]+)\s*(->|>|-)\s*([\p{L}\d_]+)(?:\s+(\S+))?$/u;
const LARGO_NOMBRE = 3;

export function comparar(a: string, b: string): number {
  const [x, y] = [Number(a), Number(b)];
  if (Number.isInteger(x) && Number.isInteger(y)) return x - y;
  return a.localeCompare(b, "es", { numeric: true });
}

const normalizar = (texto: string) =>
  texto.replaceAll("→", "->").replace(/[−–—‐]/g, "-");

const claveDe = (a: string, b: string, dirigido: boolean) =>
  dirigido || comparar(a, b) <= 0 ? `${a}|${b}` : `${b}|${a}`;

export function leerAristas(
  texto: string,
  opciones: OpcionesGrafo = {},
): LecturaGrafo {
  const {
    dirigido = false,
    pesos = "opcional",
    pesoMin = -99,
    pesoMax = 99,
    maxVertices = 10,
    maxAristas = 16,
  } = opciones;
  const falla = (error: string): LecturaGrafo => ({ ok: false, error });
  const trozos = normalizar(texto)
    .split(/[,;\n]+/)
    .map((t) => t.trim())
    .filter(Boolean);
  if (!trozos.length) return falla("Escribe al menos una arista, como a-b.");

  const nombres = new Set<string>();
  const aristas: Arista[] = [];
  const vistas = new Set<string>();
  for (const trozo of trozos) {
    if (NOMBRE.test(trozo)) {
      if (trozo.length > LARGO_NOMBRE) return largo(trozo);
      nombres.add(trozo);
      continue;
    }
    const m = TRAMO.exec(trozo);
    if (!m)
      return falla(`«${trozo}» no se entiende. Escribe a-b, o a-b 4 con peso.`);
    const [, origen, flecha, destino, crudo] = m as unknown as [
      string,
      string,
      string,
      string,
      string | undefined,
    ];
    const nombre = `${origen}-${destino}`;
    for (const n of [origen, destino])
      if (n.length > LARGO_NOMBRE) return largo(n);
    if (flecha !== "-" && !dirigido)
      return falla(
        `«${trozo}» lleva flecha, y este grafo no tiene dirección: escribe ${nombre}.`,
      );
    if (origen === destino)
      return falla(
        `«${trozo}» une un vértice consigo mismo: una arista va entre dos vértices distintos.`,
      );
    let peso: number | undefined;
    if (crudo !== undefined) {
      if (TRAMO.test(crudo))
        return falla(`Separa las aristas con una coma: «${nombre}, ${crudo}».`);
      if (pesos === "no")
        return falla(`Este grafo va sin pesos: escribe ${nombre}.`);
      if (!/^-?\d+$/.test(crudo))
        return falla(`El peso de ${nombre} debe ser un número entero.`);
      peso = Number(crudo);
      if (peso < pesoMin || peso > pesoMax)
        return falla(`Usa pesos entre ${pesoMin} y ${pesoMax}.`);
    } else if (pesos === "si") {
      return falla(`Falta el peso de ${nombre}: escribe ${nombre} 4.`);
    }
    const clave = claveDe(origen, destino, dirigido);
    if (vistas.has(clave))
      return falla(`La arista ${nombre} aparece dos veces.`);
    vistas.add(clave);
    nombres.add(origen).add(destino);
    const enOrden = dirigido || comparar(origen, destino) <= 0;
    aristas.push({
      a: enOrden ? origen : destino,
      b: enOrden ? destino : origen,
      ...(peso === undefined ? {} : { peso }),
    });
  }
  const conPeso = aristas.filter((a) => a.peso !== undefined).length;
  if (conPeso > 0 && conPeso < aristas.length)
    return falla("Pon peso en todas las aristas o en ninguna.");
  if (nombres.size > maxVertices)
    return falla(`Caben hasta ${maxVertices} vértices.`);
  if (aristas.length > maxAristas)
    return falla(`Caben hasta ${maxAristas} aristas.`);
  return {
    ok: true,
    grafo: { vertices: [...nombres].sort(comparar), aristas, dirigido },
  };

  function largo(n: string) {
    return falla(
      `«${n}» es muy largo: usa nombres de hasta ${LARGO_NOMBRE} letras.`,
    );
  }
}

export function aTexto(g: Grafo): string {
  const tramos = g.aristas.map(
    (x) =>
      `${x.a}${g.dirigido ? "->" : "-"}${x.b}${x.peso === undefined ? "" : ` ${x.peso}`}`,
  );
  const usados = new Set(g.aristas.flatMap((x) => [x.a, x.b]));
  return [...tramos, ...g.vertices.filter((v) => !usados.has(v))].join(", ");
}

export function listaDeAdyacencia(g: Grafo): Map<string, string[]> {
  const lista = new Map(g.vertices.map((v) => [v, [] as string[]]));
  for (const { a, b } of g.aristas) {
    lista.get(a)!.push(b);
    if (!g.dirigido) lista.get(b)!.push(a);
  }
  for (const vecinos of lista.values()) vecinos.sort(comparar);
  return lista;
}

export function aristaEntre(g: Grafo, u: string, v: string) {
  return g.aristas.find(
    (x) => (x.a === u && x.b === v) || (!g.dirigido && x.a === v && x.b === u),
  );
}

export function alternarArista(g: Grafo, u: string, v: string): Grafo {
  const hay = aristaEntre(g, u, v);
  const enOrden = g.dirigido || comparar(u, v) <= 0;
  return {
    ...g,
    aristas: hay
      ? g.aristas.filter((x) => x !== hay)
      : [...g.aristas, enOrden ? { a: u, b: v } : { a: v, b: u }],
  };
}

export interface Caja {
  ancho: number;
  alto: number;
  radio: number;
}

export type Posiciones = Record<string, { x: number; y: number }>;

const HOLGURA = 10;

export const distanciaASegmento = (
  q: { x: number; y: number },
  u: { x: number; y: number },
  w: { x: number; y: number },
) => {
  const dx = w.x - u.x;
  const dy = w.y - u.y;
  const largo = dx * dx + dy * dy || 1;
  const t = Math.max(
    0,
    Math.min(1, ((q.x - u.x) * dx + (q.y - u.y) * dy) / largo),
  );
  const px = u.x + t * dx;
  const py = u.y + t * dy;
  return { d: Math.hypot(q.x - px, q.y - py), nx: q.x - px, ny: q.y - py };
};

export function colocar(g: Grafo, caja: Caja): Posiciones {
  const { ancho, alto, radio } = caja;
  const margen = radio + HOLGURA;
  const w = ancho - 2 * margen;
  const h = alto - 2 * margen;
  const n = g.vertices.length;
  const indice = new Map(g.vertices.map((v, k) => [v, k]));
  const puntos = g.vertices.map((_, k) => {
    const giro = (2 * Math.PI * k) / n - Math.PI / 2;
    return {
      x: margen + w / 2 + (w / 2) * 0.8 * Math.cos(giro),
      y: margen + h / 2 + (h / 2) * 0.8 * Math.sin(giro),
    };
  });
  const encerrar = (p: { x: number; y: number }) => {
    p.x = Math.min(ancho - margen, Math.max(margen, p.x));
    p.y = Math.min(alto - margen, Math.max(margen, p.y));
  };
  const lados = g.aristas.map(
    (x) => [indice.get(x.a)!, indice.get(x.b)!] as const,
  );
  const k = 0.8 * Math.sqrt((w * h) / Math.max(1, n));
  let calor = Math.max(w, h) / 6;
  for (let vuelta = 0; vuelta < 220; vuelta += 1) {
    const empuje = puntos.map(() => ({ x: 0, y: 0 }));
    for (let i = 0; i < n; i += 1)
      for (let j = i + 1; j < n; j += 1) {
        const dx = puntos[i]!.x - puntos[j]!.x;
        const dy = puntos[i]!.y - puntos[j]!.y;
        const d = Math.max(1, Math.hypot(dx, dy));
        const f = (k * k) / d / d;
        empuje[i]!.x += dx * f;
        empuje[i]!.y += dy * f;
        empuje[j]!.x -= dx * f;
        empuje[j]!.y -= dy * f;
      }
    for (const [i, j] of lados) {
      const dx = puntos[i]!.x - puntos[j]!.x;
      const dy = puntos[i]!.y - puntos[j]!.y;
      const f = Math.max(1, Math.hypot(dx, dy)) / k;
      empuje[i]!.x -= dx * f;
      empuje[i]!.y -= dy * f;
      empuje[j]!.x += dx * f;
      empuje[j]!.y += dy * f;
    }
    puntos.forEach((p, i) => {
      const e = empuje[i]!;
      const fuerza = Math.max(1, Math.hypot(e.x, e.y));
      p.x += (e.x / fuerza) * Math.min(fuerza, calor);
      p.y += (e.y / fuerza) * Math.min(fuerza, calor);
      encerrar(p);
    });
    calor *= 0.985;
  }

  const lejos = 2 * radio + 10;
  for (let vuelta = 0; vuelta < 160; vuelta += 1) {
    for (let i = 0; i < n; i += 1)
      for (let j = i + 1; j < n; j += 1) {
        const [p, q] = [puntos[i]!, puntos[j]!];
        const d = Math.hypot(p.x - q.x, p.y - q.y) || 1;
        if (d >= lejos) continue;
        const f = (lejos - d) / d / 2;
        p.x += (p.x - q.x) * f + (j % 2 ? 1 : -1);
        p.y += (p.y - q.y) * f + (i % 2 ? 1 : -1);
        q.x -= (p.x - q.x) * f;
        q.y -= (p.y - q.y) * f;
      }
    for (const [a, b] of lados)
      puntos.forEach((p, i) => {
        if (i === a || i === b) return;
        const { d, nx, ny } = distanciaASegmento(p, puntos[a]!, puntos[b]!);
        const claro = radio + HOLGURA;
        if (d >= claro) return;
        const f = (claro - d) / (d || 1);
        p.x += (nx || 1) * f;
        p.y += (ny || 1) * f;
      });
    for (const p of puntos) encerrar(p);
  }
  return Object.fromEntries(
    g.vertices.map((v, i) => [
      v,
      { x: Math.round(puntos[i]!.x), y: Math.round(puntos[i]!.y) },
    ]),
  );
}

const PASO_MAX = 180;

export function colocarRejilla(
  celdas: Record<string, readonly [number, number]>,
  caja: Caja,
): Posiciones {
  const { ancho, alto, radio } = caja;
  const margen = radio + HOLGURA;
  const valores = Object.values(celdas);
  const columnas = Math.max(...valores.map((c) => c[0]));
  const filas = Math.max(...valores.map((c) => c[1]));
  const pasoX = Math.min(
    PASO_MAX,
    (ancho - 2 * margen) / Math.max(1, columnas),
  );
  const pasoY = Math.min(PASO_MAX, (alto - 2 * margen) / Math.max(1, filas));
  const x0 = (ancho - pasoX * columnas) / 2;
  const y0 = (alto - pasoY * filas) / 2;
  return Object.fromEntries(
    Object.entries(celdas).map(([v, [c, f]]) => [
      v,
      { x: x0 + c * pasoX, y: y0 + f * pasoY },
    ]),
  );
}

const ANCHO_CAPAS = 480;
const ROTULO_FILA = 44;
const ROTULO_COLUMNA = 28;
const AIRE = 6;

export interface Banda {
  capa: number;
  x: number;
  y: number;
  ancho: number;
  alto: number;
  enColumnas: boolean;
}

const lineasDeCapa = (cuantos: number, caben: number) =>
  Math.ceil(cuantos / Math.max(1, caben));

export function altoDeCapas(
  capas: readonly (readonly string[])[],
  ancho: number,
  radio: number,
): number {
  const celda = 2 * radio + AIRE;
  const mayor = Math.max(1, ...capas.map((c) => c.length));
  if (ancho >= ANCHO_CAPAS)
    return Math.max(
      280,
      ROTULO_COLUMNA + (Math.ceil(mayor / (mayor > 5 ? 2 : 1)) * celda + AIRE),
    );
  const caben = Math.floor((ancho - ROTULO_FILA) / celda);
  return capas.length * (lineasDeCapa(mayor, caben) * celda + AIRE + 2);
}

export function colocarCapas(
  capas: readonly (readonly string[])[],
  caja: Caja,
): { posiciones: Posiciones; bandas: Banda[] } {
  const { ancho, alto, radio } = caja;
  const enColumnas = ancho >= ANCHO_CAPAS;
  const celda = 2 * radio + AIRE;
  const posiciones: Posiciones = {};
  const bandas: Banda[] = capas.map((capa, k) => {
    const banda = enColumnas
      ? {
          capa: k,
          x: (k * ancho) / capas.length,
          y: 0,
          ancho: ancho / capas.length,
          alto,
          enColumnas,
        }
      : {
          capa: k,
          x: 0,
          y: (k * alto) / capas.length,
          ancho,
          alto: alto / capas.length,
          enColumnas,
        };
    const largo = enColumnas ? alto - ROTULO_COLUMNA : ancho - ROTULO_FILA;
    const caben = Math.max(1, Math.floor(largo / celda));
    const lineas = enColumnas
      ? capa.length > caben
        ? 2
        : 1
      : lineasDeCapa(capa.length, caben);
    const porLinea = Math.ceil(capa.length / lineas);
    capa.forEach((v, i) => {
      const linea = Math.floor(i / porLinea);
      const puesto = i % porLinea;
      const tantos =
        linea === lineas - 1 ? capa.length - porLinea * linea : porLinea;
      const paso = Math.min(largo / tantos, 2.4 * celda);
      const inicio = (largo - paso * (tantos - 1)) / 2;
      const a = inicio + puesto * paso;
      const b =
        ((linea + 0.5) / lineas) * (enColumnas ? banda.ancho : banda.alto);
      posiciones[v] = enColumnas
        ? { x: banda.x + b, y: ROTULO_COLUMNA + a }
        : { x: ROTULO_FILA + a, y: banda.y + b };
    });
    return banda;
  });
  return { posiciones, bandas };
}
