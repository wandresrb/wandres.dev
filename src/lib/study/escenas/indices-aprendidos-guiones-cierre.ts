import { opciones } from "./crecimiento-tipos";
import {
  IndiceRecta,
  bloquesPosibles,
  consultar,
  resumirBloques,
} from "./indices-aprendidos";
import {
  BUSCAR,
  ENTRENAR,
  bytes,
  cuenta,
  dato,
  plano,
  rayoDe,
  type PasoR,
} from "./indices-aprendidos-foto";
import { CLAVES, INDICE } from "./indices-aprendidos-guiones";
import { CORTAS } from "./indices-aprendidos-guiones-rompe";
import {
  EPS_MEDIDA,
  FORMAS,
  TAMANOS,
  barrer,
  deriva,
  estimar,
  type Corrida,
  type Forma,
} from "./indices-aprendidos-medidas";
import { conCodigo, lineas, num } from "./persistente-foto";

const uno = (v: number) => v.toLocaleString("es", { maximumFractionDigits: 1 });

const CODIGO_MEDIR = [
  "para cada tamaño n:",
  "    claves ← generar(forma, n)",
  "    construir los índices",
  "    repetir 2000 consultas:",
  "        contar comparaciones",
];

const nombreForma = (f: Forma) =>
  FORMAS.find((x) => x.valor === f)!.etiqueta.toLowerCase();

export function guionMedida(forma: Forma): PasoR[] {
  const b = barrer()[forma];
  const ultima = b[b.length - 1]!;
  const eje = TAMANOS.map((n) => n.toLocaleString("es"));
  const serie = (
    nombre: string,
    valor: (c: Corrida) => number,
    foco = false,
  ) => ({ nombre, valores: b.map(valor), foco });
  const pasosMedios = {
    forma: "linea" as const,
    eje,
    ejeNombre: "claves en el array",
    series: [
      serie("binaria", (c) => c.binaria.media),
      serie("una recta", (c) => c.recta.media, true),
      serie(`tramos, error ${EPS_MEDIDA}`, (c) => c.porTramos.media),
    ],
  };
  const pie = `Medido aquí mismo: cada índice se construye de verdad y responde 2000 consultas, la mitad de claves que no están.`;
  const correcta = Math.round(ultima.recta.media);
  const cerca = (v: number) => Math.round(v);
  const respuestas = [
    ...new Set([
      correcta,
      cerca(ultima.binaria.media),
      Math.max(1, Math.round(correcta / 2)),
    ]),
  ].sort((x, y) => x - y);
  const ante = b[b.length - 2]!;
  return conCodigo<PasoR>(
    [
      {
        texto: `Claves de forma ${nombreForma(forma)}, de mil a cien mil. La línea dorada es la recta sola, y la de arriba, la búsqueda binaria.`,
        titulo: "Comparaciones de media por consulta",
        medida: { ...pasosMedios, hasta: TAMANOS.length - 1 },
        datos: [
          dato("binaria", uno(ante.binaria.media)),
          dato("recta", uno(ante.recta.media), true),
          dato("tramos", uno(ante.porTramos.media)),
        ],
        pie,
        codigo: lineas(CODIGO_MEDIR, [1, 2]),
      },
      {
        texto: `Con claves de forma ${nombreForma(forma)}, la binaria hace ${uno(ultima.binaria.media)} comparaciones de media a un millón. Con la recta sola, ${uno(ultima.recta.media)}; por tramos, ${uno(ultima.porTramos.media)}.`,
        predice: {
          enunciado: `con un millón de claves de forma ${nombreForma(forma)}, ¿cuántas comparaciones de media crees que hará la recta sola?`,
          respuesta: correcta,
          opciones: opciones(respuestas),
          pista: `Su error medido es ${num(ultima.e)}: la ventana mide unas ${num(2 * ultima.e + 1)} casillas.`,
        },
        titulo: "Comparaciones de media por consulta",
        medida: pasosMedios,
        datos: [
          dato("binaria", uno(ultima.binaria.media)),
          dato("recta", uno(ultima.recta.media), true),
          dato("tramos", uno(ultima.porTramos.media)),
        ],
        pie,
        codigo: lineas(CODIGO_MEDIR, 4),
      },
      {
        texto:
          "Cambia la forma arriba y mira cómo se mueve cada curva. La pregunta importante no es cuántas comparaciones, sino a cuántos sitios lejanos hay que ir: cada línea de caché nueva es un viaje a memoria.",
        titulo: "Líneas de caché distintas tocadas por consulta",
        medida: {
          forma: "linea",
          eje,
          ejeNombre: "claves en el array",
          series: [
            serie("binaria", (c) => c.binaria.lineas),
            serie("una recta", (c) => c.recta.lineas, true),
            serie(`tramos, error ${EPS_MEDIDA}`, (c) => c.porTramos.lineas),
          ],
        },
        datos: [
          dato("binaria", uno(ultima.binaria.lineas)),
          dato("recta", uno(ultima.recta.lineas), true),
          dato("tramos", uno(ultima.porTramos.lineas)),
        ],
        pie: "Una línea de caché son 64 bytes: 8 claves de 8 bytes. Los tramos gastan además una zona para buscar el suyo.",
      },
      {
        texto: `La memoria: a un millón, la recta ocupa ${bytes(ultima.bytes.recta)}, los tramos ${bytes(ultima.bytes.porTramos)} y el árbol ${bytes(ultima.bytes.arbol)}. La binaria no gasta nada más que el array, pero ya viste lo que paga en saltos.`,
        titulo: "Bytes del índice, sin contar el array",
        medida: {
          forma: "barras",
          eje,
          ejeNombre: "claves en el array",
          series: [
            serie("árbol de 100 hijos", (c) => c.bytes.arbol),
            serie(
              `tramos, error ${EPS_MEDIDA}`,
              (c) => c.bytes.porTramos,
              true,
            ),
            serie("una recta", (c) => c.bytes.recta),
          ],
        },
        datos: [
          dato("árbol", bytes(ultima.bytes.arbol)),
          dato("tramos", bytes(ultima.bytes.porTramos), true),
          dato("cuántos", num(ultima.tramos)),
        ],
        pie,
      },
      (() => {
        const e = estimar(1_000_000_000);
        return {
          texto:
            "Con mil millones de claves ya no se corre aquí: son estimaciones del orden de magnitud, y dependen por completo de los datos. Con claves muy irregulares los tramos se multiplican y la ventaja desaparece.",
          tabla: {
            columnas: ["Estructura", "Saltos lejanos", "Memoria del índice"],
            filas: [
              [
                "binaria",
                `unos ${e.saltosBinaria}, hasta que cabe en una línea`,
                "ninguna",
              ],
              [
                "B-tree de 100 hijos",
                `${e.nivelesArbol} nodos`,
                `unos ${num(Math.round(e.copiasArbol / 1_000_000))} millones de claves`,
              ],
              ["modelo con error 32", "1 o 2", "según los tramos: mucho menos"],
            ],
          },
          datos: [dato("claves", "mil millones", true)],
          pie: "Estimación, no medida.",
        };
      })(),
      {
        texto:
          "Fíjate también en el precio de preguntar. Evaluar una recta son una multiplicación y una suma: muy poco. Un modelo complejo, como una red neuronal, tardaría mucho más que los pocos saltos que ahorra. Por eso los índices útiles usan modelos simples.",
        tarjetas: [
          {
            titulo: "Una recta",
            activa: true,
            filas: [
              ["multiplicaciones", "1"],
              ["sumas", "1"],
            ],
          },
          {
            titulo: "Una red neuronal",
            filas: [
              ["multiplicaciones", "miles"],
              ["sumas", "miles"],
            ],
          },
        ],
        calculo: cuenta(INDICE.recta, 146),
      },
    ],
    CODIGO_MEDIR,
  );
}

const CODIGO_DUDAS = [
  "antes de reemplazar un B-tree:",
  "    ¿cuál es el peor caso?",
  "    ¿cambia la distribución?",
  "    ¿hay adversarios?",
  "    ¿cuánto cuesta entrenar?",
];

export function medirDudas() {
  const r = INDICE.recta;
  return {
    deriva: deriva(CLAVES, [1, 2, 3, 4, 5, 6, 7, 9], r).e,
    repartidas: deriva(CLAVES, [30, 90, 130, 200, 250, 300], r).e,
    juntas: deriva(CLAVES, [60, 61, 62, 63, 64, 65], r).e,
  };
}

export function guionAntes(): PasoR[] {
  const curva = CORTAS.exponencial;
  const ic = new IndiceRecta(curva);
  const media =
    ic.medicion.difs.reduce((s, d) => s + Math.abs(d), 0) / curva.length;
  const todos = curva.map((_, i) => i);

  const r = INDICE.recta;
  const nuevas = [1, 2, 3, 4, 5, 6, 7, 9];
  const d = deriva(CLAVES, nuevas, r);

  const repartidas = [30, 90, 130, 200, 250, 300];
  const juntas = [60, 61, 62, 63, 64, 65];
  const eRepartidas = deriva(CLAVES, repartidas, r).e;
  const ataque = deriva(CLAVES, juntas, r);

  return conCodigo<PasoR>(
    [
      {
        texto: `¿Cuál es el peor caso? Aquí la distancia media a la recta es ${uno(media)}, y la peor, ${ic.e}. El promedio puede ser bueno y la cola terrible, y la ventana la fija la cola.`,
        foto: plano(curva, {
          recta: ic.recta,
          franja: ic.e,
          residuos: todos,
          tonos: { [ic.medicion.peor]: "foco" },
        }),
        datos: [dato("media", uno(media)), dato("peor", String(ic.e), true)],
        codigo: lineas(CODIGO_DUDAS, 1),
      },
      {
        texto: `¿Cambia la distribución? Llegan ocho claves pequeñas, de otra fuente de datos. Un modelo viejo pierde precisión en silencio: su error pasa de ${INDICE.e} a ${d.e}.`,
        foto: plano(d.todas, {
          recta: r,
          franja: INDICE.e,
          tonos: Object.fromEntries(
            nuevas.map((k) => [d.todas.indexOf(k), "mal" as const]),
          ),
        }),
        datos: [
          dato("e guardado", String(INDICE.e)),
          dato("e real", String(d.e), true),
        ],
        codigo: lineas(CODIGO_DUDAS, 2),
      },
      {
        texto: `¿Hay adversarios? Quien controla las claves puede degradar el modelo. Seis claves repartidas suben el error a ${eRepartidas}. Las mismas seis, todas en un mismo hueco, a ${ataque.e}.`,
        predice: {
          enunciado: "un atacante mete seis claves. ¿Dónde hacen más daño?",
          respuesta: "juntas",
          opciones: [
            { valor: "repartidas", etiqueta: "Repartidas por todo el rango" },
            { valor: "juntas", etiqueta: "Todas en un mismo hueco" },
          ],
          pista: "Piensa cuánto se separa la posición de la recta en esa zona.",
        },
        foto: plano(ataque.todas, {
          recta: r,
          franja: INDICE.e,
          tonos: Object.fromEntries(
            juntas.map((k) => [ataque.todas.indexOf(k), "mal" as const]),
          ),
        }),
        datos: [
          dato("repartidas", `e = ${eRepartidas}`),
          dato("juntas", `e = ${ataque.e}`, true),
        ],
        codigo: lineas(CODIGO_DUDAS, 3),
      },
      {
        texto: `¿Cuánto cuesta entrenar? Medir el error recorre todas las claves: ${CLAVES.length} aquí, un millón allá. Ese tiempo también es parte del sistema, y se paga en cada reentreno.`,
        foto: plano(CLAVES, {
          recta: r,
          franja: INDICE.e,
          residuos: CLAVES.map((_, i) => i),
        }),
        datos: [
          dato("claves recorridas", String(CLAVES.length), true),
          dato("por reentreno", "todas"),
        ],
        codigo: lineas(CODIGO_DUDAS, 4),
      },
      {
        texto:
          "Un B-tree tiene peor caso garantizado y décadas de uso. Un índice aprendido sin una cota de error comprobada no es un reemplazo: es una apuesta. El resultado publicado fue llamativo, y trabajos posteriores mostraron que, bien ajustados, los árboles clásicos se quedan mucho más cerca.",
        tabla: {
          columnas: ["Pregunta", "Por qué"],
          filas: [
            [
              "¿Cuál es el peor caso?",
              "el promedio puede ser bueno y la cola terrible",
            ],
            [
              "¿Cambia la distribución?",
              "un modelo viejo pierde precisión en silencio",
            ],
            [
              "¿Hay adversarios?",
              "quien controla las claves puede degradar el modelo",
            ],
            [
              "¿Cuánto cuesta entrenar?",
              "ese tiempo también es parte del sistema",
            ],
          ],
        },
      },
    ],
    CODIGO_DUDAS,
  );
}

const CODIGO_BLOQUES = [
  "para cada bloque:",
  "    si x < mínimo o x > máximo:",
  "        saltar el bloque",
  "    si no: leerlo",
];

export function guionHoy(): PasoR[] {
  const x = 180;
  const bloques = resumirBloques(CLAVES, 6);
  const posibles = bloquesPosibles(bloques, x);
  const foco = new Set(posibles.map((b) => b.desde));
  const cajas = bloques.map((b) => ({
    ...b,
    tono: foco.has(b.desde) ? ("foco" as const) : ("tenue" as const),
  }));
  const hallada = CLAVES.indexOf(x);
  return conCodigo<PasoR>(
    [
      {
        texto:
          "La idea hoy es más útil como principio que como reemplazo. Los archivos de datos para análisis parten las filas en bloques y guardan de cada uno su mínimo y su máximo.",
        foto: plano(CLAVES, { cajas: bloques }),
        datos: [
          dato("bloques", String(bloques.length)),
          dato("por bloque", "2 números", true),
        ],
      },
      {
        texto: `Dos números por bloque ya son un modelo pequeño. Para buscar ${x} solo hay que abrir ${posibles.length} de ${bloques.length} bloques; los demás se saltan sin leerlos.`,
        foto: plano(CLAVES, {
          cajas,
          rayo: { clave: x, altura: hallada },
          ventana: [posibles[0]!.desde, posibles.at(-1)!.hasta],
          tonos: { [hallada]: "hallado" },
        }),
        datos: [
          dato("bloques abiertos", String(posibles.length), true),
          dato("saltados", String(bloques.length - posibles.length)),
        ],
        codigo: lineas(CODIGO_BLOQUES, [1, 2]),
      },
      {
        texto:
          "Los sistemas experimentales usan modelos en bloques de solo lectura. Pero en bases de datos de propósito general el B-tree sigue siendo la opción por defecto, por su peor caso, por las escrituras y por lo probado que está.",
        tabla: {
          columnas: ["Dónde", "Qué se usa", "Por qué"],
          filas: [
            [
              "Archivos de análisis",
              "mínimo y máximo por bloque",
              "datos que no cambian",
            ],
            [
              "Bloques de solo lectura",
              "modelos, en sistemas experimentales",
              "se entrena una vez",
            ],
            [
              "Base de datos general",
              "B-tree",
              "peor caso, escrituras, probado",
            ],
          ],
        },
      },
    ],
    CODIGO_BLOQUES,
  );
}

export function guionLlevar(): PasoR[] {
  const r = INDICE.recta;
  const x = 262;
  const q = consultar(CLAVES, r, INDICE.e, x);
  return conCodigo<PasoR>(
    [
      {
        texto:
          "Un índice es una función de la clave a la posición. Si los datos tienen forma, una recta puede acercarse mucho.",
        foto: plano(CLAVES, { recta: r, escalera: true }),
        codigo: lineas(BUSCAR, 1),
      },
      {
        texto:
          "El error máximo, medido al entrenar, convierte esa aproximación en una búsqueda correcta dentro de una ventana. El modelo decide cuánto se tarda, nunca si la respuesta es correcta.",
        foto: plano(CLAVES, {
          recta: r,
          franja: INDICE.e,
          rayo: rayoDe(q),
          ventana: [q.lo, q.hi],
          tonos: { [q.pos!]: "hallado" },
        }),
        codigo: lineas(BUSCAR, [2, 3, 4]),
      },
      {
        texto:
          "Todo se paga con valores atípicos, con inserciones y con trabajo de reentrenamiento. Si conoces la forma de tus datos, puedes aprovecharla. Mide el peor caso con tus datos antes de cambiar nada.",
        foto: plano(
          CORTAS.hueco,
          (() => {
            const i = new IndiceRecta(CORTAS.hueco);
            return { recta: i.recta, franja: i.e };
          })(),
        ),
        codigo: lineas(ENTRENAR, 5),
      },
    ],
    BUSCAR,
  );
}
