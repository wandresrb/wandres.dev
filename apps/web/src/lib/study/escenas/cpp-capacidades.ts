import type { Ficha, FotoFichas, PasoFichas, Zona } from "./cpp-fichas";
import { Grabador, type Fallo } from "./cpp-traza";

export type Contenedor = "forward_list" | "list" | "deque" | "vector";
export type Algoritmo =
  "find" | "lower_bound" | "reverse" | "sort" | "nth_element";

const ESCALONES = [
  { id: "adelante", titulo: "Adelante", anade: "++it, varias pasadas" },
  { id: "bidireccional", titulo: "Bidireccional", anade: "además, --it" },
  { id: "aleatorio", titulo: "Aleatorio", anade: "además, it + n" },
  { id: "contiguo", titulo: "Contiguo", anade: "además, memoria seguida" },
] as const;

export const CATEGORIAS: Record<string, readonly boolean[]> = {
  forward_list: [true, false, false, false],
  unordered_map: [true, false, false, false],
  list: [true, true, false, false],
  map: [true, true, false, false],
  set: [true, true, false, false],
  deque: [true, true, true, false],
  vector: [true, true, true, true],
  string: [true, true, true, true],
};

export const peldano = (c: string) => CATEGORIAS[c]!.lastIndexOf(true);

export const PIDE: Record<Algoritmo, number> = {
  find: 0,
  lower_bound: 0,
  reverse: 1,
  sort: 2,
  nth_element: 2,
};

export const compila = (c: Contenedor, a: Algoritmo) => peldano(c) >= PIDE[a];

const ERRORES: Partial<Record<Algoritmo, string>> = {
  sort: "invalid operands to binary expression",
  nth_element: "invalid operands to binary expression",
  reverse: "no matching function for call to '__reverse_impl'",
};

const fallo = (a: Algoritmo): Fallo => ({
  id: "no-compila",
  titulo: ERRORES[a]!,
  norma: `pide ${ESCALONES[PIDE[a]]!.titulo.toLowerCase()}`,
});

const opciones = (l: readonly (readonly [string, string])[]) =>
  l.map(([id, texto]) => ({ id, texto }));

type Estados = Record<string, Ficha["estado"]>;

function escalera(
  puestos: readonly string[],
  estados: Estados = {},
  algoritmo?: { nombre: string; lineas: string[]; a: string; roto: boolean },
  falla?: Fallo,
): FotoFichas {
  const zonas: Zona[] = ESCALONES.map((e, k) => ({
    id: e.id,
    titulo: e.titulo,
    fichas: puestos
      .filter((c) => peldano(c) === k)
      .map((c) => ({
        id: c,
        titulo: c,
        lineas: [e.anade],
        ...(estados[c] && { estado: estados[c] }),
      })),
  }));
  if (algoritmo)
    zonas.unshift({
      id: "algoritmo",
      titulo: "Algoritmo",
      fichas: [
        {
          id: "alg",
          titulo: algoritmo.nombre,
          lineas: algoritmo.lineas,
          ...(algoritmo.roto && { estado: "error" as const }),
        },
      ],
    });
  return {
    zonas,
    ...(algoritmo && {
      enlaces: [{ desde: "alg", hacia: algoritmo.a, roto: algoritmo.roto }],
    }),
    ...(falla && { fallo: falla }),
  };
}

const SUBIDA = ["forward_list", "list", "deque", "vector"] as const;

function pasosEscalera() {
  let puestos: string[] = [];
  const g = new Grabador<FotoFichas>(() =>
    escalera(puestos, { [puestos.at(-1) ?? ""]: "nueva" }),
  );
  g.paso(
    0,
    () => {
      puestos = ["forward_list"];
    },
    "`forward_list` solo sabe seguir el enlace al siguiente: `++it` y nada más.",
  );
  g.pregunta(1, {
    pregunta: "`std::list` guarda también un enlace al anterior. ¿Dónde cae?",
    opciones: opciones([
      ["0", "Adelante"],
      ["1", "Bidireccional"],
      ["2", "Aleatorio"],
    ]),
    pista: "Puede dar `--it`, pero llegar al elemento 500 exige 500 pasos.",
    acierto: "`--it` sí, saltar no: cada paso sigue un enlace.",
    respuesta: () => String(peldano("list")),
  });
  g.paso(
    1,
    () => {
      puestos = ["forward_list", "list"];
    },
    "`--it` sí, saltar no: cada paso sigue un enlace.",
  );
  g.paso(
    2,
    () => {
      puestos = ["forward_list", "list", "deque"];
    },
    "`deque` salta a cualquier posición en un paso, pero sus bloques no están seguidos en memoria.",
  );
  g.paso(
    3,
    () => {
      puestos = [...SUBIDA];
    },
    "`vector` tiene todo eso, y además sus elementos están pegados. Es lo más que un iterador puede ofrecer.",
  );
  return g.pasos.map((p) => ({
    ...p,
    codigo: [
      "std::forward_list<int>::iterator   // ++it",
      "std::list<int>::iterator           // ++it, --it",
      "std::deque<int>::iterator          // ++it, --it, it + n",
      "std::vector<int>::iterator         // ++it, --it, it + n, memoria seguida",
    ],
  }));
}

function llamada(c: Contenedor, a: Algoritmo) {
  const bien = compila(c, a);
  return escalera(
    SUBIDA,
    { [c]: bien ? "gana" : "error" },
    {
      nombre: a,
      lineas: [`pide ${ESCALONES[PIDE[a]]!.titulo.toLowerCase()}`],
      a: c,
      roto: !bien,
    },
    bien ? undefined : fallo(a),
  );
}

function pasosSortLista() {
  let foto = escalera(SUBIDA);
  const g = new Grabador<FotoFichas>(() => foto);
  g.paso(
    0,
    () => {},
    "`std::sort` necesita saltar a posiciones cualesquiera, así que pide acceso aleatorio.",
  );
  g.pregunta(1, {
    pregunta: "`std::sort(l.begin(), l.end())` con una `std::list`. ¿Qué pasa?",
    opciones: opciones([
      ["si", "Compila, aunque tarda más"],
      ["no", "No compila"],
    ]),
    pista: "Mira en qué peldaño está `list` y cuál pide `sort`.",
    acierto: "La categoría no es teoría: decide si compila.",
    respuesta: () => (compila("list", "sort") ? "si" : "no"),
  });
  g.paso(
    1,
    () => {
      foto = llamada("list", "sort");
    },
    "No compila. Dentro, `sort` escribe `ultimo - primero`, y `list` no sabe restar.",
  );
  g.paso(
    2,
    () => {
      foto = escalera(SUBIDA, { list: "gana" });
    },
    "Por eso `list` trae su propio método: `l.sort()` reordena los enlaces, sin saltar.",
  );
  g.paso(
    3,
    () => {
      foto = llamada("forward_list", "reverse");
    },
    "Lo mismo pasa un peldaño más abajo: `reverse` camina hacia atrás, y `forward_list` no sabe.",
  );
  return g.pasos.map((p) => ({
    ...p,
    codigo: [
      "std::list<int> l{3, 1, 2};",
      "std::sort(l.begin(), l.end());     // no compila",
      "l.sort();                          // el suyo",
      "std::reverse(fl.begin(), fl.end());  // no compila",
    ],
  }));
}

export const COTA_LISTA = { n: 1024, comparaciones: 10, avances: 2045 };

function pasosCotaLista() {
  let visible = false;
  const g = new Grabador<FotoFichas>(() => ({
    zonas: [
      {
        id: "vector",
        titulo: "En vector",
        fichas: [
          {
            id: "v",
            titulo: "1024 elementos",
            lineas: [
              `${COTA_LISTA.comparaciones} comparaciones`,
              "cada salto, 1 paso",
            ],
            estado: "gana",
          },
        ],
      },
      {
        id: "lista",
        titulo: "En list",
        fichas: visible
          ? [
              {
                id: "l",
                titulo: "1024 elementos",
                lineas: [
                  `${COTA_LISTA.comparaciones} comparaciones`,
                  `${COTA_LISTA.avances} pasos de ++it`,
                ],
                estado: "error",
              },
            ]
          : [],
      },
    ],
  }));
  g.paso(
    0,
    () => {},
    "`lower_bound` solo pide avanzar, así que también compila con una lista.",
  );
  g.pregunta(0, {
    pregunta: "Sobre una lista de 1024 nodos, ¿cuántos pasos de `++it` da?",
    opciones: opciones([
      ["10", "10, como las comparaciones"],
      ["miles", "Unos 2000"],
    ]),
    pista: "Para llegar al del medio hay que recorrer los enlaces uno por uno.",
    acierto: "Compila, y pierde lo que hacía buena a la búsqueda binaria.",
    respuesta: () => (COTA_LISTA.avances > 1000 ? "miles" : "10"),
  });
  g.paso(
    0,
    () => {
      visible = true;
    },
    "Medido: 10 comparaciones y 2045 pasos. Por eso `std::set` y `std::map` traen su propio `lower_bound`.",
  );
  return g.pasos.map((p) => ({
    ...p,
    codigo: ["auto it = std::lower_bound(l.begin(), l.end(), 700);"],
  }));
}

export const PREGUNTAS = [
  {
    pregunta: "¿Está este valor en un `vector` sin ordenar?",
    algoritmo: "find",
    costo: "O(n)",
    falsos: ["lower_bound", "sort"],
  },
  {
    pregunta:
      "Quieres el valor de la posición 990.000 de un millón, sin ordenarlo todo.",
    algoritmo: "nth_element",
    costo: "O(n) de media",
    falsos: ["sort", "lower_bound"],
  },
  {
    pregunta: "Quieres los 3 mayores, en orden.",
    algoritmo: "partial_sort",
    costo: "O(n log k)",
    falsos: ["nth_element", "sort"],
  },
  {
    pregunta: "¿Está este valor en un `vector` **ordenado**?",
    algoritmo: "binary_search",
    costo: "O(log n)",
    falsos: ["find", "nth_element"],
  },
  {
    pregunta: "Hay que ordenar por cliente sin alterar el orden de llegada.",
    algoritmo: "stable_sort",
    costo: "O(n log n), con memoria extra",
    falsos: ["sort", "partial_sort"],
  },
] as const;

function pasosElegir() {
  const hechos: (typeof PREGUNTAS)[number][] = [];
  const g = new Grabador<FotoFichas>(() => ({
    zonas: [
      {
        id: "elegidos",
        titulo: "Pregunta, algoritmo y costo",
        fichas: hechos.map((h) => ({
          id: h.algoritmo,
          titulo: h.algoritmo,
          lineas: [h.costo],
          estado: h === hechos.at(-1) ? ("nueva" as const) : ("base" as const),
        })),
      },
    ],
  }));
  for (const p of PREGUNTAS) {
    g.pregunta([], {
      pregunta: p.pregunta,
      opciones: opciones(
        [p.algoritmo, ...p.falsos].sort().map((a) => [a, `\`${a}\``] as const),
      ),
      pista:
        "Paga solo por lo que necesitas, y mira si el rango está ordenado.",
      acierto: `\`${p.algoritmo}\`: ${p.costo}.`,
      respuesta: () => p.algoritmo,
    });
    g.paso(
      [],
      () => {
        hechos.push(p);
      },
      `\`${p.algoritmo}\`: ${p.costo}.`,
    );
  }
  return g.pasos.map((p) => ({ ...p, codigo: [] }));
}

export const CAPITULOS = {
  escalera: pasosEscalera,
  "sort-lista": pasosSortLista,
  "cota-lista": pasosCotaLista,
  elegir: pasosElegir,
};
export type CapituloGuiado = keyof typeof CAPITULOS;

export const CONTENEDORES: readonly Contenedor[] = SUBIDA;
export const ALGORITMOS: readonly Algoritmo[] = [
  "find",
  "lower_bound",
  "reverse",
  "sort",
  "nth_element",
];

export const inicioLibre = () => escalera(SUBIDA);

export function probar(
  c: Contenedor,
  a: Algoritmo,
): { paso: PasoFichas; logros: string[] } {
  const bien = compila(c, a);
  const logros: string[] = [];
  if (!bien) logros.push("rechazo");
  if (bien && c === "forward_list") logros.push("adelante");
  if (bien && c === "list" && a === "lower_bound") logros.push("cara");
  if (bien && PIDE[a] === 2) logros.push("salta");
  const texto = !bien
    ? `\`${a}\` pide más de lo que \`${c}\` puede dar: no compila.`
    : c === "list" && a === "lower_bound"
      ? "Compila, y cada salto recorre los enlaces uno por uno."
      : `\`${c}\` da lo que \`${a}\` pide: compila.`;
  return {
    logros,
    paso: {
      texto,
      lineas: [1],
      foto: llamada(c, a),
      codigo: [`std::${c}<int> l{3, 1, 2};`, `std::${a}(l.begin(), l.end());`],
    },
  };
}
