/** @jsxImportSource @solidjs/web */
import { For, Show, createEffect, onSettled } from "solid-js";
import { createMemo, createSignal } from "@lib/reactivo";
import {
  EJE_TOTAL,
  N_POSICION,
  guionPosicion,
  guionTotal,
  movidosPorPosicion,
  serieTotal,
  type OpMedida,
  type PasoPosicion,
  type PasoTotal,
  type Plan,
} from "@lib/study/escenas/arrays";
import { BOTON, Lateral, PRINCIPAL } from "./comun";
import type { Medida, crearMedida } from "./ed-grafica";
import { Decir, usarRecorrido } from "./ed-recorrido";

export type Capitulo = "posicion" | "total";

const mil = (v: number) => v.toLocaleString("es", { maximumFractionDigits: 1 });

const PLANES: readonly { plan: Plan; nombre: string; corto: string }[] = [
  { plan: "inicio", nombre: "siempre al inicio", corto: "al inicio" },
  { plan: "azar", nombre: "al azar", corto: "al azar" },
  { plan: "final", nombre: "siempre al final", corto: "al final" },
];

const CODIGO_POSICION = [
  "función insertar(a, i, x):",
  "    para j desde a.longitud − 1 hasta i, bajando:",
  "        a[j + 1] ← a[j]  # n − i veces",
  "    a[i] ← x",
];

const CODIGO_TOTAL = [
  "a ← array vacío",
  "total ← 0",
  "para k desde 0 hasta N − 1:",
  "    i ← 0, k o una posición al azar",
  "    total ← total + (k − i)",
  "    insertar(a, i, k)",
];

function Lienzo(props: { medida: () => Medida; etiqueta: () => string }) {
  let el: HTMLDivElement | undefined;
  const [grafica, setGrafica] = createSignal<ReturnType<typeof crearMedida>>();
  onSettled(() => {
    let vivo = true;
    void import("./ed-grafica").then(({ crearMedida }) => {
      if (vivo && el) setGrafica(crearMedida(el));
    });
    return () => {
      vivo = false;
      grafica()?.destruir();
    };
  });
  createEffect(
    () => ({ g: grafica(), m: props.medida() }),
    ({ g, m }) => {
      g?.pintar(m);
    },
  );
  return (
    <div
      ref={el}
      role="img"
      aria-label={props.etiqueta()}
      class="h-[clamp(14rem,38dvh,26rem)] w-full"
    />
  );
}

function Dato(props: { nombre: string; valor: string; activa?: boolean }) {
  return (
    <div
      data-activa={props.activa ? "" : undefined}
      class="escena-estacion flex min-w-0 flex-col gap-0.5 rounded-2xl px-3 py-2 sm:px-4"
    >
      <span class="truncate type-caption text-muted-foreground">
        {props.nombre}
      </span>
      <span class="truncate font-mono text-base font-semibold sm:text-lg">
        {props.valor}
      </span>
    </div>
  );
}

function Medio(props: { valores: readonly boolean[]; i: number }) {
  return (
    <ol
      aria-hidden="true"
      class="m-0 flex list-none gap-0.5 p-0 font-mono text-xs sm:gap-1"
    >
      <For each={props.valores}>
        {(v, k) => (
          <li
            class={`flex h-9 min-w-0 flex-1 items-center justify-center rounded-md border transition-colors duration-200 ${
              k() === props.i
                ? "border-gold bg-gold/25 font-semibold"
                : v
                  ? "border-gold/60 bg-gold/10"
                  : "border-border text-muted-foreground"
            }`}
          >
            {k()}
          </li>
        )}
      </For>
    </ol>
  );
}

function EscenaPosicion() {
  const guion = guionPosicion();
  const [n, setN] = createSignal(N_POSICION);
  const [op, setOp] = createSignal<OpMedida>("insertar");
  const [pos, setPos] = createSignal(3);
  let raiz: HTMLDivElement | undefined;
  const r = usarRecorrido<PasoPosicion>({
    raiz: () => raiz,
    inicial: () => guion,
    tiempo: 1800,
  });
  const abierto = () => r.i() === guion.length - 1;
  const medidos = createMemo(() =>
    abierto()
      ? movidosPorPosicion(n(), op())
      : movidosPorPosicion(N_POSICION, "insertar"),
  );
  const posicion = () =>
    abierto() ? Math.min(pos(), medidos().length - 1) : r.paso().pos;
  const media = () => medidos().reduce((s, v) => s + v, 0) / medidos().length;

  const medida = (): Medida => ({
    forma: "barras",
    eje: medidos().map((_, i) => i),
    ejeNombre: "posición donde se opera",
    series: [
      {
        nombre: "valores movidos",
        valores: medidos(),
        foco: true,
      },
    ],
    hasta: r.paso().hasta,
  });

  const corren = () => {
    const cuantas = abierto() ? n() : N_POSICION;
    return Array.from({ length: cuantas }, (_, k) =>
      !r.espera() && r.paso().hasta > posicion()
        ? k >= posicion() + (op() === "borrar" && abierto() ? 1 : 0)
        : false,
    );
  };

  const lineas = () =>
    CODIGO_POSICION.map((texto, k) => ({
      texto,
      activa: k === 2 && !r.espera(),
    }));

  return (
    <div
      ref={raiz}
      onKeyDown={r.teclas}
      class="escena vidrio not-prose flex flex-col gap-4 p-3 sm:p-5"
    >
      <div class="grid grid-cols-3 gap-1.5 sm:gap-2">
        <Dato nombre="posición" valor={String(posicion())} activa />
        <Dato
          nombre="se mueven"
          valor={
            r.espera() || r.paso().hasta <= posicion()
              ? "·"
              : String(medidos()[posicion()])
          }
        />
        <Dato
          nombre="de media"
          valor={r.paso().hasta >= medidos().length ? mil(media()) : "·"}
        />
      </div>

      <Medio valores={corren()} i={posicion()} />

      <Lienzo
        medida={medida}
        etiqueta={() =>
          `Barras medidas: valores movidos en cada posición de un array de ${abierto() ? n() : N_POSICION}. Van de ${medidos()[0]} en la posición 0 a ${medidos().at(-1)} en la última.`
        }
      />

      <Show when={abierto()}>
        <div class="flex flex-col gap-3 border-t border-border pt-4">
          <label class="flex flex-col gap-1 type-caption">
            Posición: {posicion()}
            <input
              type="range"
              min="0"
              max={medidos().length - 1}
              value={posicion()}
              class="min-h-11 w-full"
              onInput={(e) => setPos(Number(e.currentTarget.value))}
            />
          </label>
          <div class="flex flex-wrap items-center gap-2">
            <For each={["insertar", "borrar"] as const}>
              {(o) => (
                <button
                  type="button"
                  aria-pressed={op() === o ? "true" : "false"}
                  class={op() === o ? PRINCIPAL : BOTON}
                  onClick={() => setOp(o)}
                >
                  {o === "insertar" ? "Insertar" : "Borrar"}
                </button>
              )}
            </For>
            <label class="flex items-center gap-2 type-caption">
              n
              <select
                class="min-h-11 rounded-xl border border-(--glass-border) bg-(--glass) px-3 font-mono text-foreground focus-ring"
                value={n()}
                onChange={(e) => setN(Number(e.currentTarget.value))}
              >
                <For each={[6, 12, 20]}>
                  {(v) => <option value={v}>{v}</option>}
                </For>
              </select>
            </label>
          </div>
        </div>
      </Show>

      <Lateral ancla={() => raiz} codigo={lineas}>
        <Decir recorrido={r} />
      </Lateral>
    </div>
  );
}

const SERIES: Record<Plan, number[]> = {
  inicio: [],
  azar: [],
  final: [],
};

const serie = (plan: Plan) => {
  if (!SERIES[plan].length) SERIES[plan] = serieTotal(plan);
  return SERIES[plan];
};

function EscenaTotal() {
  const guion = guionTotal();
  const [plan, setPlan] = createSignal<Plan>("inicio");
  const [marca, setMarca] = createSignal(EJE_TOTAL.length - 1);
  let raiz: HTMLDivElement | undefined;
  const r = usarRecorrido<PasoTotal>({
    raiz: () => raiz,
    inicial: () => guion,
    tiempo: 2200,
  });
  const abierto = () => r.i() === guion.length - 1;
  const hasta = () => (abierto() ? marca() + 1 : r.paso().hasta);
  const k = () => hasta() - 1;

  const medida = (): Medida => ({
    forma: "linea",
    eje: EJE_TOTAL,
    ejeNombre: "inserciones hechas",
    series: PLANES.map((p) => ({
      nombre: p.nombre,
      valores: serie(p.plan),
      foco: abierto() ? p.plan === plan() : p.plan === "inicio",
    })),
    hasta: hasta(),
  });

  const lineas = () =>
    CODIGO_TOTAL.map((texto, n) => ({
      texto,
      activa: n === 4 && !r.espera(),
    }));

  return (
    <div
      ref={raiz}
      onKeyDown={r.teclas}
      class="escena vidrio not-prose flex flex-col gap-4 p-3 sm:p-5"
    >
      <div class="grid grid-cols-2 gap-1.5 sm:auto-cols-fr sm:grid-flow-col sm:gap-2">
        <Dato nombre="inserciones" valor={mil(EJE_TOTAL[k()]!)} />
        <For each={PLANES}>
          {(p) => (
            <Dato
              nombre={p.corto}
              valor={mil(Math.round(serie(p.plan)[k()]! * 1000))}
              activa={abierto() ? p.plan === plan() : p.plan === "inicio"}
            />
          )}
        </For>
      </div>

      <Lienzo
        medida={medida}
        etiqueta={() =>
          `Líneas medidas: movimientos totales, en miles, tras ${EJE_TOTAL[k()]} inserciones. Siempre al inicio forma una curva que se acelera; al azar, la misma curva a la mitad; siempre al final se queda en cero.`
        }
      />
      <p class="m-0 type-caption text-muted-foreground">
        Eje vertical: miles de movimientos, sumados desde el array vacío.
      </p>

      <Show when={abierto()}>
        <div class="flex flex-col gap-3 border-t border-border pt-4">
          <div class="flex flex-wrap gap-2">
            <For each={PLANES}>
              {(p) => (
                <button
                  type="button"
                  aria-pressed={plan() === p.plan ? "true" : "false"}
                  class={plan() === p.plan ? PRINCIPAL : BOTON}
                  onClick={() => setPlan(p.plan)}
                >
                  {p.nombre}
                </button>
              )}
            </For>
          </div>
          <label class="flex flex-col gap-1 type-caption">
            Inserciones: {mil(EJE_TOTAL[marca()]!)}
            <input
              type="range"
              min="1"
              max={EJE_TOTAL.length - 1}
              value={marca()}
              class="min-h-11 w-full"
              onInput={(e) => setMarca(Number(e.currentTarget.value))}
            />
          </label>
        </div>
      </Show>

      <Lateral ancla={() => raiz} codigo={lineas}>
        <Decir recorrido={r} />
      </Lateral>
    </div>
  );
}

export default function EscenaMovimientos(props: { capitulo: Capitulo }) {
  return (
    <Show when={props.capitulo === "posicion"} fallback={<EscenaTotal />}>
      <EscenaPosicion />
    </Show>
  );
}
