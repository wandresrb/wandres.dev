/** @jsxImportSource @solidjs/web */
import { gsap } from "gsap";
import { For, Show, createEffect, createMemo, createSignal } from "solid-js";
import { buscar, reproducir, type Vuelo } from "@lib/study/escenas/sin-bloqueo";
import {
  fotografiar,
  type AnilloFoto,
  type CeldaFoto,
  type Foto,
  type FotoHilo,
  type Juego,
} from "@lib/study/escenas/sin-bloqueo-foto";
import { Pila } from "./cas-pila";
import { BOTON, DISCRETO, PRINCIPAL, Pseudo, reducido } from "./comun";

export function usarPlan(juego: () => Juego | undefined) {
  const [traza, setTraza] = createSignal("");
  const [modoId, setModoId] = createSignal<string>();
  const modo = createMemo(() => {
    const j = juego();
    return j?.modos.find((x) => x.id === modoId()) ?? j?.modos[0];
  });
  const caso = createMemo(() => modo()?.caso());
  const maquina = createMemo(() => {
    const c = caso();
    return c && reproducir(c, traza());
  });
  const letra = (i: number) => caso()!.programas[i]!.hilo;
  return {
    traza,
    modo,
    maquina,
    foto: createMemo(() => {
      const m = maquina();
      return m && fotografiar(m);
    }),
    elegir: (i: number) => {
      if (maquina()?.puede(i)) setTraza(traza() + letra(i));
    },
    correr: (i: number) => {
      const m = maquina();
      if (!m) return;
      const n = m.copia();
      while (n.paso(i));
      setTraza(n.traza);
    },
    deshacer: () => setTraza(traza().slice(0, -1)),
    otraVez: () => setTraza(""),
    cambiar: (id: string) => {
      setModoId(id);
      setTraza("");
    },
    mostrar: () => {
      const c = caso();
      const meta = modo()?.meta;
      if (!c || !meta) return;
      setTraza(buscar(c, meta) ?? "");
    },
  };
}

export type Plan = ReturnType<typeof usarPlan>;

export function volar(raiz: HTMLElement, ficha: HTMLElement, v: Vuelo) {
  const sitio = (s: string) =>
    raiz.querySelector(`[data-sitio="${s}"]`)?.getBoundingClientRect();
  const a = sitio(v.de);
  const b = sitio(v.a);
  if (!a || !b || reducido()) return;
  const r = raiz.getBoundingClientRect();
  const x = (c: DOMRect) => c.left - r.left + c.width / 2;
  const y = (c: DOMRect) => c.top - r.top + c.height / 2;
  ficha.textContent = v.texto;
  gsap.killTweensOf(ficha);
  gsap.fromTo(
    ficha,
    { x: x(a), y: y(a), xPercent: -50, yPercent: -50, opacity: 1 },
    {
      x: x(b),
      y: y(b),
      duration: 0.55,
      ease: "power2.inOut",
      onComplete: () => void gsap.set(ficha, { opacity: 0 }),
    },
  );
}

function Celda(props: { c: CeldaFoto }) {
  return (
    <div
      data-sitio={props.c.nombre}
      data-activa={props.c.foco ? "" : undefined}
      class="escena-estacion flex min-w-20 flex-1 flex-col items-center gap-0.5 rounded-2xl px-3 py-2"
    >
      <span class="type-caption text-muted-foreground">{props.c.nombre}</span>
      <span
        class={[
          "font-mono font-semibold whitespace-nowrap",
          props.c.texto.length > 2
            ? "text-2xl sm:text-3xl"
            : "text-3xl sm:text-5xl",
        ]}
      >
        {props.c.texto}
      </span>
    </div>
  );
}

function Anillo(props: { anillo: AnilloFoto }) {
  const a = () => props.anillo;
  const n = () => a().casillas.length;
  return (
    <ol
      aria-label="Casillas del buffer"
      class="m-0 grid list-none auto-cols-fr grid-flow-col gap-1.5 p-0"
    >
      <For each={a().casillas}>
        {(c) => (
          <li class="flex min-w-0 flex-col items-center gap-1">
            <span
              data-sitio={`d${c.i}`}
              data-activa={c.foco ? "" : undefined}
              class={[
                "escena-estacion flex h-14 w-full items-center justify-center rounded-xl font-mono text-xl font-semibold",
                c.ocupada ? "" : "text-muted-foreground/60",
              ]}
            >
              {c.texto}
            </span>
            <span class="type-caption text-muted-foreground">
              {[
                a().inicio % n() === c.i ? "inicio" : "",
                a().fin % n() === c.i ? "fin" : "",
              ]
                .filter(Boolean)
                .join(" y ") || " "}
            </span>
          </li>
        )}
      </For>
    </ol>
  );
}

function Memoria(props: { foto: () => Foto; angosto: () => boolean }) {
  return (
    <section
      aria-label="Memoria compartida"
      class="flex min-w-0 flex-col justify-center gap-3"
    >
      <span class="text-center type-caption text-muted-foreground">
        Memoria compartida
      </span>
      <Show when={props.foto().celdas.length && !props.foto().pila}>
        <div class="flex flex-wrap justify-center gap-2">
          <For each={props.foto().celdas}>{(c) => <Celda c={c} />}</For>
        </div>
      </Show>
      <Show when={props.foto().anillo}>{(a) => <Anillo anillo={a()} />}</Show>
      <Show when={props.foto().pila}>
        {(p) => <Pila pila={p} angosto={props.angosto} />}
      </Show>
    </section>
  );
}

function CuerpoHilo(props: { h: FotoHilo }) {
  return (
    <section
      aria-label={`Hilo ${props.h.id}`}
      data-activa={props.h.movio ? "" : undefined}
      class="escena-estacion flex min-w-0 flex-1 flex-col gap-2 rounded-2xl p-2 sm:p-3"
    >
      <div class="flex flex-wrap items-baseline justify-between gap-x-2">
        <span class="font-semibold whitespace-nowrap">Hilo {props.h.id}</span>
        <span class="min-w-0 type-caption text-muted-foreground">
          {props.h.titulo}
        </span>
      </div>
      <ol
        aria-label={`Código del hilo ${props.h.id}`}
        class="m-0 flex list-none flex-col p-0 font-mono text-[0.72rem] leading-snug text-(--syntax-foreground) sm:text-[0.8rem]"
      >
        <For each={props.h.codigo}>
          {(l) => (
            <li
              aria-current={l.activa ? "step" : undefined}
              class="escena-linea min-h-[1.5em] rounded px-1 py-px wrap-anywhere whitespace-pre-wrap"
            >
              <Pseudo texto={l.texto} />
            </li>
          )}
        </For>
      </ol>
      <Show when={props.h.regs.length}>
        <dl class="m-0 flex flex-wrap gap-1.5">
          <For each={props.h.regs}>
            {(r) => (
              <div
                data-sitio={`${props.h.id}.${r.nombre}`}
                class="flex items-baseline gap-1 rounded-lg border border-border px-2 py-0.5"
              >
                <dt class="type-caption text-muted-foreground">{r.nombre}</dt>
                <dd class="m-0 font-mono text-sm font-semibold">{r.texto}</dd>
              </div>
            )}
          </For>
        </dl>
      </Show>
      <span class="type-caption text-muted-foreground">
        {[
          props.h.estado === "fin"
            ? "Terminó"
            : props.h.motivo
              ? `Parado: ${props.h.motivo}`
              : "",
          props.h.fallos === 1
            ? "1 CAS fallido"
            : props.h.fallos
              ? `${props.h.fallos} CAS fallidos`
              : "",
        ]
          .filter(Boolean)
          .join(" · ") || " "}
      </span>
    </section>
  );
}

function Turno(props: { h: FotoHilo; plan: Plan; i: number; largo: boolean }) {
  const listo = () => props.h.estado === "listo";
  return (
    <div class="flex min-w-0 flex-col gap-1">
      <button
        type="button"
        disabled={!listo()}
        aria-label={`Un paso del hilo ${props.h.id}`}
        class={`${PRINCIPAL} min-h-14! w-full justify-center text-base`}
        onClick={() => props.plan.elegir(props.i)}
      >
        Paso de {props.h.id}
      </button>
      <Show when={props.largo}>
        <button
          type="button"
          disabled={!listo()}
          class={`${DISCRETO} disabled:opacity-40`}
          onClick={() => props.plan.correr(props.i)}
        >
          {props.h.id} sin parar
        </button>
      </Show>
    </div>
  );
}

function Reparto(props: { foto: () => Foto; plan?: Plan | undefined }) {
  return (
    <div class="flex flex-col gap-1">
      <div class="flex flex-wrap items-center justify-between gap-x-3">
        <div class="flex min-h-7 flex-wrap items-center gap-1">
          <span class="mr-1 type-caption text-muted-foreground">Turnos</span>
          <For each={[...props.foto().traza]}>
            {(l) => (
              <span
                class={[
                  "flex size-5.5 items-center justify-center rounded-md font-mono text-xs font-semibold",
                  l === "A"
                    ? "bg-foreground text-background"
                    : "border border-foreground",
                ]}
              >
                {l}
              </span>
            )}
          </For>
        </div>
        <Show when={props.plan}>
          {(p) => (
            <div class="flex flex-wrap items-center">
              <button
                type="button"
                disabled={!p().traza()}
                class={`${DISCRETO} disabled:opacity-40`}
                onClick={() => p().deshacer()}
              >
                Deshacer
              </button>
              <button
                type="button"
                disabled={!p().traza()}
                class={`${DISCRETO} disabled:opacity-40`}
                onClick={() => p().otraVez()}
              >
                Otra vez
              </button>
            </div>
          )}
        </Show>
      </div>
      <Show when={props.plan}>
        <p aria-live="polite" class="m-0 min-h-12 type-body-sm">
          {props.foto().nota || "Elige a quién le toca."}
        </p>
      </Show>
    </div>
  );
}

export function Tablero(props: {
  foto: () => Foto;
  angosto: () => boolean;
  plan?: Plan | undefined;
}) {
  let raiz: HTMLDivElement | undefined;
  let ficha: HTMLSpanElement | undefined;
  createEffect(
    () => ({ n: props.foto().n, v: props.foto().vuelo }),
    ({ n, v }, antes) => {
      if (raiz && ficha && v && antes !== undefined && n === antes.n + 1)
        volar(raiz, ficha, v);
    },
  );
  const hilos = () => props.foto().hilos;
  const dos = () => hilos().length > 1;
  const largo = () => Math.max(...hilos().map((h) => h.codigo.length)) > 8;
  const plan = () => props.plan;
  const apilado = () =>
    props.angosto() || (dos() && Boolean(props.foto().pila));
  return (
    <div ref={raiz} class="relative my-auto flex flex-col gap-3">
      <span
        ref={ficha}
        aria-hidden="true"
        class="pointer-events-none absolute top-0 left-0 z-10 rounded-full bg-gold px-2.5 py-0.5 font-mono text-sm font-semibold text-gold-foreground opacity-0"
      />
      <Show
        when={apilado()}
        fallback={
          <div
            class={[
              "grid items-stretch gap-3",
              dos()
                ? "grid-cols-[minmax(0,1fr)_minmax(0,1.3fr)_minmax(0,1fr)]"
                : "grid-cols-[minmax(0,1fr)_minmax(0,1.6fr)]",
            ]}
          >
            <For each={hilos().slice(0, 1)} keyed={false}>
              {(h) => <Columna h={h()} plan={plan()} i={0} largo={largo()} />}
            </For>
            <Memoria foto={props.foto} angosto={() => false} />
            <For each={hilos().slice(1)} keyed={false}>
              {(h) => <Columna h={h()} plan={plan()} i={1} largo={largo()} />}
            </For>
          </div>
        }
      >
        <div class="flex flex-col gap-3">
          <Memoria foto={props.foto} angosto={props.angosto} />
          <Show when={plan()}>
            {(p) => (
              <div class="grid grid-cols-2 gap-2">
                <For each={hilos()}>
                  {(h, i) => <Turno h={h} plan={p()} i={i()} largo={largo()} />}
                </For>
              </div>
            )}
          </Show>
          <Reparto foto={props.foto} plan={plan()} />
          <div class={["grid gap-2", dos() ? "grid-cols-2" : ""]}>
            <For each={hilos()} keyed={false}>
              {(h) => <CuerpoHilo h={h()} />}
            </For>
          </div>
        </div>
      </Show>
      <Show when={!apilado()}>
        <Reparto foto={props.foto} plan={plan()} />
      </Show>
    </div>
  );
}

function Columna(props: {
  h: FotoHilo;
  plan?: Plan | undefined;
  i: number;
  largo: boolean;
}) {
  return (
    <div class="flex min-w-0 flex-col gap-2">
      <div class="flex flex-1 flex-col">
        <CuerpoHilo h={props.h} />
      </div>
      <Show when={props.plan}>
        {(p) => (
          <Turno h={props.h} plan={p()} i={props.i} largo={props.largo} />
        )}
      </Show>
    </div>
  );
}

export function Interruptor(props: {
  rotulo?: string | undefined;
  opciones: readonly { id: string; etiqueta: string; hecho?: boolean }[];
  actual: string | undefined;
  elegir: (id: string) => void;
}) {
  return (
    <div
      role="group"
      aria-label={props.rotulo ?? "Variante"}
      class="flex flex-wrap items-center gap-2"
    >
      <Show when={props.rotulo}>
        <span class="type-caption text-muted-foreground">{props.rotulo}</span>
      </Show>
      <For each={props.opciones} keyed={false}>
        {(o) => (
          <button
            type="button"
            aria-pressed={o().id === props.actual ? "true" : "false"}
            class={o().id === props.actual ? PRINCIPAL : BOTON}
            onClick={() => props.elegir(o().id)}
          >
            {o().etiqueta}
            {o().hecho ? " ✓" : ""}
          </button>
        )}
      </For>
    </div>
  );
}
