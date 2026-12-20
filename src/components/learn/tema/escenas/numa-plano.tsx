/** @jsxImportSource @solidjs/web */
import { gsap } from "gsap";
import {
  For,
  Show,
  createEffect,
  createMemo,
  onCleanup,
  untrack,
  type Accessor,
} from "solid-js";
import {
  ANCHO_PRECIO,
  NOMBRE_ESTADO,
  SLOTS,
  describir,
  lugarPrecio,
  planoN,
  rutaDe,
  type CeldaF,
  type EscaleraF,
  type FotoN,
  type NucleoF,
  type ParticionF,
  type PlanoN,
  type TiraF,
  type Tono,
  type ViajeF,
  type Xy,
} from "@lib/study/escenas/numa-foto";
import type { Estado } from "@lib/study/escenas/numa";
import { reducido } from "./comun";

const ZOCALOS = [0, 1] as const;
const VELOCIDAD = 0.75;

const trazo = (puntos: readonly Xy[]) =>
  puntos.map((p) => `${p.x},${p.y}`).join(" ");

const borde = (t: Tono) => (t === "mal" ? "stroke-destructive" : "");

function Celda(props: { n: NucleoF; pl: PlanoN }) {
  const c = () => props.pl.nucleo(props.n.id);
  const grande = () => c().h > 100;
  const alto = () => (grande() ? 38 : 26);
  const yChip = () => c().h - alto() - 6;
  const invalida = () => props.n.estado === "I";
  return (
    <g
      transform={`translate(${c().x} ${c().y})`}
      class={[
        "transition-opacity duration-300",
        props.n.tono === "tenue" ? "opacity-55" : "",
      ]}
    >
      <rect
        width={c().w}
        height={c().h}
        rx="9"
        stroke-width={props.n.tono === "normal" ? 1 : 2}
        data-foco={props.n.tono === "foco" ? "" : undefined}
        class={["escena-cubeta", borde(props.n.tono)]}
      />
      <text
        x={c().w / 2}
        y={grande() ? 20 : 16}
        text-anchor="middle"
        class={[
          "fill-muted-foreground",
          grande() ? "text-[13px]" : "text-[12px]",
        ]}
      >
        núcleo {props.n.id}
      </text>
      <Show when={props.n.valor !== undefined}>
        <text
          x={c().w / 2}
          y={grande() ? 60 : 40}
          text-anchor="middle"
          dominant-baseline="central"
          class="fill-current font-mono text-[15px] font-semibold"
        >
          {props.n.valor}
        </text>
      </Show>
      <rect
        x="6"
        y={yChip()}
        width={c().w - 12}
        height={alto()}
        rx="6"
        stroke-width="1"
        stroke-dasharray={invalida() ? "4 3" : undefined}
        class={
          invalida()
            ? "fill-none stroke-destructive"
            : "fill-foreground/8 stroke-border"
        }
      />
      <text
        x="11"
        y={yChip() + alto() / 2}
        dominant-baseline="central"
        class={[
          "fill-muted-foreground",
          grande() ? "text-[12px]" : "text-[11px]",
        ]}
      >
        caché
      </text>
      <Show when={props.n.estado}>
        {(e) => (
          <text
            x={c().w - 11}
            y={yChip() + alto() / 2}
            text-anchor="end"
            dominant-baseline="central"
            class={[
              "font-mono font-bold",
              grande() ? "text-[18px]" : "text-[15px]",
              invalida() ? "fill-destructive" : "fill-current",
            ]}
          >
            {e()}
          </text>
        )}
      </Show>
    </g>
  );
}

function Memoria(props: { z: number; foto: FotoN; pl: PlanoN }) {
  const b = () => props.pl.banco(props.z);
  const paginas = () =>
    props.foto.paginas
      .filter((p) => p.zocalo === props.z)
      .sort((a, c) => a.id - c.id);
  const huecos = Array.from({ length: SLOTS }, (_, i) => i);
  return (
    <g>
      <text x={b().x} y={b().y - 9} class="fill-muted-foreground text-[12px]">
        memoria del zócalo {props.z}
      </text>
      <For each={huecos}>
        {(i) => {
          const c = () => props.pl.slot(props.z, i);
          return (
            <rect
              x={c().x}
              y={c().y}
              width={c().w}
              height={c().h}
              rx="5"
              fill="none"
              stroke-width="1"
              stroke-dasharray="3 3"
              class="stroke-foreground/25"
            />
          );
        }}
      </For>
      <For each={paginas().slice(0, SLOTS)}>
        {(p, i) => {
          const c = () => props.pl.slot(props.z, i());
          return (
            <g class={p.tono === "tenue" ? "opacity-55" : ""}>
              <rect
                x={c().x}
                y={c().y}
                width={c().w}
                height={c().h}
                rx="5"
                stroke-width={p.tono === "foco" ? 2 : 1}
                data-foco={p.tono === "foco" ? "" : undefined}
                class="escena-cubeta"
              />
              <Show when={p.rotulo}>
                <text
                  x={c().x + c().w / 2}
                  y={c().y + c().h / 2}
                  text-anchor="middle"
                  dominant-baseline="central"
                  class="fill-current font-mono text-[13px]"
                >
                  {p.rotulo}
                </text>
              </Show>
            </g>
          );
        }}
      </For>
    </g>
  );
}

function Enlace(props: { foto: FotoN; pl: PlanoN; angosto: boolean }) {
  const a = () => props.pl.enlace[0];
  const b = () => props.pl.enlace[1];
  const uso = () => props.foto.enlace.uso;
  const activo = () => props.foto.enlace.activo;
  const medioX = () => (a().x + b().x) / 2;
  const rotulo = () => {
    const u = uso();
    return u === undefined ? "" : `${Math.round(u * 100)} % ocupado`;
  };
  return (
    <g>
      <line
        x1={a().x}
        y1={a().y}
        x2={b().x}
        y2={b().y}
        stroke-width="6"
        stroke-linecap="round"
        class={[
          "transition-colors duration-300",
          activo() ? "stroke-gold" : "stroke-foreground/30",
        ]}
      />
      <Show
        when={props.angosto}
        fallback={
          <>
            <text
              x={medioX()}
              y={a().y - 14}
              text-anchor="middle"
              class="fill-muted-foreground text-[13px] font-semibold"
            >
              enlace
            </text>
            <text
              x={medioX()}
              y={a().y + 22}
              text-anchor="middle"
              class="fill-muted-foreground text-[12px]"
            >
              {rotulo()}
            </text>
          </>
        }
      >
        <text
          x={a().x - 10}
          y={props.pl.zocalo(0).h + 21}
          text-anchor="end"
          class="fill-muted-foreground text-[12px]"
        >
          enlace{rotulo() ? `: ${rotulo()}` : ""}
        </text>
      </Show>
    </g>
  );
}

function Riel(props: { z: number; pl: PlanoN; angosto: boolean }) {
  const y = () => props.pl.riel(props.z);
  const s = () => props.pl.zocalo(props.z);
  const x1 = () => (props.angosto || props.z === 0 ? s().x + 12 : s().x);
  const x2 = () =>
    props.angosto
      ? props.pl.ancho - 5
      : props.z === 0
        ? s().x + s().w
        : s().x + s().w - 12;
  const nucleos = () => [0, 1, 2, 3].map((k) => k + props.z * 4);
  return (
    <g>
      <line
        x1={x1()}
        x2={x2()}
        y1={y()}
        y2={y()}
        stroke-width="2"
        class="stroke-foreground/25"
      />
      <For each={nucleos()}>
        {(n) => {
          const c = () => props.pl.nucleo(n);
          return (
            <line
              x1={c().x + c().w / 2}
              x2={c().x + c().w / 2}
              y1={c().y + c().h}
              y2={y()}
              stroke-width="2"
              class="stroke-foreground/25"
            />
          );
        }}
      </For>
      <line
        x1={s().x + s().w / 2}
        x2={s().x + s().w / 2}
        y1={y()}
        y2={props.pl.banco(props.z).y - 22}
        stroke-width="2"
        class="stroke-foreground/25"
      />
    </g>
  );
}

function Ficha(props: { v: ViajeF }) {
  return (
    <g data-ficha="" opacity="0" aria-hidden="true">
      <Show
        when={props.v.tipo === "linea"}
        fallback={
          <>
            <circle r="10" class="fill-destructive" />
            <path
              d="M -4 -4 L 4 4 M 4 -4 L -4 4"
              stroke-width="2"
              class="stroke-background"
            />
          </>
        }
      >
        <rect x="-16" y="-8" width="32" height="16" rx="4" class="fill-gold" />
        <path
          d="M -8 -8 V 8 M 0 -8 V 8 M 8 -8 V 8"
          stroke-width="1"
          class="stroke-background/70"
        />
      </Show>
    </g>
  );
}

function Precio(props: { pl: PlanoN; foto: FotoN; v: ViajeF }) {
  const lugar = () =>
    lugarPrecio(props.pl, rutaDe(props.pl, props.foto, props.v));
  const alto = 24;
  return (
    <g transform={`translate(${lugar().x} ${lugar().y})`}>
      <rect
        x={-ANCHO_PRECIO / 2}
        y={-alto / 2}
        width={ANCHO_PRECIO}
        height={alto}
        rx="7"
        stroke-width="1.5"
        class="fill-background stroke-gold"
      />
      <text
        text-anchor="middle"
        dominant-baseline="central"
        class="fill-current font-mono text-[13px] font-semibold"
      >
        {props.v.ciclos} ciclos
      </text>
    </g>
  );
}

export function Plano(props: {
  foto: Accessor<FotoN>;
  angosto: Accessor<boolean>;
  adelante: Accessor<number>;
}) {
  let capa: SVGGElement | undefined;
  const pl = createMemo(() => planoN(props.angosto()));
  const conPrecio = () => {
    const con = props.foto().viajes.filter((v) => v.ciclos !== undefined);
    return con.length === 1 ? con[0] : undefined;
  };

  createEffect(
    () => props.adelante(),
    () => {
      if (!capa || reducido()) return;
      const fichas = capa.querySelectorAll<SVGGElement>("[data-ficha]");
      gsap.killTweensOf(fichas);
      const foto = untrack(() => props.foto());
      const plano = untrack(pl);
      foto.viajes.forEach((v, k) => {
        const el = fichas[k];
        if (!el) return;
        const ruta = rutaDe(plano, foto, v);
        const largo = (a: Xy, b: Xy) => Math.hypot(b.x - a.x, b.y - a.y);
        const total = ruta
          .slice(1)
          .reduce((s, p, i) => s + largo(ruta[i]!, p), 0);
        const t = gsap.timeline();
        t.set(el, { x: ruta[0]!.x, y: ruta[0]!.y, opacity: 1 });
        ruta.slice(1).forEach((p, i) => {
          t.to(el, {
            x: p.x,
            y: p.y,
            duration: (VELOCIDAD * largo(ruta[i]!, p)) / total,
            ease: "none",
          });
        });
        t.to(el, { opacity: 0, duration: 0.2 });
      });
    },
    { defer: true },
  );
  onCleanup(() => {
    if (capa) gsap.killTweensOf(capa.querySelectorAll("[data-ficha]"));
  });

  return (
    <svg
      role="img"
      aria-label={describir(props.foto())}
      viewBox={`-1 -1 ${pl().ancho + 2} ${pl().alto + 2}`}
      class="h-auto w-full text-foreground"
    >
      <For each={ZOCALOS}>
        {(z) => (
          <g>
            <rect
              x={pl().zocalo(z).x}
              y={pl().zocalo(z).y}
              width={pl().zocalo(z).w}
              height={pl().zocalo(z).h}
              rx="14"
              stroke-width="1"
              class="fill-foreground/4 stroke-border"
            />
            <text
              x={pl().zocalo(z).x + 12}
              y={pl().zocalo(z).y + 20}
              class="fill-current text-[13px] font-semibold"
            >
              zócalo {z}
            </text>
            <Riel z={z} pl={pl()} angosto={props.angosto()} />
          </g>
        )}
      </For>
      <Enlace foto={props.foto()} pl={pl()} angosto={props.angosto()} />
      <For each={ZOCALOS}>
        {(z) => <Memoria z={z} foto={props.foto()} pl={pl()} />}
      </For>
      <For each={props.foto().viajes}>
        {(v) => (
          <polyline
            points={trazo(rutaDe(pl(), props.foto(), v))}
            fill="none"
            stroke-width="2.5"
            stroke-linejoin="round"
            stroke-dasharray={v.tipo === "aviso" ? "2 5" : "7 5"}
            class={v.tipo === "aviso" ? "stroke-destructive" : "stroke-gold"}
          />
        )}
      </For>
      <For each={props.foto().nucleos}>{(n) => <Celda n={n} pl={pl()} />}</For>
      <Show when={conPrecio()} keyed>
        {(v) => <Precio pl={pl()} foto={props.foto()} v={v} />}
      </Show>
      <g ref={capa}>
        <For each={props.foto().viajes}>{(v) => <Ficha v={v} />}</For>
      </g>
    </svg>
  );
}

const LEYENDA: readonly Estado[] = ["M", "E", "S", "I"];

const DICE: Record<Estado, string> = {
  M: "solo mía, ya cambiada",
  E: "solo mía, sin cambiar",
  S: "copias iguales",
  I: "ya no vale",
};

export function Leyenda() {
  return (
    <dl class="m-0 grid grid-cols-2 gap-x-3 gap-y-0.5 type-caption text-muted-foreground sm:grid-cols-4">
      <For each={LEYENDA}>
        {(e) => (
          <div class="flex items-baseline gap-1.5">
            <dt class="font-mono font-bold text-foreground">{e}</dt>
            <dd class="m-0">
              {NOMBRE_ESTADO[e]}: {DICE[e]}
            </dd>
          </div>
        )}
      </For>
    </dl>
  );
}

const BYTES = 8;

export function Tira(props: { tira: TiraF; angosto: boolean }) {
  const ancho = () => (props.angosto ? 340 : 640);
  const w = () => ancho() / BYTES;
  const alto = 34;
  const paso = 56;
  const nombre = (c: CeldaF) =>
    c.texto === "·" ? "relleno" : c.texto ? c.texto : "libre";
  return (
    <svg
      role="img"
      aria-label={props.tira.lineas
        .map(
          (l, k) => `Línea ${k + 1}, de 64 bytes: ${l.map(nombre).join(", ")}.`,
        )
        .join(" ")}
      viewBox={`-1 0 ${ancho() + 2} ${props.tira.lineas.length * paso}`}
      class="mx-auto h-auto w-full max-w-2xl text-foreground"
    >
      <For each={props.tira.lineas}>
        {(linea, k) => (
          <g transform={`translate(0 ${k() * paso})`}>
            <text x="0" y="13" class="fill-muted-foreground text-[12px]">
              {props.tira.lineas.length > 1
                ? `línea ${k() + 1}, 64 bytes`
                : "una línea de caché, 64 bytes"}
            </text>
            <For each={linea}>
              {(c, i) => (
                <g transform={`translate(${i() * w()} 20)`}>
                  <rect
                    x="1"
                    width={w() - 2}
                    height={alto}
                    rx="5"
                    stroke-width={c.tono === "foco" ? 2 : 1}
                    data-foco={c.tono === "foco" ? "" : undefined}
                    class={[
                      "escena-cubeta",
                      c.tono === "tenue" ? "opacity-50" : "",
                    ]}
                  />
                  <text
                    x={w() / 2}
                    y={alto / 2}
                    text-anchor="middle"
                    dominant-baseline="central"
                    class="fill-current font-mono text-[14px] font-semibold"
                  >
                    {c.texto === "·" ? "" : c.texto}
                  </text>
                </g>
              )}
            </For>
          </g>
        )}
      </For>
    </svg>
  );
}

export function Escalera(props: { e: EscaleraF }) {
  return (
    <ol class="m-0 flex list-none flex-col gap-2 p-0">
      <For each={props.e.preguntas}>
        {([pregunta, accion], k) => (
          <li
            data-activa={k() === props.e.foco ? "" : undefined}
            class={[
              "escena-estacion grid gap-x-3 gap-y-0.5 rounded-2xl px-3 py-3 sm:min-h-16 sm:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] sm:items-center",
              k() > props.e.hasta ? "opacity-55" : "",
            ]}
          >
            <span class="type-body-sm font-semibold">
              {k() + 1}. {pregunta}
            </span>
            <span class="type-body-sm text-muted-foreground">
              <Show when={k() <= props.e.hasta}>{accion}</Show>
            </span>
          </li>
        )}
      </For>
    </ol>
  );
}

export function Particiones(props: { lista: readonly ParticionF[] }) {
  return (
    <ul class="m-0 grid list-none grid-cols-2 gap-1.5 p-0 sm:grid-cols-4 sm:gap-2">
      <For each={props.lista}>
        {(p) => (
          <li
            data-activa={p.tono === "foco" ? "" : undefined}
            class={[
              "escena-estacion flex min-h-20 min-w-0 flex-col gap-1 rounded-2xl px-2.5 py-2",
              p.tono === "tenue" ? "opacity-55" : "",
            ]}
          >
            <span class="type-caption text-muted-foreground">
              partición {p.id}, núcleo {p.nucleo}
            </span>
            <span class="flex flex-wrap gap-x-2 font-mono text-sm font-semibold">
              <For each={p.claves}>
                {(k) => (
                  <span class={k === p.nueva ? "text-gold-text" : ""}>{k}</span>
                )}
              </For>
              <Show when={p.claves.length === 0}>
                <span class="font-normal text-muted-foreground">vacía</span>
              </Show>
            </span>
          </li>
        )}
      </For>
    </ul>
  );
}
