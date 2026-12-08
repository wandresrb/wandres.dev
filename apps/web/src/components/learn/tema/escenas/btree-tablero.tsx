/** @jsxImportSource solid-js */
import { gsap } from "gsap";
import {
  For,
  Show,
  createEffect,
  createMemo,
  on,
  onCleanup,
  onMount,
  type Accessor,
} from "solid-js";
import type {
  BloqueFoto,
  ClaveFoto,
  FotoB,
  Tono,
} from "@lib/study/escenas/b-tree-foto";
import { describirArbol } from "@lib/study/escenas/b-tree-foto";
import { reducido } from "./comun";

const DURA = 0.55;

export interface Punto {
  x: number;
  y: number;
}

interface Caja extends Punto {
  w: number;
}

export interface Plano {
  ancho: number;
  alto: number;
  celda: number;
  hueco: number;
  h: number;
  angosto: boolean;
  caja: Map<number, Caja>;
  clave: Map<string, Punto>;
  vacias: Map<number, number[]>;
}

const llenas = (b: BloqueFoto) => b.claves.length;
const libres = (b: BloqueFoto) => Math.max(0, b.capacidad - b.claves.length);

function trazar(f: FotoB, angosto: boolean): Plano {
  const ancho = angosto ? 340 : 760;
  const hojas = f.bloques.filter((b) => !b.hijos.length);
  const sep = angosto ? 7 : 16;
  const base = angosto ? 30 : 58;
  const baseHueco = angosto ? 12 : 44;
  const margen = 10;
  const pide = hojas.reduce(
    (s, b) => s + llenas(b) * base + libres(b) * baseHueco + margen,
    (hojas.length - 1) * sep,
  );
  const escala = Math.min(1, (ancho - 8) / Math.max(1, pide));
  const celda = base * escala;
  const hueco = baseHueco * escala;
  const h = angosto ? 42 : 62;
  const fila = (angosto ? 84 : 118) + (f.bloques.some((b) => b.rotulo) ? 8 : 0);
  const tope = 22;
  const anchoDe = (b: BloqueFoto) =>
    llenas(b) * celda + libres(b) * hueco + margen * escala;
  const total =
    hojas.reduce((s, b) => s + anchoDe(b), 0) +
    (hojas.length - 1) * sep * escala;
  let x = (ancho - total) / 2;
  const porId = new Map(f.bloques.map((b) => [b.id, b]));
  const caja = new Map<number, Caja>();
  const ir = (b: BloqueFoto): number => {
    const y = tope + b.nivel * fila;
    const w = anchoDe(b);
    let centro: number;
    if (!b.hijos.length) {
      centro = x + w / 2;
      x += w + sep * escala;
    } else {
      const cs = b.hijos.map((id) => ir(porId.get(id)!));
      centro = (cs[0]! + cs.at(-1)!) / 2;
    }
    const izq = Math.max(2, Math.min(ancho - w - 2, centro - w / 2));
    caja.set(b.id, { x: izq, y, w });
    return centro;
  };
  ir(porId.get(f.raiz)!);
  const clave = new Map<string, Punto>();
  const vacias = new Map<number, number[]>();
  for (const b of f.bloques) {
    const c = caja.get(b.id)!;
    const pad = (margen * escala) / 2;
    b.claves.forEach((k, i) =>
      clave.set(k.id, { x: c.x + pad + i * celda, y: c.y + 5 }),
    );
    vacias.set(
      b.id,
      Array.from(
        { length: libres(b) },
        (_, i) => pad + b.claves.length * celda + i * hueco,
      ),
    );
  }
  return {
    ancho,
    alto: tope + (f.niveles - 1) * fila + h + 8,
    celda,
    hueco,
    h,
    angosto,
    caja,
    clave,
    vacias,
  };
}

const COLOR_BLOQUE: Record<Tono, string> = {
  normal: "",
  foco: "",
  leido: "stroke-foreground!",
  tenue: "opacity-40",
  mal: "fill-destructive/15! stroke-destructive!",
};

function mover(el: Element | undefined, x: number, y: number) {
  if (!el) return;
  gsap.killTweensOf(el, "x,y");
  if (reducido()) gsap.set(el, { x, y });
  else gsap.to(el, { x, y, duration: DURA, ease: "power2.inOut" });
}

function usarGolpe(tocar: (() => void) | undefined) {
  return tocar
    ? {
        role: "button" as const,
        tabindex: 0,
        onClick: () => tocar(),
        onKeyDown: (e: KeyboardEvent) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            tocar();
          }
        },
      }
    : {};
}

function Bloque(props: {
  id: number;
  foto: Accessor<FotoB>;
  plano: Accessor<Plano>;
  tocar?: ((id: number) => void) | undefined;
}) {
  let g: SVGGElement | undefined;
  let marco: SVGRectElement | undefined;
  const b = createMemo(() =>
    props.foto().bloques.find((x) => x.id === props.id),
  );
  const caja = () => props.plano().caja.get(props.id);
  const nueva = caja();
  onMount(() => {
    if (!g || !nueva) return;
    gsap.set(g, { x: nueva.x, y: nueva.y });
    if (!reducido())
      gsap.from(g, { opacity: 0, duration: 0.3, clearProps: "opacity" });
  });
  createEffect(
    on(
      () => caja(),
      (c) => {
        if (!c) return;
        mover(g, c.x, c.y);
        if (marco) {
          gsap.killTweensOf(marco);
          if (reducido()) gsap.set(marco, { attr: { width: c.w } });
          else
            gsap.to(marco, {
              attr: { width: c.w },
              duration: DURA,
              ease: "power2.inOut",
            });
        }
      },
      { defer: true },
    ),
  );
  onCleanup(() => {
    if (g) gsap.killTweensOf(g);
    if (marco) gsap.killTweensOf(marco);
  });
  const tono = () => b()?.tono ?? "normal";
  const puedeTocar = () =>
    b()?.elegible && props.tocar ? () => props.tocar?.(props.id) : undefined;
  return (
    <g
      ref={g}
      {...usarGolpe(puedeTocar())}
      aria-label={
        b()?.elegible
          ? `Bloque con ${
              b()
                ?.claves.map((c) => c.valor)
                .join(", ") || "sitio libre"
            }`
          : undefined
      }
      class={b()?.elegible ? "cursor-pointer focus-ring" : ""}
    >
      <rect
        ref={marco}
        x={0}
        y={0}
        width={nueva?.w ?? 0}
        height={props.plano().h}
        rx={8}
        stroke-width={b()?.actual ? 2.5 : 1.25}
        data-foco={tono() === "foco" ? "" : undefined}
        data-elegible={b()?.elegible ? "" : undefined}
        class={`escena-cubeta transition-colors duration-200 ${COLOR_BLOQUE[tono()]}`}
      />
      <For each={props.plano().vacias.get(props.id) ?? []}>
        {(x) => (
          <rect
            x={x + 1.5}
            y={7}
            width={Math.max(4, props.plano().hueco - 3)}
            height={props.plano().h - 14}
            rx={3}
            stroke-dasharray="2 3"
            class="fill-none stroke-muted-foreground/60"
          />
        )}
      </For>
      <Show when={b()?.rotulo}>
        <text
          x={(caja()?.w ?? 0) / 2}
          y={-6}
          text-anchor="middle"
          class="fill-muted-foreground font-mono text-[11.5px]"
        >
          {b()?.rotulo}
        </text>
      </Show>
    </g>
  );
}

function Clave(props: {
  id: string;
  foto: Accessor<FotoB>;
  plano: Accessor<Plano>;
  tocar?: ((valor: number) => void) | undefined;
}) {
  let g: SVGGElement | undefined;
  const k = createMemo<ClaveFoto | undefined>(() => {
    for (const b of props.foto().bloques) {
      const c = b.claves.find((x) => x.id === props.id);
      if (c) return c;
    }
    return undefined;
  });
  const pos = () => props.plano().clave.get(props.id);
  const inicio = pos();
  onMount(() => {
    if (!g || !inicio) return;
    gsap.set(g, { x: inicio.x, y: inicio.y });
    if (!reducido())
      gsap.from(g, { opacity: 0, duration: 0.35, clearProps: "opacity" });
  });
  createEffect(
    on(
      () => pos(),
      (p) => p && mover(g, p.x, p.y),
      { defer: true },
    ),
  );
  onCleanup(() => {
    if (g) gsap.killTweensOf(g);
  });
  const tono = () => k()?.tono ?? "normal";
  const puedeTocar = () =>
    k()?.elegible && props.tocar
      ? () => {
          const v = k()?.valor;
          if (v !== undefined) props.tocar?.(v);
        }
      : undefined;
  return (
    <Show when={k()} keyed={false}>
      <g
        ref={g}
        {...usarGolpe(puedeTocar())}
        aria-label={k()?.elegible ? `Clave ${k()?.valor}` : undefined}
        class={
          k()?.elegible ? "cursor-pointer focus-ring" : "pointer-events-none"
        }
      >
        <rect
          x={1.5}
          y={0}
          width={props.plano().celda - 3}
          height={props.plano().h - 10}
          rx={5}
          data-foco={tono() === "foco" ? "" : undefined}
          data-elegible={k()?.elegible ? "" : undefined}
          class={`escena-cubeta transition-colors duration-200 ${
            tono() === "foco" || k()?.elegible ? "" : "stroke-foreground/25!"
          }`}
        />
        <text
          x={props.plano().celda / 2}
          y={(props.plano().h - 10) / 2}
          text-anchor="middle"
          dominant-baseline="central"
          class={`pointer-events-none fill-foreground font-mono font-semibold ${
            props.plano().celda < 22
              ? "text-[11.5px]"
              : props.plano().angosto
                ? "text-[13px]"
                : "text-[20px]"
          }`}
        >
          {k()?.valor}
        </text>
      </g>
    </Show>
  );
}

interface LineaFoto {
  id: string;
  de: number;
  a: number;
  i: number;
}

function Enlace(props: {
  linea: LineaFoto;
  foto: Accessor<FotoB>;
  plano: Accessor<Plano>;
}) {
  let el: SVGLineElement | undefined;
  const destino = () => {
    const g = props.plano();
    const p = g.caja.get(props.linea.de);
    const c = g.caja.get(props.linea.a);
    if (!p || !c) return undefined;
    const b = props.foto().bloques.find((x) => x.id === props.linea.de);
    const n = b?.hijos.length ?? 1;
    return {
      x1: p.x + (p.w * (props.linea.i + 0.5)) / n,
      y1: p.y + g.h,
      x2: c.x + c.w / 2,
      y2: c.y,
    };
  };
  const inicio = destino();
  onMount(() => {
    if (el && !reducido())
      gsap.from(el, { opacity: 0, duration: 0.35, clearProps: "opacity" });
  });
  createEffect(
    on(
      destino,
      (d) => {
        if (!el || !d) return;
        gsap.killTweensOf(el);
        if (reducido()) gsap.set(el, { attr: d });
        else gsap.to(el, { attr: d, duration: DURA, ease: "power2.inOut" });
      },
      { defer: true },
    ),
  );
  onCleanup(() => {
    if (el) gsap.killTweensOf(el);
  });
  const leido = () => {
    const f = props.foto().bloques;
    const b = f.find((x) => x.id === props.linea.a);
    const p = f.find((x) => x.id === props.linea.de);
    return (
      (b?.tono === "foco" || b?.tono === "leido") &&
      (p?.tono === "foco" || p?.tono === "leido")
    );
  };
  return (
    <line
      ref={el}
      x1={inicio?.x1}
      y1={inicio?.y1}
      x2={inicio?.x2}
      y2={inicio?.y2}
      stroke-width={leido() ? 2.5 : 1.5}
      class={`transition-colors duration-200 ${leido() ? "stroke-gold" : "stroke-muted-foreground/60"}`}
    />
  );
}

function Flechas(props: { foto: Accessor<FotoB>; plano: Accessor<Plano> }) {
  const pares = () => {
    const g = props.plano();
    const f = props.foto();
    return f.bloques
      .filter((b) => b.siguiente != null && g.caja.has(b.siguiente))
      .map((b) => {
        const de = g.caja.get(b.id)!;
        const a = g.caja.get(b.siguiente!)!;
        const otro = f.bloques.find((x) => x.id === b.siguiente);
        const activo =
          (b.tono === "foco" || b.tono === "leido") &&
          (otro?.tono === "foco" || otro?.tono === "leido");
        return {
          id: b.id,
          x1: de.x + de.w,
          x2: a.x,
          y: de.y + g.h / 2,
          activo,
        };
      });
  };
  return (
    <For each={pares()}>
      {(p) => (
        <g>
          <line
            x1={p.x1}
            x2={p.x2}
            y1={p.y}
            y2={p.y}
            stroke-width={2}
            class={p.activo ? "stroke-gold" : "stroke-muted-foreground"}
          />
          <path
            d={`M${p.x2} ${p.y}l-5 -3.5v7z`}
            class={p.activo ? "fill-gold" : "fill-muted-foreground"}
          />
        </g>
      )}
    </For>
  );
}

export function TableroB(props: {
  foto: Accessor<FotoB>;
  angosto: Accessor<boolean>;
  tocarBloque?: ((id: number) => void) | undefined;
  tocarClave?: ((valor: number) => void) | undefined;
}) {
  const plano = createMemo(() => trazar(props.foto(), props.angosto()));
  const bloques = createMemo(() => props.foto().bloques.map((b) => b.id));
  const claves = createMemo(
    () => props.foto().bloques.flatMap((b) => b.claves.map((c) => c.id)),
    undefined,
    { equals: (a, b) => a.join() === b.join() },
  );
  const lineas = createMemo(
    () =>
      props.foto().bloques.flatMap((b) => b.hijos.map((a) => `${b.id}-${a}`)),
    undefined,
    { equals: (a, b) => a.join() === b.join() },
  );
  const lineaDe = (id: string): LineaFoto => {
    const [de, a] = id.split("-").map(Number) as [number, number];
    const b = props.foto().bloques.find((x) => x.id === de);
    return { id, de, a, i: b ? b.hijos.indexOf(a) : 0 };
  };
  return (
    <svg
      role="img"
      aria-label={describirArbol(props.foto())}
      viewBox={`0 0 ${plano().ancho} ${plano().alto}`}
      class="mx-auto my-auto block h-auto w-full max-w-full"
    >
      <For each={lineas()}>
        {(id) => <Enlace linea={lineaDe(id)} foto={props.foto} plano={plano} />}
      </For>
      <For each={bloques()}>
        {(id) => (
          <Bloque
            id={id}
            foto={props.foto}
            plano={plano}
            tocar={props.tocarBloque}
          />
        )}
      </For>
      <Show when={props.foto().enlazada}>
        <Flechas foto={props.foto} plano={plano} />
      </Show>
      <For each={claves()}>
        {(id) => (
          <Clave
            id={id}
            foto={props.foto}
            plano={plano}
            tocar={props.tocarClave}
          />
        )}
      </For>
    </svg>
  );
}
