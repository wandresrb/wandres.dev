import type { PasoDeEscena, Pregunta } from "./alg-pregunta";

const miles = (v: number) =>
  v
    .toLocaleString("es-CO", { useGrouping: Math.abs(v) >= 10000 })
    .replaceAll(".", "\u00a0");
export const cifra = miles;

const distintas = <T>(xs: readonly T[]) => [...new Set(xs)];

function azar(semilla: number) {
  let s = semilla >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export interface Pieza {
  id: number;
  v: number;
}

export type FaseBorrar = "inicio" | "busca" | "borra" | "fin";

export interface PasoBorrar extends PasoDeEscena {
  fase: FaseBorrar;
  piezas: readonly Pieza[];
  largo: number;
  pos?: number;
  vuelta: number;
  costos: readonly number[];
  falsos: readonly number[];
}

const suma = (xs: readonly number[]) => xs.reduce((s, x) => s + x, 0);

export function trazarBorrar(
  a: readonly number[],
  preguntarEnVuelta?: number,
): PasoBorrar[] {
  let piezas: readonly Pieza[] = a.map((v, id) => ({ id, v }));
  const largoInicial = a.length;
  const costos: number[] = [];
  const falsos: number[] = [];
  const pasos: PasoBorrar[] = [
    {
      fase: "inicio",
      piezas,
      largo: a.length,
      vuelta: 0,
      costos: [],
      falsos: [],
      texto: `Un array de ${a.length} valores. El bucle da una vuelta por cada 0.`,
    },
  ];
  let vuelta = 0;
  while (piezas.some((p) => p.v === 0)) {
    vuelta += 1;
    const pos = piezas.findIndex((p) => p.v === 0);
    const largo = piezas.length;
    const movidos = largo - pos - 1;
    const base = {
      piezas,
      largo,
      pos,
      vuelta,
      costos: [...costos],
      falsos: [...falsos],
    };
    pasos.push({
      ...base,
      fase: "busca",
      texto: `Vuelta ${vuelta}: la longitud es ${largo} y el primer 0 está en la posición ${pos}.`,
      ...(vuelta === preguntarEnVuelta
        ? {
            pregunta: {
              texto: `Longitud ${largo}, primer 0 en la posición ${pos}. ¿Cuántos valores se moverán?`,
              opciones: distintas([movidos, largo - pos, largo - 1, pos])
                .sort((x, y) => x - y)
                .map(String),
              respuesta: String(movidos),
              pista: "Solo se mueven los valores que están detrás del hueco.",
            },
          }
        : {}),
    });
    piezas = piezas.filter((_, k) => k !== pos);
    costos.push(movidos);
    falsos.push(largoInicial - pos - 1);
    pasos.push({
      ...base,
      piezas,
      largo: piezas.length,
      costos: [...costos],
      falsos: [...falsos],
      fase: "borra",
      texto:
        movidos === 0
          ? `Se borra el 0 y detrás no hay nada: ${largo} − ${pos} − 1 = 0.`
          : `Se borra el 0 y ${movidos === 1 ? "el valor de detrás se corre" : `los ${movidos} de detrás se corren`} un lugar: ${largo} − ${pos} − 1 = ${movidos}.`,
    });
  }
  pasos.push({
    fase: "fin",
    piezas,
    largo: piezas.length,
    vuelta,
    costos: [...costos],
    falsos: [...falsos],
    texto: `El total es ${costos.join(" + ")} = ${suma(costos)} movimientos. Ninguna vuelta costó lo mismo que otra.`,
  });
  return pasos;
}

export type FaseCompactar = "inicio" | "mira" | "escribe" | "recorta" | "fin";

export interface PasoCompactar extends PasoDeEscena {
  fase: FaseCompactar;
  celdas: readonly number[];
  lee: number;
  escribe: number;
  escrituras: number;
  largo: number;
}

export function trazarCompactar(
  a: readonly number[],
  preguntar = false,
): PasoCompactar[] {
  const celdas = [...a];
  let escribe = 0;
  let escrituras = 0;
  const pasos: PasoCompactar[] = [];
  const foto = (
    fase: FaseCompactar,
    lee: number,
    texto: string,
    pregunta?: Pregunta,
  ) =>
    pasos.push({
      fase,
      celdas: [...celdas],
      lee,
      escribe,
      escrituras,
      largo: celdas.length,
      texto,
      ...(pregunta ? { pregunta } : {}),
    });
  const quedan = a.filter((v) => v !== 0).length;
  foto(
    "inicio",
    0,
    "Dos índices: uno lee cada valor y el otro marca dónde escribir el siguiente que se queda.",
    preguntar
      ? {
          texto: `Son ${a.length} valores y ${a.length - quedan} son ceros. ¿Cuántas escrituras hará?`,
          opciones: distintas([
            quedan,
            a.length,
            a.length - quedan,
            contarBorrar(a),
          ])
            .sort((x, y) => x - y)
            .map(String),
          respuesta: String(quedan),
          pista: "Escribe una vez por cada valor que se queda, y nada más.",
        }
      : undefined,
  );
  a.forEach((v, lee) => {
    if (v === 0) {
      foto("mira", lee, `a[${lee}] es 0: no se escribe nada y sigue.`);
      return;
    }
    foto("mira", lee, `a[${lee}] = ${v} se queda.`);
    celdas[escribe] = v;
    escribe += 1;
    escrituras += 1;
    foto(
      "escribe",
      lee,
      `Se escribe ${v} en la posición ${escribe - 1}. Nada de detrás se mueve.`,
    );
  });
  celdas.length = escribe;
  foto("recorta", a.length, `Se recorta el array a longitud ${escribe}.`);
  foto(
    "fin",
    a.length,
    `${escrituras} escrituras contra ${contarBorrar(a)} movimientos, con el mismo array.`,
  );
  return pasos;
}

export function contarBorrar(a: readonly number[]) {
  const b = [...a];
  let movidos = 0;
  for (;;) {
    const pos = b.indexOf(0);
    if (pos < 0) return movidos;
    movidos += b.length - pos - 1;
    b.splice(pos, 1);
  }
}

export function contarCompactar(a: readonly number[]) {
  const b = [...a];
  let escribe = 0;
  for (const v of b) {
    if (v !== 0) {
      b[escribe] = v;
      escribe += 1;
    }
  }
  return escribe;
}

export type DondeCeros = "inicio" | "final" | "mezclados";

export function conCeros(n: number, k: number, donde: DondeCeros): number[] {
  if (donde === "inicio")
    return Array.from({ length: n }, (_, i) => (i < k ? 0 : 7));
  if (donde === "final")
    return Array.from({ length: n }, (_, i) => (i < n - k ? 7 : 0));
  const salto = n / k;
  const a = new Array<number>(n).fill(7);
  for (let z = 0; z < k; z++) a[Math.floor(z * salto)] = 0;
  return a;
}

export interface PasoCarrera extends PasoDeEscena {
  n: number;
  borrar: number;
  compactar: number;
}

const carrera = (n: number): Omit<PasoCarrera, "texto"> => {
  const a = conCeros(n, Math.floor(n / 2), "inicio");
  return { n, borrar: contarBorrar(a), compactar: contarCompactar(a) };
};

export function trazarCarrera(): PasoCarrera[] {
  const [a, b, c, d] = [10, 100, 1000, 10000].map(carrera) as [
    Omit<PasoCarrera, "texto">,
    Omit<PasoCarrera, "texto">,
    Omit<PasoCarrera, "texto">,
    Omit<PasoCarrera, "texto">,
  ];
  return [
    {
      ...a,
      texto: `Con ${a.n} valores, la mitad ceros, hacen ${miles(a.borrar)} y ${miles(a.compactar)} operaciones. Nadie notaría la diferencia.`,
    },
    {
      ...b,
      texto: `Con ${b.n} valores: ${miles(b.borrar)} y ${miles(b.compactar)}. El de tres líneas empieza a separarse.`,
    },
    {
      ...b,
      texto: `Con ${b.n} valores: ${miles(b.borrar)} y ${miles(b.compactar)}.`,
      pregunta: {
        texto:
          "Si hay 10 veces más valores, ¿por cuánto se multiplica el de tres líneas?",
        opciones: ["× 10", "× 100", "× 1000"],
        respuesta: "× 100",
        pista:
          "Hay 10 veces más vueltas, y cada vuelta mueve unas 10 veces más valores.",
      },
    },
    {
      ...c,
      texto: `Con ${miles(c.n)} valores: ${miles(c.borrar)}. Unas 100 veces más, y compactar solo 10 veces más.`,
    },
    {
      ...d,
      texto: `Con ${miles(d.n)} valores: ${miles(d.borrar)} movimientos contra ${miles(d.compactar)} escrituras. Y solo hay un bucle.`,
    },
  ];
}

export function carreraPropia(n: number): PasoCarrera[] {
  const c = carrera(n);
  return [
    {
      ...c,
      texto: `Con ${miles(n)} valores: ${miles(c.borrar)} movimientos contra ${miles(c.compactar)} escrituras.`,
    },
  ];
}

export type Externo = "lineal" | "duplica";
export type Interno =
  "uno" | "tres" | "contiene" | "todo" | "resto" | "duplica";

export function vueltasExternas(externo: Externo, n: number): number[] {
  const out: number[] = [];
  if (externo === "lineal") for (let i = 0; i < n; i++) out.push(i);
  else for (let i = 1; i < n; i *= 2) out.push(i);
  return out;
}

export function vueltasInternas(
  interno: Interno,
  i: number,
  n: number,
): number[] {
  const out: number[] = [];
  if (interno === "uno") out.push(0);
  else if (interno === "tres") out.push(0, 1, 2);
  else if (interno === "duplica") for (let j = 1; j < n; j *= 2) out.push(j);
  else for (let j = interno === "resto" ? i + 1 : 0; j < n; j++) out.push(j);
  return out;
}

export function contarBucles(externo: Externo, interno: Interno, n: number) {
  let doblar = 0;
  for (let j = 1; j < n; j *= 2) doblar += 1;
  const turno = (i: number) => {
    if (interno === "uno") return 1;
    if (interno === "tres") return 3;
    if (interno === "duplica") return doblar;
    return interno === "resto" ? Math.max(0, n - 1 - i) : n;
  };
  let total = 0;
  if (externo === "lineal") for (let i = 0; i < n; i++) total += turno(i);
  else for (let i = 1; i < n; i *= 2) total += turno(i);
  return total;
}

export type Celda = readonly [fila: number, columna: number];

export interface PasoBucles extends PasoDeEscena {
  fase: "inicio" | "vuelta" | "fin";
  n: number;
  i?: number;
  celdas: readonly Celda[];
  sumandos: readonly { i: number; veces: number }[];
  total: number;
}

export interface OpcionesBucles {
  preguntarFila?: number;
  preguntarTotal?: boolean;
}

const sumaEscrita = (xs: readonly number[]) =>
  xs.length > 1 && xs.length <= 16
    ? `${xs.join(" + ")} = ${miles(suma(xs))}`
    : miles(suma(xs));

export function trazarBucles(
  externo: Externo,
  interno: Interno,
  n: number,
  opciones: OpcionesBucles = {},
): PasoBucles[] {
  const celdas: Celda[] = [];
  const sumandos: { i: number; veces: number }[] = [];
  const total = () => celdas.length;
  const filas = vueltasExternas(externo, n);
  const todoElTotal = contarBucles(externo, interno, n);
  const pasos: PasoBucles[] = [
    {
      fase: "inicio",
      n,
      celdas: [],
      sumandos: [],
      total: 0,
      texto: `n = ${n}. Cada fila es una vuelta de afuera. Cada celda que se enciende es una vez que corre el trabajo.`,
      ...(opciones.preguntarTotal
        ? {
            pregunta: {
              texto: `Con n = ${n}, ¿cuántas veces correrá el trabajo?`,
              opciones: distintas([todoElTotal, n * n, n, 3 * n])
                .sort((x, y) => x - y)
                .map(String),
              respuesta: String(todoElTotal),
              pista:
                "Pregúntate cuántas vueltas da el interior en cada vuelta de afuera.",
            },
          }
        : {}),
    },
  ];
  for (const i of filas) {
    const js = vueltasInternas(interno, i, n);
    if (i === opciones.preguntarFila)
      pasos.push({
        fase: "vuelta",
        n,
        i,
        celdas: [...celdas],
        sumandos: [...sumandos],
        total: total(),
        texto: `Vuelta con i = ${i}.`,
        pregunta: {
          texto: `Con i = ${i} y n = ${n}, ¿cuántas vueltas dará el bucle de adentro?`,
          opciones: distintas([js.length, n, js.length + 1, i])
            .sort((x, y) => x - y)
            .map(String),
          respuesta: String(js.length),
          pista: `j empieza en i + 1 = ${i + 1} y llega hasta n − 1 = ${n - 1}.`,
        },
      });
    for (const j of js) celdas.push([i, j]);
    sumandos.push({ i, veces: js.length });
    pasos.push({
      fase: "vuelta",
      n,
      i,
      celdas: [...celdas],
      sumandos: [...sumandos],
      total: total(),
      texto: `Con i = ${i} el trabajo corre ${js.length} ${js.length === 1 ? "vez" : "veces"}. Van ${total()}.`,
    });
  }
  pasos.push({
    fase: "fin",
    n,
    celdas: [...celdas],
    sumandos: [...sumandos],
    total: total(),
    texto: `Total: ${sumaEscrita(sumandos.map((s) => s.veces))}.`,
  });
  return pasos;
}

export interface PasoContraste extends PasoDeEscena {
  fase: "inicio" | "vuelta" | "fin";
  n: number;
  i?: number;
  uno: readonly Celda[];
  dos: readonly Celda[];
  conMil?: { uno: number; dos: number };
}

export function trazarContraste(n: number): PasoContraste[] {
  const uno: Celda[] = [];
  const dos: Celda[] = [];
  const totalUno = contarBucles("lineal", "duplica", n);
  const totalDos = contarBucles("lineal", "resto", n);
  const pasos: PasoContraste[] = [
    {
      fase: "inicio",
      n,
      uno: [],
      dos: [],
      texto: "A la izquierda, dos bucles. A la derecha, uno solo.",
      pregunta: {
        texto: `Con n = ${n}, ¿cuál hace más trabajo?`,
        opciones: ["uno, con dos bucles", "dos, con un bucle", "Empatan"],
        respuesta:
          totalUno > totalDos
            ? "uno, con dos bucles"
            : totalDos > totalUno
              ? "dos, con un bucle"
              : "Empatan",
        pista:
          "Mira qué hace cada vuelta: j se duplica en uno, y en dos se mueve todo lo que queda.",
      },
    },
  ];
  for (let i = 0; i < n; i++) {
    for (const j of vueltasInternas("duplica", i, n)) uno.push([i, j]);
    for (let j = 0; j < n - i - 1; j++) dos.push([i, j]);
    pasos.push({
      fase: "vuelta",
      n,
      i,
      uno: [...uno],
      dos: [...dos],
      texto: `Vuelta ${i}: uno hace ${uno.length - (pasos.at(-1)?.uno.length ?? 0)} pasos; dos mueve ${n - i - 1} valores.`,
    });
  }
  const conMil = {
    uno: contarBucles("lineal", "duplica", 1000),
    dos: contarBucles("lineal", "resto", 1000),
  };
  pasos.push({
    fase: "fin",
    n,
    uno: [...uno],
    dos: [...dos],
    conMil,
    texto: `Con n = ${n}: ${uno.length} contra ${dos.length}. Con n = 1000: ${miles(conMil.uno)} contra ${miles(conMil.dos)}.`,
  });
  return pasos;
}

export interface PasoTramos extends PasoDeEscena {
  n: number;
  a: number;
  b: number;
}

const tramos = (n: number) => ({
  n,
  a: contarBucles("lineal", "uno", n),
  b: contarBucles("lineal", "todo", n),
});

export const parteDeA = (p: { a: number; b: number }) =>
  (100 * p.a) / (p.a + p.b);

export function trazarTramos(): PasoTramos[] {
  const [a, b, c, d] = [2, 10, 100, 1000].map(tramos) as [
    ReturnType<typeof tramos>,
    ReturnType<typeof tramos>,
    ReturnType<typeof tramos>,
    ReturnType<typeof tramos>,
  ];
  return [
    {
      ...a,
      texto: `Con n = 2: ${a.a} + ${a.b} = ${a.a + a.b}. Los dos tramos pesan.`,
    },
    {
      ...b,
      texto: `Con n = 10: ${b.a} + ${b.b} = ${b.a + b.b}. A ya es una tira.`,
    },
    {
      ...c,
      texto: `Con n = 100: ${miles(c.a)} + ${miles(c.b)} = ${miles(c.a + c.b)}.`,
      pregunta: {
        texto: "Con n = 1000, ¿qué parte del total será el tramo A?",
        opciones: ["La mitad", "Una décima", "Una milésima"],
        respuesta: "Una milésima",
        pista: "A hace 1000 pasos y B hace 1000 × 1000.",
      },
    },
    {
      ...d,
      texto: `Con n = 1000: ${miles(d.a)} + ${miles(d.b)}. A casi no se ve: O(n) + O(n²) es O(n²).`,
    },
  ];
}

export function tramosPropios(n: number): PasoTramos[] {
  const t = tramos(n);
  return [
    {
      ...t,
      texto: `Con n = ${miles(n)}: ${miles(t.a)} + ${miles(t.b)} = ${miles(t.a + t.b)}.`,
    },
  ];
}

export interface Lamina {
  forma: "linea" | "barras";
  marcas: readonly (string | number)[];
  ejeX: string;
  ejeY: string;
  series: readonly {
    nombre: string;
    valores: readonly (number | null)[];
    tono?: "heroe" | "base" | "referencia";
  }[];
  log?: boolean;
  hasta?: number;
  compacto?: boolean;
}

export interface DatoCuenta {
  nombre: string;
  valor: string;
  activa?: boolean;
}

export interface PasoCuenta extends PasoDeEscena {
  lamina: Lamina;
  clave: string;
  datos: readonly DatoCuenta[];
}

const MARCAS_CEROS = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((m) => m * 1000);

export function medirCeros() {
  const serie = (d: DondeCeros) =>
    MARCAS_CEROS.map((n) => contarBorrar(conCeros(n, n / 2, d)));
  return {
    inicio: serie("inicio"),
    final: serie("final"),
    mezclados: serie("mezclados"),
    compactar: MARCAS_CEROS.map((n) =>
      contarCompactar(conCeros(n, n / 2, "inicio")),
    ),
  };
}

export function trazarDondeCeros(): PasoCuenta[] {
  const m = medirCeros();
  const inicio = m.inicio.at(-1)!;
  const final = m.final.at(-1)!;
  const mezclados = m.mezclados.at(-1)!;
  const compactar = m.compactar.at(-1)!;
  const base = (hasta?: number): Lamina => ({
    forma: "linea",
    marcas: MARCAS_CEROS,
    ejeX: "valores en el array",
    ejeY: "operaciones",
    compacto: true,
    series: [
      { nombre: "Inicio", valores: m.inicio, tono: "heroe" },
      { nombre: "compactar", valores: m.compactar, tono: "referencia" },
    ],
    ...(hasta ? { hasta } : {}),
  });
  const conTodos: Lamina = {
    ...base(),
    series: [
      { nombre: "Inicio", valores: m.inicio, tono: "heroe" },
      { nombre: "Mezcla", valores: m.mezclados, tono: "base" },
      { nombre: "Final", valores: m.final, tono: "base" },
      { nombre: "compactar", valores: m.compactar, tono: "referencia" },
    ],
  };
  return [
    {
      lamina: base(5),
      clave: "dos",
      datos: [
        { nombre: "Primer borrado mueve", valor: miles(9999), activa: true },
        { nombre: "Último borrado mueve", valor: miles(5000) },
      ],
      texto:
        "El peor caso: todos los ceros al principio. Cada borrado mueve todo lo que queda, sin que nada salga del paso.",
    },
    {
      lamina: base(),
      clave: "dos",
      datos: [
        {
          nombre: "quitar_ceros, 10 000 valores",
          valor: miles(inicio),
          activa: true,
        },
        { nombre: "compactar", valor: miles(compactar) },
      ],
      texto: `Con 10 000 valores, la suma de 9999, 9998, … hasta 5000 da ${miles(inicio)}. Ahí están los 37 millones. compactar se queda abajo, plano.`,
    },
    {
      lamina: base(),
      clave: "dos",
      datos: [
        {
          nombre: "quitar_ceros, 10 000 valores",
          valor: miles(inicio),
          activa: true,
        },
        { nombre: "compactar", valor: miles(compactar) },
      ],
      texto: "¿Y si los ceros no están al principio?",
      pregunta: {
        texto:
          "Con los mismos 5000 ceros, pero todos al final, ¿cuánto mueve quitar_ceros?",
        opciones: ["Casi nada", "Un tercio", "Lo mismo"],
        respuesta: "Un tercio",
        pista:
          "Detrás del primer 0 aún quedan los otros 4999 ceros, y esos también se mueven.",
      },
    },
    {
      lamina: conTodos,
      clave: "todos",
      datos: [
        { nombre: "Al principio", valor: miles(inicio) },
        { nombre: "Mezclados", valor: miles(mezclados) },
        { nombre: "Al final", valor: miles(final), activa: true },
        { nombre: "compactar", valor: miles(compactar) },
      ],
      texto: `Los mismos ceros, otro total: ${miles(final)} al final y ${miles(mezclados)} mezclados. Las tres curvas se doblan hacia arriba. compactar es recta con cualquier array: la diferencia está en lo que hace cada vuelta.`,
    },
  ];
}

const MARCAS_CURVAS = [10, 100, 1000, 10000, 100000, 1000000];

export interface FilaCurvas {
  n: number;
  log: number;
  lineal: number;
  nlog: number;
  cuadrado: number;
}

export function medirCurva(n: number): FilaCurvas {
  return {
    n,
    log: contarBucles("duplica", "uno", n),
    lineal: contarBucles("lineal", "uno", n),
    nlog: contarBucles("lineal", "duplica", n),
    cuadrado: contarBucles("lineal", "todo", n),
  };
}

function laminaCurvas(marcas: readonly number[], hasta?: number): Lamina {
  const filas = marcas.map(medirCurva);
  return {
    forma: "linea",
    marcas: marcas.map(miles),
    ejeX: "n",
    ejeY: "pasos",
    log: true,
    compacto: true,
    series: [
      { nombre: "1", valores: marcas.map(() => 1), tono: "referencia" },
      { nombre: "log n", valores: filas.map((f) => f.log), tono: "base" },
      { nombre: "n", valores: filas.map((f) => f.lineal), tono: "base" },
      { nombre: "n log n", valores: filas.map((f) => f.nlog), tono: "base" },
      { nombre: "n²", valores: filas.map((f) => f.cuadrado), tono: "heroe" },
    ],
    ...(hasta ? { hasta } : {}),
  };
}

function datosCurva(n: number): DatoCuenta[] {
  const f = medirCurva(n);
  const veces = f.cuadrado / Math.max(1, f.nlog);
  return [
    { nombre: "n", valor: miles(n) },
    { nombre: "log₂ n", valor: miles(f.log) },
    { nombre: "n²", valor: miles(f.cuadrado) },
    { nombre: "n log₂ n", valor: miles(f.nlog) },
    {
      nombre: "n² entre n log₂ n",
      valor: miles(Math.round(veces * 10) / 10),
      activa: true,
    },
  ];
}

export function trazarCurvas(): PasoCuenta[] {
  const con = (
    hasta: number,
    texto: string,
    pregunta?: Pregunta,
  ): PasoCuenta => ({
    lamina: laminaCurvas(MARCAS_CURVAS, hasta),
    clave: "curvas",
    datos: datosCurva(MARCAS_CURVAS[hasta - 1]!),
    texto,
    ...(pregunta ? { pregunta } : {}),
  });
  return [
    con(
      2,
      "Cinco programas, contados al ejecutarlos: una línea, un bucle que duplica, un bucle, un bucle con otro que duplica adentro y dos bucles. Con n = 100 ya se separan.",
    ),
    con(
      3,
      "Con n = 1000, n² es 100 veces n log n. Cada raya del eje vale 10 veces la anterior: en una escala normal, las de abajo no se verían.",
    ),
    con(3, "Con n = 1000, 100 veces.", {
      texto: "Con n = 1 000 000, ¿cuántas veces n² será n log n?",
      opciones: ["100", "5000", "50 000"],
      respuesta: "50 000",
      pista: "n² entre n log n es n / log n, y log₂ de un millón es solo 20.",
    }),
    con(
      6,
      "50 000 veces. «n² y n log n son parecidos» solo es cierto con n pequeño, que es lo que suele tener una prueba rápida.",
    ),
  ];
}

export function curvasPropias(n: number): PasoCuenta[] {
  const marcas = [...new Set([...MARCAS_CURVAS, n])].sort((a, b) => a - b);
  return [
    {
      lamina: laminaCurvas(marcas),
      clave: `curvas-${n}`,
      datos: datosCurva(n),
      texto: `Con n = ${miles(n)}, el bucle que duplica da ${miles(medirCurva(n).log)} vueltas.`,
    },
  ];
}

export type Representacion = "array" | "hash" | "arbol";

interface Nodo {
  v: number;
  izq?: Nodo | undefined;
  der?: Nodo | undefined;
  alto: number;
}

const alto = (n?: Nodo) => n?.alto ?? 0;
const nodo = (v: number, izq?: Nodo, der?: Nodo): Nodo => ({
  v,
  izq,
  der,
  alto: 1 + Math.max(alto(izq), alto(der)),
});

function balancear(n: Nodo): Nodo {
  const b = alto(n.izq) - alto(n.der);
  if (b > 1) {
    const l = n.izq!;
    if (alto(l.izq) >= alto(l.der))
      return nodo(l.v, l.izq, nodo(n.v, l.der, n.der));
    const c = l.der!;
    return nodo(c.v, nodo(l.v, l.izq, c.izq), nodo(n.v, c.der, n.der));
  }
  if (b < -1) {
    const r = n.der!;
    if (alto(r.der) >= alto(r.izq))
      return nodo(r.v, nodo(n.v, n.izq, r.izq), r.der);
    const c = r.izq!;
    return nodo(c.v, nodo(n.v, n.izq, c.izq), nodo(r.v, c.der, r.der));
  }
  return n;
}

function insertar(n: Nodo | undefined, v: number): Nodo {
  if (!n) return nodo(v);
  return balancear(
    v < n.v
      ? nodo(n.v, insertar(n.izq, v), n.der)
      : nodo(n.v, n.izq, insertar(n.der, v)),
  );
}

export interface NodoFoto {
  v: number;
  orden: number;
  nivel: number;
  padre?: number;
}

function fotoArbol(raiz?: Nodo): NodoFoto[] {
  const out: NodoFoto[] = [];
  let orden = 0;
  const ir = (n: Nodo | undefined, nivel: number, padre?: number) => {
    if (!n) return;
    ir(n.izq, nivel + 1, n.v);
    out.push({
      v: n.v,
      orden,
      nivel,
      ...(padre === undefined ? {} : { padre }),
    });
    orden += 1;
    ir(n.der, nivel + 1, n.v);
  };
  ir(raiz, 0);
  return out;
}

const cubeta = (x: number, m: number) => ((x % m) + m) % m;

interface Conjunto {
  mirados(x: number): number[];
  agregar(x: number): void;
  foto(): FotoConjunto;
}

export interface FotoConjunto {
  lista: readonly number[];
  cubetas: readonly (readonly number[])[];
  nodos: readonly NodoFoto[];
}

function crearConjunto(rep: Representacion): Conjunto {
  if (rep === "array") {
    const lista: number[] = [];
    return {
      mirados(x) {
        const i = lista.indexOf(x);
        return i < 0 ? lista.slice() : lista.slice(0, i + 1);
      },
      agregar: (x) => void lista.push(x),
      foto: () => ({ lista: [...lista], cubetas: [], nodos: [] }),
    };
  }
  if (rep === "hash") {
    let cubetas: number[][] = Array.from({ length: 8 }, () => []);
    let n = 0;
    return {
      mirados(x) {
        const c = cubetas[cubeta(x, cubetas.length)]!;
        const i = c.indexOf(x);
        return i < 0 ? c.slice() : c.slice(0, i + 1);
      },
      agregar(x) {
        if (n >= cubetas.length) {
          const viejas = cubetas.flat();
          cubetas = Array.from({ length: cubetas.length * 2 }, () => []);
          for (const v of viejas) cubetas[cubeta(v, cubetas.length)]!.push(v);
        }
        cubetas[cubeta(x, cubetas.length)]!.push(x);
        n += 1;
      },
      foto: () => ({
        lista: [],
        cubetas: cubetas.map((c) => [...c]),
        nodos: [],
      }),
    };
  }
  let raiz: Nodo | undefined;
  return {
    mirados(x) {
      const camino: number[] = [];
      let n = raiz;
      while (n) {
        camino.push(n.v);
        if (x === n.v) break;
        n = x < n.v ? n.izq : n.der;
      }
      return camino;
    },
    agregar(x) {
      raiz = insertar(raiz, x);
    },
    foto: () => ({ lista: [], cubetas: [], nodos: fotoArbol(raiz) }),
  };
}

export function contarDistintos(a: readonly number[], rep: Representacion) {
  const vistos = crearConjunto(rep);
  let comparaciones = 0;
  let distinto = 0;
  for (const x of a) {
    const mirados = vistos.mirados(x);
    comparaciones += mirados.length;
    if (mirados.at(-1) !== x) {
      vistos.agregar(x);
      distinto += 1;
    }
  }
  return { comparaciones, distinto };
}

export interface PasoDistintos extends PasoDeEscena {
  fase: "inicio" | "contiene" | "agrega" | "fin";
  a: readonly number[];
  rep: Representacion;
  k: number;
  vistos: FotoConjunto;
  mirados: readonly number[];
  comparaciones: number;
  totales?: Record<Representacion, number>;
}

export const NOMBRE_REP: Record<Representacion, string> = {
  array: "Array sin orden",
  hash: "Tabla hash",
  arbol: "Árbol balanceado",
};

export function trazarDistintos(
  a: readonly number[],
  rep: Representacion,
  preguntarEn?: number,
): PasoDistintos[] {
  const vistos = crearConjunto(rep);
  let comparaciones = 0;
  const pasos: PasoDistintos[] = [
    {
      fase: "inicio",
      a,
      rep,
      k: -1,
      vistos: vistos.foto(),
      mirados: [],
      comparaciones: 0,
      texto: `vistos empieza vacío, guardado en: ${NOMBRE_REP[rep].toLowerCase()}. Fíjate en cuántos valores mira cada contiene.`,
    },
  ];
  a.forEach((x, k) => {
    const mirados = vistos.mirados(x);
    const esta = mirados.at(-1) === x;
    if (k === preguntarEn) {
      pasos.push({
        fase: "inicio",
        a,
        rep,
        k,
        vistos: vistos.foto(),
        mirados: [],
        comparaciones,
        texto: `Toca x = ${x}.`,
        pregunta: {
          texto: `¿Con cuántos valores comparará contiene(${x})?`,
          opciones: distintas([mirados.length, k, 1, Math.ceil(k / 2)])
            .sort((p, q) => p - q)
            .map(String),
          respuesta: String(mirados.length),
          pista:
            rep === "array"
              ? "Sin orden, hay que mirar uno por uno hasta encontrarlo o acabar."
              : rep === "hash"
                ? `Solo mira la cubeta ${x} mod m: ahí está lo único que puede ser igual.`
                : "Baja desde la raíz: cada comparación elige un lado y descarta el otro.",
        },
      });
    }
    comparaciones += mirados.length;
    const base = { a, rep, k, mirados, comparaciones };
    pasos.push({
      ...base,
      fase: "contiene",
      vistos: vistos.foto(),
      texto: `contiene(${x}) comparó con ${mirados.length} ${mirados.length === 1 ? "valor" : "valores"}${esta ? " y lo encontró." : ": no está."}`,
    });
    if (!esta) {
      vistos.agregar(x);
      pasos.push({
        ...base,
        mirados: [],
        fase: "agrega",
        vistos: vistos.foto(),
        texto: `agregar(${x}).`,
      });
    }
  });
  const totales = {
    array: contarDistintos(a, "array").comparaciones,
    hash: contarDistintos(a, "hash").comparaciones,
    arbol: contarDistintos(a, "arbol").comparaciones,
  };
  pasos.push({
    fase: "fin",
    a,
    rep,
    k: a.length,
    vistos: vistos.foto(),
    mirados: [],
    comparaciones,
    totales,
    texto: `${comparaciones} comparaciones en total. El código fue el mismo: solo cambió cómo se guarda vistos.`,
  });
  return pasos;
}

const MARCAS_N = [16, 32, 64, 128, 256, 512, 1024, 2048, 4096];

export function claves(n: number, tipo: "buenas" | "malas"): number[] {
  if (tipo === "malas")
    return Array.from({ length: n }, (_, i) => (i + 1) * 2 ** 20);
  const r = azar(n);
  const out = new Set<number>();
  while (out.size < n) out.add(Math.floor(r() * 2 ** 30));
  return [...out];
}

const serieDistintos = (rep: Representacion, tipo: "buenas" | "malas") =>
  MARCAS_N.map((n) => contarDistintos(claves(n, tipo), rep).comparaciones);

export function trazarMedidaDistintos(): PasoCuenta[] {
  const array = serieDistintos("array", "buenas");
  const hash = serieDistintos("hash", "buenas");
  const arbol = serieDistintos("arbol", "buenas");
  const lamina = (hasta?: number): Lamina => ({
    forma: "linea",
    marcas: MARCAS_N,
    ejeX: "n",
    ejeY: "comparaciones",
    log: true,
    compacto: true,
    series: [
      { nombre: "Array", valores: array, tono: "heroe" },
      { nombre: "Árbol", valores: arbol, tono: "base" },
      { nombre: "Hash", valores: hash, tono: "referencia" },
    ],
    ...(hasta ? { hasta } : {}),
  });
  const datos = (k: number): DatoCuenta[] => [
    { nombre: "n", valor: miles(MARCAS_N[k]!) },
    { nombre: "Array", valor: miles(array[k]!), activa: true },
    { nombre: "Árbol", valor: miles(arbol[k]!) },
    { nombre: "Hash", valor: miles(hash[k]!) },
  ];
  return [
    {
      lamina: lamina(3),
      clave: "rep",
      datos: datos(2),
      texto:
        "n claves distintas, sin repetidos: contiene se llama n veces y cada vez busca algo que no está. Es lo que más le cuesta a cada representación.",
    },
    {
      lamina: lamina(3),
      clave: "rep",
      datos: datos(2),
      texto: "Cada marca del eje duplica n.",
      pregunta: {
        texto:
          "Cuando n se duplica, ¿por cuánto se multiplica el total del array?",
        opciones: ["× 2", "× 4", "× 8"],
        respuesta: "× 4",
        pista: "Hay el doble de llamadas, y cada una mira el doble de valores.",
      },
    },
    {
      lamina: lamina(),
      clave: "rep",
      datos: datos(MARCAS_N.length - 1),
      texto: `Con 4096 valores: ${miles(array.at(-1)!)} comparaciones en array, ${miles(arbol.at(-1)!)} en árbol y ${miles(hash.at(-1)!)} en hash. contiene se llama n veces: su costo es el que manda.`,
    },
  ];
}

export function trazarCondicion(): PasoCuenta[] {
  const hash = serieDistintos("hash", "buenas");
  const atacado = serieDistintos("hash", "malas");
  const arbolBuenas = serieDistintos("arbol", "buenas");
  const arbolMalas = serieDistintos("arbol", "malas");
  const buenas: Lamina = {
    forma: "linea",
    marcas: MARCAS_N,
    ejeX: "n",
    ejeY: "comparaciones",
    log: true,
    compacto: true,
    series: [
      { nombre: "Árbol", valores: arbolBuenas, tono: "base" },
      { nombre: "Hash", valores: hash, tono: "heroe" },
    ],
  };
  const malas: Lamina = {
    ...buenas,
    series: [
      { nombre: "Árbol", valores: arbolMalas, tono: "base" },
      { nombre: "Hash atacado", valores: atacado, tono: "heroe" },
    ],
  };
  const fila = (h: number, a: number): DatoCuenta[] => [
    { nombre: "Hash, 4096 claves", valor: miles(h), activa: true },
    { nombre: "Árbol, 4096 claves", valor: miles(a) },
  ];
  return [
    {
      lamina: buenas,
      clave: "buenas",
      datos: fila(hash.at(-1)!, arbolBuenas.at(-1)!),
      texto:
        "Claves que caen repartidas. La tabla hash gana de lejos, y por eso su total se escribe O(n) esperado.",
    },
    {
      lamina: buenas,
      clave: "buenas",
      datos: fila(hash.at(-1)!, arbolBuenas.at(-1)!),
      texto:
        "Ahora las claves las elige alguien que conoce la función de hash.",
      pregunta: {
        texto:
          "Si todas las claves caen en la misma cubeta, ¿qué línea queda arriba?",
        opciones: ["El hash", "El árbol", "Empatan"],
        respuesta: "El hash",
        pista: "Una sola cubeta es una lista: cada contiene la recorre entera.",
      },
    },
    {
      lamina: malas,
      clave: "malas",
      datos: fila(atacado.at(-1)!, arbolMalas.at(-1)!),
      texto: `El mismo código: ${miles(atacado.at(-1)!)} comparaciones en hash contra ${miles(arbolMalas.at(-1)!)} en árbol. El «esperado» pedía claves repartidas, y esa condición pasó al total.`,
    },
  ];
}

export interface PasoAmortiza extends PasoDeEscena {
  n: number;
  capacidad: number;
  costos: readonly number[];
  total: number;
  mayor: number;
  copio: boolean;
  fin?: boolean;
}

export function agregarAlFinal(n: number) {
  const costos: number[] = [];
  const capacidades: number[] = [];
  let capacidad = 1;
  for (let k = 0; k < n; k++) {
    let costo = 1;
    if (k === capacidad) {
      costo += k;
      capacidad *= 2;
    }
    costos.push(costo);
    capacidades.push(capacidad);
  }
  return { costos, capacidades };
}

export function trazarAmortiza(n: number): PasoAmortiza[] {
  const { costos, capacidades } = agregarAlFinal(n);
  const foto = (
    k: number,
    texto: string,
    pregunta?: Pregunta,
  ): PasoAmortiza => {
    const hechos = costos.slice(0, k);
    return {
      n: k,
      capacidad: k === 0 ? 1 : capacidades[k - 1]!,
      costos: hechos,
      total: suma(hechos),
      mayor: hechos.length ? Math.max(...hechos) : 0,
      copio: k > 1 && costos[k - 1]! > 1,
      texto,
      ...(pregunta ? { pregunta } : {}),
    };
  };
  const pasos: PasoAmortiza[] = [
    foto(0, "Un array con capacidad para un valor. Agregar cuesta 1 si cabe."),
  ];
  let preguntado = false;
  for (let k = 1; k <= n; k++) {
    const copia = k > 1 && costos[k - 1]! > 1;
    const llena = k < n && costos[k]! > 1;
    if (copia)
      pasos.push(
        foto(
          k,
          `La número ${k} no cabía: se pide el doble de espacio, se copian ${k - 1} y se escribe 1. Cuesta ${k}.`,
        ),
      );
    else if (llena) {
      const pregunta: Pregunta | undefined =
        !preguntado && k >= 4
          ? {
              texto: `El array tiene ${k} valores y capacidad ${k}. ¿Cuánto costará agregar el siguiente?`,
              opciones: ["1", String(k), String(k + 1)],
              respuesta: String(k + 1),
              pista:
                "No cabe: hay que copiar todos y además escribir el nuevo.",
            }
          : undefined;
      if (pregunta) preguntado = true;
      pasos.push(foto(k, `El array está lleno con ${k} valores.`, pregunta));
    }
  }
  const final = foto(n, "");
  const peor = n * final.mayor;
  pasos.push({
    ...final,
    fin: true,
    texto: `Total: ${miles(final.total)}, menos de 3 por inserción. n por la más cara daría ${miles(peor)}: cierto como cota, pero inútil. Las copias caras son pocas.`,
  });
  return pasos;
}

export type FaseRepetidos = "inicio" | "compara" | "fin";

export interface PasoRepetidos extends PasoDeEscena {
  fase: FaseRepetidos;
  a: readonly number[];
  i?: number;
  j?: number;
  iguales?: boolean;
  comparaciones: number;
  resultado?: boolean;
}

export function contarRepetidos(a: readonly number[]) {
  let comparaciones = 0;
  for (let i = 0; i < a.length; i++) {
    for (let j = i + 1; j < a.length; j++) {
      comparaciones += 1;
      if (a[i] === a[j]) return { comparaciones, repetido: true };
    }
  }
  return { comparaciones, repetido: false };
}

export function trazarRepetidos(
  a: readonly number[],
  preguntar = false,
): PasoRepetidos[] {
  const { comparaciones: total, repetido } = contarRepetidos(a);
  const n = a.length;
  const pasos: PasoRepetidos[] = [
    {
      fase: "inicio",
      a,
      comparaciones: 0,
      texto: `${n} valores. Dos bucles comparan cada par hasta encontrar dos iguales.`,
      ...(preguntar
        ? {
            pregunta: {
              texto: `Con este array, ¿cuántas comparaciones hará?`,
              opciones: distintas([1, n - 1, total, (n * (n - 1)) / 2])
                .sort((x, y) => x - y)
                .map(String),
              respuesta: String(total),
              pista:
                "Para en cuanto encuentra un par igual. Si no hay ninguno, compara todos los pares.",
            },
          }
        : {}),
    },
  ];
  let c = 0;
  for (let i = 0; i < n; i++) {
    for (let j = i + 1; j < n; j++) {
      c += 1;
      const iguales = a[i] === a[j];
      pasos.push({
        fase: "compara",
        a,
        i,
        j,
        iguales,
        comparaciones: c,
        texto: `¿a[${i}] = a[${j}]? ${a[i]} y ${a[j]}: ${iguales ? "sí, hay un repetido." : "no."}`,
      });
      if (iguales) {
        pasos.push({
          fase: "fin",
          a,
          i,
          j,
          comparaciones: c,
          resultado: true,
          texto: `Para aquí: ${c} ${c === 1 ? "comparación" : "comparaciones"}, con ${n} valores.`,
        });
        return pasos;
      }
    }
  }
  pasos.push({
    fase: "fin",
    a,
    comparaciones: c,
    resultado: repetido,
    texto: `Sin repetidos: ${c} comparaciones, con ${n} valores. Mismo tamaño, otra entrada, otro costo.`,
  });
  return pasos;
}

export interface Histograma {
  frecuencia: readonly number[];
  arrays: number;
  mejor: number;
  peor: number;
  media: number;
}

export function todasLasEntradas(n: number, k: number): Histograma {
  const a = new Array<number>(n).fill(0);
  const frecuencia = new Array<number>((n * (n - 1)) / 2 + 1).fill(0);
  let arrays = 0;
  let suma = 0;
  let mejor = Infinity;
  let peor = 0;
  for (;;) {
    const { comparaciones: c } = contarRepetidos(a);
    frecuencia[c]! += 1;
    arrays += 1;
    suma += c;
    mejor = Math.min(mejor, c);
    peor = Math.max(peor, c);
    let d = n - 1;
    while (d >= 0 && a[d] === k - 1) {
      a[d] = 0;
      d -= 1;
    }
    if (d < 0) break;
    a[d]! += 1;
  }
  return { frecuencia, arrays, mejor, peor, media: suma / arrays };
}

const media = (v: number) => miles(Math.round(v * 10) / 10);

function laminaEntradas(n: number, k: number): Lamina {
  const h = todasLasEntradas(n, k);
  const marcas = h.frecuencia.map((_, c) => c).slice(1, h.peor + 1);
  return {
    forma: "barras",
    marcas,
    ejeX: "comparaciones",
    ejeY: "arrays",
    series: [
      {
        nombre: "Arrays",
        valores: marcas.map((c) => h.frecuencia[c]!),
        tono: "heroe",
      },
    ],
  };
}

const datosEntradas = (n: number, k: number): DatoCuenta[] => {
  const h = todasLasEntradas(n, k);
  return [
    { nombre: "Arrays de tamaño " + n, valor: miles(h.arrays) },
    { nombre: "Mejor caso", valor: miles(h.mejor) },
    { nombre: "Peor caso", valor: miles(h.peor) },
    { nombre: "Media", valor: media(h.media), activa: true },
  ];
};

export function trazarEntradas(): PasoCuenta[] {
  const cinco = todasLasEntradas(5, 5);
  const dos = todasLasEntradas(5, 2);
  const filas = [2, 3, 4, 5, 6].map((n) => ({ n, h: todasLasEntradas(n, n) }));
  const funciones: Lamina = {
    forma: "linea",
    marcas: filas.map((f) => f.n),
    ejeX: "n",
    ejeY: "comparaciones",
    compacto: true,
    series: [
      { nombre: "Peor", valores: filas.map((f) => f.h.peor), tono: "heroe" },
      {
        nombre: "Promedio",
        valores: filas.map((f) => Math.round(f.h.media * 10) / 10),
        tono: "base",
      },
      {
        nombre: "Mejor",
        valores: filas.map((f) => f.h.mejor),
        tono: "referencia",
      },
    ],
  };
  const lamina = laminaEntradas(5, 5);
  return [
    {
      lamina,
      clave: "5-5",
      datos: datosEntradas(5, 5),
      texto: `Aquí están los ${miles(cinco.arrays)} arrays de 5 valores tomados del 0 al 4, todos ejecutados. Cada barra dice cuántos hicieron esa cantidad de comparaciones.`,
    },
    {
      lamina,
      clave: "5-5",
      datos: datosEntradas(5, 5),
      texto: `El mejor caso es la barra de la izquierda, ${cinco.mejor}. El peor, la de la derecha, ${cinco.peor}. Todos tienen tamaño 5: el mejor caso es una entrada favorable, no una entrada pequeña.`,
    },
    {
      lamina,
      clave: "5-5",
      datos: datosEntradas(5, 5),
      texto: `La media de estos arrays es ${media(cinco.media)}.`,
      pregunta: {
        texto:
          "Si los valores solo pudieran ser 0 o 1, ¿qué le pasa a la media?",
        opciones: ["Baja", "Sube", "No cambia"],
        respuesta: "Baja",
        pista: "Con menos valores posibles, un repetido aparece antes.",
      },
    },
    {
      lamina: laminaEntradas(5, 2),
      clave: "5-2",
      datos: datosEntradas(5, 2),
      texto: `El algoritmo es el mismo y la media bajó a ${media(dos.media)}. Por eso el caso promedio exige decir qué entradas se suponen.`,
    },
    {
      lamina: funciones,
      clave: "funciones",
      datos: [
        { nombre: "Mejor", valor: "1 con cualquier n" },
        { nombre: "Peor, n = 6", valor: "15", activa: true },
      ],
      texto:
        "Cada caso es una función de n: una línea para el mejor, otra para el promedio y otra para el peor. El mejor se queda en 1; el peor es n(n − 1)/2.",
    },
  ];
}

export function entradasPropias(n: number, k: number): PasoCuenta[] {
  const h = todasLasEntradas(n, k);
  return [
    {
      lamina: laminaEntradas(n, k),
      clave: `${n}-${k}`,
      datos: datosEntradas(n, k),
      texto: `${miles(h.arrays)} arrays ejecutados. Mejor ${h.mejor}, peor ${h.peor}, media ${media(h.media)}.`,
    },
  ];
}

export type Caso = "mejor" | "peor";
export type TipoCota = "O" | "Ω" | "Θ";
export type Funcion = "1" | "n" | "n²" | "n³";

export const MARCAS_COTA = [16, 32, 64, 128, 256, 512, 1024, 2048, 4096];

const EVALUAR: Record<Funcion, (n: number) => number> = {
  "1": () => 1,
  n: (n) => n,
  "n²": (n) => n * n,
  "n³": (n) => n * n * n,
};

export const funcion = (g: Funcion, n: number) => EVALUAR[g](n);

const entradaDe = (caso: Caso, n: number) =>
  caso === "mejor"
    ? Array.from({ length: n }, (_, i) => (i < 2 ? 0 : i))
    : Array.from({ length: n }, (_, i) => i);

const medidas = new Map<Caso, number[]>();

export function medirCaso(caso: Caso): readonly number[] {
  let m = medidas.get(caso);
  if (!m) {
    m = MARCAS_COTA.map(
      (n) => contarRepetidos(entradaDe(caso, n)).comparaciones,
    );
    medidas.set(caso, m);
  }
  return m;
}

export function juzgarCota(caso: Caso, tipo: TipoCota, g: Funcion) {
  const f = medirCaso(caso);
  const ultima = MARCAS_COTA.length - 1;
  const razon = (k: number) => f[k]! / funcion(g, MARCAS_COTA[k]!);
  const cambio = razon(ultima) / razon(ultima - 1);
  const arriba = cambio < 1.5;
  const abajo = cambio > 0.67;
  if (tipo === "O") return arriba;
  if (tipo === "Ω") return abajo;
  return arriba && abajo;
}

export interface Afirmacion {
  caso: Caso;
  tipo: TipoCota;
  g: Funcion;
}

export const escribir = (x: Afirmacion) => `${x.tipo}(${x.g})`;

export interface PasoCota extends PasoDeEscena, Afirmacion {
  cierta: boolean;
}

const nombreCaso = (c: Caso) => (c === "mejor" ? "mejor caso" : "peor caso");

function explicar({ caso, tipo, g }: Afirmacion, cierta: boolean) {
  const f = caso === "mejor" ? "1" : "n(n − 1)/2";
  const dicho = `${tipo}(${g}) del ${nombreCaso(caso)}`;
  if (tipo === "O")
    return cierta
      ? `Cierta: ${dicho}. Desde cierto n, ${f} se queda bajo la frontera y no se pasa de ella.${g === "n³" ? " Es una cota floja, poco útil, pero no falsa." : ""}`
      : `Falsa: ${dicho}. ${f} cruza la frontera, y subir la constante solo aplaza el cruce.`;
  if (tipo === "Ω")
    return cierta
      ? `Cierta: ${dicho}. ${f} crece al menos como ${g}: la frontera queda por debajo.`
      : `Falsa: ${dicho}. ${f} se queda atrás de ${g}, por baja que pongas la constante.`;
  return cierta
    ? `Cierta: ${dicho}. Dos fronteras con la misma forma encierran a ${f}.`
    : `Falsa: ${dicho}. Una de las dos fronteras acaba cruzada.`;
}

export const afirmar = (x: Afirmacion): PasoCota => {
  const cierta = juzgarCota(x.caso, x.tipo, x.g);
  return { ...x, cierta, texto: explicar(x, cierta) };
};

export function trazarCotas(): PasoCota[] {
  const lista: Afirmacion[] = [
    { caso: "peor", tipo: "O", g: "n²" },
    { caso: "peor", tipo: "O", g: "n" },
    { caso: "peor", tipo: "O", g: "n³" },
    { caso: "peor", tipo: "Θ", g: "n²" },
    { caso: "mejor", tipo: "Ω", g: "n" },
    { caso: "mejor", tipo: "O", g: "n" },
  ];
  return lista.map((x) => {
    const p = afirmar(x);
    return {
      ...p,
      pregunta: {
        texto: `En el ${nombreCaso(x.caso)}, ¿es cierto ${escribir(x)}?`,
        opciones: ["Cierta", "Falsa"],
        respuesta: p.cierta ? "Cierta" : "Falsa",
        pista:
          x.tipo === "O"
            ? "O solo dice que no crece más rápido. Compara con la curva dorada."
            : x.tipo === "Ω"
              ? "Ω dice que crece al menos así. Compara con la curva dorada."
              : "Θ pide las dos fronteras a la vez.",
      },
    };
  });
}

export function frontera(
  x: Afirmacion,
  lado: "arriba" | "abajo",
  ajuste = 1,
): number[] {
  const f = medirCaso(x.caso);
  const medio = Math.floor(MARCAS_COTA.length / 2);
  const c =
    ((lado === "arriba" ? 2 : 0.5) * f[medio]!) /
    funcion(x.g, MARCAS_COTA[medio]!);
  return MARCAS_COTA.map((n) => c * ajuste * funcion(x.g, n));
}

export function contarOrdenarYVecinos(a: readonly number[]) {
  let comparaciones = 0;
  const ordenar = (b: readonly number[]): number[] => {
    if (b.length < 2) return [...b];
    const mitad = Math.floor(b.length / 2);
    const izq = ordenar(b.slice(0, mitad));
    const der = ordenar(b.slice(mitad));
    const out: number[] = [];
    let i = 0;
    let j = 0;
    while (i < izq.length && j < der.length) {
      comparaciones += 1;
      if (izq[i]! <= der[j]!) out.push(izq[i++]!);
      else out.push(der[j++]!);
    }
    return out.concat(izq.slice(i), der.slice(j));
  };
  const o = ordenar(a);
  const delOrden = comparaciones;
  for (let i = 1; i < o.length; i++) {
    comparaciones += 1;
    if (o[i] === o[i - 1]) break;
  }
  return { comparaciones, delOrden };
}

export function trazarAlgoritmos(): PasoCuenta[] {
  const entrada = (n: number) => {
    const r = azar(n + 1);
    const a = Array.from({ length: n }, (_, i) => i);
    for (let i = n - 1; i > 0; i--) {
      const j = Math.floor(r() * (i + 1));
      [a[i], a[j]] = [a[j]!, a[i]!];
    }
    return a;
  };
  const dos = MARCAS_COTA.map((n) => contarRepetidos(entrada(n)).comparaciones);
  const ordenar = MARCAS_COTA.map(
    (n) => contarOrdenarYVecinos(entrada(n)).comparaciones,
  );
  const lamina: Lamina = {
    forma: "linea",
    marcas: MARCAS_COTA,
    ejeX: "n, sin repetidos",
    ejeY: "comparaciones",
    log: true,
    compacto: true,
    series: [
      { nombre: "Dos bucles", valores: dos, tono: "heroe" },
      { nombre: "Ordenar y vecinos", valores: ordenar, tono: "base" },
    ],
  };
  const datos: DatoCuenta[] = [
    { nombre: "Dos bucles, n = 4096", valor: miles(dos.at(-1)!), activa: true },
    { nombre: "Ordenar y vecinos", valor: miles(ordenar.at(-1)!) },
  ];
  return [
    {
      lamina,
      clave: "algoritmos",
      datos,
      texto: `Misma tarea, peor caso. Dos bucles hacen ${miles(dos.at(-1)!)} comparaciones; ordenar y comparar vecinos, ${miles(ordenar.at(-1)!)}. Son dos tramos seguidos: O(n log n) + O(n).`,
    },
    {
      lamina,
      clave: "algoritmos",
      datos,
      texto:
        "Θ(n²) del peor caso era una verdad sobre aquel código, no sobre la tarea. Una cota de un algoritmo habla de ese algoritmo.",
    },
  ];
}

export interface Destape {
  celda: number;
  valor: number;
}

export function responderAdversario(
  destapes: readonly Destape[],
  n: number,
  elegido: number,
): { acierta: true } | { acierta: false; celda: number; valor: number } {
  const vistas = new Set(destapes.map((d) => d.celda));
  const libre = Array.from({ length: n }, (_, c) => c).find(
    (c) => !vistas.has(c),
  );
  if (libre === undefined) return { acierta: true };
  return {
    acierta: false,
    celda: libre,
    valor: Math.max(elegido, ...destapes.map((d) => d.valor)) + 1,
  };
}

export const valorDestapado = (orden: number) => (orden * 37 + 11) % 50;
