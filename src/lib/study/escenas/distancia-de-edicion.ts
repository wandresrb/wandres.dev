import type { PasoDeEscena, Pregunta } from "./alg-pregunta";

export type Op = "copiar" | "sustituir" | "borrar" | "insertar";
export type Via = "diagonal" | "arriba" | "izquierda";
export type Celda = readonly [number, number];
export type Tabla = readonly (readonly (number | undefined)[])[];
export type CostoCambio = (x: string, y: string) => number;

export const CAMBIO_UNO: CostoCambio = () => 1;
export const SIN_CAMBIO: CostoCambio = () => Infinity;

const TECLADO = ["qwertyuiop", "asdfghjkl", "zxcvbnm"];

export const cambioTeclado: CostoCambio = (x, y) =>
  TECLADO.some(
    (fila) =>
      Math.abs(fila.indexOf(x) - fila.indexOf(y)) === 1 &&
      fila.includes(x) &&
      fila.includes(y),
  )
    ? 0.5
    : 1;

export const fmt = (v: number) =>
  v === Infinity ? "∞" : String(v).replace(".", ",");

const pref = (s: string, k: number) =>
  k === 0 ? "la cadena vacía" : `«${s.slice(0, k)}»`;

const veces = (n: number, uno: string, varios: string) =>
  `${fmt(n)} ${n === 1 ? uno : varios}`;

const lleno = <T>(filas: number, columnas: number, v: T) =>
  Array.from({ length: filas }, () => Array<T>(columnas).fill(v));

export function tablaDistancia(
  a: string,
  b: string,
  cambio: CostoCambio = CAMBIO_UNO,
  conBase = true,
): number[][] {
  const d = lleno(a.length + 1, b.length + 1, 0);
  if (conBase) {
    for (let i = 0; i <= a.length; i++) d[i]![0] = i;
    for (let j = 0; j <= b.length; j++) d[0]![j] = j;
  }
  for (let i = 1; i <= a.length; i++)
    for (let j = 1; j <= b.length; j++) {
      const x = a[i - 1]!;
      const y = b[j - 1]!;
      d[i]![j] = Math.min(
        d[i - 1]![j - 1]! + (x === y ? 0 : cambio(x, y)),
        d[i - 1]![j]! + 1,
        d[i]![j - 1]! + 1,
      );
    }
  return d;
}

export function distanciaCorta(a: string, b: string) {
  let previa = Array.from({ length: b.length + 1 }, (_, j) => j);
  let celdas = previa.length;
  for (let i = 1; i <= a.length; i++) {
    const actual = Array<number>(b.length + 1).fill(0);
    actual[0] = i;
    celdas += 1;
    for (let j = 1; j <= b.length; j++) {
      const costo = a[i - 1] === b[j - 1] ? 0 : 1;
      actual[j] = Math.min(
        previa[j - 1]! + costo,
        previa[j]! + 1,
        actual[j - 1]! + 1,
      );
      celdas += 1;
    }
    previa = actual;
  }
  return { distancia: previa[b.length]!, celdas };
}

export function posicionesDistintas(a: string, b: string) {
  let cuenta = 0;
  for (let k = 0; k < Math.max(a.length, b.length); k++)
    if (a[k] !== b[k]) cuenta += 1;
  return cuenta;
}

export function planes(n: number, m: number) {
  const t = lleno(n + 1, m + 1, 1);
  for (let i = 1; i <= n; i++)
    for (let j = 1; j <= m; j++)
      t[i]![j] = t[i - 1]![j]! + t[i]![j - 1]! + t[i - 1]![j - 1]!;
  return t[n]![m]!;
}

export interface Caso {
  via: Via;
  op: Op;
  de: Celda;
  valor: number;
  costo: number;
  total: number;
}

export function casosDe(
  a: string,
  b: string,
  d: Tabla,
  i: number,
  j: number,
  cambio: CostoCambio = CAMBIO_UNO,
): Caso[] {
  const casos: Caso[] = [];
  const leer = (via: Via, op: Op, de: Celda, costo: number) => {
    const valor = d[de[0]]?.[de[1]];
    if (valor !== undefined)
      casos.push({ via, op, de, valor, costo, total: valor + costo });
  };
  if (i > 0 && j > 0) {
    const iguales = a[i - 1] === b[j - 1];
    leer(
      "diagonal",
      iguales ? "copiar" : "sustituir",
      [i - 1, j - 1],
      iguales ? 0 : cambio(a[i - 1]!, b[j - 1]!),
    );
  }
  if (i > 0) leer("arriba", "borrar", [i - 1, j], 1);
  if (j > 0) leer("izquierda", "insertar", [i, j - 1], 1);
  return casos;
}

export interface Movida {
  op: Op;
  via: Via;
  de: Celda;
  hasta: Celda;
  costo: number;
}

export type Preferencia = "texto" | "inversa";

const ORDEN: Record<Preferencia, readonly Via[]> = {
  texto: ["diagonal", "arriba", "izquierda"],
  inversa: ["izquierda", "arriba", "diagonal"],
};

export function subir(
  a: string,
  b: string,
  d: Tabla,
  preferencia: Preferencia = "texto",
  cambio: CostoCambio = CAMBIO_UNO,
): Movida[] {
  const movidas: Movida[] = [];
  let i = a.length;
  let j = b.length;
  while (i > 0 || j > 0) {
    const validos = casosDe(a, b, d, i, j, cambio).filter(
      (c) => c.total === d[i]![j],
    );
    const via = ORDEN[preferencia].find((v) =>
      validos.some((c) => c.via === v),
    )!;
    const c = validos.find((x) => x.via === via)!;
    movidas.push({ op: c.op, via, de: [i, j], hasta: c.de, costo: c.costo });
    [i, j] = c.de;
  }
  return movidas;
}

export interface Columna {
  op: Op;
  arriba?: number;
  abajo?: number;
}

export const alinear = (
  _a: string,
  _b: string,
  movidas: readonly Movida[],
): Columna[] =>
  [...movidas].reverse().map((m) => {
    const c: Columna = { op: m.op };
    if (m.op !== "insertar") c.arriba = m.de[0] - 1;
    if (m.op !== "borrar") c.abajo = m.de[1] - 1;
    return c;
  });

const caminoDe = (movidas: readonly Movida[]): Celda[] =>
  movidas.length === 0
    ? []
    : [...movidas.map((m) => m.de), movidas.at(-1)!.hasta];

const clave = ([i, j]: Celda) => `${i},${j}`;

export function optimos(a: string, b: string, d: Tabla) {
  const celdas = new Set<string>();
  const aristas: [Celda, Celda][] = [];
  const cuenta = new Map<string, number>();
  const ir = (i: number, j: number): number => {
    const k = clave([i, j]);
    const hecha = cuenta.get(k);
    if (hecha !== undefined) return hecha;
    celdas.add(k);
    if (i === 0 && j === 0) {
      cuenta.set(k, 1);
      return 1;
    }
    let total = 0;
    for (const c of casosDe(a, b, d, i, j))
      if (c.total === d[i]![j]) {
        aristas.push([[i, j], c.de]);
        total += ir(c.de[0], c.de[1]);
      }
    cuenta.set(k, total);
    return total;
  };
  const caminos = ir(a.length, b.length);
  return { celdas, aristas, caminos };
}

export interface Pieza {
  id: string;
  letra: string;
}

export interface Plan {
  a: string;
  b: string;
  i: number;
  j: number;
  costo: number;
  operaciones: number;
  ahora: string;
  piezas: readonly Pieza[];
  camino: readonly Celda[];
  ultima?: Op;
}

const piezasDe = (a: string, i: number, hechas: readonly Pieza[]) => [
  ...hechas,
  ...[...a.slice(i)].map((letra, k) => ({ id: `a${i + k}`, letra })),
];

const conPiezas = (
  p: Omit<Plan, "ahora" | "piezas">,
  hechas: readonly Pieza[],
) => {
  const piezas = piezasDe(p.a, p.i, hechas);
  return { ...p, piezas, ahora: piezas.map((x) => x.letra).join("") };
};

export const empezarPlan = (a: string, b: string): Plan =>
  conPiezas(
    { a, b, i: 0, j: 0, costo: 0, operaciones: 0, camino: [[0, 0]] },
    [],
  );

export interface Jugada {
  op: Op;
  texto: string;
}

export function jugadas({ a, b, i, j }: Plan): Jugada[] {
  const x = a[i];
  const y = b[j];
  const lista: Jugada[] = [];
  if (x !== undefined && y !== undefined)
    lista.push(
      x === y
        ? { op: "copiar", texto: `Copiar ${x}` }
        : { op: "sustituir", texto: `Sustituir ${x} por ${y}` },
    );
  if (x !== undefined) lista.push({ op: "borrar", texto: `Borrar ${x}` });
  if (y !== undefined) lista.push({ op: "insertar", texto: `Insertar ${y}` });
  return lista;
}

export function aplicar(plan: Plan, op: Op): Plan {
  if (!jugadas(plan).some((j) => j.op === op))
    throw new Error(`${op} no se puede aquí`);
  const { a, i, j } = plan;
  const hechas = plan.piezas.slice(0, plan.piezas.length - (a.length - i));
  const nueva = { id: `b${j}`, letra: plan.b[j]! };
  const avanza = op === "borrar" ? [1, 0] : op === "insertar" ? [0, 1] : [1, 1];
  const ni = i + avanza[0]!;
  const nj = j + avanza[1]!;
  const piezas =
    op === "copiar"
      ? [...hechas, { id: `a${i}`, letra: a[i]! }]
      : op === "borrar"
        ? hechas
        : [...hechas, nueva];
  return conPiezas(
    {
      a,
      b: plan.b,
      i: ni,
      j: nj,
      costo: plan.costo + (op === "copiar" ? 0 : 1),
      operaciones: plan.operaciones + 1,
      camino: [...plan.camino, [ni, nj]],
      ultima: op,
    },
    piezas,
  );
}

export interface PasoEdicion extends PasoDeEscena {
  a: string;
  b: string;
  linea: string;
  t: Tabla;
  celda?: Celda;
  casos?: readonly Caso[];
  camino: readonly Celda[];
  columnas: readonly Columna[];
  largo: number;
  costo: number;
  prefijo?: Celda;
  aristas?: readonly (readonly [Celda, Celda])[];
  caminos?: number;
  resto?: number;
  perdidas?: readonly number[];
  comunes?: number;
  distancia?: number;
  puntajes?: readonly (number | undefined)[];
}

const foto = (
  a: string,
  b: string,
  linea: string,
  t: Tabla,
  texto: string,
  extra: Partial<PasoEdicion> = {},
): PasoEdicion => ({
  a,
  b,
  linea,
  t,
  texto,
  camino: [],
  columnas: [],
  largo: 0,
  costo: 0,
  ...extra,
});

const vacia = (a: string, b: string) =>
  lleno<number | undefined>(a.length + 1, b.length + 1, undefined);

const copia = (t: Tabla) => t.map((f) => [...f]);

function opciones(valores: readonly number[]) {
  const unicos = [...new Set(valores)].filter((v) => v !== Infinity);
  if (unicos.length < 3) unicos.push(Math.max(...unicos) + 1);
  return unicos.sort((x, y) => x - y).map(fmt);
}

const NOMBRES: Record<Op, string> = {
  copiar: "copiar",
  sustituir: "sustituir",
  borrar: "borrar",
  insertar: "insertar",
};

export function trazarBase(a: string, b: string): PasoEdicion[] {
  const pasos: PasoEdicion[] = [];
  const t = vacia(a, b);
  const i = Math.min(3, a.length);
  const j = Math.min(2, b.length);
  pasos.push(
    foto(
      a,
      b,
      "tabla",
      copia(t),
      `Cada celda guardará una respuesta. La de la fila ${i}, columna ${j}, d[${i}][${j}], es la distancia entre ${pref(a, i)} y ${pref(b, j)}: las primeras ${i} letras de una y las primeras ${j} de la otra. ∅ es el prefijo vacío.`,
      { prefijo: [i, j], celda: [i, j] },
    ),
  );
  pasos.push(
    foto(
      a,
      b,
      "tabla",
      copia(t),
      `Con un prefijo vacío la cuenta es directa: de ${pref(a, i)} a nada hay que borrar ${veces(i, "letra", "letras")}.`,
      {
        prefijo: [i, 0],
        celda: [i, 0],
        pregunta: {
          texto: `¿Cuántas operaciones separan ${pref(a, i)} de la cadena vacía?`,
          opciones: opciones([i, 0, i + 1]),
          respuesta: fmt(i),
          pista: "Solo se puede borrar, una letra por operación.",
        },
      },
    ),
  );
  for (let k = 0; k <= a.length; k++) {
    t[k]![0] = k;
    pasos.push(
      foto(
        a,
        b,
        "columna",
        copia(t),
        k === 0
          ? "De nada a nada: 0 operaciones."
          : `De ${pref(a, k)} a nada: borrar ${veces(k, "letra", "letras")}.`,
        { prefijo: [k, 0], celda: [k, 0] },
      ),
    );
  }
  for (let k = 1; k <= b.length; k++) {
    t[0]![k] = k;
    pasos.push(
      foto(
        a,
        b,
        "fila",
        copia(t),
        `De nada a ${pref(b, k)}: insertar ${veces(k, "letra", "letras")}.`,
        { prefijo: [0, k], celda: [0, k] },
      ),
    );
  }
  return pasos;
}

const LETRA = (s: string, k: number) => `«${s[k - 1]}»`;

function textoCelda(
  a: string,
  b: string,
  c: readonly Caso[],
  i: number,
  j: number,
) {
  const iguales = a[i - 1] === b[j - 1];
  const cuentas = c
    .map((x) => {
      const nombre =
        x.via === "diagonal"
          ? "Diagonal"
          : x.via === "arriba"
            ? "Arriba"
            : "Izquierda";
      return `${nombre} ${fmt(x.valor)} + ${fmt(x.costo)}`;
    })
    .join(", ");
  const menor = Math.min(...c.map((x) => x.total));
  const gana = c.find((x) => x.total === menor)!;
  return `d[${i}][${j}]: ${LETRA(a, i)} y ${LETRA(b, j)} son ${iguales ? "iguales" : "distintas"}. ${cuentas}. El menor es ${fmt(menor)}: ${NOMBRES[gana.op]}.`;
}

function textoGanador(
  a: string,
  b: string,
  c: readonly Caso[],
  n: number,
  m: number,
) {
  const menor = Math.min(...c.map((x) => x.total));
  const gana = c.find((x) => x.total === menor)!;
  if (gana.via === "diagonal") return "";
  return gana.via === "izquierda"
    ? ` Ganó la izquierda: ${pref(a, n)} y ${pref(b, m - 1)} están a ${veces(gana.valor, "operación", "operaciones")}, y falta insertar ${LETRA(b, m)}.`
    : ` Ganó la de arriba: ${pref(a, n - 1)} y ${pref(b, m)} están a ${veces(gana.valor, "operación", "operaciones")}, y sobra ${LETRA(a, n)}.`;
}

export function preguntasDe(a: string, b: string): Celda[] {
  const d = tablaDistancia(a, b);
  const dudosas: Celda[] = [];
  for (let i = 1; i <= a.length; i++)
    for (let j = 1; j <= b.length; j++)
      if (new Set(casosDe(a, b, d, i, j).map((c) => c.total)).size > 1)
        dudosas.push([i, j]);
  const copia = dudosas.find(([i, j]) => i > 1 && a[i - 1] === b[j - 1]);
  const elegidas = [
    copia,
    dudosas[Math.floor(dudosas.length / 2)],
    dudosas.at(-1),
  ];
  const vistas = new Set<string>();
  return elegidas.filter((c): c is Celda => {
    if (!c || vistas.has(clave(c))) return false;
    vistas.add(clave(c));
    return true;
  });
}

export function textoFinal(a: string, b: string, distancia: number) {
  const porPosicion = posicionesDistintas(a, b);
  return porPosicion === distancia
    ? `La distancia es ${distancia}, y por posiciones también: en este par ninguna letra se corrió.`
    : `La distancia es ${distancia}. Por posiciones serían ${porPosicion} diferencias: la tabla encontró el desplazamiento.`;
}

interface OpcionesLlenado {
  base?: "real" | "ceros";
  solo?: readonly Celda[];
  preguntas?: readonly Celda[];
}

export function trazarLlenado(
  a: string,
  b: string,
  { base = "real", solo, preguntas }: OpcionesLlenado = {},
): PasoEdicion[] {
  const n = a.length;
  const m = b.length;
  const conBase = base === "real";
  const d = tablaDistancia(a, b, CAMBIO_UNO, conBase);
  const paradas = new Set(
    (preguntas ?? (conBase ? preguntasDe(a, b) : [])).map(clave),
  );
  const elegidas = solo ? new Set(solo.map(clave)) : undefined;
  const t = vacia(a, b);
  for (let i = 0; i <= n; i++) t[i]![0] = d[i]![0];
  for (let j = 0; j <= m; j++) t[0]![j] = d[0]![j];
  const pasos = [
    foto(
      a,
      b,
      "base",
      copia(t),
      conBase
        ? "La fila y la columna del vacío ya se saben. Las demás celdas se apoyan en ellas."
        : "Sin caso base, la fila y la columna del vacío quedan en cero: dirían que una palabra y la cadena vacía son iguales.",
    ),
  ];
  for (let i = 1; i <= n; i++)
    for (let j = 1; j <= m; j++) {
      if (elegidas && !elegidas.has(clave([i, j]))) {
        continue;
      }
      const celda: Celda = [i, j];
      const casos = casosDe(a, b, t, i, j);
      if (paradas.has(clave(celda))) {
        const v = d[i]![j]!;
        const pregunta: Pregunta = {
          texto: `${LETRA(a, i)} y ${LETRA(b, j)} son ${a[i - 1] === b[j - 1] ? "iguales" : "distintas"}. ¿Cuánto vale d[${i}][${j}]?`,
          opciones: opciones(casos.map((c) => c.total)),
          respuesta: fmt(v),
          pista:
            "Suma a cada vecina el costo de su operación y quédate con el menor.",
        };
        pasos.push(
          foto(a, b, "celda", copia(t), "Sigue para verla escrita.", {
            celda,
            casos,
            pregunta,
          }),
        );
      }
      t[i]![j] = d[i]![j];
      pasos.push(
        foto(
          a,
          b,
          "celda",
          copia(t),
          `${textoCelda(a, b, casos, i, j)}${i === n && j === m && conBase ? textoGanador(a, b, casos, n, m) : ""}`,
          { celda, casos },
        ),
      );
    }
  if (solo) return pasos;
  const real = tablaDistancia(a, b)[n]![m]!;
  pasos.push(
    foto(
      a,
      b,
      "fin",
      copia(t),
      conBase
        ? textoFinal(a, b, real)
        : t[n]![m] === real
          ? `La tabla dice ${t[n]![m]} y acertó de casualidad: casi todas sus celdas están mal.`
          : `La tabla dice ${t[n]![m]} y la distancia real es ${real}. Sin caso base, cada celda se apoya en un cero que no significa nada.`,
      { celda: [n, m] },
    ),
  );
  return pasos;
}

const REGLA = ["Diagonal", "Arriba", "Izquierda"] as const;
const NOMBRE_VIA: Record<Via, (typeof REGLA)[number]> = {
  diagonal: "Diagonal",
  arriba: "Arriba",
  izquierda: "Izquierda",
};

function textoDecision(a: string, b: string, d: Tabla, m: Movida) {
  const [i, j] = m.de;
  const v = d[i]![j]!;
  const inicio = `d[${i}][${j}] = ${v}`;
  if (i === 0) return `${inicio}: arriba no hay nada. Insertar «${b[j - 1]}».`;
  if (j === 0)
    return `${inicio}: a la izquierda no hay nada. Borrar «${a[i - 1]}».`;
  const diag = d[i - 1]![j - 1]!;
  if (m.op === "copiar")
    return `${inicio}, «${a[i - 1]}» y «${b[j - 1]}»: iguales y la diagonal vale ${diag}. Copiar «${a[i - 1]}».`;
  if (m.op === "sustituir")
    return `${inicio}, «${a[i - 1]}» y «${b[j - 1]}»: la diagonal vale ${diag}, una menos. Sustituir «${a[i - 1]}» por «${b[j - 1]}».`;
  const descarte = `La diagonal es ${diag}, no vale ${v - 1}.`;
  if (m.op === "borrar")
    return `${inicio}, «${a[i - 1]}» y «${b[j - 1]}». ${descarte} Arriba es ${d[i - 1]![j]}, una menos. Borrar «${a[i - 1]}».`;
  return `${inicio}, «${a[i - 1]}» y «${b[j - 1]}». ${descarte} Arriba es ${d[i - 1]![j]}, no vale ${v - 1}. Insertar «${b[j - 1]}».`;
}

const decir = (a: string, b: string, c: readonly Columna[]) =>
  c
    .map((x) =>
      x.op === "insertar"
        ? `insertar ${b[x.abajo!]}`
        : x.op === "borrar"
          ? `borrar ${a[x.arriba!]}`
          : x.op === "copiar"
            ? `copiar ${a[x.arriba!]}`
            : `sustituir ${a[x.arriba!]} por ${b[x.abajo!]}`,
    )
    .join(", ");

const pagan = (movidas: readonly Movida[]) =>
  movidas.reduce((s, m) => s + m.costo, 0);

export function trazarSubida(a: string, b: string): PasoEdicion[] {
  const d = tablaDistancia(a, b);
  const movidas = subir(a, b, d);
  const largo = movidas.length;
  const paradas = [0, Math.floor(largo / 2)];
  const n = a.length;
  const m = b.length;
  const pasos = [
    foto(
      a,
      b,
      "inicio",
      d,
      `Empiezas en la última celda, d[${n}][${m}] = ${d[n]![m]}, y subes hacia d[0][0].`,
      { celda: [n, m], camino: [[n, m]], largo },
    ),
  ];
  movidas.forEach((mov, k) => {
    const hechas = movidas.slice(0, k);
    const antes = {
      camino:
        caminoDe(hechas).length > 0 ? caminoDe(hechas) : [[n, m] as Celda],
      columnas: alinear(a, b, hechas),
      costo: pagan(hechas),
      largo,
    };
    const [i, j] = mov.de;
    if (paradas.includes(k) && i > 0 && j > 0)
      pasos.push(
        foto(a, b, mov.op, d, "Sigue para verlo.", {
          ...antes,
          celda: mov.de,
          casos: casosDe(a, b, d, i, j),
          pregunta: {
            texto: `Estás en d[${i}][${j}] = ${d[i]![j]}. Con la preferencia, ¿por dónde sigues?`,
            opciones: REGLA,
            respuesta: NOMBRE_VIA[mov.via],
            pista:
              "Prueba en orden: copiar, sustituir, borrar. Si ninguna justifica el valor, insertar.",
          },
        }),
      );
    const con = movidas.slice(0, k + 1);
    pasos.push(
      foto(a, b, mov.op, d, textoDecision(a, b, d, mov), {
        celda: mov.hasta,
        camino: caminoDe(con),
        columnas: alinear(a, b, con),
        costo: pagan(con),
        largo,
      }),
    );
  });
  const todo = alinear(a, b, movidas);
  pasos.push(
    foto(
      a,
      b,
      "invertir",
      d,
      `Se recogieron de atrás hacia delante. Al invertirlas queda: ${decir(a, b, todo)}. Las que cuestan suman ${d[n]![m]}, igual que la distancia.`,
      {
        celda: [0, 0],
        camino: caminoDe(movidas),
        columnas: todo,
        costo: pagan(movidas),
        largo,
      },
    ),
  );
  return pasos;
}

export function trazarEmpates(a: string, b: string): PasoEdicion[] {
  const d = tablaDistancia(a, b);
  const { aristas, caminos } = optimos(a, b, d);
  const n = a.length;
  const m = b.length;
  const una = subir(a, b, d, "texto");
  const otra = subir(a, b, d, "inversa");
  const distintas =
    caminoDe(una).map(clave).join() !== caminoDe(otra).map(clave).join();
  const dibujar = (movidas: Movida[], texto: string) =>
    foto(a, b, "fin", d, texto, {
      aristas,
      camino: caminoDe(movidas),
      columnas: alinear(a, b, movidas),
      largo: Math.max(una.length, otra.length),
      costo: pagan(movidas),
      caminos,
    });
  const pasos = [
    foto(
      a,
      b,
      "elige",
      d,
      caminos === 1
        ? `Cada flecha sale de una celda y llega a una que justifica su valor. Aquí solo hay un camino de d[${n}][${m}] a d[0][0].`
        : `Cada flecha sale de una celda y llega a una que justifica su valor. Desde d[${n}][${m}] hasta d[0][0] hay ${caminos} caminos, y todos cuestan ${d[n]![m]}.`,
      { aristas, caminos, celda: [n, m], largo: una.length },
    ),
    dibujar(una, `Un camino es un diff: ${decir(a, b, alinear(a, b, una))}.`),
  ];
  if (distintas)
    pasos.push(
      dibujar(
        otra,
        `Otro diff, con el mismo costo: ${decir(a, b, alinear(a, b, otra))}. Ninguno es mejor, pero un programa debe dar siempre el mismo.`,
      ),
    );
  return pasos;
}

export function trazarPrueba(a: string, b: string): PasoEdicion[] {
  const d = tablaDistancia(a, b);
  const n = a.length;
  const m = b.length;
  const movidas = subir(a, b, d);
  const columnas = alinear(a, b, movidas);
  const ultima = movidas[0]!;
  const [pi, pj] = ultima.hasta;
  const camino = caminoDe(movidas);
  const casos = casosDe(a, b, d, n, m);
  const total = d[n]![m]!;
  const resto = d[pi]![pj]!;
  const comun = { camino, columnas, largo: columnas.length, costo: total };
  const sin = {
    ...comun,
    camino: camino.slice(1),
    resto: columnas.length - 1,
    costo: resto,
  };
  return [
    foto(
      a,
      b,
      "todo",
      d,
      `Toma un plan óptimo para ${pref(a, n)} y ${pref(b, m)}: cuesta ${total}.`,
      { ...comun, celda: [n, m] },
    ),
    foto(
      a,
      b,
      "ultima",
      d,
      `Su última columna es ${NOMBRES[ultima.op]}. Solo hay cuatro formas de acabar: copiar, sustituir, borrar o insertar. Las tres flechas son esos casos.`,
      { ...comun, celda: [n, m], casos },
    ),
    foto(a, b, "resto", d, "Sigue para ver qué dice la tabla de ese resto.", {
      ...sin,
      pregunta: {
        texto: "Quita la última columna. ¿Cuánto cuesta lo que queda?",
        opciones: opciones([resto, resto + 1, total]),
        respuesta: fmt(resto),
        pista: `Le quitas a ${total} lo que pagó esa columna, que fue ${ultima.costo}.`,
      },
    }),
    foto(
      a,
      b,
      "resto",
      d,
      `Lo que queda convierte ${pref(a, pi)} en ${pref(b, pj)}. Supón que la celda d[${pi}][${pj}] ya es correcta: ningún plan para ese par baja de ${resto}.`,
      { ...sin, celda: [pi, pj] },
    ),
    foto(
      a,
      b,
      "cota",
      d,
      `El plan óptimo cuesta entonces lo mismo que uno de los casos. Como la recurrencia prueba todos y se queda con el menor, no puede perder el óptimo.`,
      { ...comun, celda: [n, m], casos },
    ),
    foto(
      a,
      b,
      "real",
      d,
      `Y cada caso es un plan real: ${casos.map((c) => `${NOMBRES[c.op]} tras d[${c.de[0]}][${c.de[1]}] cuesta ${c.total}`).join("; ")}. Por eso la recurrencia tampoco inventa un valor imposible.`,
      { ...comun, celda: [n, m], casos },
    ),
  ];
}

export function trazarDosFilas(a: string, b: string): PasoEdicion[] {
  const n = a.length;
  const m = b.length;
  const conFilas = (filas: Record<number, readonly number[]>) => {
    const t = vacia(a, b);
    for (const [i, f] of Object.entries(filas)) t[Number(i)] = [...f];
    return t;
  };
  let previa = Array.from({ length: m + 1 }, (_, j) => j);
  let anterior = previa;
  const pasos = [
    foto(
      a,
      b,
      "inicio",
      conFilas({ 0: previa }),
      "Empieza con la fila del prefijo vacío: es previa.",
    ),
  ];
  for (let i = 1; i <= n; i++) {
    const actual = Array<number>(m + 1).fill(0);
    actual[0] = i;
    for (let j = 1; j <= m; j++)
      actual[j] = Math.min(
        previa[j - 1]! + (a[i - 1] === b[j - 1] ? 0 : 1),
        previa[j]! + 1,
        actual[j - 1]! + 1,
      );
    const perdidas = Array.from({ length: Math.max(0, i - 1) }, (_, k) => k);
    if (i === 2)
      pasos.push(
        foto(
          a,
          b,
          "fila",
          conFilas({ 0: anterior, 1: previa }),
          "Sigue para ver la fila 2.",
          {
            pregunta: {
              texto: "Para calcular la fila 2, ¿qué filas se leen?",
              opciones: ["Solo la 1 y la 2", "Todas las anteriores"],
              respuesta: "Solo la 1 y la 2",
              pista:
                "Cada celda mira arriba, a la diagonal y a la izquierda: nunca más lejos.",
            },
          },
        ),
      );
    pasos.push(
      foto(
        a,
        b,
        "fila",
        conFilas({ [i - 1]: previa, [i]: actual }),
        i === 1
          ? "La fila 1 lee la fila 0 y su propia izquierda."
          : `La fila ${i} solo leyó la fila ${i - 1} y su propia izquierda. La fila ${i - 2} no volverá a leerse: se borra.`,
        { perdidas },
      ),
    );
    anterior = previa;
    if (i < n) previa = actual;
    else {
      const t = conFilas({ [i - 1]: previa, [i]: actual });
      pasos.push(
        foto(
          a,
          b,
          "fin",
          t,
          `La distancia es ${actual[m]}, la misma de la tabla entera, con 2 filas de ${n + 1}.`,
          { celda: [n, m], perdidas, distancia: actual[m]! },
        ),
      );
      pasos.push(
        foto(
          a,
          b,
          "subir",
          t,
          i > 1
            ? `Ahora pide el diff: habría que subir hasta d[0][0], y las filas de la 0 a la ${i - 2} ya no existen. El precio de ahorrar memoria es perder el camino.`
            : "Con una palabra de una letra, dos filas son toda la tabla. Prueba una más larga: las filas borradas son el camino que se pierde.",
          { celda: [n, m], perdidas },
        ),
      );
    }
  }
  return pasos;
}

export function trazarSinCambio(a: string, b: string): PasoEdicion[] {
  const n = a.length;
  const m = b.length;
  const con = tablaDistancia(a, b);
  const sin = tablaDistancia(a, b, SIN_CAMBIO);
  const movidas = subir(a, b, sin, "texto", SIN_CAMBIO);
  const columnas = alinear(a, b, movidas);
  const comunes = columnas.filter((c) => c.op === "copiar").length;
  const D = sin[n]![m]!;
  const comun = {
    camino: caminoDe(movidas),
    columnas,
    largo: columnas.length,
    costo: D,
    distancia: D,
  };
  return [
    foto(a, b, "con", con, `Con sustitución, la distancia es ${con[n]![m]}.`, {
      celda: [n, m],
      distancia: con[n]![m]!,
    }),
    foto(a, b, "con", con, "Sigue para ver la tabla sin sustitución.", {
      celda: [n, m],
      distancia: con[n]![m]!,
      pregunta: {
        texto: "Si quitas la sustitución, ¿la distancia puede bajar?",
        opciones: ["Nunca baja", "Baja siempre"],
        respuesta: "Nunca baja",
        pista: "Con menos operaciones no aparece ningún plan nuevo.",
      },
    }),
    foto(
      a,
      b,
      "sin",
      sin,
      "Sin sustitución, cambiar una letra cuesta borrar una e insertar otra.",
      { celda: [n, m], distancia: D },
    ),
    foto(
      a,
      b,
      "copia",
      sin,
      `Las letras copiadas se leen igual en las dos palabras y en el mismo orden: son una subsecuencia común de ${veces(comunes, "letra", "letras")}, la más larga.`,
      { ...comun },
    ),
    foto(
      a,
      b,
      "copia",
      sin,
      `Todas las demás se borran o se insertan: (${n} − ${comunes}) + (${m} − ${comunes}) = ${D}.`,
      { ...comun, comunes },
    ),
  ];
}

export function trazarTeclado(
  escrita: string,
  uno: string,
  otro: string,
): PasoEdicion[] {
  const a = escrita;
  const nota = (b: string, cambio: CostoCambio) => {
    const t = tablaDistancia(a, b, cambio);
    return { t, v: t[a.length]![b.length]! };
  };
  const u1 = nota(uno, CAMBIO_UNO);
  const o1 = nota(otro, CAMBIO_UNO);
  const u2 = nota(uno, cambioTeclado);
  const o2 = nota(otro, cambioTeclado);
  const celdaDe = (b: string): Celda => [a.length, b.length];
  const gana = u2.v === o2.v ? "Empate" : u2.v < o2.v ? uno : otro;
  return [
    foto(
      a,
      uno,
      "uno",
      u1.t,
      `Escribiste «${a}». «${uno}» está a ${fmt(u1.v)}.`,
      {
        celda: celdaDe(uno),
        puntajes: [u1.v, undefined],
      },
    ),
    foto(
      a,
      otro,
      "uno",
      o1.t,
      u1.v === o1.v
        ? `«${otro}» también está a ${fmt(o1.v)}. Con todos los cambios a 1, el corrector no puede elegir.`
        : `«${otro}» está a ${fmt(o1.v)}.`,
      { celda: celdaDe(otro), puntajes: [u1.v, o1.v] },
    ),
    foto(a, otro, "uno", o1.t, "Sigue para ver las cuentas con el teclado.", {
      celda: celdaDe(otro),
      puntajes: [u1.v, o1.v],
      pregunta: {
        texto:
          "Dos teclas vecinas en una fila se confunden más: cambiar una por otra cuesta 0,5. ¿Cuál propone ahora?",
        opciones: [...new Set([uno, otro, "Empate"])],
        respuesta: gana,
        pista: "Mira qué letra sobra en cada caso y dónde está en el teclado.",
      },
    }),
    foto(
      a,
      uno,
      "teclado",
      u2.t,
      `Con el teclado, «${uno}» baja a ${fmt(u2.v)}.`,
      {
        celda: celdaDe(uno),
        puntajes: [u2.v, undefined],
      },
    ),
    foto(
      a,
      otro,
      "teclado",
      o2.t,
      `«${otro}» queda en ${fmt(o2.v)}. La tabla es la misma: solo cambió un número de la recurrencia.`,
      { celda: celdaDe(otro), puntajes: [u2.v, o2.v] },
    ),
  ];
}

export interface PasoPosicion extends PasoDeEscena {
  a: string;
  b: string;
  linea: string;
  fase: "posicion" | "alineada";
  columnas: readonly Columna[];
  vistas: number;
  foco?: number;
  diferencias: number;
  ancho: number;
}

export function trazarPosiciones(a: string, b: string): PasoPosicion[] {
  const d = tablaDistancia(a, b);
  const real = d[a.length]![b.length]!;
  const alineadas = alinear(a, b, subir(a, b, d));
  const largo = Math.max(a.length, b.length);
  const ancho = Math.max(largo, alineadas.length);
  const porPosicion: Columna[] = Array.from({ length: largo }, (_, k) => {
    const c: Columna = { op: a[k] === b[k] ? "copiar" : "sustituir" };
    if (k < a.length) c.arriba = k;
    if (k < b.length) c.abajo = k;
    return c;
  });
  const base = { a, b, ancho, columnas: porPosicion };
  const pasos: PasoPosicion[] = [
    {
      ...base,
      linea: "inicio",
      fase: "posicion",
      vistas: 0,
      diferencias: 0,
      texto: `Pon una palabra sobre la otra y compara columna por columna.`,
    },
  ];
  let cuenta = 0;
  for (let k = 0; k < largo; k++) {
    const x = a[k];
    const y = b[k];
    const igual = x === y;
    if (!igual) cuenta += 1;
    pasos.push({
      ...base,
      linea: igual ? "compara" : "cuenta",
      fase: "posicion",
      vistas: k + 1,
      foco: k,
      diferencias: cuenta,
      texto:
        x === undefined || y === undefined
          ? `«${x ?? y}» no tiene pareja: cuenta como una diferencia más.`
          : igual
            ? `«${x}» y «${y}»: iguales.`
            : `«${x}» y «${y}»: distintas.`,
    });
  }
  pasos.push({
    ...base,
    linea: "fin",
    fase: "posicion",
    vistas: largo,
    diferencias: cuenta,
    texto: `Por posiciones, ${veces(cuenta, "diferencia", "diferencias")}.`,
    pregunta: {
      texto:
        "¿Cuántas operaciones hacen falta de verdad, si se puede borrar o insertar una letra?",
      opciones: opciones([real, cuenta, real + 1]),
      respuesta: fmt(real),
      pista:
        "Una letra de más corre todas las que vienen después. Corre la de abajo y compara otra vez.",
    },
  });
  pasos.push({
    ...base,
    linea: "fin",
    fase: "alineada",
    columnas: alineadas,
    vistas: alineadas.length,
    diferencias: real,
    texto:
      cuenta === real
        ? `Aquí ninguna letra se corrió: ${veces(real, "operación", "operaciones")}, y comparar por posiciones acierta.`
        : `Basta con ${veces(real, "operación", "operaciones")}: ${decir(
            a,
            b,
            alineadas.filter((c) => c.op !== "copiar"),
          )}. Comparar por posiciones falla porque un solo cambio corre todo lo que viene después.`,
  });
  return pasos;
}

export function myers(a: string, b: string, guardar = false) {
  const n = a.length;
  const m = b.length;
  const max = n + m;
  const v = new Int32Array(2 * max + 3);
  const centro = max + 1;
  let miradas = 0;
  const rondas: [number, number][][] = [];
  for (let d = 0; d <= max; d++) {
    const ronda: [number, number][] = [];
    for (let k = -d; k <= d; k += 2) {
      const baja =
        k === -d || (k !== d && v[centro + k - 1]! < v[centro + k + 1]!);
      let x = baja ? v[centro + k + 1]! : v[centro + k - 1]! + 1;
      let y = x - k;
      if (x <= n && y <= m) {
        miradas += 1;
        if (guardar) ronda.push([x, y]);
        while (x < n && y < m && a[x] === b[y]) {
          x += 1;
          y += 1;
          miradas += 1;
          if (guardar) ronda.push([x, y]);
        }
      }
      v[centro + k] = x;
      if (x === n && y === m) {
        rondas.push(ronda);
        return { distancia: d, miradas, rondas };
      }
    }
    rondas.push(ronda);
  }
  throw new Error("Myers siempre llega");
}

export interface PasoMyers extends PasoDeEscena {
  a: string;
  b: string;
  linea: string;
  ronda: number;
  vistas: ReadonlySet<string>;
  nuevas: ReadonlySet<string>;
}

export function trazarMyers(a: string, b: string): PasoMyers[] {
  const { rondas, distancia } = myers(a, b, true);
  const total = (a.length + 1) * (b.length + 1);
  const vistas = new Set<string>();
  const pasos: PasoMyers[] = [];
  const estrecha = new Set(rondas.flat().map(clave)).size < total / 2;
  pasos.push({
    a,
    b,
    linea: "inicio",
    ronda: 0,
    vistas: new Set(),
    nuevas: new Set(),
    texto: "Cada ronda admite una operación más que la anterior.",
    pregunta: {
      texto:
        "Con estas dos palabras, ¿qué parte de la tabla crees que hará falta mirar?",
      opciones: ["Una franja", "Casi toda"],
      respuesta: estrecha ? "Una franja" : "Casi toda",
      pista:
        "Las letras iguales se recorren gratis por la diagonal. ¿Cuántas operaciones separan estas palabras?",
    },
  });
  rondas.forEach((ronda, d) => {
    const nuevas = new Set(ronda.map(clave));
    for (const c of nuevas) vistas.add(c);
    pasos.push({
      a,
      b,
      linea: "ronda",
      ronda: d,
      vistas: new Set(vistas),
      nuevas,
      texto:
        d === 0
          ? "Con 0 operaciones: la diagonal mientras las letras coincidan."
          : d === distancia
            ? `Con ${d} ${d === 1 ? "operación" : "operaciones"} llega a la esquina. Miró ${vistas.size} celdas de ${total}.`
            : `Con ${d} ${d === 1 ? "operación" : "operaciones"}: un paso más desde cada punta, y otra vez la diagonal.`,
    });
  });
  return pasos;
}

function azar(semilla: number) {
  let s = semilla >>> 0;
  return (tope: number) => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return Math.floor((((t ^ (t >>> 14)) >>> 0) / 4294967296) * tope);
  };
}

const letra = (r: (tope: number) => number) => String.fromCharCode(97 + r(26));

const textoAzar = (largo: number, r: (tope: number) => number) =>
  Array.from({ length: largo }, () => letra(r)).join("");

function editar(s: string, cambios: number, r: (tope: number) => number) {
  const c = [...s];
  for (let k = 0; k < cambios; k++) {
    const p = r(c.length + 1);
    const tipo = r(3);
    if (tipo === 0) c.splice(p, 0, letra(r));
    else if (tipo === 1) c.splice(p, 1);
    else c[Math.min(p, c.length - 1)] = letra(r);
  }
  return c.join("");
}

export const LARGOS = [125, 250, 500, 1000] as const;

export function medirFranja(cambios: number | "todo") {
  return LARGOS.map((largo) => {
    const r = azar(largo * 31 + 7);
    const a = textoAzar(largo, r);
    const b = cambios === "todo" ? textoAzar(largo, r) : editar(a, cambios, r);
    return {
      largo,
      n: a.length,
      m: b.length,
      tabla: distanciaCorta(a, b).celdas,
      myers: myers(a, b).miradas,
    };
  });
}

export type FilaFranja = ReturnType<typeof medirFranja>[number];

export interface PasoFranja extends PasoDeEscena {
  linea: string;
  hasta: number;
  filas: readonly FilaFranja[];
}

const miles = (v: number) => v.toLocaleString("es");

export function trazarFranja(
  cambios: number | "todo",
  conMyers: boolean,
): PasoFranja[] {
  const filas = medirFranja(cambios);
  return filas.map((f, k) => ({
    linea: "celda",
    hasta: k + 1,
    filas,
    texto: conMyers
      ? `Con ${miles(f.n)} y ${miles(f.m)} caracteres, la tabla calcula ${miles(f.tabla)} celdas y Myers mira ${miles(f.myers)}.`
      : `Con ${miles(f.n)} y ${miles(f.m)} caracteres: ${miles(f.tabla)} celdas calculadas.${k > 0 ? " El doble de largo, unas cuatro veces más." : ""}`,
  }));
}
