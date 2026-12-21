import { opciones, type Dato } from "./crecimiento-tipos";
import {
  ArbolPerezoso,
  ArbolSegmentos,
  OPERACIONES,
  VENTAS,
  arbolDeTramos,
  intervalo,
  medianaDe,
  type EventoPerezoso,
  type NombreOperacion,
  type Tramo,
} from "./segment-trees";
import {
  fotoArbol,
  idNodo,
  lineas,
  num,
  tramo,
  type Foto,
  type PasoSegmento,
  type Tarjeta,
  type Tono,
} from "./segment-trees-foto";
import {
  medirMezcla,
  nodosDinamicos,
  peorCobertura,
} from "./segment-trees-medidas";

export const VALORES_OP = [2, 9, 1, 3, 8, 7, 9, 9];

const SIGNO: Record<NombreOperacion, string> = {
  suma: "+",
  minimo: "mín",
  maximo: "máx",
  mediana: "med",
};

const PADRE = (nombre: NombreOperacion) => [
  "# un padre solo ve a sus dos hijos",
  `t[p] ← ${nombre === "suma" ? "t[izq] + t[der]" : `${SIGNO[nombre]}(t[izq], t[der])`}`,
];

const SOBRE = (nombre: NombreOperacion, x: number, y: number) => {
  const a = new ArbolSegmentos(VALORES_OP, nombre);
  const op = OPERACIONES[nombre];
  const dice = a.consultar(x, y).total;
  const real = op.deVerdad(VALORES_OP.slice(x, y));
  return { a, op, dice, real };
};

function falsos(a: ArbolSegmentos, nombre: NombreOperacion) {
  const m = new Map<number, Tono>();
  for (let i = 1; i < a.n; i++) {
    const [l, r] = intervalo(i, a.n);
    if (a.t[i] !== OPERACIONES[nombre].deVerdad(VALORES_OP.slice(l, r)))
      m.set(i, "mal");
  }
  return m;
}

export function guionOperacion(
  nombre: NombreOperacion,
  x = 2,
  y = 8,
): PasoSegmento[] {
  const { a, op, dice, real } = SOBRE(nombre, x, y);
  const usados = a.consultar(x, y).usados;
  const codigo = PADRE(nombre);
  const mal = falsos(a, nombre);
  const unir = (p: number, q: number) => num(op.juntar(p, q));
  const [p, q, s] = [VALORES_OP[0]!, VALORES_OP[1]!, VALORES_OP[2]!];
  const izquierda = op.juntar(op.juntar(p, q), s);
  const derecha = op.juntar(p, op.juntar(q, s));
  const acierta = dice === real;
  return [
    {
      texto: `Otro array, y ahora cada nodo guarda ${op.nombre === "suma" ? "la suma" : op.nombre === "minimo" ? "el mínimo" : op.nombre === "maximo" ? "el máximo" : "la mediana, el valor del centro una vez ordenados"}. Cámbialo arriba. La regla es la misma: un padre se calcula con sus hijos, sin mirar los valores.`,
      foto: fotoArbol(a),
      codigo: lineas(codigo, 1),
      datos: [{ nombre: "operación", valor: op.rotulo, activa: true }],
    },
    {
      texto: `Pide ${tramo(x, y)}. Se juntan ${usados.length === 1 ? "el nodo" : `los ${usados.length} nodos`} que lo cubren.`,
      foto: fotoArbol(a, {
        rango: [x, y],
        tonos: new Map(usados.map((i) => [i, "foco"] as const)),
        resto: "tenue",
        pie: `el árbol dice ${num(dice)}`,
        vuelos: usados.map((i) => ({
          de: idNodo(i),
          a: "pie",
          texto: num(a.t[i]!),
        })),
      }),
      codigo: lineas(codigo),
      datos: [
        { nombre: "rango", valor: tramo(x, y) },
        { nombre: "el árbol dice", valor: num(dice), activa: true },
      ],
    },
    {
      texto: acierta
        ? `Mira los valores uno por uno: ${num(real)}. Coincide.${nombre === "mediana" ? " Fue casualidad en este rango: busca otro." : ""}`
        : `Mira los valores uno por uno: ${num(real)}. El árbol dijo ${num(dice)}. La mediana de dos mitades no permite calcular la de la unión. Los nodos marcados guardan un resumen falso.`,
      foto: fotoArbol(a, {
        rango: [x, y],
        tonos: mal,
        marcas: new Map([...mal.keys()].map((i) => [i, "falso"] as const)),
        pie: `el árbol dice ${num(dice)} · de verdad ${num(real)}`,
      }),
      codigo: lineas(codigo),
      datos: [
        { nombre: "el árbol dice", valor: num(dice) },
        { nombre: "de verdad", valor: num(real), activa: acierta },
      ],
    },
    {
      texto: op.asociativa
        ? `Por qué funciona: da igual cómo se agrupe. Agrupar es justo lo que hace el árbol, que junta lo que le conviene. Una operación así se llama asociativa. Prueba la mediana.`
        : `El árbol agrupa como le conviene, y aquí agrupar cambia el resultado. La operación no es asociativa. Tampoco sirve el valor más frecuente: los más frecuentes de cada mitad no dan el de la unión.`,
      tarjetas: [
        {
          titulo: `(${p} ${SIGNO[nombre]} ${q}) ${SIGNO[nombre]} ${s}`,
          filas: [
            [`${p} ${SIGNO[nombre]} ${q}`, unir(p, q)],
            ["resultado", num(izquierda)],
          ],
          activa: izquierda === derecha,
          mal: izquierda !== derecha,
        },
        {
          titulo: `${p} ${SIGNO[nombre]} (${q} ${SIGNO[nombre]} ${s})`,
          filas: [
            [`${q} ${SIGNO[nombre]} ${s}`, unir(q, s)],
            ["resultado", num(derecha)],
          ],
          activa: izquierda === derecha,
          mal: izquierda !== derecha,
        },
      ],
      codigo: lineas(codigo),
    },
  ];
}

const MINIMO = (neutro: string) => [
  "función mínimo(nodo, l, r, a, b):",
  `    si no toca [a, b): devolver ${neutro}`,
  "    si queda dentro: devolver t[nodo]",
  "    m ← (l + r) / 2",
  "    devolver mín(mínimo(izq, l, m, a, b),",
  "                 mínimo(der, m, r, a, b))",
];

export function guionNeutro(cero: boolean): PasoSegmento[] {
  const a = new ArbolSegmentos(VENTAS, "minimo");
  const neutro = cero ? 0 : Infinity;
  const [x, y] = [1, 6];
  const { visitas, total } = a.consultar(x, y, neutro);
  const codigo = MINIMO(num(neutro));
  const tonos = new Map<number, Tono>();
  const pasos: PasoSegmento[] = [
    {
      texto:
        "Para el mínimo cambian dos líneas: el padre guarda el menor de sus hijos, y la consulta devuelve el menor de los nodos que usa. Lo difícil es qué devuelve un nodo fuera del rango.",
      foto: fotoArbol(a, { rango: [x, y] }),
      codigo: lineas(codigo),
    },
  ];
  const fuera = visitas.filter((v) => v.caso !== "cruza");
  const trozos: string[] = [];
  let actual = Infinity;
  for (const v of fuera) {
    const valor = v.caso === "fuera" ? neutro : a.t[v.nodo]!;
    actual = Math.min(actual, valor);
    trozos.push(num(valor));
    tonos.set(v.nodo, v.caso === "fuera" ? (cero ? "mal" : "fuera") : "foco");
    pasos.push({
      texto:
        v.caso === "fuera"
          ? cero
            ? `${tramo(v.l, v.r)} está fuera y responde 0, un valor que no está en el rango. Ese 0 gana cualquier mínimo.`
            : `${tramo(v.l, v.r)} está fuera y responde ∞: ningún valor pierde contra él, así que no cambia nada.`
          : `${tramo(v.l, v.r)} está dentro y responde ${num(valor)}.`,
      foto: fotoArbol(a, {
        rango: [x, y],
        tonos: new Map(tonos),
        actual: v.nodo,
        pie: `mín(${trozos.join(", ")}) = ${num(actual)}`,
        vuelos: [{ de: idNodo(v.nodo), a: "pie", texto: num(valor) }],
      }),
      codigo: lineas(codigo, v.caso === "fuera" ? 1 : 2),
      datos: [
        { nombre: "nodo", valor: tramo(v.l, v.r), activa: true },
        { nombre: "mínimo", valor: num(actual) },
      ],
    });
  }
  pasos.push({
    texto: cero
      ? `Devuelve ${num(total)}, y en el rango no hay ningún 0. El error: lo que no aporta debe no cambiar el resultado, y para el mínimo ese valor no es 0.`
      : `Devuelve ${num(total)}. Lo que no aporta nada se llama elemento neutro: 0 para la suma, ∞ para el mínimo. Activa el error de arriba y repite.`,
    foto: fotoArbol(a, {
      rango: [x, y],
      tonos: new Map(tonos),
      pie: `mín(${trozos.join(", ")}) = ${num(total)}`,
    }),
    codigo: lineas(codigo),
    datos: [
      { nombre: "resultado", valor: num(total), activa: !cero },
      { nombre: "de verdad", valor: num(Math.min(...VENTAS.slice(x, y))) },
    ],
  });
  return pasos;
}

const VALORES_TRAMO = [-1, 2, -3, 4, 3, -2, 1, -5];

const CUATRO_NUMEROS = [
  "# un nodo guarda cuatro números",
  "p.suma ← i.suma + d.suma",
  "p.prefijo ← máx(i.prefijo, i.suma + d.prefijo)",
  "p.sufijo ← máx(d.sufijo, d.suma + i.sufijo)",
  "p.mejor ← máx(i.mejor, d.mejor, i.sufijo + d.prefijo)",
];

const fichaTramo = (titulo: string, t: Tramo, activa = false): Tarjeta => ({
  titulo,
  activa,
  filas: [
    ["suma total", num(t.suma)],
    ["mejor prefijo", num(t.prefijo)],
    ["mejor sufijo", num(t.sufijo)],
    ["mejor tramo", num(t.mejor)],
  ],
});

export function guionTramo(): PasoSegmento[] {
  const t = arbolDeTramos(VALORES_TRAMO);
  const iz = t[2]!;
  const de = t[3]!;
  const raiz = t[1]!;
  const arbol = new ArbolSegmentos(VALORES_TRAMO);
  const mejor = { valor: (i: number) => num(t[i]!.mejor) };
  const hojas = new Map<number, Tono>([
    [11, "foco"],
    [12, "foco"],
  ]);
  return [
    {
      texto:
        "A veces un número no basta. Pregunta: ¿cuál es la mayor suma de un tramo de casillas seguidas? Con valores negativos no conviene tomarlo todo. Cada nodo guarda el mejor tramo de su intervalo.",
      foto: fotoArbol(arbol, {
        ...mejor,
        ver: (i) => i === 2 || i === 3 || i >= 8,
        resto: "normal",
        tonos: new Map([
          [2, "cruza"],
          [3, "cruza"],
        ]),
      }),
      codigo: lineas(CUATRO_NUMEROS),
      datos: [
        { nombre: "mejor izquierda", valor: num(iz.mejor) },
        { nombre: "mejor derecha", valor: num(de.mejor) },
      ],
    },
    {
      texto:
        "Si el padre solo conoce esos dos números, tendría que elegir el mayor.",
      foto: fotoArbol(arbol, {
        ...mejor,
        ver: (i) => i === 2 || i === 3 || i >= 8,
        tonos: new Map([
          [2, "cruza"],
          [3, "cruza"],
        ]),
      }),
      predice: {
        enunciado: "¿cuál es de verdad el mejor tramo de todo el array?",
        respuesta: raiz.mejor,
        opciones: opciones([3, 4, 7, 11]),
        pista: "Mira las dos casillas que se tocan en el centro: 4 y 3.",
      },
      codigo: lineas(CUATRO_NUMEROS),
    },
    {
      texto:
        "4 + 3 = 7: el mejor tramo cruza la frontera entre los dos hijos, y ninguno de ellos puede verlo. Con solo ese número, el padre habría dicho 4.",
      foto: fotoArbol(arbol, {
        ...mejor,
        ver: (i) => i === 1 || i === 2 || i === 3 || i >= 8,
        tonos: hojas,
        rango: [3, 5],
        pie: "4 + 3 = 7",
      }),
      codigo: lineas(CUATRO_NUMEROS, 4),
    },
    {
      texto:
        "Cada nodo guarda cuatro cosas: suma total, mejor prefijo (empieza en su borde izquierdo), mejor sufijo (acaba en su borde derecho) y mejor tramo. Con eso, el padre se calcula en O(1), sin mirar las casillas.",
      tarjetas: [
        fichaTramo("Hijo izquierdo", iz),
        fichaTramo("Hijo derecho", de),
        fichaTramo("Padre", raiz, true),
      ],
      codigo: lineas(CUATRO_NUMEROS, [1, 2, 3, 4]),
    },
    {
      texto:
        "Esta es la pregunta de diseño de cualquier segment tree: ¿qué necesita saber un padre de sus hijos? Sirve para mínimo, máximo, máximo común divisor o estos cuatro números.",
      foto: fotoArbol(arbol, { ...mejor, tonos: new Map([[1, "foco"]]) }),
      codigo: lineas(CUATRO_NUMEROS),
    },
  ];
}

const N_MEZCLA = 2 ** 16;
const DE_CERO: number[] = [0, 0.1, 0.25, 0.5, 0.75, 1];
const DE_CERCA: number[] = [0, 0.002, 0.005, 0.01, 0.02, 0.05, 0.1];
const memo = new Map<number, ReturnType<typeof medirMezcla>>();

export function mezcla(cambios: number) {
  const hecha = memo.get(cambios);
  if (hecha) return hecha;
  const m = medirMezcla({ n: N_MEZCLA, operaciones: 300, cambios });
  memo.set(cambios, m);
  return m;
}

const porcentaje = (c: number) =>
  `${(c * 100).toLocaleString("es", { maximumFractionDigits: 1 })} %`;

const serie = (eje: readonly number[]) => ({
  forma: "linea" as const,
  eje: eje.map(porcentaje),
  ejeNombre: "operaciones que son cambios",
  series: [
    {
      nombre: "sumas acumuladas",
      valores: eje.map((c) => mezcla(c).acumuladas),
    },
    { nombre: "bloques", valores: eje.map((c) => mezcla(c).bloques) },
    {
      nombre: "segment tree",
      valores: eje.map((c) => mezcla(c).arbol),
      foco: true,
    },
  ],
});

export const PROPORCIONES = [0, 0.01, 0.05, 0.25, 0.5, 1];

export function barrasMezcla(cambios: number) {
  const m = mezcla(cambios);
  return [
    { nombre: "sumas acumuladas", valor: m.acumuladas },
    { nombre: "bloques", valor: m.bloques },
    { nombre: "segment tree", valor: m.arbol, foco: true },
  ];
}

const MEDIR = [
  "para cada operación de la mezcla:",
  "    si es un cambio: cambiar en las tres",
  "    si no: sumar un rango en las tres",
  "    contar casillas leídas y escritas",
  "pasos ← total / operaciones",
];

const BUSCAR = [
  "función buscar(k):",
  "    nodo ← raíz",
  "    mientras nodo no sea hoja:",
  "        si k < t[izq]: nodo ← izq",
  "        si no: k ← k − t[izq]; nodo ← der",
  "    devolver nodo",
];

const RESUMEN = [
  "consultar: baja solo por los dos bordes",
  "cambiar: sube por un solo camino",
  "padre ← juntar(izq, der)",
];

const conCodigo = (
  pasos: PasoSegmento[],
  bloque: readonly string[],
): PasoSegmento[] =>
  pasos.map((p) => ({ ...p, codigo: p.codigo ?? lineas(bloque) }));

export function guionMedida(): PasoSegmento[] {
  const todos = serie(DE_CERO);
  return conCodigo(
    [
      {
        texto:
          "Las tres ideas juntas. El segment tree renuncia a ser el mejor en una sola cosa a cambio de no ser malo en ninguna.",
        tabla: {
          columnas: ["Estructura", "Consulta de rango", "Cambiar un valor"],
          filas: [
            ["array", "O(n)", "O(1)"],
            ["sumas acumuladas", "O(1)", "O(n)"],
            ["bloques de √n", "O(√n)", "O(1)"],
            ["segment tree", "O(log n)", "O(log n)"],
          ],
        },
      },
      {
        texto: `Esas notaciones esconden detalles, así que aquí se mide. Las tres estructuras corrieron sobre ${num(N_MEZCLA)} valores con rangos al azar, contando casillas leídas y escritas. Solo cambia qué parte de las operaciones son cambios.`,
        medida: todos,
        titulo: "Pasos por operación, medidos",
      },
      {
        texto:
          "Ese salto de las acumuladas tapa el inicio. Acércate a la izquierda.",
        medida: todos,
        titulo: "Pasos por operación, medidos",
        predice: {
          enunciado:
            "¿con qué proporción de cambios dejan las sumas acumuladas de ganarle al segment tree?",
          respuesta: "menos",
          opciones: [
            { valor: "menos", etiqueta: "Menos de 1 de cada 100" },
            { valor: "diez", etiqueta: "Hacia 1 de cada 10" },
            { valor: "mitad", etiqueta: "Hacia la mitad" },
          ],
          pista: "Un solo cambio reescribe unas 32 000 casillas de p.",
        },
      },
      {
        texto:
          "Sin cambios, las acumuladas ganan: 2 pasos por consulta y un array simple. Pero basta menos de 1 cambio de cada 100 para que el árbol gane. Se gana su sitio cuando consultas y cambios se mezclan.",
        medida: serie(DE_CERCA),
        titulo: "De cerca: pocos cambios",
      },
      {
        texto:
          "Mueve la proporción y compara. Si los datos no cambian, usa sumas acumuladas: son más simples y mejores.",
        filas: barrasMezcla(0.05),
        titulo: "Pasos por operación con 5 % de cambios",
      },
    ],
    MEDIR,
  );
}

const PEREZOSA = [
  "función sumar(nodo, l, r, a, b, d):",
  "    si no toca [a, b): devolver",
  "    si queda dentro:",
  "        t[nodo] ← t[nodo] + d × (r − l)",
  "        marca[nodo] ← marca[nodo] + d",
  "        devolver",
  "    bajar la marca a los hijos",
  "    sumar en los dos hijos",
  "    t[nodo] ← t[izq] + t[der]",
];

export function guionPerezosa(): PasoSegmento[] {
  const a = new ArbolPerezoso(VENTAS);
  const base = new ArbolSegmentos(VENTAS);
  const [x, y, d] = [2, 7, 5];
  const foto = (o: {
    tonos?: ReadonlyMap<number, Tono>;
    actual?: number;
    rango?: readonly [number, number];
    pie?: string;
  }): Foto => {
    const marcas = new Map<number, string>();
    a.marca.forEach((m, i) => m && marcas.set(i, `+${m}`));
    base.t.splice(0, a.t.length, ...a.t);
    return fotoArbol(base, { ...o, marcas });
  };
  const pasos: PasoSegmento[] = [
    {
      texto: `¿Y si hay que sumar ${d} a un rango entero, como todos los días de marzo? Valor por valor, cada una de las ${y - x} casillas subiría su camino: ${y - x} × 4 = ${(y - x) * 4} escrituras, O(k log n) para k casillas.`,
      foto: foto({ rango: [x, y] }),
      predice: {
        enunciado: `recuerda: ${tramo(x, y)} se cubre con pocos nodos. ¿Cuántos?`,
        respuesta: 3,
        opciones: opciones([1, 3, 5, 8]),
        pista: "Los nodos más anchos que quepan entre las dos líneas.",
      },
      codigo: lineas(PEREZOSA),
    },
  ];
  const eventos: EventoPerezoso[] = a.sumarRango(x, y, d);
  const repaso = new ArbolPerezoso(VENTAS);
  const original = a;
  const tonos = new Map<number, Tono>();
  let escrituras = 0;
  const aplicados = eventos.filter((e) => e.tipo === "aplica");
  for (const e of aplicados) {
    const [l, r] = intervalo(e.nodo, repaso.n);
    repaso.t[e.nodo]! += d * (r - l);
    if (e.nodo < repaso.n) repaso.marca[e.nodo]! += d;
    escrituras += 1;
    tonos.set(e.nodo, "foco");
    const hoja = e.nodo >= repaso.n;
    const copia = new ArbolSegmentos(VENTAS);
    copia.t.splice(0, repaso.t.length, ...repaso.t);
    const marcas = new Map<number, string>();
    repaso.marca.forEach((m, i) => m && marcas.set(i, `+${m}`));
    pasos.push({
      texto: hoja
        ? `${tramo(l, r)} es una casilla: sube ${d} y ya está.`
        : `${tramo(l, r)} queda entero dentro. Su suma sube ${d} × ${r - l} = ${d * (r - l)}, y apunta «mis hijos deben sumar ${d}». No baja.`,
      foto: fotoArbol(copia, {
        rango: [x, y],
        tonos: new Map(tonos),
        actual: e.nodo,
        marcas,
      }),
      codigo: lineas(PEREZOSA, hoja ? 3 : [3, 4]),
      datos: [
        { nombre: "nodo", valor: tramo(l, r), activa: true },
        { nombre: "nodos tocados", valor: String(escrituras) },
      ],
    });
  }
  const recalculados = eventos.filter((e) => e.tipo === "recalcula").length;
  pasos.push({
    texto: `Los ${recalculados} nodos de encima, los que se cruzan, se recalculan al volver. Las casillas de dentro siguen sin saberlo: esa nota es la propagación perezosa. No se hace el trabajo hasta que alguien lo necesite.`,
    foto: foto({
      rango: [x, y],
      tonos: new Map(
        eventos
          .filter((e) => e.tipo === "recalcula")
          .map((e) => [e.nodo, "cruza"] as const),
      ),
    }),
    codigo: lineas(PEREZOSA, 8),
    datos: [
      {
        nombre: "escrituras",
        valor: String(aplicados.length + recalculados),
        activa: true,
      },
      { nombre: "una a una", valor: String((y - x) * 4) },
    ],
  });
  const consulta = original.consultar(3, 4);
  pasos.push({
    texto: `Una consulta de ${tramo(3, 4)} sí necesita entrar en ese nodo. Antes de bajar, la nota pasa a sus dos hijos y se borra. El valor que responde ya es correcto: ${num(consulta.total)}. Actualizar un rango cuesta también O(log n). No hace falta dominarlo ahora, pero conviene saber que existe.`,
    foto: foto({
      rango: [3, 4],
      tonos: new Map([
        [5, "cruza"],
        [11, "foco"],
      ]),
      actual: 11,
      pie: `${tramo(3, 4)} = 1 + ${d} = ${num(consulta.total)}`,
    }),
    codigo: lineas(PEREZOSA, 6),
    datos: [{ nombre: "resultado", valor: num(consulta.total), activa: true }],
  });
  return pasos;
}

export function guionRompe(): PasoSegmento[] {
  const dinamicos = nodosDinamicos(1000, 2 ** 30);
  const claves = [7, 90, 1200, 5000, 70_000, 123_456, 900_000, 1_000_000];
  const a = new ArbolSegmentos(VENTAS);
  return conCodigo(
    [
      {
        texto:
          "Sin cambios: las sumas acumuladas ganan. Antes de construir un árbol, pregunta si los datos cambian entre consultas.",
        filas: [
          { nombre: "acumuladas, consulta", valor: 2, foco: true },
          {
            nombre: "árbol, peor consulta de 256",
            valor: peorCobertura(256).visitas,
          },
        ],
        titulo: "Pasos por consulta si nada cambia",
      },
      {
        texto:
          "Operaciones que no se combinan: ya viste la mediana. Si un padre no se calcula con sus hijos, el árbol guarda mentiras.",
        tarjetas: [
          {
            titulo: "Mediana de 2, 9, 1, 3",
            filas: [
              ["de verdad", num(medianaDe([2, 9, 1, 3]))],
              [
                "con sus hijos",
                num((medianaDe([2, 9]) + medianaDe([1, 3])) / 2),
              ],
            ],
            mal: true,
          },
        ],
      },
      {
        texto: `Claves dispersas: los índices llegan hasta 10⁹, pero solo hay mil valores. No puedes reservar 2 · 10⁹ celdas. Una salida: crear solo los nodos por los que pasa una clave. Medido con mil claves al azar: ${num(dinamicos)} nodos.`,
        filas: [
          { nombre: "reservar todo", valor: 2e9, rotulo: num(2e9) },
          { nombre: "crear al pasar", valor: dinamicos, foco: true },
        ],
        titulo: "Nodos para 1000 claves",
      },
      {
        texto:
          "Otra salida: comprimir coordenadas. Ordena las claves que existen y usa su puesto como posición. El árbol sigue siendo pequeño, y solo necesitas traducir cada clave.",
        foto: fotoArbol(a, { rotulos: claves.map((c) => num(c)) }),
      },
      {
        texto:
          "Dos dimensiones: sumar un rectángulo pide un árbol por cada nodo de otro árbol. Memoria y tiempo se multiplican, y se complica rápido.",
        tabla: {
          columnas: ["Datos", "Una dimensión", "Dos dimensiones"],
          filas: [
            ["consulta", "O(log n)", "O(log² n)"],
            ["memoria", "2n", "4n²"],
            ["con n = 1000", num(2000), num(4_000_000)],
          ],
        },
      },
    ],
    RESUMEN,
  );
}

function buscar(a: ArbolSegmentos, k: number) {
  const camino: number[] = [];
  let nodo = 1;
  let queda = k;
  while (nodo < a.n) {
    camino.push(nodo);
    const iz = a.t[2 * nodo]!;
    if (queda < iz) nodo = 2 * nodo;
    else {
      queda -= iz;
      nodo = 2 * nodo + 1;
    }
  }
  camino.push(nodo);
  return { camino, posicion: nodo - a.n, queda };
}

export function guionUsos(): PasoSegmento[] {
  const a = new ArbolSegmentos(VENTAS);
  const horas = ["0 h", "3 h", "6 h", "9 h", "12 h", "15 h", "18 h", "21 h"];
  const lineasTexto = VENTAS.map((_, i) => `lín ${i + 1}`);
  const consulta = a.consultar(1, 6);
  const hallada = buscar(a, 20);
  const tonosCamino = new Map(hallada.camino.map((i) => [i, "foco"] as const));
  const usados = new Map(consulta.usados.map((i) => [i, "foco"] as const));
  const dato = (nombre: string, valor: string): Dato => ({
    nombre,
    valor,
    activa: true,
  });
  return conCodigo(
    [
      {
        texto:
          "Paneles de métricas y bases de datos de series temporales: las hojas son ventanas de tiempo, y guardan agregados por bloque. Sumar de las 3 a las 18 h usa tres resúmenes, sin leer cada punto.",
        foto: fotoArbol(a, {
          tonos: usados,
          resto: "tenue",
          rango: [1, 6],
          rotulos: horas,
          pie: `3 + 8 + 6 = ${consulta.total}`,
        }),
        datos: [dato("nodos leídos", String(consulta.usados.length))],
      },
      {
        texto: `Editores de texto: cada hoja guarda los caracteres de una línea. ¿En qué línea cae el carácter 20? Baja: si no cabe a la izquierda, resta esa suma y sigue a la derecha. Llegas a la línea ${hallada.posicion + 1} en ${hallada.camino.length} pasos.`,
        foto: fotoArbol(a, {
          tonos: tonosCamino,
          resto: "tenue",
          rotulos: lineasTexto,
        }),
        datos: [
          dato("línea", String(hallada.posicion + 1)),
          { nombre: "dentro de ella", valor: `carácter ${hallada.queda}` },
        ],
      },
      {
        texto:
          "Y es un clásico de los concursos de programación, por eso aparece en cursos como el 15-451 de CMU.",
        foto: fotoArbol(a),
      },
    ],
    BUSCAR,
  );
}

export function guionLlevar(): PasoSegmento[] {
  const a = new ArbolSegmentos(VENTAS);
  const c = a.consultar(1, 7);
  const copia = new ArbolSegmentos(VENTAS);
  const camino = new Map(
    copia.actualizar(2, 1).map((s) => [s.p, "foco"] as const),
  );
  return conCodigo(
    [
      {
        texto:
          "Un segment tree guarda el resumen de cada intervalo en una pirámide.",
        foto: fotoArbol(a),
      },
      {
        texto:
          "Un rango se cubre con unos pocos nodos, porque solo sus dos bordes obligan a bajar.",
        foto: fotoArbol(a, {
          rango: [1, 7],
          tonos: new Map(c.usados.map((i) => [i, "foco"] as const)),
          resto: "tenue",
        }),
      },
      {
        texto:
          "Un cambio solo afecta al camino hacia la raíz. Consultar y cambiar son O(log n) en el peor caso.",
        foto: fotoArbol(copia, { tonos: camino, resto: "tenue" }),
      },
      {
        texto:
          "Y la pregunta de diseño es qué debe saber un padre de sus hijos.",
        foto: fotoArbol(a, {
          tonos: new Map([
            [1, "foco"],
            [2, "cruza"],
            [3, "cruza"],
          ]),
          resto: "tenue",
        }),
      },
    ],
    RESUMEN,
  );
}
