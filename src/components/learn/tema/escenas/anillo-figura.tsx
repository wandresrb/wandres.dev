/** @jsxImportSource @solidjs/web */
import { gsap } from "gsap";
import {
  For,
  Show,
  createEffect,
  createMemo,
  createSignal,
  onCleanup,
} from "solid-js";
import type { PasoAnillo, Valor } from "@lib/study/escenas/buffer-y-deque";
import { reducido } from "./comun";
import { Ficha, Marca, Rotulo } from "./piezas-pila-cola";

interface Geo {
  A: number;
  R: number;
  H: number;
  cw: number;
  ch: number;
  arriba: number;
  fuente: number;
}

const geometria = (angosto: boolean): Geo =>
  angosto
    ? { A: 360, R: 88, H: 52, cw: 36, ch: 52, arriba: 60, fuente: 14 }
    : { A: 760, R: 112, H: 56, cw: 78, ch: 56, arriba: 62, fuente: 18 };

const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

const lineaY = (g: Geo, conAnillo: boolean) =>
  conAnillo ? g.arriba + 2 * g.R + g.H / 2 + 62 : 40;

const inicioLinea = (g: Geo, n: number) => (g.A - n * g.cw) / 2;

function sector(g: Geo, y: number, n: number, k: number, t: number) {
  const curva = Math.max(t, 0.002);
  const largo = lerp(n * g.cw, 2 * Math.PI * g.R, curva);
  const grueso = lerp(g.ch, g.H, curva);
  const giro = 2 * Math.PI * curva;
  const radio = largo / giro;
  const alto = lerp(y + g.ch / 2, g.arriba, curva);
  const cx = g.A / 2;
  const cy = alto + radio;
  const hueco = 0.03;
  const angulo = (s: number) => (s / n - 0.5) * giro;
  const punto = (a: number, r: number) =>
    [cx + r * Math.sin(a), cy - r * Math.cos(a)] as const;
  const a0 = angulo(k + hueco);
  const a1 = angulo(k + 1 - hueco);
  const fuera = radio + grueso / 2;
  const dentro = radio - grueso / 2;
  const [x0, y0] = punto(a0, fuera);
  const [x1, y1] = punto(a1, fuera);
  const [x2, y2] = punto(a1, dentro);
  const [x3, y3] = punto(a0, dentro);
  const medio = angulo(k + 0.5);
  const [vx, vy] = punto(medio, radio + grueso * 0.1);
  const [ix, iy] = punto(medio, dentro + 10);
  return {
    d: `M${x0} ${y0} A${fuera} ${fuera} 0 0 1 ${x1} ${y1} L${x2} ${y2} A${dentro} ${dentro} 0 0 0 ${x3} ${y3} Z`,
    vx,
    vy,
    ix,
    iy,
  };
}

function Texto(props: {
  x: () => number;
  y: () => number;
  valor: () => Valor | null;
  tam: number;
}) {
  let el: SVGTextElement | undefined;
  const [ultimo, setUltimo] = createSignal("");
  createEffect(
    () => props.valor(),
    (v, antes) => {
      if (!el || v === antes) return;
      gsap.killTweensOf(el);
      if (v !== null) {
        setUltimo(String(v));
        if (antes === undefined || reducido())
          gsap.set(el, { opacity: 1, scale: 1 });
        else
          gsap.fromTo(
            el,
            { opacity: 0, scale: 0.4 },
            {
              opacity: 1,
              scale: 1,
              duration: 0.4,
              ease: "back.out(2)",
              svgOrigin: "0 0",
            },
          );
      } else if (!antes || reducido()) gsap.set(el, { opacity: 0 });
      else
        gsap.to(el, {
          opacity: 0,
          scale: 1.5,
          duration: 0.35,
          svgOrigin: "0 0",
        });
    },
  );
  onCleanup(() => gsap.killTweensOf(el ?? []));
  return (
    <g transform={`translate(${props.x()} ${props.y()})`}>
      <text
        ref={el}
        opacity="0"
        text-anchor="middle"
        dominant-baseline="central"
        font-size={String(props.tam)}
        class="pointer-events-none fill-foreground font-mono font-semibold"
      >
        {ultimo()}
      </text>
    </g>
  );
}

const PILL = 20;

function MarcaGiro(props: {
  g: Geo;
  nombre: string;
  ancho: number;
  n: () => number;
  k: () => number | null;
  dentro?: boolean;
  t: () => number;
}) {
  const angulo = (k: number) => ((k + 0.5) / props.n() - 0.5) * 2 * Math.PI;
  const valida = () => {
    const k = props.k();
    return k !== null && k >= 0 && k < props.n();
  };
  const [a, setA] = createSignal(0);
  const giro = { a: 0 };
  createEffect(
    () => {
      const k = props.k();
      return { k, n: props.n(), meta: k === null ? 0 : angulo(k) };
    },
    ({ k, n, meta }, antes) => {
      if (k === null || k < 0 || k >= n) return;
      const destino =
        meta + 2 * Math.PI * Math.round((giro.a - meta) / (2 * Math.PI));
      gsap.killTweensOf(giro);
      if (!antes || reducido()) {
        giro.a = destino;
        setA(destino);
        return;
      }
      gsap.to(giro, {
        a: destino,
        duration: 0.6,
        ease: "power2.inOut",
        onUpdate: () => setA(giro.a),
      });
    },
  );
  onCleanup(() => gsap.killTweensOf(giro));

  const g = () => props.g;
  const lugar = () => {
    const s = Math.sin(a());
    const c = Math.cos(a());
    const apoyo = (Math.abs(s) * props.ancho) / 2 + (Math.abs(c) * PILL) / 2;
    const borde = props.dentro ? g().R - g().H / 2 : g().R + g().H / 2;
    const signo = props.dentro ? -1 : 1;
    const r = borde + signo * (11 + apoyo);
    const cx = g().A / 2;
    const cy = g().arriba + g().R;
    const punto = (q: number, lado = 0) =>
      `${cx + q * s + lado * c},${cy - q * c + lado * s}`;
    return {
      x: cx + r * s,
      y: cy - r * c,
      punta: `${punto(borde + signo * 3)} ${punto(borde + signo * 11, 5)} ${punto(borde + signo * 11, -5)}`,
    };
  };
  const opacidad = () =>
    valida() ? Math.max(0, (props.t() - 0.85) / 0.15) : 0;
  return (
    <g opacity={opacidad()} aria-hidden="true">
      <polygon
        points={lugar().punta}
        class={props.dentro ? "fill-muted-foreground" : "fill-foreground"}
      />
      <rect
        x={lugar().x - props.ancho / 2}
        y={lugar().y - PILL / 2}
        width={props.ancho}
        height={PILL}
        rx="6"
        class={
          props.dentro
            ? "fill-background stroke-muted-foreground"
            : "fill-foreground"
        }
      />
      <text
        x={lugar().x}
        y={lugar().y}
        text-anchor="middle"
        dominant-baseline="central"
        class={[
          "font-mono text-[13px] font-semibold",
          props.dentro ? "fill-foreground" : "fill-background",
        ]}
      >
        {props.nombre}
      </text>
    </g>
  );
}

function Fila(props: {
  g: Geo;
  x0: number;
  y: number;
  celdas: () => readonly (Valor | null)[];
  foco: (k: number) => boolean;
  reservada?: () => number | undefined;
}) {
  const indices = createMemo(() => props.celdas().map((_, k) => k));
  return (
    <For each={indices()}>
      {(k) => {
        const v = () => props.celdas()[k] ?? null;
        const x = () => props.x0 + k * props.g.cw;
        return (
          <g>
            <rect
              x={x() + 2}
              y={props.y}
              width={props.g.cw - 4}
              height={props.g.ch}
              rx="8"
              stroke-width="1.5"
              data-foco={props.foco(k) ? "" : undefined}
              stroke-dasharray={
                v() === null && !props.foco(k) ? "4 4" : undefined
              }
              class={[
                "transition-colors duration-200",
                props.reservada?.() === k
                  ? "fill-muted stroke-muted-foreground"
                  : v() === null && !props.foco(k)
                    ? "fill-none stroke-border"
                    : "escena-cubeta",
              ]}
            />
            <Texto
              x={() => x() + props.g.cw / 2}
              y={() => props.y + props.g.ch / 2 - 5}
              valor={v}
              tam={props.g.fuente}
            />
            <text
              x={x() + props.g.cw / 2}
              y={props.y + props.g.ch - 9}
              text-anchor="middle"
              class="fill-muted-foreground font-mono text-[11px]"
            >
              {k}
            </text>
          </g>
        );
      }}
    </For>
  );
}

function Fantasma(props: { g: Geo; x0: number; y: number; k: number }) {
  const x = () => Math.max(2, props.x0 + props.k * props.g.cw + 2);
  const ancho = () =>
    Math.min(
      props.g.A - 2 - x(),
      props.g.cw - 4,
      props.x0 + props.k * props.g.cw + props.g.cw - 6,
    );
  return (
    <g>
      <rect
        x={x()}
        y={props.y}
        width={ancho()}
        height={props.g.ch}
        rx="8"
        stroke-width="1.5"
        stroke-dasharray="4 4"
        class="fill-destructive/10 stroke-destructive"
      />
      <text
        x={x() + ancho() / 2}
        y={props.y + props.g.ch / 2}
        text-anchor="middle"
        dominant-baseline="central"
        class="fill-destructive font-mono text-[15px] font-semibold"
      >
        ?
      </text>
    </g>
  );
}

export function Figura(props: {
  paso: () => PasoAnillo;
  angosto: () => boolean;
  conAnillo: boolean;
  ocultarFin: () => boolean;
  oculto: () => boolean;
  tocable: () => boolean;
  tocar: (celda: number) => void;
  etiqueta: () => string;
}) {
  const g = createMemo(() => geometria(props.angosto()));
  const foto = () => props.paso().foto;
  const crece = () => props.paso().crece;
  const n = () => foto().c;

  const [t, setT] = createSignal(props.paso().forma === "anillo" ? 1 : 0);
  const doblez = { t: t() };
  createEffect(
    () => props.paso().forma,
    (forma) => {
      const meta = forma === "anillo" ? 1 : 0;
      gsap.killTweensOf(doblez);
      if (reducido()) {
        doblez.t = meta;
        setT(meta);
        return;
      }
      gsap.to(doblez, {
        t: meta,
        duration: 1.3,
        ease: "power2.inOut",
        onUpdate: () => setT(doblez.t),
      });
    },
    { defer: true },
  );
  onCleanup(() => gsap.killTweensOf(doblez));

  const y = () => lineaY(g(), props.conAnillo);
  const yNuevo = () => y() + g().ch + 58;
  const alto = () => (crece() ? yNuevo() + g().ch + 8 : y() + g().ch + 54);
  const x0 = () => (crece() ? inicioLinea(g(), 8) : inicioLinea(g(), n()));

  const enFoco = (k: number) =>
    (props.paso().foco ?? []).includes(k) && !props.oculto();
  const indices = createMemo(() => Array.from({ length: n() }, (_, k) => k));
  const nombre = () => props.paso().nombreMarca ?? "inicio";
  const inicio = () => foto().inicio;
  const fin = () => (props.ocultarFin() || crece() ? null : foto().fin);

  const centro = (k: number | null) =>
    k === null ? undefined : x0() + (k + 0.5) * g().cw;
  const encima = () => {
    const c = centro(inicio());
    const ancho = nombre().length * 8.6 + 8;
    return c === undefined
      ? undefined
      : {
          x: Math.min(g().A - ancho, Math.max(0, c - ancho / 2)),
          y: y() - 27,
        };
  };
  const debajo = () => {
    const c = centro(fin());
    return c === undefined
      ? undefined
      : { x: Math.min(g().A - 34, Math.max(0, c - 17)), y: y() + g().ch + 7 };
  };
  const fueraDe = (k: number | null) =>
    k !== null && (k < 0 || k >= n()) ? k : undefined;

  return (
    <svg
      role="group"
      aria-label={props.etiqueta()}
      viewBox={`0 0 ${g().A} ${alto()}`}
      class="h-auto w-full text-foreground"
    >
      <Show when={props.conAnillo && t() > 0.5}>
        <Rotulo x={4} y={16} texto="Lo que imaginas" />
      </Show>

      <Show when={!crece()}>
        <Fila
          g={g()}
          x0={x0()}
          y={y()}
          celdas={() =>
            props.oculto() ? foto().celdas.map(() => "?") : foto().celdas
          }
          foco={enFoco}
          reservada={() => props.paso().reservada}
        />
        <Rotulo
          x={inicioLinea(g(), 8) + 2}
          y={y() + g().ch + 48}
          texto="En memoria: las mismas celdas, seguidas"
        />
      </Show>

      <Show when={crece()}>
        {(c) => (
          <>
            <Rotulo
              x={x0() + 2}
              y={y() - 34}
              texto={`Bloque viejo: ${c().vieja.length} celdas`}
            />
            <Fila
              g={g()}
              x0={x0()}
              y={y()}
              celdas={() => c().vieja}
              foco={enFoco}
            />
            <Rotulo
              x={x0() + 2}
              y={yNuevo() - 8}
              texto={`Bloque nuevo: ${c().nuevo.length} celdas`}
            />
            <For each={Array.from({ length: c().nuevo.length }, (_, k) => k)}>
              {(k) => (
                <rect
                  x={x0() + k * g().cw + 2}
                  y={yNuevo()}
                  width={g().cw - 4}
                  height={g().ch}
                  rx="8"
                  stroke-width="1.5"
                  stroke-dasharray="4 4"
                  class="fill-none stroke-border"
                />
              )}
            </For>
          </>
        )}
      </Show>

      <For each={[0, 1, 2, 3, 4, 5, 6, 7]}>
        {(k) => {
          const v = () => crece()?.nuevo[k] ?? null;
          const puesto = (columna: number, fila: number) => ({
            x: x0() + columna * g().cw + 3,
            y: fila + 3,
            w: g().cw - 6,
            h: g().ch - 6,
          });
          return (
            <Ficha
              lugar={() => (v() === null ? undefined : puesto(k, yNuevo()))}
              nace={() => {
                const o = crece()?.origen[k] ?? 0;
                return puesto(o, y());
              }}
              texto={() => String(v() ?? "")}
              foco={() => false}
              elegible={() => false}
              tocar={() => undefined}
              etiqueta={() => `Celda nueva ${k}`}
            />
          );
        }}
      </For>

      <Show when={fueraDe(inicio()) !== undefined}>
        <Fantasma g={g()} x0={x0()} y={y()} k={inicio()!} />
      </Show>
      <Show when={fueraDe(foto().fin) !== undefined && !props.ocultarFin()}>
        <Fantasma g={g()} x0={x0()} y={y()} k={foto().fin!} />
      </Show>

      <Show when={props.conAnillo && t() > 0}>
        <For each={indices()}>
          {(k) => {
            const s = () => sector(g(), y(), n(), k, t());
            const v = () => {
              if (props.oculto()) return "?";
              return foto().celdas[k] ?? null;
            };
            const elegir = () => {
              if (props.tocable()) props.tocar(k);
            };
            const vacia = () => v() === null && !enFoco(k);
            return (
              <g>
                <path
                  d={s().d}
                  role={props.tocable() ? "button" : undefined}
                  tabindex={props.tocable() ? 0 : undefined}
                  aria-label={props.tocable() ? `Celda ${k}` : undefined}
                  data-foco={enFoco(k) ? "" : undefined}
                  data-elegible={props.tocable() ? "" : undefined}
                  stroke-width="1.5"
                  stroke-linejoin="round"
                  stroke-dasharray={vacia() ? "4 4" : undefined}
                  class={[
                    "transition-colors duration-200",
                    props.paso().reservada === k
                      ? "fill-muted stroke-muted-foreground"
                      : vacia()
                        ? props.tocable()
                          ? "escena-cubeta fill-transparent"
                          : "fill-card stroke-border"
                        : "escena-cubeta",
                    { "cursor-pointer focus-ring": props.tocable() },
                  ]}
                  onClick={elegir}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault();
                      elegir();
                    }
                  }}
                />
                <Texto x={() => s().vx} y={() => s().vy} valor={v} tam={18} />
                <text
                  x={s().ix}
                  y={s().iy}
                  text-anchor="middle"
                  dominant-baseline="central"
                  class="pointer-events-none fill-muted-foreground font-mono text-[11px]"
                >
                  {k}
                </text>
              </g>
            );
          }}
        </For>
        <MarcaGiro
          g={g()}
          nombre={nombre()}
          ancho={nombre().length * 8.6 + 8}
          n={n}
          k={inicio}
          t={t}
        />
        <MarcaGiro g={g()} nombre="fin" ancho={34} n={n} k={fin} t={t} dentro />
      </Show>

      <Marca
        nombre={nombre()}
        ancho={nombre().length * 8.6 + 8}
        destino={encima}
      />
      <Show when={Boolean(debajo())}>
        <Marca nombre="fin" ancho={34} abajo destino={debajo} />
      </Show>
    </svg>
  );
}
