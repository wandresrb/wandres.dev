/** @jsxImportSource @solidjs/web */
import { For, Show, createEffect, createSignal } from "solid-js";
import { casSuelto } from "@lib/study/escenas/sin-bloqueo-casos";
import type {
  Cambio,
  Malla,
  Mando,
  Veredicto,
} from "@lib/study/escenas/sin-bloqueo-foto";
import { BOTON, DISCRETO } from "./comun";
import { volar } from "./cas-tablero";

const ENTRADA =
  "h-11 w-full min-w-0 rounded-lg border border-border bg-transparent px-1 text-center font-mono text-xl font-semibold focus-ring";

function Casilla(props: {
  sitio: string;
  nombre: string;
  activa?: boolean | undefined;
  valor: number | string;
  cambiar?: ((v: number) => void) | undefined;
}) {
  return (
    <div
      data-sitio={props.sitio}
      data-activa={props.activa ? "" : undefined}
      class="escena-estacion flex min-w-0 flex-col items-center gap-1 rounded-2xl p-2 sm:p-3"
    >
      <span class="text-center type-caption text-muted-foreground">
        {props.nombre}
      </span>
      <Show
        when={props.cambiar}
        fallback={
          <span class="font-mono text-3xl font-semibold sm:text-4xl">
            {props.valor}
          </span>
        }
      >
        {(cambiar) => (
          <input
            type="number"
            min="0"
            max="99"
            aria-label={props.nombre}
            class={ENTRADA}
            value={props.valor}
            onInput={(e) => cambiar()(Number(e.currentTarget.value))}
          />
        )}
      </Show>
    </div>
  );
}

export function Comparador(props: { cambio: () => Cambio }) {
  let raiz: HTMLDivElement | undefined;
  let ficha: HTMLSpanElement | undefined;
  const [mios, setMios] = createSignal<Cambio>();
  const c = () => mios() ?? props.cambio();
  const abierto = () => Boolean(props.cambio().abierto);
  const habia = () => (c().acierta ? c().esperado : c().memoria);
  const signo = () =>
    abierto() || c().acierta === undefined ? "¿=?" : c().acierta ? "=" : "≠";
  const cambiar = (parte: Partial<Cambio>) =>
    setMios({ ...c(), acierta: undefined, ...parte });
  createEffect(
    () => props.cambio(),
    () => {
      setMios(undefined);
    },
    { defer: true },
  );
  createEffect(
    () => ({ acierta: c().acierta, nuevo: c().nuevo }),
    ({ acierta, nuevo }) => {
      if (acierta && raiz && ficha)
        volar(raiz, ficha, {
          de: "nuevo",
          a: "memoria",
          texto: String(nuevo),
        });
    },
    { defer: true },
  );
  return (
    <div ref={raiz} class="relative my-auto flex flex-col gap-3">
      <span
        ref={ficha}
        aria-hidden="true"
        class="pointer-events-none absolute top-0 left-0 z-10 rounded-full bg-gold px-2.5 py-0.5 font-mono text-sm font-semibold text-gold-foreground opacity-0"
      />
      <div class="grid grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-center gap-2 sm:gap-3">
        <Casilla
          sitio="memoria"
          nombre="En memoria"
          activa={c().acierta}
          valor={
            c().acierta && !abierto()
              ? `${habia()} → ${c().memoria}`
              : c().memoria
          }
          cambiar={abierto() ? (memoria) => cambiar({ memoria }) : undefined}
        />
        <span aria-hidden="true" class="font-mono text-2xl font-semibold">
          {signo()}
        </span>
        <Casilla
          sitio="esperado"
          nombre="Esperaba"
          valor={c().esperado}
          cambiar={abierto() ? (esperado) => cambiar({ esperado }) : undefined}
        />
      </div>
      <div class="mx-auto w-1/2 min-w-36">
        <Casilla
          sitio="nuevo"
          nombre="Quiere escribir"
          valor={c().nuevo}
          cambiar={abierto() ? (nuevo) => cambiar({ nuevo }) : undefined}
        />
      </div>
      <Show when={abierto()}>
        <button
          type="button"
          class={`${BOTON} self-center`}
          onClick={() => {
            const n = c();
            const r = casSuelto(n.memoria, n.esperado, n.nuevo);
            setMios({ ...n, memoria: r.memoria, acierta: r.acierta });
          }}
        >
          Ejecutar CAS
        </button>
      </Show>
      <p aria-live="polite" class="m-0 min-h-6 text-center font-semibold">
        {c().acierta === undefined
          ? ""
          : c().acierta
            ? `Había ${habia()} y esperaba ${c().esperado}: coinciden. Escribe ${c().nuevo} y devuelve éxito.`
            : `Había ${habia()} y esperaba ${c().esperado}: no coinciden. No escribe nada y devuelve fallo.`}
      </p>
    </div>
  );
}

const LADO = 12;

function Marca(props: { v: Veredicto | "oculta"; x: number; y: number }) {
  const m = LADO / 2;
  return (
    <g transform={`translate(${props.x} ${props.y})`}>
      <Show when={props.v === "liberada"}>
        <circle cx={m} cy={m} r="5" class="fill-gold" />
      </Show>
      <Show when={props.v !== "liberada"}>
        <rect
          x="1"
          y="1"
          width="10"
          height="10"
          rx="2"
          class={
            props.v === "falla"
              ? "fill-destructive"
              : props.v === "bien"
                ? "fill-foreground/30"
                : "fill-none stroke-border"
          }
        />
      </Show>
      <Show when={props.v === "falla"}>
        <path
          d="M3.5 3.5l5 5M8.5 3.5l-5 5"
          stroke-width="1.5"
          class="stroke-background"
        />
      </Show>
    </g>
  );
}

export function VistaMalla(props: {
  malla: () => Malla;
  oculta: () => boolean;
}) {
  const m = () => props.malla();
  const columnas = () => Math.ceil(Math.sqrt(m().marcas.length * 2.2));
  const filas = () => Math.ceil(m().marcas.length / columnas());
  const [azar, setAzar] = createSignal<{
    semilla: number;
    pruebas: number;
    halladas: number;
  }>();
  createEffect(
    () => props.malla(),
    () => {
      setAzar(undefined);
    },
    { defer: true },
  );
  const probar = () => {
    const semilla = (azar()?.semilla ?? 0) + 1;
    setAzar({ semilla, ...m().probar!(semilla) });
  };
  return (
    <div class="my-auto flex flex-col gap-3">
      <div class="flex flex-wrap items-baseline justify-between gap-x-3">
        <span class="font-semibold">{m().titulo}</span>
        <span class="type-caption text-muted-foreground">
          {m().total.toLocaleString("es")} repartos
          {m().escala > 1
            ? `, una marca cada ${m().escala.toLocaleString("es")}`
            : ""}
        </span>
      </div>
      <svg
        role="img"
        aria-label={
          props.oculta()
            ? `${m().total} repartos sin juzgar todavía.`
            : m()
                .conteo.map((c) => `${c.n} ${c.nombre}`)
                .join(", ")
        }
        viewBox={`0 0 ${columnas() * LADO} ${filas() * LADO}`}
        class="mx-auto h-auto w-full max-w-lg"
      >
        <For each={m().marcas}>
          {(v, k) => (
            <Marca
              v={props.oculta() ? "oculta" : v}
              x={(k() % columnas()) * LADO}
              y={Math.floor(k() / columnas()) * LADO}
            />
          )}
        </For>
      </svg>
      <Show when={!props.oculta()}>
        <ul class="m-0 flex list-none flex-wrap gap-x-5 gap-y-1 p-0 type-body-sm">
          <For each={m().conteo}>
            {(c) => (
              <li class="flex items-center gap-2">
                <svg aria-hidden="true" viewBox="0 0 12 12" class="size-3.5">
                  <Marca v={c.veredicto} x={0} y={0} />
                </svg>
                <span>
                  <strong class="font-mono">{c.n.toLocaleString("es")}</strong>{" "}
                  {c.nombre}
                </span>
              </li>
            )}
          </For>
        </ul>
        <Show when={m().probar}>
          <div class="flex flex-wrap items-center gap-2">
            <button type="button" class={DISCRETO} onClick={probar}>
              Probar 100 repartos al azar
            </button>
            <span aria-live="polite" class="type-body-sm">
              {azar()
                ? azar()!.halladas
                  ? `Tanda ${azar()!.semilla}: ${azar()!.halladas} de ${azar()!.pruebas} rompieron la pila.`
                  : `Tanda ${azar()!.semilla}: ${azar()!.pruebas} pruebas y ningún fallo.`
                : ""}
            </span>
          </div>
        </Show>
      </Show>
    </div>
  );
}

export function Deslizador(props: {
  mando: Mando;
  valor: number;
  cambiar: (v: number) => void;
}) {
  return (
    <label class="flex min-w-0 flex-col gap-1 type-caption">
      <span>
        {props.mando.nombre}: {props.mando.rotulo(props.valor)}
      </span>
      <input
        type="range"
        class="min-h-11 w-full"
        min={props.mando.min}
        max={props.mando.max}
        step={props.mando.salto}
        value={props.valor}
        onInput={(e) => props.cambiar(Number(e.currentTarget.value))}
      />
    </label>
  );
}
