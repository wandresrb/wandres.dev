/** @jsxImportSource @solidjs/web */
import { For, Show, createSignal, flush } from "solid-js";
import type { JSX } from "@solidjs/web";
import {
  DESENLACES,
  ESTADOS,
  MAQUINA_INICIAL,
  PEDIDO_INICIAL,
  buscar,
  codigoDe,
  filasDe,
  guionFallback,
  guionFeature,
  guionFindLibrary,
  guionFindProgram,
  guionFound,
  guionHasHeader,
  guionOverride,
  guionPc,
  guionReproducible,
  guionTraza,
  guionVersion,
  veredicto,
  type Fila,
  type Maquina,
  type Pedido,
  type Requerida,
  type Resultado,
} from "@lib/study/escenas/meson-dependencias";
import { Lateral } from "./comun";
import { Relato, Retos, Selector, usarAngosto, usarGuion } from "./meson-comun";

export type CapituloBusqueda = keyof typeof GUIONES | "libre";

const GUIONES = {
  "pkg-config": guionPc,
  traza: guionTraza,
  found: guionFound,
  version: guionVersion,
  feature: guionFeature,
  fallback: guionFallback,
  override: guionOverride,
  "find-library": guionFindLibrary,
  "has-header": guionHasHeader,
  "find-program": guionFindProgram,
  reproducible: guionReproducible,
} as const;

function Cadena(props: {
  resultado: () => Resultado;
  visibles: () => number;
  final: () => boolean;
}) {
  const r = () => props.resultado();
  return (
    <ol class="m-0 flex min-w-0 flex-1 list-none flex-col gap-2 p-0">
      <For each={r().eslabones.map((_, k) => k)}>
        {(k) => {
          const e = () => r().eslabones[k];
          const visto = () => k < props.visibles();
          return (
            <li
              data-activa={k === props.visibles() - 1 ? "" : undefined}
              data-futura={visto() ? undefined : ""}
              class="busca-eslabon escena-estacion flex flex-1 items-center justify-between gap-3 rounded-2xl px-4 py-2"
            >
              <span class="font-mono text-base font-semibold sm:text-lg">
                {visto() ? e()?.nombre : "…"}
              </span>
              <span
                data-estado={visto() ? e()?.estado : undefined}
                class="busca-estado shrink-0 type-body-sm"
              >
                {visto() && e() ? (e()!.etiqueta ?? ESTADOS[e()!.estado]) : ""}
              </span>
            </li>
          );
        }}
      </For>
      <li
        data-desenlace={props.final() ? r().desenlace : undefined}
        class="busca-final flex min-h-24 flex-[1.4] flex-col justify-center gap-1 rounded-2xl px-4 py-3"
      >
        <strong class="text-lg sm:text-xl">
          {props.final() ? (r().titulo ?? DESENLACES[r().desenlace]) : "?"}
        </strong>
        <Show when={props.final()}>
          <span class="type-body-sm">{veredicto(r())}</span>
        </Show>
      </li>
    </ol>
  );
}

function Tablero(props: {
  filas: () => readonly Fila[];
  angosto: () => boolean;
  children: JSX.Element;
}) {
  return (
    <div
      class={[
        "grid min-h-0 flex-1 gap-4",
        props.angosto() ? "" : "grid-cols-[minmax(0,5fr)_minmax(0,7fr)]",
      ]}
    >
      <section
        aria-label="Lo que hay en la máquina"
        class="flex min-w-0 flex-col gap-2"
      >
        <h3 class="m-0 type-label text-muted-foreground">La máquina</h3>
        <dl class="m-0 flex flex-1 flex-col gap-2">
          <For each={props.filas()}>
            {(f) => (
              <div
                data-apagada={/^(sin|falta)/.test(f.valor) ? "" : undefined}
                class="busca-fila escena-estacion flex flex-1 flex-col justify-center gap-0.5 rounded-2xl px-4 py-2"
              >
                <dt class="type-caption text-muted-foreground">{f.nombre}</dt>
                <dd class="m-0 font-mono text-lg font-semibold">{f.valor}</dd>
              </div>
            )}
          </For>
        </dl>
      </section>
      {props.children}
    </div>
  );
}

function ParteGuion(props: { capitulo: keyof typeof GUIONES }) {
  const pasos = GUIONES[props.capitulo]();
  let raiz: HTMLDivElement | undefined;
  const [aviso, setAviso] = createSignal("");
  const angosto = usarAngosto(() => raiz);
  const { paso, espera, resolver, reiniciar } = usarGuion({
    ancla: () => raiz,
    pasos: () => pasos,
    alMoverse: () => setAviso(""),
  });
  const elegir = (o: string) => {
    const p = espera();
    if (!p) return;
    if (o === p.respuesta) resolver();
    else setAviso(p.pista);
  };
  return (
    <div
      ref={raiz}
      class="escena vidrio not-prose flex flex-col gap-4 p-3 sm:p-5"
    >
      <Tablero filas={() => paso().filas} angosto={angosto}>
        <Cadena
          resultado={() => paso().resultado}
          visibles={() => paso().visibles}
          final={() => paso().final}
        />
      </Tablero>
      <Lateral
        ancla={() => raiz}
        codigo={() => paso().codigo.map((texto) => ({ texto }))}
      >
        <Relato
          texto={() => paso().texto}
          aviso={aviso}
          opciones={() => espera()?.opciones}
          alElegir={elegir}
          alReiniciar={reiniciar}
        />
      </Lateral>
    </div>
  );
}

const RETOS = [
  { id: "cmake", texto: "Que la encuentre por CMake." },
  { id: "sigue", texto: "Con zlib instalada, que siga sin ella." },
  { id: "error", texto: "Con zlib instalada, que pare con error." },
  { id: "reserva", texto: "Que use la copia de subprojects/." },
] as const;

const PC = ["sin .pc", "1.2.11", "1.3.1"] as const;
const CM = ["sin paquete", "1.3.1"] as const;
const SUB = ["sin copia", "1.3.1"] as const;
const hay = (v: string) => (/^sin/.test(v) ? null : v);

function ParteLibre() {
  let raiz: HTMLDivElement | undefined;
  const angosto = usarAngosto(() => raiz);
  const [m, setM] = createSignal<Maquina>(MAQUINA_INICIAL);
  const [p, setP] = createSignal<Pedido>(PEDIDO_INICIAL);
  const [logrados, setLogrados] = createSignal<ReadonlySet<string>>(new Set());
  const r = () => buscar(m(), p());
  const anotar = () => {
    const res = r();
    const instalada = m().pkgconfig !== null || m().cmake !== null;
    const hechos = new Set(logrados());
    if (res.via === "CMake") hechos.add("cmake");
    if (res.via === "subproyecto") hechos.add("reserva");
    if (instalada && res.desenlace === "sigue") hechos.add("sigue");
    if (instalada && res.desenlace === "error") hechos.add("error");
    setLogrados(hechos);
  };
  const maquina = (parte: Partial<Maquina>) => {
    setM({ ...m(), ...parte });
    flush();
    anotar();
  };
  const pedido = (parte: Partial<Pedido>) => {
    setP({ ...p(), ...parte });
    flush();
    anotar();
  };
  const relato = () =>
    [...r().eslabones.map((e) => e.dice), veredicto(r())].join(" ");
  return (
    <div
      ref={raiz}
      class="escena vidrio not-prose flex flex-col gap-4 p-3 sm:p-5"
    >
      <div class="flex flex-col gap-2">
        <Selector
          etiqueta="pkg-config"
          opciones={PC}
          valor={() => (m().pkgconfig ?? PC[0]) as (typeof PC)[number]}
          alElegir={(v) => maquina({ pkgconfig: hay(v) })}
        />
        <Selector
          etiqueta="CMake"
          opciones={CM}
          valor={() => (m().cmake ?? CM[0]) as (typeof CM)[number]}
          alElegir={(v) => maquina({ cmake: hay(v) })}
        />
        <Selector
          etiqueta="subprojects/"
          opciones={SUB}
          valor={() => (m().subproyecto ?? SUB[0]) as (typeof SUB)[number]}
          alElegir={(v) => maquina({ subproyecto: hay(v) })}
        />
        <Selector
          etiqueta="version"
          opciones={[">=1.2", ">=1.3"] as const}
          valor={() => p().version as ">=1.2" | ">=1.3"}
          alElegir={(version) => pedido({ version })}
        />
        <Selector<Requerida>
          etiqueta="required"
          opciones={["true", "false", "enabled", "auto", "disabled"]}
          valor={() => p().requerida}
          alElegir={(requerida) => pedido({ requerida })}
        />
        <Selector
          etiqueta="fallback"
          opciones={["sí", "no"] as const}
          valor={() => (p().fallback ? "sí" : "no")}
          alElegir={(v) => pedido({ fallback: v === "sí" })}
        />
      </div>
      <Tablero filas={() => filasDe(m())} angosto={angosto}>
        <Cadena
          resultado={r}
          visibles={() => r().eslabones.length}
          final={() => true}
        />
      </Tablero>
      <div class="border-t border-border pt-3">
        <Retos retos={RETOS} logrados={logrados} />
      </div>
      <Lateral
        ancla={() => raiz}
        codigo={() => codigoDe(p()).map((texto) => ({ texto }))}
      >
        <Relato
          texto={relato}
          aviso={() => ""}
          alReiniciar={() => {
            setM(MAQUINA_INICIAL);
            setP(PEDIDO_INICIAL);
            setLogrados(new Set<string>());
          }}
        />
      </Lateral>
    </div>
  );
}

export default function EscenaBusqueda(props: { capitulo: CapituloBusqueda }) {
  const guion = () => (props.capitulo === "libre" ? undefined : props.capitulo);
  return (
    <Show when={guion()} fallback={<ParteLibre />}>
      {(c) => <ParteGuion capitulo={c()} />}
    </Show>
  );
}
