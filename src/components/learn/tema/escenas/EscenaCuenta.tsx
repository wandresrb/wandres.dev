/** @jsxImportSource @solidjs/web */
import { For, Match, Show, Switch, createSignal } from "solid-js";
import { styled } from "@ui/solid/style";
import {
  PREGUNTAS,
  TOTAL,
  guion,
  type Barras as DatosBarras,
  type Capitulo,
  type ColDuelo,
  type EstadoFila,
  type PasoCuenta,
} from "@lib/study/escenas/meson-cuenta";
import { Lateral } from "./comun";
import { Relato, usarAngosto, usarGuion } from "./meson-comun";

type De<T extends PasoCuenta["tipo"]> = Extract<PasoCuenta, { tipo: T }>;

const CELDAS = Array.from({ length: TOTAL }, (_, i) => i);
const PALABRA: Record<EstadoFila, string> = {
  "al-dia": "al día",
  viejo: "viejo",
  rehecho: "recompilado",
};

function Barras(props: { datos: DatosBarras }) {
  const mayor = () => Math.max(...props.datos.barras.map((b) => b.turnos));
  return (
    <div
      role="group"
      aria-label={props.datos.rotulo}
      class="flex flex-col gap-3"
    >
      <p class="m-0 type-caption text-muted-foreground">{props.datos.rotulo}</p>
      <For keyed={false} each={props.datos.barras}>
        {(b) => (
          <div class="flex flex-col gap-1">
            <div class="flex items-baseline justify-between gap-3 type-body">
              <span>{b().etiqueta}</span>
              <span class="font-mono font-semibold">{b().turnos}</span>
            </div>
            <div class="cuenta-pista" aria-hidden="true">
              <span
                class="cuenta-relleno"
                ref={styled(() => ({
                  width: `${Math.max(2, (b().turnos / mayor()) * 100)}%`,
                }))}
              />
            </div>
          </div>
        )}
      </For>
    </div>
  );
}

function Rejilla(props: { paso: De<"rejilla">; angosto: () => boolean }) {
  const estado = (n: number) =>
    props.paso.rehechas.includes(n)
      ? "rehecha"
      : props.paso.editadas.includes(n)
        ? "editada"
        : props.paso.hechas
          ? "hecha"
          : "pendiente";
  const descripcion = () =>
    `${TOTAL} archivos .cpp, ${props.paso.hechas ? "compilados" : "sin compilar"}.${
      props.paso.editadas.length
        ? ` Editados: ${props.paso.editadas.length}.`
        : ""
    }${
      props.paso.rehechas.length
        ? ` Recompilados: ${props.paso.rehechas.length}.`
        : ""
    }`;
  return (
    <div class="flex flex-1 flex-col justify-center gap-8">
      <div class="flex flex-col gap-3">
        <div
          role="img"
          aria-label={descripcion()}
          class={[
            "grid gap-1",
            props.angosto()
              ? "grid-cols-[repeat(20,minmax(0,1fr))]"
              : "grid-cols-[repeat(30,minmax(0,1fr))]",
          ]}
        >
          <For each={CELDAS}>
            {(n) => <span class="cuenta-celda" data-estado={estado(n)} />}
          </For>
        </div>
        <p class="m-0 type-caption text-muted-foreground">
          Cada cuadro es un .cpp. Vacío: sin compilar. Tenue: compilado. Rojo:
          editado. Dorado: recompilado.
        </p>
      </div>
      <Show when={props.paso.barras}>{(b) => <Barras datos={b()} />}</Show>
    </div>
  );
}

function Cabecera(props: { paso: De<"cabecera"> }) {
  return (
    <div class="flex flex-1 flex-col justify-center gap-6">
      <div
        class="cuenta-caja cuenta-chip flex flex-wrap items-baseline justify-between gap-2 p-4"
        data-editada={props.paso.version > 1 ? "" : undefined}
      >
        <span class="font-mono text-xl font-semibold">util.hpp</span>
        <span class="type-body">
          versión {props.paso.version}
          {props.paso.version > 1 ? ", editada" : ""}
        </span>
      </div>
      <ul class="m-0 flex list-none flex-col gap-3 p-0">
        <For keyed={false} each={props.paso.filas}>
          {(f) => (
            <li class="grid grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-center gap-2 sm:gap-4">
              <div class="cuenta-chip px-3 py-2">
                <p class="m-0 font-mono text-base font-semibold sm:text-lg">
                  {f().fuente}
                </p>
                <p class="m-0 type-caption text-muted-foreground">
                  {f().incluye ? "incluye util.hpp" : "no la incluye"}
                </p>
              </div>
              <span aria-hidden="true" class="text-muted-foreground">
                →
              </span>
              <div class="cuenta-chip px-3 py-2" data-estado={f().estado}>
                <p class="m-0 font-mono text-base font-semibold sm:text-lg">
                  {f().fuente.replace(".cpp", ".o")}
                </p>
                <p class="m-0 type-caption">{PALABRA[f().estado]}</p>
              </div>
            </li>
          )}
        </For>
      </ul>
    </div>
  );
}

function Columna(props: { c: ColDuelo }) {
  return (
    <section class="cuenta-caja flex flex-col gap-4 p-4">
      <h3 class="m-0 type-label">{props.c.titulo}</h3>
      <ul class="m-0 flex list-none flex-col gap-1 p-0 font-mono text-sm sm:text-base">
        <For each={props.c.reglas}>
          {(r) => (
            <li>
              {r.texto}
              <Show when={r.marca === "falta"}>
                <span class="block type-caption text-destructive">
                  falta saludo.hpp
                </span>
              </Show>
              <Show when={r.marca === "arreglada"}>
                <span class="block type-caption text-gold-text">
                  ya lista saludo.hpp
                </span>
              </Show>
            </li>
          )}
        </For>
      </ul>
      <ul class="m-0 flex list-none flex-col gap-2 p-0">
        <For each={props.c.filas}>
          {(f) => (
            <li
              class="cuenta-chip px-3 py-2"
              data-estado={f.viejo ? "viejo" : f.rehecho ? "rehecho" : "al-dia"}
            >
              <p class="m-0 font-mono text-base font-semibold sm:text-lg">
                {f.objeto}
              </p>
              <p class="m-0 type-caption">
                {f.viejo
                  ? "viejo: no es lo que piden los archivos"
                  : f.rehecho
                    ? "recompilado"
                    : "al día"}
              </p>
            </li>
          )}
        </For>
      </ul>
    </section>
  );
}

function Duelo(props: { paso: De<"duelo">; angosto: () => boolean }) {
  return (
    <div class="flex flex-1 flex-col justify-center gap-4">
      <p class="m-0 type-body">
        <Show
          when={props.paso.editado}
          fallback={<span class="text-muted-foreground">Sin cambios</span>}
        >
          {(e) => (
            <span class="cuenta-chip px-3 py-1 font-mono" data-editada="">
              Cambio: {e()}
            </span>
          )}
        </Show>
      </p>
      <div
        class={["grid gap-4", props.angosto() ? "grid-cols-1" : "grid-cols-2"]}
      >
        <For each={props.paso.columnas}>{(c) => <Columna c={c} />}</For>
      </div>
    </div>
  );
}

function Momentos(props: { paso: De<"momentos"> }) {
  return (
    <div class="flex flex-1 flex-col justify-center gap-6">
      <section class="cuenta-caja flex flex-col gap-3 p-4">
        <h3 class="m-0 type-label">Configurar: decide, una vez</h3>
        <ol class="m-0 flex list-none flex-col gap-2 p-0">
          <For keyed={false} each={PREGUNTAS}>
            {(q, i) => (
              <li
                class="cuenta-chip px-3 py-2 type-body"
                data-encendida={i < props.paso.sondas ? "" : undefined}
              >
                {q()}
              </li>
            )}
          </For>
        </ol>
      </section>
      <section class="cuenta-caja flex flex-col gap-3 p-4">
        <h3 class="m-0 type-label">Compilar: obedece, cada vez</h3>
        <Show
          when={props.paso.ciclos.length}
          fallback={
            <p class="m-0 type-body text-muted-foreground">
              Todavía no se compiló.
            </p>
          }
        >
          <ol class="m-0 flex list-none flex-col gap-2 p-0">
            <For keyed={false} each={props.paso.ciclos}>
              {(c) => (
                <li class="flex flex-wrap items-center gap-3">
                  <span class="min-w-28 font-mono type-body-sm">
                    {c().edicion}
                  </span>
                  <span class="flex gap-1" aria-hidden="true">
                    <For each={Array.from({ length: c().comandos })}>
                      {() => (
                        <span
                          class="cuenta-chip inline-block size-5 rounded-md"
                          data-encendida=""
                        />
                      )}
                    </For>
                  </span>
                  <span class="type-body-sm text-muted-foreground">
                    {c().comandos} comandos,{" "}
                    {c().reconfiguro ? "configura" : "no pregunta"}
                  </span>
                </li>
              )}
            </For>
          </ol>
        </Show>
      </section>
      <Show when={props.paso.barras}>{(b) => <Barras datos={b()} />}</Show>
    </div>
  );
}

export default function EscenaCuenta(props: { capitulo: Capitulo }) {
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
    <T extends PasoCuenta["tipo"]>(tipo: T) =>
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
          <Match when={como("rejilla")()}>
            {(p) => <Rejilla paso={p()} angosto={angosto} />}
          </Match>
          <Match when={como("cabecera")()}>
            {(p) => <Cabecera paso={p()} />}
          </Match>
          <Match when={como("duelo")()}>
            {(p) => <Duelo paso={p()} angosto={angosto} />}
          </Match>
          <Match when={como("momentos")()}>
            {(p) => <Momentos paso={p()} />}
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
                Salida del modelo, ilustrativa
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
