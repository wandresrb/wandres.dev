/** @jsxImportSource @solidjs/web */
import { For, Show } from "solid-js";
import { createSignal } from "@lib/reactivo";
import {
  PREGUNTAS,
  PROBLEMAS,
  SALIDAS,
  SALIDA_DE,
  trazarDiagnostico,
  type IdProblema,
  type PasoDiagnostico,
  type Salida,
} from "@lib/study/escenas/elegir-la-estrategia";
import { Lateral } from "./comun";
import { Dato, Relato, Vuelo, usarAncho, usarPasos } from "./alg-pasos";

export type Capitulo = "monedas" | "resto" | "parecidos" | "tuyo";

const CODIGO = [
  "función elegir(problema):",
  "    si ya es conocido: usar lo conocido",
  "    si las partes no comparten nada: divide y vencerás",
  "    si hay una elección segura: voraz",
  "    si el estado es pequeño: programación dinámica",
  "    si hay que recordar todo: vuelta atrás",
];

const FILA = 56;
const CAJA = 42;
const IDS = Object.keys(PROBLEMAS) as IdProblema[];

const SOLO_ESTADO = (p: PasoDiagnostico) => p.nivel < 0 || p.nivel >= 3;

function guion(c: Exclude<Capitulo, "tuyo">): PasoDiagnostico[] {
  if (c === "monedas")
    return [
      ...trazarDiagnostico("monedas-comunes"),
      ...trazarDiagnostico("monedas-raras"),
    ];
  if (c === "resto")
    return [
      ...trazarDiagnostico("inversiones"),
      ...trazarDiagnostico("colorear"),
    ];
  return [
    ...trazarDiagnostico("maneras").filter(SOLO_ESTADO),
    ...trazarDiagnostico("colorear").filter(SOLO_ESTADO),
  ];
}

const lineasDe = (s: Salida) =>
  ({
    conocido: ["Ya conocido"],
    divide: ["Divide y", "vencerás"],
    voraz: ["Voraz"],
    dinamica: ["Programación", "dinámica"],
    vuelta: ["Vuelta atrás"],
  })[s];

export default function EscenaDiagnosticoEstrategia(props: {
  capitulo: Capitulo;
}) {
  let raiz: HTMLDivElement | undefined;
  const c = props.capitulo;
  const tuyo = c === "tuyo";
  const [problema, setProblema] = createSignal<IdProblema>("sala-numero");
  const [apuesta, setApuesta] = createSignal<Salida>();
  const r = usarPasos<PasoDiagnostico>(
    () => raiz,
    () => (c === "tuyo" ? trazarDiagnostico("sala-numero") : guion(c)),
  );
  const ancho = usarAncho(() => raiz);
  const paso = r.paso;
  const lienzo = () => ancho() - 40;
  const anchoQ = () => Math.min(250, Math.round(lienzo() * 0.58));
  const anchoS = () => Math.min(180, Math.round(lienzo() * 0.3));
  const xS = () => lienzo() - anchoS();
  const yDe = (k: number) => k * FILA + 4;
  const medio = (k: number) => yDe(k) + CAJA / 2;
  const alto = () => yDe(PREGUNTAS.length - 1) + CAJA + 4;
  const fin = () => (r.espera() ? undefined : paso().salida);
  const respuestas = () =>
    r.espera() ? paso().respuestas.slice(0, -1) : paso().respuestas;
  const elegirProblema = (id: IdProblema) => {
    setProblema(id);
    setApuesta(undefined);
    r.cargar(trazarDiagnostico(id));
  };
  const lineas = () =>
    CODIGO.map((texto, k) => ({
      texto,
      activa: !r.espera() && k === paso().nivel + 1,
    }));
  const veredicto = () => {
    const f = fin();
    const a = apuesta();
    if (!f || !a) return undefined;
    return a === f
      ? `Apostaste por ${SALIDAS[a]}, y las pruebas te dan la razón.`
      : `Apostaste por ${SALIDAS[a]}, y las pruebas llevan a ${SALIDAS[f]}.`;
  };

  return (
    <div
      ref={raiz}
      onKeyDown={r.teclas}
      class="escena vidrio not-prose flex flex-col gap-4 p-3 sm:p-5"
    >
      <Show when={tuyo}>
        <div
          role="group"
          aria-label="Problemas"
          class="grid grid-cols-2 gap-1.5 sm:grid-cols-4"
        >
          <For each={IDS}>
            {(id) => (
              <button
                type="button"
                aria-pressed={problema() === id ? "true" : "false"}
                data-activa={problema() === id ? "" : undefined}
                class="escena-estacion min-h-11 rounded-2xl px-3 py-2 text-left type-caption focus-ring"
                onClick={() => elegirProblema(id)}
              >
                {PROBLEMAS[id].nombre}
              </button>
            )}
          </For>
        </div>
      </Show>

      <p class="m-0 type-label font-semibold">{paso().problema}</p>

      <div class="flex flex-wrap items-stretch gap-2">
        <Show
          when={!r.espera() && paso().datos.length}
          fallback={<Dato nombre="Prueba" valor="·" />}
        >
          <For each={paso().datos}>
            {(d) => <Dato nombre={d.nombre} valor={d.valor} />}
          </For>
        </Show>
      </div>

      <svg
        role="group"
        aria-label={`Las preguntas en orden. ${paso().problema} ${fin() ? `sale por ${SALIDAS[fin()!]}` : "sigue bajando"}.`}
        viewBox={`0 0 ${lienzo()} ${alto()}`}
        class="h-auto w-full text-foreground"
      >
        <For each={[...PREGUNTAS]}>
          {(q, k) => {
            const s = SALIDA_DE[k()]!;
            const dijo = () => respuestas()[k()];
            const activa = () => paso().nivel === k() && !paso().salida;
            const salida = () => fin() === s;
            const elegible = () => tuyo && !fin();
            const apostar = () => {
              if (elegible()) setApuesta(s);
            };
            return (
              <g>
                <Show when={k() < PREGUNTAS.length - 1}>
                  <line
                    x1={anchoQ() / 2}
                    x2={anchoQ() / 2}
                    y1={yDe(k()) + CAJA}
                    y2={yDe(k() + 1)}
                    stroke-width={dijo() === false ? 2.5 : 1.5}
                    class={dijo() === false ? "stroke-gold" : "stroke-border"}
                  />
                  <text
                    x={anchoQ() / 2 + 8}
                    y={yDe(k()) + CAJA + 11}
                    class="fill-muted-foreground text-[12px]"
                  >
                    no
                  </text>
                </Show>
                <line
                  x1={anchoQ()}
                  x2={xS()}
                  y1={medio(k())}
                  y2={medio(k())}
                  stroke-width={dijo() === true ? 2.5 : 1.5}
                  class={dijo() === true ? "stroke-gold" : "stroke-border"}
                />
                <text
                  x={(anchoQ() + xS()) / 2}
                  y={medio(k()) - 6}
                  text-anchor="middle"
                  class="fill-muted-foreground text-[12px]"
                >
                  sí
                </text>
                <rect
                  x={0}
                  y={yDe(k())}
                  width={anchoQ()}
                  height={CAJA}
                  rx="10"
                  stroke-width="1.5"
                  data-foco={activa() ? "" : undefined}
                  class="escena-cubeta transition-colors duration-200"
                />
                <text
                  x={anchoQ() / 2 + 6}
                  y={medio(k())}
                  text-anchor="middle"
                  dominant-baseline="central"
                  class="fill-current text-[13px] font-semibold"
                >
                  {q}
                </text>
                <g
                  role={elegible() ? "button" : undefined}
                  tabindex={elegible() ? 0 : undefined}
                  aria-label={
                    elegible() ? `Apostar por ${SALIDAS[s]}` : undefined
                  }
                  aria-pressed={
                    elegible()
                      ? apuesta() === s
                        ? "true"
                        : "false"
                      : undefined
                  }
                  onClick={apostar}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault();
                      e.stopPropagation();
                      apostar();
                    }
                  }}
                  class={elegible() ? "cursor-pointer focus-ring" : undefined}
                >
                  <rect
                    x={xS()}
                    y={yDe(k())}
                    width={anchoS()}
                    height={CAJA}
                    rx="10"
                    stroke-width={apuesta() === s ? 2.5 : 1.5}
                    stroke-dasharray={apuesta() === s ? "5 3" : undefined}
                    data-foco={salida() ? "" : undefined}
                    data-elegible={elegible() ? "" : undefined}
                    class="escena-cubeta transition-colors duration-200"
                  />
                  <text
                    x={xS() + anchoS() / 2}
                    y={medio(k()) - (lineasDe(s).length - 1) * 8}
                    text-anchor="middle"
                    class={`fill-current text-[13px] ${salida() ? "font-semibold" : ""}`}
                  >
                    <For each={lineasDe(s)}>
                      {(t, j) => (
                        <tspan x={xS() + anchoS() / 2} dy={j() === 0 ? 4 : 16}>
                          {t}
                        </tspan>
                      )}
                    </For>
                  </text>
                </g>
              </g>
            );
          }}
        </For>
        <Show when={paso().nivel >= 0}>
          <Vuelo
            x={() => (fin() ? xS() + 9 : 12)}
            y={() => medio(paso().nivel)}
          >
            <circle r="5" class="fill-gold" />
          </Vuelo>
        </Show>
      </svg>

      <Show when={tuyo}>
        <p class="m-0 type-caption text-muted-foreground">
          {apuesta()
            ? `Tu apuesta: ${SALIDAS[apuesta()!]}. Ahora baja por las preguntas.`
            : "Toca una salida de la derecha para apostar, y baja por las preguntas."}
        </p>
      </Show>

      <Lateral ancla={() => raiz} codigo={lineas}>
        <Relato
          paso={paso}
          espera={r.espera}
          aviso={r.aviso}
          responder={r.responder}
          corriendo={r.corriendo}
        />
        <Show when={veredicto()}>
          <p class="m-0 type-body font-semibold">{veredicto()}</p>
        </Show>
      </Lateral>
    </div>
  );
}
