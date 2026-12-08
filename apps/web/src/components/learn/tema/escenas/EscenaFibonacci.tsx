/** @jsxImportSource @solidjs/web */
import { For, Show } from "solid-js";
import { createMemo, createSignal } from "@lib/reactivo";
import { leerNumeros } from "@lib/study/escenas/alg-entrada";
import {
  codigoFib,
  colocarArbol,
  trazarFib,
  type LlamadaFib,
} from "@lib/study/escenas/recursion";
import { Lateral } from "./comun";
import { CampoDatos, Dato, Relato, usarAncho, usarPasos } from "./alg-pasos";
import { Selector, lineasDe } from "./rec-partes";

type Modo = "sin" | "con";

const FILA = 50;
const RADIO = 13;
const BARRAS = 92;

export default function EscenaFibonacci() {
  let raiz: HTMLDivElement | undefined;
  const [n, setN] = createSignal(5);
  const [modo, setModo] = createSignal<Modo>("sin");
  const [error, setError] = createSignal("");
  const r = usarPasos(
    () => raiz,
    () => trazarFib(n(), false, true),
  );
  const ancho = usarAncho(() => raiz);
  const lienzo = () => ancho() - 40;
  const paso = r.paso;

  const todas = createMemo(() => r.pasos().at(-1)!.llamadas);
  const plano = createMemo(() => {
    const lista = todas();
    return colocarArbol<LlamadaFib>(
      lista[0]!,
      (l) => l.hijos.map((h) => lista[h]!),
      (l) => String(l.id),
    );
  });
  const celda = () => Math.min(60, lienzo() / plano().hojas);
  const x0 = () => (lienzo() - celda() * plano().hojas) / 2;
  const xDe = (id: number) =>
    x0() + (plano().lugares.get(String(id))!.x + 0.5) * celda();
  const yDe = (id: number) =>
    plano().lugares.get(String(id))!.fila * FILA + RADIO + 4;
  const altoArbol = () => (plano().hondura - 1) * FILA + 2 * RADIO + 12;
  const alto = () => altoArbol() + BARRAS;

  const visibles = () => paso().llamadas;
  const activa = () => {
    const a = paso().activa;
    return a === undefined ? undefined : visibles()[a];
  };
  const oculto = () => Boolean(r.espera());

  const correr = (m: Modo, valor: number) => {
    r.cargar(trazarFib(valor, m === "con"));
  };
  const enviar = (t: string) => {
    const l = leerNumeros(t, { min: 1, max: 6, largoMin: 1, largoMax: 1 });
    if (!l.ok) return setError(l.error);
    setError("");
    setN(l.valores[0]!);
    correr(modo(), l.valores[0]!);
  };
  const lineas = () =>
    lineasDe(codigoFib(modo() === "con"), paso().linea, oculto());

  const claves = createMemo(() =>
    Array.from({ length: n() + 1 }, (_, k) => n() - k),
  );
  const mayor = createMemo(() =>
    Math.max(1, ...Object.values(r.pasos().at(-1)!.veces)),
  );
  const barra = () => Math.min(44, lienzo() / (n() + 1));
  const xBarra = (k: number) =>
    (lienzo() - barra() * (n() + 1)) / 2 + k * barra();
  const pisoBarras = () => alto() - 20;

  return (
    <div
      ref={raiz}
      onKeyDown={r.teclas}
      class="escena vidrio not-prose flex flex-col gap-4 p-3 sm:p-5"
    >
      <div class="flex flex-wrap items-stretch gap-2">
        <Dato nombre="Llamadas" valor={oculto() ? "?" : String(paso().total)} />
        <Dato
          nombre="Llamadas distintas"
          valor={String(Object.keys(paso().veces).length)}
        />
      </div>

      <svg
        role="img"
        aria-label={`Árbol de llamadas de fib(${n()}): ${paso().total} llamadas hasta ahora.`}
        viewBox={`0 0 ${lienzo()} ${alto()}`}
        class="h-auto w-full text-foreground"
      >
        <Show when={!oculto()}>
          <For each={visibles()}>
            {(l) => (
              <For each={l.hijos}>
                {(h) => (
                  <line
                    x1={xDe(l.id)}
                    y1={yDe(l.id)}
                    x2={xDe(h)}
                    y2={yDe(h)}
                    stroke-width="1.5"
                    class="stroke-border"
                  />
                )}
              </For>
            )}
          </For>
          <For each={visibles()}>
            {(l) => (
              <g>
                <Show
                  when={!l.memo}
                  fallback={
                    <rect
                      x={xDe(l.id) - RADIO}
                      y={yDe(l.id) - RADIO}
                      width={RADIO * 2}
                      height={RADIO * 2}
                      rx="4"
                      stroke-width="1.5"
                      stroke-dasharray="3 2"
                      data-foco={paso().activa === l.id ? "" : undefined}
                      class="escena-cubeta"
                    />
                  }
                >
                  <circle
                    cx={xDe(l.id)}
                    cy={yDe(l.id)}
                    r={RADIO}
                    stroke-width="1.5"
                    data-foco={paso().activa === l.id ? "" : undefined}
                    data-elegible={
                      activa()?.n === l.n && paso().activa !== l.id
                        ? ""
                        : undefined
                    }
                    class="escena-cubeta transition-colors duration-200"
                  />
                </Show>
                <text
                  x={xDe(l.id)}
                  y={yDe(l.id)}
                  text-anchor="middle"
                  dominant-baseline="central"
                  class="fill-current font-mono text-[13px] font-semibold"
                >
                  {l.n}
                </text>
              </g>
            )}
          </For>
        </Show>

        <text
          x={lienzo() / 2}
          y={altoArbol() + 12}
          text-anchor="middle"
          class="fill-muted-foreground text-[12px]"
        >
          Veces que se llamó cada fib(k)
        </text>
        <For each={claves()}>
          {(k, c) => {
            const veces = () => (oculto() ? 0 : (paso().veces[k] ?? 0));
            const h = () => (veces() / mayor()) * 40;
            return (
              <g>
                <rect
                  x={xBarra(c()) + 5}
                  y={pisoBarras() - h()}
                  width={barra() - 10}
                  height={h()}
                  rx="3"
                  class={
                    activa()?.n === k && !oculto()
                      ? "fill-gold transition-all duration-200"
                      : "fill-foreground/35 transition-all duration-200"
                  }
                />
                <Show when={veces() > 0}>
                  <text
                    x={xBarra(c()) + barra() / 2}
                    y={pisoBarras() - h() - 4}
                    text-anchor="middle"
                    class="fill-foreground font-mono text-[12px] font-semibold"
                  >
                    {veces()}
                  </text>
                </Show>
                <text
                  x={xBarra(c()) + barra() / 2}
                  y={pisoBarras() + 15}
                  text-anchor="middle"
                  class="fill-muted-foreground font-mono text-[12px]"
                >
                  {k}
                </text>
              </g>
            );
          }}
        </For>
      </svg>

      <Selector
        etiqueta="Respuestas ya calculadas"
        opciones={[
          { id: "sin", nombre: "Olvidarlas" },
          { id: "con", nombre: "Recordarlas" },
        ]}
        valor={modo}
        alElegir={(v) => {
          setModo(v);
          correr(v, n());
        }}
      />

      <CampoDatos
        etiqueta="n, de 1 a 6"
        inicial="5"
        accion="Calcular"
        error={error}
        alEnviar={enviar}
        ejemplos={[
          { nombre: "3", texto: "3" },
          { nombre: "6", texto: "6" },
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
