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
import {
  CAPACIDAD,
  REGLAS,
  suma,
  type Foto,
  type Regla,
  type ReglaId,
} from "@lib/study/escenas/invariantes";
import type {
  Hecho,
  Medida,
  Panel,
} from "@lib/study/escenas/invariantes-guiones";
import { reducido } from "./comun";
import { Estacion, Ficha, type Lugar } from "./piezas-pila-cola";

export function usarAngosto(raiz: () => HTMLElement | undefined) {
  const [angosto, setAngosto] = createSignal(false);
  onSettled(() => {
    const el = raiz();
    if (!el) return;
    const medir = () => setAngosto(el.clientWidth < 620);
    medir();
    const o = new ResizeObserver(medir);
    o.observe(el);
    return () => o.disconnect();
  });
  return angosto;
}

const ANCHO = 760;
const ANGOSTO = 340;

function plano(angosto: boolean) {
  const ancho = angosto ? ANGOSTO : ANCHO;
  const w = angosto ? 36 : 80;
  const h = angosto ? 44 : 54;
  const paso = (ancho - w * CAPACIDAD) / (CAPACIDAD - 1) + w;
  const yCelda = 22;
  const yIndice = yCelda + h + 14;
  const ySuma = yIndice + 30;
  const barra = 26;
  const yTotal = ySuma + barra + 28;
  return {
    ancho,
    w,
    h,
    paso,
    yCelda,
    yIndice,
    ySuma,
    barra,
    yTotal,
    alto: yTotal + barra + 6,
  };
}

function Tramo(props: {
  lugar: () => { x: number; w: number } | undefined;
  y: number;
  alto: number;
  texto?: () => string;
  clase: () => string;
}) {
  let caja: SVGRectElement | undefined;
  let rotulo: SVGTextElement | undefined;
  let visto = false;
  createEffect(
    () => props.lugar(),
    (d) => {
      if (!caja) return;
      const tiempo = reducido() ? 0 : 0.5;
      if (!d) {
        visto = false;
        gsap.to(caja, { opacity: 0, duration: tiempo, overwrite: true });
        if (rotulo) gsap.set(rotulo, { opacity: 0 });
        return;
      }
      if (!visto) {
        gsap.set(caja, { attr: { x: d.x, width: 0 }, opacity: 1 });
        if (rotulo) gsap.set(rotulo, { attr: { x: d.x + d.w / 2 } });
      }
      visto = true;
      gsap.to(caja, {
        attr: { x: d.x, width: d.w },
        opacity: 1,
        duration: tiempo,
        ease: "power2.inOut",
        overwrite: true,
      });
      if (rotulo)
        gsap.to(rotulo, {
          attr: { x: d.x + d.w / 2 },
          opacity: d.w > 22 ? 1 : 0,
          duration: tiempo,
          ease: "power2.inOut",
          overwrite: true,
        });
    },
  );
  onCleanup(() => gsap.killTweensOf([caja, rotulo]));
  return (
    <g>
      <rect
        ref={caja}
        y={props.y}
        height={props.alto}
        rx="4"
        opacity="0"
        stroke-width="1.5"
        class={["transition-colors duration-200", props.clase()]}
      />
      <Show when={props.texto}>
        <text
          ref={rotulo}
          y={props.y + props.alto / 2}
          text-anchor="middle"
          dominant-baseline="central"
          class="pointer-events-none fill-current font-mono text-[13px] font-semibold"
        >
          {props.texto?.()}
        </text>
      </Show>
    </g>
  );
}

export function Mostrador(props: {
  foto: () => Foto;
  ids: () => readonly number[];
  angosto: () => boolean;
  tope: () => number;
  foco: () => ReadonlySet<number>;
  par: () => readonly [number, number] | undefined;
  conOrden: () => boolean;
  pasajero: () => boolean;
  elegible: () => boolean;
  tocar: (id: number) => void;
}) {
  const g = createMemo(() => plano(props.angosto()));
  const posicion = createMemo(
    () => new Map(props.foto().items.map((x, k) => [x.id, k])),
  );
  const real = createMemo(() => suma(props.foto().items));
  const total = () => props.foto().total;
  const escala = createMemo(
    () => g().ancho / Math.max(props.tope(), real(), total(), 1),
  );
  const difiere = createMemo(() => total() - real());
  const segmentos = createMemo(() => {
    const mapa = new Map<number, { x: number; w: number }>();
    let x = 0;
    for (const item of props.foto().items) {
      const w = item.precio * escala();
      mapa.set(item.id, { x, w });
      x += w;
    }
    return mapa;
  });
  const lugar = (id: number): Lugar | undefined => {
    const k = posicion().get(id);
    if (k === undefined) return undefined;
    return {
      x: k * g().paso,
      y: g().yCelda,
      w: g().w,
      h: g().h,
    };
  };
  const roto = (id: number) => {
    const p = props.par();
    return p !== undefined && (p[0] === id || p[1] === id);
  };
  const huecos = Array.from({ length: CAPACIDAD }, (_, k) => k);
  const hueco = createMemo(() => {
    const d = difiere();
    if (d === 0) return undefined;
    return {
      x: Math.min(real(), total()) * escala(),
      w: Math.abs(d) * escala(),
    };
  });
  const aviso = () => {
    const d = difiere();
    if (d === 0) return "";
    return d > 0 ? `total sobra ${d}` : `total falta ${-d}`;
  };
  const etiqueta = () => {
    const f = props.foto();
    const precios = f.items.map((x) => x.precio).join(", ") || "ninguno";
    return `Carrito. Precios: ${precios}. Total guardado: ${f.total}. Suma real: ${real()}.`;
  };

  return (
    <svg
      role="group"
      aria-label={etiqueta()}
      viewBox={`0 0 ${g().ancho} ${g().alto}`}
      class="h-auto w-full text-foreground"
    >
      <For each={huecos}>
        {(k) => (
          <rect
            x={k * g().paso}
            y={g().yCelda}
            width={g().w}
            height={g().h}
            rx="9"
            stroke-dasharray="3 4"
            class="fill-none stroke-border"
          />
        )}
      </For>
      <For each={huecos}>
        {(k) => (
          <text
            x={k * g().paso + g().w / 2}
            y={g().yIndice}
            text-anchor="middle"
            class="fill-muted-foreground font-mono text-[12px]"
          >
            {k}
          </text>
        )}
      </For>
      <Show when={props.conOrden()}>
        <For each={props.foto().items.slice(1)}>
          {(item, k) => {
            const a = () => props.foto().items[k()];
            const mal = () => (a()?.precio ?? 0) > item.precio;
            return (
              <text
                x={(k() + 1) * g().paso - (g().paso - g().w) / 2}
                y={13}
                text-anchor="middle"
                class={[
                  "font-mono text-[14px] font-semibold",
                  mal() ? "fill-destructive" : "fill-muted-foreground",
                ]}
              >
                {mal() ? ">" : "≤"}
              </text>
            );
          }}
        </For>
      </Show>

      <text
        x={0}
        y={g().ySuma - 7}
        class="fill-muted-foreground font-mono text-[13px]"
      >
        suma de precios: {real()}
      </text>
      <text
        x={0}
        y={g().yTotal - 7}
        class="fill-muted-foreground font-mono text-[13px]"
      >
        total guardado: {total()}
      </text>
      <text
        x={g().ancho}
        y={g().yTotal - 7}
        text-anchor="end"
        class={[
          "font-mono text-[13px] font-semibold",
          props.pasajero() ? "fill-muted-foreground" : "fill-destructive",
        ]}
      >
        {aviso()}
      </text>
      <rect
        y={g().ySuma}
        width={g().ancho}
        height={g().barra}
        rx="4"
        class="fill-foreground/5"
      />
      <rect
        y={g().yTotal}
        width={g().ancho}
        height={g().barra}
        rx="4"
        class="fill-foreground/5"
      />
      <For each={props.ids()}>
        {(id) => (
          <Tramo
            lugar={() => segmentos().get(id)}
            y={g().ySuma}
            alto={g().barra}
            texto={() =>
              String(props.foto().items.find((x) => x.id === id)?.precio ?? "")
            }
            clase={() =>
              props.foco().has(id)
                ? "fill-gold/30 stroke-gold"
                : "fill-card stroke-border"
            }
          />
        )}
      </For>
      <Tramo
        lugar={() =>
          total() > 0 ? { x: 0, w: total() * escala() } : undefined
        }
        y={g().yTotal}
        alto={g().barra}
        clase={() => "fill-muted-foreground/35 stroke-border"}
      />
      <Tramo
        lugar={hueco}
        y={g().yTotal}
        alto={g().barra}
        clase={() =>
          props.pasajero()
            ? "fill-gold/15 stroke-gold"
            : "fill-destructive/30 stroke-destructive"
        }
      />

      <For each={props.ids()}>
        {(id) => {
          const precio = () =>
            props.foto().items.find((x) => x.id === id)?.precio;
          return (
            <Ficha
              lugar={() => lugar(id)}
              nace={() => ({ x: lugar(id)?.x ?? 0, y: g().yCelda - 30 })}
              texto={() => String(precio() ?? "")}
              foco={() => props.foco().has(id)}
              peligro={() => roto(id)}
              elegible={() => props.elegible() && posicion().has(id)}
              tocar={() => props.tocar(id)}
              etiqueta={() =>
                `Precio ${precio()} en la posición ${posicion().get(id)}`
              }
            />
          );
        }}
      </For>
    </svg>
  );
}

const ESTADO: Readonly<Record<Panel, string>> = {
  apagado: "comprobar está apagado",
  "sin-mirar": "la operación sigue: nadie mira",
  visto: "comprobado al terminar la operación",
};

function FichaRegla(props: {
  id: ReglaId;
  regla: () => Regla | undefined;
  mirada: () => boolean;
  activa: () => boolean;
  tocable: () => boolean;
  tocar: () => void;
}) {
  let el: HTMLElement | undefined;
  const rota = () => props.mirada() && props.regla()?.cumple === false;
  createEffect(
    () => rota(),
    (si) => {
      if (si && el && !reducido())
        gsap.fromTo(
          el,
          { scale: 1.04 },
          { scale: 1, duration: 0.5, ease: "elastic.out(1, 0.4)" },
        );
    },
  );
  const cuerpo = () => (
    <>
      <span class="flex items-center gap-2 type-caption">
        <span
          aria-hidden="true"
          class={
            rota() ? "font-bold text-destructive" : "text-muted-foreground"
          }
        >
          {!props.mirada() ? "·" : rota() ? "✕" : "✓"}
        </span>
        <span class={rota() ? "font-semibold text-destructive" : ""}>
          {!props.mirada() ? "sin mirar" : rota() ? "rota" : "se cumple"}
        </span>
      </span>
      <span class="font-mono text-sm font-semibold">{REGLAS[props.id]}</span>
      <span class="min-h-5 truncate font-mono text-xs text-muted-foreground">
        {props.mirada() ? props.regla()?.detalle : ""}
      </span>
    </>
  );
  const clase = () =>
    `escena-estacion flex min-w-0 flex-col gap-0.5 rounded-2xl px-3 py-2 text-left transition-colors duration-200 ${
      rota() ? "bg-destructive/10! outline-2 outline-destructive" : ""
    }`;
  return (
    <Show
      when={props.tocable()}
      fallback={
        <div
          ref={(e) => (el = e)}
          data-activa={props.activa() ? "" : undefined}
          class={clase()}
        >
          {cuerpo()}
        </div>
      }
    >
      <button
        type="button"
        data-opcion
        class={[clase(), "cursor-pointer focus-ring"]}
        onClick={() => props.tocar()}
      >
        {cuerpo()}
      </button>
    </Show>
  );
}

export function PanelReglas(props: {
  panel: () => Panel;
  reglas: () => readonly Regla[];
  soloTotal: () => boolean;
  afirma: () => ReglaId | undefined;
  tocable: () => boolean;
  tocar: (id: ReglaId) => void;
}) {
  const ids = (): readonly ReglaId[] =>
    props.soloTotal() ? ["total"] : ["orden", "total"];
  const mirada = () => props.panel() === "visto" && !props.tocable();
  return (
    <section aria-label="Reglas del carrito" class="flex flex-col gap-1.5">
      <p class="m-0 type-caption text-muted-foreground">
        {ESTADO[props.panel()]}
      </p>
      <div class={["grid gap-2", props.soloTotal() ? "" : "sm:grid-cols-2"]}>
        <For each={ids()}>
          {(id) => (
            <FichaRegla
              id={id}
              regla={() => props.reglas().find((r) => r.id === id)}
              mirada={mirada}
              activa={() => props.afirma() === id}
              tocable={props.tocable}
              tocar={() => props.tocar(id)}
            />
          )}
        </For>
      </div>
    </section>
  );
}

export function Historia(props: {
  hechos: () => readonly Hecho[];
  conEstado: () => boolean;
  ahora?: () => number | undefined;
  tocar?: (() => ((k: number) => void) | undefined) | undefined;
}) {
  return (
    <Show when={props.hechos().length}>
      <section aria-label="Historia de operaciones" class="flex flex-col gap-1">
        <p class="m-0 type-caption text-muted-foreground">Historia</p>
        <ol class="m-0 flex list-none flex-wrap gap-1.5 p-0">
          <For each={props.hechos()}>
            {(h, k) => {
              const mal = () => props.conEstado() && !h.bien;
              const tocar = () => props.tocar?.();
              const clase = () =>
                `escena-estacion inline-flex items-center gap-1.5 rounded-full px-2.5 font-mono text-xs transition-colors duration-200 ${
                  tocar() ? "min-h-11 cursor-pointer focus-ring" : "min-h-7"
                } ${mal() ? "text-destructive outline-1 outline-destructive" : ""} ${
                  h.fuera ? "line-through opacity-45" : ""
                } ${h.probando ? "outline-2 outline-gold" : ""}`;
              const contenido = () => (
                <>
                  <span class="text-muted-foreground">{h.n}</span>
                  {h.texto}
                  <Show when={props.conEstado() && !h.fuera}>
                    <span aria-hidden="true">{h.bien ? "✓" : "✕"}</span>
                    <span class="sr-only">
                      {h.bien ? ", reglas en pie" : ", regla rota"}
                    </span>
                  </Show>
                </>
              );
              return (
                <li>
                  <Show
                    when={tocar()}
                    fallback={
                      <span
                        data-activa={props.ahora?.() === k() ? "" : undefined}
                        class={clase()}
                      >
                        {contenido()}
                      </span>
                    }
                  >
                    {(elegir) => (
                      <button
                        type="button"
                        data-opcion
                        aria-pressed={
                          props.ahora?.() === k() ? "true" : "false"
                        }
                        data-activa={props.ahora?.() === k() ? "" : undefined}
                        class={clase()}
                        onClick={() => elegir()(k())}
                      >
                        {contenido()}
                      </button>
                    )}
                  </Show>
                </li>
              );
            }}
          </For>
        </ol>
      </section>
    </Show>
  );
}

export function Estaciones(props: { lista: () => readonly Medida[] }) {
  const clase = () => {
    const n = props.lista().length;
    return n >= 3
      ? "grid-cols-2 sm:grid-cols-3"
      : n === 2
        ? "grid-cols-2"
        : "grid-cols-1";
  };
  return (
    <div class={["grid gap-1.5 sm:gap-2", clase()]}>
      <For each={props.lista()}>
        {(m) => (
          <Estacion
            nombre={m.nombre}
            valor={m.valor}
            activa={m.activa ?? false}
            alerta={m.alerta ?? false}
          />
        )}
      </For>
    </div>
  );
}
