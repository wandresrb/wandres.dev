/** @jsxImportSource @solidjs/web */
import { For, Match, Switch } from "solid-js";
import { createSignal } from "@lib/reactivo";
import { FAMOSOS, type Famoso } from "@lib/study/escenas/invariantes-tablas";
import { BOTON, Lateral } from "./comun";
import { Decir, usarRecorrido } from "./ed-recorrido";

const CAJA = "fill-card stroke-border";
const MAL = "fill-destructive/15 stroke-destructive";

function Caja(props: {
  x: number;
  y: number;
  texto: string | number;
  mal?: boolean;
  hueca?: boolean;
}) {
  return (
    <g>
      <rect
        x={props.x}
        y={props.y}
        width="32"
        height="28"
        rx="7"
        stroke-width="1.5"
        stroke-dasharray={props.hueca ? "3 3" : undefined}
        class={props.mal ? MAL : props.hueca ? "fill-none stroke-border" : CAJA}
      />
      <text
        x={props.x + 16}
        y={props.y + 14}
        text-anchor="middle"
        dominant-baseline="central"
        class="fill-current font-mono text-[14px] font-semibold"
      >
        {props.texto}
      </text>
    </g>
  );
}

const Linea = (p: { x1: number; y1: number; x2: number; y2: number }) => (
  <line {...p} stroke-width="1.5" class="stroke-muted-foreground" />
);

function Figura(props: { f: Famoso; datos: () => readonly number[] }) {
  const d = props.datos;
  const celdas = () => {
    if (props.f.id !== "capacidad")
      return d().map((v, k) => ({ v: String(v), hueca: false, mal: false, k }));
    const [l, c] = [d()[0]!, d()[1]!];
    return Array.from({ length: Math.max(l, c) }, (_, k) => ({
      v: k < l ? "■" : "",
      hueca: k >= l,
      mal: k >= c,
      k,
    }));
  };
  return (
    <svg
      viewBox="0 0 204 96"
      role="img"
      aria-label={`${props.f.regla}. ${props.f.detalle(d())}`}
      class="h-auto w-full max-w-60 self-center text-foreground"
    >
      <Switch>
        <Match when={props.f.forma === "celdas"}>
          <For each={celdas()}>
            {(c) => (
              <Caja
                x={c.k * 38 + (204 - celdas().length * 38) / 2 + 3}
                y={34}
                texto={c.v}
                hueca={c.hueca}
                mal={c.mal}
              />
            )}
          </For>
        </Match>
        <Match when={props.f.forma === "cadena"}>
          <For each={[0, 1, 2]}>
            {(k) => (
              <g>
                <Caja x={8 + k * 70} y={16} texto={"abc"[k]!} />
                {k < 2 ? (
                  <Linea x1={40 + k * 70} y1={30} x2={78 + k * 70} y2={30} />
                ) : null}
              </g>
            )}
          </For>
          <Linea
            x1={24 + (d()[1]! - 1) * 70}
            y1={46}
            x2={24 + (d()[1]! - 1) * 70}
            y2={70}
          />
          <text
            x={24 + (d()[1]! - 1) * 70}
            y={84}
            text-anchor="middle"
            class={`font-mono text-[13px] ${
              d()[0] === d()[1] ? "fill-muted-foreground" : "fill-destructive"
            }`}
          >
            final
          </text>
        </Match>
        <Match when={props.f.forma === "arbol"}>
          <Linea x1={102} y1={32} x2={54} y2={62} />
          <Linea x1={102} y1={32} x2={150} y2={62} />
          <Caja
            x={86}
            y={4}
            texto={d()[0]!}
            mal={!props.f.cumple(d()) && d()[0] !== props.f.datos[0]}
          />
          <Caja
            x={38}
            y={62}
            texto={d()[1]!}
            mal={!props.f.cumple(d()) && d()[1] !== props.f.datos[1]}
          />
          <Caja x={134} y={62} texto={d()[2]!} />
        </Match>
      </Switch>
    </svg>
  );
}

function Tarjeta(props: { f: Famoso }) {
  const [rota, setRota] = createSignal(false);
  const datos = () => (rota() ? props.f.rotos : props.f.datos);
  const cumple = () => props.f.cumple(datos());
  return (
    <li
      class={`escena-estacion flex min-w-0 flex-col gap-2 rounded-2xl p-3 transition-colors duration-200 ${
        cumple() ? "" : "bg-destructive/10! outline-2 outline-destructive"
      }`}
    >
      <p class="m-0 type-body-sm font-semibold">{props.f.titulo}</p>
      <Figura f={props.f} datos={datos} />
      <p class="m-0 font-mono text-sm font-semibold">{props.f.regla}</p>
      <p class="m-0 flex items-center gap-1.5 font-mono text-xs text-muted-foreground">
        <span
          aria-hidden="true"
          class={cumple() ? "" : "font-bold text-destructive"}
        >
          {cumple() ? "✓" : "✕"}
        </span>
        {props.f.detalle(datos())}
      </p>
      <p class="m-0 type-caption text-muted-foreground">{props.f.luego}</p>
      <button
        type="button"
        aria-pressed={rota() ? "true" : "false"}
        class={`${BOTON} self-start`}
        onClick={() => setRota(!rota())}
      >
        {rota() ? "Repárala" : "Rómpela"}
      </button>
    </li>
  );
}

const CODIGO = ["función comprobar(estructura):", "    afirmar su regla"];

export function InvarianteFamosos() {
  let raiz: HTMLDivElement | undefined;
  const r = usarRecorrido<{ texto: string }>({
    raiz: () => raiz,
    inicial: () => [
      {
        texto:
          "Cada estructura de esta ruta se define por su regla. Aún no las conoces: esto es un adelanto. Rompe cada una y mira qué valor la tira.",
      },
    ],
  });
  return (
    <div
      ref={raiz}
      onKeyDown={r.teclas}
      class="escena vidrio not-prose flex flex-col gap-4 p-3 sm:p-5"
    >
      <ul class="m-0 grid list-none gap-3 p-0 sm:grid-cols-2 xl:grid-cols-3">
        <For each={FAMOSOS}>{(f) => <Tarjeta f={f} />}</For>
      </ul>
      <Lateral
        ancla={() => raiz}
        codigo={() => CODIGO.map((texto) => ({ texto }))}
      >
        <Decir recorrido={r} />
      </Lateral>
    </div>
  );
}
