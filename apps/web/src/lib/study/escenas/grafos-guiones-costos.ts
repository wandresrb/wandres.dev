import { mil, opciones, type Dato, type Medida } from "./crecimiento-tipos";
import {
  Red,
  crearRed,
  ganador,
  lecturasDe,
  luzDeVertice,
  type Consulta,
  type Cuenta,
  type Luz,
} from "./grafos";
import {
  BYTES_CABECERA,
  aristasCortadas,
  grafoAlAzar,
  medirDensidad,
  medirEscala,
  medirLocalidad,
  medirTodosLosVecinos,
  memoriaGrande,
} from "./grafos-medidas";
import { bandasCsr } from "./grafos-guiones-csr";
import {
  CARRETERAS,
  VUELOS,
  marcar,
  type Bandas,
  type Guion,
  type PasoGrafo,
  type Vista,
} from "./grafos-guiones";

const TIEMPOS = 5;

const CODIGOS: Record<Consulta["tipo"], readonly string[]> = {
  existe: [
    "# ¿existe u → v?",
    "lista:  buscar v en g[u]",
    "matriz: leer m[u][v]",
    "csr:    buscar v en destinos[inicio[u] .. inicio[u + 1])",
  ],
  vecinos: [
    "# vecinos de u",
    "lista:  recorrer g[u]",
    "matriz: recorrer la fila u entera",
    "csr:    recorrer destinos[inicio[u] .. inicio[u + 1])",
  ],
  todas: [
    "# recorrer todas las aristas",
    "lista:  recorrer todas las listas",
    "matriz: recorrer todas las celdas",
    "csr:    recorrer destinos",
  ],
  entrantes: [
    "# quién llega a v",
    "lista:  recorrer todas las listas",
    "matriz: recorrer la columna v",
    "csr:    recorrer destinos",
  ],
};

const PISTAS: Record<Consulta["tipo"], string> = {
  existe: "La matriz lee una celda. La lista busca dentro de la lista de u.",
  vecinos: "La matriz recorre la fila entera, tenga los unos que tenga.",
  todas:
    "La matriz mira V × V celdas. Las otras, solo las entradas que existen.",
  entrantes: "Las listas están ordenadas por origen. La matriz tiene columnas.",
};

const enunciado = (c: Consulta) =>
  c.tipo === "existe"
    ? `¿Existe ${c.u} → ${c.v}?`
    : c.tipo === "vecinos"
      ? `Vecinos de ${c.u}.`
      : c.tipo === "todas"
        ? "Recorrer todas las aristas."
        : `¿Quién llega a ${c.v}?`;

export function pasosCarrera(
  r: Red,
  c: Consulta,
  vistas: readonly Vista[],
): PasoGrafo[] {
  const f = r.foto();
  const x = lecturasDe(r, c);
  const conCsr = vistas.includes("csr");
  const total: Cuenta = {
    lista: x.lista.length,
    matriz: x.matriz.length,
    csr: conCsr ? x.csr.length : x.lista.length,
  };
  const tope = Math.max(total.lista, total.matriz, 1);
  const tanda = Math.ceil(tope / TIEMPOS);
  const tiempos = Math.ceil(tope / tanda);
  const quien = ganador(total);
  const etiquetas = {
    "lista-csr": conCsr ? "Lista y CSR, empatadas" : "La lista",
    matriz: "La matriz",
    empate: "Empate",
  };
  const veredicto = {
    "lista-csr": conCsr ? "Ganan lista y CSR, empatadas" : "Gana la lista",
    matriz: "Gana la matriz",
    empate: "Empate",
  };
  const respuesta =
    c.tipo === "existe"
      ? ` Respuesta: ${x.si ? "sí" : "no"}.`
      : c.tipo === "vecinos"
        ? ` Respuesta: ${x.vecinos.join(", ") || "ninguno"}.`
        : "";
  const vertices =
    c.tipo === "existe"
      ? [c.u, c.v]
      : c.tipo === "vecinos"
        ? [c.u]
        : c.tipo === "entrantes"
          ? [c.v]
          : [];
  const pasos: PasoGrafo[] = [];
  for (let t = 1; t <= tiempos; t++) {
    const n = Math.min(t * tanda, tope);
    const antes = (t - 1) * tanda;
    const cuenta: Cuenta = {
      lista: Math.min(n, total.lista),
      matriz: Math.min(n, total.matriz),
      csr: Math.min(n, total.csr),
    };
    const luz: Luz = {
      vertices,
      lista: x.lista.slice(antes, n),
      matriz: x.matriz.slice(antes, n),
      destinos: x.csr.slice(antes, n),
    };
    const rastro: Luz = {
      lista: x.lista.slice(0, antes),
      matriz: x.matriz.slice(0, antes),
      destinos: x.csr.slice(0, antes),
    };
    const datos: Dato[] = [
      {
        nombre: "lista mira",
        valor: mil(cuenta.lista),
        activa: cuenta.lista < total.lista,
      },
      {
        nombre: "matriz mira",
        valor: mil(cuenta.matriz),
        activa: cuenta.matriz < total.matriz,
      },
      ...(conCsr
        ? [
            {
              nombre: "CSR mira",
              valor: mil(cuenta.csr),
              activa: cuenta.csr < total.csr,
            },
          ]
        : []),
    ];
    const fin = t === tiempos;
    pasos.push({
      foto: f,
      vistas,
      luz,
      rastro,
      datos,
      cuenta,
      enfoque: cuenta.matriz < total.matriz ? "matriz" : "lista",
      codigo: marcar(
        conCsr ? CODIGOS[c.tipo] : CODIGOS[c.tipo].slice(0, 3),
        1,
        2,
        3,
      ),
      ...(t === 1
        ? {
            predice: {
              enunciado: `${enunciado(c)} ¿Quién mira menos casillas?`,
              respuesta: etiquetas[quien],
              opciones: opciones(Object.values(etiquetas)),
              pista: PISTAS[c.tipo],
            },
          }
        : {}),
      texto: fin
        ? `${veredicto[quien]}: lista ${total.lista}, matriz ${total.matriz}${conCsr ? `, CSR ${total.csr}` : ""}.${respuesta}`
        : `Van ${cuenta.lista} en la lista y ${cuenta.matriz} en la matriz.`,
    });
  }
  return pasos;
}

export const redCarrera = (denso: boolean) =>
  new Red(6, true).cargar(grafoAlAzar(6, denso ? 22 : 8, 9, true));

const mayorGrado = (r: Red) => {
  const g = r.lista.g.map((l) => l.length);
  return g.indexOf(Math.max(...g));
};

const aperturaCarrera = (
  r: Red,
  vistas: readonly Vista[],
  texto: string,
): PasoGrafo => ({
  foto: r.foto(),
  vistas,
  datos: [
    { nombre: "V", valor: String(r.V) },
    { nombre: "E", valor: String(r.E) },
    { nombre: "celdas", valor: String(r.V * r.V) },
  ],
  codigo: marcar([
    "# contamos casillas con aristas",
    "# saltar a la fila de u no cuenta",
  ]),
  texto,
});

function guionCarrera(denso: boolean): PasoGrafo[] {
  const r = redCarrera(denso);
  const vistas: Vista[] = ["lista", "matriz"];
  const u = mayorGrado(r);
  return [
    aperturaCarrera(
      r,
      vistas,
      "La misma carrera tres veces. Se cuenta cada casilla mirada, y saltar a la fila de u no cuenta porque cuesta lo mismo en todas.",
    ),
    ...pasosCarrera(r, { tipo: "existe", u, v: r.lista.g[u]!.at(-1)! }, vistas),
    ...pasosCarrera(r, { tipo: "vecinos", u }, vistas),
    ...pasosCarrera(r, { tipo: "todas" }, vistas),
    {
      foto: r.foto(),
      vistas,
      codigo: marcar(
        ["# ¿qué pregunta harás más veces?", "# ¿es disperso o denso?"],
        0,
        1,
      ),
      texto:
        "Ahora pregunta tú abajo. Prueba también con el grafo denso: ¿quién gana cada pregunta?",
    },
  ];
}

function guionTres(denso: boolean): PasoGrafo[] {
  const r = redCarrera(denso);
  const vistas: Vista[] = ["lista", "matriz", "csr"];
  const u = mayorGrado(r);
  const e = medirEscala(1000, 3000);
  const filas = [
    [
      "memoria (números)",
      mil(e.memoria.lista),
      mil(e.memoria.matriz),
      mil(e.memoria.csr),
    ],
    [
      `vecinos, grado ${e.grado}`,
      String(e.vecinos.lista),
      mil(e.vecinos.matriz),
      String(e.vecinos.csr),
    ],
    [
      "¿hay arista u→v?",
      `hasta ${e.existe.lista}`,
      "1",
      `hasta ${e.existe.csr}`,
    ],
    [
      "quién llega a v",
      mil(e.entrantes.lista),
      mil(e.entrantes.matriz),
      mil(e.entrantes.csr),
    ],
    ["añadir una arista", "1", "1", `hasta ${mil(e.anadir.csrPeor)}`],
  ];
  const columnas = ["pregunta", "lista", "matriz", "CSR"];
  const fin = r.foto();
  return [
    aperturaCarrera(
      r,
      vistas,
      "Ya tienes las tres. Entra CSR en la carrera: la cuarta pregunta es quién llega a un vértice.",
    ),
    ...pasosCarrera(r, { tipo: "existe", u, v: r.lista.g[u]!.at(-1)! }, vistas),
    ...pasosCarrera(r, { tipo: "vecinos", u }, vistas),
    ...pasosCarrera(r, { tipo: "entrantes", v: u }, vistas),
    {
      tabla: { columnas, filas },
      codigo: marcar(
        ["# medido en un grafo de 1000 vértices y 3000 aristas"],
        0,
      ),
      texto:
        "A escala real, con 1000 vértices y 3000 aristas dirigidas. Mira la fila «quién llega»: la lista y CSR recorren todo.",
    },
    {
      tabla: { columnas, filas },
      codigo: marcar(
        [
          "# con destinos ordenados en cada vértice",
          "buscar v con búsqueda binaria en su rango",
        ],
        1,
      ),
      datos: [
        {
          nombre: `¿hay arista? en CSR ordenado`,
          valor: `unas ${e.existe.binaria} lecturas`,
          activa: true,
        },
      ],
      texto:
        "Si esa pregunta es frecuente, se guarda también el grafo inverso, con su costo doble. Y si mantienes ordenados los destinos, ¿hay arista? pasa a búsqueda binaria.",
    },
    {
      foto: fin,
      vistas,
      codigo: marcar(["# la representación fija qué pregunta es barata"], 0),
      texto: "Pregunta tú abajo, con el grafo disperso y con el denso.",
    },
  ];
}

const DENSIDADES = [0.01, 0.05, 0.1, 0.25, 0.5, 0.75, 1];
const V_DENSIDAD = 200;
let densidad: ReturnType<typeof medirDensidad> | undefined;
const puntos = () => (densidad ??= medirDensidad(V_DENSIDAD, DENSIDADES));

const redondo = (v: number) => Number(v.toFixed(1));

function guionDensidad(): PasoGrafo[] {
  const p = puntos();
  const eje = p.map((d) => `${d.densidad * 100} %`);
  const serie = (f: (d: (typeof p)[number]) => number) =>
    p.map((d) => redondo(f(d)));
  const memoria = (hasta: number, foco: "byte" | "bit" = "byte"): Medida => ({
    forma: "linea",
    eje,
    ejeNombre: "densidad, kB en vertical",
    hasta,
    series: [
      { nombre: "lista", valores: serie((d) => d.lista) },
      { nombre: "CSR", valores: serie((d) => d.csr) },
      {
        nombre: "matriz, 1 byte",
        foco: foco === "byte",
        valores: serie((d) => d.matrizByte),
      },
      {
        nombre: "matriz, 1 bit",
        foco: foco === "bit",
        valores: serie((d) => d.matrizBit),
      },
    ],
  });
  const cruce = p.find((d) => d.matrizByte < d.lista)!;
  const codigo = marcar(
    [
      "para cada densidad d:",
      "    construir un grafo real de 200 vértices",
      "    E ← d × V × (V − 1)",
      "    contar sus bytes y las casillas de 400 preguntas",
    ],
    1,
    2,
    3,
  );
  const tiempo = (
    nombre: string,
    lista: (d: (typeof p)[number]) => number,
    matriz: (d: (typeof p)[number]) => number,
  ): Medida => ({
    forma: "linea",
    eje,
    ejeNombre: `densidad, casillas por pregunta en vertical: ${nombre}`,
    series: [
      { nombre: "lista", foco: true, valores: serie(lista) },
      { nombre: "matriz", valores: serie(matriz) },
    ],
  });
  const A = new Red(1000, false).cargar(grafoAlAzar(1000, 3000, 2, false));
  const B = new Red(100, false).cargar(grafoAlAzar(100, 4900, 2, false));
  const entradas = (r: Red) => r.lista.todas().length;
  const ocupadas = (r: Red) => r.matriz.m.flat().filter(Boolean).length;
  return [
    {
      tabla: {
        columnas: ["pregunta", "lista", "matriz"],
        filas: [
          ["memoria", "V + E", "V²"],
          ["¿hay arista u-v?", "O(grado)", "O(1)"],
          ["vecinos de v", "O(grado)", "O(V)"],
        ],
      },
      codigo: marcar(
        ["# ¿cuál conviene?", "# depende de cuántas aristas haya"],
        1,
      ),
      texto:
        "Las dos, en una tabla. Lo que falta saber es cuándo conviene cada una, y eso depende de cuántas aristas tiene el grafo.",
    },
    {
      medida: memoria(2),
      codigo,
      datos: [
        { nombre: "V", valor: String(V_DENSIDAD) },
        { nombre: "densidad", valor: "hay / posibles" },
      ],
      texto:
        "Una cuenta real: 200 vértices, y cada vez más aristas. Densidad es qué parte de las aristas posibles existe. Cada byte sale de lo que el grafo guarda.",
    },
    {
      medida: memoria(DENSIDADES.length),
      codigo,
      predice: {
        enunciado:
          "Con 1 byte por celda, ¿desde qué densidad ocupa menos la matriz que la lista?",
        respuesta: `${cruce.densidad * 100} %`,
        opciones: opciones(["5 %", "25 %", "50 %", "100 %"]),
        pista:
          "La matriz no cambia: la línea plana. La lista suma 4 bytes por arista.",
      },
      texto: `Desde el ${cruce.densidad * 100} %: la matriz es plana y la lista sube. CSR va siempre por debajo de la lista: no paga una cabecera por vértice.`,
    },
    {
      medida: memoria(DENSIDADES.length, "bit"),
      codigo,
      texto:
        "Con 1 bit por celda, la matriz ocupa 5 kB y gana casi desde el principio. En grafos pequeños y densos, eso es muy barato.",
    },
    {
      medida: tiempo(
        "¿hay arista?",
        (d) => d.existeLista,
        (d) => d.existeMatriz,
      ),
      codigo,
      texto:
        "Ahora el tiempo. ¿Hay arista? La matriz siempre mira 1 celda. La lista busca, y sube con la densidad.",
    },
    {
      medida: tiempo(
        "vecinos",
        (d) => d.vecinosLista,
        (d) => d.vecinosMatriz,
      ),
      codigo,
      texto:
        "Vecinos: la lista mira el grado, y la matriz siempre 200. Solo empatan cuando el grafo está lleno.",
    },
    {
      tabla: {
        columnas: ["", "grafo A", "grafo B"],
        filas: [
          ["vértices", mil(A.V), mil(B.V)],
          ["aristas no dirigidas", mil(A.E), mil(B.E)],
          ["entradas de lista", mil(entradas(A)), mil(entradas(B))],
          ["celdas de matriz", mil(A.V * A.V), mil(B.V * B.V)],
          ["celdas ocupadas", mil(ocupadas(A)), mil(ocupadas(B))],
          ["elige", "lista", "matriz"],
        ],
      },
      codigo: marcar(
        ["# A: disperso", "# B: casi todas las parejas conectadas"],
        0,
        1,
      ),
      texto:
        "Dos grafos reales. A es disperso: elige la lista. B tiene casi todas las parejas conectadas, y si preguntas mucho ¿hay arista?, la matriz es natural.",
    },
    {
      tabla: {
        columnas: ["representación", "casillas miradas"],
        filas: [
          ["lista", "3"],
          ["matriz", mil(A.V)],
          ["lista plana de aristas", mil(A.E)],
        ],
      },
      codigo: marcar(
        ["# vecinos de un vértice de grado 3", "# en el grafo A"],
        0,
      ),
      texto:
        "Y para listar los vecinos de un vértice de grado 3 en A: la lista mira 3, la matriz 1000, y una lista plana con todas las aristas, 3000.",
    },
  ];
}

function guionLocalidad(): PasoGrafo[] {
  const f = crearRed(4, true, VUELOS).foto();
  const m = medirLocalidad();
  const g = memoriaGrande(10_000_000, 100_000_000);
  const huecos = (
    nombre: string,
    celdas: readonly (string | null)[],
    foco: boolean,
  ): Bandas => ({
    filas: [
      {
        nombre,
        indices: false,
        celdas: celdas.map((v, k) =>
          v === null
            ? null
            : { id: `m${v}${k}`, valor: v, tono: foco ? "foco" : undefined },
        ),
      },
    ],
  });
  return [
    {
      bandas: huecos(
        "memoria con listas: dos bloques",
        ["1", "2", null, null, "0", "3", null, null],
        true,
      ),
      foto: f,
      codigo: marcar(
        [
          "# la caché trae bloques contiguos",
          "# leer al lado no cuesta otro viaje",
        ],
        0,
      ),
      texto:
        "La caché trae a la vez un bloque de memoria contigua. Leer al lado sale casi gratis; saltar lejos obliga a otro viaje. Con listas, cada una vive en otro sitio.",
    },
    {
      bandas: huecos(
        "memoria con CSR: un bloque",
        ["1", "2", "0", "3", null, null, null, null],
        true,
      ),
      foto: f,
      codigo: marcar(
        [
          "# la caché trae bloques contiguos",
          "# leer al lado no cuesta otro viaje",
        ],
        1,
      ),
      texto:
        "En CSR, todos los vecinos están pegados: el recorrido avanza siempre a la casilla de al lado.",
    },
    {
      titulo: `Leer ${mil(m.csr.lecturas)} vecinos de un grafo real: bloques traídos a la caché`,
      filas: [
        { nombre: "listas repartidas", valor: m.listas.fallos },
        { nombre: "CSR", valor: m.csr.fallos, foco: true },
      ],
      codigo: marcar(
        [
          "# medido con la caché simulada de 32 líneas",
          "# 1000 vértices, 3000 aristas",
        ],
        0,
      ),
      texto:
        "Las mismas lecturas, medidas en la caché de la clase de localidad. Por eso recorrer CSR es más rápido que unas listas con el mismo número de datos.",
    },
    {
      titulo: "10 millones de vértices y 100 millones de aristas, en MB",
      filas: [
        { nombre: "listas", valor: Math.round(g.lista / 1e6) },
        { nombre: "CSR", valor: Math.round(g.csr / 1e6), foco: true },
      ],
      codigo: marcar(
        [
          "csr ← 4 bytes × V + 4 bytes × E",
          "listas ← 24 bytes × V + 4 bytes × E",
        ],
        0,
        1,
      ),
      texto:
        "Y ocupa menos: enteros de 4 bytes y 24 bytes de cabecera por lista, como en Rust. Las listas, además, quedan repartidas en 10 millones de bloques.",
    },
  ];
}

function guionRompe(): PasoGrafo[] {
  const V = 100_000;
  const gb = (bytes: number) => bytes / 1e9;
  const conError = crearRed(4, false, CARRETERAS, { unaEntrada: true });
  const f = conError.foto();
  const base = crearRed(4, true, VUELOS).foto();
  const corte = grafoAlAzar(8, 12, 4, false);
  const parte = [0, 1, 2, 3];
  const cortadas = aristasCortadas(corte, parte);
  const dividido = new Red(8, false).cargar(corte).foto();
  return [
    {
      titulo: `Matriz de ${mil(V)} vértices frente a listas con 10 vecinos por vértice, en GB`,
      filas: [
        { nombre: "matriz, 1 byte", valor: gb(V * V), rotulo: "10 GB" },
        {
          nombre: "matriz, 4 bytes",
          valor: gb(4 * V * V),
          foco: true,
          rotulo: "40 GB",
        },
        {
          nombre: "listas",
          valor: gb(BYTES_CABECERA * V + 4 * 10 * V),
          rotulo: `${gb(BYTES_CABECERA * V + 4 * 10 * V)
            .toFixed(3)
            .replace(".", ",")} GB`,
        },
      ],
      codigo: marcar(
        ["# matriz con un grafo grande", "celdas ← V × V = 10.000.000.000"],
        1,
      ),
      texto:
        "Lo que rompe a la matriz: un grafo grande. Con 100.000 vértices son 10¹⁰ celdas, decenas de GB, y casi todas vacías.",
    },
    {
      foto: f,
      vistas: ["lista"],
      luz: luzDeVertice(f, 3),
      codigo: marcar(
        ["agregar v a g[u]", "agregar u a g[v]   # esta línea falta"],
        1,
      ),
      texto:
        "Lo que rompe a la lista: una sola entrada por arista en un no dirigido. Un borrado o un recorrido deja de ver la mitad de las conexiones.",
    },
    {
      foto: base,
      bandas: {
        filas: [
          ...bandasCsr(base).filas,
          {
            nombre: "cambios pendientes",
            celdas: [
              { id: "c1", valor: "1→3", tono: "foco" },
              { id: "c2", valor: "3→0", tono: "foco" },
            ],
          },
        ],
      },
      codigo: marcar(
        [
          "leer ← CSR base + cambios pendientes",
          "de vez en cuando: fusionar en un CSR nuevo",
        ],
        0,
        1,
      ),
      texto:
        "Lo que rompe a CSR: un grafo que cambia. Cada alta desplaza medio array. Algunos sistemas guardan un CSR base y un conjunto pequeño de cambios, que se fusiona de vez en cuando. Esa idea se llama LSM.",
    },
    {
      foto: dividido,
      luz: { aristas: cortadas, vertices: parte },
      datos: [
        { nombre: "máquina A", valor: "0 a 3" },
        { nombre: "máquina B", valor: "4 a 7" },
        {
          nombre: "las cruzan",
          valor: String(cortadas.length),
          activa: true,
        },
      ],
      codigo: marcar(
        [
          "# cada arista resaltada cruza la red",
          "# es un problema de sistemas distribuidos",
        ],
        0,
      ),
      texto:
        "Y lo que rompe a las tres: un grafo que no cabe en una máquina. Hay que partirlo, y cada arista entre partes es cara.",
    },
  ];
}

function guionResumen(): PasoGrafo[] {
  const r = crearRed(4, true, VUELOS);
  const f = r.foto();
  const vistas: Vista[] = ["lista", "matriz", "csr"];
  const t = medirTodosLosVecinos(1000, 3000);
  const cosas = (memoria: string, vecinos: string, arista: string): Dato[] => [
    { nombre: "memoria", valor: memoria },
    { nombre: "vecinos", valor: vecinos },
    { nombre: "¿hay arista?", valor: arista },
  ];
  const lleno = f.matriz.flatMap((l, u) => l.map((_, v) => [u, v] as const));
  return [
    {
      foto: f,
      vistas,
      enfoque: "lista",
      luz: { filas: [0, 1, 2, 3] },
      datos: cosas("V + E", "O(grado)", "O(grado)"),
      codigo: marcar(["# la representación fija qué pregunta es barata"], 0),
      texto:
        "La lista da vecinos en O(grado) y ocupa V + E. Las redes sociales la guardan en bases especializadas.",
    },
    {
      foto: f,
      vistas,
      enfoque: "matriz",
      luz: { matriz: lleno },
      datos: cosas("V²", "O(V)", "O(1)"),
      codigo: marcar(["# la representación fija qué pregunta es barata"], 0),
      texto:
        "La matriz responde ¿hay arista? en O(1) y ocupa V² aunque el grafo sea disperso. Aparece en grafos pequeños y densos, y en las redes neuronales de grafos.",
    },
    {
      foto: f,
      vistas,
      enfoque: "csr",
      luz: { inicio: [0, 1, 2, 3, 4], destinos: [0, 1, 2, 3] },
      datos: cosas("V + E", "O(grado)", "O(grado)"),
      codigo: marcar(["# la representación fija qué pregunta es barata"], 0),
      texto:
        "CSR guarda lo mismo que la lista en dos arrays contiguos, y se paga al modificar. La usan las bibliotecas de análisis, las GPU y, en formatos parecidos, los mapas de navegación.",
    },
    {
      titulo:
        "Pedir los vecinos de cada vértice, 1000 vértices y 3000 aristas: casillas miradas",
      filas: [
        { nombre: "lista o CSR", valor: t.lista, foco: true },
        { nombre: "matriz", valor: t.matriz },
      ],
      codigo: marcar(
        ["para cada vértice u:", "    para cada vecino de u: ..."],
        1,
      ),
      texto:
        "Recorrer un grafo, calcular caminos y detectar ciclos son de la ruta de Algoritmos. Todos piden vecinos muchas veces: lo que decidiste aquí fija su costo.",
    },
  ];
}

export const GUIONES_COSTOS = {
  carrera: guionCarrera,
  tres: guionTres,
  densidad: guionDensidad,
  localidad: guionLocalidad,
  rompe: guionRompe,
  resumen: guionResumen,
} satisfies Record<string, Guion>;
