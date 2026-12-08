import { medio, minimoQueCumple, suma32 } from "./busqueda-en-orden";
import { mil, type PasoBase } from "./busqueda-tipos";

export const TOPE = 2 ** 31 - 1;
export const PISO = -(2 ** 31);

export const mitad32 = (lo: number, hi: number) =>
  Math.trunc(suma32(lo, hi) / 2);

export const mitadSegura = medio;

export function menorFallo() {
  const t = minimoQueCumple(1, TOPE, (n) => mitad32(n - 1, n) < 0);
  return 1 + t.indice!;
}

export type FaseMedio =
  "anillo" | "cabe" | "suma" | "cruza" | "indice" | "arregla" | "libre";

export interface PasoMedio extends PasoBase {
  fase: FaseMedio;
  lo: number;
  hi: number;
  aguja: number;
  cruzo: boolean;
  suma?: number;
  mid?: number;
  segura?: boolean;
  linea: "fallo" | "segura";
}

export const n = (v: number) => mil(v);

export function guionMedio(): PasoMedio[] {
  const lo = 1_500_000_000;
  const hi = 1_600_000_000;
  const suma = suma32(lo, hi);
  const mid = mitad32(lo, hi);
  const seguro = mitadSegura(lo, hi);
  const chico = { lo: 500_000_000, hi: 900_000_000 };
  const menor = menorFallo();
  const grande = { lo, hi, linea: "fallo" as const };
  return [
    {
      fase: "anillo",
      lo: 0,
      hi: 0,
      aguja: 0,
      cruzo: false,
      linea: "fallo",
      texto: `Hay un error más fino. Un entero de 32 bits guarda su valor en 32 casillas de 0 o 1, así que solo hay 2³² valores, de ${n(PISO)} a ${n(TOPE)}. Son un anillo: después del último viene el primero.`,
    },
    {
      fase: "cabe",
      ...chico,
      aguja: chico.lo + chico.hi,
      cruzo: false,
      suma: chico.lo + chico.hi,
      mid: mitad32(chico.lo, chico.hi),
      linea: "fallo",
      texto: `La forma corta del punto medio es (lo + hi) / 2. Con lo = ${n(chico.lo)} y hi = ${n(chico.hi)} la suma cabe en el lado positivo, y mid sale bien: ${n(mitad32(chico.lo, chico.hi))}.`,
    },
    {
      fase: "suma",
      ...grande,
      aguja: lo,
      cruzo: false,
      texto: `Ahora un array enorme: lo = ${n(lo)} y hi = ${n(hi)}. La aguja está en lo, y va a avanzar hi.`,
    },
    {
      fase: "cruza",
      ...grande,
      aguja: suma,
      cruzo: true,
      suma,
      predice: {
        enunciado: `¿dónde cae lo + hi en el anillo?`,
        respuesta: "negativo",
        opciones: [
          { valor: "positivo", etiqueta: "En 3.100.000.000" },
          { valor: "negativo", etiqueta: "En el lado negativo" },
          { valor: "tope", etiqueta: "Se queda en el tope" },
        ],
        pista: `El mayor valor posible es ${n(TOPE)}, y la suma se pasa.`,
      },
      texto: `La suma real es 3.100.000.000, pero ese número no existe en 32 bits. La aguja cruzó el tope y siguió por el otro lado: ${n(suma)}. Ningún error, ningún aviso.`,
    },
    {
      fase: "indice",
      ...grande,
      aguja: mid,
      cruzo: true,
      suma,
      mid,
      texto: `Dividir entre 2 no lo arregla: mid = ${n(mid)}. Es una posición negativa. En Java el programa se cae con un error; en C lee memoria que no es suya.`,
    },
    {
      fase: "arregla",
      lo,
      hi,
      aguja: seguro,
      cruzo: false,
      suma,
      mid: seguro,
      segura: true,
      linea: "segura",
      texto: `La otra forma: hi − lo = ${n(hi - lo)}, que es una distancia y siempre cabe. Sumar la mitad a lo no pasa de hi: mid = ${n(seguro)}. En matemáticas son iguales; en la máquina, no.`,
    },
    {
      fase: "libre",
      lo: menor - 1,
      hi: menor,
      aguja: suma32(menor - 1, menor),
      cruzo: true,
      suma: suma32(menor - 1, menor),
      mid: mitad32(menor - 1, menor),
      linea: "fallo",
      texto: `Medido: el array más pequeño que la rompe tiene ${n(menor)} valores. Ese límite tardó en llegar. Esta línea estuvo unos nueve años en la biblioteca de Java, hasta 2006. Mueve lo y hi y búscalo tú.`,
    },
  ];
}
