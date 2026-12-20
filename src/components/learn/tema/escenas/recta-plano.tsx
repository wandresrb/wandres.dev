/** @jsxImportSource @solidjs/web */
import { gsap } from "gsap";
import {
  For,
  Show,
  createEffect,
  createMemo,
  createUniqueId,
  onCleanup,
  untrack,
} from "solid-js";
import type { JSX } from "@solidjs/web";
import { evaluar, type Recta } from "@lib/study/escenas/indices-aprendidos";
import type { FotoR, Tono } from "@lib/study/escenas/indices-aprendidos-foto";
import { num } from "@lib/study/escenas/persistente-foto";
import { reducido } from "./comun";

const MUEVE = { duration: 0.55, ease: "power2.inOut" } as const;

export interface Geo {
  ancho: number;
  alto: number;
  izq: number;
  der: number;
  arriba: number;
  abajo: number;
  angosto: boolean;
  columnas: number;
  celdaW: number;
  celdaH: number;
  arrayY: number;
  xDe: (clave: number) => number;
  yDe: (posicion: number) => number;
  claveDe: (x: number) => number;
  posicionDe: (y: number) => number;
  lugar: (k: number) => { x: number; y: number };
}

export function geometria(f: FotoR, angosto: boolean): Geo {
  const ancho = angosto ? 340 : 760;
  const izq = angosto ? 28 : 40;
  const der = ancho - 8;
  const arriba = 12;
  const grafica = f.sinGrafica ? 0 : angosto ? 240 : 370;
  const abajo = arriba + grafica;
  const ranuras = f.celdas?.length ?? f.claves.length;
  const dividir = angosto && ranuras > 6;
  const columnas = dividir ? Math.ceil(ranuras / 2) : ranuras;
  const celdaW = Math.min(angosto ? 64 : 84, ancho / columnas);
  const celdaH = f.sinGrafica ? (angosto ? 56 : 72) : angosto ? 36 : 44;
  const arrayY = f.sinGrafica ? arriba + 18 : abajo + (angosto ? 44 : 52);
  const filas = Math.ceil(ranuras / columnas);
  const fila = celdaH + 18;
  const pieBufer = f.bufer ? 56 : 0;
  const alto = arrayY + filas * fila + pieBufer;
  const x0 = (ancho - celdaW * columnas) / 2;
  const [d0, d1] = f.dominio;
  const niveles = Math.max(1, f.alto - 1);
  const ancho1 = der - izq;
  const alto1 = Math.max(1, grafica - 16);
  return {
    ancho,
    alto,
    izq,
    der,
    arriba,
    abajo,
    angosto,
    columnas,
    celdaW,
    celdaH,
    arrayY,
    xDe: (k) => izq + ((k - d0) / (d1 - d0)) * ancho1,
    yDe: (p) => abajo - 8 - (p / niveles) * alto1,
    claveDe: (x) => d0 + ((x - izq) / ancho1) * (d1 - d0),
    posicionDe: (y) => ((abajo - 8 - y) / alto1) * niveles,
    lugar: (k) => ({
      x: x0 + (k % columnas) * celdaW,
      y: arrayY + Math.floor(k / columnas) * fila,
    }),
  };
}

const TONO_PUNTO: Record<Tono, string> = {
  foco: "fill-gold stroke-gold",
  hallado: "fill-gold stroke-gold",
  mal: "fill-destructive stroke-destructive",
  tenue: "fill-muted-foreground stroke-transparent",
};

function Punto(props: {
  x: () => number;
  y: () => number;
  visible: () => boolean;
  tono: () => Tono | undefined;
  r: number;
}) {
  let el: SVGGElement | undefined;
  const inicio = { x: props.x(), y: props.y() };
  createEffect(
    () => ({ x: props.x(), y: props.y() }),
    (d, antes) => {
      if (!el) return;
      if (!antes || reducido()) return void gsap.set(el, d);
      if (antes.x !== d.x || antes.y !== d.y) gsap.to(el, { ...d, ...MUEVE });
    },
  );
  createEffect(
    () => props.visible(),
    (v, antes) => {
      if (!el) return;
      const objetivo = { opacity: v ? 1 : 0, scale: v ? 1 : 0.2 };
      if (antes === undefined || reducido()) return void gsap.set(el, objetivo);
      gsap.to(el, { ...objetivo, duration: 0.3, ease: "back.out(2)" });
    },
  );
  onCleanup(() => el && gsap.killTweensOf(el));
  const t = () => props.tono();
  return (
    <g
      ref={el}
      transform={`translate(${inicio.x} ${inicio.y})`}
      class="pointer-events-none"
    >
      <circle
        r={t() && t() !== "tenue" ? props.r + 2 : props.r}
        stroke-width="1"
        class={[
          "transition-colors duration-200",
          t() ? TONO_PUNTO[t()!] : "fill-foreground/70 stroke-transparent",
        ]}
        opacity={t() === "tenue" ? 0.35 : 1}
      />
    </g>
  );
}

function RectaMovil(props: {
  g: () => Geo;
  recta: () => Recta | undefined;
  franja: () => number | undefined;
  dominio: () => readonly [number, number];
  clip: string;
  directo?: (() => boolean) | undefined;
}) {
  let linea: SVGLineElement | undefined;
  let banda: SVGPolygonElement | undefined;
  let rotulo: SVGTextElement | undefined;
  const fin = createMemo(() => {
    const g = props.g();
    const r = props.recta();
    const [d0, d1] = props.dominio();
    const h = props.franja();
    const paso = g.yDe(0) - g.yDe(1);
    return {
      vista: r ? 1 : 0,
      x0: g.izq,
      x1: g.der,
      y0: r ? g.yDe(evaluar(r, d0)) : g.abajo,
      y1: r ? g.yDe(evaluar(r, d1)) : g.abajo,
      h: r && h !== undefined ? h * paso : 0,
      banda: r && h !== undefined ? 1 : 0,
    };
  });
  const p = { ...untrack(fin) };
  const pintar = () => {
    linea?.setAttribute("x1", String(p.x0));
    linea?.setAttribute("x2", String(p.x1));
    linea?.setAttribute("y1", String(p.y0));
    linea?.setAttribute("y2", String(p.y1));
    linea?.setAttribute("opacity", String(p.vista));
    banda?.setAttribute(
      "points",
      `${p.x0},${p.y0 - p.h} ${p.x1},${p.y1 - p.h} ${p.x1},${p.y1 + p.h} ${p.x0},${p.y0 + p.h}`,
    );
    banda?.setAttribute("opacity", String(p.banda));
    rotulo?.setAttribute("x", String(p.x1 - 6));
    rotulo?.setAttribute("y", String(Math.max(24, p.y1 + p.h + 16)));
    rotulo?.setAttribute("opacity", String(p.banda));
  };
  createEffect(
    () => fin(),
    (d, antes) => {
      if (!antes || reducido() || untrack(() => props.directo?.())) {
        gsap.killTweensOf(p);
        Object.assign(p, d);
        return pintar();
      }
      gsap.to(p, { ...d, ...MUEVE, overwrite: true, onUpdate: pintar });
    },
  );
  onCleanup(() => gsap.killTweensOf(p));
  return (
    <g clip-path={`url(#${props.clip})`} class="pointer-events-none">
      <polygon
        ref={banda}
        opacity="0"
        stroke-width="1"
        class="fill-gold/15 stroke-gold/40"
      />
      <line
        ref={linea}
        x1={p.x0}
        x2={p.x1}
        y1={p.y0}
        y2={p.y1}
        opacity={p.vista}
        stroke-width="2.5"
        stroke-linecap="round"
        class="stroke-foreground"
      />
      <text
        ref={rotulo}
        opacity="0"
        text-anchor="end"
        class="fill-muted-foreground font-mono text-[12px]"
      >
        ± {props.franja() ?? 0}
      </text>
    </g>
  );
}

function Rayo(props: { g: () => Geo; f: () => FotoR }) {
  const r = () => props.f().rayo;
  const ruta = createMemo(() => {
    const rayo = r();
    if (!rayo) return undefined;
    const g = props.g();
    const x = g.xDe(rayo.clave);
    const y = g.yDe(rayo.altura);
    return `M ${x} ${g.abajo} V ${y} H ${g.izq}`;
  });
  let el: SVGPathElement | undefined;
  createEffect(
    () => ruta(),
    (d) => {
      if (!el || !d || reducido()) return;
      gsap.fromTo(
        el,
        { strokeDashoffset: 1 },
        { strokeDashoffset: 0, duration: 0.7, ease: "power1.inOut" },
      );
    },
  );
  onCleanup(() => el && gsap.killTweensOf(el));
  const paquete = createMemo(() => {
    const rayo = r();
    const v = props.f().ventana;
    const g = props.g();
    if (
      !rayo ||
      !v ||
      g.columnas < (props.f().celdas ?? props.f().claves).length
    )
      return undefined;
    const izquierda = g.lugar(v[0]).x;
    const derecha = g.lugar(v[1]).x + g.celdaW;
    const x = g.xDe(rayo.clave);
    return `${x - 3},${g.abajo} ${x + 3},${g.abajo} ${derecha},${g.arrayY} ${izquierda},${g.arrayY}`;
  });
  return (
    <Show when={ruta()}>
      <g class="pointer-events-none">
        <Show when={paquete()}>
          <polygon points={paquete()} class="fill-gold/15" />
        </Show>
        <path
          ref={el}
          d={ruta()}
          pathLength="1"
          stroke-dasharray="1"
          stroke-width="2"
          class="fill-none stroke-gold"
        />
        <Show when={r()?.p !== undefined}>
          <circle
            cx={props.g().izq}
            cy={props.g().yDe(r()!.altura)}
            r="4"
            class="fill-gold"
          />
          <text
            x={props.g().izq + 8}
            y={props.g().yDe(r()!.altura) - 7}
            class="fill-foreground font-mono text-[13px] font-semibold"
          >
            p = {r()!.p}
          </text>
        </Show>
        <text
          x={props.g().xDe(r()!.clave)}
          y={props.g().abajo + 15}
          text-anchor="middle"
          class="fill-foreground font-mono text-[12px] font-semibold"
        >
          {num(r()!.clave)}
        </text>
      </g>
    </Show>
  );
}

const TONO_CELDA: Partial<Record<Tono, string>> = {
  hallado: "fill-gold/30 stroke-gold",
  mal: "fill-destructive/15 stroke-destructive",
};

function Celda(props: {
  g: () => Geo;
  k: () => number;
  valor: () => number;
  estado: () => "normal" | "ventana" | "mira" | "fuera";
  tono: () => Tono | undefined;
}) {
  let el: SVGGElement | undefined;
  const inicio = untrack(() => props.g().lugar(props.k()));
  createEffect(
    () => props.g().lugar(props.k()),
    (d, antes) => {
      if (!el) return;
      if (!antes || reducido()) return void gsap.set(el, d);
      if (antes.x !== d.x || antes.y !== d.y) gsap.to(el, { ...d, ...MUEVE });
    },
  );
  onCleanup(() => el && gsap.killTweensOf(el));
  const w = () => props.g().celdaW - 3;
  const claro = () => (props.estado() === "fuera" ? 0.32 : 1);
  return (
    <g
      ref={el}
      transform={`translate(${inicio.x} ${inicio.y})`}
      class="pointer-events-none"
    >
      <rect
        x="1.5"
        width={w()}
        height={props.g().celdaH}
        rx="6"
        stroke-width="1.5"
        opacity={claro()}
        data-foco={
          props.estado() === "mira" || props.estado() === "ventana"
            ? ""
            : undefined
        }
        class={[
          "transition-colors duration-200",
          TONO_CELDA[props.tono() ?? "tenue"] ?? "escena-cubeta",
        ]}
      />
      <text
        x={1.5 + w() / 2}
        y={props.g().celdaH / 2}
        text-anchor="middle"
        dominant-baseline="central"
        opacity={claro()}
        class={[
          "fill-foreground font-mono font-semibold",
          props.g().celdaW > 40
            ? "text-[16px]"
            : props.g().celdaW > 24
              ? "text-[12px]"
              : "text-[10px]",
        ]}
      >
        {props.valor()}
      </text>
    </g>
  );
}

function describir(f: FotoR) {
  const partes = [
    `${f.claves.length} claves en orden: ${f.claves.map(num).join(", ")}.`,
  ];
  if (f.recta)
    partes.push(
      `Recta de pendiente ${num(f.recta.a)} y corte ${num(f.recta.b)}.`,
    );
  if (f.franja !== undefined) partes.push(`Franja de más o menos ${f.franja}.`);
  if (f.rayo) partes.push(`Consulta de la clave ${num(f.rayo.clave)}.`);
  if (f.ventana)
    partes.push(`Ventana de la posición ${f.ventana[0]} a la ${f.ventana[1]}.`);
  if (f.mid !== undefined) partes.push(`Mirando la posición ${f.mid}.`);
  if (f.tramos) partes.push(`${f.tramos.length} tramos con su recta.`);
  return partes.join(" ");
}

export function Plano(props: {
  foto: () => FotoR;
  angosto: () => boolean;
  tocable?: (() => boolean) | undefined;
  tocar?: ((k: number) => void) | undefined;
  capa?: ((g: () => Geo) => JSX.Element) | undefined;
  directo?: (() => boolean) | undefined;
}) {
  const clip = createUniqueId();
  const f = props.foto;
  const g = createMemo(() => geometria(f(), props.angosto()));
  const ranuras = () => (f().celdas ?? f().claves).length;

  const ejeX = () => {
    const [d0, d1] = f().dominio;
    const pasos = props.angosto() ? 3 : 5;
    return Array.from({ length: pasos }, (_, k) =>
      Math.round(d0 + ((d1 - d0) * k) / (pasos - 1)),
    );
  };
  const ejeY = () => {
    const ultimo = f().alto - 1;
    return ultimo < 6
      ? Array.from({ length: ultimo + 1 }, (_, k) => k)
      : [0, Math.round(ultimo / 3), Math.round((2 * ultimo) / 3), ultimo];
  };

  const escalera = () => {
    const { claves, dominio } = f();
    const m = g();
    let d = `M ${m.izq} ${m.yDe(0)}`;
    claves.forEach((k, i) => {
      d += ` H ${m.xDe(k)} V ${m.yDe(i + 1)}`;
    });
    return `${d} H ${m.xDe(dominio[1])}`;
  };

  const idDe = (i: number) => (f().porClave ? `c${f().claves[i]}` : `i${i}`);
  const puntos = createMemo(() => {
    const mapa = new Map<string, number>();
    f().claves.forEach((_, i) => mapa.set(idDe(i), i));
    return mapa;
  });
  const idsPuntos = createMemo(() => [...puntos().keys()]);

  const celdas = createMemo(() => {
    const lista = f().celdas ?? f().claves;
    const mapa = new Map<string, { k: number; valor: number }>();
    lista.forEach((valor, k) => {
      if (valor !== null)
        mapa.set(f().porClave ? `c${valor}` : `i${k}`, { k, valor });
    });
    return mapa;
  });
  const idsCeldas = createMemo(() => [...celdas().keys()]);
  const estadoCelda = (k: number) => {
    const { ventana, vivas, mid } = f();
    if (mid === k) return "mira" as const;
    if (vivas) return k >= vivas[0] && k <= vivas[1] ? "ventana" : "fuera";
    if (ventana)
      return k >= ventana[0] && k <= ventana[1] ? "ventana" : "fuera";
    return "normal" as const;
  };

  const chipX = (k: number) => g().lugar(k).x + g().celdaW / 2;

  return (
    <svg
      role="group"
      aria-label={describir(f())}
      viewBox={`0 0 ${g().ancho} ${g().alto}`}
      class="h-auto w-full text-foreground"
    >
      <defs>
        <clipPath id={clip}>
          <rect
            x={g().izq}
            y={g().arriba}
            width={g().der - g().izq}
            height={Math.max(1, g().abajo - g().arriba)}
          />
        </clipPath>
      </defs>

      <Show when={!f().sinGrafica}>
        <text
          x={g().izq + 2}
          y={g().arriba + 2}
          class="fill-muted-foreground text-[12px]"
        >
          posición
        </text>
        <line
          x1={g().izq}
          x2={g().izq}
          y1={g().arriba}
          y2={g().abajo}
          class="stroke-border"
        />
        <line
          x1={g().izq}
          x2={g().der}
          y1={g().abajo}
          y2={g().abajo}
          class="stroke-border"
        />
        <For each={ejeY()}>
          {(p) => (
            <text
              x={g().izq - 6}
              y={g().yDe(p)}
              text-anchor="end"
              dominant-baseline="central"
              class="fill-muted-foreground font-mono text-[11px]"
            >
              {p}
            </text>
          )}
        </For>
        <Show when={!f().rayo}>
          <For each={ejeX()}>
            {(k, i) => (
              <text
                x={g().xDe(k)}
                y={g().abajo + 15}
                text-anchor={
                  i() === 0
                    ? "start"
                    : i() === ejeX().length - 1
                      ? "end"
                      : "middle"
                }
                class="fill-muted-foreground font-mono text-[11px]"
              >
                {num(k)}
              </text>
            )}
          </For>
        </Show>
        <text
          x={g().der}
          y={g().abajo + 30}
          text-anchor="end"
          class="fill-muted-foreground text-[12px]"
        >
          clave →
        </text>

        <Show when={f().cajas}>
          <For each={f().cajas}>
            {(c) => (
              <rect
                x={g().xDe(c.menor)}
                y={g().yDe(c.hasta + 0.4)}
                width={Math.max(3, g().xDe(c.mayor) - g().xDe(c.menor))}
                height={g().yDe(c.desde - 0.4) - g().yDe(c.hasta + 0.4)}
                rx="4"
                stroke-width="1.5"
                opacity={c.tono === "tenue" ? 0.4 : 1}
                class={
                  c.tono === "foco"
                    ? "fill-gold/20 stroke-gold"
                    : "fill-foreground/5 stroke-border"
                }
              />
            )}
          </For>
        </Show>

        <Show when={f().escalera}>
          <path
            d={escalera()}
            stroke-width="2"
            class="pointer-events-none fill-none stroke-muted-foreground"
          />
        </Show>

        <Show when={f().vieja}>
          <line
            clip-path={`url(#${clip})`}
            x1={g().izq}
            x2={g().der}
            y1={g().yDe(evaluar(f().vieja!, f().dominio[0]))}
            y2={g().yDe(evaluar(f().vieja!, f().dominio[1]))}
            stroke-width="2"
            stroke-dasharray="6 5"
            class="stroke-muted-foreground"
          />
        </Show>

        <RectaMovil
          g={g}
          recta={() => f().recta}
          franja={() => f().franja}
          dominio={() => f().dominio}
          clip={clip}
          directo={props.directo}
        />

        <Show when={f().tramos}>
          <g clip-path={`url(#${clip})`} class="pointer-events-none">
            <For each={f().tramos}>
              {(t, i) => {
                const k0 = () => f().claves[t.desde]!;
                const k1 = () => f().claves[t.hasta]!;
                return (
                  <line
                    x1={g().xDe(k0()) - 4}
                    x2={g().xDe(k1()) + 4}
                    y1={g().yDe(evaluar(t.recta, k0()))}
                    y2={g().yDe(evaluar(t.recta, k1()))}
                    stroke-width="3"
                    stroke-linecap="round"
                    class={
                      t.tono === "foco"
                        ? "stroke-gold"
                        : i() % 2
                          ? "stroke-muted-foreground"
                          : "stroke-foreground"
                    }
                  />
                );
              }}
            </For>
          </g>
        </Show>

        <For each={f().residuos ?? []}>
          {(i) => {
            const clave = () => f().claves[i]!;
            return (
              <Show when={f().recta}>
                <line
                  x1={g().xDe(clave())}
                  x2={g().xDe(clave())}
                  y1={g().yDe(i)}
                  y2={g().yDe(evaluar(f().recta!, clave()))}
                  stroke-width="2"
                  class={
                    f().tonos?.[i] === "foco"
                      ? "stroke-gold"
                      : "stroke-muted-foreground"
                  }
                />
              </Show>
            );
          }}
        </For>

        <For each={idsPuntos()}>
          {(id) => {
            const i = () => puntos().get(id) ?? 0;
            const clave = () => f().claves[i()] ?? 0;
            return (
              <Punto
                x={() => g().xDe(clave())}
                y={() => g().yDe(i())}
                visible={() => i() < (f().visibles ?? f().claves.length)}
                tono={() => f().tonos?.[i()]}
                r={props.angosto() ? 3.5 : 5}
              />
            );
          }}
        </For>

        <Rayo g={g} f={f} />
      </Show>

      <For each={Array.from({ length: ranuras() }, (_, k) => k)}>
        {(k) => {
          const tocable = () => (f().tocables && props.tocable?.()) ?? false;
          const elegir = () => {
            if (tocable()) props.tocar?.(k);
          };
          const lugar = () => g().lugar(k);
          return (
            <g
              role={tocable() ? "button" : undefined}
              tabindex={tocable() ? 0 : undefined}
              aria-label={
                tocable()
                  ? `Posición ${k}, con ${f().claves[k] ?? "nada"}`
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
                x={lugar().x + 1.5}
                y={lugar().y}
                width={g().celdaW - 3}
                height={g().celdaH}
                rx="6"
                stroke-width="1.5"
                stroke-dasharray="3 4"
                data-elegible={tocable() ? "" : undefined}
                class="escena-cubeta fill-none"
              />
              <text
                x={lugar().x + g().celdaW / 2}
                y={lugar().y + g().celdaH + 12}
                text-anchor="middle"
                class="pointer-events-none fill-muted-foreground font-mono text-[10px]"
              >
                {k}
              </text>
            </g>
          );
        }}
      </For>

      <For each={idsCeldas()}>
        {(id) => {
          const c = () => celdas().get(id);
          return (
            <Celda
              g={g}
              k={() => c()?.k ?? 0}
              valor={() => c()?.valor ?? 0}
              estado={() => estadoCelda(c()?.k ?? 0)}
              tono={() => f().tonos?.[c()?.k ?? -1]}
            />
          );
        }}
      </For>

      <Show when={f().mid !== undefined}>
        <path
          d={`M ${chipX(f().mid!) - 6} ${g().lugar(f().mid!).y - 9} h 12 l -6 7 z`}
          class="pointer-events-none fill-gold transition-transform"
        />
      </Show>

      <Show when={f().bufer}>
        <g class="pointer-events-none">
          <text
            x={g().ancho / 2}
            y={g().alto - 46}
            text-anchor="middle"
            class="fill-muted-foreground text-[12px]"
          >
            búfer: claves nuevas, aparte del array
          </text>
          <For each={f().bufer}>
            {(v, k) => (
              <g
                transform={`translate(${g().ancho / 2 + (k() - f().bufer!.length / 2) * 52} ${g().alto - 38})`}
              >
                <rect
                  x="2"
                  width="48"
                  height="32"
                  rx="6"
                  stroke-width="1.5"
                  class="fill-gold/20 stroke-gold"
                />
                <text
                  x="26"
                  y="16"
                  text-anchor="middle"
                  dominant-baseline="central"
                  class="fill-foreground font-mono text-[14px] font-semibold"
                >
                  {v}
                </text>
              </g>
            )}
          </For>
        </g>
      </Show>

      {props.capa?.(g)}
    </svg>
  );
}

export function Areas(props: {
  areas: readonly {
    nombre: string;
    bytes: number;
    foco?: boolean | undefined;
  }[];
  rotulo: (b: number) => string;
  angosto: () => boolean;
}) {
  const ANCHO = () => (props.angosto() ? 340 : 700);
  const LADO = () => (props.angosto() ? 150 : 260);
  const mayor = () => Math.max(...props.areas.map((a) => a.bytes));
  const lado = (b: number) =>
    b === 0 ? 0 : Math.max(1.5, LADO() * Math.sqrt(b / mayor()));
  const columna = () => ANCHO() / props.areas.length;
  return (
    <svg
      role="img"
      aria-label={props.areas
        .map((a) => `${a.nombre}: ${props.rotulo(a.bytes)}`)
        .join(". ")}
      viewBox={`0 0 ${ANCHO()} ${LADO() + 58}`}
      class="h-auto w-full text-foreground"
    >
      <For each={props.areas}>
        {(a, k) => {
          const l = () => lado(a.bytes);
          const x = () => columna() * k() + columna() / 2;
          return (
            <g>
              <rect
                x={x() - l() / 2}
                y={LADO() + 4 - l()}
                width={l()}
                height={l()}
                rx={l() > 12 ? 4 : 0}
                stroke-width="1.5"
                class={
                  a.foco
                    ? "fill-gold/40 stroke-gold"
                    : "fill-foreground/10 stroke-foreground/50"
                }
              />
              <text
                x={x()}
                y={LADO() + 26}
                text-anchor="middle"
                class="fill-foreground font-mono text-[14px] font-semibold"
              >
                {props.rotulo(a.bytes)}
              </text>
              <text
                x={x()}
                y={LADO() + 46}
                text-anchor="middle"
                class="fill-muted-foreground text-[12px]"
              >
                {a.nombre}
              </text>
            </g>
          );
        }}
      </For>
    </svg>
  );
}
