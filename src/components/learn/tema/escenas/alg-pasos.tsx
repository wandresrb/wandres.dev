/** @jsxImportSource @solidjs/web */
import {
  For,
  Show,
  createEffect,
  createMemo,
  createSignal,
  flush,
  onCleanup,
  onSettled,
  untrack,
} from "solid-js";
import type { JSX } from "@solidjs/web";
import { gsap } from "gsap";
import type { PasoDeEscena, Pregunta } from "@lib/study/escenas/alg-pregunta";
import { BOTON, DISCRETO, reducido, usarControl } from "./comun";

const TIEMPO = 1300;

export function usarPasos<P extends PasoDeEscena>(
  raiz: () => HTMLElement | undefined,
  inicial: () => P[],
) {
  const [pasos, setPasos] = createSignal<P[]>(inicial());
  const [i, setI] = createSignal(0);
  const [resueltos, setResueltos] = createSignal<ReadonlySet<number>>(
    new Set(),
  );
  const [aviso, setAviso] = createSignal("");
  const [corriendo, setCorriendo] = createSignal(false);
  let reloj: ReturnType<typeof setTimeout> | undefined;

  const paso = createMemo(() => pasos()[i()]!);
  const espera = createMemo(() => {
    const p = paso().pregunta;
    return p && !resueltos().has(i()) ? p : undefined;
  });
  const parar = () => {
    clearTimeout(reloj);
    setCorriendo(false);
  };
  const avanzar = () => {
    if (espera() || i() >= pasos().length - 1) return false;
    setI(i() + 1);
    setAviso("");
    return true;
  };
  const programar = () => {
    clearTimeout(reloj);
    if (!corriendo()) return;
    reloj = setTimeout(() => {
      if (avanzar()) programar();
      else setCorriendo(false);
    }, TIEMPO);
  };
  const alternar = () => {
    if (corriendo()) return parar();
    if (i() >= pasos().length - 1) setI(0);
    setCorriendo(true);
    flush();
    programar();
  };
  const cargar = (nuevos: P[]) => {
    parar();
    setI(0);
    setPasos(() => nuevos);
    setResueltos(new Set<number>());
    setAviso("");
  };
  const responder = (opcion: string) => {
    const p = espera();
    if (!p) return;
    if (opcion !== p.respuesta) {
      setAviso(`${opcion} no. ${p.pista}`);
      return;
    }
    setResueltos((prev) => new Set([...prev, i()]));
    setAviso("");
    if (corriendo()) programar();
  };
  const teclas = (e: KeyboardEvent) => {
    if (e.target instanceof HTMLInputElement) return;
    if (e.key === "ArrowRight") {
      e.preventDefault();
      parar();
      avanzar();
    } else if (e.key === "ArrowLeft") {
      e.preventDefault();
      parar();
      setI(Math.max(0, i() - 1));
    }
  };

  onCleanup(() => clearTimeout(reloj));
  usarControl(raiz, {
    siguiente: () => {
      parar();
      return avanzar();
    },
    anterior: () => {
      parar();
      if (i() === 0) return false;
      setI(i() - 1);
      return true;
    },
    alternar,
    pausar: parar,
    estado: () => ({
      i: i(),
      total: pasos().length,
      sonando: corriendo(),
      bloqueada: Boolean(espera()),
    }),
  });

  return {
    pasos,
    paso,
    i,
    espera,
    aviso,
    corriendo,
    cargar,
    responder,
    teclas,
    irA: (n: number) => {
      parar();
      setI(n);
    },
  };
}

export type Recorrido<P extends PasoDeEscena> = ReturnType<typeof usarPasos<P>>;

export function Relato(props: {
  paso: () => PasoDeEscena;
  espera: () => Pregunta | undefined;
  aviso: () => string;
  responder: (opcion: string) => void;
  corriendo?: () => boolean;
}) {
  return (
    <div
      aria-live={props.corriendo?.() ? "off" : "polite"}
      class="min-h-16 type-body"
    >
      <Show
        when={props.espera()}
        fallback={<p class="m-0">{props.paso().texto}</p>}
        keyed
      >
        {(p) => (
          <div class="flex flex-col gap-2">
            <p class="m-0 font-semibold">{p.texto}</p>
            <Show when={props.aviso()}>
              <p class="m-0 text-muted-foreground">{props.aviso()}</p>
            </Show>
            <div class="flex flex-wrap gap-2">
              <For each={p.opciones}>
                {(o) => (
                  <button
                    type="button"
                    class={BOTON}
                    onClick={() => props.responder(o)}
                  >
                    {o}
                  </button>
                )}
              </For>
            </div>
          </div>
        )}
      </Show>
    </div>
  );
}

export function Dato(props: {
  nombre: string;
  valor: string;
  activa?: boolean | undefined;
}) {
  return (
    <div
      data-activa={props.activa ? "" : undefined}
      class="escena-estacion flex min-w-[40%] flex-1 flex-col gap-0.5 rounded-2xl px-4 py-2 sm:min-w-0"
    >
      <span class="type-caption text-muted-foreground">{props.nombre}</span>
      <span class="truncate font-mono text-lg font-semibold">
        {props.valor}
      </span>
    </div>
  );
}

const CAMPO =
  "min-h-11 w-full rounded-xl border border-(--glass-border) bg-(--glass) px-3 font-mono text-foreground focus-ring";

export function CampoDatos(props: {
  etiqueta: string;
  inicial: string;
  accion: string;
  error: () => string;
  alEnviar: (texto: string) => void;
  ejemplos?: readonly { nombre: string; texto: string }[];
  modo?: "numeric" | "text";
}) {
  const [texto, setTexto] = createSignal(props.inicial);
  return (
    <div class="flex flex-col gap-2 border-t border-border pt-3">
      <form
        class="flex flex-wrap items-end gap-2"
        onSubmit={(e) => {
          e.preventDefault();
          props.alEnviar(texto());
        }}
      >
        <label class="flex min-w-48 flex-1 flex-col gap-1 type-caption">
          {props.etiqueta}
          <input
            class={CAMPO}
            value={texto()}
            onInput={(e) => setTexto(e.currentTarget.value)}
            autocomplete="off"
            spellcheck="false"
          />
        </label>
        <button type="submit" class={BOTON}>
          {props.accion}
        </button>
      </form>
      <Show when={props.ejemplos?.length}>
        <div class="flex flex-wrap gap-1">
          <For each={props.ejemplos}>
            {(e) => (
              <button
                type="button"
                class={DISCRETO}
                onClick={() => {
                  setTexto(e.texto);
                  props.alEnviar(e.texto);
                }}
              >
                {e.nombre}
              </button>
            )}
          </For>
        </div>
      </Show>
      <Show when={props.error()}>
        <p role="alert" class="m-0 type-caption text-destructive">
          {props.error()}
        </p>
      </Show>
    </div>
  );
}

export function usarSinPasos(ancla: () => HTMLElement | undefined) {
  usarControl(ancla, {
    siguiente: () => false,
    anterior: () => false,
    estado: () => ({ i: 0, total: 1, sonando: false, bloqueada: false }),
  });
}

export function usarAncho(raiz: () => HTMLElement | undefined, inicial = 720) {
  const [ancho, setAncho] = createSignal(inicial);
  onSettled(() => {
    const el = raiz();
    if (!el) return;
    const medir = () => setAncho(Math.max(240, el.clientWidth));
    el.classList.add("**:transition-none");
    medir();
    requestAnimationFrame(() =>
      requestAnimationFrame(() => el.classList.remove("**:transition-none")),
    );
    const observador = new ResizeObserver(medir);
    observador.observe(el);
    return () => observador.disconnect();
  });
  return ancho;
}

export function Vuelo(props: {
  x: () => number;
  y: () => number;
  children: JSX.Element;
  class?: JSX.ClassValue;
}) {
  let el: SVGGElement | undefined;
  createEffect(
    () => [props.x(), props.y()] as const,
    ([x, y], antes) => {
      if (!el) return;
      if (!antes || reducido()) gsap.set(el, { x, y });
      else gsap.to(el, { x, y, duration: 0.45, ease: "power2.inOut" });
    },
  );
  onCleanup(() => el && gsap.killTweensOf(el));
  const inicio = untrack(() => `translate(${props.x()} ${props.y()})`);
  return (
    <g ref={el} transform={inicio} class={props.class}>
      {props.children}
    </g>
  );
}
