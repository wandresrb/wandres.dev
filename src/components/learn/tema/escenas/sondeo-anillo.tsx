/** @jsxImportSource @solidjs/web */
import { styled } from "@ui/solid/style";
import { gsap } from "gsap";
import {
  For,
  Show,
  createEffect,
  createMemo,
  createSignal,
  onCleanup,
  onSettled,
} from "solid-js";
import {
  atraccion,
  racimos,
  type CeldaFoto,
  type Foto,
} from "@lib/study/escenas/sondeo";
import type {
  PasoSondeo,
  TiraMemoria,
} from "@lib/study/escenas/sondeo-guiones";
import { reducido } from "./comun";

const TAU = Math.PI * 2;
const ALTO_FICHA = 34;

interface Medidas {
  ancho: number;
  alto: number;
  exterior: number;
  interior: number;
}

const medidas = (angosto: boolean): Medidas =>
  angosto
    ? { ancho: 340, alto: 340, exterior: 150, interior: 98 }
    : { ancho: 760, alto: 452, exterior: 198, interior: 128 };

const angulo = (i: number, m: number) => -Math.PI / 2 + (TAU * i) / m;
const punto = (r: number, a: number) =>
  `${(r * Math.cos(a)).toFixed(2)} ${(r * Math.sin(a)).toFixed(2)}`;

function sector(i: number, m: number, r0: number, r1: number) {
  const centro = angulo(i, m);
  const medio = Math.PI / m - (m > 16 ? 0.012 : 0.022);
  const a0 = centro - medio;
  const a1 = centro + medio;
  return [
    `M ${punto(r1, a0)}`,
    `A ${r1} ${r1} 0 0 1 ${punto(r1, a1)}`,
    `L ${punto(r0, a1)}`,
    `A ${r0} ${r0} 0 0 0 ${punto(r0, a0)}`,
    "Z",
  ].join(" ");
}

function arco(inicio: number, largo: number, m: number, r: number) {
  const a0 = angulo(inicio, m) - Math.PI / m + 0.05;
  const a1 = angulo(inicio + largo - 1, m) + Math.PI / m - 0.05;
  if (largo >= m)
    return `M ${punto(r, 0)} A ${r} ${r} 0 1 1 ${punto(r, Math.PI)} A ${r} ${r} 0 1 1 ${punto(r, 0)}`;
  const grande = a1 - a0 > Math.PI ? 1 : 0;
  return `M ${punto(r, a0)} A ${r} ${r} 0 ${grande} 1 ${punto(r, a1)}`;
}

interface Destino {
  a: number;
  r: number;
  w: number;
}

type Tono = "normal" | "cursor" | "nueva" | "alerta" | "viajera";

const TONOS: Record<Tono, string> = {
  normal: "fill-card stroke-border",
  cursor: "fill-gold/30 stroke-gold",
  nueva: "fill-gold/20 stroke-gold",
  alerta: "fill-destructive/15 stroke-destructive",
  viajera: "fill-gold stroke-gold",
};

function Ficha(props: {
  destino: () => Destino | undefined;
  rotulo: () => string;
  tono: () => Tono;
  letra: () => number;
}) {
  let el: SVGGElement | undefined;
  const pos = { a: 0, r: 0 };
  const aplicar = () =>
    el?.setAttribute(
      "transform",
      `translate(${(pos.r * Math.cos(pos.a)).toFixed(2)} ${(pos.r * Math.sin(pos.a)).toFixed(2)})`,
    );
  createEffect(
    () => props.destino(),
    (d, antes) => {
      if (!el || !d) return;
      gsap.killTweensOf(pos);
      if (!antes) {
        pos.a = d.a;
        pos.r = d.r;
        aplicar();
        if (!reducido()) {
          pos.r = d.r - 36;
          aplicar();
          gsap.to(pos, {
            r: d.r,
            duration: 0.4,
            ease: "power3.out",
            onUpdate: aplicar,
          });
          gsap.fromTo(el, { opacity: 0 }, { opacity: 1, duration: 0.3 });
        }
        return;
      }
      const giro = ((d.a - pos.a + Math.PI * 3) % TAU) - Math.PI;
      if (reducido()) {
        pos.a += giro;
        pos.r = d.r;
        aplicar();
        return;
      }
      gsap.to(pos, {
        a: pos.a + giro,
        r: d.r,
        duration: 0.55,
        ease: "power2.inOut",
        onUpdate: aplicar,
      });
    },
  );
  onCleanup(() => gsap.killTweensOf(pos));
  const w = () => props.destino()?.w ?? 40;
  return (
    <g ref={el} class="pointer-events-none">
      <rect
        x={-w() / 2}
        y={-ALTO_FICHA / 2}
        width={w()}
        height={ALTO_FICHA}
        rx="8"
        stroke-width="1.5"
        stroke-dasharray={props.tono() === "alerta" ? "4 3" : undefined}
        class={`transition-colors duration-200 ${TONOS[props.tono()]}`}
      />
      <text
        text-anchor="middle"
        dominant-baseline="central"
        font-size={String(props.letra())}
        class={[
          "font-mono font-semibold",
          props.tono() === "viajera" ? "fill-background" : "fill-current",
        ]}
      >
        {props.rotulo()}
      </text>
    </g>
  );
}

function describir(i: number, c: CeldaFoto) {
  if (c.estado === "vacia") return `Cubeta ${i}, vacía`;
  if (c.estado === "lapida") return `Cubeta ${i}, lápida`;
  return `Cubeta ${i}, clave ${c.rotulo}${c.fuera ? ", inalcanzable" : ""}${c.repetida ? ", duplicada" : ""}`;
}

export function Anillo(props: {
  paso: () => PasoSondeo;
  angosto: () => boolean;
  tocar?: ((cubeta: number) => void) | undefined;
  bajo?: boolean;
}) {
  const foto = (): Foto => props.paso().foto!;
  const g = createMemo(() => medidas(props.angosto()));
  const m = () => foto().m;
  const indices = createMemo(() => Array.from({ length: m() }, (_, i) => i));
  const radio = () => (g().exterior + g().interior) / 2;
  const anchoFicha = () =>
    Math.min(((TAU * radio()) / m()) * 0.86, props.angosto() ? 78 : 92);
  const anchoDe = (rotulo: string) =>
    Math.min(anchoFicha(), Math.max(34, rotulo.length * 10 + 16));
  const letra = (rotulo: string) =>
    Math.max(
      10,
      Math.min(
        m() > 13 ? 14 : 16,
        (anchoDe(rotulo) - 6) / (Math.max(1, rotulo.length) * 0.62),
      ),
    );

  const ubicadas = createMemo(() => {
    const mapa = new Map<number, { i: number; c: CeldaFoto }>();
    foto().celdas.forEach((c, i) => {
      if (c.id !== undefined) mapa.set(c.id, { i, c });
    });
    return mapa;
  });
  const ids = createMemo(() => [...ubicadas().keys()]);

  const atrae = createMemo(() =>
    props.paso().verRacimos && !props.paso().sinAtraccion
      ? atraccion(foto())
      : [],
  );
  const mayorAtrae = () => Math.max(0, ...atrae());
  const tramos = createMemo(() =>
    props.paso().verRacimos ? racimos(foto()).filter((r) => r.largo > 0) : [],
  );
  const mayorTramo = () => Math.max(0, ...tramos().map((r) => r.largo));

  const tonoDe = (id: number): Tono => {
    const p = props.paso();
    const u = ubicadas().get(id);
    if (!u) return "normal";
    if (u.c.fuera || u.c.repetida) return "alerta";
    if (p.nueva === id) return "nueva";
    if (p.cursor === u.i) return "cursor";
    return "normal";
  };

  const cuerda = createMemo(() => {
    const ruta = props.paso().ruta;
    if (!ruta || ruta.length < 2) return "";
    const r = g().interior - 4;
    return ruta
      .map((c, k) => `${k ? "L" : "M"} ${punto(r, angulo(c, m()))}`)
      .join(" ");
  });

  const perdidas = createMemo(() =>
    foto().celdas.flatMap((c, i) =>
      c.fuera && c.hogar !== undefined && c.hogar !== i
        ? [{ i, hogar: c.hogar }]
        : [],
    ),
  );

  const viajera = () => {
    const p = props.paso();
    const llego =
      p.nueva !== undefined || p.fase === "encuentra" || p.fase === "reemplaza";
    const sinSitio = p.cursor === undefined && p.hogar === undefined;
    return !p.clave || llego || sinSitio ? undefined : p.clave;
  };
  const destinoViajera = (): Destino | undefined => {
    const p = props.paso();
    const c = p.cursor ?? p.hogar;
    if (c === undefined) return undefined;
    return {
      a: angulo(c, m()),
      r: g().interior - 32,
      w: Math.max(40, Math.min(92, (p.clave?.length ?? 2) * 11 + 12)),
    };
  };

  const centro = () => {
    const p = props.paso();
    if (p.verRacimos) return { valor: mayorTramo(), nombre: "racimo mayor" };
    if (p.marcadas)
      return { valor: p.marcadas.length, nombre: "cubetas miradas" };
    if (p.ruta)
      return {
        valor: p.ruta.length,
        nombre: p.ruta.length === 1 ? "sondeo" : "sondeos",
      };
    return { valor: foto().vivas, nombre: "claves vivas" };
  };

  const etiqueta = () =>
    `Tabla en anillo de ${m()} cubetas, con ${foto().vivas} claves y ${foto().lapidas} lápidas.`;

  return (
    <svg
      role="group"
      aria-label={etiqueta()}
      viewBox={`0 0 ${g().ancho} ${g().alto}`}
      class={[
        "mx-auto h-auto w-full text-foreground",
        props.bajo ? "max-h-[38dvh]" : "max-h-[60dvh]",
      ]}
    >
      <g transform={`translate(${g().ancho / 2} ${g().alto / 2})`}>
        <For each={indices()}>
          {(i) => {
            const c = () => foto().celdas[i];
            const clicable = () => Boolean(props.tocar);
            const elegir = () => props.tocar?.(i);
            const enCursor = () => props.paso().cursor === i;
            const texto = () => {
              const a = angulo(i, m());
              const r = g().exterior + (props.angosto() ? 11 : 15);
              return { x: r * Math.cos(a), y: r * Math.sin(a) };
            };
            const centroCelda = () => {
              const a = angulo(i, m());
              return { x: radio() * Math.cos(a), y: radio() * Math.sin(a) };
            };
            return (
              <Show when={c()}>
                <g
                  role={clicable() ? "button" : "img"}
                  tabindex={clicable() ? 0 : undefined}
                  aria-label={describir(i, c()!)}
                  onClick={elegir}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault();
                      elegir();
                    }
                  }}
                  class={clicable() ? "cursor-pointer focus-ring" : undefined}
                >
                  <path
                    d={sector(i, m(), g().interior, g().exterior)}
                    stroke-width={enCursor() ? 2.5 : 1.5}
                    stroke-linejoin="round"
                    stroke-dasharray={
                      c()!.estado === "lapida" ? "5 4" : undefined
                    }
                    data-foco={enCursor() ? "" : undefined}
                    data-elegible={
                      clicable() || props.paso().marcadas?.includes(i)
                        ? ""
                        : undefined
                    }
                    class="escena-cubeta transition-colors duration-200"
                  />
                  <Show when={c()!.estado === "lapida"}>
                    <text
                      x={centroCelda().x}
                      y={centroCelda().y}
                      text-anchor="middle"
                      dominant-baseline="central"
                      font-size={m() > 16 ? "15" : "22"}
                      class="fill-muted-foreground font-semibold"
                    >
                      ✝
                    </text>
                  </Show>
                  <Show
                    when={
                      c()!.estado === "vacia" &&
                      props.paso().verRacimos &&
                      atrae()[i]
                    }
                  >
                    <text
                      x={centroCelda().x}
                      y={centroCelda().y}
                      text-anchor="middle"
                      dominant-baseline="central"
                      font-size={m() > 16 ? "13" : "19"}
                      class={[
                        "font-mono font-semibold",
                        !props.tocar && atrae()[i] === mayorAtrae()
                          ? "fill-gold-text"
                          : "fill-muted-foreground",
                      ]}
                    >
                      {props.tocar ? "" : `+${atrae()[i]}`}
                    </text>
                  </Show>
                  <text
                    x={texto().x}
                    y={texto().y}
                    text-anchor="middle"
                    dominant-baseline="central"
                    font-size={m() > 16 ? "11" : "13"}
                    class={[
                      "font-mono",
                      enCursor()
                        ? "fill-gold-text font-semibold"
                        : "fill-muted-foreground",
                    ]}
                  >
                    {m() > 32 && i % 2 ? "" : i}
                  </text>
                </g>
              </Show>
            );
          }}
        </For>

        <For each={tramos()}>
          {(t) => (
            <path
              d={arco(t.inicio, t.largo, m(), g().interior - 10)}
              fill="none"
              stroke-width="5"
              stroke-linecap="round"
              class={
                t.largo === mayorTramo() && t.largo > 1
                  ? "stroke-gold"
                  : "stroke-muted-foreground/50"
              }
            />
          )}
        </For>

        <Show when={cuerda()}>
          <path
            d={cuerda()}
            fill="none"
            stroke-width="2"
            stroke-linejoin="round"
            class="stroke-gold/70"
          />
        </Show>

        <For each={perdidas()}>
          {(p) => (
            <path
              d={`M ${punto(g().interior - 2, angulo(p.i, m()))} L ${punto(g().interior - 2, angulo(p.hogar, m()))}`}
              fill="none"
              stroke-width="2"
              stroke-dasharray="5 5"
              class="stroke-destructive"
            />
          )}
        </For>

        <For each={ids()}>
          {(id) => (
            <Ficha
              destino={() => {
                const u = ubicadas().get(id);
                if (!u) return undefined;
                return {
                  a: angulo(u.i, m()),
                  r: radio(),
                  w: anchoDe(u.c.rotulo ?? ""),
                };
              }}
              rotulo={() => ubicadas().get(id)?.c.rotulo ?? ""}
              tono={() => tonoDe(id)}
              letra={() => letra(ubicadas().get(id)?.c.rotulo ?? "")}
            />
          )}
        </For>

        <Show when={viajera()}>
          <Ficha
            destino={destinoViajera}
            rotulo={() => viajera() ?? ""}
            tono={() => "viajera"}
            letra={() => 15}
          />
        </Show>

        <Show when={!viajera() || !props.angosto()}>
          <Show when={cuerda()}>
            <circle r="46" class="fill-card" />
          </Show>
          <text
            y={viajera() ? 14 : -6}
            text-anchor="middle"
            dominant-baseline="central"
            class="fill-current font-mono text-[30px] font-semibold"
          >
            {centro().valor}
          </text>
          <text
            y={viajera() ? 38 : 20}
            text-anchor="middle"
            dominant-baseline="central"
            class="fill-muted-foreground text-[13px]"
          >
            {centro().nombre}
          </text>
        </Show>
      </g>
    </svg>
  );
}

export function BarraCarga(props: { foto: () => Foto; umbral?: number }) {
  const umbral = () => props.umbral ?? 0.7;
  const parte = (n: number) => (n / props.foto().m) * 100;
  const carga = () =>
    (props.foto().vivas + props.foto().lapidas) / props.foto().m;
  return (
    <div class="flex items-center gap-3 type-caption text-muted-foreground">
      <span class="shrink-0">
        {props.foto().vivas} vivas · {props.foto().lapidas} ✝
      </span>
      <div
        role="img"
        aria-label={`Carga: ${(carga() * 100).toFixed(0)} %, contando las lápidas. Límite: ${(umbral() * 100).toFixed(0)} %.`}
        class="progreso-pista relative flex h-2 flex-1 overflow-hidden rounded-full"
      >
        <div
          class={[
            "h-full transition-[width] duration-300",
            carga() > umbral() ? "bg-destructive" : "progreso-hecho",
          ]}
          ref={styled(() => ({ width: `${parte(props.foto().vivas)}%` }))}
        />
        <div
          class="h-full bg-muted-foreground/60 transition-[width] duration-300"
          ref={styled(() => ({ width: `${parte(props.foto().lapidas)}%` }))}
        />
        <div
          class="absolute inset-y-0 w-px bg-foreground/60"
          ref={styled(() => ({ left: `${umbral() * 100}%` }))}
        />
      </div>
      <span class="shrink-0 font-mono">
        α = {carga().toFixed(2).replace(".", ",")}
      </span>
    </div>
  );
}

function columnas(n: number, angosto: boolean) {
  return angosto && n > 8 ? 8 : n;
}

export function Tiras(props: {
  tiras: readonly TiraMemoria[];
  angosto: () => boolean;
}) {
  return (
    <div class="flex flex-1 flex-col justify-center gap-6">
      <For each={props.tiras}>
        {(t) => {
          const numero = (i: number) => (t.orden?.indexOf(i) ?? -1) + 1;
          return (
            <section aria-label={t.titulo} class="flex flex-col gap-1.5">
              <span class="type-caption text-muted-foreground">{t.titulo}</span>
              <ol
                class="m-0 grid list-none gap-1 p-0"
                ref={styled(() => ({
                  "grid-template-columns": `repeat(${columnas(t.celdas.length, props.angosto())}, minmax(0, 1fr))`,
                }))}
              >
                <For each={[...t.celdas]}>
                  {(v, i) => {
                    const leida = () => numero(i()) > 0;
                    const foco = () => t.foco?.includes(i());
                    const banda = () =>
                      t.porLinea
                        ? Math.floor(i() / t.porLinea) % 2 === 1
                        : false;
                    return (
                      <li
                        data-activa={leida() || foco() ? "" : undefined}
                        class={[
                          "escena-estacion relative flex min-h-11 flex-col items-center justify-center rounded-lg font-mono text-xs font-semibold sm:text-sm",
                          banda() ? "bg-foreground/10" : "",
                        ]}
                      >
                        <span>{v}</span>
                        <Show when={leida()}>
                          <span class="absolute right-0.5 bottom-0 text-[10px] font-normal text-gold-text">
                            {numero(i())}
                          </span>
                        </Show>
                      </li>
                    );
                  }}
                </For>
              </ol>
            </section>
          );
        }}
      </For>
    </div>
  );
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
