import type { Rect } from "./cpp-mapa";
import { Grabador, type Fallo, type PasoTraza } from "./cpp-traza";

export interface Nodo extends Rect {
  id: string;
  titulo: string;
  detalle?: string;
  estado?: "lleno" | "vacio" | "nuevo" | "liberado" | "objeto";
}

export interface Arista {
  desde: string;
  hacia: string;
  roto?: boolean;
}

export interface FotoDisposicion {
  nodos: readonly Nodo[];
  aristas: readonly Arista[];
  salida: readonly string[];
  fallo?: Fallo;
  ancho: number;
  alto: number;
}

export type PasoDisposicion = PasoTraza<FotoDisposicion>;

const ANCHO = 340;
const INT = 4;
const OBJETO: Rect = { x: 0, y: 0, w: 156, h: 44 };
const CELDA = 38;

const objeto = (nombre: string, bytes: number, detalle?: string): Nodo => ({
  ...OBJETO,
  id: "obj",
  titulo: nombre,
  detalle: detalle ?? `${bytes} bytes en la pila`,
  estado: "objeto",
});

const alturaDe = (nodos: readonly Nodo[]) =>
  Math.max(...nodos.map((n) => n.y + n.h)) + 4;

const reserva = (b: number) => `reserva ${b} bytes`;

export class VectorSim {
  datos: number[] = [];
  capacidad = 0;
  readonly reservas: number[] = [];
  mudanzas = 0;

  reserve(n: number) {
    if (n <= this.capacidad) return;
    if (this.capacidad && this.datos.length) this.mudanzas += 1;
    this.capacidad = n;
    this.reservas.push(n * INT);
  }

  push(x: number) {
    if (this.datos.length === this.capacidad)
      this.reserve(Math.max(1, this.capacidad * 2));
    this.datos.push(x);
  }
}

function celdas(
  v: VectorSim,
  y: number,
  prefijo: string,
  estado?: "liberado",
): Nodo[] {
  return Array.from({ length: v.capacidad }, (_, k) => ({
    id: `${prefijo}${k}`,
    x: (k % 8) * CELDA,
    y: y + Math.floor(k / 8) * CELDA,
    w: CELDA,
    h: CELDA,
    titulo: k < v.datos.length ? String(v.datos[k]) : "",
    estado:
      estado ??
      (k === v.datos.length - 1
        ? "nuevo"
        : k < v.datos.length
          ? "lleno"
          : "vacio"),
  }));
}

const fotoVector = (v: VectorSim): FotoDisposicion => {
  const nodos = [
    objeto(
      "vector<int> v",
      24,
      `tamaño ${v.datos.length}, capacidad ${v.capacidad}`,
    ),
    ...celdas(v, 84, "c"),
  ];
  return {
    nodos,
    aristas: v.capacidad ? [{ desde: "obj", hacia: "c0" }] : [],
    salida: v.reservas.map(reserva),
    ancho: ANCHO,
    alto: alturaDe(nodos),
  };
};

export const CODIGO_VECTOR = [
  "std::vector<int> v;",
  "for (int i = 0; i < 5; ++i)",
  "    v.push_back(i);",
];

export function pasosVector() {
  const v = new VectorSim();
  const g = new Grabador(() => fotoVector(v));
  g.paso(
    0,
    () => {},
    "El objeto son tres punteros: dónde empieza, dónde termina lo usado y dónde termina lo reservado. Ocupa 24 bytes, y aún no pidió nada.",
  );
  [0, 1].forEach((i) =>
    g.paso(
      2,
      () => v.push(i),
      i
        ? "Sin sitio: pide un bloque del doble y muda lo que tenía."
        : "El primer elemento pide un bloque.",
    ),
  );
  g.paso(2, () => v.push(2), "Otra vez: 4 enteros, 16 bytes.");
  g.paso(
    2,
    () => v.push(3),
    "Este cabe: `size()` es 4 y `capacity()` también.",
  );
  g.pregunta(2, {
    pregunta: "El siguiente `push_back`. ¿Cuántos bytes pide?",
    opciones: [
      { id: "20", texto: "20" },
      { id: "32", texto: "32" },
      { id: "0", texto: "0" },
    ],
    pista: "Está lleno. Con libc++, en esta máquina, la capacidad se duplica.",
    acierto:
      "32: 8 enteros de 4 bytes. La norma no fija el crecimiento; esto es libc++.",
    respuesta: () => String(v.reservas.at(-1)),
  });
  g.paso(
    2,
    () => v.push(4),
    "Sigue en un solo bloque, seguido. Por eso `v[i]` es O(1).",
  );
  return g.pasos;
}

export const CODIGO_CRECER = [
  "std::vector<int> v;",
  "for (int i = 0; i < 100; ++i) v.push_back(i);",
  "",
  "std::vector<int> r;",
  "r.reserve(100);",
  "for (int i = 0; i < 100; ++i) r.push_back(i);",
];

export function capacidades(n: number) {
  const v = new VectorSim();
  const c: number[] = [];
  for (let i = 0; i < n; i++) {
    v.push(i);
    if (c.at(-1) !== v.capacidad) c.push(v.capacidad);
  }
  return c;
}

export function pasosCrecer() {
  const salida: string[] = [];
  let nodos: Nodo[] = [];
  const barra = (id: string, k: number, cap: number, y: number): Nodo => ({
    id,
    x: (k % 4) * 84,
    y,
    w: 78,
    h: 34,
    titulo: `${cap}`,
    estado: "lleno",
  });
  const g = new Grabador<FotoDisposicion>(() => ({
    nodos,
    aristas: [],
    salida: [...salida],
    ancho: ANCHO,
    alto: Math.max(120, nodos.length ? alturaDe(nodos) : 0),
  }));
  const pasos = capacidades(100);
  g.pregunta(1, {
    pregunta: "100 `push_back` sin `reserve`. ¿Cuántos bloques pide?",
    opciones: [
      { id: "8", texto: "8" },
      { id: "100", texto: "100" },
      { id: "1", texto: "1" },
    ],
    pista: "Se duplica: 1, 2, 4…",
    acierto: "8, y en cada uno se mudan todos los elementos.",
    respuesta: () => String(pasos.length),
  });
  g.paso(
    1,
    () => {
      nodos = pasos.map((c, k) => barra(`b${k}`, k, c, Math.floor(k / 4) * 40));
      salida.push(`capacidad: ${pasos.join(" ")}`);
    },
    "Capacidades medidas con libc++ en esta máquina. La norma no fija este crecimiento.",
  );
  g.paso(
    4,
    () => {
      nodos = [
        {
          ...barra("r", 0, 100, 0),
          w: ANCHO,
          titulo: "100, de una vez",
          estado: "nuevo",
        },
      ];
      salida.push("con reserve: 0 mudanzas");
    },
    "Si sabes cuántos habrá, pide la capacidad antes: las cien inserciones caen en el mismo bloque.",
  );
  return g.pasos;
}

const TAM_NODO_LISTA = 24;
const TAM_NODO_MAPA = 40;
const TAM_NODO_HASH = 24;

export const reservasLista = (n: number) =>
  Array.from({ length: n }, () => TAM_NODO_LISTA);

export const CODIGO_LISTA = [
  "std::list<int> l;",
  "for (int i = 0; i < 5; ++i)",
  "    l.push_back(i);",
];

export function pasosLista() {
  let n = 0;
  const foto = (): FotoDisposicion => {
    const nodos: Nodo[] = [
      objeto("list<int> l", 24),
      ...Array.from({ length: n }, (_, k) => ({
        id: `n${k}`,
        x: (k % 3) * 112,
        y: 84 + Math.floor(k / 3) * 72,
        w: 72,
        h: 44,
        titulo: String(k),
        detalle: "24 bytes",
        estado: (k === n - 1 ? "nuevo" : "lleno") as NonNullable<
          Nodo["estado"]
        >,
      })),
    ];
    return {
      nodos,
      aristas: [
        ...(n ? [{ desde: "obj", hacia: "n0" }] : []),
        ...Array.from({ length: Math.max(0, n - 1) }, (_, k) => ({
          desde: `n${k}`,
          hacia: `n${k + 1}`,
        })),
      ],
      salida: reservasLista(n).map(reserva),
      ancho: ANCHO,
      alto: Math.max(alturaDe(nodos), 240),
    };
  };
  const g = new Grabador(foto);
  g.paso(
    0,
    () => {},
    "El objeto también ocupa 24 bytes, y la lista está vacía.",
  );
  g.paso(
    2,
    () => void (n += 1),
    "Cada elemento es un nodo en su propia reserva: el valor y dos punteros.",
  );
  g.paso(
    2,
    () => void (n += 1),
    "Otra reserva. Los nodos no tienen por qué quedar cerca.",
  );
  g.pregunta(2, {
    pregunta: "Con 5 elementos, ¿cuántas veces habrá pedido memoria?",
    opciones: [
      { id: "5", texto: "5" },
      { id: "3", texto: "3" },
    ],
    pista: "Una por nodo.",
    acierto: "5: 24 bytes por cada `int` de 4.",
    respuesta: () => String(reservasLista(5).length),
  });
  g.paso(
    2,
    () => void (n += 3),
    "Nada se muda nunca. Insertar en un punto que ya tienes es O(1), y recorrerla persigue punteros.",
  );
  return g.pasos;
}

interface Arbol {
  clave: number;
  izq?: Arbol;
  der?: Arbol;
}

function insertar(a: Arbol | undefined, clave: number): Arbol {
  if (!a) return { clave };
  if (clave < a.clave) a.izq = insertar(a.izq, clave);
  else a.der = insertar(a.der, clave);
  return a;
}

export const CLAVES_MAPA = [3, 1, 4, 2, 5];

export function enOrden(a: Arbol | undefined): number[] {
  return a ? [...enOrden(a.izq), a.clave, ...enOrden(a.der)] : [];
}

export const arbolDe = (claves: readonly number[]) =>
  claves.reduce<Arbol | undefined>(insertar, undefined);

export const reservasMapa = (n: number) =>
  Array.from({ length: n }, () => TAM_NODO_MAPA);

export const CODIGO_MAPA = [
  "std::map<int, int> m;",
  "for (int k : {3, 1, 4, 2, 5})",
  "    m[k] = k;",
];

export function pasosMapa() {
  let hechas: number[] = [];
  const foto = (): FotoDisposicion => {
    const nodos: Nodo[] = [objeto("map<int, int> m", 24)];
    const aristas: Arista[] = [];
    const visitar = (
      a: Arbol,
      x: number,
      nivel: number,
      ancho: number,
      padre: string,
    ) => {
      const id = `k${a.clave}`;
      nodos.push({
        id,
        x: x - 26,
        y: 70 + nivel * 62,
        w: 52,
        h: 40,
        titulo: String(a.clave),
        estado: a.clave === hechas.at(-1) ? "nuevo" : "lleno",
      });
      aristas.push({ desde: padre, hacia: id });
      if (a.izq) visitar(a.izq, x - ancho / 2, nivel + 1, ancho / 2, id);
      if (a.der) visitar(a.der, x + ancho / 2, nivel + 1, ancho / 2, id);
    };
    const raiz = arbolDe(hechas);
    if (raiz) visitar(raiz, ANCHO / 2, 0, ANCHO / 2, "obj");
    return {
      nodos,
      aristas,
      salida: reservasMapa(hechas.length).map(reserva),
      ancho: ANCHO,
      alto: 260,
    };
  };
  const g = new Grabador(foto);
  g.paso(
    0,
    () => {},
    "En la práctica, un árbol rojinegro: un árbol binario que se mantiene equilibrado.",
  );
  g.paso(
    2,
    () => void (hechas = [3]),
    "Cada elemento es un nodo en el montón, de 40 bytes aquí.",
  );
  g.paso(2, () => void (hechas = [3, 1]), "Menor a la izquierda.");
  g.paso(2, () => void (hechas = [3, 1, 4]), "Mayor a la derecha.");
  g.pregunta(2, {
    pregunta: "Entra el 2. ¿Dónde queda?",
    opciones: [
      { id: "1", texto: "A la derecha del 1" },
      { id: "4", texto: "A la izquierda del 4" },
    ],
    pista: "2 es menor que 3 y mayor que 1.",
    acierto: "A la derecha del 1: buscar es bajar, O(log n).",
    respuesta: () => {
      const r = arbolDe([3, 1, 4, 2])!;
      return r.izq?.der?.clave === 2 ? "1" : "4";
    },
  });
  g.paso(
    2,
    () => void (hechas = [3, 1, 4, 2]),
    "Bajar por el árbol es saltar por el montón.",
  );
  g.paso(
    2,
    () => void (hechas = [3, 1, 4, 2, 5]),
    "Recorrerlo da las claves de menor a mayor. Esa es su ventaja: el **orden**.",
  );
  return g.pasos;
}

const PRIMOS = [2, 5, 11, 23, 47];

export class HashSim {
  cubetas = 0;
  claves: number[] = [];
  readonly reservas: number[] = [];

  insertar(k: number) {
    this.reservas.push(TAM_NODO_HASH);
    if (this.claves.length + 1 > this.cubetas) {
      this.cubetas = PRIMOS[PRIMOS.findIndex((p) => p > this.cubetas)]!;
      this.reservas.push(this.cubetas * 8);
    }
    this.claves.push(k);
  }
}

export const CODIGO_HASH = [
  "std::unordered_map<int, int> u;",
  "for (int i = 0; i < 5; ++i)",
  "    u[i] = i;",
];

export function pasosHash() {
  const h = new HashSim();
  const foto = (): FotoDisposicion => {
    const w = 60;
    const nodos: Nodo[] = [
      objeto("unordered_map u", 40),
      ...Array.from({ length: h.cubetas }, (_, k) => ({
        id: `b${k}`,
        x: k * (w + 8),
        y: 76,
        w,
        h: 34,
        titulo: `[${k}]`,
        estado: "vacio" as const,
      })),
      ...h.claves.map((k) => ({
        id: `n${k}`,
        x: (k % h.cubetas) * (w + 8),
        y: 150 + Math.floor(k / h.cubetas) * 56,
        w,
        h: 40,
        titulo: String(k),
        estado: (k === h.claves.at(-1) ? "nuevo" : "lleno") as NonNullable<
          Nodo["estado"]
        >,
      })),
    ];
    return {
      nodos,
      aristas: [
        ...(h.cubetas ? [{ desde: "obj", hacia: "b0" }] : []),
        ...h.claves.map((k) => ({
          desde: `b${k % h.cubetas}`,
          hacia: `n${k}`,
        })),
      ],
      salida: h.reservas.map(reserva),
      ancho: ANCHO,
      alto: 260,
    };
  };
  const g = new Grabador(foto);
  g.paso(0, () => {}, "Una tabla hash: el objeto ocupa 40 bytes.");
  g.paso(2, () => h.insertar(0), "Un nodo, y un array de 2 cubetas.");
  g.paso(2, () => h.insertar(1), "El 1 va a la cubeta `1 % 2`.");
  g.pregunta(2, {
    pregunta: "Hay 2 elementos y 2 cubetas. Entra el 2. ¿Qué pide?",
    opciones: [
      { id: "24", texto: "Solo su nodo, 24 bytes" },
      { id: "24+40", texto: "Su nodo y un array de 5 cubetas" },
    ],
    pista: "Con más elementos que cubetas, la tabla se rehace.",
    acierto:
      "Su nodo y 5 cubetas: la tabla se rehace, y los nodos se quedan donde estaban.",
    respuesta: () => (h.reservas.at(-1) === 40 ? "24+40" : "24"),
  });
  g.paso(
    2,
    () => h.insertar(2),
    "El array de cubetas cambió. Los nodos no se movieron.",
  );
  g.paso(
    2,
    () => {
      h.insertar(3);
      h.insertar(4);
    },
    "Un nodo por elemento. La norma pide que un elemento no cambie de dirección y expone las cubetas: eso obliga en la práctica a esta forma.",
  );
  return g.pasos;
}

export const CODIGO_INVALIDA = [
  "std::vector<int> v{1, 2, 3};",
  "int& primero = v[0];",
  "v.push_back(4);",
  'std::println("{}", primero);',
];

export function pasosInvalida() {
  const v = new VectorSim();
  [1, 2, 3].forEach((x) => v.push(x));
  v.capacidad = 3;
  const viejo = { ...v, datos: [...v.datos] } as VectorSim;
  let mudado = false;
  let ref = false;
  let fallo: Fallo | undefined;
  const foto = (): FotoDisposicion => {
    const nodos: Nodo[] = [
      objeto(
        "vector<int> v",
        24,
        `tamaño ${v.datos.length}, capacidad ${v.capacidad}`,
      ),
      ...(ref
        ? [
            {
              id: "ref",
              x: 196,
              y: 0,
              w: 128,
              h: 44,
              titulo: "int& primero",
              estado: "objeto" as const,
            },
          ]
        : []),
      ...(mudado
        ? celdas(viejo, 84, "o", "liberado")
        : celdas(v, 84, "c").map((n) => ({ ...n, estado: "lleno" as const }))),
      ...(mudado ? celdas(v, 150, "c") : []),
    ];
    return {
      nodos,
      aristas: [
        { desde: "obj", hacia: "c0" },
        ...(ref
          ? [{ desde: "ref", hacia: mudado ? "o0" : "c0", roto: mudado }]
          : []),
      ],
      salida: [],
      ...(fallo && { fallo }),
      ancho: ANCHO,
      alto: 200,
    };
  };
  const g = new Grabador(foto);
  g.paso(0, () => {}, "Un vector con tres elementos y sin sitio libre.");
  g.paso(1, () => void (ref = true), "`primero` nombra el elemento 0.");
  g.pregunta(2, {
    pregunta: "`push_back` no tiene sitio. ¿Qué pasa con `primero`?",
    opciones: [
      { id: "sigue", texto: "Sigue al elemento a su nuevo bloque" },
      { id: "cuelga", texto: "Se queda señalando el bloque viejo" },
    ],
    pista: "El vector no sabe quién lo apunta.",
    acierto: "Se queda atrás: una referencia no sigue a nadie.",
    respuesta: () => (mudado ? "cuelga" : "sigue"),
  });
  g.paso(
    2,
    () => {
      v.push(4);
      mudado = true;
    },
    "Reserva otro bloque, mueve los elementos y libera el viejo. En ningún lado aparece `free`.",
  );
  g.paso(
    3,
    () => {
      fallo = {
        id: "asan",
        titulo: "AddressSanitizer: heap-use-after-free",
        norma: "READ of size 4",
      };
    },
    "Es la salida real de AddressSanitizer, un detector que se activa al compilar. Sin él, lo normal es que imprima 1 y pase las pruebas.",
  );
  return g.pasos;
}

export const CODIGO_DEQUE = [
  "std::deque<int> d;",
  "for (int i = 1; i <= 5; ++i)",
  "    d.push_back(i);",
  "d.push_front(0);",
];

const BLOQUE_DEQUE = 4;

export class DequeSim {
  bloques: (number | undefined)[][] = [];

  atras(x: number) {
    const ultimo = this.bloques.at(-1);
    const k = ultimo?.findIndex((v) => v === undefined) ?? -1;
    if (ultimo && k >= 0) ultimo[k] = x;
    else this.bloques.push([x, ...Array<undefined>(BLOQUE_DEQUE - 1)]);
  }

  delante(x: number) {
    const primero = this.bloques[0];
    const k = primero?.findLastIndex((v) => v === undefined) ?? -1;
    if (primero && k >= 0) primero[k] = x;
    else {
      const nuevo = Array<number | undefined>(BLOQUE_DEQUE).fill(undefined);
      nuevo[BLOQUE_DEQUE - 1] = x;
      this.bloques.unshift(nuevo);
    }
  }
}

export function pasosDeque() {
  const d = new DequeSim();
  let ultimo = -1;
  const foto = (): FotoDisposicion => {
    const indice: Nodo[] = d.bloques.map((_, k) => ({
      id: `i${k}`,
      x: 200 + k * CELDA,
      y: 16,
      w: CELDA,
      h: CELDA,
      titulo: "→",
      estado: "lleno",
    }));
    const bloques: Nodo[] = d.bloques.flatMap((b, k) =>
      b.map((v, j) => ({
        id: `b${k}-${j}`,
        x: 20 + j * CELDA * 1.5,
        y: 84 + k * 56,
        w: CELDA,
        h: CELDA,
        titulo: v === undefined ? "" : String(v),
        estado: (v === undefined
          ? "vacio"
          : v === ultimo
            ? "nuevo"
            : "lleno") as NonNullable<Nodo["estado"]>,
      })),
    );
    const nodos = [objeto("deque<int> d", 48), ...indice, ...bloques];
    return {
      nodos,
      aristas: d.bloques.map((_, k) => ({
        desde: `i${k}`,
        hacia: `b${k}-0`,
      })),
      salida: [],
      ancho: ANCHO,
      alto: Math.max(alturaDe(nodos), 260),
    };
  };
  const g = new Grabador(foto);
  g.paso(
    0,
    () => {},
    "Un **`std::deque`** es una cola de dos extremos: varios bloques de tamaño fijo y un array con punteros a cada bloque. Aquí los bloques son de 4, para que quepan; en la biblioteca son mayores.",
  );
  for (const x of [1, 2, 3, 4, 5])
    g.paso(
      2,
      () => {
        ultimo = x;
        d.atras(x);
      },
      x === 5
        ? "El bloque se llenó: otro bloque y otra entrada en el índice. Nada se muda."
        : `\`push_back(${x})\`.`,
    );
  const primero = d.bloques[0]!.slice();
  g.pregunta(3, {
    pregunta: "`push_front(0)`. ¿Se mueven los elementos que ya están?",
    opciones: [
      { id: "no", texto: "No: va a otro bloque" },
      { id: "si", texto: "Sí: se corren uno a la derecha" },
    ],
    pista: "Delante del 1 no queda sitio en ese bloque.",
    acierto: "No: `push_front` y `push_back` son O(1).",
    respuesta: () =>
      d.bloques.some((b) => primero.every((v, k) => b[k] === v)) ? "no" : "si",
  });
  g.paso(
    3,
    () => {
      ultimo = 0;
      d.delante(0);
    },
    "`d[i]` también es O(1), con un salto extra por el índice. Sus elementos no están seguidos en un solo bloque, así que no puedes pasarlos a una función que espere un array de C.",
  );
  return g.pasos;
}

export type CapituloDisposicion =
  "vector" | "crecer" | "lista" | "deque" | "mapa" | "hash" | "invalida";

export function pasosDisposicion(c: CapituloDisposicion): {
  pasos: readonly PasoDisposicion[];
  codigo: readonly string[];
} {
  if (c === "vector") return { pasos: pasosVector(), codigo: CODIGO_VECTOR };
  if (c === "crecer") return { pasos: pasosCrecer(), codigo: CODIGO_CRECER };
  if (c === "lista") return { pasos: pasosLista(), codigo: CODIGO_LISTA };
  if (c === "deque") return { pasos: pasosDeque(), codigo: CODIGO_DEQUE };
  if (c === "mapa") return { pasos: pasosMapa(), codigo: CODIGO_MAPA };
  if (c === "hash") return { pasos: pasosHash(), codigo: CODIGO_HASH };
  return { pasos: pasosInvalida(), codigo: CODIGO_INVALIDA };
}

export const TAMANOS = [1000, 10000, 100000, 1000000];

export interface SerieMedida {
  id: string;
  nombre: string;
  valores: readonly number[];
}

export const MEDIDAS: Record<
  "recorrer" | "buscar",
  { titulo: string; series: readonly SerieMedida[] }
> = {
  recorrer: {
    titulo: "Nanosegundos por elemento recorrido",
    series: [
      { id: "vector", nombre: "vector", valores: [0.046, 0.037, 0.039, 0.048] },
      {
        id: "junta",
        nombre: "list, recién creada",
        valores: [0.757, 1.081, 0.946, 1.344],
      },
      {
        id: "dispersa",
        nombre: "list, tras ordenarla",
        valores: [0.747, 4.72, 7.272, 104.261],
      },
    ],
  },
  buscar: {
    titulo: "Nanosegundos por búsqueda",
    series: [
      { id: "hash", nombre: "unordered_map", valores: [0.6, 1.2, 1.8, 12.8] },
      {
        id: "binaria",
        nombre: "vector ordenado",
        valores: [8.1, 19.5, 30.8, 39],
      },
      { id: "plano", nombre: "flat_map", valores: [8.7, 20.4, 30.8, 43.4] },
      { id: "arbol", nombre: "map", valores: [29.2, 55.6, 92, 386.4] },
    ],
  },
};

export interface FotoCosto {
  medida: "recorrer" | "buscar";
  visibles: readonly string[];
}

const pasoCosto = (
  medida: FotoCosto["medida"],
  visibles: readonly string[],
  texto: string,
): PasoTraza<FotoCosto> => ({ texto, lineas: [], foto: { medida, visibles } });

const veces = (m: FotoCosto["medida"], a: string, b: string) => {
  const de = (id: string) =>
    MEDIDAS[m].series.find((s) => s.id === id)!.valores[3]!;
  return Math.round(de(a) / de(b));
};

const mayorEn = (m: FotoCosto["medida"], k: number) =>
  [...MEDIDAS[m].series].sort((a, b) => b.valores[k]! - a.valores[k]!)[0]!;

export function pasosRecorrer(): PasoTraza<FotoCosto>[] {
  const pregunta: PasoTraza<FotoCosto> = {
    ...pasoCosto(
      "recorrer",
      ["vector", "junta"],
      `A un millón de elementos, los nodos dispersos cuestan ${veces("recorrer", "dispersa", "vector")} veces lo que el \`vector\`.`,
    ),
    predice: {
      pregunta:
        "La misma lista, tras ordenarla: los nodos quedan dispersos. ¿Qué pasa con un millón de elementos?",
      opciones: [
        { id: "junta", texto: "Cuesta igual: sigue siendo O(n)" },
        { id: "dispersa", texto: "Cuesta mucho más" },
      ],
      respuesta: mayorEn("recorrer", 3).id,
      pista: "Saltar de un nodo a otro lejano no cabe en la caché.",
    },
  };
  return [
    pasoCosto(
      "recorrer",
      ["vector"],
      "Medido en esta máquina con `-O2`: el mejor de tres intentos. Importa el orden de magnitud, no la cifra. La escala sube de 10 en 10.",
    ),
    pasoCosto(
      "recorrer",
      ["vector", "junta"],
      `Una lista recién creada tiene los nodos casi seguidos, y a un millón ya cuesta ${veces("recorrer", "junta", "vector")} veces más.`,
    ),
    pregunta,
    pasoCosto(
      "recorrer",
      ["vector", "junta", "dispersa"],
      "Una lista que lleva tiempo viva, con altas y bajas, se parece a esa línea.",
    ),
  ];
}

export function pasosBuscar(): PasoTraza<FotoCosto>[] {
  const pregunta: PasoTraza<FotoCosto> = {
    ...pasoCosto(
      "buscar",
      ["hash", "binaria", "plano"],
      `A un millón de claves, \`map\` cuesta ${veces("buscar", "arbol", "binaria")} veces lo que el \`vector\` ordenado, con el mismo O(log n).`,
    ),
    predice: {
      pregunta:
        "`map` también es O(log n). Con un millón de claves, ¿dónde queda frente al `vector` ordenado?",
      opciones: [
        { id: "binaria", texto: "Parecido" },
        { id: "arbol", texto: "Muy por encima" },
      ],
      respuesta: mayorEn("buscar", 3).id,
      pista: "Misma cuenta de pasos. ¿Y cada paso?",
    },
  };
  return [
    pasoCosto(
      "buscar",
      ["hash"],
      "Un millón de búsquedas al azar. `unordered_map`, con `reserve`, casi no se mueve hasta que deja de caber en la caché.",
    ),
    pasoCosto(
      "buscar",
      ["hash", "binaria"],
      "Búsqueda binaria en un `vector` ordenado.",
    ),
    pasoCosto(
      "buscar",
      ["hash", "binaria", "plano"],
      "`flat_map` es lo mismo con otra interfaz: dos `vector` paralelos.",
    ),
    pregunta,
    pasoCosto(
      "buscar",
      ["hash", "binaria", "plano", "arbol"],
      "Los tres son «rápidos» en notación O. Esa diferencia es la memoria.",
    ),
  ];
}

export function describirDisposicion(foto: FotoDisposicion) {
  const estado = (n: Nodo) =>
    n.estado === "vacio"
      ? "libre"
      : n.estado === "liberado"
        ? "liberado"
        : n.estado === "nuevo"
          ? "nuevo"
          : "";
  return foto.nodos
    .map((n) => [n.titulo, n.detalle, estado(n)].filter(Boolean).join(" "))
    .join(", ");
}
