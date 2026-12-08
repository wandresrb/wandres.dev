import { hashDe, mover, pesoDe, rabinKarp, valor } from "./hashing-de-cadenas";
import { estacionesDe } from "./rodante-guiones";
import {
  cifrasDe,
  type Numero,
  type PasoRodante,
  type TonoLetra,
} from "./rodante-tipos";

export const CODIGO_CONFIADO = [
  "hp ← hash(patrón)",
  "h ← hash(primera ventana)",
  "para cada posición i:",
  "    si h = hp:",
  "        # no compara las letras",
  "            encontrado en i",
  "    h ← mover(h)",
];

export const CODIGO_RABIN = [
  "hp ← hash(patrón)",
  "h ← hash(primera ventana)",
  "para cada posición i:",
  "    si h = hp:",
  "        si texto[i .. i + L) = patrón:",
  "            encontrado en i",
  "    h ← mover(h)",
];

export function pasosRabin(
  texto: string,
  patron: string,
  b: number,
  m: number,
  o: {
    confiar?: boolean;
    verMod?: boolean;
    apertura?: string;
    preguntarEmpate?: boolean;
  } = {},
): PasoRodante[] {
  const L = patron.length;
  const r = rabinKarp(texto, patron, b, m, { confiar: Boolean(o.confiar) });
  const codigo = o.confiar ? CODIGO_CONFIADO : CODIGO_RABIN;
  const verMod = o.verMod ?? true;
  const pasos: PasoRodante[] = [];
  const peso = pesoDe(b, L, m);
  let letras = 0;
  const encontrados: number[] = [];
  const datos = () => [
    { nombre: "letras comparadas", valor: String(letras) },
    {
      nombre: o.confiar ? "anunciada en" : "encontrada en",
      valor: encontrados.length ? encontrados.join(", ") : "ninguna",
    },
  ];
  const ventana = (i: number) => ({
    letras: texto,
    valores: true,
    ventana: i,
    largo: L,
  });
  const numero = (h: number): Numero => ({
    nombre: "hash de la ventana",
    ancho: Math.max(3, String(m).length),
    cifras: cifrasDe(h),
  });
  const objetivo = (h: number) => ({
    nombre: `hash de ${patron}`,
    valor: String(r.hp),
    igual: h === r.hp,
  });
  pasos.push({
    texto:
      o.apertura ??
      `Buscas ${patron}. Calcula su hash una vez y compáralo con cada ventana.`,
    codigo,
    activa: 0,
    datos: datos(),
    tira: { letras: texto, valores: true },
    numero: {
      nombre: "hash de la ventana",
      ancho: Math.max(3, String(m).length),
      cifras: [],
    },
    objetivo: { nombre: `hash de ${patron}`, valor: String(r.hp) },
  });
  r.paradas.forEach((p, k) => {
    const anterior = r.paradas[k - 1];
    const estaciones =
      anterior && verMod
        ? estacionesDe(
            mover(
              anterior.h,
              valor(texto[k - 1]!),
              valor(texto[k - 1 + L]!),
              b,
              peso,
              m,
            ),
            texto[k - 1]!,
            texto[k - 1 + L]!,
            b,
            m,
            4,
          ).map((e) => ({ ...e, activa: false }))
        : [];
    const t = texto.slice(p.i, p.i + L);
    if (!p.empata) {
      pasos.push({
        texto: `La ventana ${t} da ${p.h}, que no es ${r.hp}. Hashes distintos: seguro que no son iguales, y no lees ninguna letra.`,
        codigo,
        activa: 3,
        datos: datos(),
        numero: numero(p.h),
        objetivo: objetivo(p.h),
        tira: ventana(p.i),
        estaciones,
      });
      return;
    }
    const empate: PasoRodante = {
      texto: `La ventana ${t} da ${p.h}, igual que el patrón. Dos cadenas iguales tienen el mismo hash, pero al revés no es cierto.`,
      codigo,
      activa: 3,
      datos: datos(),
      numero: numero(p.h),
      objetivo: objetivo(p.h),
      tira: ventana(p.i),
      estaciones,
    };
    if (o.confiar) {
      encontrados.push(p.i);
      pasos.push({
        ...empate,
        activa: 5,
        datos: datos(),
        texto: p.real
          ? `${t} da ${p.h}: lo anuncias sin mirar. Esta vez acertaste.`
          : `${t} da ${p.h} y lo anuncias sin mirar. Pero ${t} no es ${patron}: acabas de dar una coincidencia falsa, en silencio.`,
        numero: { ...numero(p.h), tono: p.real ? "bien" : "mal" },
        tira: {
          ...ventana(p.i),
          patron,
          tonos: p.real
            ? {}
            : Object.fromEntries(
                Array.from({ length: L }, (_, j) => [p.i + j, "mal" as const]),
              ),
        },
      });
      return;
    }
    pasos.push(
      o.preguntarEmpate
        ? {
            ...empate,
            predice: {
              enunciado: `${t} empata con el patrón. ¿Ya puedes decir que está aquí?`,
              respuesta: "comparar",
              opciones: [
                { valor: "si", etiqueta: "Sí, el hash coincide" },
                { valor: "comparar", etiqueta: "Falta comparar las letras" },
              ],
              pista:
                "Hay muchas más cadenas posibles que restos: dos distintas pueden compartir el resto.",
            },
          }
        : empate,
    );
    const tonos: Record<number, TonoLetra> = {};
    for (let j = 0; j < p.letras; j++)
      tonos[p.i + j] = texto[p.i + j] === patron[j] ? "bien" : "mal";
    letras += p.letras;
    if (p.real) encontrados.push(p.i);
    pasos.push({
      ...empate,
      activa: p.real ? 5 : 4,
      datos: datos(),
      texto: p.real
        ? `Comparas ${p.letras} letras y coinciden todas. Ahora sí: está en la posición ${p.i}.`
        : `Comparas letras: a la ${p.letras === 1 ? "primera" : `letra ${p.letras}`} ya difieren. Era una colisión: ${t} y ${patron} comparten hash sin ser iguales.`,
      numero: { ...numero(p.h), tono: p.real ? "bien" : "mal" },
      tira: { ...ventana(p.i), patron, cursor: p.letras - 1, tonos },
    });
  });
  return pasos;
}

const angosta = (p: PasoRodante): PasoRodante => ({
  ...p,
  numero: { ...p.numero!, ancho: 3 },
  estaciones: [],
});

export function guionRabin(): PasoRodante[] {
  const pasos = pasosRabin("31415", "415", 10, 1_000_000_007, {
    verMod: false,
    apertura:
      "Junta las piezas, con números para ver bien la idea. Texto 3 1 4 1 5, patrón 4 1 5, base 10. El patrón vale 415.",
  });
  return [
    ...pasos.map(angosta),
    {
      ...angosta(pasos.at(-1)!),
      texto:
        "Este algoritmo se llama Rabin-Karp. Cada ventana gastó unas pocas cuentas, sin volver a mirar las letras. Solo al empatar lee el patrón completo.",
    },
  ];
}

export function guionColision(confiar = false): PasoRodante[] {
  const pasos = pasosRabin("cadcbcd", "bcd", 10, 13, {
    confiar,
    preguntarEmpate: !confiar,
    apertura: confiar
      ? "Mismo texto, pero ahora el código se ahorra comparar letras cuando empatan los hashes. Es más rápido. Mira qué anuncia."
      : "Este texto está hecho a propósito. Con M = 13 hay solo 13 restos posibles, y la segunda ventana vale 143: 11 × 13, resto 0. Igual que bcd.",
  });
  const fin = pasos.at(-1)!;
  return [
    ...pasos,
    confiar
      ? {
          ...fin,
          texto:
            "Dos anuncios, y uno es mentira. Es rápido y casi siempre acierta, y falla en silencio cuando más daño hace. Apaga el interruptor para volver.",
        }
      : {
          ...fin,
          texto: `Con M = 101 pasa igual: abc vale 123 y bbd vale 224, y los dos dejan resto ${hashDe("abc", 10, 101)}. Un hash distinto demuestra que son distintas. Un hash igual solo lo sugiere.`,
          estaciones: [],
          tabla: {
            columnas: ["¿Coincide el hash?", "Significa"],
            filas: [
              ["no", "seguro que son distintas"],
              ["sí", "probablemente iguales: hay que comprobar"],
            ],
          },
        },
  ];
}
