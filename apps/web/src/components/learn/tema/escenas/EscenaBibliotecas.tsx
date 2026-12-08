/** @jsxImportSource @solidjs/web */
import { For, Show } from "solid-js";
import { createMemo, createSignal } from "@lib/reactivo";
import { type JSX, Dynamic } from "@solidjs/web";
import {
  ARBOL,
  ARCHIVO_TIPO,
  ARCHIVOS_PROYECTO,
  BIBLIOTECA_FILTROS,
  CODIGO_CAMBIOS,
  CODIGO_TIPOS,
  CODIGO_VISIBILIDAD,
  CODIGO_WHOLE,
  FASES,
  MENSAJE_FALTA,
  SIMBOLOS,
  TODAS_PROYECTO,
  arranca,
  codigoCabeceras,
  codigoVersion,
  copiados,
  CODIGO_LIBRARY,
  exportados,
  guionCabeceras,
  guionCambios,
  guionFallos,
  guionLibrary,
  guionTipos,
  guionVersion,
  guionVisibilidad,
  guionWhole,
  nombresCompartida,
  produce,
  registrados,
  resolverCabeceras,
  type ConfigCabeceras,
  type DefaultLibrary,
  type Enlace,
  type Fase,
  type Funcion,
  type Llamada,
  type Plataforma,
  type Visibilidad,
} from "@lib/study/escenas/meson-bibliotecas";
import type { Archivo } from "@lib/study/escenas/meson-grafo";
import type { Flecha } from "@lib/study/escenas/meson-ninja";
import LienzoGrafo from "./LienzoGrafo";
import { Selector } from "./meson-comun";
import { Ficha, Lineas, Marco, Salida } from "./meson-guiado";

export type CapituloBibliotecas =
  | "tipos"
  | "version"
  | "library"
  | "cabeceras"
  | "fallos"
  | "whole"
  | "visibilidad"
  | "cambios";

const NOMBRE_FUNCION: Readonly<Record<Funcion, string>> = {
  static_library: "estática",
  shared_library: "compartida",
};

function Casilla(props: {
  texto: string;
  marcada: () => boolean;
  activa: () => boolean;
  alCambiar: (v: boolean) => void;
}) {
  return (
    <label class="flex min-h-11 items-center gap-3 font-mono text-sm break-all">
      <input
        type="checkbox"
        class="h-5 w-5 shrink-0 focus-ring"
        checked={props.marcada()}
        disabled={!props.activa()}
        onChange={(e) => props.alCambiar(e.currentTarget.checked)}
      />
      {props.texto}
    </label>
  );
}

function Tipos() {
  const pasos = guionTipos();
  const [borrada, setBorrada] = createSignal(false);
  return (
    <Marco
      pasos={pasos}
      codigo={() => CODIGO_TIPOS}
      alMoverse={() => setBorrada(false)}
    >
      {(c) => {
        const sinDisco = () =>
          c.paso().abierto ? borrada() : c.paso().borrada;
        const corre = () => c.paso().corre;
        return (
          <>
            <div class="grid gap-3 sm:grid-cols-2">
              <For each={["static_library", "shared_library"] as const}>
                {(f) => {
                  const arranque = () => arranca(f, !sinDisco());
                  return (
                    <Ficha
                      titulo={`${f}('motor', …)`}
                      mono
                      estado={
                        c.paso().foco === f
                          ? "activa"
                          : corre() && !arranque()
                            ? "rota"
                            : "normal"
                      }
                      etiqueta={`Programa enlazado con una biblioteca ${NOMBRE_FUNCION[f]}`}
                    >
                      <p class="m-0 font-mono text-lg font-semibold">
                        {f === "static_library" ? "app_a" : "app_b"}
                      </p>
                      <div class="gui-ficha" data-estado="ok">
                        <p class="m-0 p-2 font-mono text-sm sm:text-base">
                          {f === "static_library"
                            ? "código de motor, copiado dentro"
                            : "referencia a libmotor"}
                        </p>
                      </div>
                      <p class="m-0 mt-2 type-caption text-muted-foreground">
                        En el disco
                      </p>
                      <p
                        class="gui-linea m-0 font-mono text-sm sm:text-base"
                        data-tachada={sinDisco() ? "" : undefined}
                      >
                        {f === "static_library"
                          ? ARCHIVO_TIPO["estática"]
                          : `${ARCHIVO_TIPO["compartida"]} (.dylib en macOS)`}
                      </p>
                      <Show when={corre()}>
                        <p
                          class="gui-resultado m-0 mt-2 type-body-sm"
                          data-roto={arranque() ? undefined : ""}
                          aria-live="polite"
                        >
                          {arranque() ? "Arranca" : "No arranca"}
                        </p>
                      </Show>
                    </Ficha>
                  );
                }}
              </For>
            </div>
            <Show when={corre() && sinDisco()}>
              <Salida
                rotulo="Mensaje de Linux, ilustrativo"
                lineas={[MENSAJE_FALTA("libmotor.so")]}
                roto
              />
            </Show>
            <Show when={c.paso().abierto}>
              <Casilla
                texto="libmotor está en el disco"
                marcada={() => !borrada()}
                activa={() => true}
                alCambiar={(v) => setBorrada(!v)}
              />
            </Show>
          </>
        );
      }}
    </Marco>
  );
}

const SIN = "—";
const v0 = (s: string) => (s === SIN ? undefined : s);

function Version() {
  const pasos = guionVersion();
  const abierto = pasos.find((p) => p.abierto)!;
  const [version, setVersion] = createSignal(abierto.version ?? SIN);
  const [so, setSo] = createSignal(abierto.soversion ?? SIN);
  const [plataforma, setPlataforma] = createSignal<Plataforma>(
    abierto.plataforma,
  );
  return (
    <Marco
      pasos={pasos}
      codigo={(p) =>
        p.abierto
          ? codigoVersion({
              ...(v0(version()) === undefined ? {} : { version: version() }),
              ...(v0(so()) === undefined ? {} : { soversion: so() }),
            })
          : codigoVersion({
              ...(p.version === undefined ? {} : { version: p.version }),
              ...(p.soversion === undefined ? {} : { soversion: p.soversion }),
            })
      }
    >
      {(c) => {
        const vals = () => {
          const p = c.paso();
          return p.abierto
            ? {
                version: v0(version()),
                soversion: v0(so()),
                plataforma: plataforma(),
              }
            : {
                version: p.version,
                soversion: p.soversion,
                plataforma: p.plataforma,
              };
        };
        const nombres = createMemo(() => {
          const v = vals();
          return nombresCompartida("motor", v.plataforma, {
            ...(v.version === undefined ? {} : { version: v.version }),
            ...(v.soversion === undefined ? {} : { soversion: v.soversion }),
          });
        });
        return (
          <>
            <Show when={c.paso().abierto}>
              <div class="flex flex-col gap-2">
                <Selector
                  etiqueta="plataforma"
                  opciones={["linux", "macos"] as const}
                  valor={plataforma}
                  alElegir={setPlataforma}
                />
                <Selector
                  etiqueta="version"
                  opciones={[SIN, "1.4.2", "2.0.0"] as const}
                  valor={version as () => string}
                  alElegir={setVersion}
                />
                <Selector
                  etiqueta="soversion"
                  opciones={[SIN, "1", "2", "3"] as const}
                  valor={so as () => string}
                  alElegir={setSo}
                />
              </div>
            </Show>
            <Ficha
              titulo={`El archivo que deja el enlazador, en ${vals().plataforma === "linux" ? "Linux" : "macOS"}`}
              estado="activa"
            >
              <p
                class="m-0 font-mono text-lg font-semibold break-all sm:text-2xl"
                aria-live="polite"
              >
                {c.esperando() ? "¿?" : nombres().real}
              </p>
            </Ficha>
            <Ficha titulo="Nombres que apuntan a él">
              <Show
                when={!c.esperando() && nombres().enlaces.length > 0}
                fallback={
                  <p class="m-0 type-body-sm text-muted-foreground">
                    {c.esperando() ? "Elige abajo." : "Ninguno."}
                  </p>
                }
              >
                <For each={nombres().enlaces}>
                  {([nombre, destino]) => (
                    <p class="m-0 font-mono text-sm break-all sm:text-lg">
                      {nombre} <span aria-hidden="true">→</span>
                      <span class="sr-only">apunta a</span> {destino}
                    </p>
                  )}
                </For>
              </Show>
            </Ficha>
            <p class="m-0 type-caption text-muted-foreground">
              {vals().plataforma === "macos"
                ? "Nombres de macOS, comprobados con Meson 1.12.1."
                : "Nombres de Linux, según las reglas del código de Meson 1.12.1 (ilustrativo)."}
            </p>
          </>
        );
      }}
    </Marco>
  );
}

const LLAMADAS: readonly Llamada[] = [
  "library",
  "static_library",
  "shared_library",
];
const DEFECTOS: readonly DefaultLibrary[] = ["shared", "static", "both"];
const ARCHIVOS_LIBRARY: readonly Archivo[] = [
  { id: "motor.cpp", clase: "fuente" },
  { id: ARCHIVO_TIPO["estática"], clase: "biblioteca" },
  { id: ARCHIVO_TIPO["compartida"], clase: "biblioteca" },
];
const FLECHAS_LIBRARY: readonly Flecha[] = [
  { de: "motor.cpp", a: ARCHIVO_TIPO["estática"] },
  { de: "motor.cpp", a: ARCHIVO_TIPO["compartida"] },
];

function Library() {
  const pasos = guionLibrary();
  const abierto = pasos.find((p) => p.abierto)!;
  const [llamada, setLlamada] = createSignal<Llamada>(abierto.llamada);
  const [defecto, setDefecto] = createSignal<DefaultLibrary>(
    abierto.defecto ?? "shared",
  );
  return (
    <Marco
      pasos={pasos}
      codigo={(p) =>
        p.abierto
          ? CODIGO_LIBRARY(llamada(), defecto())
          : CODIGO_LIBRARY(p.llamada, p.defecto)
      }
    >
      {(c) => {
        const vals = () => {
          const p = c.paso();
          return p.abierto
            ? { llamada: llamada(), defecto: defecto() as DefaultLibrary }
            : { llamada: p.llamada, defecto: p.defecto ?? "shared" };
        };
        const tipos = () => produce(vals().llamada, vals().defecto);
        const salen = () =>
          c.esperando() ? [] : tipos().map((t) => ARCHIVO_TIPO[t]);
        return (
          <>
            <LienzoGrafo
              archivos={ARCHIVOS_LIBRARY}
              todas={FLECHAS_LIBRARY}
              flechas={() =>
                FLECHAS_LIBRARY.filter((f) => salen().includes(f.a))
              }
              estados={() =>
                Object.fromEntries(salen().map((s) => [s, "hecho" as const]))
              }
              ocultos={() =>
                ARCHIVOS_LIBRARY.map((a) => a.id).filter(
                  (id) => id !== "motor.cpp" && !salen().includes(id),
                )
              }
              angosto={c.angosto}
              etiqueta={() => "Qué construye la llamada"}
            />
            <div class="flex flex-col gap-2">
              <Selector
                etiqueta="llamada"
                opciones={LLAMADAS}
                valor={() => vals().llamada}
                alElegir={setLlamada}
                activo={() => Boolean(c.paso().abierto)}
              />
              <Selector
                etiqueta="default_library"
                opciones={DEFECTOS}
                valor={() => vals().defecto}
                alElegir={setDefecto}
                activo={() => Boolean(c.paso().abierto)}
              />
            </div>
            <p class="m-0 type-body-sm" aria-live="polite">
              {c.esperando()
                ? "Elige qué sale."
                : `Construye: ${tipos().join(" y ")}.`}
            </p>
          </>
        );
      }}
    </Marco>
  );
}

function Cabeceras() {
  const pasos = guionCabeceras();
  const [cfg, setCfg] = createSignal<ConfigCabeceras>({
    app: false,
    motor: false,
  });
  return (
    <Marco
      pasos={pasos}
      codigo={(p) => codigoCabeceras(p.abierto ? cfg() : p.config)}
      alMoverse={() => setCfg({ app: false, motor: false })}
    >
      {(c) => {
        const config = () => (c.paso().abierto ? cfg() : c.paso().config);
        const busquedas = () => resolverCabeceras(config());
        const hallados = () =>
          new Set(
            busquedas()
              .map((b) => b.hallado)
              .filter((h): h is string => h !== undefined),
          );
        return (
          <>
            <Ficha titulo="El proyecto" mono>
              <ul class="m-0 flex list-none flex-col p-0 font-mono text-sm sm:text-base">
                <For each={ARBOL}>
                  {(a) => (
                    <li
                      class="gui-linea"
                      data-foco={hallados().has(a) ? "" : undefined}
                    >
                      {a}
                    </li>
                  )}
                </For>
              </ul>
            </Ficha>
            <For each={busquedas()}>
              {(b, k) => (
                <Show when={c.paso().ver.includes(k())}>
                  <Ficha
                    titulo={b.fuente.archivo}
                    mono
                    estado={
                      c.esperando() && k() === 0
                        ? "normal"
                        : b.hallado
                          ? "ok"
                          : "rota"
                    }
                  >
                    <p class="m-0 font-mono text-sm sm:text-lg">
                      #include "{b.fuente.incluye}"
                    </p>
                    <p class="m-0 type-caption text-muted-foreground">
                      Busca en: {b.carpetas.join(", ")}
                    </p>
                    <p
                      class="gui-resultado m-0 type-body-sm"
                      data-roto={b.hallado ? undefined : ""}
                      aria-live="polite"
                    >
                      {c.esperando() && k() === 0
                        ? "…"
                        : b.hallado
                          ? `Encuentra ${b.hallado}`
                          : "file not found (ilustrativo)"}
                    </p>
                  </Ficha>
                </Show>
              )}
            </For>
            <Show when={c.paso().abierto}>
              <fieldset class="m-0 flex min-w-0 flex-col border-0 p-0">
                <legend class="mb-1 p-0 type-label">
                  Quién recibe include_directories: inc
                </legend>
                <Casilla
                  texto="app"
                  marcada={() => cfg().app}
                  activa={() => true}
                  alCambiar={(v) => setCfg({ ...cfg(), app: v })}
                />
                <Casilla
                  texto="motor"
                  marcada={() => cfg().motor}
                  activa={() => true}
                  alCambiar={(v) => setCfg({ ...cfg(), motor: v })}
                />
              </fieldset>
            </Show>
          </>
        );
      }}
    </Marco>
  );
}

const ETIQUETA_FASE: Readonly<Record<Fase, string>> = {
  compilar: "Compilar",
  enlazar: "Enlazar",
  ejecutar: "Ejecutar",
};

function Fallos() {
  const pasos = guionFallos();
  return (
    <Marco pasos={pasos} codigo={(p) => p.fallo.codigo}>
      {(c) => {
        const cae = () => c.paso().fallo.fase;
        const estado = (f: Fase) => {
          if (!c.paso().resuelto) return "normal" as const;
          const k = FASES.indexOf(f);
          const kc = FASES.indexOf(cae());
          return k < kc
            ? ("ok" as const)
            : k === kc
              ? ("rota" as const)
              : ("apagada" as const);
        };
        return (
          <>
            <ol
              aria-label="Fases de un build"
              class="m-0 grid list-none grid-cols-3 gap-2 p-0 sm:gap-3"
            >
              <For each={FASES}>
                {(f) => (
                  <li class="min-w-0">
                    <Ficha estado={estado(f)}>
                      <p class="m-0 text-center font-mono text-sm font-semibold sm:text-xl">
                        {ETIQUETA_FASE[f]}
                      </p>
                      <p class="m-0 text-center type-caption text-muted-foreground">
                        {estado(f) === "ok"
                          ? "bien"
                          : estado(f) === "rota"
                            ? "aquí falla"
                            : estado(f) === "apagada"
                              ? "no llega"
                              : "¿?"}
                      </p>
                    </Ficha>
                  </li>
                )}
              </For>
            </ol>
            <Ficha titulo="meson.build" mono>
              <Lineas lista={c.paso().fallo.codigo} />
            </Ficha>
            <Show when={c.paso().resuelto}>
              <Salida
                rotulo="Mensaje, ilustrativo"
                lineas={[c.paso().fallo.mensaje]}
                roto
              />
            </Show>
          </>
        );
      }}
    </Marco>
  );
}

function Whole() {
  const pasos = guionWhole();
  const [enlace, setEnlace] = createSignal<Enlace>("link_with");
  return (
    <Marco
      pasos={pasos}
      codigo={(p) => CODIGO_WHOLE(p.abierto ? enlace() : p.enlace)}
    >
      {(c) => {
        const modo = () => (c.paso().abierto ? enlace() : c.paso().enlace);
        const dentro = () => copiados(BIBLIOTECA_FILTROS, modo());
        const lista = () => registrados(BIBLIOTECA_FILTROS, modo());
        return (
          <>
            <div class="grid gap-3 sm:grid-cols-2">
              <Ficha titulo="libfiltros.a" mono>
                <For each={BIBLIOTECA_FILTROS}>
                  {(o) => (
                    <p
                      class="gui-linea m-0 font-mono text-sm sm:text-lg"
                      data-foco={
                        c.paso().resultado && dentro().includes(o.nombre)
                          ? ""
                          : undefined
                      }
                    >
                      {o.nombre}
                      <span class="type-caption text-muted-foreground">
                        {o.registra
                          ? ` se apunta en la lista`
                          : ` define filtros()`}
                      </span>
                    </p>
                  )}
                </For>
              </Ficha>
              <Ficha titulo={`app, con ${modo()}`} mono>
                <p class="m-0 font-mono text-sm sm:text-lg">
                  llama a filtros()
                </p>
                <Show when={c.paso().resultado}>
                  <p class="m-0 mt-2 type-caption text-muted-foreground">
                    El enlazador copió
                  </p>
                  <p class="m-0 font-mono text-sm break-all sm:text-lg">
                    {dentro().join(", ")}
                  </p>
                </Show>
              </Ficha>
            </div>
            <Show when={c.paso().resultado}>
              <Ficha
                titulo="Filtros registrados al arrancar"
                estado={lista().length === 0 ? "rota" : "ok"}
              >
                <p
                  class="m-0 font-mono text-lg font-semibold sm:text-2xl"
                  aria-live="polite"
                >
                  {lista().length}
                  {lista().length ? `: ${lista().join(", ")}` : ""}
                </p>
              </Ficha>
            </Show>
            <Show when={c.paso().abierto}>
              <Selector
                etiqueta="enlace"
                opciones={["link_with", "link_whole"] as const}
                valor={enlace}
                alElegir={setEnlace}
              />
            </Show>
          </>
        );
      }}
    </Marco>
  );
}

function Visibilidad() {
  const pasos = guionVisibilidad();
  const [vis, setVis] = createSignal<Visibilidad>("hidden");
  const [marcados, setMarcados] = createSignal<readonly string[]>([]);
  return (
    <Marco
      pasos={pasos}
      codigo={(p) => CODIGO_VISIBILIDAD(p.abierto ? vis() : p.visibilidad)}
      alMoverse={() => {
        setVis("hidden");
        setMarcados([]);
      }}
    >
      {(c) => {
        const vals = () =>
          c.paso().abierto
            ? { v: vis(), m: marcados() }
            : { v: c.paso().visibilidad, m: c.paso().marcados };
        const salen = () => exportados(vals().v, vals().m);
        return (
          <>
            <div class="grid gap-3 sm:grid-cols-2">
              <Ficha titulo="motor.cpp" mono>
                <For each={SIMBOLOS}>
                  {(s) => (
                    <div class="flex items-center justify-between gap-2">
                      <p class="gui-linea m-0 font-mono text-sm sm:text-lg">
                        {s.interno ? `static ${s.nombre}` : s.nombre}
                      </p>
                      <Show when={!s.interno}>
                        <Show
                          when={c.paso().abierto}
                          fallback={
                            <span class="type-caption text-muted-foreground">
                              {vals().m.includes(s.nombre) ? "marcada" : ""}
                            </span>
                          }
                        >
                          <Casilla
                            texto="marcar"
                            marcada={() => marcados().includes(s.nombre)}
                            activa={() => true}
                            alCambiar={(v) =>
                              setMarcados(
                                v
                                  ? [...marcados(), s.nombre]
                                  : marcados().filter((x) => x !== s.nombre),
                              )
                            }
                          />
                        </Show>
                      </Show>
                    </div>
                  )}
                </For>
              </Ficha>
              <Ficha
                titulo="Lo que otro programa puede llamar"
                estado="activa"
                etiqueta="Símbolos exportados"
              >
                <Show
                  when={!c.esperando()}
                  fallback={
                    <p class="m-0 type-body-sm text-muted-foreground">¿?</p>
                  }
                >
                  <For each={salen()}>
                    {(n) => <p class="m-0 font-mono text-sm sm:text-lg">{n}</p>}
                  </For>
                  <Show when={salen().length === 0}>
                    <p class="m-0 type-body-sm text-muted-foreground">
                      Ninguno.
                    </p>
                  </Show>
                </Show>
              </Ficha>
            </div>
            <p class="m-0 type-caption text-muted-foreground">
              Lista del modelo. En macOS se comprobó con nm sobre la biblioteca
              que construyó Meson 1.12.1.
            </p>
            <Show when={c.paso().abierto}>
              <Selector
                etiqueta="gnu_symbol_visibility"
                opciones={["por defecto", "hidden"] as const}
                valor={vis}
                alElegir={setVis}
              />
            </Show>
          </>
        );
      }}
    </Marco>
  );
}

function Cambios() {
  const pasos = guionCambios();
  return (
    <Marco pasos={pasos} codigo={() => CODIGO_CAMBIOS}>
      {(c) => (
        <>
          <LienzoGrafo
            archivos={ARCHIVOS_PROYECTO}
            todas={TODAS_PROYECTO}
            flechas={() => c.paso().flechas}
            estados={() => c.paso().estados}
            ocultos={() => []}
            angosto={c.angosto}
            etiqueta={() => `Grafo, paso ${c.i() + 1} de ${pasos.length}`}
          />
          <Show when={c.paso().rehechos.length > 0}>
            <Salida
              rotulo={`Lo que Ninja rehace: ${c.paso().rehechos.length} comandos (modelo)`}
              lineas={c.paso().rehechos}
            />
          </Show>
        </>
      )}
    </Marco>
  );
}

const CAPITULOS: Readonly<Record<CapituloBibliotecas, () => JSX.Element>> = {
  tipos: Tipos,
  version: Version,
  library: Library,
  cabeceras: Cabeceras,
  fallos: Fallos,
  whole: Whole,
  visibilidad: Visibilidad,
  cambios: Cambios,
};

export default function EscenaBibliotecas(props: {
  capitulo: CapituloBibliotecas;
}) {
  return <Dynamic component={CAPITULOS[props.capitulo]} />;
}
