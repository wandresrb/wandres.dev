/** @jsxImportSource @solidjs/web */
import { For, Show } from "solid-js";
import { createMemo, createSignal } from "@lib/reactivo";
import { leerNumeros } from "@lib/study/escenas/alg-entrada";
import {
  CODIGO_ARBOL,
  arbolDesde,
  colocarArbol,
  num,
  trazarAltura,
  vistaDe,
  type PreguntaArbol,
  type Vista,
} from "@lib/study/escenas/recursion";
import { Lateral } from "./comun";
import { CampoDatos, Dato, Relato, usarAncho, usarPasos } from "./alg-pasos";
import { lineasDe } from "./rec-partes";

const RADIO = 16;
const VACIO = 9;

function todos(v: Vista): Vista[] {
  return [v, ...v.hijos.flatMap(todos)];
}

export default function EscenaAltura(props: { capitulo: PreguntaArbol }) {
  const que = props.capitulo;
  let raiz: HTMLDivElement | undefined;
  const [valores, setValores] = createSignal<readonly number[]>([8, 3, 10, 6]);
  const [error, setError] = createSignal("");
  const r = usarPasos(
    () => raiz,
    () => trazarAltura(arbolDesde(valores()), que, true),
  );
  const ancho = usarAncho(() => raiz);
  const lienzo = () => ancho() - 40;
  const paso = r.paso;

  const vista = createMemo(() => vistaDe(arbolDesde(valores())));
  const plano = createMemo(() =>
    colocarArbol(
      vista(),
      (v) => v.hijos,
      (v) => v.id,
    ),
  );
  const nudos = createMemo(() => todos(vista()));
  const celda = () => Math.min(76, lienzo() / plano().hojas);
  const x0 = () => (lienzo() - celda() * plano().hojas) / 2;
  const fila = () => Math.min(72, 430 / plano().hondura);
  const xDe = (id: string) =>
    x0() + (plano().lugares.get(id)!.x + 0.5) * celda();
  const yDe = (id: string) =>
    plano().lugares.get(id)!.fila * fila() + RADIO + 8;
  const alto = () => (plano().hondura - 1) * fila() + 2 * RADIO + 18;

  const abierto = (id: string) => paso().pila.includes(id);
  const respuesta = (id: string) =>
    r.espera() && id === paso().activo ? undefined : paso().respuestas[id];

  const enviar = (t: string) => {
    const l = leerNumeros(t, { largoMin: 1, largoMax: 8 });
    if (!l.ok) return setError(l.error);
    setError("");
    setValores(l.valores);
    r.cargar(trazarAltura(arbolDesde(l.valores), que));
  };
  const lineas = () =>
    lineasDe(CODIGO_ARBOL[que], paso().linea, Boolean(r.espera()));

  return (
    <div
      ref={raiz}
      onKeyDown={r.teclas}
      class="escena vidrio not-prose flex flex-col gap-4 p-3 sm:p-5"
    >
      <div class="flex flex-wrap items-stretch gap-2">
        <Dato nombre="Llamadas hasta ahora" valor={String(paso().llamadas)} />
        <Dato
          nombre="Marcos en la pila"
          valor={String(paso().pila.length)}
          activa={paso().pila.length > 0}
        />
        <Dato nombre="Máximo a la vez" valor={String(paso().maximo)} />
      </div>

      <svg
        role="img"
        aria-label={`Árbol de ${valores().length} valores. ${paso().pila.length} llamadas abiertas.`}
        viewBox={`0 0 ${lienzo()} ${alto()}`}
        class="h-auto w-full text-foreground"
      >
        <For each={nudos()}>
          {(v) => (
            <For each={v.hijos}>
              {(h) => (
                <line
                  x1={xDe(v.id)}
                  y1={yDe(v.id)}
                  x2={xDe(h.id)}
                  y2={yDe(h.id)}
                  stroke-width={abierto(v.id) && abierto(h.id) ? 3 : 1.5}
                  stroke-dasharray={h.v === undefined ? "3 4" : undefined}
                  class={
                    abierto(v.id) && abierto(h.id)
                      ? "stroke-gold"
                      : "stroke-border"
                  }
                />
              )}
            </For>
          )}
        </For>
        <For each={nudos()}>
          {(v) => (
            <g>
              <circle
                cx={xDe(v.id)}
                cy={yDe(v.id)}
                r={v.v === undefined ? VACIO : RADIO}
                stroke-width="1.5"
                stroke-dasharray={v.v === undefined ? "3 3" : undefined}
                data-foco={paso().activo === v.id ? "" : undefined}
                data-elegible={abierto(v.id) ? "" : undefined}
                class="escena-cubeta transition-colors duration-200"
              />
              <Show
                when={v.v !== undefined}
                fallback={
                  <Show when={respuesta(v.id) !== undefined}>
                    <text
                      x={xDe(v.id)}
                      y={yDe(v.id)}
                      text-anchor="middle"
                      dominant-baseline="central"
                      class="fill-foreground font-mono text-[12px] font-semibold"
                    >
                      {respuesta(v.id)}
                    </text>
                  </Show>
                }
              >
                <text
                  x={xDe(v.id)}
                  y={yDe(v.id)}
                  text-anchor="middle"
                  dominant-baseline="central"
                  class="fill-current font-mono text-[14px] font-semibold"
                >
                  {num(v.v!)}
                </text>
                <Show when={respuesta(v.id) !== undefined}>
                  <g
                    transform={`translate(${xDe(v.id) + RADIO + 1} ${yDe(v.id) - RADIO + 2})`}
                  >
                    <circle r="10" class="fill-gold" />
                    <text
                      text-anchor="middle"
                      dominant-baseline="central"
                      class="fill-background font-mono text-[13px] font-semibold"
                    >
                      {respuesta(v.id)}
                    </text>
                  </g>
                </Show>
              </Show>
            </g>
          )}
        </For>
      </svg>

      <p class="m-0 type-caption text-muted-foreground">
        El punto dorado es lo que responde cada nodo. Los círculos pequeños son
        hijos vacíos. La rama gruesa son las llamadas abiertas.
      </p>

      <CampoDatos
        etiqueta="Valores, insertados en orden"
        inicial="8, 3, 10, 6"
        accion="Plantar"
        error={error}
        alEnviar={enviar}
        ejemplos={[
          { nombre: "En cadena", texto: "1, 2, 3, 4, 5" },
          { nombre: "Equilibrado", texto: "4, 2, 6, 1, 3, 5, 7" },
        ]}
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
