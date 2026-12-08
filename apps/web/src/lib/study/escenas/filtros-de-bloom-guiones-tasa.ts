import {
  FiltroBloom,
  MULTIPLICADORES,
  bitsPorClave,
  hashCon,
  kOptimo,
} from "./filtros-de-bloom";
import {
  ausentes,
  medirDoble,
  medirK,
  medirPresupuesto,
  medirTasa,
  muestraDe,
  palabrasAzar,
  type PuntoK,
  type PuntoTasa,
} from "./filtros-de-bloom-medidas";
import {
  cuentaDe,
  flecha,
  fotoDe,
  lineas,
  lugar,
  nombre,
  num,
  pct,
  tonosDe,
  type Foto,
  type PasoBloom,
} from "./filtros-de-bloom-foto";

const eje = (p: readonly PuntoTasa[]) => p.map((v) => v.n);

function graficaTasa(hasta: number) {
  const p = medirTasa();
  return {
    forma: "linea" as const,
    eje: eje(p),
    ejeNombre: "claves insertadas",
    series: [
      {
        nombre: "Fórmula",
        valores: p.map((v) => Math.round(v.formula * 1000) / 10),
      },
      {
        nombre: "Medido",
        foco: true,
        valores: p.map((v, i) =>
          i < hasta ? Math.round(v.medida * 1000) / 10 : null,
        ),
      },
    ],
  };
}

const TITULO_TASA = "Falsos positivos (%) con 10.000 bits y k = 7";

const pasoTasa = (n: number): Partial<PasoBloom> => {
  const p = medirTasa();
  const i = p.findIndex((v) => v.n === n);
  const v = p[i]!;
  return {
    medida: graficaTasa(i + 1),
    titulo: TITULO_TASA,
    muestra: v.muestra,
    datos: [
      { nombre: "por clave", valor: num(10_000 / n, 1) },
      { nombre: "bits a 1", valor: pct(v.unos, 0) },
      { nombre: "medido", valor: pct(v.medida), activa: true },
      { nombre: "fórmula", valor: pct(v.formula) },
    ],
  };
};

const FORMULA = [
  "p ≈ (1 − e^(−k·n/m))^k",
  "# p: tasa de falsos positivos",
  "# n: claves · m: bits · k: funciones",
] as const;

export function guionTasa(): PasoBloom[] {
  const p = medirTasa();
  const a = (n: number) => p.find((v) => v.n === n)!;
  return [
    {
      ...pasoTasa(1000),
      texto:
        "Un filtro real de 10.000 bits. Cada 250 claves insertadas se pregunta por 4.000 palabras que no están, y se cuenta cuántas dicen quizá. Con 1.000 claves, medio lleno, casi nunca falla.",
      codigo: lineas(FORMULA),
    },
    {
      ...pasoTasa(2000),
      medida: { ...graficaTasa(8), hasta: 8 },
      texto: "Con el doble de claves, tres de cada cuatro bits ya están a 1.",
      codigo: lineas(FORMULA),
      predice: {
        enunciado: "con 3.000 claves, ¿cuántas palabras ausentes dirán quizá?",
        respuesta: "40",
        opciones: [
          { valor: "2", etiqueta: "Un 2 %" },
          { valor: "10", etiqueta: "Un 10 %" },
          { valor: "40", etiqueta: "Un 40 %" },
        ],
        pista:
          "Cada función debe caer en un 1, y hay 7. Con 88 % de unos: 0,88⁷.",
      },
    },
    {
      ...pasoTasa(3000),
      texto:
        "Casi la mitad de los «no está» se volvieron un quizá inútil, con solo el triple de claves.",
      codigo: lineas(FORMULA),
    },
    {
      ...pasoTasa(5000),
      texto:
        "Con 5.000 casi todo es quizá. El filtro nunca da un error ni avisa: simplemente deja de servir. Por eso se dimensiona con las claves que vendrán, no con las de hoy.",
      codigo: lineas(FORMULA),
      tabla: {
        columnas: ["Claves", "Bits a 1", "Medido"],
        filas: [1000, 2000, 3000, 5000].map((n) => [
          num(n),
          pct(a(n).unos, 0),
          pct(a(n).medida),
        ]),
      },
    },
    {
      ...pasoTasa(1000),
      texto:
        "La curva que sale de contar se monta sobre la fórmula. Mueve las claves y mira cómo se llena la tira. Son 300 de los 10.000 bits, de verdad.",
      codigo: lineas(FORMULA),
      mando: {
        nombre: "Claves insertadas",
        min: 250,
        max: 5000,
        salto: 250,
        inicial: 1000,
        rotulo: (v) => `${num(v)} claves`,
        aplicar: pasoTasa,
      },
    },
  ];
}

export function guionCuenta(): PasoBloom[] {
  const m = 10_000;
  const k = 7;
  const n = 1000;
  const palabras = palabrasAzar(n, 131);
  const f = new FiltroBloom({ m, k });
  for (const p of palabras) f.anadir(p);
  const unos = f.unos() / m;
  const ceros = (1 - 1 / m) ** (k * n);
  const fuera = ausentes(40_000, new Set(palabras), 132);
  const tiradasDe = (p: string) =>
    f.mirarTodo(p).map((v) => ({
      nombre: nombre(v.funcion),
      posicion: v.posicion,
      valor: v.valor,
    }));
  const casi = fuera.find(
    (p) => f.mirarTodo(p).filter((v) => v.valor).length === 6,
  )!;
  const falso = fuera.find((p) => f.consultar(p).quiza)!;
  const quiza = fuera.filter((p) => f.consultar(p).quiza).length;
  const uno = 1 - ceros;
  const LA_CUENTA = [
    "p ≈ (1 − e^(−k·n/m))^k",
    `# m = ${num(m)}, k = ${k}, n = ${num(n)}`,
    `# a 0: (1 − 1/m)^(k·n) ≈ e^(−0,7) ≈ ${num(ceros, 3)}`,
    `# a 1: 1 − ${num(ceros, 3)} = ${num(uno, 3)}`,
    `# las ${k} a la vez: ${num(uno, 3)}^${k} ≈ ${num(uno ** k, 4)}`,
  ];
  return [
    {
      texto: `¿De dónde sale la fórmula? Con ${num(m)} bits, ${k} funciones y ${num(n)} claves. Cada inserción de un bit elige una posición al azar: la probabilidad de no elegir un bit concreto es 1 − 1/${num(m)}.`,
      muestra: muestraDe(f),
      datos: [
        { nombre: "k · n", valor: num(k * n), activa: true },
        { nombre: "no elegir uno", valor: "0,9999" },
      ],
      codigo: lineas(LA_CUENTA, 1),
    },
    {
      texto: `Tras ${num(k * n)} elecciones, un bit sigue a 0 con probabilidad ${num(ceros, 3)}. Algo menos de la mitad. En este filtro real: ${pct(1 - unos)} de los bits a 0.`,
      muestra: muestraDe(f),
      datos: [
        { nombre: "a 0, calculado", valor: pct(ceros), activa: true },
        { nombre: "a 0, contado", valor: pct(1 - unos) },
      ],
      codigo: lineas(LA_CUENTA, 2),
    },
    {
      texto: `Una palabra ausente es como ${k} elecciones al azar. ${casi} logró 6 unos, pero tropezó con un 0: seguro que no.`,
      muestra: muestraDe(f),
      tiradas: tiradasDe(casi),
      datos: [
        { nombre: "cada una cae en 1", valor: num(uno, 3), activa: true },
      ],
      codigo: lineas(LA_CUENTA, 3),
      predice: {
        enunciado: `¿qué probabilidad hay de que las ${k} caigan en 1?`,
        respuesta: "cerca",
        opciones: [
          { valor: "mitad", etiqueta: "Cerca del 50 %" },
          { valor: "cerca", etiqueta: "Cerca del 1 %" },
        ],
        pista: `Multiplica ${num(uno, 3)} por sí mismo ${k} veces.`,
      },
    },
    {
      texto: `${num(uno, 3)}⁷ ≈ ${num(uno ** k, 4)}, un ${pct(uno ** k)}. Contando de verdad: ${num(quiza)} de ${num(fuera.length)} palabras ausentes dijeron quizá, como ${falso}.`,
      muestra: muestraDe(f),
      tiradas: tiradasDe(falso),
      datos: [
        { nombre: "calculado", valor: pct(uno ** k), activa: true },
        { nombre: "medido", valor: pct(quiza / fuera.length) },
      ],
      codigo: lineas(LA_CUENTA, 4),
    },
  ];
}

const TITULO_K = "Falsos positivos (%) con 10 bits por clave";

function graficaK(puntos: readonly PuntoK[], hasta: number) {
  const minimo = Math.min(...puntos.map((p) => p.medida));
  return {
    forma: "linea" as const,
    eje: puntos.map((p) => p.k),
    ejeNombre: "k, funciones hash",
    series: [
      {
        nombre: "Fórmula",
        valores: puntos.map((p) => Math.round(p.formula * 1000) / 10),
      },
      {
        nombre: "El mínimo",
        valores: puntos.map(() => Math.round(minimo * 1000) / 10),
      },
      {
        nombre: "Medido",
        foco: true,
        valores: puntos.map((p, i) =>
          i < hasta ? Math.round(p.medida * 1000) / 10 : null,
        ),
      },
    ],
  };
}

const pasoK = (k: number): Partial<PasoBloom> => {
  const c = medirK();
  const p = c[k - 1]!;
  return {
    medida: graficaK(c, k),
    titulo: TITULO_K,
    muestra: p.muestra,
    datos: [
      { nombre: "k", valor: String(k), activa: true },
      { nombre: "bits a 1", valor: pct(p.unos, 0) },
      { nombre: "medido", valor: pct(p.medida) },
    ],
  };
};

const OPTIMO = [
  "k_óptimo = (m / n) · ln 2",
  "# unos 0,7 por cada bit por clave",
] as const;

export function guionCuantas(): PasoBloom[] {
  const c = medirK();
  const min = c.reduce((a, b) => (b.medida < a.medida ? b : a));
  const optimo = kOptimo(10, 1);
  return [
    {
      ...pasoK(1),
      medida: { ...graficaK(c, 1), hasta: 2 },
      texto:
        "¿Por qué 7 funciones y no 1? Con 10 bits por clave y una sola función, cada palabra enciende un bit. Pocos bits a 1, pero un falso positivo solo necesita acertar una vez.",
      codigo: lineas(OPTIMO),
      predice: {
        enunciado: "si subes de k = 1 a k = 3, ¿qué le pasa al error?",
        respuesta: "baja",
        opciones: [
          { valor: "sube", etiqueta: "Sube: hay más unos" },
          { valor: "baja", etiqueta: "Baja: deben coincidir más" },
        ],
        pista:
          "Se encienden más bits, pero ahora hacen falta 3 aciertos seguidos.",
      },
    },
    {
      ...pasoK(3),
      texto:
        "Baja. Cada función extra obliga a acertar un bit más, y eso pesa más que los bits que enciende.",
      codigo: lineas(OPTIMO),
    },
    {
      ...pasoK(7),
      texto: `Con k = ${optimo} la tira está medio llena: justo la mitad de los bits a 1. Es la señal de un filtro bien ajustado. El mínimo medido cae en k = ${min.k}, con ${pct(min.medida)}.`,
      codigo: lineas(OPTIMO, 0),
    },
    {
      ...pasoK(14),
      medida: { ...graficaK(c, 14), hasta: 14 },
      texto:
        "Pasado el mínimo, las dos fuerzas se cruzan: se encienden tantos bits que coincidir sale fácil.",
      codigo: lineas(OPTIMO),
      predice: {
        enunciado: "¿y con k = 20?",
        respuesta: "peor",
        opciones: [
          { valor: "mejor", etiqueta: "Más funciones, menos error" },
          { valor: "peor", etiqueta: "Peor todavía" },
        ],
        pista: "Mira cuántos bits a 1 quedan.",
      },
    },
    {
      ...pasoK(20),
      texto:
        "Peor, y además cada consulta calcula 20 hashes. Demasiadas funciones también estropean.",
      codigo: lineas(OPTIMO),
      medida: graficaK(c, 20),
    },
    {
      ...pasoK(7),
      texto:
        "Mueve k. Fíjate en el punto donde la curva toca el mínimo y en la tira, medio llena.",
      codigo: lineas(OPTIMO),
      mando: {
        nombre: "k, funciones hash",
        min: 1,
        max: 20,
        salto: 1,
        inicial: 7,
        rotulo: (v) => `k = ${v}`,
        aplicar: pasoK,
      },
    },
  ];
}

export function guionPresupuesto(): PasoBloom[] {
  const filas = medirPresupuesto();
  const REGLA = [
    "bits_por_clave ≈ 1,44 · log₂(1 / p)",
    "k ≈ 0,7 · bits_por_clave",
  ];
  const tabla = {
    columnas: ["Tasa buscada", "Bits por clave", "k", "Medido"],
    filas: filas.map((f) => [
      pct(f.tasa, 1),
      num(f.bits, 1),
      String(f.k),
      pct(f.medida, 2),
    ]),
  };
  const barras = filas.map((f, i) => ({
    nombre: pct(f.tasa, 1),
    valor: f.bits,
    rotulo: `${num(f.bits, 1)} bits`,
    foco: i === 1,
  }));
  return [
    {
      texto:
        "Al revés: fijas la tasa que quieres y sale la memoria. Cada fila es un filtro real, construido y medido.",
      filas: barras,
      titulo: "Bits por clave según la tasa buscada",
      tabla,
      codigo: lineas(REGLA, 0),
      predice: {
        enunciado: "para pasar de 1 % a 0,1 %, ¿cuántos bits más por clave?",
        respuesta: "48",
        opciones: [
          { valor: "48", etiqueta: "Unos 4,8" },
          { valor: "90", etiqueta: "Diez veces más" },
        ],
        pista: "Compara las barras de 10 % y de 1 %.",
      },
    },
    {
      texto: `Cada vez que divides la tasa entre 10, pagas unos ${num(bitsPorClave(0.001) - bitsPorClave(0.01), 1)} bits más por clave. Y mira lo que falta en la tabla: el tamaño de las claves. Da igual que sean enteros o direcciones web de 200 bytes.`,
      filas: barras,
      titulo: "Bits por clave según la tasa buscada",
      tabla,
      codigo: lineas(REGLA, 1),
    },
  ];
}

const DOBLE = [
  "h1 ← hash_1(clave)",
  "h2 ← hash_2(clave)",
  "para cada i en 0..k−1:",
  "    posición ← (h1 + i × h2) mod m",
] as const;

function fotoDoble(
  m: number,
  h1: number,
  h2: number,
  hasta: number,
  palabra: string,
): Foto {
  const c = lugar({ m, k: 1 });
  const pos = Array.from({ length: hasta }, (_, i) => ({
    funcion: i,
    hash: h1 + i * h2,
    destino: (h1 + i * h2) % m,
    rotulo: `i = ${i}`,
    activa: i === hasta - 1,
  }));
  return fotoDe(c, {
    palabra,
    flechas: pos,
    tonos: tonosDe(
      pos.map((p) => p.destino),
      "foco",
    ),
  });
}

export function guionDoble(): PasoBloom[] {
  const palabra = "laura";
  const m = 17;
  const h1 = hashCon(palabra, MULTIPLICADORES[0]);
  const h2 = hashCon(palabra, MULTIPLICADORES[1]);
  const d = medirDoble();
  const c = lugar({ m, k: 4, doble: true });
  const tiros = c.f.tiros(palabra);
  return [
    {
      texto:
        "Calcular 7 hashes por consulta sale caro. El truco se llama doble hash: se calculan dos valores y el resto sale de una suma. Con h1 = 5 y h2 = 3 en 16 bits.",
      foto: fotoDoble(16, 5, 3, 1, "h1 = 5, h2 = 3"),
      codigo: lineas(DOBLE, 3),
      datos: [{ nombre: "i = 0", valor: "5 + 0 × 3 = 5", activa: true }],
    },
    {
      texto:
        "i = 1: 5 + 3 = 8. i = 2: 5 + 6 = 11. Cada posición avanza h2 casillas.",
      foto: fotoDoble(16, 5, 3, 3, "h1 = 5, h2 = 3"),
      codigo: lineas(DOBLE, 3),
      predice: {
        enunciado: "¿qué bit toca con i = 3? Tócalo.",
        respuesta: 14,
        pista: "5 + 3 × 3, y luego el resto entre 16.",
      },
    },
    {
      texto: "5 + 9 = 14. Cuatro posiciones por el precio de dos hashes.",
      foto: fotoDoble(16, 5, 3, 4, "h1 = 5, h2 = 3"),
      codigo: lineas(DOBLE, 3),
    },
    {
      texto: `Con una palabra de verdad: ${palabra} da h1 = ${num(h1)} y h2 = ${num(h2)}. Con el resto de 17 las flechas caen en ${tiros.map((t) => t.posicion).join(", ")}.`,
      foto: fotoDe(c, {
        palabra,
        flechas: tiros.map((t) => ({
          ...flecha(t),
          rotulo: `i = ${t.funcion}`,
        })),
        tonos: Object.fromEntries(
          tiros.map((t) => [t.posicion, "foco" as const]),
        ),
      }),
      codigo: lineas(DOBLE, 3),
      datos: [
        { nombre: "h1", valor: num(h1) },
        { nombre: "h2", valor: num(h2) },
        { nombre: "i = 1", valor: cuentaDe(tiros[1]!, m), activa: true },
      ],
      predice: {
        enunciado: "dos hashes en vez de 7. ¿Cuánto empeora la tasa?",
        respuesta: "poco",
        opciones: [
          { valor: "mucho", etiqueta: "Se dispara" },
          { valor: "poco", etiqueta: "Casi nada" },
        ],
        pista: "Se ha demostrado, y lo vamos a medir.",
      },
    },
    {
      texto: `Las mismas 1.000 claves, 10 bits por clave, 7 posiciones: ${pct(d.separadas, 2)} con funciones separadas y ${pct(d.doble, 2)} con doble hash. Lo harás en el código de la app.`,
      filas: [
        {
          nombre: "7 funciones",
          valor: d.separadas,
          rotulo: pct(d.separadas, 2),
        },
        {
          nombre: "doble hash",
          valor: d.doble,
          rotulo: pct(d.doble, 2),
          foco: true,
        },
      ],
      titulo: "Falsos positivos medidos",
      codigo: lineas(DOBLE),
    },
  ];
}
