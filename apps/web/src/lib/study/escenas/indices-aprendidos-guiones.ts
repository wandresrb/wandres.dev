import { opciones } from "./crecimiento-tipos";
import {
  IndiceRecta,
  ajustarExtremos,
  binaria,
  consultar,
  contarArbol,
  evaluar,
  medir,
  predecir,
  type Recta,
} from "./indices-aprendidos";
import {
  BUSCAR,
  ENTRENAR,
  bytes,
  cuenta,
  dato,
  firmado,
  formula,
  pasosMiradas,
  plano,
  rayoDe,
  type FotoR,
  type PasoR,
} from "./indices-aprendidos-foto";
import { conCodigo, lineas, num } from "./persistente-foto";

export const CLAVES = [
  8, 15, 21, 34, 40, 47, 52, 75, 98, 121, 139, 146, 153, 160, 171, 180, 187,
  214, 241, 262, 279, 288, 296, 310,
];
export const INDICE = new IndiceRecta(CLAVES);
const R = INDICE.recta;
const E = INDICE.e;
const N = CLAVES.length;

const FUNCION = ["índice(clave) → posición"];

export function guionProblema(): PasoR[] {
  const uno = Array.from({ length: 10 }, (_, k) => k + 1);
  const diez = uno.map((k) => k * 10);
  const raro = [3, 7, 8, 40, 41];
  const recta1: Recta = { a: 1, b: -1 };
  const recta2: Recta = { a: 0.1, b: -1 };
  const formulaDe = (v: string) => [dato("posición de la clave k", v, true)];
  return conCodigo<PasoR>(
    [
      {
        texto:
          "Un array guarda los enteros del 1 al 10, en orden. Cada casilla tiene su posición, y se cuenta desde 0.",
        foto: plano(uno, { sinGrafica: true, tocables: true }),
        datos: formulaDe("?"),
      },
      {
        texto:
          "Sale sin buscar: el 7 está en la posición 6. Una clave k está en la posición k − 1.",
        predice: {
          enunciado: "¿dónde está la clave 7? Toca su casilla.",
          respuesta: 6,
          pista: "Cuenta desde 0: el 1 está en la posición 0.",
        },
        foto: plano(uno, { sinGrafica: true, tonos: { 6: "hallado" } }),
        datos: formulaDe("k − 1"),
        calculo: "posición = 7 − 1 = 6",
      },
      {
        texto:
          "Dibuja cada clave contra su posición: salen en fila. Con los enteros del 1 a mil millones sería igual, una resta y ya. Ningún árbol. Sabes dónde está cada clave porque conoces la forma de los datos.",
        foto: plano(uno, { recta: recta1 }),
        datos: formulaDe("k − 1"),
      },
      {
        texto: "Otro array: ahora las claves van de 10 en 10.",
        foto: plano(diez, { sinGrafica: true, tocables: true }),
        datos: formulaDe("?"),
      },
      {
        texto: "De diez en diez: una división en vez de una resta.",
        predice: {
          enunciado: "¿dónde está el 70? Toca su casilla.",
          respuesta: 6,
          pista:
            "El 10 está en la 0, el 20 en la 1. ¿Cuántos saltos de 10 hay hasta el 70?",
        },
        foto: plano(diez, { recta: recta2, tonos: { 6: "hallado" } }),
        datos: formulaDe("k/10 − 1"),
        calculo: "posición = 70 / 10 − 1 = 6",
      },
      {
        texto:
          "Mira estas otras: 3, 7, 8, 40, 41. No hay resta ni división que las describa. Parece que aquí sí hace falta un árbol.",
        foto: plano(raro),
        datos: formulaDe("ninguna obvia"),
      },
      {
        texto:
          "Un B-tree no mira la forma de los datos, y por eso le sirve cualquiera. Pero lo paga: con 10, 20, 30 gasta memoria y lecturas en descubrir lo que una división dice en un paso.",
        foto: plano(raro),
        datos: formulaDe("ninguna obvia"),
      },
      {
        texto:
          "Esta clase responde cuánto se puede ahorrar cuando los datos tienen una forma que se puede aprovechar.",
        foto: plano(diez, { recta: recta2 }),
        datos: formulaDe("k/10 − 1"),
      },
    ],
    FUNCION,
  );
}

export function guionFuncion(): PasoR[] {
  const x = 146;
  const pos = CLAVES.indexOf(x);
  const ausente = 100;
  const menores = CLAVES.filter((k) => k < ausente).length;
  const base = (extra: Partial<FotoR>) => plano(CLAVES, extra);
  return conCodigo<PasoR>(
    [
      {
        texto:
          "Mira un B-tree desde fuera. Por dentro baja por nodos, pero le das una clave y te devuelve una posición. Eso es una función.",
        foto: base({
          visibles: 0,
          rayo: { clave: x, altura: pos, p: pos },
          tonos: { [pos]: "hallado" },
        }),
        datos: [dato("clave", num(x)), dato("posición", String(pos), true)],
        codigo: lineas(FUNCION, 0),
      },
      {
        texto:
          "Dibuja esa función. Cada clave es un punto: su valor lo pone a lo ancho y su posición, a lo alto.",
        foto: base({ visibles: 8 }),
        datos: [dato("claves puestas", "8")],
      },
      {
        texto:
          "Con todas, sale una curva que siempre sube, porque el array está ordenado.",
        foto: base({}),
        datos: [dato("claves puestas", String(N))],
      },
      {
        texto: `Une los puntos. La línea va plana mientras no hay claves y sube un escalón en cada una. Lo que marca su altura es cuántas claves quedan por debajo. Para el 100 son ${menores}.`,
        predice: {
          enunciado: `el 100 no está en el array. ¿Cuántas claves son menores que 100?`,
          respuesta: menores,
          opciones: opciones([menores - 2, menores, menores + 2]),
          pista: "Cuéntalas en el array: 8, 15, 21…",
        },
        foto: base({
          escalera: true,
          rayo: { clave: ausente, altura: menores, p: menores },
        }),
        datos: [
          dato("clave", "100"),
          dato("menores que ella", String(menores), true),
        ],
      },
      {
        texto:
          "En un array ordenado, la posición de una clave es justo eso: cuántas claves son menores que ella.",
        foto: base({ escalera: true, tonos: { 8: "foco", 9: "foco" } }),
        datos: [dato("posición", "claves menores", true)],
      },
      {
        texto:
          "Si divides esa altura entre el total de claves, tienes qué fracción de los datos queda por debajo. Esa curva se llama función de distribución acumulada.",
        foto: base({ escalera: true }),
        datos: [dato("función de distribución", "posición / n", true)],
      },
    ],
    FUNCION,
  );
}

export function guionModelo(): PasoR[] {
  const x = 171;
  const real = CLAVES.indexOf(x);
  const p = predecir(R, x, N);
  const buena = 146;
  const conRecta = (extra: Partial<FotoR>) =>
    plano(CLAVES, { recta: R, ...extra });
  const estacion = [
    dato("pendiente a", num(R.a), true),
    dato("corte b", num(R.b), true),
  ];
  return conCodigo<PasoR>(
    [
      {
        texto:
          "Un B-tree guarda esa escalera entera, en nodos. Pero mírala de lejos: casi es una recta.",
        foto: plano(CLAVES, { escalera: true }),
        datos: [dato("guardado", "toda la escalera")],
      },
      {
        texto:
          "Una recta se describe con dos números: la pendiente a, cuánto sube por cada unidad de clave, y el corte b. Con ellos das una clave y sale una posición.",
        foto: conRecta({ escalera: true }),
        datos: estacion,
        calculo: formula(R),
        codigo: lineas(BUSCAR, 1),
      },
      {
        texto:
          "Esa es la idea de un índice aprendido (Kraska y otros, 2018): en vez de guardar la escalera, ajustar un modelo que la imite. Aquí el modelo es esta recta, ajustada a estas claves.",
        foto: conRecta({}),
        datos: estacion,
        calculo: formula(R),
      },
      {
        texto: `Pregúntale por el ${buena}: dice ${num(evaluar(R, buena))}, que redondeado es ${predecir(R, buena, N)}. Y el ${buena} está justo ahí.`,
        foto: conRecta({
          rayo: {
            clave: buena,
            altura: evaluar(R, buena),
            p: predecir(R, buena, N),
          },
          tonos: { [CLAVES.indexOf(buena)]: "hallado" },
        }),
        datos: estacion,
        calculo: `${cuenta(R, buena)} → ${predecir(R, buena, N)}`,
        codigo: lineas(BUSCAR, 1),
      },
      {
        texto: `La recta dice ${p}, pero el ${x} está en la ${real}. Se equivoca por ${Math.abs(p - real)}.`,
        predice: {
          enunciado: `¿qué posición predice la recta para ${x}? Haz la cuenta.`,
          respuesta: p,
          opciones: opciones([p - 1, p, p + 1, p + 2]),
          pista: `Multiplica ${num(R.a)} por ${x}, suma ${num(R.b)} y redondea.`,
        },
        foto: conRecta({
          rayo: { clave: x, altura: evaluar(R, x), p },
          residuos: [real],
          tonos: { [real]: "foco" },
        }),
        datos: [
          dato("predice", String(p)),
          dato("está en", String(real), true),
        ],
        calculo: `${cuenta(R, x)} → ${p}`,
        codigo: lineas(BUSCAR, 1),
      },
      {
        texto:
          "La recta no acierta del todo, y una predicción sola no sirve: si buscas justo ahí, dirías que el 171 no está. Hace falta algo más.",
        foto: conRecta({ tonos: { [real]: "mal", [p]: "mal" } }),
        datos: [
          dato("predice", String(p)),
          dato("está en", String(real), true),
        ],
      },
    ],
    BUSCAR,
  );
}

export function guionGarantia(): PasoR[] {
  const { difs, e, peor } = INDICE.medicion;
  const paso = (i: number, maximo: number): PasoR => ({
    texto:
      i === 0
        ? `Al entrenar se recorren todas las claves. Para cada una se compara lo que predice la recta con su posición real. La primera, ${CLAVES[0]}, queda a ${Math.abs(difs[0]!)}.`
        : `La clave ${CLAVES[i]}: predice ${predecir(R, CLAVES[i]!, N)}, está en la ${i}. Distancia ${Math.abs(difs[i]!)}.`,
    foto: plano(CLAVES, {
      recta: R,
      residuos: [i],
      tonos: { [i]: "foco" },
    }),
    datos: [
      dato("clave", num(CLAVES[i]!)),
      dato("distancia", String(Math.abs(difs[i]!))),
      dato("e, la mayor", String(maximo), true),
    ],
    codigo: lineas(ENTRENAR, [3, 4, 5]),
  });
  const hasta = (i: number) => Math.max(...difs.slice(0, i + 1).map(Math.abs));
  const todas = CLAVES.map((_, i) => i);
  const mala: Recta = { a: 0, b: 12 };
  const eMala = medir(CLAVES, mala).e;
  return conCodigo<PasoR>(
    [
      paso(0, hasta(0)),
      paso(1, hasta(1)),
      paso(5, hasta(5)),
      {
        texto: `Lo mismo con las ${N} claves. La peor es la ${num(CLAVES[peor]!)}, a distancia ${e}. Ese número es el error máximo, e.`,
        foto: plano(CLAVES, {
          recta: R,
          residuos: todas,
          tonos: { [peor]: "foco" },
        }),
        datos: [
          dato("claves medidas", String(N)),
          dato("e, la mayor", String(e), true),
        ],
        codigo: lineas(ENTRENAR, 6),
      },
      {
        texto: `Pinta una franja de ${e} posiciones hacia arriba y ${e} hacia abajo de la recta.`,
        predice: {
          enunciado: "¿puede quedar alguna clave del array fuera de la franja?",
          respuesta: "no",
          opciones: [
            { valor: "si", etiqueta: "Sí, alguna rara" },
            { valor: "no", etiqueta: "No, ninguna" },
            { valor: "depende", etiqueta: "Depende de la recta" },
          ],
          pista: "e es la mayor distancia medida sobre todas las claves.",
        },
        foto: plano(CLAVES, { recta: R, franja: e }),
        datos: [dato("e", String(e), true)],
        calculo: "| predicción(clave) − posición real | ≤ e",
      },
      {
        texto: `Ninguna. Se midieron todas, así que toda clave del array está a ${e} o menos. No es estadística: es un hecho comprobado sobre estos datos.`,
        foto: plano(CLAVES, { recta: R, franja: e }),
        datos: [dato("e", String(e), true)],
        calculo: "| predicción(clave) − posición real | ≤ e",
      },
      {
        texto: `Prueba con un modelo pésimo: una recta plana que dice 12 para todo. Su error medido es ${eMala}, la franja cubre casi todo. Es lenta, pero correcta: sigue sin dejar ninguna clave fuera.`,
        foto: plano(CLAVES, { recta: mala, franja: eMala }),
        datos: [
          dato("pendiente", "0"),
          dato("e", String(eMala), true),
          dato("correcto", "sí"),
        ],
      },
      {
        texto:
          "El modelo decide la velocidad. El error máximo garantiza la corrección. Y esa garantía vale para las claves que estaban al entrenar: si después llegan otras, deja de valer.",
        foto: plano(CLAVES, { recta: R, franja: e }),
        datos: [dato("modelo", "velocidad"), dato("error", "corrección", true)],
      },
    ],
    ENTRENAR,
  );
}

function contador(pasos: number, ventana: number, enteras: number | string) {
  return [
    dato("ventana", String(ventana)),
    dato("pasos", String(pasos), true),
    dato("binaria", String(enteras)),
  ];
}

export function guionUltima(): PasoR[] {
  const x = 262;
  const c = consultar(CLAVES, R, E, x);
  const entera = binaria(CLAVES, x);
  const tam = c.hi - c.lo + 1;
  const tope = Math.floor(Math.log2(tam)) + 1;
  const topeN = Math.floor(Math.log2(N)) + 1;
  const base = plano(CLAVES, {
    recta: R,
    franja: E,
    rayo: rayoDe(c),
    ventana: [c.lo, c.hi],
  });
  const ausente = consultar(CLAVES, R, E, 100);
  const baseAusente = plano(CLAVES, {
    recta: R,
    franja: E,
    rayo: rayoDe(ausente),
    ventana: [ausente.lo, ausente.hi],
  });
  const miradas = pasosMiradas(c, base, (k) => contador(k, tam, "?"));
  const fin = entera.miradas.length;
  return conCodigo<PasoR>(
    [
      {
        texto: `Busca el ${x}. Primero la cuenta: la recta da ${num(c.exacta)}, o sea, posición ${c.p}.`,
        foto: plano(CLAVES, {
          recta: R,
          franja: E,
          rayo: rayoDe(c),
        }),
        datos: contador(0, tam, "?"),
        calculo: `p = ${cuenta(R, x)} → ${c.p}`,
        codigo: lineas(BUSCAR, 1),
      },
      {
        texto: `Como el error máximo es ${E}, si el ${x} existe está entre ${c.p} − ${E} y ${c.p} + ${E}. La franja cae sobre esas ${tam} casillas, y el resto del array ni se abre.`,
        foto: base,
        datos: contador(0, tam, "?"),
        calculo: `ventana = [${c.lo}, ${c.hi}]`,
        codigo: lineas(BUSCAR, [2, 3]),
      },
      {
        ...miradas[0]!,
        predice: {
          enunciado: `dentro de la ventana se hace búsqueda binaria: se mira la casilla del medio y se descarta la mitad. Con ${tam} casillas, ¿cuántas miradas hacen falta como mucho?`,
          respuesta: tope,
          opciones: opciones([1, tope, tam]),
          pista: `Cada mirada deja la mitad. ${tam}, luego ${Math.floor(tam / 2)}, luego…`,
        },
      },
      ...miradas.slice(1),
      {
        texto: `${c.miradas.length} pasos dentro de la ventana. Una búsqueda binaria sobre todo el array, para la misma clave, necesita ${fin}: puede llegar a ${topeN} con ${N} claves.`,
        foto: {
          ...base,
          mid: undefined,
          vivas: undefined,
          tonos: { [c.pos!]: "hallado" },
        },
        datos: contador(c.miradas.length, tam, fin),
      },
      {
        texto: `¿Y si la clave no está? Busca el 100. La recta da ${ausente.p} y la ventana es de la ${ausente.lo} a la ${ausente.hi}.`,
        foto: baseAusente,
        datos: contador(0, ausente.hi - ausente.lo + 1, "?"),
        calculo: `p = ${cuenta(R, 100)} → ${ausente.p}`,
        codigo: lineas(BUSCAR, [1, 2, 3]),
      },
      ...pasosMiradas(ausente, baseAusente, (k) =>
        contador(
          k,
          ausente.hi - ausente.lo + 1,
          binaria(CLAVES, 100).miradas.length,
        ),
      ),
      {
        texto: `No quedan casillas: el 100 no está. Es seguro: el array está ordenado y la recta siempre sube, así que si el 100 estuviera, estaría entre el 98 y el 121, y la ventana llega hasta ellos.`,
        foto: {
          ...baseAusente,
          mid: undefined,
          vivas: undefined,
          tonos: { 8: "foco", 9: "foco" },
        },
        datos: contador(
          ausente.miradas.length,
          ausente.hi - ausente.lo + 1,
          binaria(CLAVES, 100).miradas.length,
        ),
      },
    ],
    BUSCAR,
  );
}

export function guionEjemplo(): PasoR[] {
  const c = [10, 20, 30, 41, 50, 60, 70, 80];
  const r: Recta = { a: 0.1, b: -1 };
  const { e } = medir(c, r);
  const q = consultar(c, r, e, 50);
  const paso = (x: number, texto: string): PasoR => ({
    texto,
    foto: plano(c, {
      recta: r,
      rayo: { clave: x, altura: evaluar(r, x), p: predecir(r, x, 8) },
      tonos: { [c.indexOf(x)]: "hallado" },
    }),
    datos: [dato("pendiente a", "0,1"), dato("corte b", "−1")],
    calculo: `${cuenta(r, x)} → ${predecir(r, x, 8)}`,
    codigo: lineas(BUSCAR, 1),
  });
  return conCodigo<PasoR>(
    [
      {
        texto:
          "Con números de verdad. Ocho claves casi de diez en diez: solo el 41 se sale un poco. Una recta con pendiente 0,1 y corte −1.",
        foto: plano(c, { recta: r }),
        datos: [dato("pendiente a", "0,1"), dato("corte b", "−1")],
        calculo: "posición ≈ 0,1 · clave − 1",
      },
      paso(41, "La clave 41: da 3,1, o sea 3. Acierta."),
      paso(80, "La clave 80: da 7. Acierta."),
      {
        texto: `Medido con las ocho, todas redondean a su sitio: el error máximo es ${e}.`,
        foto: plano(c, { recta: r, franja: e, residuos: c.map((_, i) => i) }),
        datos: [dato("e", String(e), true)],
      },
      {
        texto: `Buscar 50: da ${q.p}, la ventana es esa sola casilla y aparece en ${q.miradas.length} comparación. Una binaria normal baja unos log₂ 8 = 3 niveles. Aquí, una multiplicación y un trozo diminuto.`,
        predice: {
          enunciado: "¿cuántas comparaciones hacen falta para buscar 50?",
          respuesta: q.miradas.length,
          opciones: opciones([1, 2, 3]),
          pista: "El error máximo es 0: la ventana es una sola casilla.",
        },
        foto: plano(c, {
          recta: r,
          franja: e,
          rayo: rayoDe(q),
          ventana: [q.lo, q.hi],
          tonos: { [q.pos!]: "hallado" },
        }),
        datos: [
          dato("con la recta", String(q.miradas.length), true),
          dato("binaria", String(binaria(c, 50).miradas.length)),
        ],
        calculo: `${cuenta(r, 50)} → ${q.p}`,
      },
    ],
    BUSCAR,
  );
}

export function guionSucio(): PasoR[] {
  const c = [12, 19, 33, 41, 58, 62, 80, 96];
  const r = ajustarExtremos(c);
  const { difs, e } = medir(c, r);
  const fila = (i: number): string[] => [
    String(i),
    String(c[i]),
    num(evaluar(r, c[i]!)),
    String(predecir(r, c[i]!, 8)),
    String(Math.abs(difs[i]!)),
  ];
  const q62 = consultar(c, r, e, 62);
  const q50 = consultar(c, r, e, 50);
  const con = (extra: Partial<FotoR>) => plano(c, { recta: r, ...extra });
  const base62 = con({
    franja: e,
    rayo: rayoDe(q62),
    ventana: [q62.lo, q62.hi],
  });
  const base50 = con({
    franja: e,
    rayo: rayoDe(q50),
    ventana: [q50.lo, q50.hi],
  });
  const pasosDe = (k: number) => [dato("comparaciones", String(k), true)];
  return conCodigo<PasoR>(
    [
      {
        texto: `Estas claves no van de diez en diez. Traza la recta por los extremos, del 12 al 96: a = 7 / 84 ≈ ${num(r.a)} y b = −${num(r.a)} · 12 = ${firmado(r.b)}.`,
        foto: con({ tonos: { 0: "foco", 7: "foco" } }),
        datos: [dato("a", num(r.a), true), dato("b", firmado(r.b), true)],
        calculo: "a = (n − 1) / (k_últ − k₀)",
      },
      {
        texto:
          "Mide cada clave. El 41 da 2,42, se redondea a 2, y está en la 3: distancia 1.",
        foto: con({ residuos: [3], tonos: { 3: "foco" } }),
        datos: [dato("clave", "41"), dato("distancia", "1", true)],
        calculo: cuenta(r, 41),
        codigo: lineas(ENTRENAR, 4),
      },
      {
        texto:
          "El 62 da 4,17, se redondea a 4, y está en la 5: otra distancia de 1.",
        foto: con({ residuos: [3, 5], tonos: { 5: "foco" } }),
        datos: [dato("clave", "62"), dato("distancia", "1", true)],
        calculo: cuenta(r, 62),
        codigo: lineas(ENTRENAR, 4),
      },
      {
        texto: `Las ocho, en una tabla. La mayor diferencia es ${e}: ese es el error máximo.`,
        tabla: {
          columnas: ["Pos.", "Clave", "a·k + b", "Redond.", "Dif."],
          filas: c.map((_, i) => fila(i)),
        },
        datos: [dato("e", String(e), true)],
        codigo: lineas(ENTRENAR, 6),
      },
      {
        texto: `Buscar 62: da ${num(q62.exacta)}, redondeado ${q62.p}. La ventana es de la ${q62.lo} a la ${q62.hi}.`,
        foto: base62,
        datos: pasosDe(0),
        calculo: `${cuenta(r, 62)} → ${q62.p}`,
        codigo: lineas(BUSCAR, [1, 2, 3]),
      },
      ...pasosMiradas(q62, base62, pasosDe),
      {
        texto: `Buscar 50, que no está: da ${num(q50.exacta)}, redondeado ${q50.p}. Ventana de la ${q50.lo} a la ${q50.hi}.`,
        foto: base50,
        datos: pasosDe(0),
        calculo: `${cuenta(r, 50)} → ${q50.p}`,
        codigo: lineas(BUSCAR, [1, 2, 3]),
      },
      ...pasosMiradas(q50, base50, pasosDe),
      {
        texto:
          "No quedan posiciones. Si 50 estuviera, estaría entre el 41 y el 58, y esas dos caen en la ventana. La respuesta «no está» es segura.",
        foto: {
          ...base50,
          mid: undefined,
          vivas: undefined,
          tonos: { 3: "foco", 4: "foco" },
        },
        datos: pasosDe(q50.miradas.length),
      },
      {
        texto:
          "Una binaria sobre 8 claves hace hasta 4 comparaciones: con 8 se gana poco. Con mil millones hace 30, y muchas son fallos de caché, porque saltan por todo el array. Una ventana de 16 posiciones cabe casi en una línea de caché: unas 4 comparaciones contiguas. Ahí está la ganancia real.",
        foto: con({ franja: e }),
        datos: [
          dato("binaria, mil millones", "30"),
          dato("ventana de 16", "4", true),
        ],
      },
    ],
    BUSCAR,
  );
}

const CODIGO_ESPACIO = [
  "recta: a, b, e",
  "tramos: inicio, a, b  # por tramo",
  "árbol: copias de claves + punteros",
];

export function guionEspacio(): PasoR[] {
  const n = 1_000_000;
  const arbol = contarArbol(n, 100);
  const recta = INDICE.bytes;
  const milTramos = 1000 * 3 * 8;
  const veces = Math.round(arbol.bytes / recta);
  const areas = (conTramos: boolean) => [
    { nombre: "árbol", bytes: arbol.bytes },
    ...(conTramos ? [{ nombre: "1000 tramos", bytes: milTramos }] : []),
    { nombre: "una recta", bytes: recta, foco: true },
  ];
  return conCodigo<PasoR>(
    [
      {
        texto: `Un millón de claves bajo un árbol de 100 hijos por nodo. El array ya está ahí: cuenta solo lo que se añade para guiar la búsqueda. Son ${num(arbol.nodos)} nodos.`,
        areas: [{ nombre: "árbol", bytes: arbol.bytes }],
        datos: [
          dato("nodos", num(arbol.nodos)),
          dato("copias", num(arbol.copias), true),
          dato("punteros", num(arbol.punteros)),
        ],
        codigo: lineas(CODIGO_ESPACIO, 2),
      },
      {
        texto:
          "Cada nodo guarda copias de claves para saber por dónde bajar, más un puntero a cada hijo. A 8 bytes cada uno, el área es lo que ocupan.",
        areas: [{ nombre: "árbol", bytes: arbol.bytes }],
        datos: [dato("árbol", bytes(arbol.bytes), true)],
        calculo: `(${num(arbol.copias)} + ${num(arbol.punteros)}) × 8 bytes`,
        codigo: lineas(CODIGO_ESPACIO, 2),
      },
      {
        texto: `La recta son dos números, y con el error tres: ${recta} bytes. Su cuadrado es ese punto. El árbol ocupa unas ${num(veces)} veces más.`,
        predice: {
          enunciado:
            "¿cuánto ocupa la recta con su error, a 8 bytes por número?",
          respuesta: recta,
          opciones: opciones([8, recta, 800]),
          pista: "Pendiente, corte y error máximo: tres números.",
        },
        areas: areas(false),
        datos: [
          dato("árbol", bytes(arbol.bytes)),
          dato("recta", bytes(recta), true),
        ],
        calculo: "3 × 8 bytes",
        codigo: lineas(CODIGO_ESPACIO, 0),
      },
      {
        texto: `Si hacen falta 1000 tramos, con su recta cada uno, son ${bytes(milTramos)}. Por grande que sea, suele ser mucho menos que el árbol.`,
        areas: areas(true),
        datos: [
          dato("árbol", bytes(arbol.bytes)),
          dato("1000 tramos", bytes(milTramos), true),
        ],
        codigo: lineas(CODIGO_ESPACIO, 1),
      },
    ],
    CODIGO_ESPACIO,
  );
}
