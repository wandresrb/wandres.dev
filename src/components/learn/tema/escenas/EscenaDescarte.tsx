/** @jsxImportSource @solidjs/web */
import { For, Show, createMemo, createSignal, flush } from "solid-js";
import { leerNumeros } from "@lib/study/escenas/alg-entrada";
import {
  trazarAmbos,
  trazarOrdenar,
  trazarPruebaSeleccion,
  trazarSeleccion,
  type FaseSeleccion,
  type FilaVuelta,
  type PasoSeleccion,
} from "@lib/study/escenas/seleccion";
import { BOTON, Lateral, PRINCIPAL } from "./comun";
import {
  CampoDatos,
  Dato,
  Relato,
  Vuelo,
  usarAncho,
  usarPasos,
} from "./alg-pasos";

export type Capitulo =
  "ordenar" | "idea" | "dos-lados" | "predice" | "invariante" | "peor";

const INICIAL: Record<Capitulo, { texto: string; k: number }> = {
  ordenar: { texto: "23, 9, 41, 17, 88, 12, 30, 55, 14", k: 5 },
  idea: { texto: "3, 7, 2, 9, 5, 1, 8", k: 5 },
  "dos-lados": { texto: "9, 4, 7, 1, 8, 3, 6, 2, 5", k: 3 },
  predice: { texto: "6, 1, 9, 3, 7, 2, 5, 8, 4", k: 3 },
  invariante: { texto: "3, 7, 2, 9, 5, 1, 8", k: 5 },
  peor: { texto: "9, 8, 7, 6, 5, 4, 3, 2, 1", k: 2 },
};

const EJEMPLOS: Record<Capitulo, { nombre: string; texto: string }[]> = {
  ordenar: [
    { nombre: "Ya ordenado", texto: "5, 10, 15, 20, 25, 30, 35" },
    { nombre: "Con repetidos", texto: "4, 8, 4, 2, 8, 4" },
  ],
  idea: [
    { nombre: "Otro array", texto: "12, 40, 7, 31, 25, 3, 18, 9" },
    { nombre: "Con repetidos", texto: "5, 2, 5, 8, 5, 1" },
  ],
  "dos-lados": [
    { nombre: "Más largo", texto: "11, 3, 8, 14, 2, 9, 6, 12, 5, 1, 10, 7" },
    { nombre: "Al revés", texto: "8, 7, 6, 5, 4, 3, 2, 1" },
  ],
  predice: [
    { nombre: "Otro array", texto: "8, 3, 6, 1, 9, 2, 7" },
    { nombre: "Largo", texto: "10, 4, 12, 7, 1, 9, 3, 11, 5, 2, 8, 6" },
  ],
  invariante: [
    { nombre: "Va a la derecha", texto: "9, 2, 7, 1, 8, 3, 5" },
    { nombre: "Con repetidos", texto: "4, 4, 1, 4, 2" },
  ],
  peor: [
    { nombre: "Ya ordenado", texto: "1, 2, 3, 4, 5, 6, 7, 8, 9" },
    { nombre: "Más largo", texto: "12, 11, 10, 9, 8, 7, 6, 5, 4, 3, 2, 1" },
  ],
};

type Linea = {
  texto: string;
  cuando?: (p: PasoSeleccion) => boolean;
};

const es =
  (...fases: readonly FaseSeleccion[]) =>
  (p: PasoSeleccion) =>
    fases.includes(p.fase);

const SELECCIONAR: Linea[] = [
  { texto: "función seleccionar(a, k):    # k desde 1" },
  { texto: "    lo ← 0", cuando: es("inicio") },
  { texto: "    hi ← longitud(a) − 1", cuando: es("inicio") },
  { texto: "    objetivo ← k − 1", cuando: es("inicio") },
  { texto: "    mientras verdadero:" },
  { texto: "        si lo = hi:", cuando: es("unico") },
  { texto: "            devolver a[lo]", cuando: es("unico") },
  { texto: "        p ← partir(a, lo, hi)", cuando: es("pivote", "parte") },
  { texto: "        si p = objetivo:", cuando: es("decide") },
  { texto: "            devolver a[p]", cuando: es("fin") },
  { texto: "        si objetivo < p:", cuando: es("decide") },
  {
    texto: "            hi ← p − 1",
    cuando: (p) => p.fase === "descarta" && p.lado === "izquierda",
  },
  { texto: "        si no:" },
  {
    texto: "            lo ← p + 1",
    cuando: (p) => p.fase === "descarta" && p.lado === "derecha",
  },
];

const PARTIR: Linea[] = [
  { texto: "" },
  { texto: "función partir(a, lo, hi):" },
  { texto: "    x ← a[hi]    # el pivote", cuando: es("pivote") },
  { texto: "    i ← lo", cuando: es("pivote") },
  { texto: "    para j desde lo hasta hi − 1:", cuando: es("parte") },
  { texto: "        si a[j] ≤ x:", cuando: es("parte") },
  { texto: "            intercambiar a[i] y a[j]", cuando: es("parte") },
  { texto: "            i ← i + 1", cuando: es("parte") },
  { texto: "    intercambiar a[i] y a[hi]", cuando: es("parte") },
  { texto: "    devolver i", cuando: es("parte") },
];

const ORDENAR: Linea[] = [
  { texto: "función k_esimo(a, k):" },
  { texto: "    ordenar(a)", cuando: es("ordena") },
  { texto: "    devolver a[k − 1]", cuando: es("usa") },
];

const AMBOS: Linea[] = [
  { texto: "función ordenar_todo(a, lo, hi):" },
  { texto: "    si lo ≥ hi:" },
  { texto: "        devolver" },
  { texto: "    p ← partir(a, lo, hi)", cuando: es("pivote", "parte") },
  { texto: "    # el lado del objetivo primero" },
  { texto: "    ordenar_todo(a, lo, p − 1)" },
  { texto: "    ordenar_todo(a, p + 1, hi)" },
];

const CELDA_MAX = 64;
const Y_RANGO = 22;
const TOPE_BARRA = 44;
const BASE = 166;
const CAIDA = 36;
const Y_INDICE = 242;
const Y_MARCA = 256;
const ALTO = 286;

const LEIDO = (texto: string) =>
  leerNumeros(texto, { min: 0, max: 99, largoMin: 2, largoMax: 12 });

export default function EscenaDescarte(props: { capitulo: Capitulo }) {
  let raiz: HTMLDivElement | undefined;
  const c = props.capitulo;
  const [error, setError] = createSignal("");
  const primero = LEIDO(INICIAL[c].texto);
  const [valores, setValores] = createSignal(
    primero.ok ? primero.valores : [2, 1],
  );
  const [k, setK] = createSignal(INICIAL[c].k);
  const [ambos, setAmbos] = createSignal(false);

  const trazar = (): PasoSeleccion[] => {
    if (c === "ordenar") return trazarOrdenar(valores(), k());
    if (c === "invariante") return trazarPruebaSeleccion(valores(), k());
    if (c === "dos-lados" && ambos()) return trazarAmbos(valores(), k());
    return trazarSeleccion(valores(), k(), c === "predice");
  };

  const r = usarPasos(() => raiz, trazar);
  const ancho = usarAncho(() => raiz);
  const paso = r.paso;

  const enviar = (texto: string) => {
    const l = LEIDO(texto);
    if (!l.ok) return setError(l.error);
    setError("");
    setValores(l.valores);
    setK(Math.min(k(), l.valores.length));
    flush();
    r.cargar(trazar());
  };
  const elegir = (nuevo: number) => {
    setK(nuevo);
    flush();
    r.cargar(trazar());
  };
  const alternarLados = (v: boolean) => {
    setAmbos(v);
    flush();
    r.cargar(trazar());
  };

  const bloque = () => {
    if (c === "ordenar") return ORDENAR;
    if (ambos()) return [...AMBOS, ...PARTIR];
    return [...SELECCIONAR, ...PARTIR];
  };
  const lineas = () =>
    bloque().map((l) => ({
      texto: l.texto,
      activa: !r.espera() && (l.cuando?.(paso()) ?? false),
    }));

  return (
    <div
      ref={raiz}
      onKeyDown={r.teclas}
      class="escena vidrio not-prose flex flex-col gap-4 p-3 sm:p-5"
    >
      <div class="flex flex-wrap items-stretch gap-2">
        <For keyed={false} each={paso().datos}>
          {(d) => (
            <Dato nombre={d().nombre} valor={d().valor} activa={d().activa} />
          )}
        </For>
        <Show when={c === "invariante"}>
          <Dato
            nombre="¿Sigue en el rango?"
            valor={paso().enRango ? "Sí" : "No"}
            activa={paso().enRango}
          />
        </Show>
      </div>

      <Barras
        paso={paso}
        ancho={ancho}
        ocultarMarca={() => c === "ordenar" && Boolean(r.espera())}
      />

      <p class="m-0 type-caption text-muted-foreground">
        {c === "ordenar"
          ? "Cada barra mide su valor. Las hundidas ya no se usan."
          : "Cada barra mide su valor. Borde grueso: el pivote. Hundidas: fuera del rango."}
      </p>

      <Show when={c === "idea"}>
        <TablaVueltas filas={() => paso().filas} />
      </Show>

      <Show when={c === "dos-lados"}>
        <div
          role="group"
          aria-label="Qué hace con el otro lado"
          class="flex flex-wrap gap-2"
        >
          <button
            type="button"
            aria-pressed={!ambos() ? "true" : "false"}
            class={ambos() ? BOTON : PRINCIPAL}
            onClick={() => alternarLados(false)}
          >
            Seguir por un lado
          </button>
          <button
            type="button"
            aria-pressed={ambos() ? "true" : "false"}
            class={ambos() ? PRINCIPAL : BOTON}
            onClick={() => alternarLados(true)}
          >
            Partir también el otro
          </button>
        </div>
      </Show>

      <div class="flex flex-col gap-2">
        <span class="type-caption text-muted-foreground">
          Elige k: el {k()}.º menor
        </span>
        <div role="group" aria-label="Elige k" class="flex flex-wrap gap-1">
          <For each={valores().map((_, q) => q + 1)}>
            {(q) => (
              <button
                type="button"
                aria-pressed={k() === q ? "true" : "false"}
                aria-label={`Buscar el ${q}.º menor`}
                class={[k() === q ? PRINCIPAL : BOTON, "min-w-11 font-mono"]}
                onClick={() => elegir(q)}
              >
                {q}
              </button>
            )}
          </For>
        </div>
      </div>

      <CampoDatos
        etiqueta="Tu array, enteros de 0 a 99"
        inicial={INICIAL[c].texto}
        accion="Ejecutar"
        error={error}
        alEnviar={enviar}
        ejemplos={EJEMPLOS[c]}
      />

      <Lateral ancla={() => raiz} codigo={lineas}>
        <Relato
          paso={paso}
          espera={r.espera}
          aviso={r.aviso}
          responder={r.responder}
          corriendo={r.corriendo}
        />
      </Lateral>
    </div>
  );
}

function Barras(props: {
  paso: () => PasoSeleccion;
  ancho: () => number;
  ocultarMarca: () => boolean;
}) {
  const paso = props.paso;
  const n = () => paso().a.length;
  const lienzo = () => props.ancho() - 40;
  const celda = createMemo(() => Math.min(CELDA_MAX, lienzo() / n()));
  const lado = () => celda() - 4;
  const x0 = () => (lienzo() - n() * celda()) / 2;
  const xDe = (k: number) => x0() + k * celda();
  const ids = createMemo(() => paso().a.map((_, k) => k));
  const alto = (v: number) => {
    const a = paso().a;
    const min = Math.min(...a);
    const max = Math.max(...a);
    const espacio = BASE - TOPE_BARRA - 18;
    return (
      18 + (max === min ? espacio / 2 : ((v - min) / (max - min)) * espacio)
    );
  };
  const ancla = () => {
    const o = paso().objetivo;
    if (o < n() / 4) return "start";
    return o >= (3 * n()) / 4 ? "end" : "middle";
  };
  const xTexto = () => (ancla() === "start" ? -6 : ancla() === "end" ? 6 : 0);
  const encontrado = () => {
    const f = paso().fase;
    return (
      f === "fin" ||
      f === "unico" ||
      f === "hallado" ||
      f === "usa" ||
      f === "ordena"
    );
  };

  return (
    <svg
      role="img"
      aria-label={`Array: ${paso().celdas.join(", ")}. Rango de ${paso().lo} a ${paso().hi}. Posición objetivo ${paso().objetivo}.`}
      viewBox={`0 0 ${lienzo()} ${ALTO}`}
      class="h-auto w-full text-foreground"
    >
      <text
        x={(xDe(paso().lo) + xDe(paso().hi + 1)) / 2}
        y={Y_RANGO - 8}
        text-anchor="middle"
        class="fill-muted-foreground text-[13px]"
      >
        {paso().lo === paso().hi ? "un valor" : "rango"}
      </text>
      <rect
        x={xDe(paso().lo) + 2}
        y={Y_RANGO}
        width={Math.max(0, celda() * (paso().hi - paso().lo + 1) - 4)}
        height={4}
        rx="2"
        class="fill-foreground transition-all duration-300"
      />

      <For each={ids()}>
        {(k) => (
          <text
            x={xDe(k) + celda() / 2}
            y={Y_INDICE}
            text-anchor="middle"
            class="fill-muted-foreground font-mono text-[13px]"
          >
            {k}
          </text>
        )}
      </For>

      <For each={ids()}>
        {(id) => {
          const cel = () => paso().posicion[id] ?? id;
          const fuera = () => paso().descartados[id] === true;
          const esPivote = () => id === paso().idPivote;
          const final = () => encontrado() && cel() === paso().objetivo;
          const v = () => paso().a[id]!;
          return (
            <Vuelo x={() => xDe(cel()) + 2} y={() => (fuera() ? CAIDA : 0)}>
              <g
                class={["transition-opacity duration-300", { "opacity-35": fuera() }]}
              >
                <rect
                  y={BASE - alto(v())}
                  width={lado()}
                  height={alto(v())}
                  rx="6"
                  stroke-width={esPivote() ? 3 : 1.5}
                  data-foco={final() ? "" : undefined}
                  class={[
                    "escena-cubeta transition-colors duration-200",
                    { "stroke-foreground": esPivote() },
                  ]}
                />
                <text
                  x={lado() / 2}
                  y={BASE + 18}
                  text-anchor="middle"
                  class="fill-current font-mono text-[15px] font-semibold"
                >
                  {v()}
                </text>
              </g>
            </Vuelo>
          );
        }}
      </For>

      <Show when={!props.ocultarMarca()}>
        <Vuelo x={() => xDe(paso().objetivo) + celda() / 2} y={() => Y_MARCA}>
          <path d="M0 -6 L6 4 L-6 4 Z" class="fill-gold" />
          <text
            x={xTexto()}
            y={22}
            text-anchor={ancla()}
            class="fill-foreground text-[13px] font-semibold"
          >
            objetivo
          </text>
        </Vuelo>
      </Show>
    </svg>
  );
}

function TablaVueltas(props: { filas: () => readonly FilaVuelta[] }) {
  return (
    <table class="w-full border-collapse font-mono text-[13px]">
      <caption class="pb-1 text-left font-sans type-caption text-muted-foreground">
        Cada partición de esta corrida
      </caption>
      <thead>
        <tr class="text-left text-muted-foreground">
          <th scope="col" class="py-1 pr-2 font-normal">
            Rango
          </th>
          <th scope="col" class="py-1 pr-2 font-normal">
            Pivote
          </th>
          <th scope="col" class="py-1 pr-2 font-normal">
            Cae en
          </th>
          <th scope="col" class="py-1 pr-2 font-normal">
            Comp.
          </th>
          <th scope="col" class="py-1 font-normal">
            Sigue
          </th>
        </tr>
      </thead>
      <tbody>
        <For each={props.filas()}>
          {(f) => (
            <tr class="border-t border-border">
              <td class="py-1 pr-2">
                {f.lo} a {f.hi}
              </td>
              <td class="py-1 pr-2">{f.pivote}</td>
              <td class="py-1 pr-2">{f.cae}</td>
              <td class="py-1 pr-2">{f.comparaciones}</td>
              <td class="py-1">{f.sigue}</td>
            </tr>
          )}
        </For>
      </tbody>
    </table>
  );
}
