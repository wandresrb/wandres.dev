/** @jsxImportSource @solidjs/web */
import { For } from "solid-js";
import { numero } from "@lib/study/escenas/aproximacion";
import { usarAncho } from "./alg-pasos";

export interface Carril {
  nombre: string;
  valor?: number | undefined;
  tono: "resultado" | "base" | "limite";
}

const FILA = 30;
const NOMBRE = 118;
const VALOR = 48;

const TONO: Record<Carril["tono"], string> = {
  resultado: "fill-foreground/80",
  base: "fill-foreground/35",
  limite: "fill-transparent stroke-muted-foreground",
};

export function Regla(props: {
  carriles: () => readonly Carril[];
  maximo: () => number;
}) {
  let caja: HTMLDivElement | undefined;
  const ancho = usarAncho(() => caja, 640);
  const largo = () => Math.max(40, ancho() - NOMBRE - VALOR);
  const unidad = () => largo() / Math.max(1, props.maximo());
  const texto = () =>
    props
      .carriles()
      .map(
        (c) =>
          `${c.nombre}: ${c.valor === undefined ? "sin saber" : numero(c.valor)}`,
      )
      .join(". ");
  return (
    <div ref={caja} class="w-full">
      <svg
        role="img"
        aria-label={texto()}
        viewBox={`0 0 ${ancho()} ${props.carriles().length * FILA}`}
        class="block h-auto w-full text-foreground"
      >
        <For keyed={false} each={props.carriles()}>
          {(c, k) => {
            const y = k * FILA;
            const w = () => (c().valor ?? 0) * unidad();
            return (
              <g>
                <text
                  x={0}
                  y={y + 19}
                  class="fill-muted-foreground text-[13px]"
                >
                  {c().nombre}
                </text>
                <rect
                  x={NOMBRE}
                  y={y + 6}
                  width={Math.max(0, w())}
                  height={18}
                  rx="5"
                  stroke-width="1.5"
                  stroke-dasharray={c().tono === "limite" ? "4 4" : undefined}
                  class={`transition-all duration-300 motion-reduce:transition-none ${TONO[c().tono]}`}
                />
                <text
                  x={NOMBRE + w() + 6}
                  y={y + 20}
                  class="fill-foreground font-mono text-[14px] font-semibold"
                >
                  {c().valor === undefined ? "?" : numero(c().valor!)}
                </text>
              </g>
            );
          }}
        </For>
      </svg>
    </div>
  );
}

export function Deslizador(props: {
  nombre: string;
  min: number;
  max: number;
  valor: () => number;
  alCambiar: (v: number) => void;
}) {
  return (
    <label class="flex min-h-11 items-center gap-3 type-caption text-muted-foreground">
      <span class="shrink-0">{props.nombre}</span>
      <input
        type="range"
        min={props.min}
        max={props.max}
        step={1}
        value={props.valor()}
        class="min-w-0 flex-1 accent-(--gold)"
        onInput={(e) => props.alCambiar(e.currentTarget.valueAsNumber)}
      />
      <span class="w-8 shrink-0 text-right font-mono text-foreground">
        {props.valor()}
      </span>
    </label>
  );
}
