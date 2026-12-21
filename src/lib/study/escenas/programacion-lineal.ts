import type { PasoDeEscena } from "./alg-pregunta";

export type Q = readonly [number, number];

const mcd = (a: number, b: number): number => (b === 0 ? a : mcd(b, a % b));

export function q(n: number, d = 1): Q {
  const g = mcd(Math.abs(n), Math.abs(d)) || 1;
  const s = d < 0 ? -1 : 1;
  return [(s * n) / g + 0, (s * d) / g];
}
export const suma = (a: Q, b: Q) => q(a[0] * b[1] + b[0] * a[1], a[1] * b[1]);
export const por = (k: number, a: Q) => q(k * a[0], a[1]);
export const num = (a: Q) => a[0] / a[1];
export const comparar = (a: Q, b: Q) => a[0] * b[1] - b[0] * a[1];

export const dec = (v: number) =>
  String(Number(v.toFixed(3)))
    .replace(".", ",")
    .replace("-", "−");

export function escribir(v: Q): string {
  let d = v[1];
  while (d % 2 === 0) d /= 2;
  while (d % 5 === 0) d /= 5;
  if (d === 1 && v[1] <= 1000) return dec(v[0] / v[1]);
  return `${v[0] < 0 ? "−" : ""}${Math.abs(v[0])}/${v[1]}`;
}

export interface Restriccion {
  a: number;
  b: number;
  c: number;
  nombre?: string;
  mayor?: boolean;
}

export interface Programa {
  objetivo: readonly [number, number];
  restricciones: readonly Restriccion[];
}

export const TALLER: Programa = {
  objetivo: [5, 4],
  restricciones: [
    { a: 6, b: 4, c: 24, nombre: "tablas" },
    { a: 1, b: 2, c: 6, nombre: "horas" },
  ],
};

const EJES: readonly Restriccion[] = [
  { a: -1, b: 0, c: 0, nombre: "x = 0" },
  { a: 0, b: -1, c: 0, nombre: "y = 0" },
];

export type Variables = readonly [string, string];

export function expresion(
  a: number,
  b: number,
  [v1, v2]: Variables = ["x", "y"],
) {
  const termino = (k: number, v: string, primero: boolean) => {
    const abs = Math.abs(k);
    const signo = primero ? (k < 0 ? "−" : "") : k < 0 ? " − " : " + ";
    return `${signo}${abs === 1 ? "" : abs}${v}`;
  };
  if (a === 0) return termino(b, v2, true);
  if (b === 0) return termino(a, v1, true);
  return termino(a, v1, true) + termino(b, v2, false);
}

const derecho = (r: Restriccion) => (r.mayor ? -r.c : r.c);
const izquierdo = (r: Restriccion, v?: Variables) =>
  r.mayor ? expresion(-r.a, -r.b, v) : expresion(r.a, r.b, v);

export const comoRecta = (r: Restriccion, v?: Variables) =>
  `${izquierdo(r, v)} = ${dec(derecho(r))}`;
export const comoDesigualdad = (r: Restriccion, v?: Variables) =>
  `${izquierdo(r, v)} ${r.mayor ? "≥" : "≤"} ${dec(derecho(r))}`;
export const rotulo = (r: Restriccion) => r.nombre ?? comoRecta(r);

export const MAX_RESTRICCIONES = 4;
const NO_LINEAL = (t: string) =>
  `«${t}» no es lineal: escribe algo como 6x + 4y ≤ 24.`;

function coeficientes(texto: string): [number, number] | undefined {
  if (!/^[+-]?\d*[xy]([+-]\d*[xy])*$/.test(texto)) return undefined;
  const k: [number, number] = [0, 0];
  for (const m of texto.matchAll(/([+-]?)(\d*)([xy])/g)) {
    const v = (m[1] === "-" ? -1 : 1) * (m[2] === "" ? 1 : Number(m[2]));
    k[m[3] === "x" ? 0 : 1] += v;
  }
  return k;
}

const limpio = (t: string) =>
  t
    .replaceAll("−", "-")
    .replaceAll("≤", "<=")
    .replaceAll("≥", ">=")
    .replace(/\s+/g, "");

function leerUna(
  trozo: string,
): { ok: true; r: Restriccion } | { ok: false; error: string } {
  const t = limpio(trozo);
  const m = /^(.+?)(<=|>=)(-?\d+)$/.exec(t);
  if (!m) return { ok: false, error: NO_LINEAL(trozo.trim()) };
  const k = coeficientes(m[1]!);
  if (!k) return { ok: false, error: NO_LINEAL(trozo.trim()) };
  const [a, b] = k;
  if (a === 0 && b === 0)
    return { ok: false, error: `«${trozo.trim()}» no tiene x ni y.` };
  if (Math.abs(a) > 99 || Math.abs(b) > 99 || Math.abs(Number(m[3])) > 999)
    return {
      ok: false,
      error: "Usa coeficientes hasta 99 y límites hasta 999.",
    };
  const c = Number(m[3]);
  return {
    ok: true,
    r:
      m[2] === "<="
        ? { a, b, c }
        : { a: -a + 0, b: -b + 0, c: -c + 0, mayor: true },
  };
}

export type LecturaRestricciones =
  { ok: true; restricciones: Restriccion[] } | { ok: false; error: string };

export function leerRestricciones(texto: string): LecturaRestricciones {
  const trozos = texto
    .split(/[;\n]/)
    .map((t) => t.trim())
    .filter(Boolean);
  if (trozos.length === 0)
    return { ok: false, error: "Escribe al menos una restricción." };
  if (trozos.length > MAX_RESTRICCIONES)
    return {
      ok: false,
      error: `Caben hasta ${MAX_RESTRICCIONES} restricciones.`,
    };
  const restricciones: Restriccion[] = [];
  for (const t of trozos) {
    const l = leerUna(t);
    if (!l.ok) return l;
    restricciones.push(l.r);
  }
  return { ok: true, restricciones };
}

export type LecturaPrograma =
  { ok: true; programa: Programa } | { ok: false; error: string };

export function leerPrograma(texto: string): LecturaPrograma {
  const [primero = "", ...resto] = texto.split(/[;\n]/);
  if (/[<>≤≥=]/.test(primero))
    return {
      ok: false,
      error: "Empieza por lo que quieres maximizar, como 5x + 4y.",
    };
  const objetivo = coeficientes(limpio(primero));
  if (!objetivo) return { ok: false, error: NO_LINEAL(primero.trim()) };
  if (objetivo[0] === 0 && objetivo[1] === 0)
    return { ok: false, error: "El objetivo necesita x o y." };
  const l = leerRestricciones(resto.join(";"));
  if (!l.ok) return l;
  return { ok: true, programa: { objetivo, restricciones: l.restricciones } };
}

export interface Punto {
  x: Q;
  y: Q;
}

export interface Esquina extends Punto {
  rectas: number[];
  valor: Q;
}

export const etiqueta = (p: Punto) => `(${escribir(p.x)}, ${escribir(p.y)})`;
const valorEn = (o: readonly [number, number], p: Punto) =>
  suma(por(o[0], p.x), por(o[1], p.y));
const cumple = (p: Punto, r: Restriccion) =>
  comparar(suma(por(r.a, p.x), por(r.b, p.y)), q(r.c)) <= 0;

export const rectasDe = (rs: readonly Restriccion[]) => [...EJES, ...rs];

function cruce(r: Restriccion, s: Restriccion): Punto | undefined {
  const det = r.a * s.b - s.a * r.b;
  if (det === 0) return undefined;
  return {
    x: q(r.c * s.b - s.c * r.b, det),
    y: q(r.a * s.c - s.a * r.c, det),
  };
}

export function esquinasDe(p: Programa): Esquina[] {
  const rectas = rectasDe(p.restricciones);
  const hechas = new Map<string, Esquina>();
  rectas.forEach((r, i) => {
    for (let j = i + 1; j < rectas.length; j++) {
      const c = cruce(r, rectas[j]!);
      if (!c || !rectas.every((s) => cumple(c, s))) continue;
      const clave = etiqueta(c);
      const e = hechas.get(clave) ?? {
        ...c,
        rectas: [],
        valor: valorEn(p.objetivo, c),
      };
      e.rectas = [...new Set([...e.rectas, i, j])];
      hechas.set(clave, e);
    }
  });
  return [...hechas.values()];
}

function direccionesAbiertas(rs: readonly Restriccion[]) {
  const candidatas: [number, number][] = [
    [1, 0],
    [0, 1],
    ...rs.flatMap((r): [number, number][] => [
      [r.b, -r.a],
      [-r.b, r.a],
    ]),
  ];
  return candidatas.filter(
    ([dx, dy]) =>
      dx >= 0 &&
      dy >= 0 &&
      dx + dy > 0 &&
      rs.every((r) => r.a * dx + r.b * dy <= 0),
  );
}

const sinTope = (p: Programa) =>
  direccionesAbiertas(p.restricciones).some(
    ([dx, dy]) => p.objetivo[0] * dx + p.objetivo[1] * dy > 0,
  );

export type Solucion =
  | { estado: "optimo"; punto: Punto; valor: Q }
  | { estado: "vacia" }
  | { estado: "sin-tope" };

export function resolver(p: Programa): Solucion {
  const e = esquinasDe(p);
  if (e.length === 0) return { estado: "vacia" };
  if (sinTope(p)) return { estado: "sin-tope" };
  const mejor = e.reduce((m, c) => (comparar(c.valor, m.valor) > 0 ? c : m));
  return { estado: "optimo", punto: mejor, valor: mejor.valor };
}

export type Par = readonly [number, number];

export interface Ventana {
  x: number;
  y: number;
}

export function ventanaDe(rs: readonly Restriccion[]): Ventana {
  const rectas = rectasDe(rs);
  let x = 0;
  let y = 0;
  rectas.forEach((r, i) => {
    for (const s of rectas.slice(i + 1)) {
      const c = cruce(r, s);
      if (!c || num(c.x) < 0 || num(c.y) < 0) continue;
      x = Math.max(x, num(c.x));
      y = Math.max(y, num(c.y));
    }
  });
  return {
    x: Math.max(1, Math.ceil(x * 1.12)),
    y: Math.max(1, Math.ceil(y * 1.12)),
  };
}

export function recortar(pol: readonly Par[], r: Restriccion): Par[] {
  const dentro = ([x, y]: Par) => r.a * x + r.b * y <= r.c + 1e-9;
  const out: Par[] = [];
  pol.forEach((p, i) => {
    const s = pol[(i + 1) % pol.length]!;
    if (dentro(p)) out.push(p);
    if (dentro(p) !== dentro(s)) {
      const fp = r.a * p[0] + r.b * p[1] - r.c;
      const fs = r.a * s[0] + r.b * s[1] - r.c;
      const t = fp / (fp - fs);
      out.push([p[0] + t * (s[0] - p[0]), p[1] + t * (s[1] - p[1])]);
    }
  });
  return out;
}

const cuadrante = ({ x, y }: Ventana): Par[] => [
  [0, 0],
  [x, 0],
  [x, y],
  [0, y],
];

export const poligonoDe = (rs: readonly Restriccion[], v: Ventana) =>
  rs.reduce<Par[]>((pol, r) => recortar(pol, r), cuadrante(v));

export function area(pol: readonly Par[]) {
  let s = 0;
  pol.forEach(([x, y], i) => {
    const [u, v] = pol[(i + 1) % pol.length]!;
    s += x * v - u * y;
  });
  return Math.abs(s) / 2;
}

export function dentroDe(pol: readonly Par[], x: number, y: number) {
  let dentro = false;
  pol.forEach(([ax, ay], i) => {
    const [bx, by] = pol[(i + 1) % pol.length]!;
    if (ay > y !== by > y && x < ax + ((y - ay) / (by - ay)) * (bx - ax))
      dentro = !dentro;
  });
  return dentro;
}

export function tocar(
  pol: readonly Par[],
  [p, r]: readonly [number, number],
  z: number,
): Par[] {
  const out: Par[] = [];
  const eps = 1e-7;
  pol.forEach((a, i) => {
    const b = pol[(i + 1) % pol.length]!;
    const fa = p * a[0] + r * a[1] - z;
    const fb = p * b[0] + r * b[1] - z;
    if (Math.abs(fa) < eps) out.push(a);
    else if (fa * fb < 0 && Math.abs(fb) >= eps) {
      const t = fa / (fa - fb);
      out.push([a[0] + t * (b[0] - a[0]), a[1] + t * (b[1] - a[1])]);
    }
  });
  const unicos = out.filter(
    (c, i) =>
      out.findIndex(
        (o) => Math.abs(o[0] - c[0]) < 1e-6 && Math.abs(o[1] - c[1]) < 1e-6,
      ) === i,
  );
  return unicos.length > 2 ? [unicos[0]!, unicos[unicos.length - 1]!] : unicos;
}

export interface Uso {
  restriccion: Restriccion;
  usado: number;
  limite: number;
  cumple: boolean;
}

export function evaluar(p: Programa, x: number, y: number) {
  const usos: Uso[] = p.restricciones.map((r) => {
    const usado = r.a * x + r.b * y;
    return { restriccion: r, usado, limite: r.c, cumple: usado <= r.c };
  });
  return {
    usos,
    ganancia: p.objetivo[0] * x + p.objetivo[1] * y,
    factible: usos.every((u) => u.cumple),
  };
}

export interface PasoPlan extends PasoDeEscena {
  x: number;
  y: number;
}

const unidades = (n: number, nombre: string) =>
  `${dec(n)} ${nombre}${n === 1 ? "" : "s"}`;

export function leerPlan(p: Programa, x: number, y: number) {
  const e = evaluar(p, x, y);
  const roto = e.usos.find((u) => !u.cumple);
  if (roto)
    return `Con ${unidades(x, "mesa")} y ${unidades(y, "silla")} gastas ${dec(roto.usado)} ${rotulo(roto.restriccion)} y solo hay ${dec(roto.limite)}. No se puede.`;
  return `${unidades(x, "mesa")} y ${unidades(y, "silla")} caben, y ganan ${dec(e.ganancia)}.`;
}

export function trazarPlan(p: Programa): PasoPlan[] {
  return [
    {
      x: 2,
      y: 1,
      texto: `Un plan son dos números, y dos números son un punto del dibujo. ${leerPlan(p, 2, 1)}`,
    },
    {
      x: 4,
      y: 1,
      texto: leerPlan(p, 4, 1),
      pregunta: {
        texto: "4 mesas y 1 silla: ¿alcanza la madera?",
        opciones: ["Sí alcanza", "No alcanza"],
        respuesta: evaluar(p, 4, 1).factible ? "Sí alcanza" : "No alcanza",
        pista: "Cuenta las tablas: cada mesa usa 6 y cada silla 4.",
      },
    },
    { x: 1, y: 3, texto: leerPlan(p, 1, 3) },
    {
      x: 2,
      y: 2,
      texto:
        "Ahora tú. Mueve los dos controles y busca el plan que más gane. Cada plan que pruebes queda marcado en el dibujo.",
    },
  ];
}

export interface PasoRecorte extends PasoDeEscena {
  fase: "cuadrante" | "recta" | "corte" | "fin";
  aplicadas: number;
  nueva?: number;
  poligono: Par[];
  quitado?: Par[];
  prueba?: Par;
  esquinas: number;
  abierta: boolean;
  vacia: boolean;
}

const PRUEBAS: readonly Par[] = [
  [0, 0],
  [1, 0],
  [0, 1],
  [1, 1],
];

export function trazarRecorte(rs: readonly Restriccion[]): PasoRecorte[] {
  const ventana = ventanaDe(rs);
  const aparte = (n: number) => rs.slice(0, n);
  const programa = (n: number): Programa => ({
    objetivo: [0, 0],
    restricciones: aparte(n),
  });
  const estado = (n: number) => ({
    esquinas: esquinasDe(programa(n)).length,
    abierta: direccionesAbiertas(aparte(n)).length > 0,
    vacia: esquinasDe(programa(n)).length === 0,
  });
  const pasos: PasoRecorte[] = [
    {
      fase: "cuadrante",
      aplicadas: 0,
      poligono: cuadrante(ventana),
      texto:
        "Sin restricciones solo pides x ≥ 0 e y ≥ 0: vale cualquier punto de este cuarto de plano, que sigue sin fin hacia arriba y a la derecha.",
      ...estado(0),
    },
  ];
  let pol = cuadrante(ventana);
  for (let i = 0; i < rs.length; i++) {
    const r = rs[i]!;
    const prueba = PRUEBAS.find(([x, y]) => r.a * x + r.b * y !== r.c)!;
    const izquierda = r.a * prueba[0] + r.b * prueba[1];
    const cumplePrueba = izquierda <= r.c;
    const nombrePrueba = `(${prueba[0]}, ${prueba[1]})`;
    const lado = `El lado de ${nombrePrueba}`;
    pasos.push({
      fase: "recta",
      aplicadas: i,
      nueva: i,
      poligono: pol,
      prueba,
      texto: `La recta ${comoRecta(r)} parte el plano en dos.`,
      pregunta: {
        texto: `¿Qué lado cumple ${comoDesigualdad(r)}? Mete ${nombrePrueba} en la cuenta.`,
        opciones: [lado, "El lado contrario"],
        respuesta: cumplePrueba ? lado : "El lado contrario",
        pista: `Con ${nombrePrueba} el lado izquierdo vale ${dec(izquierda)}. Compáralo con ${dec(r.c)}.`,
      },
      ...estado(i),
    });
    const quitado = recortar(pol, { a: -r.a, b: -r.b, c: -r.c });
    pol = recortar(pol, r);
    pasos.push({
      fase: "corte",
      aplicadas: i + 1,
      nueva: i,
      poligono: pol,
      quitado,
      prueba,
      texto: `Con ${nombrePrueba} sale ${dec(izquierda)}, que ${cumplePrueba ? "cumple" : "no cumple"}. ${cumplePrueba ? "Se queda ese lado" : "Se queda el otro lado"} y lo demás deja de ser posible.`,
      ...estado(i + 1),
    });
    if (pol.length === 0 || estado(i + 1).vacia) break;
  }
  const aplicadas = pasos.at(-1)!.aplicadas;
  const e = estado(aplicadas);
  pasos.push({
    fase: "fin",
    aplicadas,
    poligono: e.vacia ? [] : pol,
    texto: e.vacia
      ? "No quedó nada: ningún punto cumple todo a la vez. Eso se llama región vacía, y el problema no tiene solución."
      : e.abierta
        ? `La región no se cierra: tiene ${e.esquinas} esquinas y sigue sin fin por un lado.`
        : `Quedó un polígono de ${e.esquinas} esquinas. Cada lado es una restricción cumplida justo al límite.`,
    ...e,
  });
  return pasos;
}

export interface PasoDeslizar extends PasoDeEscena {
  fase: "sube" | "ultimo" | "pasa" | "sin-tope" | "vacia";
  z: number;
  zMin: number;
  zMax: number;
  zOptimo?: number;
}

const medio = (v: number) => Math.round(v * 2) / 2;

export function trazarDeslizar(p: Programa): PasoDeslizar[] {
  const [a, b] = p.objetivo;
  const v = ventanaDe(p.restricciones);
  const pol = poligonoDe(p.restricciones, v);
  const r = resolver(p);
  if (r.estado === "vacia")
    return [
      {
        fase: "vacia",
        z: 0,
        zMin: 0,
        zMax: 1,
        texto:
          "La región está vacía: no hay ningún plan que la recta pueda tocar.",
      },
    ];
  const valores = pol.map(([x, y]) => a * x + b * y);
  const zMin = Math.min(...valores);
  const techo = r.estado === "optimo" ? num(r.valor) : Math.max(...valores);
  const amplio = techo - zMin || 1;
  const z1 = medio(zMin + amplio * 0.57);
  const z2 = medio(zMin + amplio * 0.76);
  const objetivo = expresion(a, b);
  const base = { zMin, zMax: Math.ceil(techo + amplio * 0.25) };
  const inicio: PasoDeslizar[] = [
    {
      fase: "sube",
      z: z1,
      ...base,
      texto: `Todos los puntos de esta recta dan ${objetivo} = ${dec(z1)}. El tramo dorado son los planes posibles que ganan justo eso.`,
    },
    {
      fase: "sube",
      z: z2,
      ...base,
      texto: `Pide ${dec(z2)} y la recta se desliza paralela, sin girar: ${objetivo} no cambió, solo el número.`,
    },
  ];
  if (r.estado === "sin-tope")
    return [
      ...inicio,
      {
        fase: "sin-tope",
        z: techo,
        ...base,
        texto:
          "La recta sigue tocando la región por mucho que suba, porque la región no se cierra por ese lado. No hay máximo.",
      },
    ];

  const esquinas = esquinasDe(p);
  const optimas = esquinas.filter((e) => comparar(e.valor, r.valor) === 0);
  const empate = optimas.length > 1;
  const zOptimo = num(r.valor);
  const LADO = "Un lado entero";
  const candidatas = [...esquinas]
    .sort((x, y) => comparar(y.valor, x.valor))
    .slice(0, 3)
    .sort((x, y) => num(x.x) - num(y.x))
    .map(etiqueta);
  const conPregunta = esquinas.length > 1 && candidatas.length > 1;
  const respuesta = empate ? LADO : etiqueta(r.punto);
  const ultimo: PasoDeslizar = {
    fase: "ultimo",
    z: zOptimo,
    ...base,
    zOptimo,
    texto: empate
      ? `Con ${dec(zOptimo)} la recta queda sobre un lado entero: todos sus planes empatan, y ese lado incluye dos esquinas.`
      : `Con ${dec(zOptimo)} toca solo la esquina ${etiqueta(r.punto)}. Es el último contacto: esa esquina es el mejor plan.`,
  };
  return [
    ...inicio.map((s) => ({ ...s, zOptimo })),
    ...(conPregunta
      ? [
          {
            ...inicio[1]!,
            zOptimo,
            texto: "La recta sigue subiendo hacia su último contacto.",
            pregunta: {
              texto:
                "Si sigues subiendo, ¿dónde toca por última vez? Mueve el control si quieres ver.",
              opciones: [...candidatas, LADO],
              respuesta,
              pista:
                "Sube la recta con el control hasta que deje de tocar el polígono.",
            },
          },
        ]
      : []),
    ultimo,
    {
      fase: "pasa",
      z: medio(zOptimo + amplio * 0.12),
      ...base,
      zOptimo,
      texto: `Un poco más arriba ya no toca nada: ningún plan posible gana tanto. Si hay un óptimo y la región está cerrada, hay uno en una esquina.`,
    },
  ];
}

export interface Visto {
  punto: Punto;
  dentro: boolean;
  valor: Q;
}

export interface PasoEsquinas extends PasoDeEscena {
  fase:
    "inicio" | "cruce" | "paralelas" | "fuera" | "dentro" | "mejora" | "fin";
  par?: readonly [number, number];
  punto?: Punto;
  vistos: Visto[];
  mejor?: { punto: Punto; valor: Q };
  pares: number;
  comprobaciones: number;
  engano?: boolean;
}

export function trazarEsquinas(p: Programa): PasoEsquinas[] {
  const rectas = rectasDe(p.restricciones);
  const vistos: Visto[] = [];
  let mejor: PasoEsquinas["mejor"];
  let pares = 0;
  let comprobaciones = 0;
  let preguntado = false;
  const pasos: PasoEsquinas[] = [];
  const foto = (
    fase: PasoEsquinas["fase"],
    texto: string,
    extra: Partial<PasoEsquinas> = {},
  ) =>
    pasos.push({
      fase,
      texto,
      vistos: [...vistos],
      pares,
      comprobaciones,
      ...(mejor ? { mejor } : {}),
      ...extra,
    });

  foto(
    "inicio",
    `Hay ${rectas.length} rectas, contando x = 0 e y = 0. Una esquina es un cruce de dos que cumple todo: se prueban todos los pares.`,
  );
  for (let i = 0; i < rectas.length; i++)
    for (let j = i + 1; j < rectas.length; j++) {
      const par = [i, j] as const;
      const nombre = `${rotulo(rectas[i]!)} y ${rotulo(rectas[j]!)}`;
      const c = cruce(rectas[i]!, rectas[j]!);
      pares += 1;
      if (!c) {
        foto("paralelas", `${nombre} son paralelas: no se cruzan.`, { par });
        continue;
      }
      const roto = rectas.find((r) => {
        comprobaciones += 1;
        return !cumple(c, r);
      });
      const valor = valorEn(p.objetivo, c);
      const e = etiqueta(c);
      if (roto && !preguntado) {
        preguntado = true;
        foto("cruce", `${nombre} se cruzan en ${e}.`, {
          par,
          punto: c,
          pregunta: {
            texto: `${nombre} se cruzan en ${e}. ¿Ese punto cumple todo?`,
            opciones: ["Sí", "No"],
            respuesta: "No",
            pista: `Pruébalo en ${comoDesigualdad(roto)}.`,
          },
        });
      }
      vistos.push({ punto: c, dentro: !roto, valor });
      if (roto) {
        foto(
          "fuera",
          `${e} no cumple ${roto === rectas[0] || roto === rectas[1] ? rotulo(roto).replace(" = ", " ≥ ") : comoDesigualdad(roto)}: es un cruce, pero no una esquina de la región.`,
          { par, punto: c },
        );
      } else if (!mejor || comparar(valor, mejor.valor) > 0) {
        const antes = mejor;
        mejor = { punto: c, valor };
        foto(
          "mejora",
          `${e} cumple todo y vale ${escribir(valor)}. ${antes ? `Mejora a ${escribir(antes.valor)}.` : "Es la primera candidata."}`,
          { par, punto: c },
        );
      } else {
        foto(
          "dentro",
          `${e} cumple todo y vale ${escribir(valor)}: no mejora a ${escribir(mejor.valor)}.`,
          { par, punto: c },
        );
      }
    }
  const r = resolver(p);
  if (!mejor)
    foto(
      "fin",
      `Ningún cruce cumple todo: la región está vacía y el algoritmo devuelve nada. Hizo ${comprobaciones} comprobaciones en ${pares} pares.`,
    );
  else if (r.estado === "sin-tope")
    foto(
      "fin",
      `El algoritmo devuelve ${escribir(mejor.valor)} y se equivoca: la región no se cierra y por ese lado no hay tope. Por eso el método pide una región cerrada.`,
      { engano: true },
    );
  else
    foto(
      "fin",
      `Devuelve ${escribir(mejor.valor)}, en ${etiqueta(mejor.punto)}. Fueron ${pares} pares y ${comprobaciones} comprobaciones.`,
    );
  return pasos;
}

export interface Nodo extends Punto {
  valor: Q;
  etiqueta: string;
}

export interface PasoCamino extends PasoDeEscena {
  fase:
    "inicio" | "mira" | "camina" | "para" | "sin-tope" | "vacia" | "segmento";
  nodos: readonly Nodo[];
  actual: number;
  vecinas: readonly number[];
  camino: readonly number[];
  poligono?: readonly Par[];
  segmento?: number;
  mitadDentro?: boolean;
}

const QUEDARSE = "Ninguna: me quedo";

function caminar(
  nodos: readonly Nodo[],
  vecinasDe: (k: number) => number[],
  inicio: number,
  nota: string,
  abierta: boolean,
): PasoCamino[] {
  const pasos: PasoCamino[] = [];
  const camino = [inicio];
  let k = inicio;
  const foto = (
    fase: PasoCamino["fase"],
    texto: string,
    extra: Partial<PasoCamino> = {},
  ) =>
    pasos.push({
      fase,
      texto,
      nodos,
      actual: k,
      vecinas: [],
      camino: [...camino],
      ...extra,
    });
  const vale = (n: number) => escribir(nodos[n]!.valor);

  foto(
    "inicio",
    `${nota}Empieza en ${nodos[k]!.etiqueta}, que vale ${vale(k)}.`,
  );
  let primera = true;
  while (true) {
    const vecinas = vecinasDe(k);
    const lista = vecinas
      .map((n) => `${nodos[n]!.etiqueta} vale ${vale(n)}`)
      .join(" y ");
    const mejor = vecinas.reduce(
      (m, n) => (comparar(nodos[n]!.valor, nodos[m]!.valor) > 0 ? n : m),
      k,
    );
    const mejora = mejor !== k;
    const empatan =
      vecinas.filter(
        (n) => comparar(nodos[n]!.valor, nodos[mejor]!.valor) === 0,
      ).length > 1;
    const preguntar = vecinas.length > 0 && !empatan && (primera || !mejora);
    foto(
      "mira",
      vecinas.length === 0
        ? `${nodos[k]!.etiqueta} no tiene vecinas.`
        : mejora
          ? `Vecinas: ${lista}. La mejor es ${nodos[mejor]!.etiqueta}.`
          : `Vecinas: ${lista}. Ninguna supera a ${vale(k)}.`,
      {
        vecinas,
        ...(preguntar
          ? {
              pregunta: {
                texto: `Estás en ${nodos[k]!.etiqueta}, con ${vale(k)}. ¿A qué vecina caminas?`,
                opciones: [...vecinas.map((n) => nodos[n]!.etiqueta), QUEDARSE],
                respuesta: mejora ? nodos[mejor]!.etiqueta : QUEDARSE,
                pista:
                  "Calcula el valor de cada vecina con la fórmula de arriba.",
              },
            }
          : {}),
      },
    );
    primera = false;
    if (!mejora) break;
    k = mejor;
    camino.push(k);
    foto(
      "camina",
      `Camina por el lado hasta ${nodos[k]!.etiqueta}, que vale ${vale(k)}.`,
    );
  }
  if (abierta)
    foto(
      "sin-tope",
      `Ninguna esquina vecina mejora, pero de ${nodos[k]!.etiqueta} sale un lado sin fin por el que el valor sube. No hay máximo.`,
    );
  else
    foto(
      "para",
      `Se detiene en ${nodos[k]!.etiqueta} con ${vale(k)}: ninguna vecina mejora. Visitó ${camino.length} de ${nodos.length} esquinas.`,
    );
  return pasos;
}

function vecinasEnRegion(esquinas: readonly Esquina[]) {
  return (k: number) => {
    const out = new Set<number>();
    for (const recta of esquinas[k]!.rectas) {
      const sobre = esquinas
        .map((e, i) => ({ e, i }))
        .filter(({ e }) => e.rectas.includes(recta))
        .sort((a, b) => comparar(a.e.x, b.e.x) || comparar(a.e.y, b.e.y))
        .map(({ i }) => i);
      const pos = sobre.indexOf(k);
      for (const n of [sobre[pos - 1], sobre[pos + 1]])
        if (n !== undefined) out.add(n);
    }
    return [...out];
  };
}

export function trazarSimplex(p: Programa, inicio?: number): PasoCamino[] {
  const esquinas = esquinasDe(p);
  if (esquinas.length === 0)
    return [
      {
        fase: "vacia",
        texto: "La región está vacía: no hay ninguna esquina donde empezar.",
        nodos: [],
        actual: -1,
        vecinas: [],
        camino: [],
      },
    ];
  const nodos: Nodo[] = esquinas.map((e) => ({
    x: e.x,
    y: e.y,
    valor: e.valor,
    etiqueta: etiqueta(e),
  }));
  const origen = nodos.findIndex((n) => n.x[0] === 0 && n.y[0] === 0);
  const desde = inicio ?? Math.max(0, origen);
  const nota =
    inicio === undefined && origen < 0
      ? "(0, 0) no cumple las restricciones. Hallar una primera esquina es un trabajo aparte; aquí ya la tienes. "
      : "";
  return caminar(nodos, vecinasEnRegion(esquinas), desde, nota, sinTope(p));
}

const ENTRANTE: readonly Par[] = [
  [0, 0],
  [6, 0],
  [6, 1],
  [2, 1],
  [2, 5],
  [0, 5],
];
export const OBJETIVO_ENTRANTE = [6, 7] as const;

export function trazarEntrante(conEntrante: boolean, inicio = 0): PasoCamino[] {
  const pol = conEntrante
    ? ENTRANTE
    : ENTRANTE.filter(([x, y]) => !(x === 2 && y === 1));
  const nodos: Nodo[] = pol.map(([x, y]) => {
    const p = { x: q(x), y: q(y) };
    return {
      ...p,
      valor: valorEn(OBJETIVO_ENTRANTE, p),
      etiqueta: etiqueta(p),
    };
  });
  const n = nodos.length;
  const pasos = caminar(
    nodos,
    (k) => [(k + n - 1) % n, (k + 1) % n],
    Math.min(inicio, n - 1),
    "",
    false,
  ).map((s) => ({ ...s, poligono: pol }));
  const fin = pasos.at(-1)!;
  const mejor = nodos.reduce(
    (m, c, i) => (comparar(c.valor, nodos[m]!.valor) > 0 ? i : m),
    0,
  );
  if (mejor === fin.actual) return pasos;
  const a = pol[fin.actual]!;
  const b = pol[mejor]!;
  const mitadDentro = dentroDe(pol, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2);
  pasos.push({
    ...fin,
    fase: "segmento",
    segmento: mejor,
    mitadDentro,
    texto: `Se quedó en ${escribir(nodos[fin.actual]!.valor)}, pero ${nodos[mejor]!.etiqueta} vale ${escribir(nodos[mejor]!.valor)}. El camino recto hacia allá sube todo el rato y cruza el entrante, que está fuera de la región: por eso ninguna vecina lo avisó.`,
  });
  return pasos;
}

export interface MarcaEntera {
  x: number;
  y: number;
  etiqueta: string;
  tipo: "lineal" | "abajo" | "arriba" | "entero";
}

export interface PasoEnteros extends PasoDeEscena {
  fase:
    | "fraccion"
    | "abajo"
    | "arriba"
    | "mejor"
    | "cota"
    | "entero"
    | "sin-optimo";
  marcas: MarcaEntera[];
  valor?: number;
  dentro?: boolean;
  revisados: number;
}

export function trazarEnteros(p: Programa): PasoEnteros[] {
  const r = resolver(p);
  if (r.estado !== "optimo")
    return [
      {
        fase: "sin-optimo",
        marcas: [],
        revisados: 0,
        texto:
          r.estado === "vacia"
            ? "La región está vacía: no hay nada que redondear."
            : "La región no se cierra y no hay máximo: no hay nada que redondear.",
      },
    ];
  const [ax, by] = [num(r.punto.x), num(r.punto.y)];
  const valor = (x: number, y: number) => p.objetivo[0] * x + p.objetivo[1] * y;
  const dentro = (x: number, y: number) =>
    evaluar(p, x, y).factible && x >= 0 && y >= 0;
  const lineal: MarcaEntera = {
    x: ax,
    y: by,
    etiqueta: etiqueta(r.punto),
    tipo: "lineal",
  };
  const vLineal = escribir(r.valor);

  const v = ventanaDe(p.restricciones);
  let mejor: { x: number; y: number; valor: number } | undefined;
  let revisados = 0;
  for (let x = 0; x <= v.x; x++)
    for (let y = 0; y <= v.y; y++) {
      revisados += 1;
      if (!dentro(x, y)) continue;
      const z = valor(x, y);
      if (!mejor || z > mejor.valor) mejor = { x, y, valor: z };
    }

  const base = { revisados: 0 };
  const inicio: PasoEnteros = {
    fase: "fraccion",
    marcas: [lineal],
    valor: num(r.valor),
    ...base,
    texto: `El óptimo es ${lineal.etiqueta}, con ${vLineal}. Los puntos pequeños son los planes con números enteros.`,
  };
  if (Number.isInteger(ax) && Number.isInteger(by))
    return [
      inicio,
      {
        fase: "entero",
        marcas: [lineal],
        valor: num(r.valor),
        revisados,
        texto:
          "Esta vez el óptimo ya es entero: no hay nada que redondear. Prueba otros datos.",
      },
    ];

  const [bx, by2] = [Math.floor(ax), Math.floor(by)];
  const [cx, cy] = [Math.ceil(ax), Math.ceil(by)];
  const mAbajo: MarcaEntera = {
    x: bx,
    y: by2,
    etiqueta: `(${bx}, ${by2})`,
    tipo: "abajo",
  };
  const mArriba: MarcaEntera = {
    x: cx,
    y: cy,
    etiqueta: `(${cx}, ${cy})`,
    tipo: "arriba",
  };
  const abajoDentro = dentro(bx, by2);
  const roto = evaluar(p, cx, cy).usos.find((u) => !u.cumple);
  const hallado = mejor!;
  const mHallado: MarcaEntera = {
    x: hallado.x,
    y: hallado.y,
    etiqueta: `(${hallado.x}, ${hallado.y})`,
    tipo: "entero",
  };
  return [
    inicio,
    {
      fase: "abajo",
      marcas: [lineal, mAbajo],
      valor: valor(bx, by2),
      dentro: abajoDentro,
      ...base,
      texto: abajoDentro
        ? `Quitar los decimales da ${mAbajo.etiqueta}, que gana ${dec(valor(bx, by2))}.`
        : `Quitar los decimales da ${mAbajo.etiqueta}, que ni siquiera cumple las restricciones.`,
      ...(abajoDentro
        ? {
            pregunta: {
              texto: `Quitar los decimales da ${mAbajo.etiqueta}, que gana ${dec(valor(bx, by2))}. ¿Es el mejor plan entero?`,
              opciones: ["Sí", "No"],
              respuesta: valor(bx, by2) === hallado.valor ? "Sí" : "No",
              pista:
                "Mira los puntos pequeños dentro de la región y calcula los que están cerca del borde.",
            },
          }
        : {}),
    },
    {
      fase: "arriba",
      marcas: [lineal, mArriba],
      valor: valor(cx, cy),
      dentro: !roto && dentro(cx, cy),
      ...base,
      texto: roto
        ? `Subir da ${mArriba.etiqueta}, que está fuera: pide ${dec(roto.usado)} ${roto.restriccion.nombre ?? `en ${comoDesigualdad(roto.restriccion)}`} y el límite es ${dec(roto.limite)}.`
        : `Subir da ${mArriba.etiqueta}, que gana ${dec(valor(cx, cy))}.`,
    },
    {
      fase: "mejor",
      marcas: [lineal, mHallado],
      valor: hallado.valor,
      revisados,
      texto: `Revisando los ${revisados} puntos enteros de la ventana, el mejor es ${mHallado.etiqueta}, con ${dec(hallado.valor)}. Redondear no lo encontraba.`,
    },
    {
      fase: "cota",
      marcas: [lineal, mHallado],
      valor: hallado.valor,
      revisados,
      texto: `El valor fraccionario, ${vLineal}, es una cota del entero: el plan entero tiene menos opciones, así que no puede pasar de ${vLineal}.`,
    },
  ];
}
