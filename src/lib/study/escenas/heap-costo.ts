import { Heap, padre, unoAUno } from "./heap";

export interface MedidaHeap {
  forma: "barras" | "linea";
  eje: readonly (string | number)[];
  ejeNombre: string;
  series: readonly {
    nombre: string;
    valores: readonly (number | null)[];
    foco?: boolean;
  }[];
  hasta?: number;
}

export interface Pregunta {
  enunciado: string;
  respuesta: string | number;
  opciones?: readonly { valor: string | number; etiqueta: string }[];
  pista: string;
}

export interface PasoCosto {
  texto: string;
  predice?: Pregunta | undefined;
  medida: MedidaHeap;
  filas: number;
  codigo: readonly string[];
}

export interface TablaCosto {
  columnas: readonly string[];
  filas: readonly (readonly string[])[];
}

export interface GuionCosto {
  pasos: PasoCosto[];
  tabla: TablaCosto;
}

export type CapituloCosto =
  "altura" | "operaciones" | "construir" | "cola" | "cuando";

function azar(semilla: number) {
  return () => {
    semilla = (semilla * 1664525 + 1013904223) % 4294967296;
    return semilla / 4294967296;
  };
}

const miles = (v: number) => v.toLocaleString("es");

export interface Cola {
  ops: number;
  push(x: number): void;
  pop(): number | undefined;
  ver(): number | undefined;
  valores(): number[];
}

export class ListaSinOrden implements Cola {
  a: number[] = [];
  ops = 0;

  push(x: number) {
    this.a.push(x);
    this.ops++;
  }

  private buscar() {
    let mejor = 0;
    for (let i = 1; i < this.a.length; i++) {
      this.ops++;
      if (this.a[i]! < this.a[mejor]!) mejor = i;
    }
    return mejor;
  }

  pop() {
    if (!this.a.length) return undefined;
    const mejor = this.buscar();
    const v = this.a[mejor]!;
    this.a[mejor] = this.a.at(-1)!;
    this.a.pop();
    this.ops++;
    return v;
  }

  ver() {
    return this.a.length ? this.a[this.buscar()] : undefined;
  }

  valores() {
    return [...this.a];
  }
}

export class ArrayOrdenado implements Cola {
  a: number[] = [];
  ops = 0;

  push(x: number) {
    this.a.push(x);
    let j = this.a.length - 1;
    for (; j > 0 && this.a[j - 1]! < x; j--) {
      this.a[j] = this.a[j - 1]!;
      this.ops++;
    }
    this.a[j] = x;
    this.ops++;
  }

  pop() {
    this.ops++;
    return this.a.pop();
  }

  ver() {
    this.ops++;
    return this.a.at(-1);
  }

  valores() {
    return [...this.a];
  }
}

export class HeapCola implements Cola {
  h = new Heap({ mudo: true });
  private extra = 0;

  get ops() {
    return this.extra + this.h.comparaciones + this.h.intercambios;
  }

  set ops(v: number) {
    this.extra = v - this.h.comparaciones - this.h.intercambios;
  }

  push(x: number) {
    this.h.push(x);
    this.extra++;
  }

  pop() {
    if (!this.h.n) return undefined;
    this.h.pop();
    this.extra++;
    return this.h.fuera.at(-1)!.valor;
  }

  ver() {
    this.extra++;
    return this.h.a[0]?.valor;
  }

  valores() {
    return this.h.valores();
  }
}

function cargar(cola: Cola, n: number, r: () => number) {
  for (let k = 0; k < n; k++) cola.push(Math.floor(r() * 1e6));
  cola.ops = 0;
}

export function intercalar(cola: Cola, n: number, semilla = 5) {
  const r = azar(semilla);
  cargar(cola, n, r);
  for (let k = 0; k < n; k++) {
    cola.push(Math.floor(r() * 1e6));
    cola.pop();
  }
  return cola.ops;
}

export function picos(cola: Cola, n: number) {
  const r = azar(9);
  cargar(cola, n, r);
  let push = 0;
  let pop = 0;
  const medir = (f: () => void) => {
    const antes = cola.ops;
    f();
    return cola.ops - antes;
  };
  for (let k = 0; k < 300; k++) {
    push = Math.max(
      push,
      medir(() => cola.push(Math.floor(r() * 1e6))),
    );
    pop = Math.max(
      pop,
      medir(() => cola.pop()),
    );
  }
  return { push, pop, ver: medir(() => cola.ver()) };
}

export function niveles(n: number) {
  let h = 0;
  for (let i = n - 1; i > 0; i = padre(i)) h++;
  return h;
}

function guionAltura(): GuionCosto {
  const tamanos = [10, 100, 1000, 10_000, 100_000, 1_000_000];
  const valores = tamanos.map(niveles);
  const medida: MedidaHeap = {
    forma: "barras",
    eje: tamanos.map(miles),
    ejeNombre: "valores en el heap (n)",
    series: [{ nombre: "niveles bajo la raíz", valores, foco: true }],
  };
  const codigo = [
    "altura ← 0",
    "i ← n − 1",
    "mientras i > 0:",
    "    i ← (i − 1) / 2",
    "    altura ← altura + 1",
  ];
  const paso = (
    hasta: number,
    texto: string,
    predice?: Pregunta,
  ): PasoCosto => ({
    texto,
    predice,
    medida: { ...medida, hasta },
    filas: hasta,
    codigo,
  });
  return {
    tabla: {
      columnas: ["Valores", "Niveles bajo la raíz"],
      filas: tamanos.map((n, k) => [miles(n), String(valores[k])]),
    },
    pasos: [
      paso(
        1,
        `La altura es el número de niveles por debajo de la raíz. Cada nivel tiene el doble de posiciones que el anterior. Con ${miles(tamanos[0]!)} valores, ${valores[0]}.`,
      ),
      paso(
        3,
        `Se cuenta caminando de padre en padre desde el último valor. Con ${miles(tamanos[2]!)} valores, ${valores[2]}.`,
      ),
      paso(
        6,
        `Un millón de valores caben en ${valores.at(-1)} niveles bajo la raíz: unos log₂ n. Cada vez que n se duplica, aparece uno más. Esa altura tan baja es lo que va a hacer baratas las operaciones.`,
        {
          enunciado: "¿cuántos niveles hacen falta para un millón de valores?",
          respuesta: valores.at(-1)!,
          opciones: [valores.at(-1)!, 1000, 500_000].map((v) => ({
            valor: v,
            etiqueta: miles(v),
          })),
          pista:
            "Cada nivel duplica el anterior: 2 × 2 × 2… ¿cuántas veces hasta un millón?",
        },
      ),
    ],
  };
}

export function peoresCasos(n: number) {
  const valores = Array.from({ length: n }, (_, k) => k + 1);
  const a = new Heap({ valores, capacidad: n + 1, mudo: true });
  a.push(0);
  const b = new Heap({ valores, capacidad: n, mudo: true });
  b.pop();
  return { push: a.intercambios, pop: b.intercambios };
}

export function pushAmortizado(n: number) {
  const h = new Heap({ capacidad: 1, mudo: true });
  for (let v = n; v > 0; v--) h.push(v);
  return (h.intercambios + h.copias) / n;
}

function guionOperaciones(): GuionCosto {
  const tamanos = [15, 63, 255, 1023, 4095, 16_383, 65_535];
  const eje = tamanos.map(miles);
  const peores = tamanos.map(peoresCasos);
  const ver = { nombre: "ver", valores: tamanos.map(() => 0) };
  const push = {
    nombre: "push, peor caso",
    valores: peores.map((p) => p.push),
  };
  const pop = { nombre: "pop, peor caso", valores: peores.map((p) => p.pop) };
  const creciendo = {
    nombre: "push con copias, promedio",
    valores: tamanos.map((n) => Math.round(pushAmortizado(n) * 100) / 100),
  };
  const medida = (series: MedidaHeap["series"]): MedidaHeap => ({
    forma: "linea",
    eje,
    ejeNombre: "valores en el heap (n)",
    series,
  });
  const CODIGO = [
    "ver(a):   leer a[0]",
    "push(a, x):   subir un paso por nivel",
    "pop(a):   bajar un paso por nivel",
  ];
  return {
    tabla: {
      columnas: ["Operación", "Costo", "Condición"],
      filas: [
        ["ver", "O(1)", "siempre"],
        ["push", "O(log n)", "peor caso, si el array tiene espacio libre"],
        [
          "push",
          "O(log n) amortizado",
          "si el array crece duplicándose; un push suelto puede costar O(n)",
        ],
        ["pop", "O(log n)", "peor caso, sin encoger el array"],
      ],
    },
    pasos: [
      {
        texto: "ver no mueve nada, sea cual sea n.",
        medida: medida([{ ...ver, foco: true }]),
        filas: 1,
        codigo: CODIGO,
      },
      {
        texto: `El peor push entra por el fondo y llega a la raíz. Con ${miles(tamanos.at(-1)!)} valores hizo ${push.valores.at(-1)} intercambios.`,
        predice: {
          enunciado:
            "de 15 a 65.535 valores, ¿qué pasa con los intercambios del peor push?",
          respuesta: "pocos",
          opciones: [
            { valor: "pocos", etiqueta: "Suben de pocos en pocos" },
            { valor: "doble", etiqueta: "Crecen como n" },
          ],
          pista: "Cada intercambio sube un nivel. ¿Cuántos niveles hay?",
        },
        medida: medida([ver, { ...push, foco: true }]),
        filas: 2,
        codigo: CODIGO,
      },
      {
        texto:
          "Si el array crece duplicándose, cada tanto hay que copiarlo todo. Repartido entre todos los push, el promedio apenas sube.",
        medida: medida([ver, push, { ...creciendo, foco: true }]),
        filas: 3,
        codigo: CODIGO,
      },
      {
        texto: `pop baja un paso por nivel: ${pop.valores.at(-1)} intercambios con ${miles(tamanos.at(-1)!)} valores.`,
        medida: medida([ver, push, creciendo, { ...pop, foco: true }]),
        filas: 4,
        codigo: CODIGO,
      },
    ],
  };
}

const descendente = (n: number) => Array.from({ length: n }, (_, k) => n - k);

export function medirConstruir(valores: readonly number[]) {
  const bajando = new Heap({ valores, mudo: true });
  bajando.construir();
  return {
    bajando: bajando.intercambios,
    unoAUno: unoAUno(valores).intercambios,
  };
}

function guionConstruir(): GuionCosto {
  const tamanos = [15, 63, 255, 1023, 4095, 16_383];
  const r = azar(21);
  const peor = tamanos.map((n) => medirConstruir(descendente(n)));
  const mezcla = tamanos.map((n) =>
    medirConstruir(Array.from({ length: n }, () => Math.floor(r() * 1e6))),
  );
  const medida = (
    datos: typeof peor,
    hasta: number,
    nombre: string,
  ): MedidaHeap => ({
    forma: "linea",
    eje: tamanos.map(miles),
    ejeNombre: `valores (n), ${nombre}`,
    hasta,
    series: [
      { nombre: "push uno a uno", valores: datos.map((d) => d.unoAUno) },
      { nombre: "bajando", valores: datos.map((d) => d.bajando), foco: true },
    ],
  });
  const codigo = [
    "para cada x: push(a, x)      # uno a uno",
    "para i desde n / 2 − 1 hasta 0:",
    "    bajar(a, i)              # bajando",
  ];
  const ultimo = peor.at(-1)!;
  const nombre = "array al revés";
  return {
    tabla: {
      columnas: ["n", "Push uno a uno", "Bajando"],
      filas: tamanos.map((n, k) => [
        miles(n),
        miles(peor[k]!.unoAUno),
        miles(peor[k]!.bajando),
      ]),
    },
    pasos: [
      {
        texto:
          "Se ejecutan los dos caminos sobre el mismo array y se cuentan sus intercambios. El peor caso de push uno a uno: el array al revés.",
        predice: {
          enunciado: "¿cuál de los dos hace menos intercambios al crecer n?",
          respuesta: "bajando",
          opciones: [
            { valor: "bajando", etiqueta: "Bajando" },
            { valor: "uno", etiqueta: "Push uno a uno" },
            { valor: "igual", etiqueta: "Hacen los mismos" },
          ],
          pista:
            "Casi todos los nodos están cerca del fondo: ¿cuánto bajan, y cuánto suben?",
        },
        medida: medida(peor, 3, nombre),
        filas: 3,
        codigo,
      },
      {
        texto: `Con ${miles(tamanos.at(-1)!)} valores, push uno a uno hizo ${miles(ultimo.unoAUno)} intercambios y bajando, ${miles(ultimo.bajando)}. Uno es O(n log n); el otro no pasa de n: O(n).`,
        medida: medida(peor, 6, nombre),
        filas: 6,
        codigo,
      },
      {
        texto: `Con valores al azar el orden se mantiene: ${miles(mezcla.at(-1)!.unoAUno)} contra ${miles(mezcla.at(-1)!.bajando)}. Push hace menos trabajo que con el array al revés, y bajar sigue ganando.`,
        medida: medida(mezcla, 6, "valores al azar"),
        filas: 6,
        codigo,
      },
    ],
  };
}

const COLAS = [
  { nombre: "lista sin ordenar", nueva: () => new ListaSinOrden() },
  { nombre: "array ordenado", nueva: () => new ArrayOrdenado() },
  { nombre: "heap", nueva: () => new HeapCola() },
] as const;

function guionCola(): GuionCosto {
  const tamanos = [100, 200, 400, 800, 1600];
  const medidas = COLAS.map((c) => ({
    nombre: c.nombre,
    valores: tamanos.map((n) => intercalar(c.nueva(), n)),
  }));
  const pico = COLAS.map((c) => picos(c.nueva(), 1000));
  const costo: readonly (readonly string[])[] = [
    ["O(1)", "O(n)", "O(n)"],
    ["O(n)", "O(1)", "O(1)"],
    ["O(log n)", "O(log n)", "O(1)"],
  ];
  const conMedida = (c: string, v: number) => `${c} · ${miles(v)}`;
  const medida = (foco: number, hasta: number): MedidaHeap => ({
    forma: "linea",
    eje: tamanos.map(miles),
    ejeNombre: "valores guardados (n)",
    hasta: tamanos.length,
    series: medidas.slice(0, hasta).map((m, k) => ({
      ...m,
      ...(k === foco ? { foco: true } : {}),
    })),
  });
  const grande = new HeapCola();
  intercalar(grande, 20_000);
  const codigo = ["repetir n veces:", "    push(c, x)", "    pop(c)"];
  const fin = medidas.map((m) => miles(m.valores.at(-1)!));
  return {
    tabla: {
      columnas: ["Representación", "push", "pop", "ver"],
      filas: COLAS.map((c, k) => [
        c.nombre,
        conMedida(costo[k]![0]!, pico[k]!.push),
        conMedida(costo[k]![1]!, pico[k]!.pop),
        conMedida(costo[k]![2]!, pico[k]!.ver),
      ]),
    },
    pasos: [
      {
        texto: `Se guardan n valores y luego se alternan n altas y n extracciones. La lista sin ordenar paga cada pop: ${fin[0]} operaciones con ${miles(tamanos.at(-1)!)} valores.`,
        medida: medida(0, 1),
        filas: 1,
        codigo,
      },
      {
        texto: `El array ordenado paga cada push: ${fin[1]}. También crece con n × n.`,
        medida: medida(1, 2),
        filas: 2,
        codigo,
      },
      {
        texto: `El heap: ${fin[2]}. Se queda pegado al suelo, porque cada operación sube o baja unos pocos niveles.`,
        predice: {
          enunciado: "¿dónde crees que queda el heap en esta gráfica?",
          respuesta: "abajo",
          opciones: [
            { valor: "abajo", etiqueta: "Muy por debajo de los dos" },
            { valor: "medio", etiqueta: "Entre los dos" },
            { valor: "arriba", etiqueta: "Por encima" },
          ],
          pista:
            "Un push o un pop del heap recorren un solo camino de arriba abajo.",
        },
        medida: medida(2, 3),
        filas: 3,
        codigo,
      },
      {
        texto: `Con 100.000 altas y 100.000 extracciones, y unos 100.000 valores guardados, las otras dos harían del orden de 10¹⁰ operaciones. El heap hace como mucho unos 3 millones de intercambios: cada operación sube o baja unos 16 niveles. Aquí, con 20.000: ${miles(grande.h.intercambios)}.`,
        medida: medida(2, 3),
        filas: 3,
        codigo,
      },
    ],
  };
}

export function ordenarCadaVez(n: number, semilla = 5) {
  const r = azar(semilla);
  const a = Array.from({ length: n }, () => Math.floor(r() * 1e6));
  let ops = 0;
  const contar = (x: number, y: number) => {
    ops++;
    return y - x;
  };
  a.sort(contar);
  ops = 0;
  for (let k = 0; k < n; k++) {
    a.push(Math.floor(r() * 1e6));
    a.sort(contar);
    a.pop();
    ops++;
  }
  return ops;
}

function porLote(cola: Cola, n: number) {
  const r = azar(13);
  for (let k = 0; k < n; k++) cola.push(Math.floor(r() * 1e6));
  for (let k = 0; k < n; k++) cola.pop();
  return cola.ops;
}

function ordenarUnaVez(n: number) {
  const r = azar(13);
  const a = Array.from({ length: n }, () => Math.floor(r() * 1e6));
  let ops = 0;
  a.sort((x, y) => {
    ops++;
    return x - y;
  });
  return ops + n;
}

function menorUnaVez(n: number) {
  const r = azar(17);
  const valores = Array.from({ length: n }, () => Math.floor(r() * 1e6));
  const h = new Heap({ valores, mudo: true });
  h.construir();
  return {
    recorrer: n - 1,
    heap: h.comparaciones + h.intercambios + 1,
  };
}

function guionCuando(): GuionCosto {
  const n = 400;
  const unaVez = menorUnaVez(n);
  const pocos = menorUnaVez(5);
  const casos = [
    {
      uso: `Entran y salen ${n} valores, intercalados`,
      opciones: [
        ["heap", intercalar(new HeapCola(), n)],
        ["lista sin ordenar", intercalar(new ListaSinOrden(), n)],
        ["ordenar cada vez", ordenarCadaVez(n)],
      ],
      texto:
        "El heap gana cuando muchos valores entran y salen de forma intercalada. Ordenar toda la lista cada vez, un error muy común en código escrito por agentes, cuesta como mínimo O(n) por vuelta.",
    },
    {
      uso: `Entran ${n} valores y después salen todos`,
      opciones: [
        ["ordenar una vez", ordenarUnaVez(n)],
        ["heap", porLote(new HeapCola(), n)],
      ],
      texto:
        "Ningún valor nuevo entra mientras sacas: basta ordenar una vez y recorrer.",
    },
    {
      uso: `Solo hace falta el menor, una vez, entre ${n}`,
      opciones: [
        ["recorrer", unaVez.recorrer],
        ["construir un heap", unaVez.heap],
      ],
      texto:
        "Basta recorrer llevando el menor visto hasta ahora: O(n) y sin memoria extra.",
    },
    {
      uso: "Hay cinco valores",
      opciones: [
        ["recorrer", pocos.recorrer],
        ["construir un heap", pocos.heap],
      ],
      texto: "Con muy pocos valores, mirarlos todos cuesta casi nada.",
    },
  ] as const;
  return {
    tabla: {
      columnas: ["Uso", "Lo más simple que basta", "Operaciones"],
      filas: casos.map((c) => {
        const mejor = [...c.opciones].sort((a, b) => a[1] - b[1])[0]!;
        return [c.uso, mejor[0], miles(mejor[1])];
      }),
    },
    pasos: casos.map((c, k) => {
      const mejor = [...c.opciones].sort((a, b) => a[1] - b[1])[0]!;
      return {
        texto: c.texto,
        predice: {
          enunciado: `${c.uso[0]!.toLowerCase()}${c.uso.slice(1)}: ¿qué hace menos operaciones?`,
          respuesta: mejor[0],
          opciones: c.opciones.map(([o]) => ({ valor: o, etiqueta: o })),
          pista: "Pregúntate qué parte del trabajo no se usa nunca.",
        },
        medida: {
          forma: "barras" as const,
          eje: c.opciones.map(([o]) => o),
          ejeNombre: c.uso,
          series: [
            {
              nombre: "operaciones",
              valores: c.opciones.map(([, v]) => v),
              foco: true,
            },
          ],
        },
        filas: k + 1,
        codigo: ["elige lo más simple", "que logre el costo que necesitas"],
      };
    }),
  };
}

export function guionCosto(c: CapituloCosto): GuionCosto {
  switch (c) {
    case "altura":
      return guionAltura();
    case "operaciones":
      return guionOperaciones();
    case "construir":
      return guionConstruir();
    case "cola":
      return guionCola();
    case "cuando":
      return guionCuando();
  }
}

export interface FilaCola {
  nombre: string;
  valores: readonly number[];
  ops: number;
  ultima: number;
}

export interface PasoCola {
  texto: string;
  predice?: Pregunta | undefined;
  operacion: string;
  filas: readonly FilaCola[];
  devuelto?: number;
  paga?: number;
  codigo: readonly string[];
}

export type CapituloCola = "urgencias" | "tres";

type Orden = { op: "push"; x: number } | { op: "pop" } | { op: "ver" };

function correrColas(
  colas: readonly { nombre: string; cola: Cola }[],
  ordenes: readonly Orden[],
  apertura: string,
  decir: (o: Orden, k: number, paga: string, devuelto?: number) => string,
  preguntas: Readonly<Record<number, Pregunta>>,
  codigo: readonly string[],
): PasoCola[] {
  const filas = (antes?: readonly number[]): FilaCola[] =>
    colas.map(({ nombre, cola }, k) => ({
      nombre,
      valores: cola.valores(),
      ops: cola.ops,
      ultima: antes ? cola.ops - antes[k]! : 0,
    }));
  const pasos: PasoCola[] = [
    { texto: apertura, operacion: "·", filas: filas(), codigo },
  ];
  ordenes.forEach((o, k) => {
    const antes = colas.map((c) => c.cola.ops);
    const salidas = colas.map(({ cola }) =>
      o.op === "push"
        ? cola.push(o.x)
        : o.op === "pop"
          ? cola.pop()
          : cola.ver(),
    );
    const f = filas(antes);
    const paga = f.reduce((m, x, j) => (x.ultima > f[m]!.ultima ? j : m), 0);
    const devuelto = salidas[0] ?? undefined;
    pasos.push({
      texto: decir(o, k, f[paga]!.nombre, devuelto),
      predice: preguntas[k],
      operacion: o.op === "push" ? `push(${o.x})` : `${o.op}()`,
      filas: f,
      paga,
      ...(devuelto === undefined ? {} : { devuelto }),
      codigo,
    });
  });
  return pasos;
}

export function guionColaFilas(c: CapituloCola): PasoCola[] {
  if (c === "urgencias")
    return correrColas(
      [
        { nombre: "Ordenados", cola: new ArrayOrdenado() },
        { nombre: "Sin ningún orden", cola: new ListaSinOrden() },
      ],
      [
        { op: "push", x: 4 },
        { op: "push", x: 2 },
        { op: "push", x: 6 },
        { op: "push", x: 9 },
        { op: "push", x: 7 },
        { op: "ver" },
        { op: "pop" },
      ],
      "Llegan pacientes con un número: el más pequeño es el más urgente. Mira qué paga cada forma de guardarlos.",
      (o, _k, paga, devuelto) =>
        o.op === "push"
          ? o.x >= 6
            ? `Alta del ${o.x}. Ordenados, hay que correr a los que van después para abrirle sitio.`
            : `Alta del ${o.x}. Sin orden se escribe al final, gratis.`
          : o.op === "ver"
            ? "¿Quién va primero? Ordenados, se lee al final del array. Sin orden, hay que mirarlos a todos."
            : `Sale el ${devuelto}. Quien más pagó: ${paga.toLowerCase()}. En los dos casos, una operación hace un trabajo que crece con n, el número de pacientes: O(n).`,
      {},
      ["cada alta o consulta cuenta", "lo que se mira y lo que se mueve"],
    );
  return correrColas(
    COLAS.map((x) => ({ nombre: x.nombre, cola: x.nueva() })),
    [
      { op: "push", x: 5 },
      { op: "push", x: 2 },
      { op: "push", x: 8 },
      { op: "push", x: 1 },
      { op: "push", x: 6 },
      { op: "ver" },
      { op: "pop" },
      { op: "push", x: 3 },
      { op: "pop" },
    ],
    "Una petición: guardo valores y saco el más importante. Esa interfaz se llama cola de prioridad: push(x), pop() y ver(). No dice cómo se guardan.",
    (o, k, paga, devuelto) =>
      o.op === "push"
        ? `push(${o.x}) en las tres. Cada una lo guarda a su manera.`
        : o.op === "ver"
          ? `Las tres responden ${devuelto}. Pagó más: ${paga}.`
          : `Las tres devuelven ${devuelto}: la promesa se cumple igual. Pagó más: ${paga}.${k === 8 ? " Con tan pocos valores el heap paga más que las otras: su ventaja aparece cuando n crece. Una cola de prioridad no es un heap: el heap es una forma de guardarla, una representación." : ""}`,
    {
      6: {
        enunciado: "¿qué valor devuelve pop en cada una de las tres?",
        respuesta: 1,
        opciones: [1, 5, 6].map((v) => ({ valor: v, etiqueta: String(v) })),
        pista: "La promesa es la misma en las tres: sale el más importante.",
      },
    },
    [
      "push(x)   # guarda un valor",
      "pop()     # saca el más importante",
      "ver()     # lo mira sin sacarlo",
    ],
  );
}
