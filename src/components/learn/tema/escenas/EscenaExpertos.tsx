/** @jsxImportSource @solidjs/web */
import { gsap } from "gsap";
import {
  For,
  Show,
  createEffect,
  createMemo,
  createSignal,
  onCleanup,
  untrack,
} from "solid-js";
import {
  EJEMPLO,
  NOMBRES_SERVIDOR,
  dec,
  fraccion,
  leerRondas,
  nombre,
  trazarBalanza,
  trazarProtocolo,
  type FaseBalanza,
  type PasoBalanza,
  type Regla,
  type Ronda,
} from "@lib/study/escenas/pesos-multiplicativos";
import { Elegir } from "./costo-comun";
import { Lateral, reducido } from "./comun";
import {
  CampoDatos,
  Dato,
  Relato,
  Vuelo,
  usarAncho,
  usarPasos,
} from "./alg-pasos";

export type Capitulo = "ronda" | "ejemplo" | "reglas" | "tuyo";

const CODIGO: { texto: string; fases?: readonly FaseBalanza[] }[] = [
  { texto: "función mayoria_ponderada(n):" },
  { texto: "    w[0..n − 1] ← 1", fases: ["inicio"] },
  { texto: "    en cada ronda:" },
  { texto: "        recibir las predicciones p[0..n − 1]", fases: ["dicen"] },
  { texto: "        S1 ← suma de w[i] con p[i] = 1", fases: ["pesa"] },
  { texto: "        S0 ← suma de w[i] con p[i] = 0", fases: ["pesa"] },
  { texto: "        predecir 1 si S1 ≥ S0; si no, 0", fases: ["pesa"] },
  { texto: "        recibir la respuesta real y", fases: ["revela"] },
  { texto: "        para cada i con p[i] ≠ y:", fases: ["castiga"] },
  { texto: "            w[i] ← w[i] / 2", fases: ["castiga"] },
];

const PROTOCOLO: typeof CODIGO = [
  { texto: "en cada ronda:" },
  { texto: "    cada experto da su predicción", fases: ["dicen"] },
  { texto: "    el algoritmo da la suya  # aún no hay" },
  { texto: "    se revela la respuesta real", fases: ["castiga"] },
];

const REGLAS: { id: Regla; nombre: string }[] = [
  { id: "realidad", nombre: "Castiga al que falló" },
  { id: "discrepa", nombre: "Castiga al que discrepa" },
  { id: "expulsa", nombre: "Expulsa al que falla" },
];

const LINEA_CASTIGO: Record<Regla, string[]> = {
  realidad: [
    "        para cada i con p[i] ≠ y:",
    "            w[i] ← w[i] / 2",
  ],
  discrepa: [
    "        para cada i con p[i] ≠ predicción:",
    "            w[i] ← w[i] / 2",
  ],
  expulsa: ["        para cada i con p[i] ≠ y:", "            w[i] ← 0"],
};

const REBANO = "0011 0011 0011 0011 0011 0011";
const TEXTO_EJEMPLO = "1101 1010 0111 1101 0011 1100";

const INICIAL: Partial<Record<Capitulo, string>> = {
  reglas: REBANO,
  tuyo: "1110 1001 0100 1101 0110 1000",
};

const EJEMPLOS: Partial<Record<Capitulo, { nombre: string; texto: string }[]>> =
  {
    reglas: [
      { nombre: "Dos se equivocan juntos", texto: REBANO },
      { nombre: "El ejemplo", texto: TEXTO_EJEMPLO },
    ],
    tuyo: [
      { nombre: "El ejemplo", texto: TEXTO_EJEMPLO },
      { nombre: "E2 acierta siempre", texto: "1101 0011 1101 0100 1101 0100" },
      { nombre: "Dos expertos", texto: "101 100 010 011 101" },
    ],
  };

const UNIDAD = 36;
const Y_CARTA = 34;
const ALTO_CARTA = 56;
const Y_CASA = Y_CARTA + ALTO_CARTA + 4;
const ALTO = 320;
const VIGA = ALTO - 40;
const CAIDA = 18;

function Viga(props: {
  cx: () => number;
  cy: number;
  largo: () => number;
  angulo: () => number;
}) {
  let el: SVGGElement | undefined;
  createEffect(
    () => [props.angulo(), props.cx()] as const,
    ([rotation, cx], antes) => {
      if (!el) return;
      const svgOrigin = `${cx} ${props.cy}`;
      if (!antes || reducido()) gsap.set(el, { rotation, svgOrigin });
      else
        gsap.to(el, {
          rotation,
          svgOrigin,
          duration: 0.45,
          ease: "power2.inOut",
        });
    },
  );
  onCleanup(() => el && gsap.killTweensOf(el));
  return (
    <g
      ref={el}
      transform={untrack(
        () => `rotate(${props.angulo()} ${props.cx()} ${props.cy})`,
      )}
    >
      <rect
        x={props.cx() - props.largo()}
        y={props.cy}
        width={2 * props.largo()}
        height={6}
        rx="3"
        class="fill-muted-foreground"
      />
    </g>
  );
}

export default function EscenaExpertos(props: { capitulo: Capitulo }) {
  const c = props.capitulo;
  let raiz: HTMLDivElement | undefined;
  const [error, setError] = createSignal("");
  const [regla, setRegla] = createSignal<Regla>("realidad");
  const leido =
    c === "ejemplo" || c === "ronda" ? undefined : leerRondas(INICIAL[c]!);
  const [rondas, setRondas] = createSignal<readonly Ronda[]>(
    leido?.ok ? leido.rondas : EJEMPLO,
  );

  const trazar = (v: readonly Ronda[], q: Regla): PasoBalanza[] => {
    if (c === "ronda") return trazarProtocolo(v);
    if (c === "ejemplo")
      return trazarBalanza(v, q, { preguntar: true, detalle: 2 });
    return trazarBalanza(v, q);
  };
  const r = usarPasos(
    () => raiz,
    () => trazar(rondas(), regla()),
  );
  const ancho = usarAncho(() => raiz);
  const paso = r.paso;
  const W = () => ancho() - 40;
  const n = () => paso().n;
  const carta = createMemo(() => (W() - 8 * (n() - 1)) / n());
  const xCarta = (e: number) => e * (carta() + 8);
  const bloque = createMemo(() => Math.min(72, carta() - 8));
  const nombreDe = (e: number) =>
    c === "ronda" ? NOMBRES_SERVIDOR[e]! : nombre(e);

  const caida = createMemo(() => {
    const p = paso();
    if (!p.enPlato) return 0;
    const S = (p.S1 ?? 0) + (p.S0 ?? 0);
    return S === 0 ? 0 : (CAIDA * ((p.S1 ?? 0) - (p.S0 ?? 0))) / S;
  });
  const angulo = () => -((Math.atan2(2 * caida(), W()) * 180) / Math.PI);
  const xPlato = (b: 0 | 1) => (b === 1 ? W() / 4 : (3 * W()) / 4);
  const yPlato = (b: 0 | 1) => VIGA + (b === 1 ? caida() / 2 : -caida() / 2);

  const lugares = createMemo(() => {
    const p = paso();
    const pila: Record<0 | 1, number> = { 0: 0, 1: 0 };
    return p.w.map((w, e) => {
      const alto = Math.max(w > 0 ? 3 : 0, w * UNIDAD);
      const voto = p.p?.[e];
      if (!p.enPlato || voto === undefined)
        return {
          x: xCarta(e) + (carta() - bloque()) / 2,
          y: Y_CASA,
          alto,
        };
      pila[voto] += alto + 2;
      return {
        x: xPlato(voto) - bloque() / 2,
        y: yPlato(voto) - pila[voto],
        alto,
      };
    });
  });

  const enviar = (texto: string) => {
    const l = leerRondas(texto);
    if (!l.ok) return setError(l.error);
    setError("");
    setRondas(l.rondas);
    r.cargar(trazar(l.rondas, regla()));
  };
  const elegir = (q: Regla) => {
    setRegla(q);
    r.cargar(trazar(rondas(), q));
  };

  const lineas = () => {
    const base = (c === "ronda" ? PROTOCOLO : CODIGO).map((l) => ({
      texto: l.texto,
      activa: !r.espera() && (l.fases?.includes(paso().fase) ?? false),
    }));
    if (c !== "reglas") return base;
    const [a, b] = LINEA_CASTIGO[regla()] as [string, string];
    base[8]!.texto = a;
    base[9]!.texto = b;
    return base;
  };
  const kMejor = () => Math.min(...paso().errores);

  return (
    <div
      ref={raiz}
      onKeyDown={r.teclas}
      class="escena vidrio not-prose flex flex-col gap-4 p-3 sm:p-5"
    >
      <Show when={c === "reglas"}>
        <Elegir
          etiqueta="Quién pierde peso"
          opciones={REGLAS}
          actual={regla}
          alElegir={elegir}
        />
      </Show>

      <div class="flex flex-wrap items-stretch gap-2">
        <Dato nombre="Ronda" valor={`${paso().ronda + 1} de ${paso().T}`} />
        <Show when={c !== "ronda"}>
          <Dato
            nombre="S1 contra S0"
            valor={
              paso().S1 === undefined
                ? "?"
                : `${dec(paso().S1!, 4)} y ${dec(paso().S0!, 4)}`
            }
            activa={paso().fase === "pesa"}
          />
          <Dato
            nombre="Predice"
            valor={paso().predice === undefined ? "?" : String(paso().predice)}
            activa={paso().fase === "pesa"}
          />
          <Dato
            nombre="Errores: algoritmo y mejor"
            valor={`${paso().m} y ${kMejor()}`}
          />
        </Show>
        <Show when={paso().y !== undefined}>
          <Dato nombre="Real" valor={String(paso().y)} activa />
        </Show>
      </div>

      <svg
        role="img"
        aria-label={`Pesos ${paso().w.map(fraccion).join(", ")}. ${paso().enPlato ? `Del lado 1 pesa ${dec(paso().S1 ?? 0, 4)} y del lado 0 pesa ${dec(paso().S0 ?? 0, 4)}.` : "Los bloques están bajo cada experto."}`}
        viewBox={`0 0 ${W()} ${c === "ronda" ? Y_CASA : ALTO}`}
        class="h-auto w-full text-foreground"
      >
        <For each={Array.from({ length: paso().T }, (_, t) => t)} keyed={false}>
          {(t) => {
            const paso_ = () => Math.min(34, W() / paso().T);
            const h = () => paso().historia[t()];
            return (
              <g>
                <rect
                  x={t() * paso_() + 1}
                  y={2}
                  width={paso_() - 2}
                  height={24}
                  rx="6"
                  stroke-width="1.5"
                  data-foco={t() === paso().ronda ? "" : undefined}
                  class="escena-cubeta transition-colors duration-200"
                />
                <text
                  x={t() * paso_() + paso_() / 2}
                  y={19}
                  text-anchor="middle"
                  class={[
                    "font-mono text-[13px] font-semibold",
                    h()?.falla ? "fill-destructive" : "fill-current",
                  ]}
                >
                  {h()
                    ? `${h()!.y}${c === "ronda" ? "" : h()!.falla ? "✗" : "✓"}`
                    : ""}
                </text>
              </g>
            );
          }}
        </For>

        <For each={Array.from({ length: n() }, (_, e) => e)}>
          {(e) => {
            const castigado = () => paso().castigados?.[e] ?? false;
            const voto = () => paso().p?.[e];
            return (
              <g>
                <rect
                  x={xCarta(e)}
                  y={Y_CARTA}
                  width={carta()}
                  height={ALTO_CARTA}
                  rx="10"
                  stroke-width="1.5"
                  class={[
                    "transition-colors duration-200",
                    castigado()
                      ? "fill-destructive/15 stroke-destructive"
                      : "escena-cubeta",
                  ]}
                />
                <text
                  x={xCarta(e) + 8}
                  y={Y_CARTA + 21}
                  class="fill-current font-mono text-[13px] font-semibold"
                >
                  {nombreDe(e)}
                </text>
                <Show when={voto() !== undefined}>
                  <text
                    x={xCarta(e) + carta() - 8}
                    y={Y_CARTA + 22}
                    text-anchor="end"
                    class="fill-current font-mono text-[19px] font-semibold"
                  >
                    {voto()}
                  </text>
                </Show>
                <Show
                  when={c !== "ronda"}
                  fallback={
                    <text
                      x={xCarta(e) + 8}
                      y={Y_CARTA + 44}
                      class="fill-muted-foreground font-mono text-[13px]"
                    >
                      ✗ {paso().errores[e]}
                    </text>
                  }
                >
                  <text
                    x={xCarta(e) + 8}
                    y={Y_CARTA + 44}
                    class="fill-muted-foreground font-mono text-[13px]"
                  >
                    {fraccion(paso().w[e] ?? 0)}
                  </text>
                  <text
                    x={xCarta(e) + carta() - 8}
                    y={Y_CARTA + 44}
                    text-anchor="end"
                    class="fill-muted-foreground font-mono text-[13px]"
                  >
                    ✗ {paso().errores[e]}
                  </text>
                </Show>
              </g>
            );
          }}
        </For>

        <Show when={c !== "ronda"}>
          <Viga
            cx={() => W() / 2}
            cy={VIGA}
            largo={() => W() / 2 - 6}
            angulo={angulo}
          />
          <path
            d={`M${W() / 2} ${VIGA + 6} l-14 22 h28 Z`}
            class="fill-muted-foreground"
          />
          <text
            x={xPlato(1)}
            y={ALTO - 6}
            text-anchor="middle"
            class="fill-muted-foreground text-[13px]"
          >
            dicen 1
          </text>
          <text
            x={xPlato(0)}
            y={ALTO - 6}
            text-anchor="middle"
            class="fill-muted-foreground text-[13px]"
          >
            dicen 0
          </text>
          <g data-cinta>
            <For each={Array.from({ length: n() }, (_, e) => e)}>
              {(e) => (
                <Vuelo
                  x={() => lugares()[e]?.x ?? 0}
                  y={() => lugares()[e]?.y ?? Y_CASA}
                >
                  <rect
                    width={bloque()}
                    height={lugares()[e]?.alto ?? 0}
                    rx="3"
                    stroke-width="1"
                    class={[
                      "transition-[height] duration-500",
                      paso().castigados?.[e]
                        ? "fill-destructive/40 stroke-destructive"
                        : "fill-gold/40 stroke-gold",
                    ]}
                  />
                  <Show when={(lugares()[e]?.alto ?? 0) >= 16}>
                    <text
                      x={bloque() / 2}
                      y={(lugares()[e]?.alto ?? 0) / 2}
                      text-anchor="middle"
                      dominant-baseline="central"
                      class="fill-foreground font-mono text-[13px] font-semibold"
                    >
                      {nombre(e)}
                    </text>
                  </Show>
                </Vuelo>
              )}
            </For>
          </g>
        </Show>
      </svg>

      <p class="m-0 type-caption text-muted-foreground">
        {c === "ronda"
          ? "Arriba, lo que pasó en cada ronda."
          : "Arriba, la respuesta real de cada ronda y si el algoritmo acertó. En cada experto, su peso y sus fallos."}
      </p>

      <Show when={c === "reglas" || c === "tuyo"}>
        <CampoDatos
          etiqueta="Tus rondas: un dígito por experto y al final la respuesta real"
          inicial={INICIAL[c]!}
          accion="Ejecutar"
          error={error}
          alEnviar={enviar}
          ejemplos={EJEMPLOS[c] ?? []}
        />
      </Show>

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
