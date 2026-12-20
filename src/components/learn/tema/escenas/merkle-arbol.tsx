/** @jsxImportSource @solidjs/web */
import { gsap } from "gsap";
import {
  For,
  Show,
  createEffect,
  createMemo,
  type Accessor,
} from "solid-js";
import type { JSX } from "@solidjs/web";
import {
  describir,
  id,
  planoM,
  type CajaM,
  type FotoM,
  type PlanoM,
  type Tono,
  type TrozoF,
} from "@lib/study/escenas/merkle-foto";
import { reducido } from "./comun";

const MAL = "fill-destructive/15! stroke-destructive!";

function Signo(props: { x: number; y: number; texto: string; mal: boolean }) {
  return (
    <g transform={`translate(${props.x} ${props.y})`}>
      <circle
        r="10"
        stroke-width="1.5"
        class={[
          "fill-background",
          props.mal ? "stroke-destructive" : "stroke-foreground/50",
        ]}
      />
      <text
        text-anchor="middle"
        dominant-baseline="central"
        class={[
          "font-mono text-[13px] font-semibold",
          props.mal ? "fill-destructive" : "fill-foreground",
        ]}
      >
        {props.texto}
      </text>
    </g>
  );
}

function Tocable(props: {
  etiqueta: string;
  activo: boolean;
  tocar: () => void;
  x: number;
  y: number;
  w: number;
  h: number;
  children: JSX.Element;
}) {
  return (
    <Show when={props.activo} fallback={<g>{props.children}</g>}>
      <g
        role="button"
        tabindex={0}
        aria-label={props.etiqueta}
        class="group cursor-pointer outline-none"
        onClick={props.tocar}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            props.tocar();
          }
        }}
      >
        <rect
          x={props.x}
          y={props.y}
          width={props.w}
          height={props.h}
          rx="10"
          fill="transparent"
          stroke-width="2"
          class="stroke-transparent group-focus-visible:stroke-foreground"
        />
        {props.children}
      </g>
    </Show>
  );
}

function Caja(props: {
  caja: Accessor<CajaM | undefined>;
  plano: Accessor<PlanoM>;
  tocar?: ((id: string) => void) | undefined;
}) {
  let texto: SVGGElement | undefined;
  const c = () => props.caja();
  const p = () => props.plano();
  const x = () => {
    const v = c();
    return v ? p().x(v.nivel, v.i) : 0;
  };
  const y = () => {
    const v = c();
    return v ? p().y(v.nivel) : 0;
  };
  createEffect(
    () => c()?.hash,
    (_, antes) => {
      if (!texto || antes === undefined || reducido()) return;
      gsap.fromTo(
        texto,
        { opacity: 0, y: 7 },
        { opacity: 1, y: 0, duration: 0.35, ease: "power2.out" },
      );
    },
  );
  const mal = () => c()?.tono === "mal";
  return (
    <Tocable
      etiqueta={`Caja del nivel ${c()?.nivel}, posición ${(c()?.i ?? 0) + 1}`}
      activo={Boolean(c()?.tocable && props.tocar)}
      tocar={() => {
        const v = c();
        if (v) props.tocar?.(id(v));
      }}
      x={x() - p().w / 2 - 1}
      y={y() - 22}
      w={p().w + 2}
      h={44}
    >
      <g
        transform={`translate(${x()} ${y()})`}
        class={[
          "transition-opacity duration-200",
          c()?.tono === "tenue" ? "opacity-40" : "",
        ]}
      >
        <rect
          x={-p().w / 2}
          y={-p().h / 2}
          width={p().w}
          height={p().h}
          rx="8"
          stroke-width="1.5"
          data-foco={c()?.tono === "foco" ? "" : undefined}
          data-elegible={c()?.tocable ? "" : undefined}
          class={[
            "escena-cubeta transition-colors duration-200",
            mal() ? MAL : "",
          ]}
        />
        <g ref={texto}>
          <Show
            when={c()?.otro !== undefined}
            fallback={
              <text
                text-anchor="middle"
                dominant-baseline="central"
                class={[
                  "font-mono text-[12px] font-semibold sm:text-[14px]",
                  c()?.hash === null ? "fill-muted-foreground" : "fill-current",
                ]}
              >
                {c()?.hash ?? "····"}
              </text>
            }
          >
            <text
              y={-9}
              text-anchor="middle"
              dominant-baseline="central"
              class="fill-current font-mono text-[12px] font-semibold sm:text-[13px]"
            >
              {c()?.hash}
            </text>
            <text
              y={10}
              text-anchor="middle"
              dominant-baseline="central"
              class={[
                "font-mono text-[12px] font-semibold sm:text-[13px]",
                c()?.hash === c()?.otro
                  ? "fill-muted-foreground"
                  : "fill-destructive",
              ]}
            >
              {c()?.otro}
            </text>
          </Show>
        </g>
        <Show when={c()?.signo}>
          {(s) => (
            <Signo
              x={p().w / 2 - 3}
              y={-p().h / 2 + 1}
              texto={s()}
              mal={s() === "≠"}
            />
          )}
        </Show>
      </g>
    </Tocable>
  );
}

function Trozo(props: {
  trozo: Accessor<TrozoF | undefined>;
  k: number;
  plano: Accessor<PlanoM>;
  tocar?: ((k: number) => void) | undefined;
}) {
  const p = () => props.plano();
  const x = () => p().x(0, props.k);
  const mal = () => props.trozo()?.tono === "mal";
  return (
    <Tocable
      etiqueta={`Trozo ${props.k + 1}: ${props.trozo()?.texto}`}
      activo={Boolean(props.tocar)}
      tocar={() => props.tocar?.(props.k)}
      x={x() - p().anchoTrozo / 2}
      y={p().yTrozo - 22}
      w={p().anchoTrozo}
      h={44}
    >
      <g
        class={[
          "transition-opacity duration-200",
          props.trozo()?.tono === "tenue" ? "opacity-40" : "",
        ]}
      >
        <rect
          x={x() - p().anchoTrozo / 2}
          y={p().yTrozo - p().hTrozo / 2}
          width={p().anchoTrozo}
          height={p().hTrozo}
          rx="10"
          stroke-width="1.5"
          stroke-dasharray={props.tocar ? "4 3" : undefined}
          data-foco={props.trozo()?.tono === "foco" ? "" : undefined}
          data-elegible={props.tocar ? "" : undefined}
          class={[
            "escena-cubeta transition-colors duration-200",
            mal() ? MAL : "",
          ]}
        />
        <text
          x={x()}
          y={p().yTrozo}
          text-anchor="middle"
          dominant-baseline="central"
          class="fill-current text-[13px] font-semibold sm:text-[15px]"
        >
          {props.trozo()?.texto}
        </text>
        <Show when={props.trozo()?.signo}>
          {(s) => (
            <Signo
              x={x() + p().anchoTrozo / 2 - 4}
              y={p().yTrozo - p().hTrozo / 2 + 1}
              texto={s()}
              mal
            />
          )}
        </Show>
      </g>
    </Tocable>
  );
}

function Publicada(props: {
  f: Accessor<FotoM>;
  plano: Accessor<PlanoM>;
  x: () => number;
  yBajo: () => number | undefined;
}) {
  const v = () => props.f().publicada!;
  const ancho = () => (props.plano().ancho < 500 ? 176 : 204);
  return (
    <g>
      <Show when={props.yBajo() !== undefined}>
        <line
          x1={props.x()}
          x2={props.x()}
          y1={34}
          y2={props.yBajo()!}
          stroke-width="2"
          stroke-dasharray="3 4"
          class={
            v().tono === "mal" ? "stroke-destructive" : "stroke-foreground/50"
          }
        />
      </Show>
      <rect
        x={props.x() - ancho() / 2}
        y={4}
        width={ancho()}
        height={30}
        rx="15"
        stroke-width="1.5"
        data-foco={v().tono === "foco" ? "" : undefined}
        class={["escena-cubeta", v().tono === "mal" ? MAL : ""]}
      />
      <text
        x={props.x() - ancho() / 2 + 14}
        y={19}
        dominant-baseline="central"
        class="fill-muted-foreground text-[12px] sm:text-[13px]"
      >
        {v().rotulo}
      </text>
      <text
        x={props.x() + ancho() / 2 - 14}
        y={19}
        text-anchor="end"
        dominant-baseline="central"
        class="fill-current font-mono text-[13px] font-semibold"
      >
        {v().hash}
      </text>
    </g>
  );
}

function Marca(props: { f: Accessor<FotoM>; plano: Accessor<PlanoM> }) {
  let el: SVGGElement | undefined;
  let visto = false;
  const donde = () => {
    const m = props.f().marca;
    return m
      ? { x: props.plano().x(m.nivel, m.i), y: props.plano().y(m.nivel) }
      : undefined;
  };
  createEffect(
    () => donde(),
    (d) => {
      if (!el || !d) {
        visto = false;
        return;
      }
      if (!visto || reducido()) gsap.set(el, { x: d.x, y: d.y });
      else
        gsap.to(el, {
          x: d.x,
          y: d.y,
          duration: 0.45,
          ease: "power2.inOut",
          overwrite: true,
        });
      visto = true;
    },
  );
  const p = () => props.plano();
  return (
    <g ref={el} aria-hidden="true" class={donde() ? "" : "invisible"}>
      <rect
        x={-p().w / 2 - 5}
        y={-p().h / 2 - 5}
        width={p().w + 10}
        height={p().h + 10}
        rx="12"
        fill="none"
        stroke-width="3"
        class="stroke-gold"
      />
    </g>
  );
}

const tonoLinea = (a?: Tono, b?: Tono) =>
  a === "foco" && b === "foco"
    ? "stroke-gold"
    : a === "mal" && b === "mal"
      ? "stroke-destructive"
      : a === "tenue" || b === "tenue"
        ? "stroke-border"
        : "stroke-foreground/40";

export function ArbolHash(props: {
  foto: Accessor<FotoM>;
  angosto: Accessor<boolean>;
  tocarTrozo?: ((k: number) => void) | undefined;
  tocarCaja?: ((id: string) => void) | undefined;
}) {
  const f = () => props.foto();
  const p = createMemo(() => planoM(f(), props.angosto()));
  const cajas = createMemo(() => new Map(f().cajas.map((c) => [id(c), c])));
  const ids = createMemo(() => [...cajas().keys()]);
  const indices = createMemo(() => f().trozos.map((_, k) => k));
  const raizX = () => p().ancho / 2;
  const cima = () => {
    const raiz = f().cajas.find((c) => c.nivel === f().niveles - 1);
    return raiz ? p().y(raiz.nivel) - p().h / 2 : undefined;
  };
  const hijos = (c: CajaM) =>
    c.nivel === 0
      ? []
      : [2 * c.i, 2 * c.i + 1].flatMap((i) => {
          const h = cajas().get(id({ nivel: c.nivel - 1, i }));
          return h ? [h] : [];
        });
  const tocarTrozo = () => (f().tocables ? props.tocarTrozo : undefined);
  const yGlobal = () => p().y(0);
  return (
    <svg
      role={tocarTrozo() || f().cajas.some((c) => c.tocable) ? "group" : "img"}
      aria-label={describir(f())}
      viewBox={`0 0 ${p().ancho} ${p().alto}`}
      class="my-auto h-auto w-full overflow-visible text-foreground"
    >
      <For each={f().cajas}>
        {(c) => (
          <For each={hijos(c)}>
            {(h) => (
              <line
                x1={p().x(c.nivel, c.i)}
                y1={p().y(c.nivel) + p().h / 2}
                x2={p().x(h.nivel, h.i)}
                y2={p().y(h.nivel) - p().h / 2}
                stroke-width={
                  c.tono === "foco" && h.tono === "foco" ? 2.75 : 1.5
                }
                class={[
                  "transition-colors duration-200",
                  tonoLinea(c.tono, h.tono),
                ]}
              />
            )}
          </For>
        )}
      </For>
      <For each={f().cajas.filter((c) => c.nivel === 0)}>
        {(c) => (
          <line
            x1={p().x(0, c.i)}
            x2={p().x(0, c.i)}
            y1={p().y(0) + p().h / 2}
            y2={p().yTrozo - p().hTrozo / 2}
            stroke-width="1.5"
            stroke-dasharray="3 4"
            class="stroke-foreground/40"
          />
        )}
      </For>
      <Show when={f().global}>
        {(g) => (
          <g>
            <For each={indices()}>
              {(k) => (
                <line
                  x1={raizX()}
                  y1={yGlobal() + p().h / 2}
                  x2={p().x(0, k)}
                  y2={p().yTrozo - p().hTrozo / 2}
                  stroke-width="1.5"
                  class={
                    g().tono === "mal"
                      ? "stroke-destructive/60"
                      : "stroke-foreground/40"
                  }
                />
              )}
            </For>
            <rect
              x={raizX() - 56}
              y={yGlobal() - p().h / 2}
              width={112}
              height={p().h}
              rx="8"
              stroke-width="1.5"
              data-foco={g().tono === "foco" ? "" : undefined}
              class={["escena-cubeta", g().tono === "mal" ? MAL : ""]}
            />
            <text
              x={raizX()}
              y={yGlobal()}
              text-anchor="middle"
              dominant-baseline="central"
              class="fill-current font-mono text-[14px] font-semibold"
            >
              {g().hash}
            </text>
          </g>
        )}
      </Show>
      <Show when={f().publicada}>
        <Publicada
          f={f}
          plano={p}
          x={raizX}
          yBajo={() => (f().global ? yGlobal() - p().h / 2 : cima())}
        />
      </Show>
      <For each={ids()}>
        {(k) => (
          <Caja caja={() => cajas().get(k)} plano={p} tocar={props.tocarCaja} />
        )}
      </For>
      <For each={indices()}>
        {(k) => (
          <Trozo
            trozo={() => f().trozos[k]}
            k={k}
            plano={p}
            tocar={tocarTrozo()}
          />
        )}
      </For>
      <Marca f={f} plano={p} />
    </svg>
  );
}
