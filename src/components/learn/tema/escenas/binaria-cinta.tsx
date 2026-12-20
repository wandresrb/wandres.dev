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
} from "solid-js";
import type {
  Casilla,
  PasoCinta,
  Tono,
} from "@lib/study/escenas/busqueda-en-orden";
import { reducido } from "./comun";

const ANCHO = 760;
const ANGOSTO = 340;
const ARRIBA = 26;
const CHIP_ALTO = 20;

export const ESCENARIO = "flex flex-1 flex-col justify-center gap-4";

export interface GeoCinta {
  ancho: number;
  alto: number;
  celda: number;
  caja: number;
  angosto: boolean;
  lugar: (k: number) => { x: number; y: number };
}

function geometria(ranuras: number, angosto: boolean): GeoCinta {
  const columnas = angosto ? (ranuras <= 6 ? ranuras : 4) : ranuras;
  const ancho = angosto ? ANGOSTO : ANCHO;
  const celda = Math.min(angosto ? 85 : 124, ancho / columnas);
  const x0 = (ancho - celda * columnas) / 2;
  const caja = angosto ? 52 : 86;
  const fila = ARRIBA + caja + (angosto ? 14 : 34);
  return {
    ancho,
    alto: Math.ceil(ranuras / columnas) * fila + 6,
    celda,
    caja,
    angosto,
    lugar: (k) => ({
      x: x0 + (Math.max(0, k) % columnas) * celda,
      y: ARRIBA + Math.floor(Math.max(0, k) / columnas) * fila,
    }),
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

const COLOR: Record<Tono, string> = {
  foco: "",
  error: "fill-destructive/15 stroke-destructive",
  hallado: "fill-gold/30 stroke-gold",
  marcada: "fill-foreground/10 stroke-foreground",
};

function Pieza(props: {
  casilla: () => Casilla | undefined;
  destino: () => { x: number; y: number } | undefined;
  w: () => number;
  h: () => number;
  apagada: () => boolean;
  demora: () => number;
  tono: () => Tono | undefined;
  rotulo: () => string | undefined;
}) {
  let el: SVGGElement | undefined;
  const inicio = props.destino();
  createEffect(
    () => props.destino(),
    (d, antes) => {
      if (!el || !d) return;
      if (!antes || reducido()) return void gsap.set(el, { x: d.x, y: d.y });
      if (antes.x === d.x && antes.y === d.y) return;
      gsap.to(el, { x: d.x, y: d.y, duration: 0.55, ease: "power2.inOut" });
    },
  );
  createEffect(
    () => ({
      apagada: props.apagada(),
      rotulo: props.rotulo(),
      demora: props.demora(),
    }),
    ({ apagada, rotulo, demora }, antes) => {
      if (!el) return;
      const opacity = apagada ? (rotulo ? 0.6 : 0.26) : 1;
      if (antes === undefined || reducido())
        return void gsap.set(el, { opacity });
      gsap.to(el, {
        opacity,
        duration: 0.45,
        delay: apagada ? demora : 0,
        ease: "power1.out",
      });
    },
  );
  onCleanup(() => el && gsap.killTweensOf(el));
  const color = () => {
    const t = props.tono();
    return t ? COLOR[t] : "";
  };
  return (
    <g
      ref={el}
      transform={inicio ? `translate(${inicio.x} ${inicio.y})` : undefined}
      class="pointer-events-none"
    >
      <rect
        width={props.w()}
        height={props.h()}
        rx="9"
        stroke-width="1.5"
        data-foco={props.tono() === "foco" ? "" : undefined}
        class={["transition-colors duration-200", color() || "escena-cubeta"]}
      />
      <text
        x={props.w() / 2}
        y={props.h() / 2 + (props.rotulo() ? 6 : 0)}
        text-anchor="middle"
        dominant-baseline="central"
        class={[
          "fill-foreground font-mono font-semibold",
          props.w() > 90 ? "text-[26px]" : "text-[19px]",
        ]}
      >
        {props.casilla()?.valor}
      </text>
      <Show when={props.rotulo()}>
        <text
          x={props.w() / 2}
          y={13}
          text-anchor="middle"
          dominant-baseline="central"
          class="fill-muted-foreground font-mono text-[12px]"
        >
          {props.rotulo()}
        </text>
      </Show>
    </g>
  );
}

function Chip(props: {
  nombre: string;
  w: number;
  destino: () => { x: number; y: number } | undefined;
  dorado?: boolean;
}) {
  let el: SVGGElement | undefined;
  createEffect(
    () => props.destino(),
    (d, antes) => {
      if (!el) return;
      if (!d)
        return void gsap.to(el, {
          opacity: 0,
          duration: 0.15,
          overwrite: true,
        });
      if (!antes || reducido())
        return void gsap.set(el, { x: d.x, y: d.y, opacity: 1 });
      gsap.to(el, {
        x: d.x,
        y: d.y,
        opacity: 1,
        duration: 0.5,
        ease: "power3.inOut",
        overwrite: true,
      });
    },
  );
  onCleanup(() => el && gsap.killTweensOf(el));
  return (
    <g ref={el} opacity="0" class="pointer-events-none">
      <rect
        width={props.w}
        height={CHIP_ALTO}
        rx="6"
        stroke-width="1.5"
        class={
          props.dorado
            ? "fill-card stroke-gold"
            : "fill-foreground stroke-foreground"
        }
      />
      <text
        x={props.w / 2}
        y={CHIP_ALTO / 2}
        text-anchor="middle"
        dominant-baseline="central"
        class={[
          "font-mono text-[13px] font-semibold",
          props.dorado ? "fill-foreground" : "fill-background",
        ]}
      >
        {props.nombre}
      </text>
    </g>
  );
}

export function Cinta(props: {
  paso: () => PasoCinta;
  angosto: () => boolean;
  marcas?: "todas" | "mid" | "ninguna";
  tocable?: (k: number) => boolean;
  tocar?: (k: number) => void;
}) {
  const casillas = () => props.paso().casillas;
  const conLoHi = () => (props.marcas ?? "todas") === "todas";
  const ranuras = () => {
    const c = casillas();
    return c.at(-1) === null || !conLoHi() ? c.length : c.length + 1;
  };
  const geo = createMemo(() => geometria(ranuras(), props.angosto()));
  const w = () => geo().celda - 4;
  const lo = () => props.paso().lo;
  const hi = () => props.paso().hi;
  const viva = (k: number) => {
    const l = lo();
    const h = hi();
    return l === undefined || h === undefined || (k >= l && k < h);
  };

  const ubicadas = createMemo(() => {
    const mapa = new Map<string, { casilla: Casilla; k: number }>();
    casillas().forEach((c, k) => {
      if (c) mapa.set(c.id, { casilla: c, k });
    });
    return mapa;
  });
  const ids = createMemo(() => [...ubicadas().keys()]);
  const destinoChip = (k: number | undefined, lado: "mid" | "lo" | "hi") => {
    if (k === undefined) return undefined;
    const p = geo().lugar(k);
    const c = geo().celda;
    if (lado === "mid") return { x: p.x + c / 2 - 18, y: p.y - CHIP_ALTO - 3 };
    const y = p.y + geo().caja - 8;
    return { x: p.x + c * (lado === "lo" ? 0.27 : 0.73) - 12, y };
  };
  const conMarcas = () => (props.marcas ?? "todas") !== "ninguna";

  const descripcion = () => {
    const p = props.paso();
    const vivas = casillas()
      .flatMap((c, k) => (c && viva(k) ? [c.valor] : []))
      .join(", ");
    const marcas = p.lo === undefined ? "" : ` lo = ${p.lo}, hi = ${p.hi}.`;
    return `Array ordenado.${marcas} Casillas vivas: ${vivas || "ninguna"}.`;
  };

  return (
    <svg
      role="group"
      aria-label={descripcion()}
      viewBox={`0 0 ${geo().ancho} ${geo().alto}`}
      class="h-auto w-full text-foreground"
    >
      <For each={Array.from({ length: ranuras() }, (_, k) => k)}>
        {(k) => {
          const lugar = () => geo().lugar(k);
          const tocable = () => props.tocable?.(k) ?? false;
          const elegir = () => {
            if (tocable()) props.tocar?.(k);
          };
          const c = () => casillas()[k];
          return (
            <g
              role={tocable() ? "button" : undefined}
              tabindex={tocable() ? 0 : undefined}
              aria-label={
                tocable()
                  ? `Posición ${k}${c() ? `, con ${c()!.valor}` : ""}`
                  : undefined
              }
              onClick={elegir}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  elegir();
                }
              }}
              class={tocable() ? "cursor-pointer focus-ring" : undefined}
            >
              <rect
                x={lugar().x + 2}
                y={lugar().y}
                width={w()}
                height={geo().caja}
                rx="9"
                stroke-width="1.5"
                stroke-dasharray={c() ? undefined : "4 4"}
                data-elegible={tocable() ? "" : undefined}
                class="escena-cubeta fill-none"
              />
              <text
                x={lugar().x + geo().celda / 2}
                y={
                  geo().angosto
                    ? lugar().y + geo().caja + 10
                    : lugar().y + geo().caja + 26
                }
                text-anchor="middle"
                class="fill-muted-foreground font-mono text-[12px]"
              >
                {k}
              </text>
            </g>
          );
        }}
      </For>

      <For each={ids()}>
        {(id) => {
          const u = () => ubicadas().get(id);
          const lugar = () => {
            const k = u()?.k;
            if (k === undefined) return undefined;
            const p = geo().lugar(k);
            return { x: p.x + 2, y: p.y };
          };
          const tono = () => {
            const k = u()?.k;
            if (k === undefined) return undefined;
            return (
              props.paso().tonos?.[k] ??
              (props.paso().mid === k ? "foco" : undefined)
            );
          };
          return (
            <Pieza
              casilla={() => u()?.casilla}
              destino={lugar}
              w={w}
              h={() => geo().caja}
              apagada={() => {
                const k = u()?.k ?? 0;
                return !viva(k) && !tono();
              }}
              demora={() => {
                const m = props.paso().mid ?? 0;
                return Math.abs((u()?.k ?? 0) - m) * 0.03;
              }}
              tono={tono}
              rotulo={() => props.paso().rotulos?.[u()?.k ?? -1]}
            />
          );
        }}
      </For>

      <Show when={conMarcas()}>
        <Chip
          nombre="mid"
          w={36}
          dorado
          destino={() => destinoChip(props.paso().mid, "mid")}
        />
      </Show>
      <Show when={conLoHi()}>
        <Chip nombre="lo" w={24} destino={() => destinoChip(lo(), "lo")} />
        <Chip nombre="hi" w={24} destino={() => destinoChip(hi(), "hi")} />
      </Show>
    </svg>
  );
}

export function Dato(props: {
  nombre: string;
  valor: string;
  activa?: boolean;
  error?: boolean;
  chico?: boolean;
}) {
  return (
    <div
      data-activa={props.activa ? "" : undefined}
      class="escena-estacion flex min-w-0 flex-col gap-0.5 rounded-2xl px-3 py-2 sm:px-4"
    >
      <span class="truncate type-caption text-muted-foreground">
        {props.nombre}
      </span>
      <span
        class={[
          "truncate font-mono font-semibold",
          props.chico ? "text-sm" : "text-base sm:text-lg",
          { "text-destructive": props.error },
        ]}
      >
        {props.valor}
      </span>
    </div>
  );
}

export function Regla(props: { paso: () => PasoCinta; texto?: string }) {
  const p = props.paso;
  const quedan = () => {
    const { lo, hi } = p();
    return lo === undefined || hi === undefined
      ? undefined
      : Math.max(0, hi - lo);
  };
  const regla = () =>
    props.texto ??
    (p().x === undefined
      ? "Si está, está entre lo y hi"
      : `Si ${p().x} está, está entre lo y hi`);
  return (
    <div
      class={[
        "flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 rounded-2xl px-4 py-2",
        p().rota
          ? "bg-destructive/10 text-destructive"
          : "escena-estacion text-foreground",
      ]}
    >
      <span class="type-body-sm font-semibold">
        {p().rota ? `Regla rota: ${p().x} quedó fuera de lo y hi` : regla()}
      </span>
      <Show when={quedan() !== undefined}>
        <span class="type-caption text-muted-foreground">
          {quedan() === 1 ? "queda 1 casilla" : `quedan ${quedan()} casillas`}
        </span>
      </Show>
    </div>
  );
}

export const lineasDe = (p: PasoCinta, esperando: boolean) =>
  p.codigo.map((l) => ({
    texto: l.texto,
    activa: !esperando && (l.fases?.includes(p.fase) ?? false),
  }));
