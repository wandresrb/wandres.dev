/** @jsxImportSource @solidjs/web */
import { gsap } from "gsap";
import { For, Show, createEffect } from "solid-js";
import { createSignal } from "@lib/reactivo";
import { leerNumeros } from "@lib/study/escenas/alg-entrada";
import {
  codigoConfianza,
  num,
  trazarConfianza,
  type ModoConfianza,
} from "@lib/study/escenas/recursion";
import { Lateral, reducido } from "./comun";
import { CampoDatos, Dato, Relato, usarAncho, usarPasos } from "./alg-pasos";
import { Selector, lineasDe } from "./rec-partes";

export type Capitulo = "leer" | "romper";

const ALTO = 300;
const FICHA_Y = 140;
const FICHA_ALTO = 88;

function Domino(props: {
  x: () => number;
  ancho: number;
  etiqueta: string;
  caida: () => boolean;
  falla: () => boolean;
  foco: () => boolean;
}) {
  let el: SVGRectElement | undefined;
  createEffect(
    () => props.caida(),
    (c) => {
      if (!el) return;
      const rotation = c ? -68 : 0;
      gsap.killTweensOf(el);
      const v = { rotation, svgOrigin: `${props.x()} ${FICHA_Y + FICHA_ALTO}` };
      if (reducido()) gsap.set(el, v);
      else gsap.to(el, { ...v, duration: 0.5, ease: "power2.in" });
    },
  );
  return (
    <g>
      <rect
        ref={el}
        x={props.x()}
        y={FICHA_Y}
        width={props.ancho}
        height={FICHA_ALTO}
        rx="5"
        stroke-width="1.5"
        data-foco={props.foco() ? "" : undefined}
        class={
          props.falla()
            ? "fill-destructive/20 stroke-destructive"
            : props.caida()
              ? "fill-gold/40 stroke-gold"
              : "escena-cubeta"
        }
      />
      <text
        x={props.x() + props.ancho / 2}
        y={FICHA_Y + FICHA_ALTO + 18}
        text-anchor="middle"
        class="fill-muted-foreground font-mono text-[12px]"
      >
        {props.etiqueta}
      </text>
    </g>
  );
}

export default function EscenaConfianza(props: { capitulo: Capitulo }) {
  const romper = props.capitulo === "romper";
  let raiz: HTMLDivElement | undefined;
  const [a, setA] = createSignal<readonly number[]>([4, 7, 2]);
  const [modo, setModo] = createSignal<ModoConfianza>(
    romper ? "pierde" : "correcta",
  );
  const [error, setError] = createSignal("");
  const r = usarPasos(
    () => raiz,
    () => trazarConfianza(a(), modo(), !romper),
  );
  const ancho = usarAncho(() => raiz);
  const lienzo = () => ancho() - 40;
  const paso = r.paso;
  const oculto = () => Boolean(r.espera());

  const enviar = (t: string) => {
    const l = leerNumeros(t, { largoMin: 1, largoMax: 6 });
    if (!l.ok) return setError(l.error);
    setError("");
    setA(l.valores);
    r.cargar(trazarConfianza(l.valores, modo()));
  };

  const fichas = () => a().length + 1;
  const paso_x = () => Math.min(58, lienzo() / fichas());
  const xFicha = (k: number) =>
    (lienzo() - paso_x() * fichas()) / 2 + k * paso_x() + paso_x() / 2 + 6;

  const clave = () => {
    const f = paso().fase;
    return f === "fin" ? undefined : f;
  };
  const lineas = () => lineasDe(codigoConfianza(modo()), clave(), oculto());
  const caja = () =>
    paso().i === a().length
      ? "sin valores"
      : `suma(a, ${paso().i + (modo() === "no-baja" ? 0 : 1)})`;
  const centro = () => lienzo() / 2;

  return (
    <div
      ref={raiz}
      onKeyDown={r.teclas}
      class="escena vidrio not-prose flex flex-col gap-4 p-3 sm:p-5"
    >
      <div class="flex flex-wrap items-stretch gap-2">
        <Dato nombre="La frase pide" valor={num(paso().esperado)} />
        <Dato
          nombre="La función da"
          valor={
            oculto() ? "?" : paso().da === undefined ? "·" : num(paso().da!)
          }
          activa={paso().da !== undefined && paso().da === paso().esperado}
        />
        <Dato
          nombre="Fichas caídas"
          valor={`${oculto() ? paso().caidas.length - 1 : paso().caidas.length} de ${fichas()}`}
        />
      </div>

      <svg
        role="img"
        aria-label={`Comprobando suma(a, ${paso().i}). ${paso().caidas.length} fichas caídas de ${fichas()}.`}
        viewBox={`0 0 ${lienzo()} ${ALTO}`}
        class="h-auto w-full text-foreground"
      >
        <Show when={paso().i < a().length}>
          <rect
            x={centro() - 150}
            y={32}
            width={60}
            height={64}
            rx="10"
            stroke-width="1.5"
            data-foco=""
            class="escena-cubeta"
          />
          <text
            x={centro() - 120}
            y={64}
            text-anchor="middle"
            dominant-baseline="central"
            class="fill-current font-mono text-[20px] font-semibold"
          >
            {num(a()[paso().i] ?? 0)}
          </text>
          <text
            x={centro() - 120}
            y={20}
            text-anchor="middle"
            class="fill-muted-foreground font-mono text-[12px]"
          >
            a[{paso().i}]
          </text>
          <text
            x={centro() - 74}
            y={64}
            text-anchor="middle"
            dominant-baseline="central"
            class="fill-muted-foreground font-mono text-[20px]"
          >
            +
          </text>
        </Show>
        <rect
          x={centro() - 56}
          y={32}
          width={206}
          height={64}
          rx="10"
          stroke-width="1.5"
          stroke-dasharray="7 5"
          class="escena-cubeta"
        />
        <text
          x={centro() + 47}
          y={20}
          text-anchor="middle"
          class="fill-muted-foreground text-[12px]"
        >
          Caja cerrada: no la abres
        </text>
        <text
          x={centro() + 47}
          y={paso().caja === undefined ? 64 : 54}
          text-anchor="middle"
          dominant-baseline="central"
          class="fill-current font-mono text-[15px] font-semibold"
        >
          {caja()}
        </text>
        <Show when={paso().caja !== undefined}>
          <text
            x={centro() + 47}
            y={78}
            text-anchor="middle"
            dominant-baseline="central"
            class="fill-muted-foreground font-mono text-[14px]"
          >
            la frase promete {num(paso().caja!)}
          </text>
        </Show>
        <For each={Array.from({ length: fichas() }, (_, k) => k)}>
          {(k) => (
            <Domino
              x={() => xFicha(k)}
              ancho={18}
              etiqueta={k === a().length ? "base" : `i=${k}`}
              caida={() =>
                paso().caidas.includes(k) && !(oculto() && k === paso().i)
              }
              falla={() => paso().falla === k}
              foco={() => paso().i === k && paso().fase !== "fin"}
            />
          )}
        </For>
        <line
          x1={0}
          x2={lienzo()}
          y1={FICHA_Y + FICHA_ALTO + 1}
          y2={FICHA_Y + FICHA_ALTO + 1}
          stroke-width="1.5"
          class="stroke-border"
        />
      </svg>

      <Show when={romper}>
        <Selector
          etiqueta="Rompe la función"
          opciones={[
            { id: "pierde", nombre: "Olvida a[i]" },
            { id: "base-mal", nombre: "Caso base 1" },
            { id: "no-baja", nombre: "Se llama igual" },
            { id: "correcta", nombre: "Sin romper" },
          ]}
          valor={modo}
          alElegir={(v) => {
            setModo(v);
            r.cargar(trazarConfianza(a(), v));
          }}
        />
      </Show>

      <CampoDatos
        etiqueta="Tu array"
        inicial="4, 7, 2"
        accion="Comprobar"
        error={error}
        alEnviar={enviar}
        ejemplos={[
          { nombre: "Con un cero", texto: "0, 7" },
          { nombre: "Cinco valores", texto: "1, 2, 3, 4, 5" },
        ]}
      />

      <Lateral ancla={() => raiz} codigo={lineas}>
        <Relato
          paso={paso}
          espera={r.espera}
          aviso={r.aviso}
          responder={r.responder}
          corriendo={r.corriendo}
        />
      </Lateral>
    </div>
  );
}
