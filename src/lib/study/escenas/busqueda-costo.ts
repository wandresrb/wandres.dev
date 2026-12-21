import { maximoDeVueltas, partir } from "./busqueda-en-orden";
import {
  barajar,
  mil,
  type Dato,
  type Medida,
  type PasoBase,
  type Tabla,
} from "./busqueda-tipos";

export interface PasoMedida extends PasoBase {
  medida: Medida;
  datos: readonly Dato[];
  codigo: readonly { texto: string; activa?: boolean }[];
  tabla?: Tabla;
  mueve?: boolean;
}

const CODIGO_PARTIR = (activa: boolean) => [
  { texto: "quedan ← n" },
  { texto: "vueltas ← 0" },
  { texto: "mientras quedan > 0:" },
  { texto: "    quedan ← quedan / 2", activa },
  { texto: "    vueltas ← vueltas + 1", activa },
];

export function medidaPartir(n: number, hasta?: number): Medida {
  const quedan = partir(n);
  return {
    forma: "barras",
    eje: quedan.map((_, i) => i),
    ejeNombre: "vueltas hechas",
    series: [{ nombre: "Candidatos que quedan", valores: quedan, foco: true }],
    ...(hasta === undefined ? {} : { hasta }),
  };
}

export const datosPartir = (n: number): Dato[] => [
  { nombre: "n", valor: mil(n) },
  {
    nombre: "vueltas como máximo",
    valor: String(maximoDeVueltas(n)),
    activa: true,
  },
];

export function guionCosto(): PasoMedida[] {
  const n = 1_000_000;
  const paso = (
    hasta: number,
    texto: string,
    extra: Partial<PasoMedida> = {},
  ): PasoMedida => ({
    medida: medidaPartir(n, hasta),
    datos: [
      { nombre: "n", valor: mil(n) },
      { nombre: "vueltas", valor: String(hasta - 1), activa: true },
    ],
    codigo: CODIGO_PARTIR(true),
    texto,
    ...extra,
  });
  const fila = (v: number) => [mil(v), String(maximoDeVueltas(v))];
  return [
    paso(
      1,
      "Cada vuelta deja como mucho la mitad. Empieza con un millón de candidatos.",
    ),
    paso(
      2,
      "Una vuelta: quedan 500.000. Medio millón de valores descartados sin mirarlos.",
    ),
    paso(3, "Dos vueltas: 250.000. La mayor parte del trabajo ya se hizo."),
    paso(
      21,
      "De un millón a cero, en 20 vueltas. Las últimas barras ni se ven.",
      {
        predice: {
          enunciado: "¿cuántas vueltas hacen falta para llegar a 0?",
          respuesta: 20,
          opciones: [
            { valor: 20, etiqueta: "20" },
            { valor: 1000, etiqueta: "1.000" },
            { valor: 500_000, etiqueta: "500.000" },
          ],
          pista: "Cuenta los doblajes: 2¹⁰ ya es 1.024, y 2²⁰ pasa del millón.",
        },
      },
    ),
    paso(
      21,
      "Cuántas veces cabe partir n a la mitad tiene nombre: logaritmo en base 2, log₂ n. El máximo es ⌊log₂ n⌋ + 1 vueltas, donde ⌊ ⌋ significa redondear hacia abajo. Se escribe O(log n).",
      {
        tabla: {
          columnas: ["n", "Comparaciones como máximo"],
          filas: [7, 1000, 1_000_000, 1_000_000_000].map(fila),
        },
      },
    ),
    paso(
      21,
      `Medido: un millón da ${maximoDeVueltas(1_000_000)} vueltas y dos millones dan ${maximoDeVueltas(2_000_000)}.`,
      {
        predice: {
          enunciado:
            "duplicas los datos. ¿Cuántas comparaciones más necesitas?",
          respuesta: 1,
          opciones: [
            { valor: 1, etiqueta: "Una" },
            { valor: 20, etiqueta: "Veinte" },
            { valor: "doble", etiqueta: "El doble" },
          ],
          pista: "La primera vuelta deja la mitad: ¿qué problema queda?",
        },
      },
    ),
    paso(
      21,
      "Mueve n. Pasar de mil a un millón de datos añade solo 10 vueltas.",
      {
        mueve: true,
      },
    ),
  ];
}

function recorrerPeor(n: number) {
  let pasos = 0;
  for (let i = 0; i < n; i++) pasos++;
  return pasos;
}

const TAMANOS = Array.from({ length: 11 }, (_, i) => 1000 * 2 ** i);

function medidaLineal(hasta: number, conBinaria: boolean): Medida {
  return {
    forma: "linea",
    eje: TAMANOS.map(mil),
    ejeNombre: "n",
    series: [
      { nombre: "Recorrer", valores: TAMANOS.map(recorrerPeor) },
      ...(conBinaria
        ? [
            {
              nombre: "Binaria",
              valores: TAMANOS.map(maximoDeVueltas),
              foco: true,
            },
          ]
        : []),
    ],
    hasta,
  };
}

const CODIGO_DOS = [
  { texto: "función recorrer(a, x):" },
  { texto: "    para cada v en a:" },
  { texto: "        si v = x: devolver v" },
  { texto: "    devolver nada" },
];

export function guionLineal(): PasoMedida[] {
  const fin = TAMANOS.length;
  const mayor = TAMANOS.at(-1)!;
  const fila = (n: number) => [
    `n = ${mil(n)}`,
    `hasta ${mil(recorrerPeor(n))}`,
    String(maximoDeVueltas(n)),
  ];
  return [
    {
      medida: medidaLineal(fin, false),
      datos: [
        { nombre: "recorrer, n más grande", valor: mil(mayor), activa: true },
      ],
      codigo: CODIGO_DOS,
      texto:
        "Lo contrario: recorrer desde el principio, cuando el valor no está. Una comparación por valor, medida en cada tamaño. Crece en línea recta.",
    },
    {
      medida: medidaLineal(fin, true),
      datos: [
        { nombre: "recorrer", valor: mil(mayor) },
        {
          nombre: "binaria",
          valor: String(maximoDeVueltas(mayor)),
          activa: true,
        },
      ],
      codigo: CODIGO_DOS,
      predice: {
        enunciado: "en esta misma escala, ¿cómo se verá la binaria?",
        respuesta: "piso",
        opciones: [
          { valor: "piso", etiqueta: "Pegada al piso" },
          { valor: "media", etiqueta: "A media altura" },
          { valor: "igual", etiqueta: "Casi igual que recorrer" },
        ],
        pista: `Con ${mil(mayor)} valores hace ${maximoDeVueltas(mayor)} comparaciones.`,
      },
      texto: `La línea dorada es la binaria, y parece cero: ${maximoDeVueltas(mayor)} comparaciones contra ${mil(mayor)}.`,
      tabla: {
        columnas: ["Comparaciones por búsqueda", "Recorrer", "Binaria"],
        filas: [1000, 1_000_000].map(fila),
      },
    },
  ];
}

export function costoOrdenar(n: number) {
  let comparaciones = 0;
  const mezclar = (a: number[]): number[] => {
    if (a.length < 2) return a;
    const m = a.length >> 1;
    const izq = mezclar(a.slice(0, m));
    const der = mezclar(a.slice(m));
    const salida: number[] = [];
    let i = 0;
    let j = 0;
    while (i < izq.length && j < der.length) {
      comparaciones++;
      salida.push(izq[i]! <= der[j]! ? izq[i++]! : der[j++]!);
    }
    while (i < izq.length) salida.push(izq[i++]!);
    while (j < der.length) salida.push(der[j++]!);
    return salida;
  };
  mezclar(barajar(n, 7));
  return comparaciones;
}

export function guionCompensa(): PasoMedida[] {
  const n = 1000;
  const ordenar = costoOrdenar(n);
  const vueltas = maximoDeVueltas(n);
  const busquedas = Array.from({ length: 21 }, (_, k) => k);
  const recorrer = busquedas.map((k) => k * n);
  const conOrden = busquedas.map((k) => ordenar + k * vueltas);
  const cruce = busquedas.find((k) => recorrer[k]! > conOrden[k]!)!;
  const medida = (hasta: number): Medida => ({
    forma: "linea",
    eje: busquedas,
    ejeNombre: "búsquedas hechas",
    series: [
      { nombre: "Recorrer cada vez", valores: recorrer },
      { nombre: "Ordenar y usar binaria", valores: conOrden, foco: true },
    ],
    hasta,
  });
  const datos = (k: number): Dato[] => [
    { nombre: "ordenar 1000 valores", valor: `${mil(ordenar)} comp.` },
    { nombre: "búsquedas", valor: String(k), activa: true },
  ];
  const codigo = [
    { texto: "ordenar(a)         # una vez" },
    { texto: "repetir k veces:" },
    { texto: "    buscar(a, x)   # log n cada una" },
  ];
  const millon = 1_000_000;
  const unos = Math.ceil(
    (millon * Math.log2(millon)) / (millon - maximoDeVueltas(millon)),
  );
  return [
    {
      medida: medida(2),
      datos: datos(1),
      codigo,
      texto: `La binaria exige ordenar antes, y eso cuesta. Medido con un ordenamiento real sobre 1000 valores: ${mil(ordenar)} comparaciones, antes de la primera búsqueda.`,
      predice: {
        enunciado: "si solo vas a buscar una vez, ¿compensa ordenar?",
        respuesta: "no",
        opciones: [
          { valor: "si", etiqueta: "Sí, la binaria siempre gana" },
          { valor: "no", etiqueta: "No, conviene recorrer" },
        ],
        pista: `Recorrer cuesta como mucho ${mil(n)}. Ordenar, ${mil(ordenar)}.`,
      },
    },
    {
      medida: medida(cruce + 1),
      datos: datos(cruce),
      codigo,
      texto: `Cada búsqueda ahorra casi 1000 comparaciones. En la búsqueda ${cruce} se recuperó lo gastado en ordenar.`,
    },
    {
      medida: medida(busquedas.length),
      datos: datos(20),
      codigo,
      texto: `Con un millón de claves, ordenar cuesta unos 20 millones de pasos y cada búsqueda ahorra casi un millón: se recupera en unas ${unos}. Si buscas pocas veces, recorrer es más simple y más barato.`,
    },
  ];
}
