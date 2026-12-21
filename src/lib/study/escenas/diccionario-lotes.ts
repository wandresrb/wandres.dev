import { ArrayOrdenado } from "./diccionario-ordenado";
import { azar, mil, type PasoBase } from "./busqueda-tipos";

export type FaseLote =
  "inicio" | "alta" | "consulta" | "ordena" | "mezcla" | "mezclado" | "compara";

export interface PasoLote extends PasoBase {
  fase: FaseLote;
  grande: readonly number[];
  bufer: readonly number[];
  salida: readonly number[];
  i?: number;
  j?: number;
  copia?: "grande" | "bufer";
  escrituras: number;
  sueltas?: number;
  hallado?: "grande" | "bufer" | undefined;
  x?: number;
}

const CODIGO: { texto: string; fases?: readonly FaseLote[] }[] = [
  { texto: "función alta(x):" },
  { texto: "    agregar x al búfer", fases: ["alta"] },
  { texto: "función consulta(x):" },
  { texto: "    mirar grande y búfer", fases: ["consulta"] },
  { texto: "función vaciar():" },
  { texto: "    ordenar búfer", fases: ["ordena"] },
  { texto: "    mezclar grande y búfer", fases: ["mezcla"] },
  {
    texto: "    # copia el menor de las cabezas",
    fases: ["mezcla"],
  },
];
export { CODIGO as CODIGO_LOTES };

function* mezclar(a: readonly number[], b: readonly number[]) {
  const salida: number[] = [];
  let i = 0;
  let j = 0;
  while (i < a.length || j < b.length) {
    const deA = j >= b.length || (i < a.length && a[i]! <= b[j]!);
    salida.push(deA ? a[i]! : b[j]!);
    if (deA) i++;
    else j++;
    yield {
      salida: [...salida],
      i,
      j,
      copia: deA ? ("grande" as const) : ("bufer" as const),
    };
  }
}

export function medirLote(n: number, m: number) {
  const r = azar(23);
  const altas = Array.from({ length: m }, () => Math.floor(r() * n * 2));
  const a = new ArrayOrdenado(
    n + m,
    Array.from({ length: n }, (_, i) => i * 2),
  );
  const sueltas = altas.reduce((s, x) => s + a.insertar(x).movidos, 0);
  return { sueltas, mezcla: n + m };
}

export function guionLotes(): PasoLote[] {
  const grande = [5, 12, 19, 26, 33, 40, 47, 54];
  const altas = [30, 8, 51, 15];
  const tope = altas.length;
  const base = { grande, salida: [] as number[], escrituras: 0 };
  const pasos: PasoLote[] = [
    {
      ...base,
      fase: "inicio",
      bufer: [],
      texto: `Si las altas llegan en lotes hay un punto medio. Un array grande ordenado y un búfer de ${tope} casillas sin ordenar. Las altas no tocan el grande.`,
    },
  ];
  const bufer: number[] = [];
  let escrituras = 0;
  for (const x of altas) {
    bufer.push(x);
    escrituras++;
    pasos.push({
      ...base,
      fase: "alta",
      bufer: [...bufer],
      escrituras,
      x,
      texto: `Alta de ${x}: va al final del búfer, sin mover nada.`,
    });
    if (bufer.length === 2) {
      const buscado = 8;
      const hallado = grande.includes(buscado)
        ? ("grande" as const)
        : bufer.includes(buscado)
          ? ("bufer" as const)
          : undefined;
      pasos.push({
        ...base,
        fase: "consulta",
        bufer: [...bufer],
        escrituras,
        x: buscado,
        hallado,
        texto: `Consulta de ${buscado}: la búsqueda binaria en el grande no lo halla, así que también se mira el búfer. Ahí está. Toda consulta paga los dos sitios.`,
      });
    }
  }
  const ordenado = [...bufer].sort((a, b) => a - b);
  pasos.push({
    ...base,
    fase: "ordena",
    bufer: ordenado,
    escrituras,
    texto:
      "El búfer se llenó. Se ordena: son pocos valores, así que es barato.",
  });
  escrituras = 0;
  for (const m of mezclar(grande, ordenado)) {
    escrituras++;
    pasos.push({
      fase: "mezcla",
      grande,
      bufer: ordenado,
      salida: m.salida,
      i: m.i,
      j: m.j,
      copia: m.copia,
      escrituras,
      predice: undefined,
      texto: `Las dos cabezas leen el valor más pequeño que les queda, y el menor se copia: ${m.salida.at(-1)}.`,
    });
  }
  const unido = pasos.at(-1)!.salida;
  const sueltas = new ArrayOrdenado(grande.length + tope, grande);
  const movidos = altas.reduce((s, x) => s + sueltas.insertar(x).movidos, 0);
  const mezclado = {
    fase: "mezclado" as const,
    grande: unido,
    bufer: [],
    salida: [],
    escrituras,
  };
  const medido = medirLote(100_000, 1000);
  return [
    ...pasos,
    {
      ...mezclado,
      texto: `Todo mezclado de una pasada: ${escrituras} escrituras, cada valor una vez. El búfer queda vacío.`,
    },
    {
      ...mezclado,
      fase: "compara",
      sueltas: movidos,
      texto: `Las mismas ${tope} altas una por una habrían movido ${movidos} valores. Medido a lo grande, 1000 altas sobre 100.000 claves: ${mil(medido.sueltas)} movimientos sueltos contra ${mil(medido.mezcla)} escrituras. Esta mezcla es la idea que retomarás en los árboles LSM.`,
    },
  ];
}
