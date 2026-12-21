import { opciones } from "./crecimiento-tipos";
import { ArbolSegmentos, VENTAS, intervalo } from "./segment-trees";
import {
  fotoArbol,
  idNodo,
  lineas,
  num,
  tramo,
  type PasoSegmento,
  type Tono,
} from "./segment-trees-foto";

const INDICES = [
  "# la raíz vive en t[1]",
  "izq(i) ← 2i",
  "der(i) ← 2i + 1",
  "padre(i) ← i / 2",
  "hoja de la posición i ← i + n",
];

const SUBIR = [
  "función actualizar(t, i, v):",
  "    p ← i + n",
  "    t[p] ← v",
  "    mientras p > 1:",
  "        p ← p / 2",
  "        t[p] ← t[2p] + t[2p + 1]",
];

const CONSTRUIR = [
  "función construir(t, ventas):",
  "    copiar ventas en t[n] … t[2n − 1]",
  "    para cada p de n − 1 a 1:",
  "        t[p] ← t[2p] + t[2p + 1]",
];

const ITERATIVA = [
  "función suma(t, a, b):        # [a, b)",
  "    s ← 0; a ← a + n; b ← b + n",
  "    mientras a < b:",
  "        si a es impar: s ← s + t[a]; a ← a + 1",
  "        si b es impar: b ← b − 1; s ← s + t[b]",
  "        a ← a / 2; b ← b / 2",
  "    devolver s",
];

export function guionPlano(): PasoSegmento[] {
  const a = new ArbolSegmentos(VENTAS);
  const base = { notas: true, plano: true };
  const tonos = (...e: (readonly [number, Tono])[]) => new Map(e);
  return [
    {
      texto:
        "En memoria no hay cajas: hay un solo array, t. Numera los nodos fila por fila, de izquierda a derecha, empezando en 1. Cada nodo queda en la celda de su número. La celda 0 no se usa.",
      foto: fotoArbol(a, { ...base, tonos: tonos([1, "foco"]), actual: 1 }),
      codigo: lineas(INDICES, 0),
    },
    {
      texto:
        "Los hijos de un nodo se calculan, no se guardan. El nodo 1 tiene sus hijos en 2 y 3. El nodo 3, en 6 y 7. El doble, y el doble más uno: es el mismo truco del heap.",
      foto: fotoArbol(a, {
        ...base,
        tonos: tonos([3, "foco"], [6, "cruza"], [7, "cruza"]),
        actual: 3,
      }),
      codigo: lineas(INDICES, [1, 2]),
    },
    {
      texto: "Prueba con el nodo 5.",
      foto: fotoArbol(a, { ...base, actual: 5 }),
      predice: {
        enunciado: "¿en qué celdas están los hijos del nodo 5?",
        respuesta: "10 y 11",
        opciones: opciones(["6 y 7", "9 y 10", "10 y 11", "12 y 13"]),
        pista: "El doble de 5, y el doble más uno.",
      },
      codigo: lineas(INDICES, [1, 2]),
    },
    {
      texto: "Sí: t[10] y t[11]. Sus valores, 7 y 1, suman los 8 de t[5].",
      foto: fotoArbol(a, {
        ...base,
        tonos: tonos([5, "foco"], [10, "cruza"], [11, "cruza"]),
        actual: 5,
      }),
      codigo: lineas(INDICES, [1, 2]),
    },
    {
      texto: "Para subir se hace lo contrario.",
      foto: fotoArbol(a, { ...base, actual: 13 }),
      predice: {
        enunciado: "¿en qué celda está el padre del nodo 13?",
        respuesta: 6,
        opciones: opciones([5, 6, 7, 12]),
        pista: "Divide entre 2 y descarta el resto.",
      },
      codigo: lineas(INDICES, 3),
    },
    {
      texto:
        "13 / 2 da 6, sin decimales. Eso vale tanto para el 12 como para el 13: son hermanos.",
      foto: fotoArbol(a, {
        ...base,
        tonos: tonos([6, "foco"], [12, "cruza"], [13, "cruza"]),
        actual: 6,
      }),
      codigo: lineas(INDICES, 3),
    },
    {
      texto:
        "Las hojas ocupan la segunda mitad: de t[8] a t[15]. La posición i del array vive en t[i + n]. Con n potencia de 2 esto siempre encaja, y son 2n celdas en total, sin un solo puntero.",
      foto: fotoArbol(a, {
        ...base,
        tonos: new Map(
          Array.from({ length: 8 }, (_, k) => [8 + k, "foco"] as const),
        ),
      }),
      codigo: lineas(INDICES, 4),
      datos: [
        { nombre: "n", valor: "8" },
        { nombre: "celdas", valor: "2n = 16", activa: true },
      ],
    },
  ];
}

export function guionSubir(): PasoSegmento[] {
  const a = new ArbolSegmentos(VENTAS);
  const [pos, nuevo] = [2, 1];
  const inicio = pos + a.n;
  const base = { notas: true, plano: true };
  const pasos: PasoSegmento[] = [
    {
      texto: `Cambia la posición ${pos} de 7 a ${nuevo}, ahora con índices. La hoja está en p = ${pos} + ${a.n} = ${inicio}.`,
      foto: fotoArbol(a, { ...base, actual: inicio }),
      codigo: lineas(SUBIR, 1),
      datos: [{ nombre: "p", valor: String(inicio), activa: true }],
    },
  ];
  const subida = new ArbolSegmentos(VENTAS).actualizar(pos, nuevo);
  const filas: string[][] = [];
  const camino = new Map<number, Tono>();
  subida.forEach((s, k) => {
    a.t[s.p] = s.despues;
    camino.set(s.p, "foco");
    const cuenta =
      k === 0
        ? "se escribe"
        : `t[${2 * s.p}] + t[${2 * s.p + 1}] = ${a.t[2 * s.p]} + ${a.t[2 * s.p + 1]}`;
    filas.push([
      k === 0 ? "hoja" : s.p === 1 ? "raíz" : "padre",
      String(s.p),
      cuenta,
      num(s.despues),
    ]);
    if (k === 1)
      pasos.push({
        texto: `La hoja ya tiene ${nuevo}. Ahora p sube.`,
        foto: fotoArbol(a, {
          ...base,
          tonos: new Map([[subida[0]!.p, "foco"]]),
        }),
        predice: {
          enunciado: `p vale ${subida[0]!.p}. ¿Cuánto vale tras p ← p / 2?`,
          respuesta: s.p,
          opciones: opciones([4, 5, 9, 20]),
          pista: "Es el padre: la mitad.",
        },
        codigo: lineas(SUBIR, 4),
      });
    pasos.push({
      texto:
        k === 0
          ? `t[${s.p}] ← ${nuevo}.`
          : s.p === 1
            ? `Llegamos a la raíz: t[1] pasa de ${s.antes} a ${s.despues}. El bucle termina.`
            : `t[${s.p}] pasa de ${s.antes} a ${s.despues}. ${cuenta}.`,
      foto: fotoArbol(a, {
        ...base,
        tonos: new Map(camino),
        actual: s.p,
        pie:
          k === 0
            ? undefined
            : `t[${s.p}] = ${cuenta.split("= ")[1]} = ${num(s.despues)}`,
        vuelos:
          k === 0
            ? []
            : [
                {
                  de: idNodo(subida[k - 1]!.p),
                  a: idNodo(s.p),
                  texto: num(subida[k - 1]!.despues),
                },
              ],
      }),
      codigo: lineas(SUBIR, k === 0 ? 2 : 5),
      datos: [
        { nombre: "p", valor: String(s.p), activa: true },
        { nombre: "t[p]", valor: num(s.despues) },
      ],
    });
  });
  pasos.push({
    texto: "Una vuelta por fila, y el resto del array no se toca.",
    foto: fotoArbol(a, { ...base, tonos: camino, resto: "tenue" }),
    tabla: { columnas: ["Paso", "p", "Cuenta", "t[p]"], filas },
    codigo: lineas(SUBIR),
  });
  const n = a.n;
  const crudo = new ArbolSegmentos(VENTAS);
  pasos.push({
    texto: `Para construir el árbol no hagas n actualizaciones: serían ${n} × ${Math.log2(n) + 1} = ${n * (Math.log2(n) + 1)} escrituras, O(n log n). Copia las hojas y recorre p de n − 1 a 1: cada nodo se calcula una vez, ${n - 1} sumas, O(n). Es lo mismo que construir un heap de abajo arriba.`,
    foto: fotoArbol(crudo, { ...base, ver: (i) => i >= 4 }),
    codigo: lineas(CONSTRUIR, [2, 3]),
    datos: [
      { nombre: "n actualizaciones", valor: String(n * (Math.log2(n) + 1)) },
      { nombre: "construir", valor: String(n - 1), activa: true },
    ],
  });
  return pasos;
}

export function guionIterativa(): PasoSegmento[] {
  const a = new ArbolSegmentos(VENTAS);
  const [x, y] = [1, 6];
  const traza = a.consultarIterativa(x, y);
  const usados = new Map<number, Tono>();
  const sumandos: string[] = [];
  const filas: string[][] = [];
  const pasos: PasoSegmento[] = [];
  const marcas = (p: number, q: number) => {
    const m = new Map<number, string>();
    if (p === q) return new Map([[Math.min(p, 15), "a = b"]]);
    if (p < 16) m.set(p, "a");
    if (q < 16) m.set(q, "b");
    return m;
  };
  const foto = (p: number, q: number, extra: object = {}) =>
    fotoArbol(a, {
      notas: true,
      plano: true,
      rango: [x, y],
      tonos: new Map(usados),
      marcas: marcas(p, q),
      pie: sumandos.length ? sumandos.join(" + ") : undefined,
      ...extra,
    });
  traza.forEach((t) => {
    const dato = [
      { nombre: "a", valor: String(t.a) },
      { nombre: "b", valor: String(t.b) },
      { nombre: "s", valor: num(t.s), activa: true },
    ];
    if (t.accion === "empieza") {
      pasos.push({
        texto: `La versión sin recursión sube desde abajo. Suma ${tramo(x, y)} con n = 8: a y b son los bordes del rango, llevados a las hojas. a = ${x} + 8 = ${t.a} y b = ${y} + 8 = ${t.b}. a está incluido y b no.`,
        foto: foto(t.a, t.b),
        codigo: lineas(ITERATIVA, 1),
        datos: dato,
      });
      pasos.push({
        texto: "Toca decidir qué hacer con a.",
        foto: foto(t.a, t.b),
        predice: {
          enunciado:
            "a = 9 es impar: es hijo derecho. Su padre también cubre la posición 0, que está fuera del rango. ¿Qué haces?",
          respuesta: "suma",
          opciones: [
            { valor: "sube", etiqueta: "Subir a su padre" },
            { valor: "suma", etiqueta: "Sumar t[9] y pasar al siguiente" },
          ],
          pista: "Si subes, el padre te traería la posición 0, que no pediste.",
        },
        codigo: lineas(ITERATIVA, 3),
      });
    } else if (t.nodo !== undefined) {
      usados.set(t.nodo, "foco");
      sumandos.push(num(a.t[t.nodo]!));
      const [l, r] = intervalo(t.nodo, a.n);
      filas.push([
        String(filas.length + 1),
        t.accion === "impar-a" ? "a impar" : "b impar",
        `t[${t.nodo}] = ${num(a.t[t.nodo]!)}, ${tramo(l, r)}`,
        num(t.s),
      ]);
      pasos.push({
        texto:
          t.accion === "impar-a"
            ? `a es impar, hijo derecho: su padre se saldría del rango por la izquierda. Se suma t[${t.nodo}] = ${num(a.t[t.nodo]!)} y el borde pasa al siguiente, a = ${t.a}.`
            : `b es impar y b está excluido: el vecino de su izquierda, t[${t.nodo}], sí entra y su padre se saldría. b baja a ${t.b} y se suma t[${t.nodo}] = ${num(a.t[t.nodo]!)}.`,
        foto: foto(t.a, t.b, {
          actual: t.nodo,
          vuelos: [{ de: idNodo(t.nodo), a: "pie", texto: num(a.t[t.nodo]!) }],
        }),
        codigo: lineas(ITERATIVA, t.accion === "impar-a" ? 3 : 4),
        datos: dato,
      });
    } else if (t.accion === "sube") {
      pasos.push({
        texto: `Los dos suben una fila: a = ${t.a}, b = ${t.b}. Un nodo par es hijo izquierdo: su padre lo representa bien.`,
        foto: foto(t.a, t.b),
        codigo: lineas(ITERATIVA, 5),
        datos: dato,
      });
    } else {
      pasos.push({
        texto: `a = b: ya no queda nada entre los dos bordes. Devuelve ${num(t.s)}. Es lo mismo que dio la bajada, con los mismos tres nodos.`,
        foto: foto(t.a, t.b, { pie: `${sumandos.join(" + ")} = ${num(t.s)}` }),
        tabla: { columnas: ["Suma", "Caso", "Nodo", "s"], filas },
        codigo: lineas(ITERATIVA, 6),
        datos: dato,
      });
    }
  });
  return pasos;
}
