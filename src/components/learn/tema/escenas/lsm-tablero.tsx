/** @jsxImportSource @solidjs/web */
import { styled } from "@ui/solid/style";
import { gsap } from "gsap";
import {
  For,
  Show,
  createEffect,
  createMemo,
  onCleanup,
  onSettled,
  type Accessor,
} from "solid-js";
import type { Amplificaciones, Politica } from "@lib/study/escenas/lsm-medidas";
import { LAPIDA, describirLsm } from "@lib/study/escenas/lsm-foto";
import type {
  FilaLsm,
  Ficha,
  FotoLsm,
  Zona,
} from "@lib/study/escenas/lsm-foto";
import { mil } from "@lib/study/escenas/b-tree-foto";
import { reducido } from "./comun";

const DURA = 0.55;
const TITULO_ZONA: Record<Zona, string> = {
  memoria: "Memoria: rápida, y un apagón la borra",
  disco: "Disco: sobrevive",
};

interface Geo {
  ancho: number;
  alto: number;
  angosto: boolean;
  fw: number;
  fh: number;
  x0: number;
  fila: Map<string, number>;
  zonaY: Map<Zona, number>;
  ficha: Map<string, { x: number; y: number }>;
  libre: Map<string, number[]>;
}

function geo(f: FotoLsm, angosto: boolean): Geo {
  const ancho = angosto ? 340 : 760;
  const fw = angosto ? 48 : 84;
  const fh = angosto ? 34 : 50;
  const cabeza = 26;
  const rotuloArriba = angosto ? 18 : 0;
  const altoFila = fh + 14 + rotuloArriba;
  const x0 = angosto ? 8 : 128;
  const filaY = new Map<string, number>();
  const zonaY = new Map<Zona, number>();
  const ficha = new Map<string, { x: number; y: number }>();
  const libre = new Map<string, number[]>();
  let y = 0;
  let zona: Zona | undefined;
  for (const r of f.filas) {
    if (r.zona !== zona) {
      zona = r.zona;
      if (zonaY.size) y += 8;
      zonaY.set(zona, y);
      y += cabeza;
    }
    filaY.set(r.id, y);
    const ty = y + rotuloArriba + 7;
    r.fichas.forEach((p, i) =>
      ficha.set(p.id, { x: x0 + i * (fw + 4), y: ty }),
    );
    libre.set(
      r.id,
      Array.from(
        { length: r.libres ?? 0 },
        (_, i) => x0 + (r.fichas.length + i) * (fw + 4),
      ),
    );
    y += altoFila;
  }
  return {
    ancho,
    alto: y + 4,
    angosto,
    fw,
    fh,
    x0,
    fila: filaY,
    zonaY,
    ficha,
    libre,
  };
}

function Marco(props: {
  fila: FilaLsm;
  g: Accessor<Geo>;
  tocar?: ((id: string) => void) | undefined;
}) {
  const y = () => props.g().fila.get(props.fila.id) ?? 0;
  const g = props.g;
  const tocar = () =>
    props.fila.elegible && props.tocar
      ? {
          role: "button" as const,
          tabindex: 0,
          "aria-label": `Fila ${props.fila.rotulo}`,
          onClick: () => props.tocar?.(props.fila.id),
          onKeyDown: (e: KeyboardEvent) => {
            if (e.key === "Enter" || e.key === " ") {
              e.preventDefault();
              props.tocar?.(props.fila.id);
            }
          },
        }
      : {};
  const ancho = () => g().ancho - 2;
  const alto = () => g().fh + 8 + (g().angosto ? 18 : 0);
  return (
    <g
      {...tocar()}
      class={props.fila.elegible ? "cursor-pointer focus-ring" : ""}
    >
      <rect
        x={1}
        y={y()}
        width={ancho()}
        height={alto()}
        rx={10}
        stroke-width={props.fila.activa ? 2 : 1}
        data-foco={props.fila.activa ? "" : undefined}
        data-elegible={props.fila.elegible ? "" : undefined}
        class={[
          "escena-cubeta transition-colors duration-200",
          props.fila.mal ? "fill-destructive/15! stroke-destructive!" : "",
        ]}
      />
      <text
        x={g().angosto ? 10 : 14}
        y={g().angosto ? y() + 14 : y() + alto() / 2}
        dominant-baseline={g().angosto ? "auto" : "central"}
        class="pointer-events-none fill-muted-foreground font-mono text-[12.5px]"
      >
        {props.fila.rotulo}
      </text>
      <For each={g().libre.get(props.fila.id) ?? []}>
        {(x) => (
          <rect
            x={x}
            y={y() + (g().angosto ? 18 : 0) + 7}
            width={g().fw}
            height={g().fh - 6}
            rx={6}
            stroke-dasharray="2 3"
            class="pointer-events-none fill-none stroke-muted-foreground/60"
          />
        )}
      </For>
    </g>
  );
}

function Pieza(props: {
  id: string;
  foto: Accessor<FotoLsm>;
  g: Accessor<Geo>;
}) {
  let el: SVGGElement | undefined;
  const p = createMemo<Ficha | undefined>(() => {
    for (const r of props.foto().filas) {
      const q = r.fichas.find((x) => x.id === props.id);
      if (q) return q;
    }
    return undefined;
  });
  const pos = () => props.g().ficha.get(props.id);
  const inicio = pos();
  onSettled(() => {
    if (!el || !inicio) return;
    gsap.set(el, { x: inicio.x, y: inicio.y });
    if (!reducido())
      gsap.from(el, { opacity: 0, duration: 0.35, clearProps: "opacity" });
  });
  createEffect(
    () => pos(),
    (q) => {
      if (!el || !q) return;
      gsap.killTweensOf(el, "x,y");
      if (reducido()) gsap.set(el, q);
      else gsap.to(el, { ...q, duration: DURA, ease: "power2.inOut" });
    },
    { defer: true },
  );
  onCleanup(() => {
    if (el) gsap.killTweensOf(el);
  });
  const lapida = () => p()?.valor === LAPIDA;
  const mal = () => p()?.tono === "mal";
  return (
    <g ref={el} class="pointer-events-none">
      <rect
        width={props.g().fw}
        height={props.g().fh - 6}
        rx={6}
        stroke-width={lapida() ? 1.5 : 1}
        stroke-dasharray={lapida() ? "4 3" : undefined}
        data-foco={p()?.tono === "foco" ? "" : undefined}
        class={[
          "escena-cubeta transition-colors duration-200",
          mal() ? "fill-destructive/20! stroke-destructive!" : "",
          lapida() && !mal()
            ? "stroke-foreground!"
            : p()?.tono === "foco"
              ? ""
              : "stroke-foreground/25!",
        ]}
      />
      <text
        x={props.g().fw / 2}
        y={(props.g().fh - 6) / 2}
        text-anchor="middle"
        dominant-baseline="central"
        class={[
          "fill-foreground font-mono font-semibold",
          props.g().angosto ? "text-[13px]" : "text-[18px]",
        ]}
      >
        {p()?.clave}={p()?.valor}
      </text>
    </g>
  );
}

export function TableroLsm(props: {
  foto: Accessor<FotoLsm>;
  angosto: Accessor<boolean>;
  tocar?: ((id: string) => void) | undefined;
}) {
  const g = createMemo(() => geo(props.foto(), props.angosto()));
  const piezas = createMemo(
    () => props.foto().filas.flatMap((r) => r.fichas.map((p) => p.id)),
    { equals: (a, b) => a.join() === b.join() },
  );
  const zonas = () => [...g().zonaY.entries()];
  return (
    <svg
      role="img"
      aria-label={describirLsm(props.foto())}
      viewBox={`0 0 ${g().ancho} ${g().alto}`}
      class="mx-auto my-auto block h-auto w-full"
    >
      <For each={zonas()}>
        {([z, y]) => (
          <text
            x={2}
            y={y + 15}
            class={[
              "font-mono text-[12.5px] font-semibold",
              z === "memoria" ? "fill-gold-text" : "fill-foreground",
            ]}
          >
            {TITULO_ZONA[z]}
          </text>
        )}
      </For>
      <For each={props.foto().filas}>
        {(r) => <Marco fila={r} g={g} tocar={props.tocar} />}
      </For>
      <For each={piezas()}>
        {(id) => <Pieza id={id} foto={props.foto} g={g} />}
      </For>
    </svg>
  );
}

function Medidor(props: {
  nombre: string;
  explica: string;
  valor: number;
  tope: number;
  unidad: string;
  foco?: boolean;
}) {
  const parte = () =>
    Math.min(1, Math.log1p(props.valor) / Math.log1p(props.tope));
  return (
    <section
      aria-label={`${props.nombre}: ${mil(props.valor)} ${props.unidad}`}
      data-activa={props.foco ? "" : undefined}
      class="escena-estacion flex min-w-0 flex-col gap-1.5 rounded-2xl p-2.5 sm:gap-2 sm:p-4"
    >
      <span class="type-label">{props.nombre}</span>
      <span class="font-mono text-2xl leading-none font-bold sm:text-5xl">
        {mil(Number(props.valor.toFixed(1)))}
      </span>
      <span class="type-caption text-muted-foreground">{props.unidad}</span>
      <div class="h-2 rounded-full bg-foreground/10">
        <div
          class="h-2 rounded-full bg-gold transition-[width] duration-500"
          ref={styled(() => ({ width: `${parte() * 100}%` }))}
        />
      </div>
      <span class="hidden type-caption text-muted-foreground sm:block">
        {props.explica}
      </span>
    </section>
  );
}

const NOMBRE: Record<Politica, string> = {
  nunca: "Archivos, sin fundir",
  tandas: "Archivos por tanda",
  niveles: "Un archivo por nivel",
};

export function CostosVista(props: {
  c: Amplificaciones & { politica: Politica };
}) {
  const filas = () => props.c.pila;
  const total = () =>
    Math.max(
      1,
      filas()
        .flat()
        .reduce((a, b) => a + b, 0),
    );
  return (
    <div class="my-auto flex flex-col gap-4">
      <div class="grid grid-cols-3 gap-1.5 sm:gap-2">
        <Medidor
          nombre="Escritura"
          unidad="veces lo del usuario"
          explica="Cuánto escribe el disco"
          valor={props.c.escritura}
          tope={12}
        />
        <Medidor
          nombre="Lectura"
          unidad="archivos por consulta"
          explica="Cuánto hay que abrir"
          valor={props.c.lectura}
          tope={60}
        />
        <Medidor
          nombre="Espacio"
          unidad="veces los datos vivos"
          explica="Cuánto ocupa de más"
          valor={props.c.espacio}
          tope={6}
        />
      </div>
      <div class="flex flex-col gap-1.5">
        <span class="type-caption text-muted-foreground">
          {NOMBRE[props.c.politica]}: {props.c.archivos} en disco
        </span>
        <div
          role="img"
          aria-label={`${props.c.archivos} archivos en disco, en ${filas().length} capas.`}
          class="flex flex-col gap-1"
        >
          <For each={filas()}>
            {(fila) => (
              <div class="flex flex-wrap gap-0.5">
                <For each={fila.slice(0, 60)}>
                  {(t) => (
                    <div
                      class="h-3 min-w-1 rounded-sm bg-foreground/45"
                      ref={styled(() => ({
                        width: `${(t / total()) * 100}%`,
                      }))}
                    />
                  )}
                </For>
                <Show when={fila.length > 60}>
                  <span class="type-caption text-muted-foreground">
                    y {fila.length - 60} más
                  </span>
                </Show>
              </div>
            )}
          </For>
        </div>
      </div>
    </div>
  );
}
