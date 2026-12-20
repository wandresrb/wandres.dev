/** @jsxImportSource @solidjs/web */
import { gsap } from "gsap";
import {
  For,
  Show,
  createEffect,
  createMemo,
  createSignal,
  onSettled,
} from "solid-js";
import {
  gauss,
  monedas,
  potencias,
  type Casilla,
  type PasoMonedas,
} from "@lib/study/escenas/costo-vector";
import { Datos, type Dato } from "./amortizado-grafica";
import { Lateral, reducido } from "./comun";
import { Decir, usarRecorrido, type PasoBase } from "./ed-recorrido";

interface PasoSuma extends PasoBase {
  casillas: readonly Casilla[];
  movidas?: ReadonlySet<string>;
  lineas: readonly number[];
}

const CODIGO_SUMA = [
  "1 + 2 + 3 + 4 + 5 + 6 + 7",
  "= (1 + 7) + (2 + 6) + (3 + 5) + 4",
  "= 3 × 8 + 4 = 28",
  "",
  "1 + 2 + 4 = 7",
  "7 < 8",
];

function pasosSuma(): PasoSuma[] {
  const g = gauss(8);
  const p = potencias(3);
  const movidas = new Set(
    g.parejas
      .filter((c) => g.escalera.find((e) => e.id === c.id)?.fila !== c.fila)
      .map((c) => c.id),
  );
  const ultimas = new Set(
    p.juntas.filter((c) => c.fila === 1).map((c) => c.id),
  );
  return [
    {
      texto:
        "De uno en uno, con 8 valores: cada fila son las copias de una mudanza. 1, luego 2, hasta 7.",
      casillas: g.escalera,
      lineas: [0],
    },
    {
      texto:
        "El truco clásico: empareja la primera con la última. 1 + 7, 2 + 6, 3 + 5. Cada pareja forma una fila de 8.",
      casillas: g.parejas,
      movidas,
      lineas: [1],
    },
    {
      texto:
        "3 filas de 8, más la de 4 que queda sola: 28. En general, n(n − 1) / 2: crece con n².",
      casillas: g.parejas,
      lineas: [2],
      predice: {
        enunciado: "¿cuánto suman todas las casillas?",
        respuesta: 28,
        opciones: [24, 28, 36].map((v) => ({ valor: v, etiqueta: String(v) })),
        pista: "Cuenta las filas de 8 y súmale la que queda sola.",
      },
    },
    {
      texto: "Ahora duplicando, hasta capacidad 8: las copias son 1, 2, 4 y 8.",
      casillas: p.filas,
      lineas: [4],
    },
    {
      texto:
        "Pon juntas todas las anteriores: 1 + 2 + 4 = 7, justo una menos que la última. Cada duplicación cuesta más que todas las anteriores juntas.",
      casillas: p.juntas,
      movidas: ultimas,
      lineas: [4, 5],
    },
    {
      texto:
        "El total es menos del doble de la última, y la última es menor que n. Por eso todas las copias juntas suman menos que 2n.",
      casillas: p.juntas,
      lineas: [5],
    },
  ];
}

const LADO = 38;

function Cuadro(props: {
  destino: () => { x: number; y: number };
  movida: () => boolean;
}) {
  let el: SVGRectElement | undefined;
  createEffect(
    () => props.destino(),
    (d, antes) => {
      if (!el) return;
      if (!antes || reducido()) gsap.set(el, { x: d.x, y: d.y });
      else
        gsap.to(el, { x: d.x, y: d.y, duration: 0.75, ease: "power2.inOut" });
    },
  );
  return (
    <rect
      ref={el}
      width={LADO - 4}
      height={LADO - 4}
      rx="7"
      stroke-width="1.5"
      class={[
        "transition-colors duration-200",
        props.movida() ? "fill-gold/30 stroke-gold" : "fill-card stroke-border",
      ]}
    />
  );
}

export function EscenaSuma() {
  let raiz: HTMLDivElement | undefined;
  const r = usarRecorrido<PasoSuma>({
    raiz: () => raiz,
    inicial: pasosSuma,
  });
  const base = () => (r.espera() ? r.pasos()[r.i() - 1]! : r.paso());
  const posiciones = createMemo(
    () => new Map(base().casillas.map((c) => [c.id, c])),
  );
  const ids = createMemo(() => [...posiciones().keys()]);
  const filas = createMemo(() => {
    const largo = new Map<number, number>();
    for (const c of base().casillas)
      largo.set(c.fila, (largo.get(c.fila) ?? 0) + 1);
    return [...largo.entries()];
  });
  const lineas = () =>
    CODIGO_SUMA.map((texto, i) => ({
      texto,
      activa: !r.espera() && base().lineas.includes(i),
    }));
  return (
    <div
      ref={raiz}
      onKeyDown={r.teclas}
      class="escena vidrio not-prose flex flex-col gap-4 p-3 sm:p-5"
    >
      <svg
        role="img"
        aria-label={`Filas de copias: ${filas()
          .map(([, l]) => l)
          .join(", ")}.`}
        viewBox={`0 0 ${LADO * 8 + 52} ${LADO * 7}`}
        class="mx-auto h-auto max-h-[58dvh] w-full max-w-2xl text-foreground"
      >
        <For each={ids()}>
          {(id) => (
            <Cuadro
              destino={() => {
                const c = posiciones().get(id);
                return { x: (c?.col ?? 0) * LADO, y: (c?.fila ?? 0) * LADO };
              }}
              movida={() => Boolean(base().movidas?.has(id))}
            />
          )}
        </For>
        <For each={filas()}>
          {([fila, largo]) => (
            <text
              x={largo * LADO + 8}
              y={fila * LADO + LADO / 2 - 2}
              dominant-baseline="central"
              class="fill-muted-foreground font-mono text-[20px] font-semibold"
            >
              {largo}
            </text>
          )}
        </For>
      </svg>
      <Lateral ancla={() => raiz} codigo={lineas}>
        <Decir recorrido={r} />
      </Lateral>
    </div>
  );
}

const CODIGO_MONEDAS = [
  "función agregar(v, x):",
  "    pagar 3 monedas",
  "    1 moneda: escribir x",
  "    2 monedas: quedan en su celda",
  "    si se llenó:",
  "        cada copia gasta 1 moneda",
];

const LINEAS_MONEDAS: Record<PasoMonedas["fase"], readonly number[]> = {
  inicio: [],
  paga: [1, 2, 3],
  lleno: [4],
  copia: [5],
};

const ANCHO_M = 760;
const ANGOSTO_M = 340;

export function EscenaMonedas() {
  let raiz: HTMLDivElement | undefined;
  const [angosto, setAngosto] = createSignal(false);
  const r = usarRecorrido<PasoMonedas>({
    raiz: () => raiz,
    inicial: monedas,
  });
  onSettled(() => {
    if (!raiz) return;
    const medirme = () => setAngosto(raiz!.clientWidth < 620);
    medirme();
    const observador = new ResizeObserver(medirme);
    observador.observe(raiz);
    return () => observador.disconnect();
  });
  const ancho = () => (angosto() ? ANGOSTO_M : ANCHO_M);
  const w = () => ancho() / 8;
  const ALTO = 74;
  const FILA_A = 24;
  const FILA_B = 150;
  const x = (i: number) => i * w() + 2;
  const p = () => r.paso();
  const movido = () => Boolean(p().viejo);
  const filaActual = () => (movido() ? FILA_B : FILA_A);

  let capa: SVGGElement | undefined;
  createEffect(
    () => ({
      i: r.i(),
      vuelos: p().vuelos?.map((v) => ({
        de: x(v.de) + w() / 2,
        a: x(v.a) + w() / 2,
      })),
    }),
    ({ i, vuelos }, antes) => {
      if (!vuelos || !capa || reducido() || (antes?.i ?? -1) >= i) return;
      const fichas = [...capa.children];
      vuelos.forEach((v, k) => {
        const el = fichas[k];
        if (!el) return;
        gsap.fromTo(
          el,
          { attr: { cx: v.de, cy: FILA_A + 14 }, opacity: 1 },
          {
            attr: { cx: v.a, cy: FILA_B + 34 },
            opacity: 0,
            delay: k * 0.12,
            duration: 0.8,
            ease: "power2.inOut",
          },
        );
      });
    },
  );

  const lineas = () =>
    CODIGO_MONEDAS.map((texto, i) => ({
      texto,
      activa: !r.espera() && LINEAS_MONEDAS[p().fase].includes(i),
    }));
  const datos = (): Dato[] => {
    const llenas = p().celdas.filter((c) => c.valor !== null).length;
    return [
      {
        nombre: "Este agregar paga",
        valor: String(p().pago),
        activa: p().pago > 0,
      },
      {
        nombre: "Guardadas",
        valor: r.espera() ? "·" : String(p().banco),
        activa: p().fase === "lleno" && !r.espera(),
      },
      { nombre: "Valores en el bloque", valor: String(llenas) },
      { nombre: "Capacidad", valor: String(p().celdas.length) },
    ];
  };

  return (
    <div
      ref={raiz}
      onKeyDown={r.teclas}
      class="escena vidrio not-prose flex flex-col gap-4 p-3 sm:p-5"
    >
      <Datos datos={datos()} />
      <svg
        role="img"
        aria-label={`Bloque de ${p().celdas.length} celdas con ${p().banco} monedas guardadas.`}
        viewBox={`0 0 ${ancho()} ${FILA_B + ALTO + 8}`}
        class="h-auto w-full text-foreground"
      >
        <Show when={p().viejo}>
          <text x="2" y={FILA_A - 8} class="fill-muted-foreground text-[14px]">
            bloque viejo, ya liberado
          </text>
          <For each={p().viejo}>
            {(v, i) => (
              <g>
                <rect
                  x={x(i())}
                  y={FILA_A}
                  width={w() - 4}
                  height={ALTO}
                  rx="9"
                  fill="none"
                  stroke-width="1.5"
                  stroke-dasharray="4 4"
                  class="stroke-border"
                />
                <text
                  x={x(i()) + (w() - 4) / 2}
                  y={FILA_A + ALTO - 20}
                  text-anchor="middle"
                  dominant-baseline="central"
                  class="fill-muted-foreground font-mono text-[17px]"
                >
                  {String(v ?? "")}
                </text>
              </g>
            )}
          </For>
        </Show>
        <text
          x="2"
          y={filaActual() - 8}
          class="fill-muted-foreground text-[14px]"
        >
          {`bloque de ${p().celdas.length} celdas`}
        </text>
        <For each={p().celdas}>
          {(c, i) => (
            <g>
              <rect
                x={x(i())}
                y={filaActual()}
                width={w() - 4}
                height={ALTO}
                rx="9"
                stroke-width="1.5"
                class={[
                  "escena-cubeta",
                  { "fill-card stroke-border": c.valor !== null },
                ]}
              />
              <text
                x={x(i()) + (w() - 4) / 2}
                y={filaActual() + ALTO - 20}
                text-anchor="middle"
                dominant-baseline="central"
                class="fill-foreground font-mono text-[18px] font-semibold"
              >
                {String(c.valor ?? "")}
              </text>
              <For each={Array.from({ length: c.monedas }, (_, k) => k)}>
                {(k) => (
                  <circle
                    cx={x(i()) + (w() - 4) / 2 + (k - 0.5) * 18}
                    cy={filaActual() + 16}
                    r="7.5"
                    stroke-width="1.5"
                    class="fill-gold stroke-gold"
                  />
                )}
              </For>
            </g>
          )}
        </For>
        <g ref={capa}>
          <For each={Array.from({ length: 4 }, (_, k) => k)}>
            {() => <circle r="7.5" opacity="0" class="fill-gold" />}
          </For>
        </g>
      </svg>
      <Lateral ancla={() => raiz} codigo={lineas}>
        <Decir recorrido={r} />
      </Lateral>
    </div>
  );
}
