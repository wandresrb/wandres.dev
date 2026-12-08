import { opciones } from "./crecimiento-tipos";
import {
  ajustarExtremos,
  ajustarMinimax,
  ajustarMinimos,
  medir,
  type Recta,
} from "./indices-aprendidos";
import type { PasoR } from "./indices-aprendidos-foto";
import { CLAVES } from "./indices-aprendidos-guiones";
import { conCodigo, lineas, num } from "./persistente-foto";

export { CLAVES };

export interface PasoMano extends PasoR {
  recta?: Recta | undefined;
}

export const RETO_MANO = 2;

const AJUSTAR = [
  "# por los extremos",
  "a ← (n - 1) / (k_últ - k₀)",
  "b ← -a × k₀",
  "# mínimos: menor suma de d²",
  "# minimax: menor d máximo",
];

export function guionMano(): PasoMano[] {
  const extremos = ajustarExtremos(CLAVES);
  const minimos = ajustarMinimos(CLAVES);
  const minimax = ajustarMinimax(CLAVES);
  const e = (r: Recta) => medir(CLAVES, r).e;
  const plana: Recta = { a: 0.04, b: 6 };
  return conCodigo<PasoMano>(
    [
      {
        texto: `Esta recta está mal puesta: error ${e(plana)}. Mueve los dos círculos dorados, con el dedo, el ratón o las flechas. El punto dorado es el peor de todos, y la franja se mide de nuevo en cada movimiento.`,
        recta: plana,
      },
      {
        texto: `Hay varias formas de ajustarla. La más sencilla pasa por el primer punto y el último, ${CLAVES[0]} y ${CLAVES.at(-1)}. Error ${e(extremos)}.`,
        recta: extremos,
        calculo: `a = ${CLAVES.length - 1} / (${CLAVES.at(-1)} − ${CLAVES[0]}) = ${num(extremos.a)}`,
        codigo: lineas(AJUSTAR, [1, 2]),
      },
      {
        texto: `Mínimos cuadrados: la recta con la menor suma de distancias al cuadrado. Mira a todos los puntos, no solo a dos. Error ${e(minimos)}.`,
        predice: {
          enunciado: `por los extremos, el error es ${e(extremos)}. Con mínimos cuadrados, que mira a todos los puntos, ¿cuánto será?`,
          respuesta: e(minimos),
          opciones: opciones(
            [e(minimos), e(extremos), e(extremos) + 2].filter(
              (v, k, a) => a.indexOf(v) === k,
            ),
          ),
          pista:
            "Si mira a todos, los puntos del centro también tiran de ella.",
        },
        recta: minimos,
        codigo: lineas(AJUSTAR, 3),
      },
      {
        texto: `También se puede elegir directamente la recta que hace mínimo el error máximo. Error ${e(minimax)}: la franja más estrecha posible con una sola recta.`,
        recta: minimax,
        codigo: lineas(AJUSTAR, 4),
      },
      {
        texto:
          "La forma de ajustar cambia la anchura de la franja, nada más. Sea cual sea la recta, el error se mide igual, y la búsqueda sigue siendo correcta.",
      },
    ],
    AJUSTAR,
  );
}
