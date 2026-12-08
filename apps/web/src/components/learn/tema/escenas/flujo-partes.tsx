/** @jsxImportSource @solidjs/web */
import { For, Show } from "solid-js";
import { createMemo } from "@lib/reactivo";
import type { JSX } from "@solidjs/web";
import type {
  Arista,
  Caja,
  Grafo,
  Posiciones,
} from "@lib/study/escenas/alg-grafo";
import {
  altoRed,
  claveDe,
  colocarRed,
  enCamino,
  esRetroceso,
  libre,
  type Corte,
  type Flujo,
  type Residual,
} from "@lib/study/escenas/flujo-maximo";
import {
  DibujoGrafo,
  RADIO,
  type EstadoArista,
  type EstadoVertice,
} from "./alg-grafo";
import { Vuelo, usarAncho } from "./alg-pasos";

export const CAMPO_RED = "Tu red: tuberías como s->a 3, separadas por comas";

export const NOTA = "m-0 type-caption text-muted-foreground";

const CURVA_RESIDUAL = 30;
const CURVA_TUBO = 16;

const ANCHO_MIN = 6;
const ANCHO_MAS = 16;

function trazoTubo(
  p: { x: number; y: number },
  q: { x: number; y: number },
  gemela: boolean,
) {
  const d = Math.hypot(q.x - p.x, q.y - p.y) || 1;
  const [ux, uy] = [(q.x - p.x) / d, (q.y - p.y) / d];
  const curva = gemela ? CURVA_TUBO : 0;
  const [x1, y1] = [p.x + ux * RADIO, p.y + uy * RADIO];
  const [x2, y2] = [q.x - ux * RADIO, q.y - uy * RADIO];
  const cx = (p.x + q.x) / 2 - uy * curva;
  const cy = (p.y + q.y) / 2 + ux * curva;
  return gemela
    ? `M${x1} ${y1} Q${cx} ${cy} ${x2} ${y2}`
    : `M${x1} ${y1} L${x2} ${y2}`;
}

export function Tubos(props: {
  g: () => Grafo;
  lugares: () => Posiciones;
  flujo: (x: Arista) => number;
}) {
  const tope = createMemo(() =>
    Math.max(3, ...props.g().aristas.map((x) => x.peso ?? 0)),
  );
  return (
    <For each={props.g().aristas}>
      {(x) => {
        const d = () => {
          const p = props.lugares();
          const [u, v] = [p[x.a], p[x.b]];
          if (!u || !v) return "";
          const gemela = props
            .g()
            .aristas.some((y) => y.a === x.b && y.b === x.a);
          return trazoTubo(u, v, gemela);
        };
        const ancho = () => ANCHO_MIN + (ANCHO_MAS * (x.peso ?? 0)) / tope();
        const agua = () =>
          ancho() * Math.min(1, props.flujo(x) / (x.peso || 1));
        return (
          <g>
            <path
              d={d()}
              fill="none"
              stroke-width={ancho()}
              class="stroke-foreground/10"
            />
            <path
              d={d()}
              fill="none"
              stroke-width={agua()}
              class="stroke-foreground/25 transition-[stroke-width] duration-300"
            />
            <Show when={props.flujo(x) > 0}>
              <path
                d={d()}
                fill="none"
                stroke-width={agua()}
                class="tubo-agua stroke-foreground/30"
              />
            </Show>
          </g>
        );
      }}
    </For>
  );
}

export function RedReal(props: {
  g: () => Grafo;
  flujo: () => Flujo;
  descripcion: () => string;
  alto?: (ancho: number) => number;
  colocacion?: (caja: Caja) => Posiciones;
  vertice?: (id: string) => EstadoVertice;
  arista?: (x: Arista) => EstadoArista;
  alElegirVertice?: ((id: string) => void) | undefined;
  elegible?: (id: string) => boolean;
  alElegirArista?: ((x: Arista) => void) | undefined;
  detras?: (caja: Caja) => JSX.Element;
}) {
  const lugares = (caja: Caja) =>
    props.colocacion?.(caja) ?? colocarRed(props.g(), caja);
  const flujo = (x: Arista) => props.flujo()[claveDe(x)] ?? 0;
  return (
    <DibujoGrafo
      grafo={props.g}
      descripcion={props.descripcion}
      alto={(ancho) => props.alto?.(ancho) ?? altoRed(props.g(), ancho)}
      colocacion={lugares}
      fondo={(caja) => (
        <>
          {props.detras?.(caja)}
          <Tubos g={props.g} lugares={() => lugares(caja)} flujo={flujo} />
        </>
      )}
      vertice={props.vertice}
      arista={(x) => ({
        rotulo: `${flujo(x)}/${x.peso}`,
        ...props.arista?.(x),
      })}
      alElegirVertice={props.alElegirVertice}
      elegible={props.elegible}
      alElegirArista={props.alElegirArista}
    />
  );
}

export function RedResidual(props: {
  g: () => Grafo;
  r: () => Residual;
  camino: () => readonly string[];
  descripcion: () => string;
  alto?: (ancho: number) => number;
  vertice?: (id: string) => EstadoVertice;
  brilla?: (x: Arista) => boolean;
  alElegirVertice?: ((id: string) => void) | undefined;
  elegible?: ((id: string) => boolean) | undefined;
}) {
  const arcos = new Map<string, Arista>();
  const arco = (a: string, b: string) => {
    const k = `${a}|${b}`;
    if (!arcos.has(k)) arcos.set(k, { a, b });
    return arcos.get(k)!;
  };
  const grafo = createMemo<Grafo>(() => {
    const g = props.g();
    const r = props.r();
    return {
      vertices: g.vertices,
      aristas: g.vertices.flatMap((u) =>
        g.vertices.flatMap((v) => (libre(r, u, v) > 0 ? [arco(u, v)] : [])),
      ),
      dirigido: true,
    };
  });
  const arista = (x: Arista): EstadoArista => {
    const foco =
      enCamino(props.camino(), x.a, x.b) || (props.brilla?.(x) ?? false);
    return {
      tono: foco
        ? "foco"
        : esRetroceso(props.g(), x.a, x.b)
          ? "apagada"
          : "normal",
      resaltada: foco,
      rotulo: String(libre(props.r(), x.a, x.b)),
    };
  };
  return (
    <DibujoGrafo
      grafo={grafo}
      descripcion={props.descripcion}
      alto={(ancho) => props.alto?.(ancho) ?? altoRed(props.g(), ancho)}
      colocacion={(caja) => colocarRed(props.g(), caja)}
      curva={CURVA_RESIDUAL}
      arista={arista}
      vertice={props.vertice}
      alElegirVertice={props.alElegirVertice}
      elegible={props.elegible}
    />
  );
}

const ALTO_REGLA = 118;
const BASE = 86;
const BARRA_MAX = 48;
const LADO = 22;

export function ReglaCortes(props: {
  todos: () => readonly Corte[];
  flujo: () => number;
  marca?: () => number | undefined;
}) {
  let caja: HTMLDivElement | undefined;
  const ancho = usarAncho(() => caja, 640);
  const tope = createMemo(() =>
    Math.max(1, ...props.todos().map((c) => c.capacidad)),
  );
  const x = (c: number) => LADO + ((ancho() - 2 * LADO) * c) / tope();
  const barras = createMemo(() => {
    const cuenta = new Map<number, number>();
    for (const c of props.todos())
      cuenta.set(c.capacidad, (cuenta.get(c.capacidad) ?? 0) + 1);
    return [...cuenta.entries()].sort((a, b) => a[0] - b[0]);
  });
  const mayor = createMemo(() => Math.max(...barras().map((b) => b[1])));
  const grueso = () =>
    Math.max(6, Math.min(16, (0.6 * (ancho() - 2 * LADO)) / tope()));
  const marcas = createMemo(() => {
    const paso = (ancho() - 2 * LADO) / tope() >= 22 ? 1 : 5;
    return Array.from(
      { length: Math.floor(tope() / paso) + 1 },
      (_, k) => k * paso,
    );
  });
  const aLaDerecha = () => x(props.flujo()) < ancho() / 2;
  return (
    <div ref={caja} class="w-full">
      <svg
        role="img"
        aria-label={`${props.todos().length} cortes; el menor vale ${Math.min(...props.todos().map((c) => c.capacidad))} y el flujo vale ${props.flujo()}.`}
        viewBox={`0 0 ${ancho()} ${ALTO_REGLA}`}
        class="block h-auto w-full"
      >
        <line
          x1={LADO}
          x2={ancho() - LADO}
          y1={BASE}
          y2={BASE}
          stroke-width="1.5"
          class="stroke-border"
        />
        <For keyed={false} each={marcas()}>
          {(m) => (
            <text
              x={x(m())}
              y={BASE + 18}
              text-anchor="middle"
              class="fill-muted-foreground font-mono text-[12px]"
            >
              {m()}
            </text>
          )}
        </For>
        <For keyed={false} each={barras()}>
          {(b) => {
            const alto = () => 6 + ((BARRA_MAX - 6) * b()[1]) / mayor();
            return (
              <g>
                <rect
                  x={x(b()[0]) - grueso() / 2}
                  y={BASE - alto()}
                  width={grueso()}
                  height={alto()}
                  rx="3"
                  class={
                    props.marca?.() === b()[0]
                      ? "fill-gold"
                      : "fill-foreground/35"
                  }
                />
                <Show when={b()[1] > 1}>
                  <text
                    x={x(b()[0])}
                    y={BASE - alto() - 4}
                    text-anchor="middle"
                    class="fill-muted-foreground font-mono text-[11px]"
                  >
                    {b()[1]}
                  </text>
                </Show>
              </g>
            );
          }}
        </For>
        <Vuelo x={() => x(props.flujo())} y={() => 0}>
          <line
            y1={14}
            y2={BASE + 4}
            stroke-width="3"
            stroke-linecap="round"
            class="stroke-foreground"
          />
          <text
            x={aLaDerecha() ? 7 : -7}
            y={12}
            text-anchor={aLaDerecha() ? "start" : "end"}
            class="fill-foreground font-mono text-[13px] font-semibold"
          >
            flujo {props.flujo()}
          </text>
        </Vuelo>
      </svg>
    </div>
  );
}
