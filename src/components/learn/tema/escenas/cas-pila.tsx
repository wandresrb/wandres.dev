/** @jsxImportSource @solidjs/web */
import { gsap } from "gsap";
import {
  For,
  Show,
  createEffect,
  createMemo,
  createSignal,
  onCleanup,
  untrack,
} from "solid-js";
import type { NodoFoto, PilaFoto } from "@lib/study/escenas/sin-bloqueo-foto";
import { reducido } from "./comun";

interface Punto {
  x: number;
  y: number;
}

const ALTO_NODO = 44;
const FILA_PILA = 64;
const FILA_FUERA = 148;
const ALTO = 222;

const medidas = (angosto: boolean) =>
  angosto
    ? { ancho: 332, nodo: 50, paso: 65, x0: 6 }
    : { ancho: 392, nodo: 56, paso: 74, x0: 8 };

function destinos(pila: PilaFoto, angosto: boolean) {
  const g = medidas(angosto);
  const mapa = new Map<number, Punto>();
  const dentro = pila.nodos.filter((n) => n.lugar === "pila");
  dentro.forEach((n, k) =>
    mapa.set(n.dir, { x: g.x0 + k * g.paso, y: FILA_PILA }),
  );
  const fuera = pila.nodos.filter((n) => n.lugar !== "pila");
  const delB = fuera.filter((n) => n.dueno === "B");
  const resto = fuera.filter((n) => n.dueno !== "B");
  resto
    .sort((a, b) => Number(Boolean(b.dueno)) - Number(Boolean(a.dueno)))
    .forEach((n, k) =>
      mapa.set(n.dir, { x: g.x0 + k * g.paso, y: FILA_FUERA }),
    );
  delB.forEach((n, k) =>
    mapa.set(n.dir, {
      x: g.ancho - g.x0 - g.nodo - k * g.paso,
      y: FILA_FUERA,
    }),
  );
  return mapa;
}

function mezcla(a: Map<number, Punto>, b: Map<number, Punto>, t: number) {
  const mapa = new Map<number, Punto>();
  for (const [d, p] of b) {
    const q = a.get(d) ?? { x: p.x, y: p.y - 18 };
    mapa.set(d, { x: q.x + (p.x - q.x) * t, y: q.y + (p.y - q.y) * t });
  }
  return mapa;
}

const LUGAR: Record<NodoFoto["lugar"], string> = {
  pila: "",
  perdido: "perdido",
  libre: "liberado",
  apartado: "apartado",
  privado: "privado",
};

const describir = (p: PilaFoto) => {
  const dentro = p.nodos
    .filter((n) => n.lugar === "pila")
    .map((n) => `${n.valor} en @${n.dir}${n.mal ? ", liberado" : ""}`);
  const fuera = p.nodos
    .filter((n) => n.lugar !== "pila")
    .map((n) => `${n.valor} en @${n.dir}, ${LUGAR[n.lugar]}`);
  return `Pila: ${dentro.join(", ") || "vacía"}.${fuera.length ? ` Fuera: ${fuera.join("; ")}.` : ""}`;
};

function flecha(a: Punto, b: Punto, w: number) {
  const mismaFila = Math.abs(a.y - b.y) < 4;
  const [x1, y1, x2, y2] =
    mismaFila && b.x >= a.x
      ? [a.x + w, a.y + ALTO_NODO / 2, b.x, b.y + ALTO_NODO / 2]
      : [a.x + w / 2, a.y, b.x + w / 2, b.y + ALTO_NODO];
  const curva = mismaFila && b.x >= a.x ? 0 : 30;
  const d = `M${x1} ${y1} C${x1} ${y1 - curva} ${x2} ${y2 + curva} ${x2} ${y2}`;
  const giro = curva ? Math.PI / -2 : Math.atan2(y2 - y1, x2 - x1);
  const punta = (r: number) =>
    `${x2 - 7 * Math.cos(giro + r)} ${y2 - 7 * Math.sin(giro + r)}`;
  return { d, punta: `${x2} ${y2} ${punta(0.5)} ${punta(-0.5)}` };
}

export function Pila(props: { pila: () => PilaFoto; angosto: () => boolean }) {
  const g = createMemo(() => medidas(props.angosto()));
  const meta = createMemo(() => destinos(props.pila(), props.angosto()));
  const [pos, setPos] = createSignal(meta());
  let vuelo: gsap.core.Tween | undefined;
  createEffect(
    meta,
    (d) => {
      vuelo?.kill();
      if (reducido()) return void setPos(d);
      const desde = untrack(pos);
      const t = { v: 0 };
      vuelo = gsap.to(t, {
        v: 1,
        duration: 0.55,
        ease: "power2.inOut",
        onUpdate: () => setPos(mezcla(desde, d, t.v)),
      });
    },
    { defer: true },
  );
  onCleanup(() => vuelo?.kill());

  const en = (d: number) => pos().get(d) ?? meta().get(d);
  const primera = () => props.pila().nodos.find((n) => n.lugar === "pila");
  const enlaces = createMemo(() =>
    props.pila().nodos.flatMap((n) => {
      if (n.sig === null) return [];
      const a = en(n.dir);
      const b = en(n.sig);
      if (!a || !b) return [];
      return [
        {
          ...flecha(a, b, g().nodo),
          mal: n.lugar !== "pila" && n.lugar !== "privado",
          suelta: n.mal,
        },
      ];
    }),
  );
  const entrada = () => {
    const p = primera();
    const b = p && en(p.dir);
    if (!b) return undefined;
    const x1 = g().x0 + 24;
    const x2 = b.x + g().nodo / 2;
    return {
      d: `M${x1} 40 C${x1} 50 ${x2} ${b.y - 12} ${x2} ${b.y}`,
      punta: `${x2} ${b.y} ${x2 - 4} ${b.y - 7} ${x2 + 4} ${b.y - 7}`,
    };
  };
  const tono = (n: NodoFoto) =>
    n.mal || n.lugar === "perdido"
      ? "fill-destructive/15 stroke-destructive"
      : n.foco
        ? "fill-gold/25 stroke-gold"
        : n.lugar === "pila"
          ? "fill-card stroke-border"
          : "fill-card/40 stroke-muted-foreground";
  return (
    <div class="flex flex-col gap-2">
      <svg
        role="img"
        aria-label={describir(props.pila())}
        viewBox={`0 0 ${g().ancho} ${ALTO}`}
        class="mx-auto h-auto w-full max-w-md"
      >
        <g data-sitio="cabeza">
          <rect
            x={g().x0}
            y="4"
            width="150"
            height="36"
            rx="8"
            stroke-width="1.5"
            class="escena-cubeta"
          />
          <text
            x={g().x0 + 75}
            y="22"
            text-anchor="middle"
            dominant-baseline="central"
            class="fill-current font-mono text-[14px] font-semibold"
          >
            {`cabeza ${props.pila().cabeza === null ? "nada" : `@${props.pila().cabeza}`}${
              props.pila().version === undefined
                ? ""
                : `, ${props.pila().version}`
            }`}
          </text>
        </g>
        <Show when={entrada()}>
          {(f) => (
            <g class="fill-muted-foreground stroke-muted-foreground">
              <path d={f().d} fill="none" stroke-width="1.5" />
              <polygon points={f().punta} stroke="none" />
            </g>
          )}
        </Show>
        <For each={enlaces()}>
          {(e) => (
            <g
              class={
                e.mal
                  ? "fill-destructive stroke-destructive"
                  : "fill-muted-foreground stroke-muted-foreground"
              }
            >
              <path
                d={e.d}
                fill="none"
                stroke-width="1.5"
                stroke-dasharray={e.mal || e.suelta ? "4 3" : undefined}
              />
              <polygon points={e.punta} stroke="none" />
            </g>
          )}
        </For>
        <For each={props.pila().nodos}>
          {(n) => {
            const p = () => en(n.dir) ?? { x: 0, y: 0 };
            return (
              <g
                data-sitio={`n${n.dir}`}
                transform={`translate(${p().x} ${p().y})`}
              >
                <rect
                  width={g().nodo}
                  height={ALTO_NODO}
                  rx="8"
                  stroke-width="1.5"
                  stroke-dasharray={
                    n.lugar === "pila" && !n.mal ? undefined : "4 3"
                  }
                  class={tono(n)}
                />
                <text
                  x={g().nodo / 2}
                  y="17"
                  text-anchor="middle"
                  dominant-baseline="central"
                  class="fill-current font-mono text-[16px] font-semibold"
                >
                  {n.valor}
                </text>
                <text
                  x={g().nodo / 2}
                  y="34"
                  text-anchor="middle"
                  dominant-baseline="central"
                  class="fill-muted-foreground font-mono text-[11px]"
                >
                  {`@${n.dir}`}
                </text>
                <text
                  x={g().nodo / 2}
                  y={ALTO_NODO + 13}
                  text-anchor="middle"
                  class={[
                    "font-sans text-[11px]",
                    n.mal || n.lugar === "perdido"
                      ? "fill-destructive"
                      : "fill-muted-foreground",
                  ]}
                >
                  {n.mal
                    ? "liberado"
                    : n.lugar === "privado"
                      ? `solo ${n.dueno}`
                      : LUGAR[n.lugar]}
                </text>
                <text
                  x={g().nodo / 2}
                  y={ALTO_NODO + (n.mal || n.lugar !== "pila" ? 27 : 13)}
                  text-anchor="middle"
                  class="fill-current font-mono text-[11px] font-semibold"
                >
                  {n.marcas.join(" ")}
                </text>
              </g>
            );
          }}
        </For>
      </svg>
      <Show when={props.pila().historia.length > 1}>
        <p class="m-0 text-center type-caption text-muted-foreground">
          Valores de la cabeza: {props.pila().historia.join(" → ")}
        </p>
      </Show>
    </div>
  );
}
