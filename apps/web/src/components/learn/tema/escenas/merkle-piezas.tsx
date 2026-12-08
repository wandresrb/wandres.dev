/** @jsxImportSource @solidjs/web */
import { For, Show } from "solid-js";
import { createMemo, createSignal } from "@lib/reactivo";
import { corto, sha256 } from "@lib/study/escenas/merkle";
import type { BloqueF, FotoGit } from "@lib/study/escenas/merkle-foto";

const COL = { ancho: 340, h: 46, fila: 74 };

export function Objetos(props: { foto: FotoGit; angosto: boolean }) {
  const ancho = () => (props.angosto ? 340 : 640);
  const w = () => (props.angosto ? 66 : 92);
  const colocados = createMemo(() => {
    const filas = new Map<number, FotoGit["objetos"][number][]>();
    for (const o of props.foto.objetos)
      filas.set(o.fila, [...(filas.get(o.fila) ?? []), o]);
    const pos = new Map<string, { x: number; y: number }>();
    for (const [fila, objetos] of filas) {
      const orden = [...objetos].sort(
        (a, b) =>
          a.nombre.localeCompare(b.nombre) || a.hash.localeCompare(b.hash),
      );
      orden.forEach((o, k) =>
        pos.set(o.hash, {
          x: ((k + 0.5) * ancho()) / orden.length,
          y: 12 + COL.h / 2 + fila * COL.fila,
        }),
      );
    }
    return pos;
  });
  const alto = () =>
    Math.max(...[...colocados().values()].map((p) => p.y)) + COL.h / 2 + 12;
  const flechas = createMemo(() =>
    props.foto.objetos.flatMap((o) =>
      o.apunta.flatMap((h) => {
        const a = colocados().get(o.hash);
        const b = colocados().get(h);
        return a && b
          ? [{ a, b, foco: o.tono === "foco", id: `${o.hash}-${h}` }]
          : [];
      }),
    ),
  );
  const etiqueta = () =>
    `Objetos de git: ${props.foto.objetos.map((o) => `${o.nombre} ${o.hash}`).join(", ")}.`;
  return (
    <svg
      role="img"
      aria-label={etiqueta()}
      viewBox={`0 0 ${ancho()} ${alto()}`}
      class="my-auto h-auto w-full overflow-visible text-foreground"
    >
      <For each={flechas()}>
        {(f) => {
          const lateral = f.a.y === f.b.y;
          const haciaIzq = f.b.x < f.a.x;
          const x1 = lateral ? f.a.x + (haciaIzq ? -w() / 2 : w() / 2) : f.a.x;
          const y1 = lateral ? f.a.y : f.a.y + COL.h / 2;
          const x2 = lateral ? f.b.x + (haciaIzq ? w() / 2 : -w() / 2) : f.b.x;
          const y2 = lateral ? f.b.y : f.b.y - COL.h / 2;
          return (
            <>
              <line
                x1={x1}
                y1={y1}
                x2={x2}
                y2={y2}
                stroke-width={f.foco ? 2.25 : 1.5}
                class={f.foco ? "stroke-gold" : "stroke-foreground/40"}
              />
              <circle
                cx={x2}
                cy={y2}
                r="3.5"
                class={f.foco ? "fill-gold" : "fill-foreground/40"}
              />
            </>
          );
        }}
      </For>
      <For each={props.foto.objetos}>
        {(o) => {
          const p = () => colocados().get(o.hash)!;
          return (
            <g transform={`translate(${p().x} ${p().y})`}>
              <rect
                x={-w() / 2}
                y={-COL.h / 2}
                width={w()}
                height={COL.h}
                rx={o.tipo === "archivo" ? 4 : o.tipo === "carpeta" ? 10 : 20}
                stroke-width="1.5"
                data-foco={o.tono === "foco" ? "" : undefined}
                class="escena-cubeta transition-colors duration-200"
              />
              <text
                y={-9}
                text-anchor="middle"
                dominant-baseline="central"
                class="fill-current text-[12px] font-semibold sm:text-[13px]"
              >
                {o.nombre}
              </text>
              <text
                y={10}
                text-anchor="middle"
                dominant-baseline="central"
                class="fill-muted-foreground font-mono text-[12px] sm:text-[13px]"
              >
                {o.hash}
              </text>
            </g>
          );
        }}
      </For>
    </svg>
  );
}

function Campo(props: { nombre: string; valor: string; mal?: boolean }) {
  return (
    <div class="flex items-baseline justify-between gap-1">
      <dt class="type-caption text-muted-foreground">{props.nombre}</dt>
      <dd
        class={`m-0 font-mono text-sm font-semibold ${props.mal ? "text-destructive" : ""}`}
      >
        {props.valor}
      </dd>
    </div>
  );
}

export function Cadena(props: { bloques: readonly BloqueF[] }) {
  return (
    <ol class="m-0 my-auto grid list-none grid-cols-1 gap-2 p-0 sm:grid-cols-3">
      <For each={props.bloques}>
        {(b, k) => (
          <li
            aria-label={`Bloque ${b.numero}`}
            data-activa={b.tono === "mal" ? "" : undefined}
            class="escena-estacion flex flex-col gap-2 rounded-2xl p-3"
          >
            <span class="flex items-center justify-between font-semibold">
              Bloque {b.numero}
              <Show when={k() > 0}>
                <span aria-hidden="true" class="text-muted-foreground">
                  ← {b.anterior}
                </span>
              </Show>
            </span>
            <ul class="m-0 flex list-none flex-col gap-0.5 p-0 font-mono text-xs">
              <For each={b.transacciones}>{(t) => <li>{t}</li>}</For>
            </ul>
            <dl class="m-0 flex flex-col gap-0.5">
              <Campo
                nombre="anterior"
                valor={b.anterior}
                {...(b.roto ? { mal: true } : {})}
              />
              <Campo nombre="raíz" valor={b.raiz} />
              <Campo
                nombre="hash"
                valor={b.hash}
                {...(b.tono === "mal" ? { mal: true } : {})}
              />
            </dl>
            <Show when={b.roto}>
              <span class="type-caption text-destructive">
                ≠ no coincide con el bloque anterior
              </span>
            </Show>
          </li>
        )}
      </For>
    </ol>
  );
}

export function ProbarHash() {
  const [texto, setTexto] = createSignal("sol");
  const entero = () => sha256(texto());
  return (
    <div class="flex flex-col gap-2 rounded-2xl border-t border-border pt-3">
      <label class="flex flex-col gap-1 type-caption">
        Escribe algo
        <input
          class="min-h-11 min-w-0 rounded-xl border border-(--glass-border) bg-(--glass) px-3 text-foreground focus-ring"
          value={texto()}
          maxlength={40}
          autocomplete="off"
          onInput={(e) => setTexto(e.currentTarget.value)}
        />
      </label>
      <p class="m-0 font-mono text-sm break-all" aria-live="polite">
        <span class="font-semibold text-gold-text">{corto(texto())}</span>
        {entero().slice(4)}
      </p>
    </div>
  );
}
