/** @jsxImportSource @solidjs/web */
import {
  For,
  Show,
  createMemo,
  createSignal,
  onSettled,
  type Accessor,
} from "solid-js";
import type { JSX } from "@solidjs/web";
import { BOTON, DISCRETO, PRINCIPAL, reducido, usarControl } from "./comun";

export function usarAngosto(ancla: () => HTMLElement | undefined) {
  const [angosto, setAngosto] = createSignal(false);
  onSettled(() => {
    const el = ancla();
    if (!el) return;
    const medir = () => setAngosto(el.clientWidth < 620);
    medir();
    const observador = new ResizeObserver(medir);
    observador.observe(el);
    return () => observador.disconnect();
  });
  return angosto;
}

export function usarGuion<P extends { predice?: unknown }>(opciones: {
  ancla: () => HTMLElement | undefined;
  pasos: Accessor<readonly P[]>;
  libre?: boolean;
  alMoverse?: () => void;
}) {
  const [i, setI] = createSignal(0);
  const [resueltos, setResueltos] = createSignal<ReadonlySet<number>>(
    new Set(),
  );
  const paso = createMemo(() => opciones.pasos()[i()]!);
  const espera = createMemo(() =>
    paso().predice && !resueltos().has(i())
      ? (paso().predice as NonNullable<P["predice"]>)
      : undefined,
  );
  const mover = (a: number) => {
    setI(a);
    opciones.alMoverse?.();
  };
  const avanzar = () => {
    if (opciones.libre || espera() || i() >= opciones.pasos().length - 1)
      return false;
    mover(i() + 1);
    return true;
  };
  usarControl(opciones.ancla, {
    siguiente: avanzar,
    anterior: () => {
      if (opciones.libre || i() === 0) return false;
      mover(i() - 1);
      return true;
    },
    estado: () => ({
      i: opciones.libre ? 0 : i(),
      total: opciones.libre ? 1 : opciones.pasos().length,
      sonando: false,
      bloqueada: !opciones.libre && Boolean(espera()),
    }),
  });
  return {
    i,
    paso,
    espera,
    avanzar,
    resolver: () => {
      setResueltos((s) => new Set([...s, i()]));
      avanzar();
    },
    reiniciar: () => {
      setResueltos(new Set<number>());
      mover(0);
    },
  };
}

export function aLaVista(el: HTMLElement) {
  requestAnimationFrame(() => {
    if (el.offsetParent && !matchMedia("(min-width: 72rem)").matches)
      el.scrollIntoView({
        block: "nearest",
        behavior: reducido() ? "auto" : "smooth",
      });
  });
}

export function Opciones(props: {
  etiqueta: string;
  opciones: readonly string[];
  elegida: () => string | undefined;
  alElegir: (opcion: string) => void;
}) {
  return (
    <div
      ref={aLaVista}
      role="radiogroup"
      aria-label={props.etiqueta}
      class="meson-respuestas flex flex-col items-stretch gap-2"
    >
      <For each={props.opciones}>
        {(o) => (
          <button
            type="button"
            role="radio"
            aria-checked={props.elegida() === o ? "true" : "false"}
            class={[
              props.elegida() === o ? PRINCIPAL : BOTON,
              "h-auto! min-h-11 whitespace-normal! text-left",
            ]}
            onClick={() => props.alElegir(o)}
          >
            {o}
          </button>
        )}
      </For>
    </div>
  );
}

export function Retos(props: {
  retos: readonly { id: string; texto: string }[];
  logrados: () => ReadonlySet<string>;
}) {
  return (
    <ul class="m-0 flex list-none flex-col gap-1.5 p-0 type-body-sm">
      <For each={props.retos}>
        {(r) => (
          <li class="flex items-start gap-2">
            <span
              aria-hidden="true"
              class={
                props.logrados().has(r.id)
                  ? "text-gold-text"
                  : "text-muted-foreground"
              }
            >
              {props.logrados().has(r.id) ? "✓" : "○"}
            </span>
            <span>
              {r.texto}
              <span class="sr-only">
                {props.logrados().has(r.id) ? " Logrado." : " Pendiente."}
              </span>
            </span>
          </li>
        )}
      </For>
    </ul>
  );
}

export function Selector<T extends string | number>(props: {
  etiqueta: string;
  opciones: readonly T[];
  valor: () => T;
  alElegir: (v: T) => void;
  activo?: () => boolean;
}) {
  return (
    <div
      role="radiogroup"
      aria-label={props.etiqueta}
      class="flex flex-wrap items-center gap-2"
    >
      <span class="font-mono type-caption text-muted-foreground">
        {props.etiqueta}
      </span>
      <For each={props.opciones}>
        {(o) => (
          <button
            type="button"
            role="radio"
            aria-checked={props.valor() === o ? "true" : "false"}
            disabled={props.activo ? !props.activo() : false}
            class={props.valor() === o ? PRINCIPAL : BOTON}
            onClick={() => props.alElegir(o)}
          >
            {o}
          </button>
        )}
      </For>
    </div>
  );
}

export function Relato(props: {
  texto: () => string;
  aviso: () => string;
  opciones?: () => readonly string[] | undefined;
  alElegir?: (o: string) => void;
  alReiniciar: () => void;
  children?: JSX.Element;
}) {
  return (
    <>
      <div aria-live="polite" class="min-h-16 type-body break-words">
        <p class="m-0">{props.texto()}</p>
        <Show when={props.aviso()}>
          <p class="m-0 mt-2 text-muted-foreground">{props.aviso()}</p>
        </Show>
      </div>
      <Show when={props.opciones?.()} keyed>
        {(opciones) => (
          <div ref={aLaVista} class="meson-respuestas flex flex-wrap gap-2">
            <For each={opciones}>
              {(o) => (
                <button
                  type="button"
                  class={BOTON}
                  onClick={() => props.alElegir?.(o)}
                >
                  {o}
                </button>
              )}
            </For>
          </div>
        )}
      </Show>
      {props.children}
      <button
        type="button"
        class={`${DISCRETO} self-start`}
        onClick={props.alReiniciar}
      >
        Reiniciar
      </button>
    </>
  );
}

export function Eleccion(props: {
  pregunta: string;
  opciones: readonly { id: string; texto: string }[];
  alElegir: (id: string) => void;
}) {
  return (
    <fieldset class="m-0 flex min-w-0 flex-col gap-2 border-0 p-0">
      <legend class="mb-2 p-0 type-label">{props.pregunta}</legend>
      <div class="flex flex-wrap gap-2">
        <For each={props.opciones}>
          {(o) => (
            <button
              type="button"
              class="escena-estacion min-h-11 max-w-full rounded-xl px-3 py-2 text-left type-body-sm focus-ring"
              onClick={() => props.alElegir(o.id)}
            >
              {o.texto}
            </button>
          )}
        </For>
      </div>
    </fieldset>
  );
}
