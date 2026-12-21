import type { Ficha, FotoFichas } from "./cpp-fichas";
import type { PasoTraza } from "./cpp-traza";

export interface Acceso {
  id: string;
  texto: string;
  posicion: string;
  escribe: boolean;
}

export const ACCESOS = [
  { id: "lee0", texto: "lee v[0]", posicion: "v[0]", escribe: false },
  { id: "esc0", texto: "escribe v[0]", posicion: "v[0]", escribe: true },
  { id: "esc1", texto: "escribe v[1]", posicion: "v[1]", escribe: true },
  {
    id: "push",
    texto: "v.push_back(1)",
    posicion: "tamaño de v",
    escribe: true,
  },
  {
    id: "size",
    texto: "lee v.size()",
    posicion: "tamaño de v",
    escribe: false,
  },
  { id: "campoA", texto: "escribe s.a", posicion: "s.a", escribe: true },
  { id: "campoB", texto: "escribe s.b", posicion: "s.b", escribe: true },
  {
    id: "bitA",
    texto: "escribe s.x, campo de bits",
    posicion: "los bits de s",
    escribe: true,
  },
  {
    id: "bitB",
    texto: "escribe s.y, campo de bits",
    posicion: "los bits de s",
    escribe: true,
  },
] as const satisfies readonly Acceso[];

export type IdAcceso = (typeof ACCESOS)[number]["id"];
export type Orden = "nada" | "cerrojo" | "atomico";

export const ORDENES: readonly { id: Orden; texto: string }[] = [
  { id: "nada", texto: "nada" },
  { id: "cerrojo", texto: "el mismo cerrojo" },
  { id: "atomico", texto: "los dos son atómicos" },
];

const de = (id: IdAcceso): Acceso => ACCESOS.find((a) => a.id === id)!;

export function juzgar(a: IdAcceso, b: IdAcceso, orden: Orden = "nada") {
  const x = de(a);
  const y = de(b);
  const misma = x.posicion === y.posicion;
  const escribe = x.escribe || y.escribe;
  const sinOrden = orden === "nada";
  return {
    x,
    y,
    misma,
    escribe,
    sinOrden,
    carrera: misma && escribe && sinOrden,
  };
}

function foto(
  a: IdAcceso,
  b: IdAcceso,
  orden: Orden,
  abierta: number,
): FotoFichas {
  const j = juzgar(a, b, orden);
  const prueba = (id: string, titulo: string, si: boolean, k: number): Ficha =>
    k < abierta
      ? {
          id,
          titulo,
          estado: si ? "gana" : "apagada",
          etiqueta: si ? "sí" : "no: aquí se acaba",
        }
      : { id, titulo, etiqueta: "sin mirar" };
  const hilo = (n: string, x: Acceso): FotoFichas["zonas"][number] => ({
    id: n,
    titulo: n,
    fichas: [{ id: `f-${n}`, titulo: x.texto, etiqueta: `toca ${x.posicion}` }],
  });
  const llega = j.misma ? (j.escribe ? 3 : 2) : 1;
  return {
    zonas: [
      hilo("hilo 1", j.x),
      {
        id: "regla",
        titulo: "¿carrera de datos?",
        fichas: [
          prueba(
            "misma",
            "¿misma posición?",
            j.misma,
            Math.min(abierta, llega),
          ),
          prueba(
            "escribe",
            "¿alguno escribe?",
            j.escribe,
            Math.min(abierta, llega) - 1,
          ),
          prueba(
            "orden",
            "¿nada los ordena?",
            j.sinOrden,
            Math.min(abierta, llega) - 2,
          ),
        ],
      },
      hilo("hilo 2", j.y),
    ],
  };
}

export type PasoCarrera = PasoTraza<FotoFichas>;

const veredicto = (a: IdAcceso, b: IdAcceso, o: Orden) => {
  const j = juzgar(a, b, o);
  if (j.carrera)
    return "Las tres se cumplen: **carrera de datos**. El comportamiento es indefinido ([intro.races]).";
  if (!j.misma)
    return `Tocan posiciones distintas, \`${j.x.posicion}\` y \`${j.y.posicion}\`. No hay carrera.`;
  if (!j.escribe) return "Nadie escribe. Sin escrituras no hay conflicto.";
  return "Hay conflicto, pero algo los ordena. No hay carrera.";
};

export function pasosPar(
  a: IdAcceso,
  b: IdAcceso,
  orden: Orden = "nada",
  preguntar = true,
): PasoCarrera[] {
  const j = juzgar(a, b, orden);
  const codigo = [
    `// hilo 1: ${j.x.texto}`,
    `// hilo 2: ${j.y.texto}`,
    `// los ordena: ${ORDENES.find((o) => o.id === orden)!.texto}`,
  ];
  const pasos: PasoCarrera[] = [];
  if (preguntar)
    pasos.push({
      texto: "Pasa la prueba.",
      lineas: [0, 1],
      foto: foto(a, b, orden, 0),
      codigo,
      predice: {
        pregunta: `\`${j.x.texto}\` y \`${j.y.texto}\`, ¿forman una carrera?`,
        opciones: [
          { id: "si", texto: "Sí" },
          { id: "no", texto: "No" },
        ],
        respuesta: j.carrera ? "si" : "no",
        pista:
          "Una carrera pide la misma posición, al menos una escritura y que nada los ordene.",
      },
    });
  for (const k of [1, 2, 3])
    pasos.push({
      texto:
        k === 3
          ? veredicto(a, b, orden)
          : [
              "¿Tocan la misma posición de memoria?",
              "¿Alguno de los dos escribe?",
            ][k - 1]!,
      lineas: k === 3 ? [2] : [0, 1],
      foto: foto(a, b, orden, k),
      codigo,
    });
  return pasos;
}

export const CAPITULOS_CARRERA = {
  casos: () => [
    ...pasosPar("lee0", "lee0"),
    ...pasosPar("esc0", "esc1"),
    ...pasosPar("push", "size"),
  ],
  campos: () => [...pasosPar("campoA", "campoB"), ...pasosPar("bitA", "bitB")],
};

export type CapituloCarrera = keyof typeof CAPITULOS_CARRERA;

export function logrosPar(a: IdAcceso, b: IdAcceso, o: Orden) {
  const j = juzgar(a, b, o);
  const logros: string[] = [];
  if (j.carrera) logros.push("carrera");
  if (!j.misma) logros.push("distintas");
  if (j.misma && !j.escribe) logros.push("lecturas");
  if (j.misma && j.escribe && !j.sinOrden) logros.push("ordenada");
  return logros;
}
