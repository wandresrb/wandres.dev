import { opciones } from "./crecimiento-tipos";
import {
  ArbolSegmentos,
  VENTAS,
  VENTAS_16,
  intervalo,
  recorrer,
  type Caso,
  type Visita,
} from "./segment-trees";
import {
  fotoArbol,
  idNodo,
  lineas,
  num,
  tramo,
  type OpcionesFoto,
  type PasoSegmento,
  type Tono,
} from "./segment-trees-foto";
import { CUATRO } from "./segment-trees-guiones";
import { peorCobertura, peorRango } from "./segment-trees-medidas";

export const CONSULTA = [
  "función suma(nodo, l, r, a, b):  # nodo: [l, r)",
  "    si no toca [a, b): devolver 0",
  "    si queda dentro: devolver t[nodo]",
  "    m ← (l + r) / 2",
  "    devolver suma(izq, l, m, a, b)",
  "           + suma(der, m, r, a, b)",
];

const ACTUALIZAR = [
  "función cambiar(i, v):",
  "    escribir v en la hoja de i",
  "    mientras no llegues a la raíz:",
  "        sube al padre",
  "        padre ← izq + der",
];

const LINEA_CASO: Record<Caso, number[]> = {
  fuera: [1],
  dentro: [2],
  cruza: [3, 4, 5],
};

const NOMBRE_CASO: Record<Caso, string> = {
  fuera: "fuera",
  dentro: "dentro",
  cruza: "se cruza",
};

const TONO_CASO: Record<Caso, Tono> = {
  fuera: "fuera",
  dentro: "foco",
  cruza: "cruza",
};

function pasosConsulta(
  a: ArbolSegmentos,
  x: number,
  y: number,
  pregunta: (v: Visita, k: number) => boolean = () => false,
): PasoSegmento[] {
  const { visitas, total } = a.consultar(x, y);
  const pasos: PasoSegmento[] = [];
  const tonos = new Map<number, Tono>();
  const aportes: number[] = [];
  visitas.forEach((v, k) => {
    const rango = tramo(v.l, v.r);
    const base: OpcionesFoto = { rango: [x, y], tonos: new Map(tonos) };
    if (pregunta(v, k))
      pasos.push({
        texto: `Toca el nodo ${rango}.`,
        foto: fotoArbol(a, {
          ...base,
          actual: v.nodo,
          ...(aportes.length ? { pie: aportes.join(" + ") } : {}),
        }),
        predice: {
          enunciado: `compara ${rango} con ${tramo(x, y)}. ¿Qué hace este nodo?`,
          respuesta: v.caso,
          opciones: [
            { valor: "fuera", etiqueta: "No toca: aporta 0" },
            { valor: "dentro", etiqueta: "Está dentro: responde" },
            { valor: "cruza", etiqueta: "Se cruza: baja" },
          ],
          pista:
            "Mira las dos líneas: marcan los bordes del rango. ¿Atraviesan el nodo?",
        },
        codigo: lineas(CONSULTA, 0),
        datos: [
          { nombre: "nodo", valor: rango, activa: true },
          { nombre: "caso", valor: "?" },
          { nombre: "suma", valor: num(sumar(aportes)) },
        ],
      });
    tonos.set(v.nodo, TONO_CASO[v.caso]);
    if (v.caso === "dentro") aportes.push(a.t[v.nodo]!);
    pasos.push({
      texto:
        v.caso === "cruza"
          ? `${rango} se cruza con ${tramo(x, y)}: una parte queda dentro y otra fuera. Su resumen no sirve entero, así que pregunta a sus dos hijos.`
          : v.caso === "dentro"
            ? `${rango} queda entero dentro. Responde ${num(a.t[v.nodo]!)} y no baja: lo de abajo ya está resumido aquí.`
            : `${rango} no toca el rango. Aporta 0 y termina.`,
      foto: fotoArbol(a, {
        rango: [x, y],
        tonos: new Map(tonos),
        actual: v.nodo,
        pie: aportes.length
          ? `${aportes.join(" + ")}${k === visitas.length - 1 ? ` = ${total}` : ""}`
          : undefined,
        vuelos:
          v.caso === "dentro"
            ? [{ de: idNodo(v.nodo), a: "pie", texto: num(a.t[v.nodo]!) }]
            : [],
      }),
      codigo: lineas(CONSULTA, LINEA_CASO[v.caso]),
      datos: [
        { nombre: "nodo", valor: rango, activa: true },
        { nombre: "caso", valor: NOMBRE_CASO[v.caso] },
        { nombre: "suma", valor: aportes.length ? num(sumar(aportes)) : "0" },
      ],
    });
  });
  return pasos;
}

const sumar = (v: readonly number[]) => v.reduce((s, x) => s + x, 0);

export function guionTresCasos(): PasoSegmento[] {
  const a = new ArbolSegmentos(CUATRO);
  const pasos: PasoSegmento[] = [
    {
      texto:
        "Quieres sumar [1, 3): 3 + 7. Las dos líneas marcan los bordes. Se empieza por la raíz, y cada nodo compara su intervalo con el rango. Solo hay tres casos.",
      foto: fotoArbol(a, { rango: [1, 3] }),
      codigo: lineas(CONSULTA),
    },
    ...pasosConsulta(a, 1, 3),
  ];
  pasos.push({
    texto:
      "Total: 10. Mira ahora [0, 4), que pide todo: la raíz queda dentro y responde 16 en un solo paso. Cuanto mayor es el trozo resumido, antes se detiene la bajada.",
    foto: fotoArbol(a, {
      rango: [0, 4],
      tonos: new Map([[1, "foco"]]),
      actual: 1,
      pie: "16",
      resto: "tenue",
    }),
    codigo: lineas(CONSULTA, 2),
    datos: [{ nombre: "nodos visitados", valor: "1", activa: true }],
  });
  return pasos;
}

export function guionConsultar(): PasoSegmento[] {
  const a = new ArbolSegmentos(VENTAS);
  const [x, y] = [1, 6];
  const { visitas, total } = a.consultar(x, y);
  const pasos: PasoSegmento[] = [
    {
      texto: `Ahora con 8 valores: suma ${tramo(x, y)}. Te toca decidir a ti en algunos nodos.`,
      foto: fotoArbol(a, { rango: [x, y] }),
      codigo: lineas(CONSULTA),
    },
    ...pasosConsulta(
      a,
      x,
      y,
      (v) => v.nodo === 5 || v.nodo === 3 || v.nodo === 7,
    ),
  ];
  const tonos = new Map(
    visitas.map((v) => [v.nodo, TONO_CASO[v.caso]] as const),
  );
  pasos.push({
    texto: `Total: ${total}. Comprueba: 3 + 7 + 1 + 4 + 2 = ${total}. Bastaron tres nodos, y las casillas de dentro ni se miraron.`,
    foto: fotoArbol(a, {
      rango: [x, y],
      tonos,
      resto: "tenue",
      pie: `3 + 8 + 6 = ${total}`,
    }),
    tabla: {
      columnas: ["Nodo", "Con [1, 6)", "Acción", "Aporta"],
      filas: visitas.map((v) => [
        `${num(a.t[v.nodo]!)} ${tramo(v.l, v.r)}`,
        NOMBRE_CASO[v.caso],
        v.caso === "cruza" ? "baja" : "fin",
        v.caso === "cruza" ? "" : v.caso === "dentro" ? num(a.t[v.nodo]!) : "0",
      ]),
    },
    codigo: lineas(CONSULTA),
  });
  return pasos;
}

function pasosCubrir(a: ArbolSegmentos, x: number, y: number): PasoSegmento[] {
  const { usados, total } = a.consultar(x, y);
  const tonos = new Map(usados.map((i) => [i, "foco"] as const));
  const casillas = y - x;
  const pie = `${usados.map((i) => num(a.t[i]!)).join(" + ")}${usados.length > 1 ? ` = ${total}` : ""}`;
  return [
    {
      texto: `Rango ${tramo(x, y)}: ${casillas === 1 ? "una casilla" : `${casillas} casillas`}.`,
      foto: fotoArbol(a, { rango: [x, y] }),
      predice: {
        enunciado: `¿cuántos nodos bastan para cubrir ${tramo(x, y)} exactamente?`,
        respuesta: usados.length,
        opciones: opciones([1, 2, 3, 4]),
        pista:
          "Busca los nodos más anchos que quepan enteros entre las dos líneas. Cada casilla debe quedar cubierta una sola vez.",
      },
      codigo: lineas(CONSULTA),
      datos: [{ nombre: "rango", valor: tramo(x, y), activa: true }],
    },
    {
      texto:
        usados.length === 1
          ? `Un solo nodo: alguien ya guardó justo esa suma.`
          : usados.length === casillas
            ? `${usados.length} nodos, tantos como casillas: aquí no había resúmenes que encajaran. Con rangos largos la diferencia crece.`
            : `${usados.length} nodos en lugar de ${casillas} casillas. Encajan sin hueco y sin solaparse.`,
      foto: fotoArbol(a, {
        rango: [x, y],
        tonos,
        resto: "tenue",
        pie,
        vuelos: usados.map((i) => ({
          de: idNodo(i),
          a: "pie",
          texto: num(a.t[i]!),
        })),
      }),
      codigo: lineas(CONSULTA, 2),
      datos: [
        { nombre: "rango", valor: tramo(x, y) },
        { nombre: "nodos", valor: String(usados.length), activa: true },
        { nombre: "casillas", valor: String(casillas) },
      ],
    },
  ];
}

export const guionRango = (x: number, y: number) =>
  pasosCubrir(new ArbolSegmentos(VENTAS), x, y);

export function guionCubrir(): PasoSegmento[] {
  const a = new ArbolSegmentos(VENTAS);
  return [
    ...pasosCubrir(a, 1, 6),
    ...pasosCubrir(a, 0, 8),
    ...pasosCubrir(a, 1, 7),
    {
      texto:
        "Ahora elige tú: arrastra sobre las ventas, o mueve Desde y Hasta. Cada rango te pregunta otra vez. Busca uno que pida muchos nodos.",
      foto: fotoArbol(a),
      codigo: lineas(CONSULTA),
    },
  ];
}

export function guionDosBordes(): PasoSegmento[] {
  const a = new ArbolSegmentos(VENTAS_16);
  const [x, y] = [1, 15];
  const visitas = recorrer(a.n, x, y);
  const niveles = Math.log2(a.n) + 1;
  const tonos = new Map<number, Tono>();
  const cuentas = new Array<string | undefined>(niveles).fill(undefined);
  const pasos: PasoSegmento[] = [
    {
      texto: `Un rango largo: ${tramo(x, y)} sobre 16 valores. ¿Por qué nunca hacen falta muchos nodos? Sigue la consulta fila por fila. Las dos líneas son los únicos bordes del rango.`,
      foto: fotoArbol(a, { rango: [x, y] }),
      codigo: lineas(CONSULTA),
    },
  ];
  for (let nivel = 0; nivel < niveles; nivel++) {
    const fila = visitas.filter((v) => v.nivel === nivel);
    const cruzan = fila.filter((v) => v.caso === "cruza").length;
    const usan = fila.filter((v) => v.caso === "dentro").length;
    if (nivel === 2)
      pasos.push({
        texto: "Esta fila tiene 4 nodos en juego.",
        foto: fotoArbol(a, {
          rango: [x, y],
          tonos: new Map(tonos),
          cuentas: [...cuentas],
        }),
        predice: {
          enunciado:
            "¿cuántos nodos de esta fila atraviesa alguna de las dos líneas?",
          respuesta: cruzan,
          opciones: opciones([1, 2, 3, 4]),
          pista: "Una línea atraviesa un solo nodo por fila. Y hay dos líneas.",
        },
        codigo: lineas(CONSULTA),
      });
    for (const v of fila) tonos.set(v.nodo, TONO_CASO[v.caso]);
    cuentas[nivel] = usan ? `usa ${usan}` : "usa 0";
    pasos.push({
      texto:
        cruzan > 0
          ? `Fila ${nivel}: ${cruzan === 1 ? "un nodo contiene" : `${cruzan} nodos contienen`} un borde y ${cruzan === 1 ? "baja" : "bajan"}.${usan ? ` Los ${usan} que quedan dentro responden y paran.` : ""}`
          : `Fila ${nivel}: las hojas. Las que quedan dentro responden y las de fuera aportan 0.`,
      foto: fotoArbol(a, {
        rango: [x, y],
        tonos: new Map(tonos),
        cuentas: [...cuentas],
      }),
      codigo: lineas(CONSULTA, usan ? [2, 3] : 3),
      datos: [
        { nombre: "fila", valor: String(nivel), activa: true },
        { nombre: "con un borde", valor: String(cruzan) },
        { nombre: "usados", valor: String(usan) },
      ],
    });
  }
  const m = peorRango(a.n);
  pasos.push({
    texto: `Un nodo solo baja si contiene un borde, y el rango tiene dos bordes. En cada fila bajan como mucho 2, tienen 4 hijos, y como mucho 2 de ellos son útiles: los otros dos también contienen un borde o caen fuera. ${m.usados} nodos usados aquí; ${m.visitas} visitados.`,
    foto: fotoArbol(a, { rango: [x, y], tonos, cuentas: [...cuentas] }),
    codigo: lineas(CONSULTA),
    datos: [
      { nombre: "nodos usados", valor: String(m.usados), activa: true },
      { nombre: "nodos visitados", valor: String(m.visitas) },
    ],
  });
  const tamanos = [8, 16, 32, 64, 128, 256];
  const peores = tamanos.map((n) => ({ n, ...peorCobertura(n) }));
  const millon = 2 ** 20;
  const grande = peorRango(millon);
  pasos.push({
    texto:
      "Aquí se probaron todos los rangos posibles de cada tamaño, uno por uno. Doblar los datos añade una fila, y una fila añade como mucho 2 nodos. log₂ n es cuántas veces puedes partir n por la mitad, o sea cuántas filas hay: en total, unos 2 log₂ n nodos.",
    medida: {
      forma: "linea",
      eje: tamanos,
      ejeNombre: "número de valores",
      series: [
        {
          nombre: "más nodos usados, medido",
          valores: peores.map((p) => p.usados),
          foco: true,
        },
        { nombre: "2 log₂ n", valores: tamanos.map((n) => 2 * Math.log2(n)) },
      ],
    },
    titulo: "El peor rango de cada tamaño",
    codigo: lineas(CONSULTA),
  });
  pasos.push({
    texto: `Con ${num(millon)} valores, unos un millón, hay 20 filas bajo la raíz. El peor rango probado visita ${grande.visitas} nodos, frente a recorrer hasta un millón de casillas.`,
    tabla: {
      columnas: ["Valores", "Filas", "Peor: nodos usados", "Peor: visitas"],
      filas: [
        ...peores.map((p) => [
          num(p.n),
          String(Math.log2(p.n) + 1),
          String(p.usados),
          String(p.visitas),
        ]),
        [num(millon), "21", String(grande.usados), String(grande.visitas)],
      ],
    },
    codigo: lineas(CONSULTA),
  });
  return pasos;
}

export function guionActualizar(): PasoSegmento[] {
  const a = new ArbolSegmentos(VENTAS);
  const [pos, nuevo] = [2, 1];
  const delta = nuevo - a.t[a.n + pos]!;
  const camino = new Map<number, Tono>();
  const pasos: PasoSegmento[] = [
    {
      texto: `La posición ${pos} pasa de 7 a ${nuevo}. Solo se equivocan los nodos cuyo intervalo contiene esa posición.`,
      foto: fotoArbol(a, { rango: [pos, pos + 1] }),
      predice: {
        enunciado: "¿cuántos nodos hay que recalcular, contando la hoja?",
        respuesta: 4,
        opciones: opciones([1, 4, 8, 15]),
        pista:
          "Sigue la línea desde la casilla hacia arriba: un nodo por fila la contiene.",
      },
      codigo: lineas(ACTUALIZAR),
    },
  ];
  const subida = a.actualizar(pos, nuevo);
  const estado = new ArbolSegmentos(VENTAS);
  subida.forEach((s, k) => {
    estado.t[s.p] = s.despues;
    camino.set(s.p, "foco");
    const [l, r] = intervalo(s.p, a.n);
    const hoja = k === 0;
    pasos.push({
      texto: hoja
        ? `Escribes ${nuevo} en la hoja. Es un cambio de ${num(delta)}.`
        : s.p === 1
          ? `La raíz pasa de ${s.antes} a ${s.despues}: bajó justo lo que bajó ese valor.`
          : `El padre, ${tramo(l, r)}, se recalcula con sus dos hijos: de ${s.antes} a ${s.despues}.`,
      foto: fotoArbol(estado, {
        tonos: new Map(camino),
        actual: s.p,
        rango: [pos, pos + 1],
        vuelos: hoja
          ? []
          : [
              {
                de: idNodo(s.p * 2 + (subida[k - 1]!.p & 1)),
                a: idNodo(s.p),
                texto: num(delta),
              },
            ],
      }),
      codigo: lineas(ACTUALIZAR, hoja ? 1 : 4),
      datos: [
        { nombre: "nodo", valor: tramo(l, r), activa: true },
        { nombre: "antes", valor: num(s.antes) },
        { nombre: "ahora", valor: num(s.despues) },
      ],
    });
  });
  pasos.push({
    texto:
      "Cuatro nodos, uno por fila. Los demás siguen valiendo: ninguno de sus intervalos contiene la posición 2, así que su suma no cambió. El costo es el número de filas: O(log n).",
    foto: fotoArbol(estado, { tonos: camino, resto: "tenue" }),
    tabla: {
      columnas: ["Valores", "Nodos recalculados"],
      filas: [4, 8, 32, 2 ** 20].map((n) => [num(n), String(Math.log2(n) + 1)]),
    },
    codigo: lineas(ACTUALIZAR),
  });
  return pasos;
}
