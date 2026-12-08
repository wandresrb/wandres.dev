/** @jsxImportSource @solidjs/web */
import { Show, createEffect } from "solid-js";
import { createMemo, createSignal } from "@lib/reactivo";
import {
  evaluar,
  medir,
  type Recta,
} from "@lib/study/escenas/indices-aprendidos";
import { firmado, plano } from "@lib/study/escenas/indices-aprendidos-foto";
import {
  CLAVES,
  RETO_MANO,
  guionMano,
  type PasoMano,
} from "@lib/study/escenas/indices-aprendidos-mano";
import { num } from "@lib/study/escenas/persistente-foto";
import { Lateral } from "./comun";
import { Datos } from "./crecimiento-piezas";
import { Decir, Retos, usarRecorrido } from "./ed-recorrido";
import { Plano, type Geo } from "./recta-plano";
import { usarAngosto } from "./segmento-tablero";

const [D0, D1] = plano(CLAVES).dominio;
const X_A = D0 + (D1 - D0) * 0.12;
const X_B = D0 + (D1 - D0) * 0.88;
const PASO_TECLA = 0.25;

const alturas = (r: Recta) => ({ a: evaluar(r, X_A), b: evaluar(r, X_B) });

function rectaDe(a: number, b: number): Recta {
  const pendiente = (b - a) / (X_B - X_A);
  return { a: pendiente, b: a - pendiente * X_A };
}

function Asa(props: {
  g: () => Geo;
  clave: number;
  altura: () => number;
  nombre: string;
  mover: (altura: number) => void;
  soltar: () => void;
}) {
  let el: SVGGElement | undefined;
  const aPosicion = (e: PointerEvent) => {
    const svg = el?.ownerSVGElement;
    const m = svg?.getScreenCTM();
    if (!svg || !m) return undefined;
    const y = new DOMPoint(e.clientX, e.clientY).matrixTransform(m.inverse()).y;
    return props.g().posicionDe(y);
  };
  const limite = (v: number) => Math.min(30, Math.max(-6, v));
  return (
    <g
      ref={el}
      role="slider"
      tabindex="0"
      aria-label={props.nombre}
      aria-orientation="vertical"
      aria-valuemin={-6}
      aria-valuemax={30}
      aria-valuenow={Math.round(props.altura() * 100) / 100}
      aria-valuetext={`Posición ${num(props.altura())}`}
      class="cursor-grab touch-none focus-ring active:cursor-grabbing"
      onPointerDown={(e) => {
        e.currentTarget.setPointerCapture(e.pointerId);
        e.preventDefault();
      }}
      onPointerMove={(e) => {
        if (!e.currentTarget.hasPointerCapture(e.pointerId)) return;
        const v = aPosicion(e);
        if (v !== undefined) props.mover(limite(v));
      }}
      onPointerUp={props.soltar}
      onKeyDown={(e) => {
        const d =
          e.key === "ArrowUp" || e.key === "ArrowRight"
            ? PASO_TECLA
            : e.key === "ArrowDown" || e.key === "ArrowLeft"
              ? -PASO_TECLA
              : 0;
        if (!d) return;
        e.preventDefault();
        e.stopPropagation();
        props.mover(limite(props.altura() + d));
        props.soltar();
      }}
    >
      <circle
        cx={props.g().xDe(props.clave)}
        cy={props.g().yDe(props.altura())}
        r="26"
        class="fill-transparent"
      />
      <circle
        cx={props.g().xDe(props.clave)}
        cy={props.g().yDe(props.altura())}
        r="11"
        stroke-width="2.5"
        class="fill-card stroke-gold"
      />
      <path
        d={`M ${props.g().xDe(props.clave) - 4} ${props.g().yDe(props.altura()) + 2} l 4 -5 l 4 5`}
        class="fill-none stroke-foreground"
        stroke-width="1.5"
      />
    </g>
  );
}

export function EscenaMano() {
  let raiz: HTMLDivElement | undefined;
  const r = usarRecorrido<PasoMano>({
    raiz: () => raiz,
    inicial: guionMano,
    tiempo: 2600,
  });
  const angosto = usarAngosto(() => raiz);
  const inicio = guionMano()[0]!.recta!;
  const [mia, setMia] = createSignal<Recta>(inicio);
  const [arrastre, setArrastre] = createSignal(false);
  const [logrados, setLogrados] = createSignal<ReadonlySet<string>>(new Set());
  const medicion = createMemo(() => medir(CLAVES, mia()));
  const n = CLAVES.length;

  createEffect(
    () => r.paso(),
    (p) => {
      if (p.recta && !r.espera()) setMia(p.recta);
    },
  );
  createEffect(
    () => r.espera(),
    (hay) => {
      const p = r.paso();
      if (!hay && p.recta) setMia(p.recta);
    },
  );
  createEffect(
    () => arrastre() && medicion().e <= RETO_MANO,
    (logrado) => {
      if (logrado)
        setLogrados((antes) =>
          antes.has("mano") ? antes : new Set([...antes, "mano"]),
        );
    },
  );

  const foto = createMemo(() => {
    const m = medicion();
    return plano(CLAVES, {
      recta: mia(),
      franja: m.e,
      residuos: [m.peor],
      tonos: { [m.peor]: "foco" },
    });
  });
  const mover = (cual: "a" | "b", v: number) => {
    setArrastre(true);
    const h = alturas(mia());
    setMia(rectaDe(cual === "a" ? v : h.a, cual === "b" ? v : h.b));
  };

  return (
    <div
      ref={raiz}
      onKeyDown={r.teclas}
      class="escena vidrio not-prose flex flex-col gap-4 p-3 sm:p-5"
    >
      <Datos
        datos={[
          { nombre: "a", valor: num(mia().a) },
          { nombre: "b", valor: firmado(mia().b) },
          { nombre: "e", valor: String(medicion().e), activa: true },
          {
            nombre: "casillas",
            valor: String(Math.min(n, 2 * medicion().e + 1)),
          },
        ]}
      />
      <Show when={!r.espera() && r.paso().calculo}>
        <p class="escena-estacion m-0 rounded-2xl px-3 py-2 text-center font-mono text-sm sm:text-base">
          {r.paso().calculo}
        </p>
      </Show>
      <div class="my-auto">
        <Plano
          foto={foto}
          angosto={angosto}
          directo={() => true}
          capa={(g) => (
            <>
              <Asa
                g={g}
                clave={X_A}
                altura={() => alturas(mia()).a}
                nombre="Altura de la recta a la izquierda"
                mover={(v) => mover("a", v)}
                soltar={() => {}}
              />
              <Asa
                g={g}
                clave={X_B}
                altura={() => alturas(mia()).b}
                nombre="Altura de la recta a la derecha"
                mover={(v) => mover("b", v)}
                soltar={() => {}}
              />
            </>
          )}
        />
      </div>
      <Retos
        retos={[
          {
            id: "mano",
            texto: `Arrastra la recta hasta un error de ${RETO_MANO}.`,
          },
        ]}
        logrados={logrados()}
      />
      <Lateral ancla={() => raiz} codigo={() => r.paso().codigo ?? []}>
        <Decir recorrido={r} />
      </Lateral>
    </div>
  );
}
