/** @jsxImportSource @solidjs/web */
import { gsap } from "gsap";
import { For, Show, createEffect, createMemo } from "solid-js";
import type { Campo, Fila } from "@lib/study/escenas/invariantes-mesa";
import {
  guionMesa,
  type CapituloMesa,
  type PasoMesa,
} from "@lib/study/escenas/invariantes-tablas";
import { Lateral, reducido } from "./comun";
import { Decir, usarRecorrido } from "./ed-recorrido";

function Estado(props: {
  titulo: string;
  campos: () => readonly Campo[] | undefined;
  mal?: () => boolean;
}) {
  let el: HTMLDivElement | undefined;
  createEffect(
    () => props.campos(),
    () => {
      if (el && !reducido())
        gsap.fromTo(
          el,
          { opacity: 0.35, y: 6 },
          { opacity: 1, y: 0, duration: 0.35, ease: "power2.out" },
        );
    },
  );
  return (
    <div
      ref={el}
      class={[
        "escena-estacion flex min-w-0 flex-1 flex-col gap-2 rounded-2xl p-3",
        props.mal?.() ? "outline-2 outline-destructive" : "",
      ]}
    >
      <span class="type-caption text-muted-foreground">{props.titulo}</span>
      <Show
        when={props.campos()}
        fallback={
          <span class="font-mono text-sm text-muted-foreground">·</span>
        }
      >
        <For each={props.campos()}>
          {(c) => (
            <div class="flex flex-wrap items-center gap-1.5">
              <span class="font-mono text-xs text-muted-foreground">
                {c.nombre}
              </span>
              <Show
                when={c.celdas}
                fallback={
                  <span class="font-mono text-base font-semibold">
                    {c.valor}
                  </span>
                }
              >
                <Show
                  when={c.celdas!.length}
                  fallback={
                    <span class="font-mono text-sm text-muted-foreground">
                      vacío
                    </span>
                  }
                >
                  <For each={c.celdas}>
                    {(v) => (
                      <span
                        class={[
                          "rounded-lg border px-2 py-0.5 font-mono text-sm font-semibold",
                          v === "basura"
                            ? "border-destructive text-destructive"
                            : "border-border",
                        ]}
                      >
                        {v}
                      </span>
                    )}
                  </For>
                </Show>
              </Show>
            </div>
          )}
        </For>
      </Show>
    </div>
  );
}

function Resultado(props: { fila: Fila; visible: () => boolean }) {
  return (
    <Show
      when={props.visible()}
      fallback={
        <span class="text-muted-foreground">
          <span aria-hidden="true">·</span>
          <span class="sr-only">Sin revisar</span>
        </span>
      }
    >
      <span
        class={
          props.fila.vale ? "text-foreground" : "font-semibold text-destructive"
        }
      >
        <span aria-hidden="true">{props.fila.vale ? "✓ " : "✕ "}</span>
        {props.fila.vale ? "vale" : "se rompe"}
      </span>
    </Show>
  );
}

export function InvarianteMesa(props: { capitulo: CapituloMesa }) {
  let raiz: HTMLDivElement | undefined;
  const r = usarRecorrido<PasoMesa>({
    raiz: () => raiz,
    inicial: () => guionMesa(props.capitulo),
    tiempo: 2200,
  });
  const visto = createMemo(() =>
    r.espera() ? r.pasos()[r.i() - 1]! : r.paso(),
  );
  const tocaFila = () => Boolean(r.espera() && r.paso().tocaFila);
  const fila = createMemo(() => {
    const p = visto();
    return p.foco === undefined ? undefined : p.filas[p.foco];
  });
  const lineas = () => {
    const p = visto();
    return p.codigo.map((texto, k) => ({
      texto,
      activa: !r.espera() && (p.activas?.includes(k) ?? false),
    }));
  };
  const filas = () => (r.espera() ? r.paso().filas : visto().filas);

  return (
    <div
      ref={raiz}
      onKeyDown={r.teclas}
      class="escena vidrio not-prose flex flex-col gap-4 p-3 sm:p-5"
    >
      <div
        data-activa=""
        class="escena-estacion flex flex-col gap-0.5 rounded-2xl px-4 py-3"
      >
        <span class="type-caption text-muted-foreground">La afirmación</span>
        <span class="font-mono text-base font-semibold sm:text-lg">
          {visto().afirmacion}
        </span>
      </div>

      <table class="w-full table-fixed text-left text-sm">
        <caption class="sr-only">
          Cada operación, comprobada contra la afirmación.
        </caption>
        <thead class="type-caption text-muted-foreground">
          <tr>
            <th scope="col" class="w-[46%] px-2 py-1 font-normal">
              Operación
            </th>
            <th scope="col" class="px-2 py-1 font-normal">
              Si vale antes
            </th>
            <th scope="col" class="px-2 py-1 font-normal">
              ¿Y después?
            </th>
          </tr>
        </thead>
        <tbody>
          <For each={filas()}>
            {(f, k) => {
              const fuera = () => k() < visto().hasta;
              const ahora = () => !r.espera() && visto().foco === k();
              return (
                <tr
                  aria-current={ahora() ? "true" : undefined}
                  class={[
                    "border-t border-border transition-colors duration-200",
                    ahora() ? "bg-gold/15" : "",
                  ]}
                >
                  <th
                    scope="row"
                    class="px-2 py-1 font-mono font-normal break-words"
                  >
                    <Show when={tocaFila()} fallback={f.op}>
                      <button
                        type="button"
                        data-opcion
                        class="min-h-11 w-full rounded-lg text-left font-mono underline decoration-gold underline-offset-4 focus-ring"
                        onClick={() => r.responder(k())}
                      >
                        {f.op}
                      </button>
                    </Show>
                  </th>
                  <td class="px-2 py-1 text-muted-foreground">
                    {k() === 0
                      ? "al crear"
                      : fuera()
                        ? `${f.probados} ${f.probados === 1 ? "estado" : "estados"}`
                        : "·"}
                  </td>
                  <td class="px-2 py-1 font-mono">
                    <Resultado fila={f} visible={fuera} />
                  </td>
                </tr>
              );
            }}
          </For>
        </tbody>
      </table>

      <div class="flex flex-col gap-2 sm:flex-row sm:items-stretch">
        <Estado titulo="Antes" campos={() => fila()?.antes} />
        <span
          aria-hidden="true"
          class="self-center font-mono text-xs text-muted-foreground max-sm:rotate-90"
        >
          →
        </span>
        <Estado
          titulo="Después"
          campos={() => fila()?.despues}
          mal={() => fila()?.vale === false}
        />
      </div>

      <p
        role="status"
        class={[
          "m-0 min-h-6 type-body-sm font-semibold",
          visto().veredicto?.bien === false
            ? "text-destructive"
            : "text-gold-text",
        ]}
      >
        {visto().veredicto?.texto}
      </p>

      <Lateral ancla={() => raiz} codigo={lineas}>
        <Decir
          recorrido={r}
          reiniciar={() => r.poner(guionMesa(props.capitulo))}
        />
      </Lateral>
    </div>
  );
}
