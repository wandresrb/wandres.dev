/** @jsxImportSource @solidjs/web */
import { gsap } from "gsap";
import { styled } from "@ui/solid/style";
import { For, Show, createEffect, onCleanup } from "solid-js";
import { createMemo } from "@lib/reactivo";
import {
  CODIGO_BISECT,
  COMMITS,
  guionBisect,
  guionCondicion,
  type PasoBisect,
  type PasoCondicion,
} from "@lib/study/escenas/busqueda-condicion";
import {
  Cinta,
  Dato,
  ESCENARIO,
  Regla,
  lineasDe,
  usarAngosto,
} from "./binaria-cinta";
import { Lateral, reducido } from "./comun";
import { Decir, usarRecorrido } from "./ed-recorrido";

function Reparto(props: { reparto: NonNullable<PasoCondicion["reparto"]> }) {
  return (
    <div class="flex flex-col gap-1.5">
      <span class="type-caption text-muted-foreground">
        Carga con capacidad {props.reparto.capacidad}
      </span>
      <ol class="m-0 flex list-none flex-col gap-1.5 p-0">
        <For each={props.reparto.salidas}>
          {(viaje, k) => {
            const peso = () => viaje.reduce((s, p) => s + p, 0);
            return (
              <li class="flex items-center gap-2">
                <span class="w-14 shrink-0 type-caption text-muted-foreground">
                  viaje {k() + 1}
                </span>
                <div
                  class="escena-estacion flex min-w-0 gap-1 rounded-xl p-1"
                  ref={styled(() => ({
                    width: `${(props.reparto.capacidad / 12) * 100}%`,
                  }))}
                >
                  <For each={viaje}>
                    {(p) => (
                      <span
                        class="grid min-w-0 place-items-center rounded-lg border border-border bg-card font-mono text-sm font-semibold"
                        ref={styled(() => ({ flex: `${p} 1 0` }))}
                      >
                        {p}
                      </span>
                    )}
                  </For>
                </div>
                <span class="shrink-0 font-mono text-xs text-muted-foreground">
                  {peso()}
                </span>
              </li>
            );
          }}
        </For>
      </ol>
    </div>
  );
}

export function EscenaCondicion() {
  let raiz: HTMLDivElement | undefined;
  const r = usarRecorrido<PasoCondicion>({
    raiz: () => raiz,
    inicial: guionCondicion,
    tiempo: 2000,
  });
  const angosto = usarAngosto(() => raiz);
  const visto = createMemo(() =>
    r.espera() ? (r.pasos()[r.i() - 1] ?? r.paso()) : r.paso(),
  );
  return (
    <div
      ref={raiz}
      onKeyDown={r.teclas}
      class="escena vidrio not-prose flex flex-col gap-4 p-3 sm:p-5"
    >
      <div class="grid grid-cols-2 gap-1.5 sm:gap-2">
        <Dato
          nombre="capacidad a prueba"
          valor={String(visto().reparto?.capacidad ?? "·")}
          activa={visto().reparto !== undefined}
        />
        <Dato nombre="pruebas hechas" valor={String(visto().vueltas)} />
      </div>
      <div class={ESCENARIO}>
        <Regla paso={visto} texto="La respuesta mínima está entre lo y hi" />
        <Cinta paso={visto} angosto={angosto} />
      </div>
      <Show when={visto().reparto} keyed>
        {(reparto) => <Reparto reparto={reparto} />}
      </Show>
      <Lateral
        ancla={() => raiz}
        codigo={() => lineasDe(visto(), Boolean(r.espera()))}
      >
        <Decir recorrido={r} />
      </Lateral>
    </div>
  );
}

const CULPABLE = 637;

export function EscenaBisect() {
  let raiz: HTMLDivElement | undefined;
  let viva: SVGRectElement | undefined;
  const r = usarRecorrido<PasoBisect>({
    raiz: () => raiz,
    inicial: () => guionBisect(CULPABLE),
    tiempo: 1700,
  });
  const visto = createMemo(() =>
    r.espera() ? (r.pasos()[r.i() - 1] ?? r.paso()) : r.paso(),
  );
  const angosto = usarAngosto(() => raiz);
  const ancho = () => (angosto() ? 340 : 760);
  const x = (commit: number) => (commit / COMMITS) * ancho();
  createEffect(
    () => visto(),
    (p) => {
      if (!viva) return;
      const attr = {
        x: x(p.lo),
        width: Math.max(3, x(p.hi) - x(p.lo)),
      };
      if (reducido()) return void gsap.set(viva, { attr });
      gsap.to(viva, { attr, duration: 0.6, ease: "power2.inOut" });
    },
  );
  onCleanup(() => viva && gsap.killTweensOf(viva));
  const lineas = () =>
    CODIGO_BISECT.map((texto, k) => ({
      texto,
      activa: !r.espera() && k === visto().activa,
    }));
  const rotuloMid = () => {
    const m = visto().mid;
    if (m === undefined) return undefined;
    return { x: Math.min(ancho() - 40, Math.max(40, x(m))), m };
  };
  return (
    <div
      ref={raiz}
      onKeyDown={r.teclas}
      class="escena vidrio not-prose flex flex-col gap-4 p-3 sm:p-5"
    >
      <div class="grid grid-cols-3 gap-1.5 sm:gap-2">
        <Dato nombre="lo" valor={String(visto().lo)} />
        <Dato nombre="hi" valor={String(visto().hi)} />
        <Dato nombre="pruebas" valor={String(visto().preguntas)} activa />
      </div>
      <div class="escena-estacion rounded-2xl px-4 py-2 type-body-sm font-semibold">
        Si hay un culpable, está entre lo y hi
      </div>
      <svg
        role="img"
        aria-label={`1000 commits en fila. Quedan vivos del ${visto().lo} al ${visto().hi}.`}
        viewBox={`0 0 ${ancho()} 110`}
        class="h-auto w-full text-foreground"
      >
        <rect
          x="0"
          y="40"
          width={ancho()}
          height="34"
          rx="6"
          class="fill-foreground/10"
        />
        <rect
          ref={viva}
          x="0"
          y="40"
          width={ancho()}
          height="34"
          rx="6"
          class="fill-gold/60"
        />
        <Show when={rotuloMid()} keyed>
          {(p) => (
            <g>
              <line
                x1={x(p.m)}
                x2={x(p.m)}
                y1="30"
                y2="82"
                stroke-width="2.5"
                class="stroke-foreground"
              />
              <text
                x={p.x}
                y="22"
                text-anchor="middle"
                class="fill-foreground font-mono text-[18px] font-semibold"
              >
                {p.m}
              </text>
            </g>
          )}
        </Show>
        <text x="0" y="102" class="fill-muted-foreground text-[16px]">
          funciona
        </text>
        <text
          x={ancho()}
          y="102"
          text-anchor="end"
          class="fill-muted-foreground text-[16px]"
        >
          falla
        </text>
      </svg>
      <Lateral ancla={() => raiz} codigo={lineas}>
        <Decir recorrido={r} />
      </Lateral>
    </div>
  );
}
