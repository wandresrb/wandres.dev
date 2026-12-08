/** @jsxImportSource @solidjs/web */
import { For, Show } from "solid-js";
import { createMemo, createSignal } from "@lib/reactivo";
import { type JSX, Dynamic } from "@solidjs/web";
import {
  CODIGO_AVISOS,
  CODIGO_FEATURE,
  CODIGO_PREGUNTAR,
  CONSTRUCCIONES,
  DEVUELVE,
  FRASE_FEATURE,
  NIVELES,
  OPCIONES,
  cabeceraSinPlantilla,
  codigoConf,
  comandoAvisos,
  condiciones,
  guionAvisos,
  guionCambiar,
  guionConf,
  guionCuatro,
  guionDeclarar,
  guionFeature,
  guionPreguntar,
  listado,
  resolverFeature,
  validar,
  valoresDe,
  type AutoFeatures,
  type EstadoFeature,
  type FilaConf,
  type NivelAvisos,
  type OrigenCppArgs,
} from "@lib/study/escenas/meson-declarar-opciones";
import {
  NOMBRES_BUILDTYPE,
  type Buildtype,
} from "@lib/study/escenas/meson-opciones";
import { Selector } from "./meson-comun";
import { Ficha, Lineas, Marco, Salida } from "./meson-guiado";

export type CapituloConfigurar =
  | "cuatro"
  | "declarar"
  | "avisos"
  | "preguntar"
  | "feature"
  | "cambiar"
  | "conf";

function Casilla(props: {
  texto: string;
  marcada: () => boolean;
  alCambiar: (v: boolean) => void;
}) {
  return (
    <label class="flex min-h-11 items-center gap-3 font-mono text-sm break-all">
      <input
        type="checkbox"
        class="h-5 w-5 shrink-0 focus-ring"
        checked={props.marcada()}
        onChange={(e) => props.alCambiar(e.currentTarget.checked)}
      />
      {props.texto}
    </label>
  );
}

function Cuatro() {
  const pasos = guionCuatro();
  return (
    <Marco
      pasos={pasos}
      codigo={() => [
        "# meson.options y meson.build: no cambian",
        ...CONSTRUCCIONES.map((c) =>
          `meson setup ${c.directorio} ${c.argumentos.join(" ")}`.trim(),
        ),
      ]}
    >
      {(c) => (
        <>
          <Ficha titulo="El proyecto: meson.build y meson.options" estado="ok">
            <p class="m-0 font-mono text-sm sm:text-lg">sin cambios</p>
          </Ficha>
          <div class="grid gap-3 sm:grid-cols-2">
            <For each={CONSTRUCCIONES}>
              {(b, k) => (
                <Show when={k() < c.paso().visibles}>
                  <Ficha
                    titulo={b.directorio}
                    mono
                    estado={k() === c.paso().visibles - 1 ? "nueva" : "normal"}
                  >
                    <p class="m-0 type-body-sm">{b.motivo}</p>
                    <For each={Object.entries(valoresDe(b))}>
                      {([n, v]) => (
                        <p class="m-0 font-mono text-sm break-all sm:text-base">
                          {n} = {v}
                        </p>
                      )}
                    </For>
                  </Ficha>
                </Show>
              )}
            </For>
          </div>
        </>
      )}
    </Marco>
  );
}

function Declarar() {
  const pasos = guionDeclarar();
  const abierto = pasos.find((p) => p.abierto)!;
  const [nombre, setNombre] = createSignal(abierto.foco);
  const [texto, setTexto] = createSignal(abierto.dado ?? "");
  return (
    <Marco
      pasos={pasos}
      codigo={(p) => {
        const o = OPCIONES.find(
          (x) => x.nombre === (p.abierto ? nombre() : p.foco),
        )!;
        return [o.linea];
      }}
    >
      {(c) => {
        const foco = () => (c.paso().abierto ? nombre() : c.paso().foco);
        const dado = () => (c.paso().abierto ? texto() : c.paso().dado);
        const opcion = () => OPCIONES.find((o) => o.nombre === foco())!;
        const v = createMemo(() => {
          const d = dado();
          return d === undefined ? undefined : validar(opcion(), d);
        });
        return (
          <>
            <div class="grid gap-3 sm:grid-cols-2">
              <For each={OPCIONES}>
                {(o) => (
                  <Ficha
                    titulo={o.tipo}
                    mono
                    estado={o.nombre === foco() ? "activa" : "normal"}
                  >
                    <p class="m-0 font-mono text-xs break-words sm:text-sm">
                      {o.linea}
                    </p>
                  </Ficha>
                )}
              </For>
            </div>
            <Show when={c.paso().abierto}>
              <div class="flex flex-col gap-2">
                <Selector
                  etiqueta="opción"
                  opciones={OPCIONES.map((o) => o.nombre)}
                  valor={nombre}
                  alElegir={(n) => {
                    setNombre(n);
                    setTexto("");
                  }}
                />
                <label class="flex flex-wrap items-center gap-2 font-mono text-sm">
                  -D{nombre()}=
                  <input
                    type="text"
                    class="min-h-11 min-w-0 flex-1 rounded-xl px-3 focus-ring escena-estacion"
                    value={texto()}
                    onInput={(e) => setTexto(e.currentTarget.value)}
                  />
                </label>
              </div>
            </Show>
            <Show when={dado() !== undefined && !c.esperando()}>
              <Show
                when={v()?.ok}
                fallback={
                  <Salida
                    rotulo="Mensaje de Meson 1.12.1, en inglés"
                    lineas={[
                      v() && !v()!.ok ? (v() as { error: string }).error : "",
                    ]}
                    roto
                  />
                }
              >
                <Ficha titulo={`get_option('${foco()}')`} mono estado="ok">
                  <p class="m-0 font-mono text-lg font-semibold break-all">
                    {v() && v()!.ok ? (v() as { valor: string }).valor : ""}
                  </p>
                  <p class="m-0 type-caption text-muted-foreground">
                    devuelve {DEVUELVE[opcion().tipo]}
                  </p>
                </Ficha>
              </Show>
            </Show>
          </>
        );
      }}
    </Marco>
  );
}

function Avisos() {
  const pasos = guionAvisos();
  const abierto = pasos.find((p) => p.abierto)!.config;
  const [nivel, setNivel] = createSignal<NivelAvisos>(abierto.nivel);
  const [werror, setWerror] = createSignal(abierto.werror);
  const [origen, setOrigen] = createSignal<OrigenCppArgs>(abierto.origen);
  const [entorno, setEntorno] = createSignal(abierto.entorno);
  return (
    <Marco
      pasos={pasos}
      codigo={(p) =>
        CODIGO_AVISOS(
          p.abierto
            ? {
                nivel: nivel(),
                werror: werror(),
                origen: origen(),
                entorno: entorno(),
              }
            : p.config,
        )
      }
    >
      {(c) => {
        const cfg = () =>
          c.paso().abierto
            ? {
                nivel: nivel(),
                werror: werror(),
                origen: origen(),
                entorno: entorno(),
              }
            : c.paso().config;
        return (
          <>
            <Show when={c.paso().abierto}>
              <div class="flex flex-col gap-2">
                <Selector
                  etiqueta="warning_level"
                  opciones={NIVELES}
                  valor={nivel}
                  alElegir={setNivel}
                />
                <Selector
                  etiqueta="cpp_args viene de"
                  opciones={["ninguno", "default_options", "-D"] as const}
                  valor={origen}
                  alElegir={setOrigen}
                />
                <Casilla
                  texto="-Dwerror=true"
                  marcada={werror}
                  alCambiar={setWerror}
                />
                <Casilla
                  texto="CXXFLAGS=-DENTORNO en el entorno"
                  marcada={entorno}
                  alCambiar={setEntorno}
                />
              </div>
            </Show>
            <Ficha
              titulo="El comando que Meson le da al compilador"
              mono
              estado="activa"
            >
              <p
                class="m-0 font-mono text-base break-words sm:text-xl"
                aria-live="polite"
              >
                {c.esperando()
                  ? "c++ … ¿? … -c main.cpp"
                  : comandoAvisos(cfg())}
              </p>
            </Ficha>
            <Show when={cfg().entorno}>
              <Ficha titulo="En el entorno de quien compila" mono>
                <p class="m-0 font-mono text-sm sm:text-base">
                  CXXFLAGS=-DENTORNO
                </p>
              </Ficha>
            </Show>
            <p class="m-0 type-caption text-muted-foreground">
              Banderas de Apple clang, comprobadas con Meson 1.12.1. Con GCC
              cambia alguna (ilustrativo).
            </p>
          </>
        );
      }}
    </Marco>
  );
}

function Preguntar() {
  const pasos = guionPreguntar();
  const [modo, setModo] = createSignal<Buildtype>("release");
  return (
    <Marco pasos={pasos} codigo={() => CODIGO_PREGUNTAR}>
      {(c) => {
        const b = () => (c.paso().abierto ? modo() : c.paso().buildtype);
        const cond = () => condiciones(b());
        const fila = (
          texto: string,
          valor: () => boolean,
          oculta: () => boolean,
        ) => (
          <Ficha
            titulo={texto}
            mono
            estado={oculta() ? "normal" : valor() ? "ok" : "apagada"}
          >
            <p class="m-0 font-mono text-lg font-semibold" aria-live="polite">
              {oculta()
                ? "¿?"
                : valor()
                  ? "entra: se añade trazas.cpp"
                  : "no entra"}
            </p>
          </Ficha>
        );
        return (
          <>
            <Show when={c.paso().abierto}>
              <Selector
                etiqueta="buildtype"
                opciones={NOMBRES_BUILDTYPE}
                valor={modo}
                alElegir={setModo}
              />
            </Show>
            <Ficha titulo="El modo elegido" mono estado="activa">
              <p class="m-0 font-mono text-xl font-semibold">{b()}</p>
              <p class="m-0 type-caption text-muted-foreground">
                debug = {String(cond().debug)}
              </p>
            </Ficha>
            {fila(
              "if get_option('debug')",
              () => cond().debug,
              () => false,
            )}
            {fila(
              "if get_option('buildtype') == 'debug'",
              () => cond().esDebug,
              () => c.esperando(),
            )}
          </>
        );
      }}
    </Marco>
  );
}

function Feature() {
  const pasos = guionFeature();
  const abierto = pasos.find((p) => p.abierto)!;
  const [estado, setEstado] = createSignal<EstadoFeature>(abierto.estado);
  const [auto, setAuto] = createSignal<AutoFeatures>(abierto.auto);
  const [zlib, setZlib] = createSignal(abierto.zlib);
  const estados = ["enabled", "disabled", "auto"] as const;
  return (
    <Marco
      pasos={pasos}
      codigo={(p) =>
        p.abierto
          ? CODIGO_FEATURE(estado(), auto())
          : CODIGO_FEATURE(p.estado, p.auto)
      }
    >
      {(c) => {
        const v = () => {
          const p = c.paso();
          return p.abierto
            ? { e: estado(), a: auto(), z: zlib() }
            : { e: p.estado, a: p.auto, z: p.zlib };
        };
        const r = () => resolverFeature(v().e, v().a, v().z);
        return (
          <>
            <Show when={c.paso().abierto}>
              <div class="flex flex-col gap-2">
                <Selector
                  etiqueta="-Dcompresion"
                  opciones={estados}
                  valor={estado}
                  alElegir={setEstado}
                />
                <Selector
                  etiqueta="-Dauto_features"
                  opciones={["auto", "enabled", "disabled"] as const}
                  valor={auto}
                  alElegir={setAuto}
                />
                <Casilla
                  texto="zlib está instalada"
                  marcada={zlib}
                  alCambiar={setZlib}
                />
              </div>
            </Show>
            <div class="grid gap-3 sm:grid-cols-2">
              <Ficha titulo="Lo que dices" mono>
                <p class="m-0 font-mono text-sm sm:text-lg">
                  compresion = {v().e}
                </p>
                <p class="m-0 font-mono text-sm sm:text-lg">
                  auto_features = {v().a}
                </p>
                <p class="m-0 font-mono text-sm sm:text-lg">
                  zlib {v().z ? "instalada" : "no instalada"}
                </p>
              </Ficha>
              <Ficha
                titulo="dependency('zlib', required: …)"
                mono
                estado={c.esperando() ? "normal" : r().falla ? "rota" : "ok"}
              >
                <p class="m-0 type-body" aria-live="polite">
                  {c.esperando() ? "¿?" : FRASE_FEATURE(r())}
                </p>
                <Show when={!c.esperando()}>
                  <p class="m-0 type-caption text-muted-foreground">
                    Valor que cuenta: {r().efectivo}
                  </p>
                </Show>
              </Ficha>
            </div>
          </>
        );
      }}
    </Marco>
  );
}

function Cambiar() {
  const pasos = guionCambiar();
  return (
    <Marco pasos={pasos} codigo={(p) => p.estado.registro.map((l) => `$ ${l}`)}>
      {(c) => (
        <>
          <div class="grid gap-3 sm:grid-cols-2">
            <Ficha titulo="Guardado en build/" mono estado="activa">
              <For each={Object.entries(c.paso().estado.guardado)}>
                {([n, v]) => (
                  <p class="m-0 font-mono text-sm sm:text-lg">
                    {n} = {v}
                  </p>
                )}
              </For>
            </Ficha>
            <Ficha titulo="default_options en meson.build" mono>
              <For each={Object.entries(c.paso().estado.defecto)}>
                {([n, v]) => (
                  <p class="m-0 font-mono text-sm sm:text-lg">
                    {n} = {v}
                  </p>
                )}
              </For>
            </Ficha>
          </div>
          <Show when={c.paso().listado}>
            <Ficha titulo="meson configure build (recortado)" mono>
              <For each={listado(c.paso().estado)}>
                {(f) => (
                  <p class="m-0 font-mono text-xs break-words sm:text-base">
                    {f.nombre} {f.valor} {f.admite}
                  </p>
                )}
              </For>
            </Ficha>
          </Show>
        </>
      )}
    </Marco>
  );
}

const METODOS: Readonly<Record<string, readonly string[]>> = {
  MAXIMO: ["sin", "set"],
  IDIOMA: ["sin", "set", "set_quoted"],
  METRICAS: ["sin", "set", "set10"],
};

function Conf() {
  const pasos = guionConf();
  const abierto = pasos.find((p) => p.abierto)!;
  const [metodos, setMetodos] = createSignal<Record<string, string>>(
    Object.fromEntries(abierto.filas.map((f) => [f.nombre, f.metodo])),
  );
  const [metricas, setMetricas] = createSignal(false);
  return (
    <Marco
      pasos={pasos}
      codigo={(p) =>
        codigoConf(
          p.abierto
            ? p.filas.map((f) => ({
                ...f,
                metodo: metodos()[f.nombre] as FilaConf["metodo"],
                valor: f.nombre === "METRICAS" ? metricas() : f.valor,
              }))
            : p.filas,
        )
      }
    >
      {(c) => {
        const filas = (): readonly FilaConf[] =>
          c.paso().abierto
            ? c.paso().filas.map((f) => ({
                ...f,
                metodo: metodos()[f.nombre] as FilaConf["metodo"],
                valor: f.nombre === "METRICAS" ? metricas() : f.valor,
              }))
            : c.paso().filas;
        return (
          <>
            <Show when={c.paso().abierto}>
              <div class="flex flex-col gap-2">
                <For each={c.paso().filas}>
                  {(f) => (
                    <Selector
                      etiqueta={f.nombre}
                      opciones={METODOS[f.nombre]!}
                      valor={() => metodos()[f.nombre]!}
                      alElegir={(m) =>
                        setMetodos({ ...metodos(), [f.nombre]: m })
                      }
                    />
                  )}
                </For>
                <Casilla
                  texto="METRICAS vale true"
                  marcada={metricas}
                  alCambiar={setMetricas}
                />
              </div>
            </Show>
            <Ficha
              titulo="proyecto_config.hpp, sin plantilla"
              mono
              estado="activa"
            >
              <Show
                when={!c.esperando()}
                fallback={
                  <p class="m-0 type-body-sm">¿La línea de METRICAS?</p>
                }
              >
                <Lineas lista={cabeceraSinPlantilla(filas())} />
              </Show>
            </Ficha>
            <p class="m-0 type-caption text-muted-foreground">
              El encabezado y el orden son los que escribió Meson 1.12.1.
            </p>
          </>
        );
      }}
    </Marco>
  );
}

const CAPITULOS: Readonly<Record<CapituloConfigurar, () => JSX.Element>> = {
  cuatro: Cuatro,
  declarar: Declarar,
  avisos: Avisos,
  preguntar: Preguntar,
  feature: Feature,
  cambiar: Cambiar,
  conf: Conf,
};

export default function EscenaConfigurar(props: {
  capitulo: CapituloConfigurar;
}) {
  return <Dynamic component={CAPITULOS[props.capitulo]} />;
}
