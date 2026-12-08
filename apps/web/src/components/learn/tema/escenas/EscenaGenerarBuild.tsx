/** @jsxImportSource @solidjs/web */
import { styled } from "@ui/solid/style";
import { For, Match, Show, Switch } from "solid-js";
import { createSignal } from "@lib/reactivo";
import type { Tarea } from "@lib/study/escenas/meson-grafo";
import {
  ARCHIVOS_ORDEN,
  BUILD_ORDEN,
  CODIGO_FASES,
  SALIDAS,
  codigoMeson,
  correrCarrera,
  estadosDe,
  flechasDe,
  guionCarrera,
  guionFases,
  guionOrden,
  guionPaso,
  guionRestat,
  marcasDe,
  proyectoOrden,
  proyectoServidor,
  salidas,
  type EstadoGen,
  type Mecanismo,
  type PasoGen,
  type Primero,
} from "@lib/study/escenas/meson-generar";
import { DISCRETO, Lateral, PRINCIPAL } from "./comun";
import LienzoGrafo, { type Celdas } from "./LienzoGrafo";
import { Relato, Retos, Selector, usarAngosto, usarGuion } from "./meson-comun";

export type CapituloGenerar =
  "paso" | "carrera" | "restat" | "orden" | "fases" | "libre";

const NUCLEOS = [1, 2, 4] as const;

const CELDAS_SERVIDOR: Celdas = {
  "gen.cpp": [0, 0],
  gen: [1, 0],
  "errores.hpp": [2, 0.75],
  "errores.txt": [0, 1.5],
  "main.cpp": [0, 3],
  "main.o": [1, 3],
  servidor: [2, 3],
};

const CELDAS_ORDEN: Celdas = {
  "datos.txt": [0, 0],
  herramienta: [0, 1],
  "salida.cpp": [0, 2],
  "otra.cpp": [0, 3],
  "generado.hpp": [2, 0],
  "salida.o": [1, 1.25],
  "otra.o": [1, 3],
  app: [2, 2.1],
};

const conjunto = (a: Iterable<string>) => [...a].sort().join(" ");

function Turnos(props: { tareas: readonly Tarea[]; j: number }) {
  const fin = () => Math.max(1, ...props.tareas.map((t) => t.fin));
  const usados = () =>
    Math.max(1, ...props.tareas.map((t) => t.nucleo + 1), props.j);
  return (
    <div
      role="img"
      aria-label={`${props.tareas.length} comandos en ${fin()} turnos del modelo con ${props.j} núcleos. ${props.tareas
        .filter((t) => t.fallo)
        .map((t) => `Falló ${t.salida}.`)
        .join(" ")}`}
      class="flex flex-col gap-1 overflow-x-auto"
    >
      <For each={Array.from({ length: usados() }, (_, n) => n)}>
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
                    data-ocupada={tarea() ? "" : undefined}
                    data-fallo={tarea()?.fallo ? "" : undefined}
                    class="turno-celda flex h-9 min-w-20 flex-1 items-center justify-center rounded-lg px-1 font-mono text-xs whitespace-nowrap"
                  >
                    {tarea()?.fallo ? `✗ ${tarea()!.salida}` : tarea()?.salida}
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

function Leyenda() {
  const muestra = (clase: string | undefined, texto: string) => (
    <li class="flex items-center gap-2">
      <svg aria-hidden="true" viewBox="0 0 40 8" class="h-2 w-10">
        <line
          x1="0"
          y1="4"
          x2="40"
          y2="4"
          class="leyenda-flecha"
          data-clase={clase}
        />
      </svg>
      <span>{texto}</span>
    </li>
  );
  return (
    <ul class="m-0 flex list-none flex-wrap gap-x-5 gap-y-1 p-0 type-caption text-muted-foreground">
      {muestra(undefined, "entrada")}
      {muestra("implicita", "| implícita")}
      {muestra("orden", "|| orden")}
    </ul>
  );
}

const GUIONES = {
  paso: guionPaso,
  carrera: guionCarrera,
  restat: guionRestat,
  orden: guionOrden,
} as const;

function ParteGrafo(props: { capitulo: keyof typeof GUIONES }) {
  const esOrden = props.capitulo === "orden";
  const pasos = GUIONES[props.capitulo]();
  const base = esOrden
    ? proyectoOrden()
    : proyectoServidor({ declarada: true });
  const todas = flechasDe(base);
  let raiz: HTMLDivElement | undefined;
  const [marcados, setMarcados] = createSignal<ReadonlySet<string>>(new Set());
  const [aviso, setAviso] = createSignal("");
  const [j, setJ] = createSignal(4);
  const [primero, setPrimero] = createSignal<Primero>("generar");
  const [flecha, setFlecha] = createSignal<"declarada" | "olvidada">(
    "declarada",
  );
  const angosto = usarAngosto(() => raiz);
  const { paso, espera, resolver, reiniciar } = usarGuion<PasoGen>({
    ancla: () => raiz,
    pasos: () => pasos,
    alMoverse: () => {
      setMarcados(new Set<string>());
      setAviso("");
    },
  });
  const vivo = () => {
    const p = paso();
    return p.abierto
      ? correrCarrera(flecha() === "declarada", j(), primero())
      : p;
  };
  const marcar = () => {
    const p = espera();
    return p?.tipo === "marcar" ? p : undefined;
  };
  const alternar = (id: string) => {
    const nuevo = new Set(marcados());
    if (nuevo.has(id)) nuevo.delete(id);
    else nuevo.add(id);
    setMarcados(nuevo);
    setAviso("");
  };
  const comprobar = () => {
    const p = marcar();
    if (!p) return;
    if (conjunto(marcados()) === conjunto(p.respuesta)) resolver();
    else setAviso(p.pista);
  };
  const elegir = (o: string) => {
    const p = espera();
    if (p?.tipo !== "elegir") return;
    if (o === p.respuesta) resolver();
    else setAviso(p.pista);
  };
  const opciones = () => {
    const p = espera();
    return p?.tipo === "elegir" ? p.opciones : undefined;
  };
  const texto = () =>
    paso().abierto ? `${paso().texto} ${vivo().texto}` : paso().texto;
  const codigo = () =>
    (esOrden ? BUILD_ORDEN : codigoMeson(vivo().declarada)).map((t, k) => ({
      texto: t,
      activa: vivo().lineas.includes(k),
    }));
  const tareas = () => vivo().tareas;
  return (
    <div
      ref={raiz}
      class="escena vidrio not-prose flex flex-col justify-center gap-4 p-3 sm:p-5"
    >
      <Show when={paso().abierto}>
        <div class="flex flex-wrap gap-x-5 gap-y-2">
          <Selector
            etiqueta="ninja -j"
            opciones={NUCLEOS}
            valor={j}
            alElegir={setJ}
          />
          <Selector
            etiqueta="Ninja toma primero"
            opciones={["generar", "compilar"] as const}
            valor={primero}
            alElegir={setPrimero}
          />
          <Selector
            etiqueta="errores_hpp en las fuentes"
            opciones={["declarada", "olvidada"] as const}
            valor={flecha}
            alElegir={setFlecha}
          />
        </div>
      </Show>
      <LienzoGrafo
        archivos={esOrden ? ARCHIVOS_ORDEN : base.archivos}
        todas={todas}
        flechas={() => vivo().flechas}
        estados={() => vivo().estados}
        ocultos={() => vivo().ocultos}
        angosto={angosto}
        celdas={esOrden ? CELDAS_ORDEN : CELDAS_SERVIDOR}
        etiqueta={() => "Grafo de build con un paso generado"}
        elegibles={() => (marcar() ? base.reglas.map((r) => r.salida) : [])}
        elegidos={marcados}
        alElegir={alternar}
      />
      <Show when={esOrden}>
        <Leyenda />
      </Show>
      <Show when={tareas()?.length}>
        <Turnos tareas={tareas()!} j={vivo().j ?? 1} />
      </Show>
      <Lateral ancla={() => raiz} codigo={codigo}>
        <Relato
          texto={texto}
          aviso={aviso}
          opciones={opciones}
          alElegir={elegir}
          alReiniciar={reiniciar}
        >
          <Show when={marcar()}>
            <button
              type="button"
              class={`${PRINCIPAL} self-start`}
              onClick={comprobar}
            >
              Comprobar
            </button>
          </Show>
        </Relato>
      </Lateral>
    </div>
  );
}

const MECANISMOS: readonly {
  id: Mecanismo;
  carril: number;
  columna: number;
}[] = [
  { id: "configure_file", carril: 0, columna: 0 },
  { id: "run_command", carril: 0, columna: 1 },
  { id: "custom_target", carril: 1, columna: 0 },
  { id: "generator", carril: 1, columna: 1 },
];

function ParteFases() {
  const pasos = guionFases();
  let raiz: HTMLDivElement | undefined;
  const [aviso, setAviso] = createSignal("");
  const angosto = usarAngosto(() => raiz);
  const { paso, espera, resolver, reiniciar } = usarGuion({
    ancla: () => raiz,
    pasos: () => pasos,
    alMoverse: () => setAviso(""),
  });
  const m = () =>
    angosto()
      ? {
          w: 340,
          carril: 262,
          cabeza: 44,
          margen: 8,
          carta: 158,
          alto: 196,
          titulo: 14,
          letra: 12,
          linea: 26,
        }
      : {
          w: 760,
          carril: 304,
          cabeza: 58,
          margen: 16,
          carta: 356,
          alto: 226,
          titulo: 24,
          letra: 19,
          linea: 36,
        };
  const yCarril = (c: number) => 4 + c * (m().carril + 12);
  const elegir = (o: string) => {
    const p = espera();
    if (!p) return;
    if (o === p.respuesta) resolver();
    else setAviso(p.pista);
  };
  const veces = (n: number) =>
    n === 0 ? "no corre" : n === 1 ? "corre 1 vez" : `corre ${n} veces`;
  return (
    <div
      ref={raiz}
      class="escena vidrio not-prose flex flex-col justify-center gap-3 p-3 sm:p-5"
    >
      <p class="m-0 font-mono type-body-sm break-words">
        <span class="text-muted-foreground">$ </span>
        {paso().comando}
      </p>
      <svg
        role="group"
        aria-label="Cuándo corre cada mecanismo: al configurar, o en el build"
        viewBox={`0 0 ${m().w} ${2 * m().carril + 20}`}
        class="h-auto w-full text-foreground"
      >
        <For each={["Al configurar", "En el build"]}>
          {(nombre, c) => (
            <g>
              <rect
                class="fase-carril"
                x="1"
                y={yCarril(c())}
                width={m().w - 2}
                height={m().carril}
                rx="18"
              />
              <text
                x={m().margen + 4}
                y={yCarril(c()) + m().cabeza / 2 + 4}
                dominant-baseline="central"
                ref={styled(() => ({ "font-size": `${m().titulo}px` }))}
                class="fill-current font-semibold"
              >
                {nombre}
              </text>
            </g>
          )}
        </For>
        <For each={MECANISMOS}>
          {(c) => {
            const x = () => m().margen + c.columna * (m().carta + 8);
            const y = () => yCarril(c.carril) + m().cabeza;
            const n = () => paso().corren[c.id];
            const viejo = () => Boolean(paso().viejo && c.id === "run_command");
            return (
              <g
                class="fase-carta"
                data-corre={n() > 0 ? "" : undefined}
                data-viejo={viejo() ? "" : undefined}
                role="img"
                aria-label={`${c.id}: ${veces(n())}${viejo() ? ", resultado viejo" : ""}`}
              >
                <rect
                  x={x()}
                  y={y()}
                  width={m().carta}
                  height={m().alto}
                  rx="14"
                />
                <text
                  x={x() + m().carta / 2}
                  y={y() + m().linea}
                  text-anchor="middle"
                  ref={styled(() => ({ "font-size": `${m().letra + 2}px` }))}
                  class="fill-current font-mono font-semibold"
                >
                  {c.id}
                </text>
                <text
                  x={x() + m().carta / 2}
                  y={y() + m().linea * 2.4}
                  text-anchor="middle"
                  ref={styled(() => ({ "font-size": `${m().letra}px` }))}
                  class="fill-current opacity-70"
                >
                  produce
                </text>
                <text
                  x={x() + m().carta / 2}
                  y={y() + m().linea * 3.4}
                  text-anchor="middle"
                  ref={styled(() => ({ "font-size": `${m().letra}px` }))}
                  class="fill-current font-mono"
                >
                  {SALIDAS[c.id]}
                </text>
                <text
                  x={x() + m().carta / 2}
                  y={y() + m().linea * 5}
                  text-anchor="middle"
                  ref={styled(() => ({ "font-size": `${m().letra}px` }))}
                  class="fill-current font-semibold"
                >
                  {viejo() ? "se quedó viejo" : veces(n())}
                </text>
              </g>
            );
          }}
        </For>
      </svg>
      <Lateral
        ancla={() => raiz}
        codigo={() => CODIGO_FASES.map((texto) => ({ texto }))}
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
  { id: "fallo", texto: "Haz que un build limpio falle." },
  {
    id: "limpio",
    texto: "Con la flecha declarada, un build limpio con 4 núcleos.",
  },
  {
    id: "corte",
    texto: "Edita errores.txt y consigue que solo corra el generador.",
  },
  {
    id: "fuente",
    texto: "Consigue que corran dos comandos, sin el generador.",
  },
] as const;

const EDITABLES = ["gen.cpp", "errores.txt", "main.cpp"];

function ParteLibre() {
  let raiz: HTMLDivElement | undefined;
  const angosto = usarAngosto(() => raiz);
  const [j, setJ] = createSignal<number>(4);
  const [flecha, setFlecha] = createSignal<"declarada" | "olvidada">(
    "olvidada",
  );
  const [generador, setGenerador] = createSignal<
    "reescribe siempre" | "compara antes"
  >("reescribe siempre");
  const nuevo = () => proyectoServidor({ declarada: flecha() === "declarada" });
  let obra = nuevo();
  let editado: string | undefined;
  const INICIO =
    "build/ está vacía. Elige cómo es el proyecto y corre ninja. Luego toca un archivo.";
  const [vista, setVista] = createSignal({
    estados: estadosDe(obra),
    flechas: flechasDe(obra),
  });
  const [relato, setRelato] = createSignal(INICIO);
  const [tareas, setTareas] = createSignal<readonly Tarea[]>([]);
  const [logrados, setLogrados] = createSignal<ReadonlySet<string>>(new Set());
  const pintar = (marcas: Readonly<Record<string, EstadoGen>> = {}) =>
    setVista({ estados: estadosDe(obra, marcas), flechas: flechasDe(obra) });
  const vaciar = () => {
    obra = nuevo();
    editado = undefined;
    setTareas([]);
    setRelato(INICIO);
    pintar();
  };
  const editar = (id: string) => {
    obra.tocar(id);
    editado = id;
    const fuera = [...obra.desactualizados().keys()];
    setRelato(
      id === "errores.txt" && generador() === "compara antes"
        ? "Editaste un comentario de errores.txt: el encabezado saldría igual."
        : `Editaste ${id}. Falta correr ninja.`,
    );
    pintar({
      ...Object.fromEntries(fuera.map((f) => [f, "sucio" as const])),
      [id]: "editado",
    });
  };
  const correr = () => {
    const estabaLimpio = !obra.existe("gen");
    const igual =
      editado === "errores.txt" && generador() === "compara antes"
        ? ["errores.hpp"]
        : [];
    const hechas = obra.construir(j(), { igual });
    const hechos = new Set(logrados());
    const hecho = salidas(hechas);
    const fallo = hechas.some((t) => t.fallo);
    if (fallo && estabaLimpio) hechos.add("fallo");
    if (estabaLimpio && !fallo && flecha() === "declarada" && j() === 4)
      hechos.add("limpio");
    if (editado === "errores.txt" && conjunto(hecho) === "errores.hpp")
      hechos.add("corte");
    if (conjunto(hecho) === "main.o servidor") hechos.add("fuente");
    setLogrados(hechos);
    editado = undefined;
    setTareas(hechas);
    const fin = Math.max(0, ...hechas.map((t) => t.fin));
    setRelato(
      !hechas.length
        ? "ninja: no work to do. Nada estaba desactualizado."
        : fallo
          ? `Falló main.o: faltaba errores.hpp. ${hechas.length} comandos en ${fin} turnos del modelo. Corre ninja otra vez.`
          : `${hechas.length} comandos en ${fin} turnos del modelo.`,
    );
    pintar(marcasDe(hechas));
  };
  const base = proyectoServidor({ declarada: true });
  return (
    <div
      ref={raiz}
      class="escena vidrio not-prose flex flex-col justify-center gap-3 p-3 sm:p-5"
    >
      <LienzoGrafo
        archivos={base.archivos}
        todas={flechasDe(base)}
        flechas={() => vista().flechas}
        estados={() => vista().estados}
        ocultos={() => []}
        angosto={angosto}
        celdas={CELDAS_SERVIDOR}
        etiqueta={() => "Grafo del servidor: elige un archivo para editarlo"}
        elegibles={() => EDITABLES}
        alElegir={editar}
      />
      <Show when={tareas().length}>
        <Turnos tareas={tareas()} j={j()} />
      </Show>
      <div class="flex flex-wrap gap-x-5 gap-y-2">
        <Selector
          etiqueta="ninja -j"
          opciones={NUCLEOS}
          valor={j as () => (typeof NUCLEOS)[number]}
          alElegir={setJ}
        />
        <Selector
          etiqueta="errores_hpp en las fuentes"
          opciones={["declarada", "olvidada"] as const}
          valor={flecha}
          alElegir={(v) => {
            setFlecha(v);
            vaciar();
          }}
        />
        <Selector
          etiqueta="el generador"
          opciones={["reescribe siempre", "compara antes"] as const}
          valor={generador}
          alElegir={setGenerador}
        />
      </div>
      <div class="flex flex-wrap items-center gap-2">
        <button type="button" class={PRINCIPAL} onClick={correr}>
          ninja -j {j()}
        </button>
        <button type="button" class={DISCRETO} onClick={vaciar}>
          Vaciar build/
        </button>
      </div>
      <Retos retos={RETOS} logrados={logrados} />
      <Lateral
        ancla={() => raiz}
        codigo={() =>
          codigoMeson(flecha() === "declarada").map((texto) => ({ texto }))
        }
      >
        <Relato texto={relato} aviso={() => ""} alReiniciar={vaciar} />
      </Lateral>
    </div>
  );
}

export default function EscenaGenerarBuild(props: {
  capitulo: CapituloGenerar;
}) {
  const grafo = () => {
    const c = props.capitulo;
    return c === "fases" || c === "libre" ? undefined : c;
  };
  return (
    <Switch>
      <Match when={props.capitulo === "fases"}>
        <ParteFases />
      </Match>
      <Match when={props.capitulo === "libre"}>
        <ParteLibre />
      </Match>
      <Match when={grafo()}>{(c) => <ParteGrafo capitulo={c()} />}</Match>
    </Switch>
  );
}
