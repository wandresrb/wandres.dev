/** @jsxImportSource @solidjs/web */
import { For, Show, createMemo } from "solid-js";
import {
  colocar,
  colocarRejilla,
  type Arista,
  type Caja,
  type Grafo,
  type Posiciones,
} from "@lib/study/escenas/alg-grafo";
import {
  MAPA,
  PRUEBA,
  REJILLA_MAPA,
  REJILLA_PRUEBA,
  REJILLA_TRAMPA,
  carriles,
  esTrampa,
  escalaRegla,
  marcasRegla,
  num,
  par,
  type Salida,
} from "@lib/study/escenas/dijkstra";
import { Vuelo, usarAncho } from "./alg-pasos";
import type { EstadoArista } from "./alg-grafo";

export const CLASE_RAIZ =
  "escena vidrio not-prose flex flex-col gap-4 p-3 sm:p-5";

export const NOTA = "m-0 type-caption text-muted-foreground";

const AIRE = 10;

const rejillaDe = (g: Grafo) =>
  g === MAPA
    ? REJILLA_MAPA
    : esTrampa(g)
      ? REJILLA_TRAMPA
      : g === PRUEBA
        ? REJILLA_PRUEBA
        : undefined;

export const colocacionDe = (g: Grafo) => (c: Caja) => {
  const base = { ...c, ancho: c.ancho - 2 * AIRE };
  const rejilla = rejillaDe(g);
  const lugares = rejilla ? colocarRejilla(rejilla, base) : colocar(g, base);
  const salida: Posiciones = {};
  for (const [v, p] of Object.entries(lugares))
    salida[v] = { x: p.x + AIRE, y: p.y };
  return salida;
};

export const altoDe = (g: Grafo) => (ancho: number) =>
  rejillaDe(g) ? (ancho < 480 ? 248 : 276) : ancho < 480 ? 320 : 340;

export const conRotulo = (a: Arista, e: EstadoArista): EstadoArista =>
  (a.peso ?? 0) < 0 ? { ...e, rotulo: num(a.peso!) } : e;

export type TonoFicha = "normal" | "foco" | "hecho" | "vieja" | "alerta";

export interface Ficha {
  clave: string | number;
  texto: string;
  d: number;
  tono: TonoFicha;
}

export interface Salto {
  desde: number;
  hasta: number;
  rotulo: string;
  tono: "foco" | "normal" | "alerta";
}

export interface VistaRegla {
  arriba: readonly Ficha[];
  abajo: readonly Ficha[];
  frente: number | null;
  saltos: readonly Salto[];
}

const ALTO_FICHA = 24;
const SEPARA = 30;
const FILA_TITULO = 22;
const BANDA_SALTO = 38;
const FILA_NUMEROS = 22;
const LETRA = 8;

const anchoDe = (texto: string) => texto.length * LETRA + 12;

const CLASE_FICHA: Record<TonoFicha, string> = {
  normal: "escena-cubeta",
  foco: "escena-cubeta",
  hecho: "fill-foreground/15 stroke-foreground/60",
  vieja: "fill-transparent stroke-border",
  alerta: "fill-destructive/15 stroke-destructive",
};

const TRAZO_SALTO: Record<Salto["tono"], string> = {
  foco: "stroke-gold",
  normal: "stroke-muted-foreground",
  alerta: "stroke-destructive",
};

const RELLENO_SALTO: Record<Salto["tono"], string> = {
  foco: "fill-gold",
  normal: "fill-muted-foreground",
  alerta: "fill-destructive",
};

function ArcoSalto(props: {
  salto: () => Salto;
  x: (d: number) => number;
  eje: number;
  ancho: number;
}) {
  const geo = createMemo(() => {
    const s = props.salto();
    const [a, b] = [props.x(s.desde), props.x(s.hasta)];
    const lado = Math.sign(b - a) || 1;
    return {
      d: `M${a} ${props.eje - 3} Q${(a + b) / 2} ${props.eje - 40} ${b} ${props.eje - 8}`,
      punta: `M${b} ${props.eje - 2} L${b - 5} ${props.eje - 9} L${b + 5} ${props.eje - 9} Z`,
      cx: Math.min(
        props.ancho - 26,
        Math.max(26, (a + b) / 2 + (a === b ? 18 * lado : 0)),
      ),
    };
  });
  const ancho = () => props.salto().rotulo.length * 8 + 10;
  return (
    <g>
      <path
        d={geo().d}
        fill="none"
        stroke-width="2.5"
        stroke-linecap="round"
        class={TRAZO_SALTO[props.salto().tono]}
      />
      <path d={geo().punta} class={RELLENO_SALTO[props.salto().tono]} />
      <g transform={`translate(${geo().cx} ${props.eje - 26})`}>
        <rect
          x={-ancho() / 2}
          y={-10}
          width={ancho()}
          height={20}
          rx="7"
          stroke-width="1"
          class="fill-background stroke-border"
        />
        <text
          text-anchor="middle"
          dominant-baseline="central"
          class="fill-foreground font-mono text-[13px] font-semibold"
        >
          {props.salto().rotulo}
        </text>
      </g>
    </g>
  );
}

export function Regla(props: {
  vistas: () => readonly VistaRegla[];
  i: () => number;
  descripcion: () => string;
  rango?: () => readonly [number, number];
  tituloArriba: string;
  tituloAbajo?: string;
}) {
  let caja: HTMLDivElement | undefined;
  const ancho = usarAncho(() => caja, 640);

  const todas = createMemo(() => {
    const mapa = new Map<string | number, Ficha>();
    for (const v of props.vistas())
      for (const f of [...v.arriba, ...v.abajo])
        if (!mapa.has(f.clave)) mapa.set(f.clave, f);
    return mapa;
  });
  const borde = createMemo(() => {
    let mayor = 0;
    for (const f of todas().values()) mayor = Math.max(mayor, anchoDe(f.texto));
    return mayor / 2 + 4;
  });
  const limites = createMemo<readonly [number, number]>(() => {
    if (props.rango) return props.rango();
    let [min, max] = [0, 1];
    for (const v of props.vistas()) {
      for (const f of [...v.arriba, ...v.abajo]) {
        min = Math.min(min, f.d);
        max = Math.max(max, f.d);
      }
      for (const s of v.saltos) {
        min = Math.min(min, s.hasta);
        max = Math.max(max, s.hasta);
      }
    }
    return [min, max];
  });
  const x = createMemo(() =>
    escalaRegla(limites()[0], limites()[1], ancho(), borde()),
  );
  const marcas = createMemo(() =>
    marcasRegla(limites()[0], limites()[1], ancho() - 2 * borde()),
  );

  const lugaresDe = (fichas: readonly Ficha[]) =>
    carriles(
      fichas.map((f) => ({
        clave: f.clave,
        x: x()(f.d),
        ancho: anchoDe(f.texto),
      })),
    );
  const planos = createMemo(() =>
    props.vistas().map((v) => ({
      arriba: lugaresDe(v.arriba),
      abajo: lugaresDe(v.abajo),
    })),
  );
  const pisos = (m: ReadonlyMap<string | number, number>) =>
    m.size ? Math.max(...m.values()) + 1 : 0;
  const filasArriba = createMemo(() =>
    Math.max(1, ...planos().map((p) => pisos(p.arriba))),
  );
  const filasAbajo = createMemo(() =>
    props.tituloAbajo ? Math.max(1, ...planos().map((p) => pisos(p.abajo))) : 0,
  );
  const eje = () => FILA_TITULO + filasArriba() * SEPARA + BANDA_SALTO;
  const pie = () => eje() + FILA_NUMEROS;
  const alto = () =>
    pie() + filasAbajo() * SEPARA + (props.tituloAbajo ? FILA_TITULO : 2);

  const vista = () => props.vistas()[props.i()];
  const plano = () => planos()[props.i()];
  const actual = (clave: string | number) => {
    const v = vista();
    return (
      v?.arriba.find((f) => f.clave === clave) ??
      v?.abajo.find((f) => f.clave === clave)
    );
  };
  const yDe = (clave: string | number) => {
    const p = plano();
    const arriba = p?.arriba.get(clave);
    if (arriba !== undefined)
      return eje() - BANDA_SALTO - (arriba + 1) * SEPARA + 3;
    const abajo = p?.abajo.get(clave);
    if (abajo !== undefined) return pie() + abajo * SEPARA;
    return eje() - BANDA_SALTO - SEPARA + 3;
  };
  const frente = () => vista()?.frente ?? null;

  return (
    <div ref={caja} class="w-full">
      <svg
        role="img"
        aria-label={props.descripcion()}
        viewBox={`0 0 ${ancho()} ${alto()}`}
        class="block h-auto w-full text-foreground"
      >
        <Vuelo
          x={() => x()(frente() ?? limites()[0])}
          y={() => 0}
          class={frente() === null ? "opacity-0" : "transition-opacity"}
        >
          <rect
            x={-ancho()}
            y={FILA_TITULO}
            width={ancho()}
            height={alto() - FILA_TITULO}
            class="fill-foreground/5"
          />
          <line
            y1={FILA_TITULO}
            y2={alto() - 2}
            stroke-width="2"
            stroke-dasharray="6 5"
            class="stroke-foreground/60"
          />
        </Vuelo>
        <text x={0} y={14} class="fill-muted-foreground text-[13px]">
          {props.tituloArriba}
        </text>
        <line
          x1={0}
          x2={ancho()}
          y1={eje()}
          y2={eje()}
          stroke-width="2"
          class="stroke-border"
        />
        <For each={marcas()}>
          {(m) => (
            <g transform={`translate(${x()(m)} ${eje()})`}>
              <line y1={0} y2={6} stroke-width="1.5" class="stroke-border" />
              <text
                y={18}
                text-anchor="middle"
                class="fill-muted-foreground font-mono text-[12px]"
              >
                {num(m)}
              </text>
            </g>
          )}
        </For>
        <For each={vista()?.saltos ?? []} keyed={false}>
          {(s) => (
            <ArcoSalto
              salto={s}
              x={(d) => x()(d)}
              eje={eje()}
              ancho={ancho()}
            />
          )}
        </For>
        <For each={[...todas().keys()]}>
          {(clave) => {
            const base = todas().get(clave)!;
            const ficha = () => actual(clave);
            const texto = () => ficha()?.texto ?? base.texto;
            const tono = () => ficha()?.tono ?? base.tono;
            const w = () => anchoDe(texto());
            return (
              <Vuelo
                x={() => x()(ficha()?.d ?? base.d)}
                y={() => yDe(clave)}
                class={[
                  "transition-opacity duration-200",
                  ficha() ? "" : "opacity-0",
                ]}
              >
                <rect
                  x={-w() / 2}
                  width={w()}
                  height={ALTO_FICHA}
                  rx="8"
                  stroke-width={tono() === "foco" ? 2.5 : 1.5}
                  stroke-dasharray={
                    tono() === "vieja" || tono() === "alerta"
                      ? "4 3"
                      : undefined
                  }
                  data-foco={tono() === "foco" ? "" : undefined}
                  class={`transition-colors duration-200 ${CLASE_FICHA[tono()]}`}
                />
                <text
                  y={ALTO_FICHA / 2}
                  text-anchor="middle"
                  dominant-baseline="central"
                  class={[
                    "font-mono text-[13px] font-semibold",
                    tono() === "vieja"
                      ? "fill-muted-foreground"
                      : "fill-foreground",
                  ]}
                >
                  {texto()}
                </text>
                <Show when={tono() === "vieja"}>
                  <line
                    x1={-w() / 2 + 4}
                    x2={w() / 2 - 4}
                    y1={ALTO_FICHA / 2}
                    y2={ALTO_FICHA / 2}
                    stroke-width="1.5"
                    class="stroke-muted-foreground"
                  />
                </Show>
              </Vuelo>
            );
          }}
        </For>
        <Show when={props.tituloAbajo}>
          <text x={0} y={alto() - 5} class="fill-muted-foreground text-[13px]">
            {props.tituloAbajo}
          </text>
        </Show>
      </svg>
    </div>
  );
}

export function TablaSalidas(props: {
  filas: () => readonly Salida[];
  activa: () => number;
}) {
  return (
    <div class="overflow-x-auto">
      <table class="w-full border-collapse type-caption">
        <caption class="pb-1 text-left text-muted-foreground">
          Lo que salió de la cola
        </caption>
        <thead>
          <tr class="text-left text-muted-foreground">
            <th scope="col" class="py-1 pr-3 font-normal">
              Sale
            </th>
            <th scope="col" class="py-1 pr-3 font-normal">
              ¿Vigente?
            </th>
            <th scope="col" class="py-1 font-normal">
              Mejoras
            </th>
          </tr>
        </thead>
        <tbody>
          <For each={props.filas()}>
            {(s, k) => (
              <tr
                class={[
                  "border-t border-border",
                  k() === props.activa() ? "font-semibold" : "",
                ]}
              >
                <td class="py-1 pr-3 font-mono whitespace-nowrap">{par(s)}</td>
                <td class="py-1 pr-3 whitespace-nowrap">
                  {s.vieja ? "no, vieja" : "sí"}
                </td>
                <td class="py-1 font-mono">
                  {s.mejoras.join(", ") || "ninguna"}
                </td>
              </tr>
            )}
          </For>
        </tbody>
      </table>
    </div>
  );
}
