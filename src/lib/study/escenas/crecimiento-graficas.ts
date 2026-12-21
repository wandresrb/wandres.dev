import {
  CLASES,
  costosVector,
  cruceConstantes,
  maximo,
  medirBuscar,
  pasosClase,
  pasosConstantes,
  porPosicion,
  serieClase,
  tresCostos,
  type ClaseId,
} from "./crecimiento";
import { mil, opciones } from "./crecimiento-tipos";
import type { Base, Dato, Linea, Medida, Pregunta } from "./crecimiento-tipos";

export interface PasoGrafica extends Base {
  medida: Medida;
  datos: readonly Dato[];
  codigo: readonly Linea[];
  tabla?: {
    columnas: readonly string[];
    filas: readonly (readonly string[])[];
  };
  mueve?: "curvas" | "constantes";
  visibles?: readonly ClaseId[];
  n?: number;
  foco?: ClaseId;
}

const CODIGO_CLASE: Record<ClaseId, readonly string[]> = {
  uno: ["x ← a[0]"],
  log: ["mientras m > 1:", "    m ← m / 2"],
  lineal: ["para i de 1 a n:", "    paso"],
  nlogn: ["para i de 1 a n:", "    mientras m > 1:", "        m ← m / 2"],
  cuadratica: ["para i de 1 a n:", "    para j de 1 a n:", "        paso"],
};

export const N_MAXIMO = 128;

const nombreClase = (id: ClaseId) =>
  CLASES.find((c) => c.id === id)!.notacion.replace(/^O\((.*)\)$/, "$1");

export function medidaCurvas(
  visibles: readonly ClaseId[],
  foco: ClaseId | undefined,
  n: number,
): Medida {
  return {
    forma: "linea",
    eje: Array.from({ length: n }, (_, k) => k + 1),
    ejeNombre: "n, el tamaño de los datos",
    series: visibles.map((id) => ({
      nombre: nombreClase(id),
      valores: serieClase(id, n),
      ...(id === foco ? { foco: true } : {}),
    })),
  };
}

export const filaClase = (id: ClaseId, n: number) => ({
  pasos: mil(pasosClase(id, n)),
  millon: id === "cuadratica" ? "un billón" : mil(pasosClase(id, 1_000_000)),
});

export function guionCurvas(): PasoGrafica[] {
  const paso = (
    visibles: readonly ClaseId[],
    foco: ClaseId,
    n: number,
    texto: string,
    predice?: Pregunta,
  ): PasoGrafica => ({
    medida: medidaCurvas(visibles, foco, n),
    datos: [],
    codigo: CODIGO_CLASE[foco].map((texto) => ({ texto, activa: true })),
    visibles,
    foco,
    n,
    texto,
    ...(predice ? { predice } : {}),
  });
  const [uno, log, lineal, nlogn, cuadratica] = CLASES.map((c) => c.id) as [
    ClaseId,
    ClaseId,
    ClaseId,
    ClaseId,
    ClaseId,
  ];
  const todas = [uno, log, lineal, nlogn, cuadratica];
  return [
    paso(
      [uno],
      uno,
      16,
      "Cinco bucles reales, cada uno contando sus vueltas para cada n. El primero lee una posición: da igual n, siempre 1. Eso se escribe O(1) y se lee «constante».",
    ),
    paso(
      [uno, log],
      log,
      16,
      "El segundo divide n entre 2 hasta llegar a 1. Ese número de divisiones se llama log₂ n, y por eso se escribe O(log n). Crece tan despacio que un millón se reduce a 1 en unas 20 divisiones.",
    ),
    paso(
      [uno, log],
      log,
      16,
      "Se duplica: si n pasa de 8 a 16, el bucle que recorre todo da el doble de vueltas.",
      {
        enunciado:
          "un bucle recorre n valores. Si n pasa de 8 a 16, ¿cuántas vueltas da?",
        respuesta: 16,
        opciones: opciones([9, 16, 64]),
        pista: "Da una vuelta por valor.",
      },
    ),
    paso(
      [uno, log, lineal],
      lineal,
      16,
      "Ese es O(n), «lineal»: el trabajo crece en proporción a n.",
    ),
    paso(
      [uno, log, lineal, nlogn],
      nlogn,
      32,
      "Por cada valor, divide en mitades: n veces log n, O(n log n). Es lo que cuesta ordenar bien.",
    ),
    paso(
      todas,
      cuadratica,
      32,
      "Un bucle dentro de otro: O(n²). Con n = 32 ya son más de mil pasos, y las otras curvas se ven aplastadas.",
    ),
    paso(
      todas,
      cuadratica,
      32,
      "Cuatro veces: el doble de vueltas de afuera, por el doble de vueltas de adentro.",
      {
        enunciado: "si n se duplica, ¿cuánto crece un O(n²)?",
        respuesta: "cuatro",
        opciones: [
          { valor: "doble", etiqueta: "El doble" },
          { valor: "cuatro", etiqueta: "Cuatro veces" },
          { valor: "ocho", etiqueta: "Ocho veces" },
        ],
        pista: "Prueba con n = 10 y n = 20 en n × n.",
      },
    ),
    {
      ...paso(
        todas,
        cuadratica,
        64,
        "Decir que algo es O(n) significa que su trabajo crece como mucho en proporción a n. Mueve n y toca una fila para seguir esa curva.",
      ),
      mueve: "curvas",
    },
  ];
}

const EJE_CONSTANTES = Array.from({ length: 60 }, (_, k) => (k + 1) * 5);
const SERIE_CONSTANTES = EJE_CONSTANTES.map(pasosConstantes);

export const N_CONSTANTES = EJE_CONSTANTES.at(-1)!;

export function medidaConstantes(hastaN: number): Medida {
  const hasta = EJE_CONSTANTES.filter((n) => n <= hastaN).length;
  return {
    forma: "linea",
    eje: EJE_CONSTANTES,
    ejeNombre: "n, el tamaño de los datos",
    series: [
      {
        nombre: "A: 100 · n",
        valores: SERIE_CONSTANTES.map((s) => s.a),
        foco: true,
      },
      { nombre: "B: n²", valores: SERIE_CONSTANTES.map((s) => s.b) },
    ],
    hasta,
  };
}

const quien = (a: number, b: number) => (a < b ? "A" : b < a ? "B" : "Empatan");

export function datosConstantes(n: number): Dato[] {
  const { a, b } = pasosConstantes(n);
  return [
    { nombre: `A con n = ${mil(n)}`, valor: mil(a), activa: a <= b },
    { nombre: `B con n = ${mil(n)}`, valor: mil(b), activa: b < a },
    { nombre: "Gana", valor: quien(a, b) },
  ];
}

const CODIGO_CONSTANTES: Linea[] = [
  { texto: "# A: 100 pasadas de n pasos" },
  { texto: "para p de 1 a 100:" },
  { texto: "    para i de 1 a n: paso" },
  { texto: "# B: n pasadas de n pasos" },
  { texto: "para i de 1 a n:" },
  { texto: "    para j de 1 a n: paso" },
];

export function guionConstantes(): PasoGrafica[] {
  const cruce = cruceConstantes();
  const base = { codigo: CODIGO_CONSTANTES };
  return [
    {
      ...base,
      medida: medidaConstantes(0),
      datos: datosConstantes(10),
      texto:
        "Dos programas. A hace 100 pasadas sobre n valores. B hace una pasada por cada valor: n × n pasos. A carga con una constante grande, el 100.",
    },
    {
      ...base,
      medida: medidaConstantes(10),
      datos: datosConstantes(10),
      texto: "Gana B: 100 pasos contra 1000. La constante pesa.",
      predice: {
        enunciado: "con n = 10, ¿quién hace menos pasos?",
        respuesta: "B",
        opciones: opciones(["A", "B"]),
        pista: "Calcula 100 × 10 y 10 × 10.",
      },
    },
    {
      ...base,
      medida: medidaConstantes(N_CONSTANTES),
      datos: datosConstantes(1000),
      texto: "Gana A, por diez veces: 100.000 contra un millón.",
      predice: {
        enunciado: "con n = 1000, ¿quién hace menos pasos?",
        respuesta: "A",
        opciones: opciones(["A", "B"]),
        pista: "Calcula 100 × 1000 y 1000 × 1000.",
      },
    },
    {
      ...base,
      medida: medidaConstantes(N_CONSTANTES),
      datos: datosConstantes(cruce),
      texto: `En n = ${cruce} empatan, y de ahí en adelante gana A, cada vez por más. La O describe esa tendencia, y por eso ignora el 100.`,
      predice: {
        enunciado: "¿a partir de qué n gana A para siempre?",
        respuesta: cruce,
        opciones: opciones([10, cruce, 1000]),
        pista: "Se cruzan donde 100 · n = n · n.",
      },
    },
    {
      ...base,
      medida: medidaConstantes(50),
      datos: datosConstantes(50),
      texto:
        "Eso no significa que las constantes no existan. Si tus datos nunca pasan de 50, B es mejor. Y de dos programas O(n), uno puede ser 20 veces más rápido por cómo usa la memoria: lo verás en el tema de localidad. La O es la primera pregunta, no la última.",
    },
    {
      ...base,
      medida: medidaConstantes(N_CONSTANTES),
      datos: datosConstantes(N_CONSTANTES),
      mueve: "constantes",
      texto: "Mueve n y encuentra el cruce tú.",
    },
  ];
}

export function guionCota(): PasoGrafica[] {
  const n = 50;
  const eje = Array.from({ length: n }, (_, k) => k + 1);
  const subiendo = eje.map((v) => v);
  const barajado = eje.map((v) => (v * 37) % 101);
  const medidas = {
    nombre: "Comparaciones medidas",
    valores: eje.map((m) => maximo(subiendo.slice(0, m))),
  };
  const techo = (nombre: string, f: (m: number) => number) => ({
    nombre,
    valores: eje.map(f),
  });
  const log2 = (m: number) => m * Math.log2(m);
  const techoN = techo("techo n", (m) => m);
  const techoLog = techo("techo n log₂ n", (m) => Math.round(log2(m)));
  const techoCuadrado = techo("techo n²", (m) => m * m);
  const piso = techo("piso n / 2", (m) => m / 2);
  const medida = (series: Medida["series"], foco: string): Medida => ({
    forma: "linea",
    eje,
    ejeNombre: "n, el tamaño de los datos",
    series: series.map((s) =>
      s.nombre === foco ? { ...s, foco: true } : { ...s },
    ),
  });
  const veces = {
    subiendo: maximo(subiendo),
    bajando: maximo([...subiendo].reverse()),
    barajado: maximo(barajado),
  };
  const datosBase: Dato[] = [
    { nombre: "Valores subiendo", valor: `${veces.subiendo} comp.` },
    { nombre: "Bajando", valor: `${veces.bajando} comp.` },
    { nombre: "Barajados", valor: `${veces.barajado} comp.` },
  ];
  const datosTecho = (t: string): Dato[] => [
    { nombre: "Hace de verdad", valor: `${veces.subiendo} comp.` },
    { nombre: "Altura del techo en 50", valor: t, activa: true },
  ];
  const codigo: Linea[] = [
    { texto: "función máximo(a):" },
    { texto: "    mayor ← a[0]" },
    { texto: "    para i de 1 a n − 1:" },
    { texto: "        si a[i] > mayor: mayor ← a[i]", activa: true },
  ];
  const b = { codigo };
  const techo282 = String(Math.round(log2(n)));
  const verdadOFalso = [
    { valor: "verdadera", etiqueta: "Verdadera" },
    { valor: "falsa", etiqueta: "Falsa" },
  ];
  return [
    {
      ...b,
      medida: medida([medidas], "Comparaciones medidas"),
      datos: datosBase,
      texto:
        "Buscar el máximo de un array compara cada valor con el mayor visto. Con 50 valores hace 49 comparaciones, sean como sean los datos.",
    },
    {
      ...b,
      medida: medida([medidas, techoN], "techo n"),
      datos: datosTecho("50"),
      texto:
        "La O dice «como mucho». Es una cota superior: un techo que el trabajo nunca pasa. O(n) es este techo, y es el ajustado: informa.",
    },
    {
      ...b,
      medida: medida([medidas, techoN], "techo n"),
      datos: datosTecho("50"),
      texto: `Verdadera, aunque poco útil. El techo n log₂ n está más arriba, pero la curva sigue por debajo. Todo techo por encima es cierto.`,
      predice: {
        enunciado: "la frase «buscar el máximo es O(n log n)» es…",
        respuesta: "verdadera",
        opciones: verdadOFalso,
        pista: "La O solo pide que el trabajo no pase de ese techo. ¿Lo pasa?",
      },
    },
    {
      ...b,
      medida: medida([medidas, techoN, techoLog], "techo n log₂ n"),
      datos: datosTecho(techo282),
      texto: `Falsa: siempre hace 49. ${techo282} es la altura del techo, no trabajo hecho. Confundir las dos cosas es el error más común del tema.`,
      predice: {
        enunciado: `la frase «su peor caso hace unas ${techo282} comparaciones» es…`,
        respuesta: "falsa",
        opciones: verdadOFalso,
        pista: "Un techo dice hasta dónde podría llegar, no hasta dónde llega.",
      },
    },
    {
      ...b,
      medida: medida([medidas, techoN, techoLog, techoCuadrado], "techo n²"),
      datos: datosTecho("2500"),
      texto:
        "Hasta O(n²) es cierto, y dice casi nada. Un caso, en cambio, es una entrada concreta: el peor caso es la entrada que más trabajo da para ese tamaño. Son dos ideas distintas.",
    },
    {
      ...b,
      medida: medida([piso, medidas, techoN], "piso n / 2"),
      datos: [
        { nombre: "Ω", valor: "un piso: al menos tanto", activa: true },
        { nombre: "Θ", valor: "piso y techo a la vez" },
      ],
      texto:
        "Hay otras dos notaciones. Ω es una cota inferior: al menos tanto. Θ es una cota ajustada, por arriba y por abajo. Cuando la gente dice O, suele querer decir Θ del peor caso. Aquí usaremos O con su condición escrita.",
    },
  ];
}

const N_VECTOR = 32;

export function guionPromesas(): PasoGrafica[] {
  const costos = costosVector(N_VECTOR);
  const eje = costos.map((_, k) => k + 1);
  const medida = (hasta: number): Medida => ({
    forma: "barras",
    eje,
    ejeNombre: "llamada a agregar",
    series: [{ nombre: "pasos", valores: costos, foco: true }],
    hasta,
  });
  const datos = (hasta: number): Dato[] => {
    const hechas = costos.slice(0, hasta);
    const total = hechas.reduce((s, v) => s + v, 0);
    return [
      { nombre: "La más cara", valor: `${Math.max(...hechas)} pasos` },
      { nombre: "Total", valor: `${total} pasos` },
      {
        nombre: "Por llamada",
        valor: (total / hasta).toLocaleString("es", {
          maximumFractionDigits: 2,
        }),
        activa: true,
      },
    ];
  };
  const CODIGO_AGREGAR: Linea[] = [
    { texto: "función agregar(v, x):" },
    { texto: "    si v.longitud = v.capacidad:" },
    { texto: "        copiar todo a un bloque del doble", activa: true },
    { texto: "    escribir x al final" },
  ];
  const b = { codigo: CODIGO_AGREGAR };
  const CODIGO_BUSCAR: Linea[] = [
    { texto: "para i de 0 a n − 1:" },
    { texto: "    si a[i] = x: devolver i", activa: true },
    { texto: "devolver nada" },
  ];
  const n = 200;
  const m = medirBuscar(n);
  const primeros = porPosicion(n).slice(0, 20);
  const alInicio = primeros.reduce((s, v) => s + v, 0) / primeros.length;
  const repartos = (hasta: number): Medida => ({
    forma: "barras",
    eje: ["cualquiera", "al final", "al inicio"],
    ejeNombre: "en qué posición suele estar la clave",
    series: [
      {
        nombre: "comparaciones de media",
        valores: [m.promedio, m.peor, alInicio],
        foco: true,
      },
    ],
    hasta,
  });
  const datosReparto: Dato[] = [
    { nombre: "Peor caso, siempre", valor: String(m.peor) },
    { nombre: "n", valor: String(n) },
  ];
  const quePromete = {
    columnas: ["Frase", "Qué promete"],
    filas: [
      ["O(n) en el peor caso", "cada llamada, siempre, con cualquier entrada"],
      [
        "O(1) amortizado",
        "el total de cualquier secuencia, repartido entre sus llamadas",
      ],
      ["O(1) esperado", "el promedio, si se cumple la hipótesis sobre el azar"],
    ],
  };
  return [
    {
      ...b,
      medida: medida(8),
      datos: datos(8),
      texto:
        "Decir «cuesta O(1)» sin más dice poco. Mira un array que al llenarse se cambia por otro del doble, copiando todo. Cada barra es una llamada a agregar. Casi todas valen 1 paso.",
    },
    {
      ...b,
      medida: medida(8),
      datos: datos(8),
      texto: "8 copias y la escritura. Esa llamada suelta es cara.",
      predice: {
        enunciado:
          "tiene 8 valores y capacidad 8. ¿Cuántas copias hace el siguiente agregar?",
        respuesta: 8,
        opciones: opciones([0, 1, 8]),
        pista: "Está lleno: todo debe pasar al bloque nuevo.",
      },
    },
    {
      ...b,
      medida: medida(N_VECTOR),
      datos: datos(N_VECTOR),
      texto:
        "Y luego hay sitio, así que las siguientes no copian nada. Repartido el trabajo total entre todas, cada una paga menos de 3 pasos. Se dice que agregar es O(1) amortizado.",
    },
    {
      ...b,
      medida: medida(N_VECTOR),
      datos: datos(N_VECTOR),
      texto:
        "Amortizado vale para toda secuencia de llamadas, sin suerte de por medio: lo que hay en los valores no cambia nada. Una llamada suelta sí puede ser cara.",
    },
    {
      codigo: CODIGO_BUSCAR,
      medida: repartos(0),
      datos: datosReparto,
      texto: `Otra promesa. Buscas en un array sin ordenar de ${n} valores, y la clave siempre está. Si cualquier posición es igual de probable, hace ${m.promedio.toLocaleString("es")} de media.`,
      predice: {
        enunciado: `si cualquier posición es igual de probable, ¿cuántas comparaciones hace de media?`,
        respuesta: m.promedio,
        opciones: [1, m.promedio, m.peor].map((v) => ({
          valor: v,
          etiqueta: v.toLocaleString("es"),
        })),
        pista: "Le toca entre 1 y 200, y todas pesan igual.",
      },
    },
    {
      codigo: CODIGO_BUSCAR,
      medida: repartos(3),
      datos: datosReparto,
      texto:
        "Esperado vale con una hipótesis sobre el azar. Si la clave está siempre al final, hace 200; si casi siempre está al inicio, pocas. Con otro reparto, otro esperado. El peor caso no cambia.",
    },
    {
      codigo: CODIGO_BUSCAR,
      medida: repartos(3),
      datos: [],
      tabla: quePromete,
      texto:
        "Son tres promesas distintas. Cuando alguien te diga «eso es O(1)», pregunta «¿con qué condición?». Es la costumbre más útil que puedes llevarte de este tema.",
    },
  ];
}

export function guionTres(): PasoGrafica[] {
  const t = tresCostos();
  const eje = t.map((_, k) => `agregar ${k + 1}`);
  const total = t.reduce((s, f) => s + f.copias + f.escrituras, 0);
  const mayor = Math.max(...t.map((f) => f.copias + f.escrituras));
  const medida: Medida = {
    forma: "barras",
    eje,
    ejeNombre: "4 valores con capacidad 4, y 4 más",
    series: [
      { nombre: "copias", valores: t.map((f) => f.copias), foco: true },
      { nombre: "escrituras", valores: t.map((f) => f.escrituras) },
    ],
  };
  const codigo: Linea[] = [
    { texto: "función agregar(v, x):" },
    { texto: "    si está lleno: copiar todo", activa: true },
    { texto: "    escribir x" },
  ];
  const datos: Dato[] = [
    { nombre: "La más cara", valor: `${mayor} pasos` },
    { nombre: "Total", valor: `${total} pasos` },
    { nombre: "Por llamada", valor: `${total / t.length} pasos`, activa: true },
  ];
  const frases = {
    columnas: ["Costo", "Por qué"],
    filas: [
      ["Peor caso de una llamada: O(n)", `la primera copió ${t[0]!.copias}`],
      [
        "Amortizado: O(1)",
        `${total} pasos entre ${t.length} llamadas son ${total / t.length} por llamada, y crece así para cualquier n`,
      ],
      ["Mejor caso de una llamada: O(1)", "las otras tres escribieron y ya"],
    ],
  };
  const dos = [
    { valor: "peor", etiqueta: "Peor caso de una llamada" },
    { valor: "amortizado", etiqueta: "Amortizado" },
  ];
  const b = { medida, datos, codigo, tabla: frases };
  return [
    {
      medida,
      datos: [],
      codigo,
      texto:
        "Un solo ejemplo, los tres costos. Un vector que duplica tiene 4 valores y capacidad 4, y le agregas 4 más.",
    },
    {
      ...b,
      texto: `La primera llamada hizo ${mayor} pasos y las otras 1. Las tres frases son ciertas a la vez, y dicen cosas distintas.`,
    },
    {
      ...b,
      texto:
        "Al audio le importa la llamada más cara: un solo pico y se oye un corte.",
      predice: {
        enunciado:
          "un sistema de audio no puede pasarse de 1 ms en ninguna llamada. ¿Qué frase le importa?",
        respuesta: "peor",
        opciones: dos,
        pista: "Le basta una llamada lenta para fallar.",
      },
    },
    {
      ...b,
      texto:
        "Solo importa el total. Elegir la condición correcta depende del problema, no de la estructura.",
      predice: {
        enunciado:
          "un programa carga un archivo y solo importa cuánto tarda en total. ¿Qué frase le importa?",
        respuesta: "amortizado",
        opciones: dos,
        pista: "Una llamada lenta no importa si las demás compensan.",
      },
    },
  ];
}
