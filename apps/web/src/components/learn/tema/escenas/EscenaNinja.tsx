/** @jsxImportSource @solidjs/web */
import { For, Show } from "solid-js";
import { createSignal } from "@lib/reactivo";
import {
  BUILD_NINJA,
  estadosDe,
  flechasDe,
  guion,
  taller,
  type Capitulo,
  type Estado,
  type Flecha,
  type PasoNinja,
} from "@lib/study/escenas/meson-ninja";
import { proyectoApp } from "@lib/study/escenas/meson-grafo";
import { BOTON, DISCRETO, Lateral, PRINCIPAL } from "./comun";
import LienzoGrafo from "./LienzoGrafo";
import { Retos, usarAngosto, usarGuion } from "./meson-comun";

const NUCLEOS = [1, 2, 4] as const;
const BASE = proyectoApp();
const TODAS: readonly Flecha[] = BASE.reglas.flatMap((r) =>
  r.entradas.map((de) => ({ de, a: r.salida })),
);
const EDITABLES = ["main.cpp", "util.cpp", "otro.cpp", "util.hpp"];

const RETOS = [
  { id: "uno", texto: "Consigue que solo corran dos comandos." },
  { id: "tres", texto: "Consigue que se rehagan tres salidas, sin banderas." },
  { id: "todo", texto: "Consigue que se recompile todo con una sola edición." },
] as const;

const conjunto = (a: Iterable<string>) => [...a].sort().join(" ");

function Turnos(props: {
  tareas: NonNullable<PasoNinja["tareas"]>;
  ahora: number;
  j: number;
}) {
  const fin = () => Math.max(...props.tareas.map((t) => t.fin));
  return (
    <div
      role="img"
      aria-label={`${props.tareas.length} comandos en ${fin()} turnos con ${props.j} núcleos`}
      class="flex flex-col gap-1 overflow-x-auto"
    >
      <For each={Array.from({ length: props.j }, (_, n) => n)}>
        {(n) => (
          <div class="flex items-center gap-1">
            <span class="w-16 shrink-0 font-mono whitespace-nowrap type-caption text-muted-foreground">
              núcleo {n + 1}
            </span>
            <For each={Array.from({ length: fin() }, (_, t) => t)}>
              {(t) => {
                const tarea = () =>
                  props.tareas.find((x) => x.nucleo === n && x.inicio === t);
                return (
                  <span
                    data-ocupada={tarea() && t <= props.ahora ? "" : undefined}
                    data-ahora={t === props.ahora ? "" : undefined}
                    class="turno-celda flex h-9 min-w-16 flex-1 items-center justify-center rounded-lg font-mono text-xs"
                  >
                    {t <= props.ahora ? tarea()?.salida : ""}
                  </span>
                );
              }}
            </For>
          </div>
        )}
      </For>
    </div>
  );
}

export default function EscenaNinja(props: { capitulo: Capitulo | "libre" }) {
  const libre = props.capitulo === "libre";
  const capitulo = props.capitulo === "libre" ? "grafo" : props.capitulo;
  const [j, setJ] = createSignal(2);
  const [pasos, setPasos] = createSignal(guion(capitulo, 2));
  const [marcados, setMarcados] = createSignal<ReadonlySet<string>>(new Set());
  const [aviso, setAviso] = createSignal("");

  let obra = taller();
  let optimizado = false;
  const [marcas, setMarcas] = createSignal<Readonly<Record<string, Estado>>>(
    {},
  );
  const [flechasLibres, setFlechasLibres] = createSignal(flechasDe(obra));
  const [relatoLibre, setRelatoLibre] = createSignal(
    "El proyecto está compilado. Toca un archivo para editarlo y luego compila.",
  );
  const [logrados, setLogrados] = createSignal<ReadonlySet<string>>(new Set());
  const [pendiente, setPendiente] = createSignal(false);

  let raiz: HTMLDivElement | undefined;
  const angosto = usarAngosto(() => raiz);
  const {
    i,
    paso,
    espera,
    resolver,
    reiniciar: alInicio,
  } = usarGuion({
    ancla: () => raiz,
    pasos,
    libre,
    alMoverse: () => {
      setMarcados(new Set<string>());
      setAviso("");
    },
  });

  const elegirNucleos = (n: number) => {
    setJ(n);
    setPasos(guion("paralelo", n));
    alInicio();
  };
  const alternarMarca = (id: string) => {
    const nuevo = new Set(marcados());
    if (nuevo.has(id)) nuevo.delete(id);
    else nuevo.add(id);
    setMarcados(nuevo);
    setAviso("");
  };
  const comprobar = () => {
    const p = espera();
    if (!p) return;
    if (conjunto(marcados()) === conjunto(p.respuesta)) resolver();
    else setAviso(p.pista);
  };

  const lograr = (id: string) => setLogrados(new Set([...logrados(), id]));
  const editar = (id: string) => {
    obra.tocar(id);
    const fuera = [...obra.desactualizados().keys()];
    setMarcas({
      ...Object.fromEntries(fuera.map((f) => [f, "sucio" as const])),
      [id]: "editado",
    });
    setPendiente(true);
    setRelatoLibre(`Editaste ${id}. Se van a rehacer: ${fuera.join(", ")}.`);
  };
  const cambiarBanderas = () => {
    optimizado = !optimizado;
    obra.cambiarComando("cxx", `c++ -std=c++23 -O${optimizado ? 2 : 0}`);
    setMarcas(
      Object.fromEntries(
        [...obra.desactualizados().keys()].map((f) => [f, "sucio" as const]),
      ),
    );
    setPendiente(true);
    setRelatoLibre(
      "Cambiaste las banderas: el comando ya no es el del registro.",
    );
  };
  const compilar = () => {
    const tareas = obra.construir(j());
    const cuantas = tareas.length;
    setMarcas(
      Object.fromEntries(tareas.map((t) => [t.salida, "hecho" as const])),
    );
    setFlechasLibres(flechasDe(obra));
    setPendiente(false);
    const turnos = Math.max(0, ...tareas.map((t) => t.fin));
    setRelatoLibre(
      cuantas
        ? `${cuantas} comandos en ${turnos} turnos con ${j()} núcleos.`
        : "ninja: no work to do. Nada estaba desactualizado.",
    );
    if (cuantas === 2) lograr("uno");
    if (cuantas === 3) lograr("tres");
    if (cuantas === 4) lograr("todo");
  };
  const reiniciar = () => {
    if (libre) {
      obra = taller();
      setMarcas({});
      setFlechasLibres(flechasDe(obra));
      setPendiente(false);
      setRelatoLibre(
        "El proyecto está compilado. Toca un archivo para editarlo y luego compila.",
      );
      return;
    }
    setPasos(guion(capitulo, j()));
    alInicio();
  };

  const estados = () => (libre ? estadosDe(obra, marcas()) : paso().estados);
  const flechas = () => (libre ? flechasLibres() : paso().flechas);
  const ocultos = () => (libre ? [] : paso().ocultos);
  const elegibles = () => {
    if (libre) return EDITABLES;
    if (!espera()) return [];
    return paso().elegibles ?? BASE.reglas.map((r) => r.salida);
  };
  const grafo = () =>
    (!libre && paso().grafo) || { archivos: BASE.archivos, todas: TODAS };
  const lineas = () =>
    (!libre && paso().codigo ? paso().codigo! : BUILD_NINJA).map(
      (texto, k) => ({
        texto,
        activa: !libre && paso().lineas.includes(k),
      }),
    );
  const puntos = () => {
    const base = pasos().length;
    return `${i() + 1} de ${base}`;
  };

  return (
    <div
      ref={raiz}
      class="escena vidrio not-prose flex flex-col gap-4 p-3 sm:p-5"
    >
      <Show when={props.capitulo === "paralelo"}>
        <div
          role="radiogroup"
          aria-label="Comandos a la vez"
          class="flex flex-wrap items-center gap-2"
        >
          <span class="type-caption text-muted-foreground">ninja -j</span>
          <For each={NUCLEOS}>
            {(n) => (
              <button
                type="button"
                role="radio"
                aria-checked={j() === n ? "true" : "false"}
                class={j() === n ? PRINCIPAL : BOTON}
                onClick={() => elegirNucleos(n)}
              >
                {n}
              </button>
            )}
          </For>
        </div>
      </Show>

      <LienzoGrafo
        archivos={grafo().archivos}
        todas={grafo().todas}
        flechas={flechas}
        estados={estados}
        ocultos={ocultos}
        angosto={angosto}
        etiqueta={() => `Grafo de build, paso ${puntos()}`}
        elegibles={elegibles}
        elegidos={libre ? undefined : marcados}
        alElegir={libre ? editar : alternarMarca}
      />

      <Show when={!libre && paso().tareas} keyed>
        {(tareas) => (
          <Turnos tareas={tareas} ahora={paso().ahora ?? 0} j={j()} />
        )}
      </Show>

      <Show when={libre}>
        <div class="flex flex-col gap-3 border-t border-border pt-4">
          <div class="flex flex-wrap items-center gap-2">
            <button type="button" class={PRINCIPAL} onClick={compilar}>
              ninja -j {j()}
            </button>
            <button type="button" class={BOTON} onClick={cambiarBanderas}>
              Cambiar banderas
            </button>
            <label class="flex items-center gap-2 type-caption">
              Núcleos
              <select
                class="min-h-11 rounded-xl border border-(--glass-border) bg-(--glass) px-3 text-foreground focus-ring"
                value={j()}
                onChange={(e) => setJ(Number(e.currentTarget.value))}
              >
                <For each={NUCLEOS}>
                  {(n) => <option value={n}>{n}</option>}
                </For>
              </select>
            </label>
          </div>
          <Retos retos={RETOS} logrados={logrados} />
        </div>
      </Show>

      <Lateral ancla={() => raiz} codigo={lineas}>
        <div aria-live="polite" class="min-h-16 type-body">
          <p class="m-0">{libre ? relatoLibre() : paso().texto}</p>
          <Show when={pendiente() && libre}>
            <p class="m-0 mt-2 type-caption text-muted-foreground">
              Falta compilar.
            </p>
          </Show>
          <Show when={aviso()}>
            <p class="m-0 mt-2 text-muted-foreground">{aviso()}</p>
          </Show>
        </div>
        <Show when={!libre && paso().salida?.length}>
          <div class="flex flex-col gap-1">
            <p class="m-0 type-caption text-muted-foreground">
              {paso().real
                ? "Salida real de Ninja 1.13.2 para este grafo"
                : "Salida del modelo, ilustrativa"}
            </p>
            <pre class="fases-salida m-0 overflow-x-auto rounded-xl p-3 font-mono text-xs whitespace-pre-wrap">
              {paso().salida?.join("\n")}
            </pre>
          </div>
        </Show>
        <Show when={espera()}>
          <button
            type="button"
            class={`${PRINCIPAL} self-start`}
            onClick={comprobar}
          >
            Comprobar
          </button>
        </Show>
        <button
          type="button"
          class={`${DISCRETO} self-start`}
          onClick={reiniciar}
        >
          Reiniciar
        </button>
      </Lateral>
    </div>
  );
}
