/** @jsxImportSource @solidjs/web */
import { For, Match, Show, Switch } from "solid-js";
import { createSignal } from "@lib/reactivo";
import {
  FORMAS,
  TIPOS,
  clave,
  declarar,
  pasosDe,
  type Capitulo as C,
  type FotoInicio,
  type PasoInicio,
  type Tarjeta,
  type Tipo,
} from "@lib/study/escenas/cpp-inicializacion";
import { PRINCIPAL } from "./comun";
import { LateralTraza, Retos, usarTraza } from "./cpp-traza";

export type Capitulo = C;

const RETOS = [
  { id: "?", texto: "Declara algo que quede sin valor definido." },
  {
    id: "error",
    texto: "Consigue que el compilador lo rechace por estrechamiento.",
  },
  { id: "funcion", texto: "Declara una función sin querer." },
  {
    id: "[0 0 0]",
    texto: "Haz un vector de tres elementos con un solo número.",
  },
  { id: "[3]", texto: "Con ese mismo número, haz un vector de un elemento." },
  {
    id: "443 3 false",
    texto: "Cambia el puerto de `Config` sin tocar lo demás.",
  },
] as const;

function Celda(props: { nombre: string; valor: string | undefined }) {
  return (
    <div
      data-sin-valor={props.valor === undefined ? "" : undefined}
      class="cpp-celda flex min-w-14 flex-col items-center rounded-xl px-3 py-1"
    >
      <span class="type-caption text-muted-foreground">{props.nombre}</span>
      <span class="font-mono text-lg font-semibold">{props.valor ?? "?"}</span>
    </div>
  );
}

function Tarjeta_(props: { t: Tarjeta; nueva: boolean }) {
  const r = () => props.t.resultado;
  return (
    <li
      data-nueva={props.nueva ? "" : undefined}
      class="cpp-tarjeta flex flex-col gap-2 rounded-2xl p-3"
    >
      <div class="flex flex-wrap items-baseline justify-between gap-2">
        <code class="font-mono text-sm font-semibold">{props.t.codigo}</code>
        <span class="type-caption text-muted-foreground">{props.t.forma}</span>
      </div>
      <Switch>
        <Match when={r().clase === "objeto" && r()} keyed>
          {(o) =>
            o.clase === "objeto" && (
              <div class="flex flex-wrap gap-1.5">
                <For each={o.campos}>
                  {(c) => <Celda nombre={c.nombre} valor={c.valor} />}
                </For>
                <Show when={o.campos.some((c) => c.valor === undefined)}>
                  <span class="self-center type-caption text-muted-foreground">
                    sin valor definido
                  </span>
                </Show>
              </div>
            )
          }
        </Match>
        <Match when={r().clase === "vector" && r()} keyed>
          {(v) =>
            v.clase === "vector" && (
              <div class="flex flex-wrap items-center gap-1.5">
                <For each={v.elementos}>
                  {(e, k) => <Celda nombre={`[${k()}]`} valor={e} />}
                </For>
                <span class="type-caption text-muted-foreground">
                  {v.elementos.length === 1
                    ? "1 elemento"
                    : `${v.elementos.length} elementos`}
                </span>
              </div>
            )
          }
        </Match>
        <Match when={r().clase === "funcion"}>
          <p class="m-0 type-body-sm">Ningún objeto: declara una función.</p>
        </Match>
        <Match when={r().clase === "error" && r()} keyed>
          {(e) =>
            e.clase === "error" && (
              <div class="cpp-fallo rounded-xl px-3 py-2">
                <p class="m-0 type-body-sm font-semibold">
                  <span aria-hidden="true">✕ </span>No compila
                </p>
                <p class="m-0 font-mono text-xs">{e.mensaje}</p>
              </div>
            )
          }
        </Match>
      </Switch>
    </li>
  );
}

const vacio: FotoInicio = { tarjetas: [] };
const APERTURA = "Elige un tipo y una forma de darle su primer valor.";

export default function EscenaInicializacion(props: { capitulo: Capitulo }) {
  let raiz: HTMLDivElement | undefined;
  const inicial = (): readonly PasoInicio[] =>
    props.capitulo === "libre"
      ? [{ texto: APERTURA, lineas: [], foto: vacio, codigo: [] }]
      : pasosDe(props.capitulo).pasos;
  const t = usarTraza({ ancla: () => raiz, inicial });
  const [tipo, setTipo] = createSignal<Tipo>("int");
  const [sufijo, setSufijo] = createSignal(FORMAS.int[0]!);
  const [logrados, setLogrados] = createSignal<ReadonlySet<string>>(new Set());

  const declararLibre = () => {
    const tarjeta = declarar(tipo(), sufijo());
    const antes = t.paso().foto.tarjetas;
    const tarjetas = [...antes, tarjeta].slice(-4);
    const lograda = clave(tarjeta.resultado);
    setLogrados(
      new Set([...logrados(), lograda, lograda.replace(/^\? \?$/, "?")]),
    );
    t.anadir([
      {
        texto: `${tarjeta.codigo} es una inicialización ${tarjeta.forma}.`,
        lineas: [tarjetas.length - 1],
        foto: { tarjetas },
        codigo: tarjetas.map((x) => x.codigo),
      },
    ]);
  };

  const tarjetas = () => t.paso().foto.tarjetas;
  return (
    <div
      ref={raiz}
      tabindex="0"
      role="group"
      aria-label="Declaraciones y lo que dejan"
      onKeyDown={t.teclas}
      class="escena vidrio not-prose flex flex-col gap-4 p-3 focus-ring sm:p-5"
    >
      <ol class="m-0 grid list-none gap-2 p-0 sm:grid-cols-2">
        <For each={tarjetas()}>
          {(x, k) => <Tarjeta_ t={x} nueva={k() === tarjetas().length - 1} />}
        </For>
        <Show when={t.paso().foto.pendiente} keyed>
          {(codigo) => (
            <li
              class="cpp-tarjeta flex flex-col gap-2 rounded-2xl p-3"
              data-nueva=""
            >
              <code class="font-mono text-sm font-semibold">{codigo}</code>
              <span class="font-mono text-lg font-semibold text-muted-foreground">
                ¿…?
              </span>
            </li>
          )}
        </Show>
      </ol>
      <Show when={props.capitulo === "libre"}>
        <div class="flex flex-col gap-3 border-t border-border pt-4">
          <form
            class="flex flex-wrap items-end gap-2"
            onSubmit={(e) => {
              e.preventDefault();
              declararLibre();
            }}
          >
            <label class="flex min-w-40 flex-1 flex-col gap-1 type-caption">
              Tipo
              <select
                class="cpp-campo font-mono"
                value={tipo()}
                onChange={(e) => {
                  const nuevo = e.currentTarget.value as Tipo;
                  setTipo(nuevo);
                  setSufijo(FORMAS[nuevo][0]!);
                }}
              >
                <For each={TIPOS}>{(x) => <option value={x}>{x}</option>}</For>
              </select>
            </label>
            <label class="flex min-w-40 flex-1 flex-col gap-1 type-caption">
              Forma
              <select
                class="cpp-campo font-mono"
                value={sufijo()}
                onChange={(e) => setSufijo(e.currentTarget.value)}
              >
                <For each={FORMAS[tipo()]}>
                  {(x) => (
                    <option value={x} selected={x === sufijo()}>
                      {x}
                    </option>
                  )}
                </For>
              </select>
            </label>
            <button type="submit" class={PRINCIPAL}>
              Declarar
            </button>
          </form>
          <Retos retos={RETOS} logrados={logrados} />
        </div>
      </Show>
      <LateralTraza
        ancla={() => raiz}
        traza={t}
        codigo={() =>
          props.capitulo === "libre" ? [] : pasosDe(props.capitulo).codigo
        }
      />
    </div>
  );
}
