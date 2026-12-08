/** @jsxImportSource @solidjs/web */
import { gsap } from "gsap";
import { For, Show, createEffect } from "solid-js";
import { createMemo } from "@lib/reactivo";
import type { Foto } from "@lib/study/escenas/invariantes";
import {
  guionContrato,
  type Luz,
  type PasoContrato,
} from "@lib/study/escenas/invariantes-tablas";
import { Lateral, reducido } from "./comun";
import { Decir, usarRecorrido } from "./ed-recorrido";

const MARCA: Readonly<Record<Luz, { signo: string; dicho: string }>> = {
  espera: { signo: "·", dicho: "sin mirar" },
  bien: { signo: "✓", dicho: "se cumple" },
  mal: { signo: "✕", dicho: "no se cumple" },
  "no-corre": { signo: "–", dicho: "no aplica" },
};

function Lampara(props: { nombre: string; texto: string; luz: () => Luz }) {
  const mal = () => props.luz() === "mal";
  return (
    <li
      class={`escena-estacion flex flex-col gap-0.5 rounded-xl px-3 py-3 transition-colors duration-200 ${
        mal() ? "bg-destructive/10! outline-2 outline-destructive" : ""
      }`}
    >
      <span class="flex items-center gap-1.5 type-caption text-muted-foreground">
        <span
          aria-hidden="true"
          class={mal() ? "font-bold text-destructive" : ""}
        >
          {MARCA[props.luz()].signo}
        </span>
        {props.nombre}
        <span class="sr-only">: {MARCA[props.luz()].dicho}</span>
      </span>
      <span class="font-mono text-base font-semibold">{props.texto}</span>
    </li>
  );
}

function Tira(props: { titulo: string; foto: () => Foto | undefined }) {
  let el: HTMLDivElement | undefined;
  createEffect(
    () => props.foto(),
    (f) => {
      if (el && f && !reducido())
        gsap.fromTo(
          el,
          { opacity: 0.3, x: -10 },
          { opacity: 1, x: 0, duration: 0.45, ease: "power2.out" },
        );
    },
  );
  return (
    <div ref={el} class="flex min-h-20 flex-col gap-1.5">
      <span class="type-caption text-muted-foreground">{props.titulo}</span>
      <Show
        when={props.foto()}
        fallback={<span class="font-mono text-muted-foreground">·</span>}
      >
        {(f) => (
          <>
            <ol class="m-0 flex list-none flex-wrap gap-1 p-0">
              <For each={f().items}>
                {(x) => (
                  <li class="rounded-lg border border-border px-3 py-1 font-mono text-lg font-semibold">
                    {x.precio}
                  </li>
                )}
              </For>
            </ol>
            <span class="font-mono text-base">total {f().total}</span>
          </>
        )}
      </Show>
    </div>
  );
}

export function InvarianteContrato() {
  let raiz: HTMLDivElement | undefined;
  const r = usarRecorrido<PasoContrato>({
    raiz: () => raiz,
    inicial: guionContrato,
    tiempo: 2200,
  });
  const visto = createMemo(() =>
    r.espera() ? r.pasos()[r.i() - 1]! : r.paso(),
  );
  const lineas = () => visto().codigo.map((texto) => ({ texto }));

  return (
    <div
      ref={raiz}
      onKeyDown={r.teclas}
      class="escena vidrio not-prose flex flex-col justify-center gap-6 p-3 sm:p-5"
    >
      <div class="grid gap-3 sm:grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] sm:items-start">
        <div class="flex min-w-0 flex-col gap-2">
          <Tira titulo="Antes" foto={() => visto().antes} />
          <ul class="m-0 flex list-none flex-col gap-1.5 p-0">
            <Lampara
              nombre="Precondición"
              texto={visto().pre.texto}
              luz={() => visto().pre.luz}
            />
            <Lampara
              nombre="Invariante"
              texto="total = suma, en orden"
              luz={() => visto().invAntes}
            />
          </ul>
        </div>

        <div
          data-activa=""
          class="escena-estacion self-center rounded-2xl px-4 py-3 text-center font-mono text-base font-semibold sm:mt-8"
        >
          {visto().op}
          <span aria-hidden="true" class="ml-2 max-sm:hidden">
            →
          </span>
        </div>

        <div class="flex min-w-0 flex-col gap-2">
          <Tira titulo="Después" foto={() => visto().despues} />
          <ul class="m-0 flex list-none flex-col gap-1.5 p-0">
            <Lampara
              nombre="Postcondición"
              texto={visto().post.texto}
              luz={() => visto().post.luz}
            />
            <Lampara
              nombre="Invariante"
              texto="total = suma, en orden"
              luz={() => visto().invDespues}
            />
          </ul>
        </div>
      </div>

      <p role="status" class="m-0 min-h-6 type-body-sm font-semibold">
        <Show when={visto().culpa}>
          El error está en:{" "}
          <span class="text-destructive">{visto().culpa}</span>
        </Show>
      </p>

      <Lateral ancla={() => raiz} codigo={lineas}>
        <Decir recorrido={r} reiniciar={() => r.poner(guionContrato())} />
      </Lateral>
    </div>
  );
}
