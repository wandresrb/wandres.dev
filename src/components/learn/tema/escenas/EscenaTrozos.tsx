/** @jsxImportSource @solidjs/web */
import { For, Show, createMemo, createSignal, flush } from "solid-js";
import { leerNumeros } from "@lib/study/escenas/alg-entrada";
import {
  TROZO_MEDIDO,
  ascendente,
  mejorEntrada,
  trazarPruebaQuicksort,
  trazarQuicksort,
  type PasoTrozos,
  type Trozo,
} from "@lib/study/escenas/quicksort";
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
  "arbol" | "error" | "prueba" | "peor" | "mejor" | "azar" | "iguales";

const junto = (a: readonly number[]) => a.join(", ");

const INICIAL: Record<Capitulo, string> = {
  arbol: "7, 2, 1, 6, 8, 5, 3, 4",
  error: "3, 1, 2",
  prueba: "7, 2, 1, 6, 8, 5, 3, 4",
  peor: junto(ascendente(8)),
  mejor: junto(mejorEntrada(8)),
  azar: junto(ascendente(10)),
  iguales: "5, 5, 5, 5, 5, 5, 5, 5",
};

const EJEMPLOS: Record<Capitulo, { nombre: string; texto: string }[]> = {
  arbol: [
    { nombre: "Otro array", texto: "9, 3, 7, 1, 8, 2" },
    { nombre: "Con repetidos", texto: "4, 2, 4, 1, 4" },
  ],
  error: [
    { nombre: "Más largo", texto: "6, 2, 5, 1, 4, 3" },
    { nombre: "Dos valores", texto: "1, 2" },
    { nombre: "Al revés", texto: "2, 1" },
  ],
  prueba: [
    { nombre: "Dos valores", texto: "2, 1" },
    { nombre: "Otro array", texto: "6, 3, 9, 1, 7" },
  ],
  peor: [
    { nombre: "Al revés", texto: junto(ascendente(8).reverse()) },
    { nombre: "Casi ordenado", texto: "1, 2, 3, 5, 4, 6, 7, 8" },
  ],
  mejor: [
    { nombre: "Con 7 valores", texto: junto(mejorEntrada(7)) },
    { nombre: "Con 10 valores", texto: junto(mejorEntrada(10)) },
  ],
  azar: [
    { nombre: "Al revés", texto: junto(ascendente(10).reverse()) },
    { nombre: "Otro array", texto: "4, 9, 2, 7, 1, 8, 3, 6, 5, 10" },
  ],
  iguales: [
    { nombre: "Dos valores", texto: "2, 7, 2, 7, 2, 7, 2, 7" },
    { nombre: "Casi todos iguales", texto: "5, 5, 1, 5, 5, 9, 5, 5" },
  ],
};

type Fase = PasoTrozos["fase"];
type Linea = { texto: string; fases?: readonly Fase[] };

function codigoDe(capitulo: Capitulo, tres: boolean): Linea[] {
  const partir =
    capitulo === "azar"
      ? "    p ← partir_al_azar(a, lo, hi)"
      : tres
        ? "    m, g ← partir3(a, lo, hi)"
        : "    p ← partir(a, lo, hi)";
  const izquierda =
    capitulo === "error"
      ? "    quicksort(a, lo, p)  # el error"
      : tres
        ? "    quicksort(a, lo, m − 1)"
        : "    quicksort(a, lo, p − 1)";
  const derecha = tres
    ? "    quicksort(a, g + 1, hi)"
    : "    quicksort(a, p + 1, hi)";
  return [
    { texto: "función quicksort(a, lo, hi):", fases: ["llama"] },
    { texto: "    si lo ≥ hi:", fases: ["base"] },
    { texto: "        devolver", fases: ["base"] },
    { texto: partir, fases: ["parte"] },
    { texto: izquierda, fases: ["cuelga"] },
    { texto: derecha },
  ];
}

const CELDA_MAX = 56;
const COLUMNA = 44;
const ALTO_FILA = 32;
const SEPARA = 6;
const ALTO_ARRAY = 40;
const Y_ARRAY = 18;
const Y_FIJOS = Y_ARRAY + ALTO_ARRAY + 4;
const Y_RAIZ = Y_FIJOS + 30;

const LEIDO = (texto: string) =>
  leerNumeros(texto, { min: -9, largoMin: 2, largoMax: 10 });

export default function EscenaTrozos(props: { capitulo: Capitulo }) {
  let raiz: HTMLDivElement | undefined;
  const c = props.capitulo;
  const [error, setError] = createSignal("");
  const [tres, setTres] = createSignal(false);
  const [semilla, setSemilla] = createSignal(1);
  const primero = LEIDO(INICIAL[c]);
  const [valores, setValores] = createSignal(
    primero.ok ? primero.valores : [2, 1],
  );

  const trazar = (a: readonly number[]): PasoTrozos[] => {
    if (c === "prueba") return trazarPruebaQuicksort(a);
    if (c === "error") return trazarQuicksort(a, { conPivote: true });
    if (c === "azar")
      return trazarQuicksort(a, { regla: "azar", semilla: semilla() });
    if (c === "iguales") return trazarQuicksort(a, { tres: tres() });
    if (c === "peor") return trazarQuicksort(a, { preguntas: "costo" });
    if (c === "arbol") return trazarQuicksort(a, { preguntas: "posicion" });
    return trazarQuicksort(a);
  };

  const r = usarPasos(
    () => raiz,
    () => trazar(valores()),
  );
  const ancho = usarAncho(() => raiz);
  const paso = r.paso;

  const enviar = (texto: string) => {
    const l = LEIDO(texto);
    if (!l.ok) return setError(l.error);
    setError("");
    setValores(l.valores);
    r.cargar(trazar(l.valores));
  };
  const elegirTres = (v: boolean) => {
    setTres(v);
    flush();
    r.cargar(trazar(valores()));
  };
  const otrosDados = () => {
    setSemilla(semilla() + 1);
    flush();
    r.cargar(trazar(valores()));
  };

  const lineas = () =>
    codigoDe(c, tres()).map((l) => ({
      texto: l.texto,
      activa: !r.espera() && (l.fases?.includes(paso().fase) ?? false),
    }));
  const fijos = () => paso().fijos.filter(Boolean).length;

  return (
    <div
      ref={raiz}
      onKeyDown={r.teclas}
      class="escena vidrio not-prose flex flex-col gap-4 p-3 sm:p-5"
    >
      <div class="flex flex-wrap items-stretch gap-2">
        <For keyed={false} each={paso().datos}>
          {(d) => (
            <Dato
              nombre={d().nombre}
              valor={r.espera() && d().oculto ? "?" : d().valor}
              activa={d().activa}
            />
          )}
        </For>
      </div>

      <Show when={c === "iguales"}>
        <div role="group" aria-label="Partición" class="flex flex-wrap gap-2">
          <button
            type="button"
            aria-pressed={!tres() ? "true" : "false"}
            class={tres() ? BOTON : PRINCIPAL}
            onClick={() => elegirTres(false)}
          >
            Dos zonas
          </button>
          <button
            type="button"
            aria-pressed={tres() ? "true" : "false"}
            class={tres() ? PRINCIPAL : BOTON}
            onClick={() => elegirTres(true)}
          >
            Tres zonas
          </button>
        </div>
      </Show>

      <Arbol
        paso={paso}
        ancho={ancho}
        niveles={() =>
          1 +
          Math.max(
            0,
            ...r
              .pasos()
              .at(-1)!
              .trozos.map((t) => t.prof),
          )
        }
        conBanda={c === "azar"}
      />

      <p class="m-0 type-caption text-muted-foreground">
        Arriba, el array real: la franja dorada marca {fijos()} de{" "}
        {paso().a.length} valores ya en su sitio. Abajo, una fila por nivel de
        recursión, y a la derecha lo que costó.
        {c === "azar"
          ? " La línea dorada de cada trozo es su mitad central."
          : ""}
      </p>

      <Show when={c === "azar"}>
        <button
          type="button"
          class={`${BOTON} self-start`}
          onClick={otrosDados}
        >
          Otros dados
        </button>
      </Show>

      <CampoDatos
        etiqueta="Tu array"
        inicial={INICIAL[c]}
        accion="Ordenar"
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

function Arbol(props: {
  paso: () => PasoTrozos;
  ancho: () => number;
  niveles: () => number;
  conBanda: boolean;
}) {
  const paso = props.paso;
  const n = () => paso().a.length;
  const lienzo = () => props.ancho() - 40;
  const celda = createMemo(() =>
    Math.min(CELDA_MAX, (lienzo() - COLUMNA) / n()),
  );
  const x0 = () => (lienzo() - COLUMNA - celda() * n()) / 2;
  const xDe = (k: number) => x0() + k * celda();
  const yFila = (prof: number) => Y_RAIZ + prof * (ALTO_FILA + SEPARA);
  const total = () => yFila(props.niveles()) + 2;
  const ids = createMemo(() => paso().a.map((_, k) => k));
  const niveles = createMemo(() =>
    Array.from({ length: props.niveles() }, (_, k) => k),
  );

  return (
    <svg
      role="img"
      aria-label={`Array: ${paso().celdas.join(", ")}. ${paso().trozos.length} trozos en ${props.niveles()} niveles.`}
      viewBox={`0 0 ${lienzo()} ${total()}`}
      class="h-auto w-full text-foreground"
    >
      <For each={ids()}>
        {(k) => (
          <g>
            <text
              x={xDe(k) + celda() / 2}
              y={Y_ARRAY - 6}
              text-anchor="middle"
              class="fill-muted-foreground font-mono text-[12px]"
            >
              {k}
            </text>
            <Show when={paso().fijos[k]}>
              <rect
                x={xDe(k) + 1}
                y={Y_FIJOS}
                width={celda() - 2}
                height={6}
                rx="3"
                class="fill-gold"
              />
            </Show>
          </g>
        )}
      </For>

      <For each={ids()}>
        {(id) => (
          <Vuelo x={() => xDe(paso().posicion[id] ?? id) + 1} y={() => Y_ARRAY}>
            <rect
              width={celda() - 2}
              height={ALTO_ARRAY}
              rx="8"
              stroke-width="1.5"
              class="escena-cubeta"
            />
            <text
              x={(celda() - 2) / 2}
              y={ALTO_ARRAY / 2}
              text-anchor="middle"
              dominant-baseline="central"
              class="fill-current font-mono text-[15px] font-semibold"
            >
              {paso().a[id]}
            </text>
          </Vuelo>
        )}
      </For>

      <text
        x={lienzo()}
        y={Y_RAIZ - 8}
        text-anchor="end"
        class="fill-muted-foreground text-[12px]"
      >
        comp.
      </text>
      <For each={niveles()}>
        {(k) => (
          <text
            x={lienzo()}
            y={yFila(k) + ALTO_FILA / 2}
            text-anchor="end"
            dominant-baseline="central"
            class="fill-current font-mono text-[14px]"
          >
            {paso().porNivel[k] ?? ""}
          </text>
        )}
      </For>

      <For keyed={false} each={paso().trozos}>
        {(t, k) => (
          <Nodo
            trozo={t}
            activo={() => paso().activo === k}
            xDe={xDe}
            celda={celda}
            y={() => yFila(t().prof)}
            conBanda={props.conBanda}
          />
        )}
      </For>
    </svg>
  );
}

function Nodo(props: {
  trozo: () => Trozo;
  activo: () => boolean;
  xDe: (k: number) => number;
  celda: () => number;
  y: () => number;
  conBanda: boolean;
}) {
  const t = props.trozo;
  const m = () => t().hi - t().lo + 1;
  const fijo = (k: number) => {
    const f = t().fijos;
    return f !== undefined && k >= f.desde && k <= f.hasta;
  };
  const banda = () => props.conBanda && m() >= TROZO_MEDIDO;
  return (
    <g>
      <rect
        x={props.xDe(t().lo) + 1}
        y={props.y()}
        width={props.celda() * m() - 2}
        height={ALTO_FILA}
        rx="7"
        stroke-width="1.5"
        data-foco={props.activo() ? "" : undefined}
        class="escena-cubeta transition-colors duration-200"
      />
      <For keyed={false} each={t().valores}>
        {(v, k) => {
          const cel = () => t().lo + k;
          return (
            <g>
              <Show when={fijo(cel())}>
                <rect
                  x={props.xDe(cel()) + 3}
                  y={props.y() + 3}
                  width={props.celda() - 6}
                  height={ALTO_FILA - 6}
                  rx="5"
                  class={props.activo() ? "fill-gold/40" : "fill-foreground/15"}
                />
              </Show>
              <text
                x={props.xDe(cel()) + props.celda() / 2}
                y={props.y() + ALTO_FILA / 2}
                text-anchor="middle"
                dominant-baseline="central"
                class={[
                  "font-mono text-[14px]",
                  fijo(cel())
                    ? "fill-current font-semibold"
                    : "fill-muted-foreground",
                ]}
              >
                {v()}
              </text>
            </g>
          );
        }}
      </For>
      <Show when={banda()}>
        <rect
          x={props.xDe(t().lo) + (props.celda() * m()) / 4}
          y={props.y() + ALTO_FILA - 3}
          width={(props.celda() * m()) / 2}
          height={3}
          rx="1.5"
          class="fill-gold"
        />
      </Show>
    </g>
  );
}
