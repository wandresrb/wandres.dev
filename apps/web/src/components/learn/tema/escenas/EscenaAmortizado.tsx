/** @jsxImportSource @solidjs/web */
import { For, Show, type Component } from "solid-js";
import { createSignal } from "@lib/reactivo";
import { Dynamic } from "@solidjs/web";
import {
  CUARTO,
  DUPLICAR,
  MITAD,
  UNO,
  contarCopias,
  contarMudanzas,
  cruel,
  medir,
  medirFactor,
  multiplicar,
  suma8,
  sumar,
  type Encoger,
  type Regla,
} from "@lib/study/escenas/costo-vector";
import { EscenaMonedas, EscenaSuma } from "./amortizado-cuentas";
import {
  CapituloGrafica,
  entero,
  rango,
  uno,
  type Dato,
  type PasoGrafica,
  type Tabla,
} from "./amortizado-grafica";
import { BOTON, PRINCIPAL } from "./comun";
import type { Medida } from "./ed-grafica";
import { Retos } from "./ed-recorrido";

export type Capitulo =
  | "politicas"
  | "suma"
  | "picos"
  | "monedas"
  | "comparar"
  | "encoger"
  | "factor";

const CODIGO_POLITICAS = [
  "# crecer de uno en uno",
  "copias = 1 + 2 + 3 + … + (n − 1)",
  "       = n(n − 1) / 2",
  "",
  "# duplicar",
  "copias = 1 + 2 + 4 + … < 2n",
];

function pasosPoliticas(): PasoGrafica[] {
  const N = 32;
  const a = rango(N).map((n) => contarCopias(UNO, n));
  const b = rango(N).map((n) => contarCopias(DUPLICAR, n));
  const medida = (hasta: number): Medida => ({
    forma: "linea",
    eje: rango(N),
    ejeNombre: "n, valores agregados",
    series: [
      { nombre: "Duplicar", valores: b },
      { nombre: "Crecer de uno en uno", valores: a, foco: true },
    ],
    hasta,
  });
  const fila = (n: number) => [
    entero(n),
    entero(contarCopias(UNO, n)),
    entero(contarCopias(DUPLICAR, n)),
  ];
  const tabla = (...ns: number[]): Tabla => ({
    titulo: "Copias totales de cada política, medidas",
    columnas: ["n", "uno en uno", "duplicar"],
    filas: ns.map(fila),
  });
  const datos = (n: number): Dato[] => [
    { nombre: "n", valor: entero(n) },
    {
      nombre: "De uno en uno",
      valor: `${entero(contarCopias(UNO, n))} copias`,
    },
    {
      nombre: "Duplicando",
      valor: `${entero(contarCopias(DUPLICAR, n))} copias`,
    },
  ];
  return [
    {
      texto:
        "Dos políticas, desde capacidad 1. De uno en uno, el segundo valor copia 1, el tercero 2, el cuarto 3…",
      medida: medida(4),
      datos: datos(4),
      lineas: [1],
    },
    {
      texto:
        "Con 8 valores: 28 copias contra 7. Duplicando, solo se copia cuando la longitud es 1, 2, 4, 8…",
      medida: medida(8),
      datos: datos(8),
      tabla: tabla(8),
      lineas: [1, 5],
    },
    {
      texto:
        "120 contra 15. Una política se dobla hacia arriba; la otra casi no se mueve.",
      medida: medida(16),
      datos: datos(16),
      tabla: tabla(8, 16),
      lineas: [2, 5],
      predice: {
        enunciado: "con 16 valores, ¿cuántas copias hace crecer de uno en uno?",
        respuesta: 120,
        opciones: [30, 64, 120].map((v) => ({ valor: v, etiqueta: String(v) })),
        pista: "Suma 1 + 2 + … + 15, o usa n(n − 1) / 2.",
      },
    },
    {
      texto:
        "Con un millón de valores, la diferencia es de casi medio millón de veces.",
      medida: medida(N),
      datos: datos(N),
      tabla: tabla(8, 16, 1000, 1_000_000),
      lineas: [2, 5],
    },
  ];
}

const CODIGO_PICOS = [
  "función costo(agregar número n):",
  "    si el bloque está lleno:",
  "        n − 1 copias + 1 escritura",
  "    si no:",
  "        1 escritura",
];

function pasosPicos(): PasoGrafica[] {
  const N = 40;
  const m = medir(DUPLICAR, N);
  const barras = (hasta: number): Medida => ({
    forma: "barras",
    eje: rango(N),
    ejeNombre: "número de agregar",
    series: [{ nombre: "Costo", valores: m.map((x) => x.costo), foco: true }],
    hasta,
  });
  const datos = (n: number): Dato[] => {
    const s = m[n - 1]!;
    const hasta = m.slice(0, n);
    return [
      { nombre: `Agregar ${n}`, valor: String(s.costo), activa: s.copias > 0 },
      {
        nombre: "La más cara",
        valor: String(Math.max(...hasta.map((x) => x.costo))),
      },
      { nombre: "Por llamada", valor: uno(s.acumulado / n) },
    ];
  };
  const G = 512;
  const g = medir(DUPLICAR, G);
  const total: Medida = {
    forma: "linea",
    eje: rango(G),
    ejeNombre: "n, valores agregados",
    series: [
      { nombre: "3n", valores: g.map((x) => 3 * x.n) },
      { nombre: "Costo total", valores: g.map((x) => x.acumulado), foco: true },
    ],
  };
  const fin = g.at(-1)!;
  const caro = Math.max(...g.map((x) => x.costo));
  return [
    {
      texto:
        "Cada barra es un agregar y su altura es cuánto trabajó: una escritura más sus copias. La mayoría cuesta 1.",
      medida: barras(8),
      datos: datos(8),
      lineas: [3, 4],
    },
    {
      texto:
        "Agregar 9 encontró el bloque lleno: copia 8 y escribe 1. Esa llamada suelta cuesta 9, y deja el doble de sitio.",
      medida: barras(9),
      datos: datos(9),
      lineas: [1, 2],
    },
    {
      texto: "Agregar 17 copia 16. Una llamada cara, cada vez más cara.",
      medida: barras(17),
      datos: datos(17),
      lineas: [1, 2],
    },
    {
      texto:
        "15 llamadas de costo 1, y la siguiente cara llega en agregar 33. Cada llamada cara deja un sitio que hay que llenar con otras tantas baratas.",
      medida: barras(33),
      datos: datos(33),
      lineas: [3, 4],
      predice: {
        enunciado:
          "tras agregar 17, capacidad 32. ¿Cuántas llamadas de costo 1 vienen seguidas?",
        respuesta: 15,
        opciones: [1, 8, 15].map((v) => ({ valor: v, etiqueta: String(v) })),
        pista: "Hay 17 valores en 32 celdas: cuenta las que faltan por llenar.",
      },
    },
    {
      texto:
        "Reparte todo entre todas las llamadas. El costo total se queda bajo 3n: una escritura y menos de 2 copias por llamada.",
      medida: total,
      datos: [
        { nombre: "Agregar 512", valor: String(fin.costo) },
        { nombre: "La más cara", valor: entero(caro) },
        { nombre: "Por llamada", valor: uno(fin.acumulado / G), activa: true },
      ],
      lineas: [],
    },
    {
      texto: `Esto se llama O(1) amortizado. Una llamada aún puede costar ${entero(caro)}. Y las ${contarMudanzas(DUPLICAR, G)} mudanzas son unas log₂ n, pero lo que cuenta son sus copias: suman menos que 2n.`,
      medida: total,
      datos: [
        { nombre: "Mudanzas", valor: String(contarMudanzas(DUPLICAR, G)) },
        { nombre: "La más cara", valor: entero(caro) },
        { nombre: "Por llamada", valor: uno(fin.acumulado / G), activa: true },
      ],
      lineas: [],
    },
    {
      texto:
        "Son dos frases distintas. La llamada más cara sigue siendo O(n). El costo por llamada de cualquier secuencia es O(1). No es un promedio sobre datos al azar ni depende de la suerte: es una cuenta exacta sobre el total.",
      medida: total,
      datos: [
        { nombre: "La más cara", valor: entero(caro), activa: true },
        { nombre: "Por llamada", valor: uno(fin.acumulado / G), activa: true },
      ],
      lineas: [],
    },
  ];
}

const N_COMPARAR = 512;

const REGLAS = [
  { id: "duplicar", nombre: "× 2", regla: DUPLICAR, linea: "2 × v.capacidad" },
  {
    id: "mitad",
    nombre: "× 1,5",
    regla: multiplicar(1.5),
    linea: "1,5 × v.capacidad",
  },
  { id: "ocho", nombre: "+ 8", regla: suma8, linea: "v.capacidad + 8" },
  {
    id: "mil",
    nombre: "+ 1000",
    regla: sumar(1000),
    linea: "v.capacidad + 1000",
  },
  {
    id: "reserva",
    nombre: "Reservar antes",
    regla: { tipo: "reserva", n: N_COMPARAR } as Regla,
    linea: "n  # ya sabes cuántos vienen",
  },
] as const;
type ReglaId = (typeof REGLAS)[number]["id"];

const reglaDe = (id: ReglaId) => REGLAS.find((r) => r.id === id)!;
const enUnMillon = (r: Regla) =>
  contarCopias(
    r.tipo === "reserva" ? { tipo: "reserva", n: 1_000_000 } : r,
    1_000_000,
  );

const medidasComparar = Object.fromEntries(
  REGLAS.map((r) => [r.id, medir(r.regla, N_COMPARAR)]),
) as Record<ReglaId, ReturnType<typeof medir>>;

function vistaComparar(id: ReglaId, n: number) {
  const r = reglaDe(id);
  const m = medidasComparar[id];
  const fin = m[n - 1]!;
  const eje = rango(n);
  const series: Medida["series"] = [
    { nombre: "3n", valores: eje.map((x) => 3 * x) },
    {
      nombre: r.nombre,
      valores: m.slice(0, n).map((x) => x.acumulado),
      foco: true,
    },
    ...(id === "duplicar"
      ? []
      : [
          {
            nombre: "× 2",
            valores: medidasComparar.duplicar
              .slice(0, n)
              .map((x) => x.acumulado),
          },
        ]),
  ];
  return {
    medida: {
      forma: "linea" as const,
      eje,
      ejeNombre: "n, valores agregados",
      series,
    },
    datos: [
      { nombre: `Costo con n = ${n}`, valor: entero(fin.acumulado) },
      { nombre: "3n", valor: entero(3 * n) },
      {
        nombre: "Copias con un millón",
        valor: entero(enUnMillon(r.regla)),
        activa: true,
      },
    ],
  };
}

const codigoComparar = (id: ReglaId) => [
  "función agregar(v, x):",
  "    si v.longitud = v.capacidad:",
  `        nuevo ← reservar(${reglaDe(id).linea})`,
  "        copiar todo a nuevo",
  "    escribir x",
];

const RETOS_COMPARAR = [
  { id: "bajo", texto: "Encuentra otra regla que copie y se quede bajo 3n." },
  { id: "dispara", texto: "Haz que el costo total pase de 3n." },
  { id: "cero", texto: "Llega a n = 512 con cero copias." },
] as const;

function Comparar() {
  const [id, setId] = createSignal<ReglaId>("duplicar");
  const [n, setN] = createSignal(N_COMPARAR);
  const [logrados, setLogrados] = createSignal<ReadonlySet<string>>(new Set());
  const paso = (
    regla: ReglaId,
    cuantos: number,
    texto: string,
    extra: Partial<PasoGrafica> = {},
  ): PasoGrafica => ({
    texto,
    lineas: [2],
    codigo: codigoComparar(regla),
    ...vistaComparar(regla, cuantos),
    ...extra,
  });
  const pasos = () => [
    paso(
      "duplicar",
      64,
      "El costo total de agregar n valores, medido. Duplicar va por debajo de 3n.",
    ),
    paso(
      "duplicar",
      N_COMPARAR,
      "Con 512 valores, igual: el total crece como una línea recta.",
    ),
    paso(
      "ocho",
      N_COMPARAR,
      "Sumar 8 se dispara: el bloque se llena cada 8 valores, y cada vez copia todo.",
      {
        predice: {
          enunciado:
            "con sumar 8 en vez de duplicar, ¿dónde queda el costo con 512 valores?",
          respuesta: "dispara",
          opciones: [
            { valor: "bajo", etiqueta: "Bajo 3n, porque copia poco cada vez" },
            { valor: "dispara", etiqueta: "Muy por encima de 3n" },
          ],
          pista: "Cuenta cuántas veces copia todo el vector en 512 valores.",
        },
      },
    ),
    paso(
      "mil",
      N_COMPARAR,
      `Sumar 1000 parece un buen arreglo: aquí no copia ni una vez. Mira el dato de arriba: con un millón hace ${entero(contarCopias(sumar(1000), 1_000_000))} copias, unas ${Math.round(contarCopias(sumar(1000), 1_000_000) / contarCopias(DUPLICAR, 1_000_000))} veces más que duplicar. Solo divide el costo entre la constante.`,
    ),
    paso(
      "mitad",
      N_COMPARAR,
      "Multiplicar por 1,5 también funciona. Paga otra constante, y sigue siendo una recta. Lo esencial es multiplicar, no sumar.",
    ),
    paso(
      "reserva",
      N_COMPARAR,
      "Si sabes cuántos valores vendrán, reservas desde el principio y no hay ninguna copia: Vec::with_capacity(n).",
    ),
    paso(
      "duplicar",
      N_COMPARAR,
      "Ahora elige tú: cambia la regla y el número de valores.",
      { abierto: true },
    ),
  ];
  const elegir = (regla: ReglaId, cuantos: number) => {
    setId(regla);
    setN(cuantos);
    const m = medidasComparar[regla][cuantos - 1]!;
    const copias = m.acumulado - cuantos;
    const nuevos = new Set(logrados());
    if (regla === "reserva" && cuantos === N_COMPARAR) nuevos.add("cero");
    if (m.acumulado > 3 * cuantos) nuevos.add("dispara");
    else if (regla !== "duplicar" && copias > 0) nuevos.add("bajo");
    setLogrados(nuevos);
  };
  return (
    <CapituloGrafica
      pasos={pasos}
      codigo={codigoComparar(id())}
      propia={() => vistaComparar(id(), n())}
      comentario={() => {
        const m = medidasComparar[id()][n() - 1]!;
        const por = uno(m.acumulado / n());
        return `Con ${reglaDe(id()).nombre}, cada agregar costó ${por} de media hasta aquí.`;
      }}
      controles={(abierto) => (
        <Show when={abierto()}>
          <div class="flex flex-col gap-3 border-t border-border pt-4">
            <div
              role="group"
              aria-label="Cómo crece el vector"
              class="flex flex-wrap gap-2"
            >
              <For each={REGLAS}>
                {(r) => (
                  <button
                    type="button"
                    aria-pressed={id() === r.id ? "true" : "false"}
                    class={id() === r.id ? PRINCIPAL : BOTON}
                    onClick={() => elegir(r.id, n())}
                  >
                    {r.nombre}
                  </button>
                )}
              </For>
            </div>
            <label class="flex min-h-11 items-center gap-3 type-caption text-muted-foreground">
              <span class="shrink-0">n, valores</span>
              <input
                type="range"
                min="16"
                max={N_COMPARAR}
                value={n()}
                class="min-w-0 flex-1 accent-(--gold)"
                onInput={(e) => elegir(id(), e.currentTarget.valueAsNumber)}
              />
              <span class="w-10 shrink-0 text-right font-mono text-foreground">
                {n()}
              </span>
            </label>
            <Retos retos={RETOS_COMPARAR} logrados={logrados()} />
          </div>
        </Show>
      )}
    />
  );
}

const OPERACIONES = 24;

const CODIGO_ENCOGER = (mitad: boolean) => [
  "función quitar(v):",
  "    v.longitud ← v.longitud − 1",
  `    si v.longitud = v.capacidad / ${mitad ? 2 : 4}:`,
  "        copiar a un bloque de la mitad",
];

function vistaEncoger(regla: Encoger, hasta: number) {
  const ops = cruel(regla, OPERACIONES);
  const otra = cruel(regla === MITAD ? CUARTO : MITAD, OPERACIONES);
  const ultima = ops[hasta - 1]!;
  const nombre = (e: Encoger) =>
    e === MITAD ? "Encoge en la mitad" : "Encoge en un cuarto";
  return {
    medida: {
      forma: "barras" as const,
      eje: ops.map((o) => o.i),
      ejeNombre: "operación: agregar, quitar, agregar…",
      series: [
        { nombre: nombre(regla), valores: ops.map((o) => o.costo), foco: true },
        {
          nombre: nombre(regla === MITAD ? CUARTO : MITAD),
          valores: otra.map((o) => o.costo),
        },
      ],
      hasta,
    },
    datos: [
      { nombre: "Operación", valor: `${ultima.i}: ${ultima.op}` },
      { nombre: "Longitud", valor: String(ultima.longitud) },
      { nombre: "Capacidad", valor: String(ultima.capacidad) },
      {
        nombre: "Copias",
        valor: String(ops.slice(0, hasta).reduce((s, o) => s + o.copias, 0)),
        activa: true,
      },
    ],
  };
}

function Encogimiento() {
  const [regla, setRegla] = createSignal<Encoger>(CUARTO);
  const pasos = (): PasoGrafica[] => [
    {
      texto:
        "Longitud 4 y capacidad 4, y la regla ingenua: encoger a la mitad cuando longitud = capacidad / 2. Primer agregar: duplica a 8 y copia 4.",
      ...vistaEncoger(MITAD, 1),
      lineas: [],
      codigo: CODIGO_ENCOGER(true),
    },
    {
      texto:
        "Un quitar baja a longitud 4, la mitad de 8. La regla encoge a 4, y copia otra vez.",
      ...vistaEncoger(MITAD, 2),
      lineas: [1, 2, 3],
      codigo: CODIGO_ENCOGER(true),
    },
    {
      texto:
        "Cada operación copia todo: el costo amortizado se destruyó. Basta alternar agregar y quitar justo en el umbral.",
      ...vistaEncoger(MITAD, OPERACIONES),
      lineas: [2, 3],
      codigo: CODIGO_ENCOGER(true),
      predice: {
        enunciado:
          "si sigues alternando agregar y quitar, ¿qué cuesta el siguiente agregar?",
        respuesta: "todo",
        opciones: [
          { valor: "uno", etiqueta: "1: ya tiene sitio" },
          { valor: "todo", etiqueta: "Copia todo otra vez" },
        ],
        pista: "Tras encoger, ¿cuántas celdas libres quedan?",
      },
    },
    {
      texto:
        "La solución es dejar distancia: encoger solo cuando longitud = capacidad / 4. Tras crecer o encoger siempre quedan muchas operaciones baratas por delante.",
      ...vistaEncoger(CUARTO, OPERACIONES),
      lineas: [2],
    },
    {
      texto: "Compara las dos reglas con la misma secuencia.",
      ...vistaEncoger(CUARTO, OPERACIONES),
      abierto: true,
    },
  ];
  return (
    <CapituloGrafica
      pasos={pasos}
      codigo={CODIGO_ENCOGER(regla() === MITAD)}
      propia={() => vistaEncoger(regla(), OPERACIONES)}
      comentario={() =>
        regla() === MITAD
          ? "Cada barra alta es una copia completa. Ninguna operación descansa."
          : "Una sola copia, al principio. Después, todas cuestan 1."
      }
      controles={(abierto) => (
        <Show when={abierto()}>
          <div
            role="group"
            aria-label="Cuándo encoge el vector"
            class="flex flex-wrap gap-2 border-t border-border pt-4"
          >
            <button
              type="button"
              aria-pressed={regla() === MITAD ? "true" : "false"}
              class={regla() === MITAD ? PRINCIPAL : BOTON}
              onClick={() => setRegla(MITAD)}
            >
              En la mitad
            </button>
            <button
              type="button"
              aria-pressed={regla() === CUARTO ? "true" : "false"}
              class={regla() === CUARTO ? PRINCIPAL : BOTON}
              onClick={() => setRegla(CUARTO)}
            >
              En un cuarto
            </button>
          </div>
        </Show>
      )}
    />
  );
}

const FACTORES = [1.1, 1.2, 1.3, 1.4, 1.5, 1.6, 1.7, 1.8, 1.9, 2, 2.5, 3];
const POR_FACTOR = FACTORES.map((f) => ({ f, ...medirFactor(f) }));

const porciento = (v: number) => `${Math.round(v * 100)} %`;

function vistaFactor(f: number) {
  const m = medirFactor(f);
  return {
    medida: {
      forma: "linea" as const,
      eje: FACTORES.map((x) => uno(x)),
      ejeNombre: "factor de crecimiento",
      series: [
        {
          nombre: "Copias por valor",
          valores: POR_FACTOR.map((p) => Number(p.copiasPorValor.toFixed(2))),
          foco: true,
        },
      ],
    },
    datos: [
      { nombre: "Factor", valor: uno(f) },
      {
        nombre: "Copias por valor",
        valor: uno(m.copiasPorValor),
        activa: true,
      },
      { nombre: "Espacio libre máximo", valor: porciento(m.espacioLibre) },
    ],
  };
}

function Factor() {
  const [i, setI] = createSignal(FACTORES.indexOf(1.5));
  const f = () => FACTORES[i()]!;
  const tabla: Tabla = {
    titulo: "Lo que paga cada factor, medido",
    columnas: ["factor", "copias por valor", "espacio libre máx."],
    filas: [2, 1.5, 1.1].map((x) => {
      const m = medirFactor(x);
      return [
        uno(x),
        `unas ${Math.round(m.copiasPorValor)}`,
        porciento(m.espacioLibre),
      ];
    }),
  };
  const pasos = (): PasoGrafica[] => [
    {
      texto:
        "Duplicar: unas 2 copias por valor, y hasta la mitad del bloque sin usar.",
      ...vistaFactor(2),
      tabla,
      lineas: [0],
    },
    {
      texto:
        "1,5 desperdicia menos memoria. El costo sigue siendo O(1) amortizado, con otra constante.",
      ...vistaFactor(1.5),
      tabla,
      lineas: [0],
    },
    {
      texto:
        "1,1 casi no deja hueco, pero copia unas 11 veces por valor. Python crece un 12,5 % y Rust duplica.",
      ...vistaFactor(1.1),
      tabla,
      lineas: [0],
    },
    {
      texto:
        "Mueve el factor. Es el intercambio de siempre: menos memoria sin usar, a cambio de más copias.",
      ...vistaFactor(1.5),
      tabla,
      abierto: true,
    },
  ];
  return (
    <CapituloGrafica
      pasos={pasos}
      codigo={["copias totales ≈ n × f / (f − 1)", "espacio libre ≈ 1 − 1 / f"]}
      propia={() => vistaFactor(f())}
      controles={(abierto) => (
        <Show when={abierto()}>
          <label class="flex min-h-11 items-center gap-3 border-t border-border pt-4 type-caption text-muted-foreground">
            <span class="shrink-0">Factor</span>
            <input
              type="range"
              min="0"
              max={FACTORES.length - 1}
              value={i()}
              class="min-w-0 flex-1 accent-(--gold)"
              onInput={(e) => setI(e.currentTarget.valueAsNumber)}
            />
            <span class="w-10 shrink-0 text-right font-mono text-foreground">
              {uno(f())}
            </span>
          </label>
        </Show>
      )}
    />
  );
}

const CAPITULOS: Record<Capitulo, Component> = {
  politicas: () => (
    <CapituloGrafica pasos={pasosPoliticas} codigo={CODIGO_POLITICAS} />
  ),
  suma: EscenaSuma,
  picos: () => <CapituloGrafica pasos={pasosPicos} codigo={CODIGO_PICOS} />,
  monedas: EscenaMonedas,
  comparar: Comparar,
  encoger: Encogimiento,
  factor: Factor,
};

export default function EscenaAmortizado(props: { capitulo: Capitulo }) {
  return <Dynamic component={CAPITULOS[props.capitulo]} />;
}
