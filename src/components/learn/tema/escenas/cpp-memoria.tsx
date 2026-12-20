/** @jsxImportSource @solidjs/web */
import { styled } from "@ui/solid/style";
import { gsap } from "gsap";
import { For, Show, createEffect, createMemo } from "solid-js";
import type { JSX } from "@solidjs/web";
import {
  MAX_BYTES,
  curva,
  distribuir,
  type Rect,
} from "@lib/study/escenas/cpp-mapa";
import type {
  Caja,
  Fallo,
  FotoMemoria,
  Intervalos as Tramos,
} from "@lib/study/escenas/cpp-traza";
import { reducido } from "./comun";
import { LateralTraza, type Traza } from "./cpp-traza";

export function Mover(props: { x: number; y: number; children: JSX.Element }) {
  let el: SVGGElement | undefined;
  createEffect(
    () => [props.x, props.y] as const,
    ([x, y], antes) => {
      if (!el) return;
      if (reducido()) gsap.set(el, { x, y, opacity: 1 });
      else if (!antes) {
        gsap.set(el, { x, y });
        gsap.from(el, {
          opacity: 0,
          y: y - 12,
          duration: 0.35,
          ease: "power3.out",
        });
      } else gsap.to(el, { x, y, duration: 0.45, ease: "power2.inOut" });
    },
  );
  return <g ref={el}>{props.children}</g>;
}

const ESTADO: Record<Caja["estado"], string> = {
  "sin-construir": "sin construir",
  vivo: "vivo",
  destruido: "destruido",
  liberado: "devuelto",
};

export function CajaObjeto(props: { caja: Caja; w: number; h: number }) {
  const c = () => props.caja;
  const chica = () => props.w < 60;
  const largo = () => (c().tipo?.length ?? 0) * 6 > props.w - 18;
  const lectura = () =>
    c().estado === "vivo" && c().valor ? c().valor! : ESTADO[c().estado];
  return (
    <g>
      <rect
        width={props.w}
        height={props.h}
        rx="10"
        data-estado={c().estado}
        data-foco={c().foco ? "" : undefined}
        class="cpp-caja"
      />
      <Show when={c().estado === "destruido" || c().estado === "liberado"}>
        <line
          x1="8"
          y1={props.h - 8}
          x2={props.w - 8}
          y2="8"
          class="cpp-tachado"
        />
      </Show>
      <Show
        when={!chica()}
        fallback={
          <>
            <text
              x={props.w / 2}
              y="14"
              text-anchor="middle"
              class="fill-muted-foreground font-mono text-[10px]"
            >
              {c().nombre}
            </text>
            <text
              x={props.w / 2}
              y="33"
              text-anchor="middle"
              class="fill-current font-mono text-[15px] font-semibold"
            >
              {c().estado === "vivo"
                ? c().valor
                : c().estado === "sin-construir"
                  ? "·"
                  : "✕"}
            </text>
          </>
        }
      >
        <text
          x="10"
          y="20"
          class="fill-current font-mono text-[14px] font-semibold"
        >
          {c().nombre}
        </text>
        <text
          x="10"
          y="35"
          class="fill-muted-foreground font-mono text-[10px]"
          {...(largo()
            ? { textLength: props.w - 18, lengthAdjust: "spacingAndGlyphs" }
            : {})}
        >
          {c().tipo}
        </text>
        <text
          x="10"
          y="54"
          class="fill-current font-mono text-[12px]"
          {...(lectura().length * 7.3 > props.w - 18
            ? { textLength: props.w - 18, lengthAdjust: "spacingAndGlyphs" }
            : {})}
        >
          {lectura()}
        </text>
      </Show>
    </g>
  );
}

export function Bytes(props: { celdas: readonly Rect[]; total: number }) {
  return (
    <>
      <For each={props.celdas}>
        {(r) => (
          <g>
            <rect
              x={r.x}
              y={r.y}
              width={r.w}
              height={r.h}
              rx="4"
              class="cpp-byte"
            />
            <text
              x={r.x + r.w / 2}
              y={r.y + r.h / 2}
              text-anchor="middle"
              dominant-baseline="central"
              class="fill-muted-foreground font-mono text-[11px]"
            >
              ??
            </text>
          </g>
        )}
      </For>
      <Show when={props.total > MAX_BYTES}>
        <text
          x={props.celdas.at(-1)!.x + 4}
          y={props.celdas.at(-1)!.y + props.celdas.at(-1)!.h + 13}
          class="fill-muted-foreground font-mono text-[11px]"
        >
          +{props.total - MAX_BYTES} bytes más
        </text>
      </Show>
    </>
  );
}

export function Flecha(props: {
  a: Rect;
  b: Rect;
  angosto: boolean;
  colgante: boolean;
}) {
  const c = () => curva(props.a, props.b, props.angosto);
  return (
    <g data-colgante={props.colgante ? "" : undefined} class="cpp-flecha">
      <path d={c().d} />
      <g
        transform={`translate(${c().punta.x} ${c().punta.y}) rotate(${c().angulo})`}
      >
        <Show
          when={props.colgante}
          fallback={<polygon points="0,0 -9,-5 -9,5" class="cpp-punta" />}
        >
          <path d="M -9 -6 L 1 6 M -9 6 L 1 -6" />
        </Show>
      </g>
    </g>
  );
}

function Cabeza(props: { r: Rect; texto: string; apagado?: boolean }) {
  return (
    <text
      x={props.r.x + 10}
      y={props.r.y + 17}
      class={[
        "font-mono text-[12px]",
        props.apagado ? "fill-muted-foreground" : "fill-current",
      ]}
    >
      {props.texto}
    </text>
  );
}

const describir = (foto: FotoMemoria) => {
  const cajas = (l: readonly Caja[]) =>
    l.map((c) => `${c.nombre}: ${ESTADO[c.estado]}`).join(", ") || "vacío";
  const partes = foto.pila.map((m) => `Marco ${m.funcion}, ${cajas(m.cajas)}`);
  if (foto.estaticos.length) partes.push(`Estática, ${cajas(foto.estaticos)}`);
  for (const b of foto.monton)
    partes.push(
      `Bloque de ${b.etiqueta}${b.liberado ? ", devuelto" : ""}, ${cajas(b.cajas)}`,
    );
  const colgantes = foto.punteros.filter((p) => p.colgante).length;
  if (colgantes) partes.push(`${colgantes} colgante`);
  return partes.join(". ");
};

export function MapaMemoria(props: {
  foto: () => FotoMemoria;
  angosto: () => boolean;
  altoMin?: () => number;
}) {
  const mapa = createMemo(() => distribuir(props.foto(), props.angosto()));
  const cajas = createMemo(() => {
    const f = props.foto();
    const todas = [
      ...f.estaticos,
      ...f.pila.flatMap((m) => m.cajas),
      ...f.monton.flatMap((b) => b.cajas),
    ];
    return new Map(todas.map((c) => [c.id, c]));
  });
  const ids = createMemo(() => [...cajas().keys()]);
  const rect = (id: string) => mapa().cajas.get(id) ?? mapa().bloques.get(id);
  const excepcion = createMemo(() => {
    const e = props.foto().excepcion;
    const r = e && mapa().marcos.get(e.marco);
    return e && r
      ? { tipo: e.tipo, x: r.x + r.w - 150, y: r.y + 4 }
      : undefined;
  });
  return (
    <svg
      role="img"
      aria-label={describir(props.foto())}
      viewBox={`0 0 ${mapa().ancho} ${Math.max(mapa().alto, props.altoMin?.() ?? 0)}`}
      class="h-auto w-full text-foreground"
    >
      <For each={mapa().zonas}>
        {(z) => (
          <g>
            <rect
              x={z.rect.x}
              y={z.rect.y}
              width={z.rect.w}
              height={Math.max(
                z.rect.h,
                props.angosto() ? 0 : (props.altoMin?.() ?? 0),
              )}
              rx="14"
              class="cpp-zona"
            />
            <Cabeza r={z.rect} texto={z.titulo} apagado />
          </g>
        )}
      </For>
      <For each={props.foto().pila.map((m) => m.id)}>
        {(id) => {
          const m = () => props.foto().pila.find((x) => x.id === id);
          const r = () => mapa().marcos.get(id);
          return (
            <Show when={m() && r()}>
              <Mover x={r()!.x} y={r()!.y}>
                <rect
                  width={r()!.w}
                  height={r()!.h}
                  rx="10"
                  data-terminado={m()!.terminado ? "" : undefined}
                  data-lanzando={
                    props.foto().excepcion?.marco === id ? "" : undefined
                  }
                  class="cpp-marco"
                />
                <Cabeza
                  r={{ ...r()!, x: 0, y: 0 }}
                  texto={
                    m()!.terminado
                      ? `${m()!.funcion}, ya terminó`
                      : m()!.funcion
                  }
                  apagado={Boolean(m()!.terminado)}
                />
              </Mover>
            </Show>
          );
        }}
      </For>
      <For each={props.foto().monton.map((b) => b.id)}>
        {(id) => {
          const b = () => props.foto().monton.find((x) => x.id === id);
          const r = () => mapa().bloques.get(id);
          return (
            <Show when={b() && r()}>
              <Mover x={r()!.x} y={r()!.y}>
                <rect
                  width={r()!.w}
                  height={r()!.h}
                  rx="10"
                  data-liberado={b()!.liberado ? "" : undefined}
                  data-foco={b()!.foco ? "" : undefined}
                  class="cpp-bloque"
                />
                <Cabeza
                  r={{ ...r()!, x: 0, y: 0 }}
                  texto={
                    b()!.liberado
                      ? `${b()!.etiqueta}, devueltos`
                      : b()!.etiqueta
                  }
                  apagado={Boolean(b()!.liberado)}
                />
              </Mover>
              <Bytes
                celdas={mapa().bytes.get(id) ?? []}
                total={b()!.cajas.length ? 0 : b()!.bytes}
              />
            </Show>
          );
        }}
      </For>
      <For each={ids()}>
        {(id) => (
          <Show when={cajas().get(id) && mapa().cajas.get(id)}>
            <Mover x={mapa().cajas.get(id)!.x} y={mapa().cajas.get(id)!.y}>
              <CajaObjeto
                caja={cajas().get(id)!}
                w={mapa().cajas.get(id)!.w}
                h={mapa().cajas.get(id)!.h}
              />
            </Mover>
          </Show>
        )}
      </For>
      <For
        each={props
          .foto()
          .punteros.filter((p) => rect(p.desde) && rect(p.hacia))}
      >
        {(p) => (
          <Flecha
            a={rect(p.desde)!}
            b={rect(p.hacia)!}
            angosto={props.angosto()}
            colgante={p.colgante}
          />
        )}
      </For>
      <Show when={excepcion()} keyed>
        {(e) => (
          <Mover x={e.x} y={e.y}>
            <rect width="142" height="20" rx="10" class="cpp-excepcion" />
            <text
              x="71"
              y="14"
              text-anchor="middle"
              class="fill-current font-mono text-[11px]"
            >
              lanza {e.tipo}
            </text>
          </Mover>
        )}
      </Show>
    </svg>
  );
}

export const altoDe = (fotos: readonly FotoMemoria[], angosto: boolean) =>
  Math.max(...fotos.map((f) => distribuir(f, angosto).alto));

export function Consola(props: { lineas: () => readonly string[] }) {
  let lista: HTMLOListElement | undefined;
  createEffect(
    () => props.lineas(),
    () => {
      if (lista) lista.scrollTop = lista.scrollHeight;
    },
  );
  return (
    <ol
      ref={lista}
      tabindex="0"
      aria-label="Salida del programa"
      class="cpp-consola m-0 flex max-h-40 min-h-16 list-none flex-col overflow-y-auto rounded-2xl p-3 font-mono text-sm focus-ring"
    >
      <Show when={!props.lineas().length}>
        <li class="text-muted-foreground">Sin salida todavía</li>
      </Show>
      <For each={props.lineas()}>{(l) => <li>{l}</li>}</For>
    </ol>
  );
}

function Barra(props: {
  nombre: string;
  tramo?: { desde: number; hasta?: number } | undefined;
  reloj: number;
  total: number;
  dorada?: boolean;
}) {
  const inicio = () => (((props.tramo?.desde ?? 0) - 1) / props.total) * 100;
  const fin = () => ((props.tramo?.hasta ?? props.reloj) / props.total) * 100;
  const estado = () =>
    !props.tramo
      ? "aún no empieza"
      : props.tramo.hasta
        ? "terminó"
        : "en curso";
  return (
    <div class="flex items-center gap-3 type-caption">
      <span class="w-20 shrink-0 text-muted-foreground">{props.nombre}</span>
      <div class="progreso-pista relative h-3 flex-1 overflow-hidden rounded-full">
        <Show when={props.tramo}>
          <div
            class={[
              "absolute inset-y-0 rounded-full transition-[width] duration-300",
              props.dorada ? "bg-gold" : "bg-foreground/50",
            ]}
            ref={styled(() => ({
              left: `${inicio()}%`,
              width: `${fin() - inicio()}%`,
            }))}
          />
        </Show>
      </div>
      <span class="w-24 shrink-0 text-right">{estado()}</span>
    </div>
  );
}

export function BarrasDeVida(props: { intervalos: () => Tramos }) {
  const total = () => Math.max(6, props.intervalos().reloj);
  return (
    <div class="flex flex-col gap-1.5">
      <Barra
        nombre="memoria"
        tramo={props.intervalos().almacenamiento}
        reloj={props.intervalos().reloj}
        total={total()}
      />
      <Barra
        nombre="vida"
        tramo={props.intervalos().vida}
        reloj={props.intervalos().reloj}
        total={total()}
        dorada
      />
    </div>
  );
}

export function AvisoFallo(props: { fallo: () => Fallo | undefined }) {
  return (
    <Show when={props.fallo()} keyed>
      {(f) => (
        <p
          role="status"
          class="cpp-fallo m-0 flex flex-wrap items-baseline justify-between gap-x-3 rounded-2xl px-4 py-2 type-body-sm"
        >
          <span class="font-semibold">
            <span aria-hidden="true">✕ </span>
            {f.titulo}
          </span>
          <span class="font-mono text-xs">{f.norma}</span>
        </p>
      )}
    </Show>
  );
}

export function EscenaMemoria<F extends FotoMemoria>(props: {
  ref: (el: HTMLDivElement) => void;
  ancla: () => HTMLElement | undefined;
  etiqueta: string;
  traza: Traza<F>;
  codigo: () => readonly string[];
  alReiniciar?: () => void;
  children?: JSX.Element;
}) {
  const t = props.traza;
  const alto = createMemo(() =>
    altoDe(
      t.pasos().map((p) => p.foto),
      t.angosto(),
    ),
  );
  return (
    <div
      ref={props.ref}
      tabindex="0"
      role="group"
      aria-label={props.etiqueta}
      onKeyDown={t.teclas}
      class="escena vidrio not-prose flex flex-col gap-4 p-3 focus-ring sm:p-5"
    >
      <MapaMemoria
        foto={() => t.paso().foto}
        angosto={t.angosto}
        altoMin={alto}
      />
      <AvisoFallo fallo={() => t.paso().foto.fallo} />
      <Consola lineas={() => t.paso().foto.salida} />
      <Show when={props.children}>
        <div class="flex flex-col gap-3 border-t border-border pt-4">
          {props.children}
        </div>
      </Show>
      <LateralTraza
        ancla={props.ancla}
        traza={t}
        codigo={props.codigo}
        {...(props.alReiniciar && { alReiniciar: props.alReiniciar })}
      />
    </div>
  );
}
