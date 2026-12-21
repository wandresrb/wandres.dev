/** @jsxImportSource @solidjs/web */
import { For, Match, Show, Switch, createEffect, createSignal } from "solid-js";
import {
  ARCHIVO,
  ENTRADAS,
  OBJETOS,
  PIEZAS,
  alConfigurar,
  guion,
  produce,
  type Capitulo,
  type Panel,
  type PasoProyecto,
  type PiezaId,
} from "@lib/study/escenas/meson-proyecto";
import { Lateral } from "./comun";
import { Relato, usarAngosto, usarGuion } from "./meson-comun";

type De<T extends PasoProyecto["tipo"]> = Extract<PasoProyecto, { tipo: T }>;

function Archivo(props: {
  foco: () => PiezaId | undefined;
  alElegir: (id: PiezaId) => void;
}) {
  return (
    <pre class="cuenta-caja m-0 overflow-x-auto p-4 font-mono text-base leading-8 whitespace-pre-wrap text-(--syntax-foreground) sm:text-lg">
      <For each={ARCHIVO}>
        {(linea) => (
          <div class="min-h-8">
            <For each={linea}>
              {(t) => (
                <Show when={t.pieza} fallback={<span>{t.texto}</span>}>
                  {(id) => (
                    <button
                      type="button"
                      class="cuenta-pieza cursor-pointer text-left font-[inherit] focus-ring"
                      data-foco={props.foco() === id() ? "" : undefined}
                      aria-pressed={props.foco() === id() ? "true" : "false"}
                      aria-label={`${PIEZAS.find((p) => p.id === id())!.nombre}: ${t.texto}`}
                      onClick={() => props.alElegir(id())}
                    >
                      {t.texto}
                    </button>
                  )}
                </Show>
              )}
            </For>
          </div>
        )}
      </For>
    </pre>
  );
}

function Piezas(props: { paso: De<"piezas"> }) {
  const [elegida, setElegida] = createSignal<PiezaId>();
  createEffect(
    () => props.paso,
    () => {
      setElegida(undefined);
    },
  );
  const foco = () => elegida() ?? props.paso.foco;
  const pieza = () => PIEZAS.find((p) => p.id === foco());
  return (
    <div class="flex flex-1 flex-col justify-center gap-5">
      <Archivo foco={foco} alElegir={setElegida} />
      <section
        class="cuenta-caja flex min-h-48 flex-col gap-2 p-4"
        aria-live="polite"
        data-fantasma={pieza() ? undefined : ""}
      >
        <Show
          when={pieza()}
          fallback={
            <p class="m-0 type-body">
              Señala una pieza del archivo: aquí verás qué produce.
            </p>
          }
        >
          {(p) => {
            const salida = () =>
              produce(p().id, props.paso.fuentes, props.paso.estandar);
            return (
              <>
                <h3 class="m-0 type-label">{p().nombre}</h3>
                <p class="m-0 type-body">{p().explica}</p>
                <p class="m-0 type-caption text-muted-foreground">
                  {salida().rotulo}
                </p>
                <pre class="cuenta-salida m-0 overflow-x-auto rounded-xl p-3 font-mono text-sm whitespace-pre-wrap">
                  {salida().lineas.join("\n")}
                </pre>
              </>
            );
          }}
        </Show>
      </section>
    </div>
  );
}

function Carpeta(props: { paso: De<"carpeta"> }) {
  const [elegida, setElegida] = createSignal<string>();
  createEffect(
    () => props.paso,
    () => {
      setElegida(undefined);
    },
  );
  const visibles = () =>
    props.paso.fase === "compilar" ? ENTRADAS : alConfigurar();
  const entrada = () => ENTRADAS.find((e) => e.nombre === elegida());
  return (
    <div class="flex flex-1 flex-col justify-center gap-4">
      <section class="cuenta-caja flex flex-col gap-3 p-4">
        <h3 class="m-0 font-mono type-label">build/</h3>
        <ul class="m-0 grid list-none grid-cols-1 gap-2 p-0 sm:grid-cols-2">
          <For each={visibles()}>
            {(e) => (
              <li>
                <button
                  type="button"
                  class="cuenta-chip w-full px-3 py-2 text-left font-mono text-base focus-ring"
                  data-nueva={
                    props.paso.fase === "compilar" && e.nace === "compilar"
                      ? ""
                      : undefined
                  }
                  data-editada={elegida() === e.nombre ? "" : undefined}
                  aria-pressed={elegida() === e.nombre ? "true" : "false"}
                  onClick={() => setElegida(e.nombre)}
                >
                  {e.nombre}
                  <Show
                    when={
                      props.paso.fase === "compilar" && e.nace === "compilar"
                    }
                  >
                    <span class="type-caption"> · nuevo</span>
                  </Show>
                </button>
              </li>
            )}
          </For>
        </ul>
        <Show when={props.paso.fase === "compilar"}>
          <p class="m-0 type-body-sm text-muted-foreground">
            Dentro de saludo.p/:{" "}
            <span class="font-mono">{OBJETOS.join(", ")}</span>
          </p>
        </Show>
      </section>
      <section
        class="cuenta-caja min-h-24 p-4"
        aria-live="polite"
        data-fantasma={entrada() ? undefined : ""}
      >
        <Show
          when={entrada()}
          fallback={
            <p class="m-0 type-body">Toca un nombre para saber qué es.</p>
          }
        >
          {(e) => (
            <p class="m-0 type-body">
              <span class="font-mono font-semibold">{e().nombre}</span>{" "}
              {e().explica}
            </p>
          )}
        </Show>
      </section>
    </div>
  );
}

function Caja(props: { panel: Panel }) {
  return (
    <section
      class="cuenta-caja flex min-h-48 flex-col gap-3 p-4"
      data-fantasma={props.panel.vacio ? "" : undefined}
    >
      <h3 class="m-0 flex flex-wrap items-baseline justify-between gap-2">
        <span class="font-mono type-label">{props.panel.titulo}</span>
        <Show when={props.panel.nota}>
          <span class="type-caption text-muted-foreground">
            {props.panel.nota}
          </span>
        </Show>
      </h3>
      <Show
        when={!props.panel.vacio}
        fallback={<p class="m-0 type-body">{props.panel.vacio}</p>}
      >
        <ul class="m-0 flex list-none flex-col gap-2 p-0">
          <For each={props.panel.filas}>
            {(f) => (
              <li
                class="cuenta-chip px-3 py-2 font-mono text-base"
                data-apagada={f.apagada ? "" : undefined}
                data-nueva={f.nueva ? "" : undefined}
                data-generada={f.generada ? "" : undefined}
              >
                {f.texto}
                <Show when={f.apagada}>
                  <span class="type-caption"> · no está en la lista</span>
                </Show>
                <Show when={f.generada}>
                  <span class="type-caption"> · generado</span>
                </Show>
                <Show when={f.nueva && !f.generada}>
                  <span class="type-caption"> · nuevo</span>
                </Show>
              </li>
            )}
          </For>
        </ul>
      </Show>
    </section>
  );
}

function Arbol(props: { paso: De<"arbol">; angosto: () => boolean }) {
  return (
    <div
      class={[
        "grid flex-1 gap-4",
        props.angosto() || props.paso.paneles.length === 1
          ? "grid-cols-1"
          : "grid-cols-2",
      ]}
    >
      <For keyed={false} each={props.paso.paneles}>
        {(p) => <Caja panel={p()} />}
      </For>
    </div>
  );
}

export default function EscenaProyecto(props: { capitulo: Capitulo }) {
  const GUION = guion(props.capitulo);
  const [aviso, setAviso] = createSignal("");
  let raiz: HTMLDivElement | undefined;
  const angosto = usarAngosto(() => raiz);
  const { i, paso, espera, resolver, reiniciar } = usarGuion({
    ancla: () => raiz,
    pasos: () => GUION,
    alMoverse: () => setAviso(""),
  });
  const como =
    <T extends PasoProyecto["tipo"]>(tipo: T) =>
    () => {
      const p = paso();
      return p.tipo === tipo ? (p as De<T>) : undefined;
    };
  const responder = (etiqueta: string) => {
    const p = espera();
    const o = p?.opciones.find((x) => x.etiqueta === etiqueta);
    if (!p || !o) return;
    if (o.id === p.respuesta) resolver();
    else setAviso(p.pista);
  };
  return (
    <div
      ref={raiz}
      class="escena vidrio cuenta-escena not-prose flex min-h-96 flex-col gap-4 p-3 sm:min-h-[40rem] sm:p-5"
    >
      <div
        role="group"
        aria-label={`Paso ${i() + 1} de ${GUION.length}`}
        class="flex flex-1 flex-col"
      >
        <Switch>
          <Match when={como("piezas")()}>{(p) => <Piezas paso={p()} />}</Match>
          <Match when={como("carpeta")()}>
            {(p) => <Carpeta paso={p()} />}
          </Match>
          <Match when={como("arbol")()}>
            {(p) => <Arbol paso={p()} angosto={angosto} />}
          </Match>
        </Switch>
      </div>
      <Lateral
        ancla={() => raiz}
        codigo={() =>
          paso().codigo.map((texto, k) => ({
            texto,
            activa: paso().lineas.includes(k),
          }))
        }
      >
        <Relato
          texto={() => paso().texto}
          aviso={aviso}
          opciones={() => espera()?.opciones.map((o) => o.etiqueta)}
          alElegir={responder}
          alReiniciar={reiniciar}
        >
          <Show when={paso().salida?.length}>
            <div class="flex flex-col gap-1">
              <p class="m-0 type-caption text-muted-foreground">
                {paso().real
                  ? "Salida real de Meson 1.12.1 y Ninja 1.13.2"
                  : "Salida del modelo, ilustrativa"}
              </p>
              <pre class="cuenta-salida m-0 overflow-x-auto rounded-xl p-3 font-mono text-xs whitespace-pre-wrap">
                {paso().salida?.join("\n")}
              </pre>
            </div>
          </Show>
        </Relato>
      </Lateral>
    </div>
  );
}
