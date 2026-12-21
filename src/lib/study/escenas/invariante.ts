import type { Pregunta } from "./alg-pregunta";

export type VarianteMayor = "correcta" | "desde-cero";

export type FaseMayor =
  "inicio" | "llegada" | "compara" | "actualiza" | "avanza" | "fin";

export interface PasoMayor {
  fase: FaseMayor;
  a: readonly number[];
  i: number;
  m: number;
  mayorQueM?: boolean;
  mayorVisto: number | undefined;
  cumple: boolean;
  llegada?: number;
  quedan: number;
  texto: string;
  pregunta?: Pregunta;
}

const mayorDe = (a: readonly number[], hasta: number) =>
  hasta <= 0 ? undefined : Math.max(...a.slice(0, hasta));

export function trazarMayor(
  a: readonly number[],
  variante: VarianteMayor,
  preguntarEn: readonly number[] = [],
): PasoMayor[] {
  const pasos: PasoMayor[] = [];
  let m = variante === "correcta" ? a[0]! : 0;
  let i = variante === "correcta" ? 1 : 0;
  let llegada = 0;
  const foto = (
    fase: FaseMayor,
    texto: string,
    extra: Partial<PasoMayor> = {},
  ) => {
    const mayorVisto = mayorDe(a, i);
    pasos.push({
      fase,
      a,
      i,
      m,
      mayorVisto,
      cumple: mayorVisto === m,
      quedan: a.length - i,
      texto,
      ...extra,
    });
  };
  foto(
    "inicio",
    variante === "correcta"
      ? `Empieza con m = a[0] = ${m}, el único valor visto.`
      : "Empieza con m = 0, un valor que quizá no está en el array.",
  );
  while (true) {
    llegada += 1;
    const sigue = i < a.length;
    foto(
      "llegada",
      sigue
        ? `Llegada ${llegada} a la condición: i = ${i}, y falta mirar a[${i}].`
        : `Llegada ${llegada}: i = ${i} y el bucle termina.`,
      {
        llegada,
        ...(sigue && preguntarEn.includes(i) && a[i] !== undefined
          ? {
              pregunta: {
                texto: `a[${i}] = ${a[i]} y m = ${m}. ¿Cuánto valdrá m al acabar esta vuelta?`,
                opciones: [...new Set([m, a[i]!])].map(String),
                respuesta: String(Math.max(m, a[i]!)),
                pista: "m solo cambia si el valor nuevo es mayor que m.",
              },
            }
          : {}),
      },
    );
    if (!sigue) break;
    const mayor = a[i]! > m;
    foto(
      "compara",
      `¿${a[i]} > ${m}? ${mayor ? "Sí: hay un nuevo mayor." : "No: m se queda."}`,
      { mayorQueM: mayor },
    );
    if (mayor) {
      m = a[i]!;
      foto("actualiza", `m pasa a valer ${m}.`, { mayorQueM: true });
    }
    i += 1;
    foto("avanza", `i pasa a ${i}: a[${i - 1}] ya cuenta como visto.`);
  }
  const real = Math.max(...a);
  foto(
    "fin",
    m === real
      ? `Devuelve ${m}, el mayor del array.`
      : `Devuelve ${m}, y el mayor del array es ${real}.`,
  );
  return pasos;
}

export const acierta = (a: readonly number[], variante: VarianteMayor) =>
  trazarMayor(a, variante).at(-1)!.m === Math.max(...a);

export function trazarPrueba(a: readonly number[]): PasoMayor[] {
  const pasos = trazarMayor(a, "correcta");
  const llegadas = pasos.filter((p) => p.fase === "llegada");
  const primera = llegadas[0]!;
  const ultima = llegadas.at(-1)!;
  const sube = pasos.find((p) => p.fase === "compara" && p.mayorQueM);
  const queda = pasos.find((p) => p.fase === "compara" && !p.mayorQueM);
  return [
    {
      ...primera,
      texto: `Inicio. i = 1 y m = a[0]: solo se ha visto un valor, y ese valor es el mayor. La frase es cierta en la primera llegada.`,
    },
    {
      ...(sube ?? primera),
      texto: sube
        ? `Conservación, primer caso. a[${sube.i}] = ${sube.a[sube.i]} supera a m, que era el mayor de lo visto: entonces supera a todo lo visto, y m pasa a ser él.`
        : `Conservación, primer caso: con estos datos ningún valor supera a m. Prueba otro array para verlo.`,
    },
    {
      ...(queda ?? primera),
      texto: queda
        ? `Conservación, segundo caso. a[${queda.i}] = ${queda.a[queda.i]} no supera a m: m sigue siendo el mayor, ahora con un valor más visto. No hizo falta saber qué vuelta era.`
        : `Conservación, segundo caso: con estos datos todos los valores superan a m. Prueba otro array para verlo.`,
    },
    {
      ...ultima,
      texto: `Salida. La condición es falsa, así que i = ${ultima.i} = longitud(a). La frase dice ahora «m es el mayor de todo el array»: lo pedido.`,
    },
    {
      ...ultima,
      fase: "fin",
      texto: `Terminación. longitud(a) − i es un entero, nunca baja de 0 y baja 1 en cada vuelta: empezó en ${a.length - 1} y llegó a 0. El bucle tenía que acabar.`,
    },
  ];
}

export type IdFrase = "invariante" | "condicion" | "objetivo" | "del-array";

export interface Frase {
  id: IdFrase;
  texto: string;
  vale: (p: PasoMayor) => boolean;
  basta: boolean;
  porque: string;
}

export const FRASES: readonly Frase[] = [
  {
    id: "invariante",
    texto: "m es el mayor entre a[0] y a[i − 1]",
    vale: (p) => p.cumple,
    basta: true,
    porque:
      "Cierta en cada llegada, y al salir i = longitud(a): dice justo lo pedido.",
  },
  {
    id: "condicion",
    texto: "i < longitud(a)",
    vale: (p) => p.i < p.a.length,
    basta: false,
    porque: "Es la condición del bucle: al salir es falsa.",
  },
  {
    id: "objetivo",
    texto: "m es el mayor de todo el array",
    vale: (p) => p.m === Math.max(...p.a),
    basta: true,
    porque: "Es el objetivo: si el mayor llega tarde, al principio es falsa.",
  },
  {
    id: "del-array",
    texto: "m es un valor del array",
    vale: (p) => p.a.includes(p.m),
    basta: false,
    porque:
      "Siempre cierta, y aun así no sirve: no dice que m sea el mayor. Un invariante también tiene que bastar.",
  },
] as const;

export function juzgarFrase(frase: Frase, a: readonly number[]) {
  const llegadas = trazarMayor(a, "correcta").filter(
    (p) => p.fase === "llegada",
  );
  const valores = llegadas.map((p) => frase.vale(p));
  return { llegadas, valores, siempre: valores.every(Boolean) };
}

export interface PasoRusa {
  a: number;
  b: number;
  p: number;
  cuenta: number;
  x: number;
  y: number;
  fase: "inicio" | "llegada" | "suma" | "mitad" | "fin";
  impar?: boolean;
  texto: string;
  pregunta?: Pregunta;
}

export function trazarRusa(
  x: number,
  y: number,
  preguntar = false,
): PasoRusa[] {
  let a = x;
  let b = y;
  let p = 0;
  const pasos: PasoRusa[] = [];
  const foto = (
    fase: PasoRusa["fase"],
    texto: string,
    extra: Partial<PasoRusa> = {},
  ) => pasos.push({ a, b, p, cuenta: p + a * b, x, y, fase, texto, ...extra });
  foto(
    "inicio",
    `a = ${x}, b = ${y}, p = 0. La cuenta p + a × b ya vale ${x * y}.`,
  );
  let vuelta = 0;
  while (b > 0) {
    vuelta += 1;
    const impar = b % 2 === 1;
    const conPregunta = preguntar && vuelta === 2;
    foto(
      "llegada",
      impar
        ? `b = ${b} es impar: sobra una fila de ${a}.`
        : `b = ${b} es par: se parte justo por la mitad.`,
      {
        impar,
        ...(conPregunta
          ? {
              pregunta: {
                texto: `a = ${a}, b = ${b}, p = ${p}. Tras esta vuelta, ¿cuánto vale p + a × b?`,
                opciones: [
                  ...new Set([p + a * b, p + 2 * a * b, p + a * b + a]),
                ].map(String),
                respuesta: String(p + a * b),
                pista:
                  "Duplicar a y partir b deja el área igual, y lo que sobra pasa a p.",
              },
            }
          : {}),
      },
    );
    if (impar) {
      p += a;
      b -= 1;
      foto(
        "suma",
        `La fila suelta pasa a p: p = ${p}. La cuenta sigue igual.`,
        {
          impar,
        },
      );
    }
    a *= 2;
    b /= 2;
    foto("mitad", `Duplica a y parte b: ${a} × ${b}. El área no cambia.`);
  }
  foto("fin", `b = 0: no queda rectángulo, así que p = ${p} = ${x} × ${y}.`);
  return pasos;
}
