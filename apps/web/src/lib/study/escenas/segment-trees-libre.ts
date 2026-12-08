import { OPERACIONES, intervalo, type ArbolSegmentos } from "./segment-trees";
import {
  fotoArbol,
  idNodo,
  lineas,
  num,
  tramo,
  type PasoSegmento,
  type Tono,
} from "./segment-trees-foto";

const LIBRE = [
  "consulta: junta los nodos que cubren [a, b)",
  "cambio: escribe la hoja y sube hasta la raíz",
  "padre ← juntar(izq, der)",
];

export const aperturaLibre = (a: ArbolSegmentos): PasoSegmento => ({
  texto:
    "El árbol es tuyo. Arrastra sobre las ventas para consultar, cambia valores y prueba otra operación.",
  foto: fotoArbol(a),
  codigo: lineas(LIBRE),
});

export function consultaLibre(
  a: ArbolSegmentos,
  x: number,
  y: number,
): PasoSegmento[] {
  const { usados, total } = a.consultar(x, y);
  const real = a.op.deVerdad(a.valores.slice(x, y));
  const tonos = new Map<number, Tono>();
  const pasos: PasoSegmento[] = usados.map((nodo) => {
    tonos.set(nodo, "foco");
    const [l, r] = intervalo(nodo, a.n);
    return {
      texto: `${tramo(l, r)} queda entero dentro: responde ${num(a.t[nodo]!)}.`,
      foto: fotoArbol(a, {
        rango: [x, y],
        tonos: new Map(tonos),
        actual: nodo,
        vuelos: [{ de: idNodo(nodo), a: "pie", texto: num(a.t[nodo]!) }],
      }),
      codigo: lineas(LIBRE, 0),
      datos: [
        { nombre: "rango", valor: tramo(x, y) },
        { nombre: "nodos", valor: String(usados.length), activa: true },
      ],
    };
  });
  const mal = total !== real;
  pasos.push({
    texto: mal
      ? `El árbol dice ${num(total)}, y los valores dicen ${num(real)}. ${OPERACIONES[a.op.nombre].rotulo} no se calcula con los hijos.`
      : `${a.op.rotulo} de ${tramo(x, y)}: ${num(total)}, con ${usados.length === 1 ? "un nodo" : `${usados.length} nodos`}.`,
    foto: fotoArbol(a, {
      rango: [x, y],
      tonos: new Map(tonos),
      resto: "tenue",
      pie: mal
        ? `el árbol dice ${num(total)} · de verdad ${num(real)}`
        : `${a.op.rotulo.toLowerCase()} = ${num(total)}`,
    }),
    codigo: lineas(LIBRE, 0),
    datos: [
      { nombre: "rango", valor: tramo(x, y) },
      { nombre: "nodos", valor: String(usados.length), activa: true },
      { nombre: "resultado", valor: num(total) },
    ],
  });
  return pasos;
}

export function cambioLibre(
  a: ArbolSegmentos,
  pos: number,
  v: number,
): PasoSegmento[] {
  const subida = a.actualizar(pos, v);
  const camino = new Map<number, Tono>(
    subida.map((s) => [s.p, "foco"] as const),
  );
  return [
    {
      texto: `La posición ${pos} vale ${num(v)}. Se recalcularon ${subida.length} nodos, uno por fila. La raíz pasó de ${num(subida.at(-1)!.antes)} a ${num(subida.at(-1)!.despues)}.`,
      foto: fotoArbol(a, {
        tonos: camino,
        resto: "tenue",
        rango: [pos, pos + 1],
      }),
      codigo: lineas(LIBRE, 1),
      datos: [
        { nombre: "nodos", valor: String(subida.length), activa: true },
        { nombre: "raíz", valor: num(a.t[1]!) },
      ],
    },
  ];
}
