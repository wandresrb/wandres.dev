/** @jsxImportSource @solidjs/web */
import { For, Show, createMemo } from "solid-js";
import type { Bloque, Pedido, TorreVista } from "@lib/study/escenas/voraces";
import { Vuelo } from "./alg-pasos";

export const CLASE_RAIZ =
  "escena vidrio not-prose flex flex-col gap-4 p-3 sm:p-5";

export const NOTA = "m-0 type-caption text-muted-foreground";

export const MARGEN = 16;
const CURSOR = 16;
const EJE = 34;
const INICIO = 44;
const FILA = 26;
const BARRA = 22;
const TITULO = 20;
const CARRIL = BARRA + 8;

export const horaFinal = (pedidos: readonly Pedido[]) =>
  Math.max(8, ...pedidos.map((p) => p.fin));

export function escalaDe(lienzo: () => number, tope: () => number) {
  const hora = () => (lienzo() - 2 * MARGEN) / tope();
  return {
    hora,
    x: (h: number) => MARGEN + h * hora(),
    marcas: () => {
      const cada = hora() >= 26 ? 1 : hora() >= 14 ? 2 : 4;
      const lista: number[] = [];
      for (let h = 0; h <= tope(); h += cada) lista.push(h);
      return lista;
    },
  };
}

export function Eje(props: {
  escala: ReturnType<typeof escalaDe>;
  y: number;
  alto: () => number;
}) {
  return (
    <For each={props.escala.marcas()}>
      {(h) => (
        <g>
          <line
            x1={props.escala.x(h)}
            x2={props.escala.x(h)}
            y1={props.y + 4}
            y2={props.alto()}
            class="stroke-border/50"
          />
          <text
            x={props.escala.x(h)}
            y={props.y}
            text-anchor="middle"
            class="fill-muted-foreground font-mono text-[11px]"
          >
            {h}
          </text>
        </g>
      )}
    </For>
  );
}

export function Banda(props: {
  x: number;
  ancho: number;
  y: number;
  alto: number;
}) {
  return (
    <g>
      <rect
        x={props.x}
        y={props.y}
        width={Math.max(2, props.ancho)}
        height={props.alto}
        class="fill-destructive/15"
      />
      <rect
        x={props.x}
        y={props.y}
        width={Math.max(2, props.ancho)}
        height={props.alto}
        fill="none"
        stroke-width="1.5"
        stroke-dasharray="4 3"
        class="stroke-destructive"
      />
    </g>
  );
}

export function LineaTiempo(props: {
  pedidos: () => readonly Pedido[];
  orden: () => readonly string[];
  sala: () => readonly string[];
  fuera: () => readonly string[];
  foco?: () => string | undefined;
  mal?: () => string | undefined;
  choque?: () => readonly [number, number] | undefined;
  libre?: () => number | undefined;
  corte?: () => number | undefined;
  referencia?: () => readonly string[] | undefined;
  conReferencia?: boolean;
  alPulsar?: (id: string) => void;
  lienzo: () => number;
  etiqueta: () => string;
}) {
  const tope = createMemo(() => horaFinal(props.pedidos()));
  const escala = escalaDe(props.lienzo, tope);
  const filas = () => props.pedidos().length;
  const ySala = () => INICIO + filas() * FILA + TITULO;
  const yRef = () => ySala() + CARRIL + TITULO;
  const fondo = () =>
    props.conReferencia ? yRef() + CARRIL : ySala() + CARRIL;
  const alto = () => fondo() + 4;
  const anchoDe = (p: Pedido) =>
    Math.max(8, (p.fin - p.inicio) * escala.hora() - 2);
  const pedido = (id: string) => props.pedidos().find((p) => p.id === id);
  const cursor = () => props.libre?.();
  const xCursor = () => {
    const v = cursor();
    return v === undefined || v === -Infinity ? MARGEN : escala.x(v);
  };
  const anclaCursor = () =>
    xCursor() < 54
      ? "start"
      : xCursor() > props.lienzo() - 54
        ? "end"
        : "middle";

  return (
    <svg
      role="img"
      aria-label={props.etiqueta()}
      viewBox={`0 0 ${props.lienzo()} ${alto()}`}
      class="h-auto w-full text-foreground"
    >
      <Eje escala={escala} y={EJE} alto={fondo} />

      <Show when={props.corte?.()}>
        {(c) => (
          <rect
            x={escala.x(0)}
            y={EJE + 4}
            width={escala.x(c()) - escala.x(0)}
            height={ySala() - EJE - 12}
            class="fill-muted-foreground/15 transition-[width] duration-300"
          />
        )}
      </Show>

      <text
        x={MARGEN}
        y={ySala() - 7}
        class="fill-muted-foreground text-[12px]"
      >
        La sala
      </text>
      <rect
        x={MARGEN - 4}
        y={ySala() - 4}
        width={props.lienzo() - 2 * MARGEN + 8}
        height={CARRIL}
        rx="8"
        stroke-width="1"
        class="fill-none stroke-border"
      />

      <Show when={props.conReferencia}>
        <text
          x={MARGEN}
          y={yRef() - 7}
          class="fill-muted-foreground text-[12px]"
        >
          Lo mejor posible
        </text>
        <rect
          x={MARGEN - 4}
          y={yRef() - 4}
          width={props.lienzo() - 2 * MARGEN + 8}
          height={CARRIL}
          rx="8"
          stroke-width="1"
          stroke-dasharray="4 4"
          class="fill-none stroke-border"
        />
        <For each={props.referencia?.() ?? []}>
          {(id) => (
            <Show when={pedido(id)}>
              {(p) => (
                <g transform={`translate(${escala.x(p().inicio)} ${yRef()})`}>
                  <rect
                    width={anchoDe(p())}
                    height={BARRA}
                    rx="6"
                    stroke-width="1.5"
                    class="escena-cubeta"
                  />
                  <text
                    x={anchoDe(p()) / 2}
                    y={BARRA / 2}
                    text-anchor="middle"
                    dominant-baseline="central"
                    class="fill-current font-mono text-[12px] font-semibold"
                  >
                    {id}
                  </text>
                </g>
              )}
            </Show>
          )}
        </For>
      </Show>

      <Show when={props.choque?.()}>
        {(c) => (
          <Banda
            x={escala.x(c()[0])}
            ancho={escala.x(c()[1]) - escala.x(c()[0])}
            y={EJE + 4}
            alto={ySala() + CARRIL - EJE - 8}
          />
        )}
      </Show>

      <For each={props.pedidos()}>
        {(p) => {
          const enSala = () => props.sala().includes(p.id);
          const fuera = () => props.fuera().includes(p.id);
          const fila = () => Math.max(0, props.orden().indexOf(p.id));
          const yFila = () => INICIO + fila() * FILA;
          const mal = () => props.mal?.() === p.id;
          return (
            <>
              <Show when={enSala()}>
                <rect
                  x={escala.x(p.inicio)}
                  y={yFila()}
                  width={anchoDe(p)}
                  height={BARRA}
                  rx="6"
                  fill="none"
                  stroke-dasharray="3 4"
                  class="stroke-border"
                />
              </Show>
              <Vuelo
                x={() => escala.x(p.inicio)}
                y={() => (enSala() ? ySala() : yFila())}
                class={[
                  "transition-opacity duration-300",
                  { "opacity-45": fuera() },
                ]}
              >
                <rect
                  width={anchoDe(p)}
                  height={BARRA}
                  rx="6"
                  stroke-width="1.5"
                  data-foco={props.foco?.() === p.id ? "" : undefined}
                  data-elegible={enSala() ? "" : undefined}
                  class="escena-cubeta transition-colors duration-200"
                />
                <Show when={mal()}>
                  <rect
                    width={anchoDe(p)}
                    height={BARRA}
                    rx="6"
                    stroke-width="2"
                    stroke-dasharray="4 3"
                    class="fill-destructive/15 stroke-destructive"
                  />
                </Show>
                <text
                  x={anchoDe(p) / 2}
                  y={BARRA / 2}
                  text-anchor="middle"
                  dominant-baseline="central"
                  class="fill-current font-mono text-[12px] font-semibold"
                >
                  {p.id}
                </text>
                <Show when={fuera()}>
                  <line
                    x1={2}
                    x2={anchoDe(p) - 2}
                    y1={BARRA / 2}
                    y2={BARRA / 2}
                    stroke-width="1.5"
                    class="stroke-foreground"
                  />
                </Show>
                <Show when={props.alPulsar}>
                  <rect
                    width={anchoDe(p)}
                    height={FILA}
                    y={-2}
                    class="cursor-pointer fill-transparent"
                    onClick={() => props.alPulsar?.(p.id)}
                  />
                </Show>
              </Vuelo>
            </>
          );
        }}
      </For>

      <Show when={cursor() !== undefined}>
        <Vuelo x={xCursor} y={() => 0}>
          <Show when={cursor() !== -Infinity}>
            <line
              y1={CURSOR + 4}
              y2={ySala() + CARRIL - 4}
              stroke-width="2"
              class="stroke-gold"
            />
          </Show>
          <text
            y={CURSOR - 2}
            text-anchor={anclaCursor()}
            class="fill-foreground font-mono text-[13px] font-semibold"
          >
            libre = {cursor() === -Infinity ? "−∞" : cursor()}
          </text>
        </Vuelo>
      </Show>
    </svg>
  );
}

const ROTULO = 18;
const TECHO = 60;
const ALTURA = 220;
const PISO = TECHO + ALTURA;
const ALTO_TORRES = PISO + 34;
const INTENTO = 42;
const AIRE = 8;
const COLUMNA_MAX = 150;

function PiezaTorre(props: {
  bloque: Bloque;
  x: () => number;
  y: () => number;
  ancho: () => number;
  unidad: () => number;
  visible: () => boolean;
}) {
  const alto = () => Math.max(3, props.bloque.alto * props.unidad() - 3);
  return (
    <Vuelo
      x={props.x}
      y={props.y}
      class={[
        "transition-opacity duration-300",
        { "opacity-0": !props.visible() },
      ]}
    >
      <rect
        width={props.ancho()}
        height={alto()}
        rx="6"
        stroke-width="1.5"
        stroke-dasharray={props.bloque.partido ? "5 3" : undefined}
        class="escena-cubeta"
      />
      <Show when={alto() >= 17}>
        <text
          x={props.ancho() / 2}
          y={alto() / 2}
          text-anchor="middle"
          dominant-baseline="central"
          class="fill-current font-mono text-[13px] font-semibold"
        >
          {props.bloque.rotulo}
        </text>
      </Show>
      <Show when={props.bloque.partido && alto() >= 44}>
        <text
          x={props.ancho() / 2}
          y={alto() / 2 + 16}
          text-anchor="middle"
          dominant-baseline="central"
          class="fill-muted-foreground text-[11px]"
        >
          partido
        </text>
      </Show>
    </Vuelo>
  );
}

export function Torres(props: {
  torres: () => readonly TorreVista[];
  todos: (id: string) => readonly Bloque[];
  tope: () => number;
  unidad: string;
  lienzo: () => number;
  etiqueta: () => string;
}) {
  const ids = createMemo(() => props.torres().map((t) => t.id), {
    equals: (a, b) => a.join() === b.join(),
  });
  const n = () => ids().length;
  const paso = () =>
    Math.min(COLUMNA_MAX + AIRE, (props.lienzo() - 2 * MARGEN + AIRE) / n());
  const inicio = () => (props.lienzo() - (paso() * n() - AIRE)) / 2;
  const ancho = () => paso() - AIRE;
  const xDe = (k: number) => inicio() + k * paso();
  const unidad = () => ALTURA / props.tope();
  return (
    <svg
      role="img"
      aria-label={props.etiqueta()}
      viewBox={`0 0 ${props.lienzo()} ${ALTO_TORRES}`}
      class="h-auto w-full text-foreground"
    >
      <For each={ids()}>
        {(id, k) => {
          const t = () => props.torres().find((x) => x.id === id)!;
          const altura = (b: Bloque) => {
            const hasta = t().bloques.findIndex((x) => x.clave === b.clave);
            return t()
              .bloques.slice(0, hasta + 1)
              .reduce((s, x) => s + x.alto, 0);
          };
          return (
            <g>
              <text
                x={xDe(k()) + ancho() / 2}
                y={ROTULO - 4}
                text-anchor="middle"
                class="fill-muted-foreground text-[12px]"
              >
                {t().nombre}
              </text>
              <rect
                x={xDe(k())}
                y={TECHO}
                width={ancho()}
                height={ALTURA}
                rx="6"
                stroke-dasharray="3 4"
                class="fill-none stroke-border"
              />
              <text
                x={xDe(k()) + ancho() / 2}
                y={PISO + 24}
                text-anchor="middle"
                class="fill-foreground font-mono text-[15px] font-semibold"
              >
                {t().pie}
              </text>
              <Show when={t().intento}>
                {(b) => (
                  <g>
                    <rect
                      x={xDe(k())}
                      y={TECHO - INTENTO}
                      width={ancho()}
                      height={22}
                      rx="6"
                      stroke-width="1.5"
                      stroke-dasharray="4 3"
                      class="fill-destructive/15 stroke-destructive"
                    />
                    <text
                      x={xDe(k()) + ancho() / 2}
                      y={TECHO - INTENTO + 11}
                      text-anchor="middle"
                      dominant-baseline="central"
                      class="fill-current font-mono text-[12px] font-semibold"
                    >
                      {b().rotulo}: no cabe
                    </text>
                  </g>
                )}
              </Show>
              <For each={props.todos(id)}>
                {(b) => {
                  const dentro = () =>
                    t().bloques.some((x) => x.clave === b.clave);
                  return (
                    <PiezaTorre
                      bloque={b}
                      x={() => xDe(k())}
                      y={() =>
                        dentro() ? PISO - altura(b) * unidad() : TECHO - 24
                      }
                      ancho={ancho}
                      unidad={unidad}
                      visible={dentro}
                    />
                  );
                }}
              </For>
            </g>
          );
        }}
      </For>
      <line
        x1={MARGEN}
        x2={props.lienzo() - MARGEN}
        y1={TECHO}
        y2={TECHO}
        stroke-width="2"
        class="stroke-foreground"
      />
      <text
        x={props.lienzo() / 2}
        y={TECHO - 6}
        text-anchor="middle"
        class="fill-foreground font-mono text-[12px] font-semibold"
      >
        {props.tope()} {props.unidad}
      </text>
    </svg>
  );
}
