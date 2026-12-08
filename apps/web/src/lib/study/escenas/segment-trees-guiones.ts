import { opciones, type Dato } from "./crecimiento-tipos";
import {
  Acumuladas,
  ArbolSegmentos,
  Bloques,
  VENTAS,
  VENTAS_16,
  intervalo,
} from "./segment-trees";
import {
  fotoArbol,
  fotoTira,
  idNodo,
  lineas,
  num,
  tramo,
  type Barra,
  type Celda,
  type PasoSegmento,
  type Tono,
} from "./segment-trees-foto";

const SUMAR_ARRAY = [
  "función suma(ventas, a, b):   # [a, b)",
  "    s ← 0",
  "    para cada i de a a b − 1:",
  "        s ← s + ventas[i]",
  "    devolver s",
];

const ACUMULADAS = [
  "# p[i] suma las i primeras ventas",
  "función suma(p, a, b):",
  "    devolver p[b] − p[a]",
  "",
  "función cambiar(p, i, d):     # sube d",
  "    para cada k de i + 1 a n:",
  "        p[k] ← p[k] + d",
];

const BLOQUES = [
  "función suma(a, b):",
  "    sueltos del borde izquierdo",
  "    + bloques enteros del centro",
  "    + sueltos del borde derecho",
  "",
  "función cambiar(i, v):",
  "    ventas[i] ← v",
  "    recalcular la suma de su bloque",
];

const CONSTRUIR = [
  "# las hojas ya son las ventas",
  "para cada nodo, de abajo arriba:",
  "    t[nodo] ← t[izq] + t[der]",
];

export function guionProblema(): PasoSegmento[] {
  const a = 2;
  const b = 6;
  const v: number[] = [...VENTAS];
  const pasos: PasoSegmento[] = [
    {
      texto:
        "Un panel guarda las ventas de cada día. Aquí hay 8 días, y las posiciones se cuentan desde 0. Ahora mismo cada casilla es un dato suelto.",
      foto: fotoTira(v),
      codigo: lineas(SUMAR_ARRAY),
      datos: [
        { nombre: "días", valor: "8" },
        { nombre: "casillas leídas", valor: "0" },
      ],
    },
    {
      texto: "Alguien pide cuánto se vendió del día 2 al 5.",
      foto: fotoTira(v, { rango: [a, b] }),
      predice: {
        enunciado: `escribimos ese rango como ${tramo(a, b)}: incluye el 2 y se detiene antes del 6. ¿Cuántas casillas debes leer para sumarlo?`,
        respuesta: b - a,
        opciones: opciones([1, 2, 4, 8]),
        pista: "Sin nada guardado, cada casilla del rango se lee una vez.",
      },
      codigo: lineas(SUMAR_ARRAY, 0),
    },
  ];
  let s = 0;
  const sumandos: number[] = [];
  for (let i = a; i < b; i++) {
    s += v[i]!;
    sumandos.push(v[i]!);
    const tonos = new Map<number, Tono>();
    for (let k = a; k <= i; k++) tonos.set(k, "foco");
    pasos.push({
      texto:
        i === a
          ? `Lee la posición ${i}: ${v[i]}. No hay atajo: el array solo sabe lo que hay en cada casilla.`
          : `Lee la posición ${i}: ${v[i]}. La suma va en ${s}.`,
      foto: fotoTira(v, {
        tonos,
        actual: i,
        rango: [a, b],
        pie: `${sumandos.join(" + ")} = ${s}`,
      }),
      codigo: lineas(SUMAR_ARRAY, 3),
      datos: [
        { nombre: "casillas leídas", valor: String(i - a + 1), activa: true },
        { nombre: "suma", valor: String(s) },
      ],
    });
  }
  v[1] = 10;
  pasos.push({
    texto:
      "Ahora una corrección: el día 1 no fue 3, fue 10. Escribes una casilla y ya está. Cambiar cuesta un paso.",
    foto: fotoTira(v, { tonos: new Map([[1, "foco"]]), actual: 1 }),
    codigo: lineas(SUMAR_ARRAY),
    datos: [{ nombre: "casillas escritas", valor: "1", activa: true }],
  });
  pasos.push({
    texto:
      "Leer un rango crece con el rango: O(n), un costo que crece igual que el número de datos. Con un millón de días, una sola consulta puede leer un millón de casillas. Y el panel recibe consultas y correcciones todo el tiempo.",
    foto: fotoTira(v),
    codigo: lineas(SUMAR_ARRAY),
    tabla: {
      columnas: ["Estructura", "Consultar", "Cambiar"],
      filas: [["array", "O(n)", "O(1)"]],
    },
  });
  return pasos;
}

const celdasP = (
  p: Acumuladas,
  hasta: number,
  tonos: ReadonlyMap<number, Tono> = new Map(),
): Celda[] =>
  p.p.map((x, i) => ({
    i,
    valor: i <= hasta ? num(x) : "",
    tono: tonos.get(i) ?? "normal",
  }));

export function guionAcumuladas(): PasoSegmento[] {
  const p = new Acumuladas(VENTAS);
  const v: number[] = [...VENTAS];
  const pasos: PasoSegmento[] = [
    {
      texto:
        "Otra idea: saca las cuentas antes de que pregunten. Sobre cada borde entre dos casillas guardamos cuánto se lleva sumado hasta ahí. Ese array se llama p, y p[i] es la suma de las i primeras ventas. Antes de la primera no hay nada: p[0] es 0.",
      foto: fotoTira(v, { acumuladas: celdasP(p, 0, new Map([[0, "foco"]])) }),
      codigo: lineas(ACUMULADAS, 0),
    },
  ];
  for (const i of [1, 2, 3]) {
    pasos.push({
      texto: `p[${i}] = p[${i - 1}] + ${v[i - 1]} = ${p.p[i]}.`,
      foto: fotoTira(v, {
        tonos: new Map([[i - 1, "cruza"]]),
        acumuladas: celdasP(p, i, new Map([[i, "foco"]])),
      }),
      codigo: lineas(ACUMULADAS, 0),
    });
  }
  pasos.push({
    texto: `Y así hasta el final. El último, ${p.p[8]}, es la suma de todo.`,
    foto: fotoTira(v, { acumuladas: celdasP(p, 8, new Map([[8, "foco"]])) }),
    codigo: lineas(ACUMULADAS, 0),
  });
  const [a, b] = [2, 6];
  pasos.push({
    texto: `Hay que sumar ${tramo(a, b)} otra vez.`,
    foto: fotoTira(v, { rango: [a, b], acumuladas: celdasP(p, 8) }),
    predice: {
      enunciado: "¿cuántas casillas de p necesitas leer para sumar ese rango?",
      respuesta: 2,
      opciones: opciones([1, 2, 4, 8]),
      pista:
        "Lo vendido hasta el borde 6 incluye lo que no quieres: lo vendido hasta el borde 2.",
    },
    codigo: lineas(ACUMULADAS, 2),
  });
  pasos.push({
    texto: `Hasta el borde ${b} se vendió ${p.p[b]}; hasta el borde ${a}, ${p.p[a]}. La resta deja justo lo del medio: ${p.consultar(a, b)}. Comprueba: 7 + 1 + 4 + 2. Una resta, sin recorrer nada: O(1), siempre el mismo costo.`,
    foto: fotoTira(v, {
      rango: [a, b],
      acumuladas: celdasP(
        p,
        8,
        new Map([
          [a, "foco"],
          [b, "foco"],
        ]),
      ),
      pie: `p[${b}] − p[${a}] = ${p.p[b]} − ${p.p[a]} = ${p.consultar(a, b)}`,
    }),
    codigo: lineas(ACUMULADAS, 2),
    datos: [{ nombre: "casillas leídas", valor: "2", activa: true }],
  });
  pasos.push({
    texto: "Llega la corrección: la posición 1 pasa de 3 a 10. Sube 7.",
    foto: fotoTira(v, {
      tonos: new Map([[1, "foco"]]),
      acumuladas: celdasP(p, 8),
    }),
    predice: {
      enunciado: "¿cuántas casillas de p hay que reescribir?",
      respuesta: 7,
      opciones: opciones([1, 2, 7, 8]),
      pista: "Cada suma que incluye la posición 1 está mal ahora.",
    },
    codigo: lineas(ACUMULADAS, 4),
  });
  const escrituras = p.actualizar(1, 10);
  const nuevos = p.p;
  v[1] = 10;
  const vistos = new Map<number, Tono>();
  escrituras.forEach((e, k) => {
    vistos.set(e.i, "foco");
    const celdas = nuevos.map((x, i) => ({
      i,
      valor: num(i > e.i && i >= 2 ? x - 7 : x),
      tono: vistos.get(i) ?? "normal",
    }));
    pasos.push({
      texto: `Escritura ${k + 1} de ${escrituras.length}: p[${e.i}] pasa de ${e.antes} a ${e.despues}.`,
      foto: fotoTira(v, {
        tonos: new Map([[1, "cruza"]]),
        acumuladas: celdas,
      }),
      codigo: lineas(ACUMULADAS, 6),
      datos: [
        {
          nombre: "casillas escritas",
          valor: String(k + 1),
          activa: true,
        },
      ],
    });
  });
  pasos.push({
    texto:
      "Las dos ideas se reparten mal el trabajo: lo barato de una es lo caro de la otra. Con 1000 consultas y 1000 cambios sobre un millón de datos, cualquiera de las dos hace del orden de mil millones de pasos.",
    foto: fotoTira(v, { acumuladas: celdasP(p, 8) }),
    tabla: {
      columnas: ["Estructura", "Consultar", "Cambiar", "1000 y 1000"],
      filas: [
        ["array", "O(n)", "O(1)", "unos 10⁹"],
        ["sumas acumuladas", "O(1)", "O(n)", "unos 10⁹"],
      ],
    },
    codigo: lineas(ACUMULADAS),
  });
  return pasos;
}

const barraBloque = (
  b: Bloques,
  k: number,
  tono: Tono,
  actual = false,
): Barra => ({
  id: `b${k}`,
  l: k * b.tam,
  r: (k + 1) * b.tam,
  fila: 0,
  valor: num(b.sumas[k]!),
  tono,
  actual,
});

export function guionBloques(): PasoSegmento[] {
  const b = new Bloques(VENTAS_16, 4);
  const bloques = (
    tonos: ReadonlyMap<number, Tono> = new Map(),
    actual?: number,
  ) =>
    b.sumas.map((_, k) =>
      barraBloque(b, k, tonos.get(k) ?? "normal", k === actual),
    );
  const v = () => b.valores;
  const pasos: PasoSegmento[] = [
    {
      texto:
        "Un punto medio. Parte el array en bloques de 4 y guarda encima la suma de cada bloque. Cada barra está justo sobre las casillas que resume.",
      foto: fotoTira(v(), { fila: 1, extra: bloques() }),
      codigo: lineas(BLOQUES),
    },
  ];
  const [a, c] = [3, 14];
  const { piezas, total } = b.consultar(a, c);
  pasos.push({
    texto: `Suma ${tramo(a, c)}: son ${c - a} casillas.`,
    foto: fotoTira(v(), { fila: 1, extra: bloques(), rango: [a, c] }),
    predice: {
      enunciado:
        "¿cuántos datos guardados debes leer si usas los bloques enteros?",
      respuesta: piezas.length,
      opciones: opciones([3, 5, 7, 11]),
      pista:
        "Un bloque que queda entero dentro se lee de una vez. Las casillas sueltas de los bordes se leen una a una.",
    },
    codigo: lineas(BLOQUES, 0),
  });
  const tb = new Map<number, Tono>();
  const tc = new Map<number, Tono>();
  const sumandos: number[] = [];
  piezas.forEach((p, k) => {
    sumandos.push(p.valor);
    if (p.tipo === "bloque") tb.set(p.i, "foco");
    else tc.set(p.i, "foco");
    const de = p.tipo === "bloque" ? `b${p.i}` : idNodo(16 + p.i);
    pasos.push({
      texto:
        p.tipo === "bloque"
          ? `El bloque ${tramo(p.i * 4, p.i * 4 + 4)} queda entero dentro: una lectura vale por 4 casillas.`
          : `La posición ${p.i} se queda suelta: su bloque no entra entero en el rango.`,
      foto: fotoTira(v(), {
        fila: 1,
        extra: bloques(tb, p.tipo === "bloque" ? p.i : undefined),
        tonos: new Map(tc),
        actual: p.tipo === "suelta" ? p.i : undefined,
        rango: [a, c],
        pie: `${sumandos.join(" + ")}${k === piezas.length - 1 ? ` = ${total}` : ""}`,
        vuelos: [{ de, a: "pie", texto: num(p.valor) }],
      }),
      codigo: lineas(BLOQUES, p.tipo === "bloque" ? 2 : p.i < 4 ? 1 : 3),
      datos: [
        { nombre: "lecturas", valor: String(k + 1), activa: true },
        { nombre: "casillas del rango", valor: String(c - a) },
      ],
    });
  });
  const escritos = b.actualizar(9, 12);
  pasos.push({
    texto: `Cambiar también es barato: la posición 9 pasa a 12 y solo se tocan ${escritos} datos, la casilla y la suma de su bloque.`,
    foto: fotoTira(v(), {
      fila: 1,
      extra: bloques(new Map([[2, "foco"]]), 2),
      tonos: new Map([[9, "foco"]]),
      actual: 9,
    }),
    codigo: lineas(BLOQUES, [6, 7]),
    datos: [{ nombre: "escrituras", valor: String(escritos), activa: true }],
  });
  pasos.push({
    texto:
      "Con un millón de datos y bloques de 1000, consultar lee unos 1000 bloques más hasta 2000 sueltas: unos 3000 pasos en lugar de un millón. Cambiar sigue costando 2.",
    foto: fotoTira(v(), { fila: 1, extra: bloques() }),
    filas: [
      { nombre: "array, consulta", valor: 1_000_000 },
      { nombre: "bloques, consulta", valor: 3000, foco: true },
      { nombre: "bloques, cambio", valor: 2 },
    ],
    titulo: "Pasos con un millón de datos",
    codigo: lineas(BLOQUES),
  });
  const arbol = new ArbolSegmentos(b.valores);
  pasos.push({
    texto:
      "¿Y si no te quedas en un solo tamaño? Bloques de 2 encima de los valores, de 4 encima de esos, de 8, de 16. Una pirámide de resúmenes.",
    foto: fotoArbol(arbol, { resto: "tenue" }),
    codigo: lineas(BLOQUES),
  });
  return pasos;
}

export const CUATRO = [5, 3, 7, 1];

export function guionIdea(): PasoSegmento[] {
  const a = new ArbolSegmentos(CUATRO);
  const ver = (...nodos: number[]) => ({
    ver: (i: number) => i >= a.n || nodos.includes(i),
  });
  const leer = (nodo: number): Dato[] => {
    const [l, r] = intervalo(nodo, a.n);
    return [
      { nombre: "cubre", valor: tramo(l, r), activa: true },
      { nombre: "guarda", valor: num(a.t[nodo]!) },
    ];
  };
  return [
    {
      texto:
        "Toma solo 4 ventas. Cada casilla resume un tramo de una sola posición: ella misma.",
      foto: fotoArbol(a, ver()),
      codigo: lineas(CONSTRUIR),
    },
    {
      texto:
        "Pon una caja sobre las dos primeras, tan ancha como ellas. Guarda su suma: 5 + 3 = 8. Esa caja se llama nodo, y cubre el intervalo [0, 2).",
      foto: fotoArbol(a, {
        ...ver(2),
        tonos: new Map([[2, "foco"]]),
        actual: 2,
        vuelos: [
          { de: idNodo(4), a: idNodo(2), texto: "5" },
          { de: idNodo(5), a: idNodo(2), texto: "3" },
        ],
      }),
      datos: leer(2),
      codigo: lineas(CONSTRUIR, 2),
    },
    {
      texto: "Lo mismo sobre las otras dos: 7 + 1 = 8, y cubre [2, 4).",
      foto: fotoArbol(a, {
        ...ver(2, 3),
        tonos: new Map([[3, "foco"]]),
        actual: 3,
        vuelos: [
          { de: idNodo(6), a: idNodo(3), texto: "7" },
          { de: idNodo(7), a: idNodo(3), texto: "1" },
        ],
      }),
      datos: leer(3),
      codigo: lineas(CONSTRUIR, 2),
    },
    {
      texto:
        "Y una caja que cubre todo: 8 + 8 = 16. Fíjate: no volvió a mirar las ventas, solo las dos cajas de debajo, que se llaman sus hijos.",
      foto: fotoArbol(a, {
        tonos: new Map([[1, "foco"]]),
        actual: 1,
        vuelos: [
          { de: idNodo(2), a: idNodo(1), texto: "8" },
          { de: idNodo(3), a: idNodo(1), texto: "8" },
        ],
      }),
      datos: leer(1),
      codigo: lineas(CONSTRUIR, 2),
    },
    {
      texto:
        "Esta pirámide es un segment tree. La caja de arriba es la raíz, las de abajo son las hojas, y cada nodo guarda el resumen de su intervalo. Toca cualquier nodo y mira qué valores resume.",
      foto: fotoArbol(a),
      codigo: lineas(CONSTRUIR),
    },
  ];
}

export function guionConstruir(): PasoSegmento[] {
  const a = new ArbolSegmentos(VENTAS);
  const hechos = new Set<number>();
  const pasos: PasoSegmento[] = [
    {
      texto:
        "Con 8 valores, igual. Empieza con las hojas y sube: cada nodo suma a sus dos hijos.",
      foto: fotoArbol(a, { ver: (i) => i >= a.n }),
      codigo: lineas(CONSTRUIR, 0),
      datos: [
        { nombre: "nodos", valor: "8" },
        { nombre: "sumas hechas", valor: "0" },
      ],
    },
  ];
  a.construir().forEach((c, k) => {
    const iz = 2 * c.nodo;
    const de = iz + 1;
    const [l, r] = intervalo(c.nodo, a.n);
    const ver = new Set(hechos);
    if (c.nodo === 3)
      pasos.push({
        texto: `Le toca al nodo de ${tramo(l, r)}.`,
        foto: fotoArbol(a, {
          ver: (i) => i >= a.n || ver.has(i),
          tonos: new Map([
            [iz, "cruza"],
            [de, "cruza"],
          ]),
        }),
        predice: {
          enunciado: `¿cuánto guarda el nodo que cubre ${tramo(l, r)}?`,
          respuesta: c.valor,
          opciones: opciones([6, 14, 20, 36]),
          pista: `Suma lo que guardan sus dos hijos: ${a.t[iz]} y ${a.t[de]}.`,
        },
        codigo: lineas(CONSTRUIR, 2),
      });
    hechos.add(c.nodo);
    const vistos = new Set(hechos);
    pasos.push({
      texto: `${tramo(l, r)}: ${a.t[iz]} + ${a.t[de]} = ${c.valor}.`,
      foto: fotoArbol(a, {
        ver: (i) => i >= a.n || vistos.has(i),
        tonos: new Map([[c.nodo, "foco"]]),
        actual: c.nodo,
        vuelos: [
          { de: idNodo(iz), a: idNodo(c.nodo), texto: num(a.t[iz]!) },
          { de: idNodo(de), a: idNodo(c.nodo), texto: num(a.t[de]!) },
        ],
      }),
      codigo: lineas(CONSTRUIR, 2),
      datos: [
        { nombre: "nodos", valor: String(8 + k + 1) },
        { nombre: "sumas hechas", valor: String(k + 1), activa: true },
      ],
    });
  });
  pasos.push({
    texto:
      "Son 15 nodos para 8 valores: 2n − 1, unas dos veces el array. Cada fila tiene la mitad de nodos que la de abajo, y cada nodo se sumó una sola vez.",
    foto: fotoArbol(a),
    codigo: lineas(CONSTRUIR),
    datos: [
      { nombre: "nodos", valor: "15", activa: true },
      { nombre: "sumas hechas", valor: "7" },
    ],
  });
  return pasos;
}
