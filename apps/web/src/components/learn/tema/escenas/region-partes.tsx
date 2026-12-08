/** @jsxImportSource @solidjs/web */
import { For, Show, createEffect, onCleanup } from "solid-js";
import { createMemo } from "@lib/reactivo";
import { gsap } from "gsap";
import {
  TALLER,
  comoRecta,
  tocar,
  type Par,
  type Restriccion,
  type Variables,
  type Ventana,
} from "@lib/study/escenas/programacion-lineal";
import { reducido } from "./comun";
import { Vuelo, usarAncho } from "./alg-pasos";

export const RAIZ = "escena vidrio not-prose flex flex-col gap-4 p-3 sm:p-5";

export interface MarcaPlano {
  x: number;
  y: number;
  etiqueta?: string | undefined;
  detalle?: string | undefined;
  tipo: "base" | "foco" | "vecina" | "fuera" | "tenue";
  alTocar?: (() => void) | undefined;
  aria?: string | undefined;
}

export interface RectaPlano {
  r: Restriccion;
  estado?: "activa" | "normal" | "tenue" | "cota" | undefined;
  texto?: string | undefined;
}

export interface VistaPlano {
  ventana: Ventana;
  variables?: Variables | undefined;
  nombres?: readonly [string, string] | undefined;
  poligono?: readonly Par[] | undefined;
  quitado?: readonly Par[] | undefined;
  fantasma?: readonly Par[] | undefined;
  rectas?: readonly RectaPlano[] | undefined;
  objetivo?:
    | { o: readonly [number, number]; z: number; texto?: string | undefined }
    | undefined;
  camino?: readonly Par[] | undefined;
  viajero?: { x: number; y: number; roto?: boolean | undefined } | undefined;
  marcas?: readonly MarcaPlano[] | undefined;
  trazo?: { de: Par; a: Par } | undefined;
  rejilla?: readonly Par[] | undefined;
}

const M = { izq: 34, der: 16, arr: 26, aba: 42 };
const LETRA = 7.2;
const ALTO_LINEA = 15;
const PUNTOS_DE_RECTA = [
  0.5, 0.35, 0.65, 0.2, 0.8, 0.1, 0.9, 0.42, 0.58, 0.28, 0.72,
];

interface Caja {
  x0: number;
  y0: number;
  x1: number;
  y1: number;
}

const choca = (a: Caja, b: Caja) =>
  a.x0 < b.x1 && b.x0 < a.x1 && a.y0 < b.y1 && b.y0 < a.y1;
const cabe = (a: Caja, l: Caja) =>
  a.x0 >= l.x0 && a.x1 <= l.x1 && a.y0 >= l.y0 && a.y1 <= l.y1;

function elegir(
  candidatas: readonly Caja[],
  limite: Caja,
  ocupadas: Caja[],
): Caja {
  const buena =
    candidatas.find(
      (c) => cabe(c, limite) && !ocupadas.some((o) => choca(c, o)),
    ) ??
    candidatas.find((c) => cabe(c, limite)) ??
    candidatas[0]!;
  const dx =
    Math.max(limite.x0 - buena.x0, 0) - Math.max(buena.x1 - limite.x1, 0);
  const dy =
    Math.max(limite.y0 - buena.y0, 0) - Math.max(buena.y1 - limite.y1, 0);
  const lista = {
    x0: buena.x0 + dx,
    x1: buena.x1 + dx,
    y0: buena.y0 + dy,
    y1: buena.y1 + dy,
  };
  ocupadas.push(lista);
  return lista;
}

function pasoDeMarcas(tope: number, cuantas: number) {
  for (const base of [1, 2, 5, 10, 20, 50, 100, 200, 500, 1000])
    if (tope / base <= cuantas) return base;
  return 2000;
}

export function Plano(props: {
  vista: () => VistaPlano;
  titulo: () => string;
  altoMax?: number;
}) {
  let caja: HTMLDivElement | undefined;
  let quitado: SVGPathElement | undefined;
  const ancho = usarAncho(() => caja, 640);
  const alto = createMemo(() =>
    Math.max(250, Math.min(props.altoMax ?? 400, Math.round(ancho() * 0.82))),
  );
  const v = props.vista;
  const px = (x: number) =>
    M.izq + (x / v().ventana.x) * (ancho() - M.izq - M.der);
  const py = (y: number) =>
    alto() - M.aba - (y / v().ventana.y) * (alto() - M.arr - M.aba);
  const camino = (p: readonly Par[]) =>
    p.length === 0
      ? ""
      : `M${p.map(([x, y]) => `${px(x).toFixed(1)} ${py(y).toFixed(1)}`).join("L")}Z`;
  const marcasEje = (tope: number, cuantas: number) => {
    const base = pasoDeMarcas(tope, cuantas);
    return Array.from(
      { length: Math.floor(tope / base) + 1 },
      (_, k) => k * base,
    );
  };
  const nombreX = () =>
    `${v().variables?.[0] ?? "x"}${v().nombres ? `, ${v().nombres![0]}` : ""}`;
  const nombreY = () =>
    `${v().variables?.[1] ?? "y"}${v().nombres ? `, ${v().nombres![1]}` : ""}`;

  const extremos = (a: number, b: number, c: number) => {
    const { x, y } = v().ventana;
    const borde: Par[] = [
      [0, 0],
      [x, 0],
      [x, y],
      [0, y],
    ];
    return tocar(borde, [a, b], c);
  };

  const rectas = createMemo(() => {
    const lista: (RectaPlano & { dorada?: boolean })[] = [
      ...(v().rectas ?? []),
    ];
    const o = v().objetivo;
    if (o) {
      lista.push({
        r: { a: o.o[0], b: o.o[1], c: o.z },
        dorada: true,
        ...(o.texto ? { texto: o.texto } : {}),
      });
    }
    return lista
      .map((l) => ({ ...l, tramo: extremos(l.r.a, l.r.b, l.r.c) }))
      .filter((l) => l.tramo.length === 2);
  });

  const contacto = createMemo(() => {
    const o = v().objetivo;
    const p = v().poligono;
    return o && p ? tocar(p, o.o, o.z) : [];
  });

  const colocados = createMemo(() => {
    const marcas = v().marcas ?? [];
    const lienzo: Caja = {
      x0: M.izq + 2,
      y0: 2,
      x1: ancho() - 2,
      y1: alto() - M.aba - 2,
    };
    const ocupadas: Caja[] = marcas.map((m) => ({
      x0: px(m.x) - 9,
      x1: px(m.x) + 9,
      y0: py(m.y) - 9,
      y1: py(m.y) + 9,
    }));
    const cx = px(v().ventana.x / 2);
    const cy = py(v().ventana.y / 2);
    const textos = marcas.map((m) => {
      if (!m.etiqueta) return undefined;
      const lineas = m.detalle ? 2 : 1;
      const w = Math.max(m.etiqueta.length, m.detalle?.length ?? 0) * LETRA;
      const h = lineas * ALTO_LINEA;
      const x = px(m.x);
      const y = py(m.y);
      const d = 12;
      const haciaAfuera = x >= cx ? 1 : -1;
      const costado = haciaAfuera > 0 ? d : -w - d;
      const contrario = haciaAfuera > 0 ? -w - d : d;
      const sube = y > cy ? -1 : 1;
      const alturas = [
        sube > 0 ? 2 : -h - 2,
        sube > 0 ? -h - 2 : 2,
        sube > 0 ? d + ALTO_LINEA : -h - d - ALTO_LINEA,
        sube > 0 ? -h - d - ALTO_LINEA : d + ALTO_LINEA,
        sube > 0 ? d + 2 * ALTO_LINEA : -h - d - 2 * ALTO_LINEA,
      ];
      const opciones: Caja[] = alturas
        .flatMap((dy) => [costado, -w / 2, contrario].map((dx) => [dx, dy]))
        .map(([dx, dy]) => ({
          x0: x + dx!,
          y0: y + dy!,
          x1: x + dx! + w,
          y1: y + dy! + h,
        }));
      return elegir(opciones, lienzo, ocupadas);
    });
    const pastillas = rectas().flatMap((l) => {
      const texto = l.texto ?? l.r.nombre ?? comoRecta(l.r);
      const w = texto.length * LETRA + 12;
      const h = 20;
      const [a, b] = l.tramo as [Par, Par];
      const opciones = [0, -24, 24, -42, 42].flatMap((dy) =>
        PUNTOS_DE_RECTA.map((t) => {
          const x = px(a[0] + t * (b[0] - a[0]));
          const y = py(a[1] + t * (b[1] - a[1])) + dy;
          return { x0: x - w / 2, x1: x + w / 2, y0: y - h / 2, y1: y + h / 2 };
        }),
      );
      const libre = opciones.some(
        (c) => cabe(c, lienzo) && !ocupadas.some((o) => choca(c, o)),
      );
      if (!libre && l.estado === "tenue") return [];
      return [{ caja: elegir(opciones, lienzo, ocupadas), texto, recta: l }];
    });
    return { textos, pastillas };
  });

  createEffect(
    () => v().quitado,
    (q) => {
      if (!quitado || !q || reducido()) return;
      gsap.fromTo(
        quitado,
        { opacity: 1 },
        { opacity: 0.45, duration: 0.7, ease: "power2.out" },
      );
    },
  );
  onCleanup(() => quitado && gsap.killTweensOf(quitado));

  const trazoRecta = (e: RectaPlano["estado"], dorada?: boolean) =>
    dorada
      ? "stroke-gold"
      : e === "activa"
        ? "stroke-foreground"
        : e === "tenue"
          ? "stroke-muted-foreground/40"
          : e === "cota"
            ? "stroke-foreground"
            : "stroke-muted-foreground";

  return (
    <div ref={caja} class="min-w-0 w-full">
      <svg
        role="img"
        aria-label={props.titulo()}
        viewBox={`0 0 ${ancho()} ${alto()}`}
        class="block h-auto w-full text-foreground"
      >
        <Show when={v().quitado?.length}>
          <path
            ref={quitado}
            d={camino(v().quitado ?? [])}
            class="fill-destructive/20 stroke-destructive/50"
            stroke-dasharray="4 4"
          />
        </Show>
        <path
          d={camino(v().poligono ?? [])}
          stroke-width="1.5"
          class="fill-foreground/12 stroke-foreground/50"
        />
        <Show when={v().fantasma}>
          <path
            d={camino(v().fantasma ?? [])}
            fill="none"
            stroke-dasharray="3 5"
            stroke-width="1.5"
            class="stroke-muted-foreground"
          />
        </Show>

        <line
          x1={M.izq}
          x2={ancho() - M.der}
          y1={py(0)}
          y2={py(0)}
          class="stroke-foreground/70"
        />
        <line
          x1={M.izq}
          x2={M.izq}
          y1={py(0)}
          y2={py(v().ventana.y)}
          class="stroke-foreground/70"
        />
        <For
          keyed={false}
          each={marcasEje(v().ventana.x, Math.floor((ancho() - 60) / 40))}
        >
          {(k) => (
            <text
              x={px(k())}
              y={py(0) + 16}
              text-anchor="middle"
              class="fill-muted-foreground font-mono text-[12px]"
            >
              {k()}
            </text>
          )}
        </For>
        <For
          keyed={false}
          each={marcasEje(v().ventana.y, Math.floor((alto() - 80) / 34))}
        >
          {(k) => (
            <text
              x={M.izq - 6}
              y={py(k()) + 4}
              text-anchor="end"
              class="fill-muted-foreground font-mono text-[12px]"
            >
              {k()}
            </text>
          )}
        </For>
        <text
          x={ancho() - M.der}
          y={py(0) + 34}
          text-anchor="end"
          class="fill-muted-foreground text-[12px]"
        >
          {nombreX()}
        </text>
        <text
          x={M.izq}
          y={14}
          text-anchor="middle"
          class="fill-muted-foreground text-[12px]"
        >
          {nombreY()}
        </text>

        <For keyed={false} each={v().rejilla ?? []}>
          {(p) => (
            <circle
              cx={px(p()[0])}
              cy={py(p()[1])}
              r="2.5"
              class="fill-foreground/70"
            />
          )}
        </For>

        <For keyed={false} each={rectas()}>
          {(l) => (
            <line
              x1={px(l().tramo[0]![0])}
              y1={py(l().tramo[0]![1])}
              x2={px(l().tramo[1]![0])}
              y2={py(l().tramo[1]![1])}
              stroke-width={l().estado === "activa" ? 2.5 : 1.5}
              stroke-dasharray={
                l().dorada || l().estado === "cota" ? "6 5" : undefined
              }
              class={trazoRecta(l().estado, l().dorada)}
            />
          )}
        </For>

        <Show when={contacto().length === 2}>
          <line
            x1={px(contacto()[0]![0])}
            y1={py(contacto()[0]![1])}
            x2={px(contacto()[1]![0])}
            y2={py(contacto()[1]![1])}
            stroke-width="5"
            stroke-linecap="round"
            class="stroke-gold"
          />
        </Show>

        <Show when={v().camino?.length}>
          <polyline
            points={(v().camino ?? [])
              .map(([x, y]) => `${px(x)},${py(y)}`)
              .join(" ")}
            fill="none"
            stroke-width="4"
            stroke-linejoin="round"
            stroke-linecap="round"
            class="stroke-gold"
          />
        </Show>

        <Show when={v().trazo} keyed>
          {(t) => (
            <line
              x1={px(t.de[0])}
              y1={py(t.de[1])}
              x2={px(t.a[0])}
              y2={py(t.a[1])}
              stroke-width="2.5"
              stroke-dasharray="7 6"
              class="stroke-destructive"
            />
          )}
        </Show>

        <For keyed={false} each={colocados().pastillas}>
          {(c) => (
            <g>
              <rect
                x={c().caja.x0}
                y={c().caja.y0}
                width={c().caja.x1 - c().caja.x0}
                height={c().caja.y1 - c().caja.y0}
                rx="10"
                class={
                  c().recta.estado === "activa" || c().recta.dorada
                    ? "fill-background stroke-foreground/60"
                    : "fill-background/90 stroke-border"
                }
              />
              <text
                x={(c().caja.x0 + c().caja.x1) / 2}
                y={(c().caja.y0 + c().caja.y1) / 2}
                text-anchor="middle"
                dominant-baseline="central"
                class="fill-foreground font-mono text-[12px]"
              >
                {c().texto}
              </text>
            </g>
          )}
        </For>

        <For keyed={false} each={v().marcas ?? []}>
          {(m, k) => (
            <Marca
              m={m}
              x={() => px(m().x)}
              y={() => py(m().y)}
              texto={() => colocados().textos[k]}
            />
          )}
        </For>

        <Show when={v().viajero}>
          <Vuelo
            x={() => px(v().viajero?.x ?? 0)}
            y={() => py(v().viajero?.y ?? 0)}
          >
            <Show
              when={v().viajero?.roto}
              fallback={
                <>
                  <circle r="13" class="fill-gold/30" />
                  <circle
                    r="8"
                    class="fill-gold stroke-background"
                    stroke-width="2"
                  />
                </>
              }
            >
              <path
                d="M-7 -7L7 7M-7 7L7 -7"
                stroke-width="4"
                stroke-linecap="round"
                class="stroke-destructive"
              />
            </Show>
          </Vuelo>
        </Show>
      </svg>
    </div>
  );
}

function Marca(props: {
  m: () => MarcaPlano;
  x: () => number;
  y: () => number;
  texto: () => Caja | undefined;
}) {
  const tipo = () => props.m().tipo;
  return (
    <g>
      <Show when={tipo() === "fuera"}>
        <path
          d={`M${props.x() - 6} ${props.y() - 6}L${props.x() + 6} ${props.y() + 6}M${props.x() - 6} ${props.y() + 6}L${props.x() + 6} ${props.y() - 6}`}
          stroke-width="3"
          stroke-linecap="round"
          class="stroke-destructive"
        />
      </Show>
      <Show when={tipo() === "vecina"}>
        <circle
          cx={props.x()}
          cy={props.y()}
          r="8"
          fill="none"
          stroke-width="2.5"
          class="stroke-gold"
        />
      </Show>
      <Show when={tipo() === "foco"}>
        <rect
          x={props.x() - 7}
          y={props.y() - 7}
          width="14"
          height="14"
          transform={`rotate(45 ${props.x()} ${props.y()})`}
          stroke-width="2"
          class="fill-gold stroke-background"
        />
      </Show>
      <Show when={tipo() === "base" || tipo() === "tenue"}>
        <circle
          cx={props.x()}
          cy={props.y()}
          r={tipo() === "base" ? 5 : 3.5}
          class={
            tipo() === "base" ? "fill-foreground" : "fill-muted-foreground"
          }
        />
      </Show>
      <Show when={props.texto()} keyed>
        {(c) => (
          <text
            x={c.x0}
            y={c.y0 + 12}
            class="fill-foreground stroke-background font-mono text-[12px] font-semibold [paint-order:stroke]"
            stroke-width="3"
          >
            {props.m().etiqueta}
            <Show when={props.m().detalle}>
              <tspan x={c.x0} dy={ALTO_LINEA} class="font-normal">
                {props.m().detalle}
              </tspan>
            </Show>
          </text>
        )}
      </Show>
      <Show when={props.m().alTocar}>
        <circle
          cx={props.x()}
          cy={props.y()}
          r="22"
          role="button"
          tabindex="0"
          aria-label={props.m().aria ?? props.m().etiqueta}
          fill="transparent"
          class="cursor-pointer outline-none focus-visible:stroke-foreground"
          stroke-width="2"
          onClick={() => props.m().alTocar?.()}
          onKeyDown={(e) => {
            if (e.key === "Enter" || e.key === " ") {
              e.preventDefault();
              props.m().alTocar?.();
            }
          }}
        />
      </Show>
    </g>
  );
}

export function Control(props: {
  nombre: string;
  min: number;
  max: number;
  paso: number;
  valor: () => number;
  texto: () => string;
  alCambiar: (v: number) => void;
}) {
  return (
    <label class="flex min-h-11 min-w-48 flex-1 items-center gap-3 type-caption text-muted-foreground">
      <span class="w-16 shrink-0">{props.nombre}</span>
      <input
        type="range"
        min={props.min}
        max={props.max}
        step={props.paso}
        value={props.valor()}
        class="min-w-0 flex-1 accent-(--gold)"
        onInput={(e) => props.alCambiar(e.currentTarget.valueAsNumber)}
      />
      <span class="w-14 shrink-0 text-right font-mono text-foreground">
        {props.texto()}
      </span>
    </label>
  );
}

export const conNombres = (rs: readonly Restriccion[]) =>
  rs.map(
    (r) =>
      TALLER.restricciones.find(
        (t) => t.a === r.a && t.b === r.b && t.c === r.c,
      ) ?? r,
  );

export function Nota(props: { children: string }) {
  return <p class="m-0 type-caption text-muted-foreground">{props.children}</p>;
}
