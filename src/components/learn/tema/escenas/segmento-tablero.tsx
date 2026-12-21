/** @jsxImportSource @solidjs/web */
import { gsap } from "gsap";
import {
  For,
  Show,
  createEffect,
  createMemo,
  createSignal,
  onCleanup,
  onSettled,
  type Accessor,
} from "solid-js";
import type {
  Barra,
  Celda,
  Foto,
  Tono,
  Vuelo,
} from "@lib/study/escenas/segment-trees-foto";
import { tramo } from "@lib/study/escenas/segment-trees-foto";
import { reducido } from "./comun";

const HUECO = 5;

interface Plano {
  ancho: number;
  alto: number;
  angosto: boolean;
  x: (borde: number) => number;
  y: (fila: number) => number;
  h: number;
  yAcum: number;
  yBase: number;
  yPie: number;
  yPlano: number;
  celda: number;
  arriba: number;
  porFila: number;
  celdaPlano: number;
}

function plano(f: Foto, angosto: boolean): Plano {
  const ancho = angosto ? 340 : 760;
  const lateral = f.cuentas ? (angosto ? 42 : 62) : 0;
  const util = ancho - lateral;
  const celda = util / (f.acumuladas ? f.n + 1 : f.n);
  const x0 = f.acumuladas ? celda / 2 : 0;
  const denso = f.n > 8 || f.filas > 4;
  const h = angosto ? (denso ? 38 : 46) : denso ? 58 : 72;
  const arriba = f.acumuladas ? 90 : 4;
  const y = (fila: number) => arriba + fila * (h + HUECO);
  const yBase = y(f.filas - 1) + h;
  const yPie = yBase + 44;
  const yPlano = yPie + 36;
  const porFila = angosto ? 8 : 16;
  const celdaPlano = ancho / porFila;
  const filasPlano = angosto ? 2 : 1;
  return {
    ancho,
    angosto,
    alto: f.plano ? yPlano + filasPlano * 54 + 2 : yPie + 18,
    x: (borde) => x0 + borde * celda,
    y,
    h,
    yAcum: 22,
    yBase,
    yPie,
    yPlano,
    celda,
    arriba,
    porFila,
    celdaPlano,
  };
}

export function usarAngosto(raiz: () => HTMLElement | undefined) {
  const [angosto, setAngosto] = createSignal(false);
  onSettled(() => {
    const el = raiz();
    if (!el) return;
    const medir = () => setAngosto(el.clientWidth < 620);
    medir();
    const observador = new ResizeObserver(medir);
    observador.observe(el);
    return () => observador.disconnect();
  });
  return angosto;
}

const TINTA: Record<Tono, string> = {
  normal: "",
  foco: "",
  cruza: "fill-transparent! stroke-foreground!",
  fuera: "fill-transparent!",
  tenue: "",
  mal: "fill-destructive/15! stroke-destructive!",
};

const TRAZO: Partial<Record<Tono, string>> = { cruza: "6 4", fuera: "2 4" };

const apagado = (t: Tono) =>
  t === "fuera" ? "opacity-45" : t === "tenue" ? "opacity-35" : "";

function Pieza(props: {
  barra: Accessor<Barra | undefined>;
  plano: Accessor<Plano>;
  tocar?: ((id: string) => void) | undefined;
}) {
  let el: SVGGElement | undefined;
  onSettled(() => {
    if (el && !reducido())
      gsap.from(el, {
        opacity: 0,
        y: 16,
        duration: 0.38,
        ease: "power2.out",
        clearProps: "transform,opacity",
      });
  });
  onCleanup(() => gsap.killTweensOf(el ?? {}));
  return (
    <Show when={props.barra()} keyed={false}>
      {(leer) => {
        const b = leer;
        const g = props.plano;
        const tono = () => b().tono ?? "normal";
        const x = () => g().x(b().l) + 1.5;
        const w = () => g().x(b().r) - g().x(b().l) - 3;
        const y = () => g().y(b().fila);
        const centro = () => x() + w() / 2;
        const conIntervalo = () =>
          !b().nota && w() >= (g().angosto ? 80 : 90) && g().h >= 44;
        const yValor = () =>
          y() + g().h / 2 + (conIntervalo() ? -8 : b().nota ? 7 : 0);
        const fino = () => w() < 30;
        return (
          <g
            ref={el}
            class={[
              "outline-none transition-opacity duration-200 [&:focus-visible>rect]:stroke-foreground! [&:focus-visible>rect]:stroke-3",
              apagado(tono()),
            ]}
            {...(props.tocar
              ? {
                  role: "button",
                  tabindex: 0,
                  "aria-label": `Nodo ${tramo(b().l, b().r)}, guarda ${b().valor}`,
                  onClick: () => props.tocar?.(b().id),
                  onKeyDown: (e: KeyboardEvent) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault();
                      props.tocar?.(b().id);
                    }
                  },
                }
              : {})}
          >
            <rect
              x={x()}
              y={y()}
              width={w()}
              height={g().h}
              rx={fino() ? 6 : 10}
              stroke-width={
                b().actual
                  ? 3
                  : tono() === "normal" || tono() === "tenue"
                    ? 1.25
                    : 2
              }
              stroke-dasharray={TRAZO[tono()]}
              data-foco={tono() === "foco" ? "" : undefined}
              class={[
                "escena-cubeta transition-colors duration-200",
                TINTA[tono()],
                b().actual && tono() !== "foco" && tono() !== "mal"
                  ? "stroke-foreground!"
                  : "",
                props.tocar ? "cursor-pointer" : "",
              ]}
            />
            <Show when={b().nota}>
              <text
                x={x() + 7}
                y={y() + 13}
                class="pointer-events-none fill-muted-foreground font-mono text-[10.5px]"
              >
                {b().nota}
              </text>
            </Show>
            <text
              x={centro()}
              y={yValor()}
              text-anchor="middle"
              dominant-baseline="central"
              class={[
                "pointer-events-none fill-foreground font-mono font-semibold [paint-order:stroke] stroke-background stroke-[4px] [stroke-linejoin:round]",
                fino()
                  ? "text-[12.5px]"
                  : g().angosto
                    ? "text-[15px]"
                    : "text-[20px]",
              ]}
            >
              {b().valor}
            </text>
            <Show when={conIntervalo()}>
              <text
                x={centro()}
                y={y() + g().h / 2 + 13}
                text-anchor="middle"
                dominant-baseline="central"
                class="pointer-events-none fill-muted-foreground font-mono text-[11.5px] [paint-order:stroke] stroke-background stroke-[4px] [stroke-linejoin:round]"
              >
                {tramo(b().l, b().r)}
              </text>
            </Show>
            <Show when={b().marca} keyed>
              {(m) => <Chapa x={x() + w() - 3} y={y() + 3} texto={m} />}
            </Show>
          </g>
        );
      }}
    </Show>
  );
}

function Chapa(props: { x: number; y: number; texto: string; mal?: boolean }) {
  const w = () => 8 + props.texto.length * 6.4;
  return (
    <g class="pointer-events-none">
      <rect
        x={props.x - w()}
        y={props.y}
        width={w()}
        height={16}
        rx={8}
        class={props.texto === "falso" ? "fill-destructive" : "fill-foreground"}
      />
      <text
        x={props.x - w() / 2}
        y={props.y + 8}
        text-anchor="middle"
        dominant-baseline="central"
        class="fill-background font-mono text-[10.5px] font-semibold"
      >
        {props.texto}
      </text>
    </g>
  );
}

function CeldaFija(props: {
  x: number;
  y: number;
  w: number;
  h: number;
  c: Celda;
  nombre: string;
}) {
  const tono = () => props.c.tono ?? "normal";
  return (
    <g class={["transition-opacity duration-200", apagado(tono())]}>
      <text
        x={props.x + props.w / 2}
        y={props.y - 7}
        text-anchor="middle"
        class="fill-muted-foreground font-mono text-[11px]"
      >
        {props.nombre}
      </text>
      <rect
        x={props.x}
        y={props.y}
        width={props.w}
        height={props.h}
        rx={8}
        stroke-width={tono() === "normal" || tono() === "tenue" ? 1.25 : 2}
        stroke-dasharray={TRAZO[tono()]}
        data-foco={tono() === "foco" ? "" : undefined}
        class={`escena-cubeta transition-colors duration-200 ${TINTA[tono()]}`}
      />
      <text
        x={props.x + props.w / 2}
        y={props.y + props.h / 2}
        text-anchor="middle"
        dominant-baseline="central"
        class="fill-foreground font-mono text-[14px] font-semibold"
      >
        {props.c.valor}
      </text>
      <Show when={props.c.marca} keyed>
        {(m) => (
          <Chapa x={props.x + props.w} y={props.y + props.h - 8} texto={m} />
        )}
      </Show>
    </g>
  );
}

function Viajero(props: {
  de: { x: number; y: number };
  a: { x: number; y: number };
  texto: string;
  retraso: number;
  fin: () => void;
}) {
  let el: SVGGElement | undefined;
  onSettled(() => {
    if (!el) return;
    gsap.fromTo(
      el,
      { x: props.de.x, y: props.de.y, opacity: 0 },
      {
        keyframes: [
          { opacity: 1, duration: 0.12 },
          { x: props.a.x, y: props.a.y, duration: 0.6, ease: "power2.inOut" },
          { opacity: 0, duration: 0.14 },
        ],
        delay: props.retraso,
        onComplete: props.fin,
      },
    );
  });
  onCleanup(() => gsap.killTweensOf(el ?? {}));
  const w = () => Math.max(30, 14 + props.texto.length * 9);
  return (
    <g ref={el} opacity="0" class="pointer-events-none">
      <rect
        x={-w() / 2}
        y={-13}
        width={w()}
        height={26}
        rx={13}
        stroke-width="2"
        class="fill-card stroke-gold"
      />
      <text
        text-anchor="middle"
        dominant-baseline="central"
        class="fill-foreground font-mono text-[14px] font-semibold"
      >
        {props.texto}
      </text>
    </g>
  );
}

export function Tablero(props: {
  foto: Accessor<Foto>;
  angosto: Accessor<boolean>;
  etiqueta: Accessor<string>;
  tocar?: ((id: string) => void) | undefined;
  arrastrar?: ((a: number, b: number) => void) | undefined;
}) {
  let lienzo: SVGSVGElement | undefined;
  const g = createMemo(() => plano(props.foto(), props.angosto()));
  const mapa = createMemo(
    () => new Map(props.foto().barras.map((b) => [b.id, b])),
  );
  const ids = createMemo(
    () => props.foto().barras.map((b) => b.id),
    {
      equals: (a, b) => a.length === b.length && a.every((x, k) => x === b[k]),
    },
  );
  const [tirando, setTirando] = createSignal<readonly [number, number]>();
  const [viajes, setViajes] = createSignal<readonly (Vuelo & { n: number })[]>(
    [],
  );
  let cuenta = 0;
  createEffect(
    () => props.foto(),
    (f) => {
      if (reducido()) return;
      setViajes((f.vuelos ?? []).map((v) => ({ ...v, n: ++cuenta })));
    },
    { defer: true },
  );

  const rango = () => tirando() ?? props.foto().rango;
  const centro = (id: string) => {
    const b = mapa().get(id);
    if (id === "pie" || !b) return { x: g().ancho / 2, y: g().yPie };
    return {
      x: (g().x(b.l) + g().x(b.r)) / 2,
      y: g().y(b.fila) + g().h / 2,
    };
  };
  const posicion = (e: PointerEvent) => {
    const r = lienzo!.getBoundingClientRect();
    const x = ((e.clientX - r.left) / r.width) * g().ancho;
    const k = Math.floor((x - g().x(0)) / g().celda);
    return Math.max(0, Math.min(props.foto().n - 1, k));
  };
  let origen: number | undefined;
  const mover = (e: PointerEvent) => {
    if (origen === undefined) return;
    const p = posicion(e);
    setTirando([Math.min(origen, p), Math.max(origen, p) + 1]);
  };
  const soltar = () => {
    const t = tirando();
    origen = undefined;
    setTirando(undefined);
    if (t) props.arrastrar?.(t[0], t[1]);
  };

  const planoCelda = (c: Celda) => {
    const fila = Math.floor(c.i / g().porFila);
    const col = c.i % g().porFila;
    return {
      x: col * g().celdaPlano + 2,
      y: g().yPlano + fila * 54,
      w: g().celdaPlano - 4,
    };
  };
  const rotulos = createMemo(
    () =>
      props.foto().rotulos ??
      Array.from({ length: props.foto().n }, (_, k) => String(k)),
  );
  const finoRotulo = () => g().celda < 34;

  return (
    <svg
      ref={lienzo}
      role={props.tocar ? "group" : "img"}
      aria-label={props.etiqueta()}
      viewBox={`0 0 ${g().ancho} ${g().alto}`}
      class="m-auto h-auto w-full select-none"
    >
      <Show when={rango()}>
        {(q) => (
          <rect
            x={g().x(q()[0])}
            y={g().arriba - 4}
            width={g().x(q()[1]) - g().x(q()[0])}
            height={g().yBase - g().arriba + 28}
            rx={8}
            class="fill-foreground/[0.06]"
          />
        )}
      </Show>
      <Show when={props.foto().acumuladas}>
        {(celdas) => (
          <g>
            <For each={celdas()}>
              {(c) => {
                const w = () => g().celda - 4;
                const x = () => g().x(c.i);
                return (
                  <>
                    <line
                      x1={x()}
                      x2={x()}
                      y1={g().yAcum + 44}
                      y2={g().arriba}
                      stroke-width="1.25"
                      class="stroke-border"
                    />
                    <CeldaFija
                      x={x() - w() / 2}
                      y={g().yAcum}
                      w={w()}
                      h={44}
                      c={c}
                      nombre={`p[${c.i}]`}
                    />
                  </>
                );
              }}
            </For>
          </g>
        )}
      </Show>
      <Show when={rango()}>
        {(q) => (
          <>
            <For each={[q()[0], q()[1]]}>
              {(b) => (
                <line
                  x1={g().x(b)}
                  x2={g().x(b)}
                  y1={g().arriba - 4}
                  y2={g().yBase + 24}
                  stroke-width="2"
                  stroke-dasharray="6 5"
                  class="pointer-events-none stroke-foreground"
                />
              )}
            </For>
          </>
        )}
      </Show>
      <For each={ids()}>
        {(id) => (
          <Pieza barra={() => mapa().get(id)} plano={g} tocar={props.tocar} />
        )}
      </For>
      <For each={rotulos()}>
        {(t, k) => (
          <Show when={!finoRotulo() || k() % 2 === 0}>
            <text
              x={g().x(k() + 0.5)}
              y={g().yBase + 16}
              text-anchor="middle"
              class="fill-muted-foreground font-mono text-[11.5px]"
            >
              {t}
            </text>
          </Show>
        )}
      </For>
      <Show when={props.foto().cuentas}>
        {(c) => (
          <For each={c()}>
            {(t, fila) => (
              <Show when={t}>
                <text
                  x={g().ancho - 2}
                  y={g().y(fila()) + g().h / 2}
                  text-anchor="end"
                  dominant-baseline="central"
                  class="fill-muted-foreground font-mono text-[11.5px]"
                >
                  {t}
                </text>
              </Show>
            )}
          </For>
        )}
      </Show>
      <Show when={props.foto().pie}>
        <text
          x={g().ancho / 2}
          y={g().yPie}
          text-anchor="middle"
          dominant-baseline="central"
          class="fill-foreground font-mono text-[17px] font-semibold"
        >
          {props.foto().pie}
        </text>
      </Show>
      <Show when={props.foto().plano}>
        {(celdas) => (
          <g>
            <text
              x={g().celdaPlano / 2 + 2}
              y={g().yPlano + 22}
              text-anchor="middle"
              class="fill-muted-foreground font-mono text-[14px]"
            >
              ·
            </text>
            <For each={celdas()}>
              {(c) => {
                const p = () => planoCelda(c);
                return (
                  <CeldaFija
                    x={p().x}
                    y={p().y}
                    w={p().w}
                    h={34}
                    c={c}
                    nombre={String(c.i)}
                  />
                );
              }}
            </For>
          </g>
        )}
      </Show>
      <Show when={props.arrastrar}>
        <rect
          data-arrastre
          x={g().x(0)}
          y={g().y(props.foto().filas - 1)}
          width={g().x(props.foto().n) - g().x(0)}
          height={g().h + 24}
          fill="transparent"
          class="cursor-ew-resize touch-none"
          onPointerDown={(e) => {
            e.currentTarget.setPointerCapture(e.pointerId);
            origen = posicion(e);
            setTirando([origen, origen + 1]);
          }}
          onPointerMove={mover}
          onPointerUp={soltar}
          onPointerCancel={() => {
            origen = undefined;
            setTirando(undefined);
          }}
        />
      </Show>
      <For each={viajes()}>
        {(v, k) => (
          <Viajero
            de={centro(v.de)}
            a={centro(v.a)}
            texto={v.texto}
            retraso={k() * 0.14}
            fin={() => setViajes((l) => l.filter((x) => x.n !== v.n))}
          />
        )}
      </For>
    </svg>
  );
}
