/** @jsxImportSource @solidjs/web */
import { For, Show } from "solid-js";
import { createMemo, createSignal } from "@lib/reactivo";
import { type JSX, Dynamic } from "@solidjs/web";
import {
  CANDIDATAS,
  CODIGO_ARROBAS,
  CODIGO_GENERATOR,
  CODIGO_PROBLEMA,
  CODIGO_SALIDAS,
  ENTRADAS_GENERATOR,
  SALIDAS_REGLA,
  TOKENS,
  expandir,
  generarEncabezado,
  guionArrobas,
  guionGenerator,
  guionProblema,
  guionSalidas,
  ordenes,
  procesar,
  salidaValida,
  textoDe,
  type Entrada,
  type Plantilla,
  type Recibe,
} from "@lib/study/escenas/meson-generado";
import { Selector } from "./meson-comun";
import { Ficha, Lineas, Marco, Salida } from "./meson-guiado";

export type CapituloGenerado = "problema" | "arrobas" | "salidas" | "generator";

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

function Problema() {
  const pasos = guionProblema();
  const [marcadas, setMarcadas] = createSignal<readonly string[]>(
    pasos.find((p) => p.abierto)!.enTexto.map((e) => e.nombre),
  );
  return (
    <Marco pasos={pasos} codigo={() => CODIGO_PROBLEMA}>
      {(c) => {
        const actuales = (): readonly Entrada[] =>
          c.paso().abierto
            ? CANDIDATAS.filter((e) => marcadas().includes(e.nombre))
            : c.paso().enTexto;
        return (
          <>
            <Show when={c.paso().abierto}>
              <fieldset class="m-0 flex min-w-0 flex-col border-0 p-0">
                <legend class="mb-1 p-0 type-label">
                  Líneas de errores.txt
                </legend>
                <For each={CANDIDATAS}>
                  {(e) => (
                    <Casilla
                      texto={`${e.nombre} ${e.numero}`}
                      marcada={() => marcadas().includes(e.nombre)}
                      alCambiar={(v) =>
                        setMarcadas(
                          v
                            ? [...marcadas(), e.nombre]
                            : marcadas().filter((x) => x !== e.nombre),
                        )
                      }
                    />
                  )}
                </For>
              </fieldset>
            </Show>
            <div class="grid gap-3 sm:grid-cols-3">
              <Ficha titulo="errores.txt" mono estado="activa">
                <Lineas lista={textoDe(actuales())} />
              </Ficha>
              <Ficha titulo="errores.hpp, copiado a mano" mono>
                <Show
                  when={!c.esperando()}
                  fallback={<p class="m-0 type-body-sm">¿Cuántos códigos?</p>}
                >
                  <Lineas lista={generarEncabezado(c.paso().aMano)} />
                </Show>
              </Ficha>
              <Ficha
                titulo="errores.hpp, generado"
                mono
                estado={c.esperando() ? "normal" : "ok"}
              >
                <Show
                  when={!c.esperando()}
                  fallback={<p class="m-0 type-body-sm">…</p>}
                >
                  <Lineas lista={generarEncabezado(actuales())} />
                </Show>
              </Ficha>
            </div>
            <p class="m-0 type-caption text-muted-foreground">
              El encabezado lo calcula el modelo con la misma lógica del
              programa de la clase, que se compiló y se ejecutó con Meson
              1.12.1.
            </p>
          </>
        );
      }}
    </Marco>
  );
}

const ENTRADAS = ["errores.txt", "extra.txt"] as const;
const SALIDAS = ["errores.hpp", "errores.cpp"] as const;
const ELEMENTOS: readonly { id: string; que: string }[] = [
  TOKENS[0]!,
  { id: "--archivo=@INPUT@", que: "una opción con la ruta pegada" },
  ...TOKENS.slice(1),
];

function Arrobas() {
  const pasos = guionArrobas();
  const [nEntradas, setNEntradas] = createSignal(1);
  const [nSalidas, setNSalidas] = createSignal(1);
  const [elegidos, setElegidos] = createSignal<readonly string[]>([
    "@INPUT@",
    "@OUTPUT@",
  ]);
  const [salidaConCarpeta, setSalidaConCarpeta] = createSignal(false);
  return (
    <Marco
      pasos={pasos}
      codigo={(p) =>
        CODIGO_ARROBAS(
          p.abierto
            ? {
                entradas: ENTRADAS.slice(0, nEntradas()),
                salidas: SALIDAS.slice(0, nSalidas()),
                elementos: elegidos(),
              }
            : p.llamada,
        )
      }
    >
      {(c) => {
        const ll = () =>
          c.paso().abierto
            ? {
                entradas: ENTRADAS.slice(0, nEntradas()),
                salidas: salidaConCarpeta()
                  ? ["sub/errores.hpp", ...SALIDAS.slice(1, nSalidas())]
                  : SALIDAS.slice(0, nSalidas()),
                elementos: elegidos(),
              }
            : c.paso().llamada;
        const res = createMemo(() => expandir(ll()));
        const carpeta = () => ll().salidas.map(salidaValida).find(Boolean);
        return (
          <>
            <Show when={c.paso().abierto}>
              <div class="flex flex-col gap-2">
                <Selector
                  etiqueta="entradas"
                  opciones={[1, 2] as const}
                  valor={nEntradas}
                  alElegir={setNEntradas}
                />
                <Selector
                  etiqueta="salidas"
                  opciones={[1, 2] as const}
                  valor={nSalidas}
                  alElegir={setNSalidas}
                />
                <Casilla
                  texto="la primera salida se llama sub/errores.hpp"
                  marcada={salidaConCarpeta}
                  alCambiar={setSalidaConCarpeta}
                />
                <fieldset class="m-0 flex min-w-0 flex-col border-0 p-0">
                  <legend class="mb-1 p-0 type-label">
                    Elementos del command
                  </legend>
                  <For each={ELEMENTOS}>
                    {(t) => (
                      <Casilla
                        texto={`${t.id}  (${t.que})`}
                        marcada={() => elegidos().includes(t.id)}
                        alCambiar={(v) =>
                          setElegidos(
                            v
                              ? [...elegidos(), t.id]
                              : elegidos().filter((x) => x !== t.id),
                          )
                        }
                      />
                    )}
                  </For>
                </fieldset>
              </div>
            </Show>
            <div class="grid gap-3 sm:grid-cols-2">
              <Ficha titulo="Declarado" mono>
                <For each={ll().entradas}>
                  {(e) => (
                    <p class="m-0 font-mono text-sm sm:text-lg">entrada {e}</p>
                  )}
                </For>
                <For each={ll().salidas}>
                  {(e) => (
                    <p class="m-0 font-mono text-sm sm:text-lg">salida {e}</p>
                  )}
                </For>
              </Ficha>
              <Ficha
                titulo="Lo que corre Ninja"
                mono
                estado={
                  c.esperando()
                    ? "normal"
                    : carpeta() || !res().ok
                      ? "rota"
                      : "ok"
                }
              >
                <Show
                  when={!c.esperando()}
                  fallback={<p class="m-0 type-body-sm">¿?</p>}
                >
                  <Show
                    when={(() => {
                      const r = res();
                      return r.ok && !carpeta() ? r : undefined;
                    })()}
                    keyed
                    fallback={<p class="m-0 type-body-sm">No se genera.</p>}
                  >
                    {(r) => (
                      <>
                        <p
                          class="m-0 font-mono text-sm break-all sm:text-lg"
                          aria-live="polite"
                        >
                          gen {r.comando.join(" ")}
                        </p>
                        <Show when={r.sinPasar.length > 0}>
                          <p class="m-0 type-caption text-muted-foreground">
                            Declarada y sin pasar: {r.sinPasar.join(", ")}
                          </p>
                        </Show>
                      </>
                    )}
                  </Show>
                </Show>
              </Ficha>
            </div>
            <Show when={!c.esperando() && (carpeta() || !res().ok)}>
              <Salida
                rotulo="Mensaje de Meson 1.12.1, en inglés"
                lineas={[carpeta() ?? (res() as { error: string }).error]}
                roto
              />
            </Show>
            <p class="m-0 type-caption text-muted-foreground">
              Ninja corre el comando desde build/: por eso las fuentes salen
              como ../errores.txt.
            </p>
          </>
        );
      }}
    </Marco>
  );
}

function Salidas() {
  const pasos = guionSalidas();
  const [recibe, setRecibe] = createSignal<Recibe>("par");
  return (
    <Marco
      pasos={pasos}
      codigo={(p) => CODIGO_SALIDAS(p.abierto ? recibe() : p.recibe)}
    >
      {(c) => {
        const r = () => (c.paso().abierto ? recibe() : c.paso().recibe);
        return (
          <>
            <Show when={c.paso().abierto}>
              <Selector
                etiqueta="app recibe"
                opciones={["par", "par[1]"] as const}
                valor={recibe}
                alElegir={setRecibe}
              />
            </Show>
            <Show
              when={c.paso().resultado}
              fallback={
                <Ficha titulo="La biblioteca recibe par" mono estado="activa">
                  <p class="m-0 font-mono text-sm sm:text-lg">
                    compila foo.cpp
                  </p>
                  <p class="m-0 type-caption text-muted-foreground">
                    app todavía no recibe el encabezado.
                  </p>
                </Ficha>
              }
            >
              <div class="grid gap-3 sm:grid-cols-2">
                <For each={["generador", "biblioteca", "app"] as const}>
                  {(d) => (
                    <Ficha
                      titulo={d === "generador" ? "paso generado" : d}
                      mono
                    >
                      <For each={ordenes(r()).filter((o) => o.donde === d)}>
                        {(o) => (
                          <p
                            class="gui-linea m-0 font-mono text-sm sm:text-lg"
                            data-foco={
                              d === "app" && o.que === "compilar foo.cpp"
                                ? ""
                                : undefined
                            }
                          >
                            {o.que}
                          </p>
                        )}
                      </For>
                    </Ficha>
                  )}
                </For>
              </div>
              <p class="m-0 type-body-sm" aria-live="polite">
                {ordenes(r()).length} comandos (comprobado con Ninja 1.13.2).
              </p>
            </Show>
          </>
        );
      }}
    </Marco>
  );
}

function Generator() {
  const pasos = guionGenerator();
  const [plantilla, setPlantilla] = createSignal<Plantilla>("base");
  const [cuantas, setCuantas] = createSignal(2);
  return (
    <Marco
      pasos={pasos}
      codigo={(p) =>
        p.abierto
          ? CODIGO_GENERATOR(plantilla(), cuantas())
          : CODIGO_GENERATOR(p.plantilla, p.cuantas)
      }
    >
      {(c) => {
        const v = () =>
          c.paso().abierto
            ? { p: plantilla(), n: cuantas() }
            : { p: c.paso().plantilla, n: c.paso().cuantas };
        const res = createMemo(() =>
          procesar(SALIDAS_REGLA[v().p], ENTRADAS_GENERATOR.slice(0, v().n)),
        );
        return (
          <>
            <Show when={c.paso().abierto}>
              <div class="flex flex-col gap-2">
                <Selector
                  etiqueta="output"
                  opciones={["base", "fijo"] as const}
                  valor={plantilla}
                  alElegir={setPlantilla}
                />
                <Selector
                  etiqueta="entradas"
                  opciones={[1, 2, 3] as const}
                  valor={cuantas}
                  alElegir={setCuantas}
                />
              </div>
            </Show>
            <div class="grid gap-3 sm:grid-cols-2">
              <Ficha titulo="La regla" mono>
                <For each={SALIDAS_REGLA[v().p]}>
                  {(s) => <p class="m-0 font-mono text-sm sm:text-lg">{s}</p>}
                </For>
              </Ficha>
              <Ficha titulo="Las entradas" mono>
                <For each={ENTRADAS_GENERATOR.slice(0, v().n)}>
                  {(s) => <p class="m-0 font-mono text-sm sm:text-lg">{s}</p>}
                </For>
              </Ficha>
            </div>
            <Show
              when={!c.esperando()}
              fallback={<p class="m-0 type-body-sm">¿Cuántos archivos?</p>}
            >
              <Show
                when={(() => {
                  const r = res();
                  return r.ok ? r : undefined;
                })()}
                keyed
                fallback={
                  <Salida
                    rotulo="Mensaje de Meson 1.12.1, en inglés"
                    lineas={[(res() as { error: string }).error]}
                    roto
                  />
                }
              >
                {(r) => (
                  <Ficha
                    titulo={`${r.archivos.length} archivos generados`}
                    mono
                    estado="ok"
                  >
                    <Lineas lista={r.archivos} />
                  </Ficha>
                )}
              </Show>
            </Show>
          </>
        );
      }}
    </Marco>
  );
}

const CAPITULOS: Readonly<Record<CapituloGenerado, () => JSX.Element>> = {
  problema: Problema,
  arrobas: Arrobas,
  salidas: Salidas,
  generator: Generator,
};

export default function EscenaGenerado(props: { capitulo: CapituloGenerado }) {
  return <Dynamic component={CAPITULOS[props.capitulo]} />;
}
