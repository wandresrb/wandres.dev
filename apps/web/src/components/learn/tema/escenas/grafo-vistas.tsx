/** @jsxImportSource @solidjs/web */
import { For, Show, createEffect } from "solid-js";
import { createMemo, createSignal } from "@lib/reactivo";
import type { JSX } from "@solidjs/web";
import {
  claveArista,
  type Foto,
  type Luz,
  type Par,
} from "@lib/study/escenas/grafos";
import type { Vista } from "@lib/study/escenas/grafos-guiones";

type Tono = "foco" | "rastro" | undefined;

const NOMBRES: Record<Vista, string> = {
  lista: "Lista",
  inversa: "Entrada",
  matriz: "Matriz",
  cuadrado: "M × M",
  csr: "CSR",
};
const TITULOS: Record<Vista, string> = {
  lista: "Lista de adyacencia",
  inversa: "Quién me apunta",
  matriz: "Matriz",
  cuadrado: "M × M: caminos de 2 pasos",
  csr: "CSR",
};

const tiene = (celdas: readonly Par[] | undefined, a: number, b: number) =>
  celdas?.some(([x, y]) => x === a && y === b);

function sinPesos(f: Foto): Foto {
  const { pesos: _, ...resto } = f;
  return resto;
}

function Celda(props: {
  tono: Tono;
  children: JSX.Element;
  apagada?: boolean;
  par?: boolean;
  etiqueta?: string;
}) {
  return (
    <span
      class="grafo-celda"
      data-luz={props.tono}
      data-apagada={props.apagada ? "" : undefined}
      data-par={props.par ? "" : undefined}
      aria-label={props.etiqueta}
    >
      {props.children}
    </span>
  );
}

function Listas(props: {
  filas: readonly (readonly number[])[];
  foto: Foto;
  luz: Luz | undefined;
  rastro: Luz | undefined;
  campo: "lista" | "entrantes";
}) {
  const tono = (u: number, k: number): Tono => {
    if (tiene(props.luz?.[props.campo], u, k)) return "foco";
    if (props.campo === "lista" && props.luz?.filas?.includes(u)) return "foco";
    if (tiene(props.rastro?.[props.campo], u, k)) return "rastro";
    if (props.campo === "lista" && props.rastro?.filas?.includes(u))
      return "rastro";
    return undefined;
  };
  const peso = (u: number, v: number) => props.foto.pesos?.[claveArista(u, v)];
  return (
    <ul class="m-0 flex list-none flex-col gap-1 p-0">
      <For each={[...props.filas.keys()]}>
        {(u) => (
          <li class="flex items-center gap-1">
            <span class="grafo-rotulo">{u}:</span>
            <span class="flex min-h-[1.9rem] min-w-0 flex-wrap items-center gap-1">
              <For each={[...(props.filas[u] ?? []).keys()]}>
                {(k) => {
                  const v = () => props.filas[u]?.[k] ?? 0;
                  return (
                    <Celda tono={tono(u, k)} par={peso(u, v()) !== undefined}>
                      {peso(u, v()) === undefined
                        ? v()
                        : `${v()} · ${peso(u, v())}`}
                    </Celda>
                  );
                }}
              </For>
              <Show when={!props.filas[u]?.length}>
                <span class="type-caption text-muted-foreground">vacía</span>
              </Show>
            </span>
          </li>
        )}
      </For>
    </ul>
  );
}

function Tabla(props: {
  m: readonly (readonly number[])[];
  foto: Foto;
  luz: readonly Par[] | undefined;
  rastro: readonly Par[] | undefined;
  ancha: boolean;
  tocar?: ((u: number, v: number) => void) | undefined;
}) {
  const indices = createMemo(() => [...props.m.keys()]);
  const valor = (u: number, v: number) => {
    const { pesos, vacio } = props.foto;
    if (!pesos) return String(props.m[u]?.[v] ?? 0);
    return String(pesos[claveArista(u, v)] ?? vacio);
  };
  const tono = (u: number, v: number): Tono =>
    tiene(props.luz, u, v)
      ? "foco"
      : tiene(props.rastro, u, v)
        ? "rastro"
        : undefined;
  return (
    <table class={`grafo-matriz ${props.ancha ? "grafo-ancha" : ""}`}>
      <thead>
        <tr>
          <td />
          <For each={indices()}>
            {(v) => (
              <th
                scope="col"
                data-luz={props.luz?.some(([, b]) => b === v) ? "" : undefined}
              >
                {v}
              </th>
            )}
          </For>
        </tr>
      </thead>
      <tbody>
        <For each={indices()}>
          {(u) => (
            <tr>
              <th
                scope="row"
                data-luz={props.luz?.some(([a]) => a === u) ? "" : undefined}
              >
                {u}
              </th>
              <For each={indices()}>
                {(v) => (
                  <td>
                    <Show
                      when={props.tocar}
                      fallback={
                        <Celda tono={tono(u, v)} apagada={valor(u, v) === "0"}>
                          {valor(u, v)}
                        </Celda>
                      }
                    >
                      <button
                        type="button"
                        data-elegible
                        class="grafo-celda focus-ring"
                        aria-label={`Fila ${u}, columna ${v}`}
                        onClick={() => props.tocar?.(u, v)}
                      >
                        {valor(u, v)}
                      </button>
                    </Show>
                  </td>
                )}
              </For>
            </tr>
          )}
        </For>
      </tbody>
    </table>
  );
}

function Fila(props: {
  nombre: string;
  valores: readonly number[];
  luz: readonly number[] | undefined;
  rastro: readonly number[] | undefined;
}) {
  return (
    <div class="flex flex-col gap-0.5">
      <span class="type-caption text-muted-foreground">{props.nombre}</span>
      <ol class="m-0 flex list-none flex-wrap gap-1 p-0">
        <For each={[...props.valores.keys()]}>
          {(k) => (
            <li class="flex flex-col items-center">
              <span class="font-mono text-[0.6875rem] text-muted-foreground">
                {k}
              </span>
              <Celda
                tono={
                  props.luz?.includes(k)
                    ? "foco"
                    : props.rastro?.includes(k)
                      ? "rastro"
                      : undefined
                }
              >
                {props.valores[k]}
              </Celda>
            </li>
          )}
        </For>
      </ol>
    </div>
  );
}

function Csr(props: {
  foto: Foto;
  luz: Luz | undefined;
  rastro: Luz | undefined;
}) {
  const pesos = () => {
    const { pesos: p, aristas } = props.foto;
    if (!p) return undefined;
    const origenes = aristas.map((e) => e.u);
    return props.foto.destinos.map((d, k) => {
      const u = origenes.find(
        (a) => props.foto.inicio[a]! <= k && k < props.foto.inicio[a + 1]!,
      );
      return p[claveArista(u ?? 0, d)] ?? 0;
    });
  };
  return (
    <div class="flex flex-col gap-2">
      <Fila
        nombre="inicio"
        valores={props.foto.inicio}
        luz={props.luz?.inicio}
        rastro={props.rastro?.inicio}
      />
      <Fila
        nombre="destinos"
        valores={props.foto.destinos}
        luz={props.luz?.destinos}
        rastro={props.rastro?.destinos}
      />
      <Show when={pesos()}>
        {(p) => (
          <Fila
            nombre="pesos"
            valores={p()}
            luz={props.luz?.destinos}
            rastro={props.rastro?.destinos}
          />
        )}
      </Show>
    </div>
  );
}

export function Vistas(props: {
  foto: Foto;
  vistas: readonly Vista[];
  enfoque?: Vista | undefined;
  luz?: Luz | undefined;
  rastro?: Luz | undefined;
  angosto: boolean;
  tocarMatriz?: ((u: number, v: number) => void) | undefined;
  tablero?: boolean | undefined;
}) {
  const enOrden = () =>
    props.tablero
      ? [...props.vistas].sort(
          (a, b) => Number(b === "matriz") - Number(a === "matriz"),
        )
      : props.vistas;
  const [elegida, setElegida] = createSignal<Vista>();
  createEffect(
    () => props.enfoque ?? props.vistas[0],
    (v) => {
      setElegida(v);
    },
  );
  const abierta = () =>
    props.vistas.includes(elegida() as Vista) ? elegida() : props.vistas[0];
  const mover = (e: KeyboardEvent, k: number) => {
    if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
    e.preventDefault();
    e.stopPropagation();
    const n = props.vistas.length;
    const otra = props.vistas[(k + (e.key === "ArrowRight" ? 1 : n - 1)) % n]!;
    setElegida(otra);
    (e.currentTarget as HTMLElement).parentElement
      ?.querySelector<HTMLElement>(`[data-vista="${otra}"]`)
      ?.focus();
  };
  const panel = (v: Vista) => {
    if (v === "lista")
      return (
        <Listas
          filas={props.foto.lista}
          foto={props.foto}
          luz={props.luz}
          rastro={props.rastro}
          campo="lista"
        />
      );
    if (v === "inversa")
      return (
        <Listas
          filas={props.foto.entrantes ?? []}
          foto={sinPesos(props.foto)}
          luz={props.luz}
          rastro={props.rastro}
          campo="entrantes"
        />
      );
    if (v === "csr")
      return <Csr foto={props.foto} luz={props.luz} rastro={props.rastro} />;
    const cuadrada = v === "cuadrado";
    return (
      <Tabla
        m={cuadrada ? (props.foto.cuadrado ?? []) : props.foto.matriz}
        foto={cuadrada ? sinPesos(props.foto) : props.foto}
        luz={cuadrada ? props.luz?.cuadrado : props.luz?.matriz}
        rastro={cuadrada ? props.rastro?.cuadrado : props.rastro?.matriz}
        ancha={props.angosto}
        tocar={cuadrada ? undefined : props.tocarMatriz}
      />
    );
  };
  return (
    <Show
      when={props.angosto && props.vistas.length > 1}
      fallback={
        <div
          class={
            props.tablero
              ? "contents"
              : "grafo-holgado flex min-w-0 flex-col gap-3"
          }
        >
          <For each={enOrden()}>
            {(v) => (
              <section
                aria-label={TITULOS[v]}
                class="flex min-w-0 flex-col gap-1"
              >
                <span class="type-caption font-semibold">{TITULOS[v]}</span>
                {panel(v)}
              </section>
            )}
          </For>
        </div>
      }
    >
      <div class="flex min-w-0 flex-col gap-2">
        <div role="tablist" aria-label="Representaciones" class="flex gap-1">
          <For each={props.vistas}>
            {(v, k) => (
              <button
                type="button"
                role="tab"
                id={`grafo-tab-${v}`}
                data-vista={v}
                aria-selected={abierta() === v ? "true" : "false"}
                tabindex={abierta() === v ? 0 : -1}
                class="grafo-pestana focus-ring"
                onClick={() => setElegida(v)}
                onKeyDown={(e) => mover(e, k())}
              >
                {NOMBRES[v]}
              </button>
            )}
          </For>
        </div>
        <div role="tabpanel" aria-label={TITULOS[abierta() ?? "lista"]}>
          <Show when={abierta()} keyed>
            {(v) => panel(v)}
          </Show>
        </div>
      </div>
    </Show>
  );
}
