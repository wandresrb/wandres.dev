/** @jsxImportSource @solidjs/web */
import { For, Show } from "solid-js";
import {
  cifra,
  type Asiento,
  type Bits,
  type Estado,
} from "@lib/study/escenas/potencial";

export interface Celda {
  id: string;
  texto: string;
  llena: boolean;
  moneda: boolean;
  foco: boolean;
  fuera: boolean;
  rotulo?: string;
}

const ANCHO_MAX = 56;
const ALTO_CELDA = 36;
const Y_MONEDA = 26;
const Y_CELDA = 38;

export const ALTO_FILA = Y_CELDA + ALTO_CELDA;
export const MONEDA_Y = Y_MONEDA;

export const geoFila = (cuantas: number, lienzo: number) => {
  const w = Math.min(ANCHO_MAX, lienzo / Math.max(1, cuantas));
  const x0 = (lienzo - w * cuantas) / 2;
  return { w, x: (k: number) => x0 + k * w };
};

export const celdasDeBits = (
  bits: Bits,
  conMoneda: boolean,
  foco: readonly number[] = [],
): Celda[] =>
  [...bits]
    .map((b, i) => ({
      id: `b${i}`,
      texto: String(b),
      llena: b === 1,
      moneda: conMoneda && b === 1,
      foco: foco.includes(i),
      fuera: false,
      rotulo: String(i),
    }))
    .reverse();

export function celdasDe(e: Estado, a?: Asiento): Celda[] {
  if (e.tipo === "contador")
    return celdasDeBits(e.bits, true, a?.tocados ?? []);
  if (e.tipo === "pila") {
    const quedan = e.valores.map((v, k) => ({
      id: `v${v}`,
      texto: String(v),
      llena: true,
      moneda: true,
      foco: Boolean(a?.tocados.includes(k)),
      fuera: false,
    }));
    const salen = (a?.sacados ?? []).map((v) => ({
      id: `v${v}`,
      texto: String(v),
      llena: false,
      moneda: false,
      foco: true,
      fuera: true,
    }));
    return [...quedan, ...salen];
  }
  return Array.from({ length: e.c }, (_, k) => ({
    id: `c${k}`,
    texto: "",
    llena: k < e.n,
    moneda: false,
    foco: Boolean(a?.tocados.includes(k)) || k < (a?.copia ?? 0),
    fuera: false,
  }));
}

export function FilaCeldas(props: {
  celdas: () => readonly Celda[];
  lienzo: () => number;
  y?: number;
}) {
  const y = () => props.y ?? 0;
  const geo = () => geoFila(props.celdas().length, props.lienzo());
  return (
    <For each={props.celdas()} keyed={false}>
      {(c, k) => {
        const cx = () => geo().x(k) + geo().w / 2;
        return (
          <g class={c().fuera ? "opacity-45" : undefined}>
            <Show when={c().rotulo && geo().w >= 18}>
              <text
                x={cx()}
                y={y() + 12}
                text-anchor="middle"
                class="fill-muted-foreground font-mono text-[12px]"
              >
                {c().rotulo}
              </text>
            </Show>
            <Show when={c().moneda}>
              <circle
                cx={cx()}
                cy={y() + Y_MONEDA}
                r={Math.min(8, geo().w / 2.6)}
                stroke-width="1.5"
                class="fill-gold/40 stroke-gold"
              />
            </Show>
            <rect
              x={geo().x(k) + 1}
              y={y() + Y_CELDA}
              width={Math.max(1, geo().w - 2)}
              height={ALTO_CELDA}
              rx="6"
              stroke-width="1.5"
              stroke-dasharray={c().fuera ? "4 3" : undefined}
              data-foco={c().foco ? "" : undefined}
              class={
                c().llena && !c().foco
                  ? "fill-foreground/25 stroke-border transition-colors duration-200"
                  : "escena-cubeta transition-colors duration-200"
              }
            />
            <Show when={c().texto && geo().w >= 18}>
              <text
                x={cx()}
                y={y() + Y_CELDA + ALTO_CELDA / 2}
                text-anchor="middle"
                dominant-baseline="central"
                class={[
                  "fill-current font-mono font-semibold",
                  geo().w < 26 ? "text-[12px]" : "text-[16px]",
                ]}
              >
                {c().texto}
              </text>
            </Show>
          </g>
        );
      }}
    </For>
  );
}

const ALTO_COSTOS = 132;
const ALTO_FI = 116;
export const ALTO_LIBRO = ALTO_COSTOS + ALTO_FI;

export function Libro(props: {
  asientos: () => readonly Asiento[];
  fiInicial: () => number;
  hechas: () => number;
  lienzo: () => number;
  linea?: () => number | undefined;
  tituloSaldo: string;
  y?: number;
}) {
  const y0 = () => props.y ?? 0;
  const columnas = () => Math.max(props.asientos().length, 8) + 1;
  const w = () => Math.min(34, props.lienzo() / columnas());
  const centro = (k: number) => k * w() + w() / 2;
  const hechos = () => props.asientos().slice(0, props.hechas());

  const techo = () =>
    Math.max(
      1,
      ...props.asientos().flatMap((a) => [a.real, a.amortizado]),
      props.linea?.() ?? 0,
    );
  const base = () => y0() + ALTO_COSTOS - 6;
  const altura = (v: number) => (Math.max(0, v) * (ALTO_COSTOS - 44)) / techo();

  const saldos = () => [
    props.fiInicial(),
    ...props.asientos().map((a) => a.fi),
  ];
  const alto = () => Math.max(1, ...saldos());
  const bajo = () => Math.min(0, ...saldos());
  const unidad = () => (ALTO_FI - 50) / (alto() - bajo());
  const cero = () => y0() + ALTO_COSTOS + 34 + alto() * unidad();
  const saldoEn = (k: number) =>
    k === 0 ? props.fiInicial() : props.asientos()[k - 1]!.fi;
  const hasta = () => Array.from({ length: props.hechas() + 1 }, (_, k) => k);
  const pegado = (x: number) => Math.min(props.lienzo() - 14, Math.max(14, x));

  return (
    <g>
      <text
        x={0}
        y={y0() + 12}
        class="fill-muted-foreground font-sans text-[12px]"
      >
        Costo real, y en oro lo que cambia Φ
      </text>
      <Show when={props.linea?.() !== undefined}>
        <line
          x1={0}
          x2={props.lienzo()}
          y1={base() - altura(props.linea!()!)}
          y2={base() - altura(props.linea!()!)}
          stroke-width="1"
          stroke-dasharray="4 3"
          class="stroke-muted-foreground"
        />
      </Show>
      <For each={hechos()} keyed={false}>
        {(a, k) => {
          const actual = () => k === props.hechas() - 1;
          const desde = () => base() - altura(a().real);
          const hasta2 = () => base() - altura(a().amortizado);
          const sube = () => hasta2() < desde();
          const punta = () => (sube() ? 5 : -5);
          return (
            <g>
              <rect
                x={(k + 1) * w() + 2}
                y={desde()}
                width={Math.max(1.5, w() - 4)}
                height={altura(a().real)}
                rx="2"
                class={actual() ? "fill-foreground/70" : "fill-foreground/35"}
              />
              <Show
                when={a().cambio !== 0 && Math.abs(hasta2() - desde()) >= 3}
              >
                <line
                  x1={centro(k + 1)}
                  x2={centro(k + 1)}
                  y1={desde()}
                  y2={hasta2() + punta()}
                  stroke-width="2"
                  class="stroke-gold"
                />
                <path
                  d={`M${centro(k + 1)} ${hasta2()} l-4 ${punta()} l8 0 Z`}
                  class="fill-gold"
                />
              </Show>
            </g>
          );
        }}
      </For>
      <Show when={hechos().at(-1)} keyed>
        {(a) => (
          <text
            x={pegado(centro(props.hechas()))}
            y={Math.max(
              y0() + 30,
              base() - altura(Math.max(a.real, a.amortizado)) - 6,
            )}
            text-anchor="middle"
            class="fill-current font-mono text-[13px] font-semibold"
          >
            {a.real}
          </text>
        )}
      </Show>
      <line
        x1={0}
        x2={props.lienzo()}
        y1={base()}
        y2={base()}
        stroke-width="1"
        class="stroke-border"
      />

      <text
        x={0}
        y={y0() + ALTO_COSTOS + 14}
        class="fill-muted-foreground font-sans text-[12px]"
      >
        {props.tituloSaldo}
      </text>
      <For each={hasta()}>
        {(k) => {
          const v = () => saldoEn(k);
          const actual = () => k === props.hechas();
          return (
            <rect
              x={k * w() + 2}
              y={v() >= 0 ? cero() - v() * unidad() : cero()}
              width={Math.max(1.5, w() - 4)}
              height={Math.abs(v()) * unidad()}
              rx="2"
              class={
                v() < 0
                  ? "fill-destructive/80"
                  : actual()
                    ? "fill-gold"
                    : "fill-foreground/30"
              }
            />
          );
        }}
      </For>
      <text
        x={pegado(centro(props.hechas()))}
        y={
          saldoEn(props.hechas()) >= 0
            ? cero() - saldoEn(props.hechas()) * unidad() - 5
            : Math.min(
                y0() + ALTO_LIBRO - 2,
                cero() - saldoEn(props.hechas()) * unidad() + 14,
              )
        }
        text-anchor="middle"
        class="fill-current font-mono text-[13px] font-semibold"
      >
        {cifra(saldoEn(props.hechas()))}
      </text>
      <line
        x1={0}
        x2={props.lienzo()}
        y1={cero()}
        y2={cero()}
        stroke-width="1.5"
        class="stroke-foreground/60"
      />
    </g>
  );
}
