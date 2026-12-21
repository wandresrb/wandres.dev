/** @jsxImportSource @solidjs/web */
import { gsap } from "gsap";
import {
  Show,
  createEffect,
  createMemo,
  createSignal,
  onCleanup,
} from "solid-js";
import { suma32 } from "@lib/study/escenas/busqueda-en-orden";
import {
  PISO,
  TOPE,
  guionMedio,
  mitad32,
  mitadSegura,
  n as mil,
  type PasoMedio,
} from "@lib/study/escenas/busqueda-medio";
import { Dato, ESCENARIO, usarAngosto } from "./binaria-cinta";
import { BOTON, Lateral, reducido } from "./comun";
import { Decir, usarRecorrido } from "./ed-recorrido";

const VUELTA = 2 ** 32;
const R = 146;

const grados = (v: number) =>
  ((((v % VUELTA) + VUELTA) % VUELTA) / VUELTA) * 360;

const punto = (cx: number, cy: number, radio: number, g: number) => {
  const a = ((g - 90) * Math.PI) / 180;
  return { x: cx + radio * Math.cos(a), y: cy + radio * Math.sin(a) };
};

function arco(
  cx: number,
  cy: number,
  radio: number,
  desde: number,
  hasta: number,
) {
  const barrido = (((hasta - desde) % 360) + 360) % 360;
  const a = punto(cx, cy, radio, desde);
  const b = punto(cx, cy, radio, desde + Math.min(barrido, 359.9));
  return `M${a.x} ${a.y} A${radio} ${radio} 0 ${barrido > 180 ? 1 : 0} 1 ${b.x} ${b.y}`;
}

export function EscenaMedio() {
  let raiz: HTMLDivElement | undefined;
  let aguja: SVGGElement | undefined;
  const r = usarRecorrido<PasoMedio>({
    raiz: () => raiz,
    inicial: guionMedio,
    tiempo: 2600,
  });
  const angosto = usarAngosto(() => raiz);
  const [lo, setLo] = createSignal(1_073_741_824);
  const [hi, setHi] = createSignal(1_073_741_825);
  const [segura, setSegura] = createSignal(false);

  const guion = createMemo(() =>
    r.espera() ? (r.pasos()[r.i() - 1] ?? r.paso()) : r.paso(),
  );
  const libre = () => !r.espera() && r.paso().fase === "libre";
  const visto = createMemo<PasoMedio>(() => {
    if (!libre()) return guion();
    const l = lo();
    const h = Math.max(l, hi());
    const suma = suma32(l, h);
    const mid = segura() ? mitadSegura(l, h) : mitad32(l, h);
    return {
      ...guion(),
      lo: l,
      hi: h,
      suma,
      mid,
      segura: segura(),
      aguja: segura() ? mid : suma,
      cruzo: !segura() && l + h > TOPE,
      linea: segura() ? "segura" : "fallo",
    };
  });

  const ancho = () => (angosto() ? 340 : 760);
  const cx = () => ancho() / 2;
  const cy = 192;

  createEffect(
    () => visto().aguja,
    (v) => {
      if (!aguja) return;
      const g = grados(v);
      if (reducido())
        return void gsap.set(aguja, { rotation: g, svgOrigin: "0 0" });
      gsap.to(aguja, {
        rotation: g,
        svgOrigin: "0 0",
        duration: 1,
        ease: "power2.inOut",
        overwrite: true,
      });
    },
  );
  onCleanup(() => aguja && gsap.killTweensOf(aguja));

  const roto = () => (visto().mid ?? 0) < 0;
  const conArco = () => visto().fase !== "anillo";
  const lineas = () => [
    {
      texto: "mid ← (lo + hi) / 2         # el fallo",
      activa: !r.espera() && visto().linea === "fallo",
    },
    {
      texto: "mid ← lo + (hi − lo) / 2    # la forma segura",
      activa: !r.espera() && visto().linea === "segura",
    },
  ];

  return (
    <div
      ref={raiz}
      onKeyDown={r.teclas}
      class="escena vidrio not-prose flex flex-col gap-4 p-3 sm:p-5"
    >
      <div class="grid grid-cols-2 gap-1.5 sm:grid-cols-4 sm:gap-2">
        <Dato chico nombre="lo" valor={mil(visto().lo)} />
        <Dato chico nombre="hi" valor={mil(visto().hi)} />
        <Dato
          chico
          nombre={visto().segura ? "hi − lo" : "lo + hi en 32 bits"}
          valor={
            visto().segura
              ? mil(visto().hi - visto().lo)
              : visto().suma === undefined
                ? "·"
                : mil(visto().suma!)
          }
          activa={visto().fase === "cruza"}
          error={(visto().suma ?? 0) < 0 && !visto().segura}
        />
        <Dato
          chico
          nombre="mid"
          valor={visto().mid === undefined ? "·" : mil(visto().mid!)}
          activa={visto().mid !== undefined && !roto()}
          error={roto()}
        />
      </div>

      <div class={ESCENARIO}>
        <svg
          role="img"
          aria-label={`Anillo de los enteros de 32 bits. La aguja marca ${mil(visto().aguja)}.`}
          viewBox={`0 0 ${ancho()} 386`}
          class="h-auto w-full text-foreground"
        >
          <path
            d={`${arco(cx(), cy, R, 180, 360)}`}
            fill="none"
            stroke-width="20"
            class="stroke-destructive/20"
          />
          <path
            d={`${arco(cx(), cy, R, 0, 180)}`}
            fill="none"
            stroke-width="20"
            class="stroke-foreground/10"
          />
          <Show when={conArco()}>
            <path
              d={arco(
                cx(),
                cy,
                R,
                grados(visto().lo),
                grados(
                  visto().segura
                    ? visto().aguja
                    : (visto().suma ?? visto().aguja),
                ),
              )}
              fill="none"
              stroke-width="6"
              stroke-linecap="round"
              class={visto().cruzo ? "stroke-destructive" : "stroke-gold"}
            />
          </Show>
          <line
            x1={cx()}
            x2={cx()}
            y1={cy + R - 15}
            y2={cy + R + 15}
            stroke-width="3"
            class="stroke-destructive"
          />
          <text
            x={cx()}
            y={cy - R - 18}
            text-anchor="middle"
            class="fill-muted-foreground font-mono text-[13px]"
          >
            0
          </text>
          <text
            x={cx() + R + 16}
            y={cy}
            class="fill-muted-foreground text-[13px]"
            text-anchor={angosto() ? "end" : "start"}
            dominant-baseline="central"
            opacity={angosto() ? 0 : 1}
          >
            positivos
          </text>
          <text
            x={cx() - R - 16}
            y={cy}
            text-anchor="end"
            class="fill-muted-foreground text-[13px]"
            dominant-baseline="central"
            opacity={angosto() ? 0 : 1}
          >
            negativos
          </text>
          <text
            x={cx()}
            y={cy + R + 34}
            text-anchor="middle"
            class="fill-foreground font-mono text-[12px]"
          >
            {mil(TOPE)} y luego {mil(PISO)}
          </text>
          <g transform={`translate(${cx()} ${cy})`}>
            <g ref={aguja}>
              <line
                x1="0"
                x2="0"
                y1="0"
                y2={8 - R}
                stroke-width="3"
                stroke-linecap="round"
                class={visto().cruzo ? "stroke-destructive" : "stroke-gold"}
              />
              <circle r="5" class="fill-foreground" />
            </g>
          </g>
          <rect
            x={cx() - 104}
            y={cy + 12}
            width="208"
            height="34"
            rx="10"
            class="fill-card"
          />
          <text
            x={cx()}
            y={cy + 34}
            text-anchor="middle"
            class={[
              "font-mono text-[20px] font-semibold",
              visto().aguja < 0 ? "fill-destructive" : "fill-foreground",
            ]}
          >
            {mil(visto().aguja)}
          </text>
        </svg>
      </div>

      <Show when={libre()}>
        <div class="flex flex-col gap-2 border-t border-border pt-3">
          <label class="flex flex-col gap-1 type-caption">
            lo = {mil(lo())}
            <input
              type="range"
              min="0"
              max={TOPE}
              step="1000000"
              value={lo()}
              class="min-h-11 w-full"
              onInput={(e) => setLo(Number(e.currentTarget.value))}
            />
          </label>
          <label class="flex flex-col gap-1 type-caption">
            hi = {mil(Math.max(lo(), hi()))}
            <input
              type="range"
              min="0"
              max={TOPE}
              step="1000000"
              value={hi()}
              class="min-h-11 w-full"
              onInput={(e) => setHi(Number(e.currentTarget.value))}
            />
          </label>
          <button
            type="button"
            aria-pressed={segura() ? "true" : "false"}
            class={`${BOTON} self-start`}
            onClick={() => setSegura(!segura())}
          >
            {segura() ? "Usar (lo + hi) / 2" : "Usar la forma segura"}
          </button>
        </div>
      </Show>

      <Lateral ancla={() => raiz} codigo={lineas}>
        <Decir recorrido={r} />
      </Lateral>
    </div>
  );
}
