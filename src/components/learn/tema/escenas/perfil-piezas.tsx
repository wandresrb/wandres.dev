/** @jsxImportSource @solidjs/web */
import { styled } from "@ui/solid/style";
import { For, Show, createMemo } from "solid-js";
import {
  LETRA_OP,
  NOMBRE,
  NOMBRE_OP,
  OPERACIONES,
  medidaRanking,
  type Op,
  type Perfil,
  type Resultado,
} from "@lib/study/escenas/elegir-la-estructura";
import type {
  Ficha,
  PasoP,
  Tira,
} from "@lib/study/escenas/elegir-la-estructura-guiones";
import { Datos, Lienzo, Tabla } from "./crecimiento-piezas";

const numero = (v: number) => v.toLocaleString("es");

export const ORDEN_FADERS: readonly (Op | "n")[] = [...OPERACIONES, "n"];

const nombreFader = (id: Op | "n") =>
  id === "n" ? "Elementos" : NOMBRE_OP[id];

const anchoDe = (v: number, tope: number) =>
  v <= 0 ? 0 : Math.max(3, (Math.log10(v + 1) / Math.log10(tope + 1)) * 100);

export function Consola(props: {
  perfil?: Perfil | undefined;
  foco?: Op | "n" | undefined;
  pasos?: (id: Op | "n") => readonly number[];
  cambiar?: (id: Op | "n", valor: number) => void;
  sinDecir?: boolean;
  rotulo?: string;
}) {
  const valor = (id: Op | "n") => props.perfil?.[id] ?? 0;
  return (
    <div class="flex flex-col gap-1">
      <span class="type-caption text-muted-foreground">
        {props.rotulo ?? "La carga"}
      </span>
      <ul class="m-0 flex list-none flex-col gap-1 p-0">
        <For each={ORDEN_FADERS}>
          {(id) => {
            const pasos = () => props.pasos?.(id);
            return (
              <li
                data-activa={props.foco === id ? "" : undefined}
                class="escena-estacion grid min-h-11 grid-cols-[minmax(0,7.5rem)_minmax(0,1fr)_minmax(0,4.5rem)] items-center gap-2 rounded-xl px-2.5 py-1 sm:grid-cols-[minmax(0,10rem)_minmax(0,1fr)_minmax(0,5.5rem)]"
              >
                <span class="truncate text-xs sm:text-sm" id={`fader-${id}`}>
                  {nombreFader(id)}
                </span>
                <Show
                  when={pasos()}
                  fallback={
                    <div class="h-2 min-w-0 rounded-full bg-foreground/10">
                      <div
                        class={[
                          "h-2 rounded-full transition-[width] duration-500",
                          props.foco === id ? "bg-gold" : "bg-foreground/50",
                        ]}
                        ref={styled(() => ({
                          width: `${props.sinDecir ? 0 : anchoDe(valor(id), id === "n" ? 1_000_000 : 20_000)}%`,
                        }))}
                      />
                    </div>
                  }
                >
                  {(p) => (
                    <input
                      type="range"
                      min="0"
                      max={p().length - 1}
                      step="1"
                      aria-labelledby={`fader-${id}`}
                      aria-valuetext={numero(valor(id))}
                      value={Math.max(0, p().indexOf(valor(id)))}
                      class="min-w-0 accent-(--gold)"
                      onInput={(e) =>
                        props.cambiar?.(id, p()[e.currentTarget.valueAsNumber]!)
                      }
                    />
                  )}
                </Show>
                <span class="text-right font-mono text-xs font-semibold sm:text-sm">
                  {props.sinDecir ? "?" : numero(valor(id))}
                </span>
              </li>
            );
          }}
        </For>
      </ul>
    </div>
  );
}

const CORTO: Record<Op | "n", string> = {
  buscar: "Buscar",
  insertar: "Insertar",
  borrar: "Borrar",
  minimo: "Mínimo",
  enOrden: "En orden",
  n: "Elementos",
};

export function Resumen(props: {
  perfil: Perfil;
  foco?: Op | "n" | undefined;
}) {
  return (
    <ul class="m-0 grid list-none grid-cols-3 gap-1 p-0 sm:grid-cols-6">
      <For each={ORDEN_FADERS}>
        {(id) => (
          <li
            data-activa={props.foco === id ? "" : undefined}
            class="escena-estacion flex min-w-0 flex-col rounded-xl px-2 py-1"
          >
            <span class="truncate type-caption text-muted-foreground">
              {CORTO[id]}
            </span>
            <span class="truncate font-mono text-sm font-semibold">
              {numero(props.perfil[id])}
            </span>
          </li>
        )}
      </For>
    </ul>
  );
}

const CELDA = 22;
const LOSETAS = 44;

export function Cinta(props: {
  cinta: readonly Op[];
  angosto: boolean;
  avance?: number;
}) {
  const columnas = () => (props.angosto ? 15 : 22);
  const visibles = () => props.cinta.slice(0, props.angosto ? 30 : LOSETAS);
  const filas = () => Math.ceil(Math.max(1, visibles().length) / columnas());
  const hechas = () => Math.round((props.avance ?? 1) * visibles().length);
  const presentes = () => OPERACIONES.filter((o) => props.cinta.includes(o));
  return (
    <div class="flex flex-col gap-1">
      <svg
        role="img"
        aria-label={`Primeras ${visibles().length} operaciones de ${props.cinta.length}: ${visibles()
          .map((o) => LETRA_OP[o])
          .join(" ")}.`}
        viewBox={`0 0 ${columnas() * CELDA} ${filas() * CELDA}`}
        class="h-auto w-full"
      >
        <For each={visibles()}>
          {(op, i) => (
            <g
              transform={`translate(${(i() % columnas()) * CELDA} ${Math.floor(i() / columnas()) * CELDA})`}
              class={i() < hechas() ? "" : "opacity-30"}
            >
              <rect
                x="1"
                y="1"
                width={CELDA - 2}
                height={CELDA - 2}
                rx="4"
                class="escena-cubeta"
                data-foco={
                  i() === hechas() - 1 &&
                  props.avance !== undefined &&
                  props.avance < 1
                    ? ""
                    : undefined
                }
              />
              <text
                x={CELDA / 2}
                y={CELDA / 2 + 4}
                text-anchor="middle"
                class="fill-foreground font-mono text-[12px]"
              >
                {LETRA_OP[op]}
              </text>
            </g>
          )}
        </For>
      </svg>
      <p class="m-0 type-caption text-muted-foreground">
        <For each={presentes()}>
          {(o, i) => (
            <>
              {i() > 0 ? " · " : ""}
              <span class="font-mono">{LETRA_OP[o]}</span>{" "}
              {NOMBRE_OP[o].toLowerCase()}
            </>
          )}
        </For>
      </p>
    </div>
  );
}

export function Ranking(props: {
  resultado: Resultado;
  avance?: number;
  criterio?: "total" | "peor";
  bajo?: boolean;
}) {
  const criterio = () => props.criterio ?? "total";
  const medida = createMemo(() =>
    medidaRanking(props.resultado, props.avance ?? 1, criterio()),
  );
  const orden = () =>
    criterio() === "total"
      ? props.resultado.corridas
      : [...props.resultado.corridas].sort((a, b) => a.peor - b.peor);
  const etiqueta = () =>
    `Pasos contados, de menos a más. ${orden()
      .map(
        (c) =>
          `${NOMBRE[c.estructura]}: ${numero(criterio() === "total" ? c.total : c.peor)}`,
      )
      .join(". ")}.`;
  return (
    <div class="flex flex-col gap-2">
      <Lienzo medida={medida} etiqueta={etiqueta} bajo={props.bajo ?? true} />
      <ol class="m-0 grid list-none grid-cols-3 gap-1.5 p-0 sm:auto-cols-fr sm:grid-flow-col">
        <For each={orden()}>
          {(c, i) => (
            <li
              data-activa={i() === 0 ? "" : undefined}
              class="escena-estacion flex min-w-0 flex-col rounded-xl px-2 py-1"
            >
              <span class="truncate type-caption text-muted-foreground">
                {i() + 1}. {NOMBRE[c.estructura]}
              </span>
              <span class="truncate font-mono text-sm font-semibold">
                {numero(criterio() === "total" ? c.total : c.peor)}
              </span>
            </li>
          )}
        </For>
      </ol>
    </div>
  );
}

export function Fichas(props: { fichas: readonly Ficha[] }) {
  return (
    <div class="grid grid-cols-2 gap-2 sm:auto-cols-fr sm:grid-flow-col sm:grid-cols-none">
      <For each={props.fichas}>
        {(f) => (
          <section
            aria-label={f.titulo}
            data-activa={f.activa ? "" : undefined}
            class="escena-estacion flex min-w-0 flex-col gap-1 rounded-2xl p-3"
          >
            <span class="type-caption text-muted-foreground">{f.titulo}</span>
            <span
              class={[
                "font-mono text-sm font-semibold [overflow-wrap:anywhere] sm:text-base",
                f.mal ? "text-destructive" : "",
              ]}
            >
              {f.valor}
            </span>
            <Show when={f.detalle}>
              <span class="type-caption text-muted-foreground">
                {f.detalle}
              </span>
            </Show>
          </section>
        )}
      </For>
    </div>
  );
}

const CELDA_TIRA = 10;

function Tiras(props: { tiras: readonly Tira[] }) {
  return (
    <div class="flex flex-col gap-2">
      <For each={props.tiras}>
        {(t) => (
          <div class="flex flex-col gap-1">
            <span class="type-caption text-muted-foreground">{t.nombre}</span>
            <svg
              role="img"
              aria-label={`${t.nombre}: ${t.aciertos.filter((a) => !a).length} fallos de caché en ${t.aciertos.length} lecturas.`}
              viewBox={`0 0 ${t.aciertos.length * CELDA_TIRA} ${CELDA_TIRA}`}
              class="h-auto w-full"
            >
              <For each={[...t.aciertos]}>
                {(acierto, i) => (
                  <rect
                    x={i() * CELDA_TIRA + 1}
                    y="1"
                    width={CELDA_TIRA - 2}
                    height={CELDA_TIRA - 2}
                    rx="1.5"
                    class="escena-cubeta"
                    data-foco={acierto ? undefined : ""}
                  />
                )}
              </For>
            </svg>
          </div>
        )}
      </For>
      <span class="type-caption text-muted-foreground">
        Cada cuadro es una lectura. En oro, las que no estaban en la caché: 100
        ns en vez de 1.
      </span>
    </div>
  );
}

export function Escenario(props: {
  paso: () => PasoP;
  angosto: () => boolean;
}) {
  const p = props.paso;
  return (
    <>
      <Show when={p().calculo}>
        <p class="escena-estacion m-0 rounded-2xl px-3 py-3 text-center font-mono text-sm sm:text-base">
          {p().calculo}
        </p>
      </Show>
      <Show
        when={p().corrida && p().perfil}
        keyed
        fallback={
          <Show when={p().perfil || p().sinPerfil}>
            <Consola
              perfil={p().perfil}
              foco={p().foco}
              sinDecir={p().sinPerfil ?? false}
            />
          </Show>
        }
      >
        {(perfil) => <Resumen perfil={perfil} foco={p().foco} />}
      </Show>
      <Datos datos={p().datos ?? []} />
      <div class="my-auto flex flex-col gap-4">
        <Show when={p().fichas} keyed>
          {(f) => <Fichas fichas={f} />}
        </Show>
        <Show when={p().tiras} keyed>
          {(t) => <Tiras tiras={t} />}
        </Show>
        <Show when={p().corrida} keyed>
          {(r) => (
            <>
              <Cinta cinta={r.cinta} angosto={props.angosto()} />
              <Ranking resultado={r} />
            </>
          )}
        </Show>
        <Show when={p().medida}>
          <div class="flex flex-col gap-2">
            <span class="type-caption text-muted-foreground">{p().titulo}</span>
            <Lienzo
              bajo={Boolean(p().tabla)}
              medida={() => p().medida!}
              etiqueta={() =>
                `${p().titulo}. ${p()
                  .medida!.series.map(
                    (s) => `${s.nombre}: ${s.valores.join(", ")}`,
                  )
                  .join(". ")}.`
              }
            />
          </div>
        </Show>
        <Show when={p().tabla} keyed>
          {(t) => (
            <div class="min-w-0 overflow-x-auto">
              <Tabla columnas={t.columnas} filas={t.filas} />
            </div>
          )}
        </Show>
      </div>
      <Show when={p().pie}>
        <p class="m-0 type-caption text-muted-foreground">{p().pie}</p>
      </Show>
    </>
  );
}
