import { buscar, medirBuscar, tiempoDe } from "./crecimiento";
import { mil, opciones } from "./crecimiento-tipos";
import type { Base, Dato } from "./crecimiento-tipos";

export const OBJETIVO = 31;
export const ORDEN_INICIAL = [12, 7, 31, 9, 20, 1, 44, 3];

export interface PasoCasos extends Base {
  orden: readonly number[];
  objetivo: number;
  caso?: string;
  conBarras?: boolean;
  datos: readonly Dato[];
}

const moverA = (orden: readonly number[], v: number, k: number) => {
  const resto = orden.filter((x) => x !== v);
  return [...resto.slice(0, k), v, ...resto.slice(k)];
};

export function guionCasos(): PasoCasos[] {
  const n = ORDEN_INICIAL.length;
  const objetivo = OBJETIVO;
  const mil1 = medirBuscar(1000);
  const b = medirBuscar(n);
  const base = (
    orden: readonly number[],
    x: number,
    extra: Partial<PasoCasos> & { texto: string },
  ): PasoCasos => ({
    orden,
    objetivo: x,
    datos: [
      {
        nombre: "Comparaciones",
        valor: String(buscar(orden, x).comparaciones),
        activa: true,
      },
    ],
    ...extra,
  });
  const inicio = ORDEN_INICIAL;
  const primero = moverA(inicio, objetivo, 0);
  const ultimo = moverA(inicio, objetivo, n - 1);
  return [
    base(inicio, objetivo, {
      datos: [{ nombre: "Comparaciones", valor: "·" }],
      texto:
        "Un mismo programa con el mismo n puede tardar muy distinto según los datos. Buscas el 31 mirando desde el inicio, hasta dar con él.",
    }),
    base(inicio, objetivo, {
      texto: "3: mira el 12, el 7, y da con el 31.",
      predice: {
        enunciado: "¿cuántas comparaciones hace para hallar el 31?",
        respuesta: 3,
        opciones: opciones([1, 3, 8]),
        pista: "Cuenta los valores que mira, incluido el 31.",
      },
    }),
    base(primero, objetivo, {
      caso: "mejor",
      texto: "Si el 31 está primero: 1 comparación. Es el mejor caso.",
    }),
    base(ultimo, objetivo, {
      caso: "peor",
      texto: "Si está último, las mira todas. Es el peor caso.",
    }),
    base(ultimo, 99, {
      caso: "peor",
      texto:
        "Las mismas 8: para saber que no está hay que mirarlas todas. También es el peor caso.",
      predice: {
        enunciado: "y si buscas el 99, que no está, ¿cuántas hace?",
        respuesta: 8,
        opciones: opciones([0, 4, 8]),
        pista: "¿Puede rendirse antes de mirar el último?",
      },
    }),
    base(inicio, objetivo, {
      conBarras: true,
      caso: "promedio",
      datos: [
        { nombre: "Mejor", valor: String(b.mejor) },
        { nombre: "Peor", valor: String(b.peor) },
        {
          nombre: "Promedio",
          valor: b.promedio.toLocaleString("es"),
          activa: true,
        },
      ],
      texto: `Pon el 31 en cada posición y mide: si cualquiera es igual de probable, el caso promedio es ${b.promedio.toLocaleString("es")}.`,
    }),
    base(inicio, objetivo, {
      conBarras: true,
      datos: [
        { nombre: "Mejor con 1000", valor: mil(mil1.mejor) },
        { nombre: "Peor", valor: mil(mil1.peor) },
        {
          nombre: "Promedio",
          valor: mil1.promedio.toLocaleString("es"),
          activa: true,
        },
      ],
      texto:
        "Con 1000 valores: 1, 1000 y 500,5. Son tres entradas distintas, no tres formas de medir lo mismo. Y la O se aplica a cualquiera: el peor caso es O(n), el mejor O(1). Decir «la búsqueda lineal es O(n)» sobreentiende el peor caso.",
    }),
    base(inicio, objetivo, {
      conBarras: true,
      datos: [{ nombre: "Comparaciones", valor: "3" }],
      texto:
        "El array es tuyo. Toca dos casillas para intercambiarlas y mira cuánto trabaja la búsqueda.",
    }),
  ];
}

export const RETOS_CASOS = [
  { id: "mejor", texto: "Consigue el mejor caso." },
  { id: "peor", texto: "Consigue el peor caso." },
  { id: "cinco", texto: "Haz que hallar el 31 cueste exactamente 5." },
] as const;

export const REGLAS_RELOJ = [
  { n: 10, nombre: "10" },
  { n: 1000, nombre: "1000" },
  { n: 1_000_000, nombre: "un millón" },
  { n: 1_000_000_000, nombre: "mil millones" },
];

export function filasReloj(veces: number) {
  return REGLAS_RELOJ.map(({ n, nombre }) => ({
    nombre,
    celdas: [
      tiempoDe(n * Math.log2(n), veces),
      tiempoDe(n * n, veces),
      tiempoDe(2 ** n, veces),
    ],
  }));
}

export interface PasoReloj extends Base {
  veces: number;
  abierto?: boolean;
}

export function guionReloj(): PasoReloj[] {
  const lento = tiempoDe(1e12);
  const rapido = tiempoDe(1e12, 10);
  return [
    {
      veces: 1,
      texto:
        "Para sentir los órdenes de magnitud, supón un millón de pasos por milisegundo. 2ⁿ es lo que cuesta probar todas las combinaciones de n cosas.",
    },
    {
      veces: 1,
      texto: `${rapido}. Más rápido, pero no te salva: lo que hace falta es otra estructura.`,
      predice: {
        enunciado: `con n = 1.000.000, n² tarda ${lento}. Con una máquina diez veces mejor, ¿cuánto tarda?`,
        respuesta: "dos",
        opciones: [
          { valor: "veinte", etiqueta: "20 milisegundos" },
          { valor: "dos", etiqueta: "Unos 2 minutos" },
        ],
        pista: "Diez veces mejor divide el tiempo entre 10, nada más.",
      },
    },
    {
      veces: 10,
      abierto: true,
      texto:
        "Esta tabla es la razón de que una mala estructura no se arregle comprando una máquina más rápida. Cambia la máquina y compáralo.",
    },
  ];
}
