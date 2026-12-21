/** @jsxImportSource @solidjs/web */
import { gsap } from "gsap";
import {
  For,
  Show,
  createEffect,
  createMemo,
  createSignal,
  onCleanup,
  onSettled,
  untrack,
  type Accessor,
} from "solid-js";
import {
  describir,
  plano,
  type AristaFoto,
  type FotoP,
  type NodoFoto,
  type Plano,
  type Punto,
  type RaizFoto,
} from "@lib/study/escenas/persistente-foto";
import { reducido } from "./comun";

type Posiciones = ReadonlyMap<number, Punto>;

const TRAZO: Record<AristaFoto["tono"], string> = {
  normal: "stroke-foreground/50",
  foco: "stroke-gold",
  tenue: "stroke-border",
};
const PUNTA: Record<AristaFoto["tono"], string> = {
  normal: "fill-foreground/50",
  foco: "fill-gold",
  tenue: "fill-border",
};

function Arista(props: {
  arista: Accessor<AristaFoto | undefined>;
  pos: Accessor<Posiciones>;
  plano: Accessor<Plano>;
  apagada: () => boolean;
}) {
  const puntos = () => {
    const e = props.arista();
    if (!e) return undefined;
    const de = props.pos().get(e.de);
    const a = props.pos().get(e.a);
    if (!de || !a) return undefined;
    const h = props.plano().h / 2;
    const y1 = de.y + h;
    const y2 = a.y - h - 1;
    const largo = Math.hypot(a.x - de.x, y2 - y1) || 1;
    return {
      x1: de.x,
      y1,
      x2: a.x,
      y2,
      ux: (a.x - de.x) / largo,
      uy: (y2 - y1) / largo,
    };
  };
  const tono = () =>
    props.apagada() ? "tenue" : (props.arista()?.tono ?? "normal");
  return (
    <Show when={puntos()}>
      {(p) => (
        <g class={props.apagada() ? "opacity-30" : ""}>
          <line
            x1={p().x1}
            y1={p().y1}
            x2={p().x2 - p().ux * 6}
            y2={p().y2 - p().uy * 6}
            stroke-width={tono() === "foco" ? 2.75 : 1.75}
            class={`transition-colors duration-200 ${TRAZO[tono()]}`}
          />
          <path
            d={`M${p().x2} ${p().y2}L${p().x2 - p().ux * 8 - p().uy * 4.5} ${p().y2 - p().uy * 8 + p().ux * 4.5}L${p().x2 - p().ux * 8 + p().uy * 4.5} ${p().y2 - p().uy * 8 - p().ux * 4.5}z`}
            class={`transition-colors duration-200 ${PUNTA[tono()]}`}
          />
        </g>
      )}
    </Show>
  );
}

function Caja(props: {
  nodo: Accessor<NodoFoto | undefined>;
  pos: Accessor<Punto | undefined>;
  plano: Accessor<Plano>;
  foto: Accessor<FotoP>;
  apagado: () => boolean;
  tocar?: ((n: NodoFoto) => void) | undefined;
  entra: boolean;
}) {
  let el: SVGGElement | undefined;
  onSettled(() => {
    if (!el || !props.entra || reducido()) return;
    gsap.from(el, { opacity: 0, duration: 0.45, ease: "power2.out" });
  });
  const n = () => props.nodo();
  const p = () => props.plano();
  const f = () => props.foto();
  const x = () => props.pos()?.x ?? 0;
  const y = () => props.pos()?.y ?? 0;
  const mal = () => n()?.tono === "mal";
  const cuerpo = () => (
    <g
      ref={el}
      class={[
        "transition-opacity duration-200",
        props.apagado() || n()?.tono === "tenue" ? "opacity-30" : "",
      ]}
    >
      <rect
        x={-p().w / 2}
        y={-p().h / 2}
        width={p().w}
        height={p().h}
        rx="10"
        stroke-width="1.5"
        data-foco={n()?.tono === "foco" ? "" : undefined}
        class={[
          "escena-cubeta transition-colors duration-200",
          mal() ? "fill-destructive/15! stroke-destructive!" : "",
        ]}
      />
      <text
        y={f().conValor ? -6 : 0}
        text-anchor="middle"
        dominant-baseline="central"
        class="fill-current font-mono text-[15px] font-semibold sm:text-[16px]"
      >
        {n()?.rotulo}
      </text>
      <Show when={f().conValor}>
        <text
          y={11}
          text-anchor="middle"
          dominant-baseline="central"
          class={[
            "font-mono text-[12px]",
            mal() ? "fill-destructive" : "fill-muted-foreground",
          ]}
        >
          {n()?.valor}
        </text>
      </Show>
      <Show when={f().conVersiones}>
        <text
          y={p().h / 2 + 13}
          text-anchor="middle"
          dominant-baseline="central"
          stroke-width="4"
          class={[
            "stroke-background font-mono text-[12px] [paint-order:stroke]",
            (n()?.versiones.length ?? 0) > 1
              ? "fill-foreground font-semibold"
              : "fill-muted-foreground",
          ]}
        >
          {(n()?.versiones ?? []).map((v) => v.replace(/^v/, "")).join("·")}
        </text>
      </Show>
      <Show when={f().conRc}>
        <g transform={`translate(${p().w / 2 - 2} ${-p().h / 2 + 2})`}>
          <circle
            r="10"
            stroke-width="1.5"
            class={[
              "fill-background",
              n()?.rc === 0 ? "stroke-destructive" : "stroke-foreground/50",
            ]}
          />
          <text
            text-anchor="middle"
            dominant-baseline="central"
            class={[
              "font-mono text-[12px] font-semibold",
              n()?.rc === 0 ? "fill-destructive" : "fill-foreground",
            ]}
          >
            {n()?.rc}
          </text>
        </g>
      </Show>
    </g>
  );
  return (
    <Show
      when={props.tocar}
      fallback={<g transform={`translate(${x()} ${y()})`}>{cuerpo()}</g>}
    >
      <g
        transform={`translate(${x()} ${y()})`}
        role="button"
        tabindex={0}
        aria-label={`Cuenta ${n()?.clave}, saldo ${n()?.valor}`}
        class="group cursor-pointer outline-none"
        onClick={() => {
          const v = n();
          if (v) props.tocar?.(v);
        }}
        onKeyDown={(e) => {
          const v = n();
          if (v && (e.key === "Enter" || e.key === " ")) {
            e.preventDefault();
            props.tocar?.(v);
          }
        }}
      >
        <rect
          x={-p().w / 2 - 4}
          y={-p().h / 2 - 4}
          width={p().w + 8}
          height={p().h + 8}
          rx="13"
          fill="transparent"
          stroke-width="2"
          class="stroke-transparent group-focus-visible:stroke-foreground"
        />
        {cuerpo()}
      </g>
    </Show>
  );
}

function Etiqueta(props: {
  raiz: RaizFoto;
  x: () => number;
  plano: Accessor<Plano>;
  elegida: () => boolean;
  y0: () => number;
  tocar?: ((etiqueta: string) => void) | undefined;
}) {
  const p = () => props.plano();
  const ancho = () => Math.max(p().tagW, props.raiz.etiqueta.length * 8.4 + 14);
  const tag = () => (
    <>
      <line
        x1={props.x()}
        x2={props.x()}
        y1={p().yTag + 14}
        y2={props.y0() - p().h / 2 - 1}
        stroke-width="2"
        class={
          props.raiz.tono === "foco" ? "stroke-gold" : "stroke-foreground/50"
        }
      />
      <rect
        x={props.x() - ancho() / 2}
        y={p().yTag - 14}
        width={ancho()}
        height={28}
        rx="14"
        stroke-width={props.elegida() ? 2.5 : 1.5}
        data-foco={props.raiz.tono === "foco" ? "" : undefined}
        class={["escena-cubeta", props.elegida() ? "stroke-foreground!" : ""]}
      />
      <text
        x={props.x()}
        y={p().yTag}
        text-anchor="middle"
        dominant-baseline="central"
        class="fill-current font-mono text-[13px] font-semibold"
      >
        {props.raiz.etiqueta}
      </text>
    </>
  );
  return (
    <Show when={props.tocar} fallback={<g>{tag()}</g>}>
      <g
        role="button"
        tabindex={0}
        aria-pressed={props.elegida() ? "true" : "false"}
        aria-label={`Ver solo ${props.raiz.etiqueta}`}
        class="group cursor-pointer outline-none"
        onClick={() => props.tocar?.(props.raiz.etiqueta)}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            props.tocar?.(props.raiz.etiqueta);
          }
        }}
      >
        <rect
          x={props.x() - ancho() / 2 - 2}
          y={p().yTag - 16}
          width={ancho() + 4}
          height={44}
          rx="16"
          fill="transparent"
          stroke-width="2"
          class="stroke-transparent group-focus-visible:stroke-foreground"
        />
        {tag()}
      </g>
    </Show>
  );
}

function Marca(props: {
  id: Accessor<number | undefined>;
  meta: Accessor<Plano>;
}) {
  let el: SVGGElement | undefined;
  let visto = false;
  const donde = () => {
    const id = props.id();
    return id === undefined ? undefined : props.meta().pos.get(id);
  };
  createEffect(
    () => donde(),
    (d) => {
      if (!el || !d) {
        visto = false;
        return;
      }
      if (!visto || reducido()) gsap.set(el, { x: d.x, y: d.y });
      else
        gsap.to(el, {
          x: d.x,
          y: d.y,
          duration: 0.5,
          ease: "power2.inOut",
          overwrite: true,
        });
      visto = true;
    },
  );
  const p = () => props.meta();
  return (
    <g ref={el} aria-hidden="true" class={donde() ? "" : "invisible"}>
      <rect
        x={-p().w / 2 - 6}
        y={-p().h / 2 - 6}
        width={p().w + 12}
        height={p().h + 12}
        rx="14"
        fill="none"
        stroke-width="3"
        class="stroke-gold"
      />
    </g>
  );
}

export function Arbol(props: {
  foto: Accessor<FotoP>;
  angosto: Accessor<boolean>;
  verVersiones?: boolean;
  tocarEtiqueta?: ((etiqueta: string) => void) | undefined;
  tocarNodo?: ((n: NodoFoto) => void) | undefined;
}) {
  const f = () => props.foto();
  const meta = createMemo(() => plano(f(), props.angosto()));
  const [pos, setPos] = createSignal<Posiciones>(meta().pos);
  const [listo, setListo] = createSignal(false);
  const [vista, setVista] = createSignal<string>();
  let vuelo: gsap.core.Tween | undefined;
  let ancho = meta().ancho;

  createEffect(
    () => meta(),
    (m) => {
      const antes = untrack(pos);
      const foto = untrack(f);
      vuelo?.kill();
      if (m.ancho !== ancho) {
        ancho = m.ancho;
        return void setPos(m.pos);
      }
      const origen = new Map<number, Punto>();
      for (const [id, destino] of m.pos) {
        const copia = foto.nodos.find((n) => n.id === id)?.copiaDe;
        origen.set(
          id,
          antes.get(id) ??
            (copia !== null && copia !== undefined
              ? (antes.get(copia) ?? destino)
              : { x: destino.x, y: destino.y - 26 }),
        );
      }
      const quietas = [...m.pos].every(([id, d]) => {
        const o = origen.get(id)!;
        return o.x === d.x && o.y === d.y;
      });
      if (quietas || reducido()) return void setPos(m.pos);
      setPos(origen);
      const t = { v: 0 };
      vuelo = gsap.to(t, {
        v: 1,
        duration: 0.55,
        ease: "power2.inOut",
        onUpdate: () =>
          setPos(
            new Map(
              [...m.pos].map(([id, d]) => {
                const o = origen.get(id)!;
                return [
                  id,
                  {
                    x: o.x + (d.x - o.x) * t.v,
                    y: o.y + (d.y - o.y) * t.v,
                  },
                ];
              }),
            ),
          ),
      });
    },
  );
  createEffect(
    () => f(),
    (v) => {
      const elegida = untrack(vista);
      if (elegida && !v.raices.some((r) => r.etiqueta === elegida))
        setVista(undefined);
    },
  );
  onSettled(() => {
    setListo(true);
  });
  onCleanup(() => vuelo?.kill());

  const nodos = createMemo(() => new Map(f().nodos.map((n) => [n.id, n])));
  const ids = createMemo(() => [...nodos().keys()]);
  const idArista = (e: AristaFoto) => `${e.de}-${e.a}`;
  const aristas = createMemo(
    () => new Map(f().aristas.map((e) => [idArista(e), e])),
  );
  const idsAristas = createMemo(() => [...aristas().keys()]);
  const claveRaiz = (r: RaizFoto) => `${r.etiqueta}`;
  const raices = createMemo(() =>
    f().raices.map((r) => ({ ...r, id: claveRaiz(r) })),
  );
  const fuera = (id: number) => {
    const v = vista();
    return v !== undefined && !nodos().get(id)?.versiones.includes(v);
  };
  const xTag = (r: RaizFoto) => {
    const mismos = f().raices.filter((o) => o.nodo === r.nodo);
    const k = mismos.findIndex((o) => o.etiqueta === r.etiqueta);
    return (
      (pos().get(r.nodo)?.x ?? 0) +
      (k - (mismos.length - 1) / 2) * (meta().tagW + 4)
    );
  };
  const elegir = (e: string) => {
    if (props.tocarEtiqueta) props.tocarEtiqueta(e);
    if (props.verVersiones) setVista(vista() === e ? undefined : e);
  };
  const tocable = () => props.verVersiones || props.tocarEtiqueta;

  return (
    <svg
      role={tocable() || props.tocarNodo ? "group" : "img"}
      aria-label={describir(f())}
      viewBox={`0 0 ${meta().ancho} ${meta().alto}`}
      class="my-auto h-auto w-full overflow-visible text-foreground"
    >
      <For each={idsAristas()}>
        {(id) => (
          <Arista
            arista={() => aristas().get(id)}
            pos={pos}
            plano={meta}
            apagada={() => {
              const e = aristas().get(id);
              return e ? fuera(e.de) || fuera(e.a) : false;
            }}
          />
        )}
      </For>
      <For each={raices()}>
        {(r) => (
          <Etiqueta
            raiz={r}
            x={() => xTag(r)}
            y0={() => pos().get(r.nodo)?.y ?? 0}
            plano={meta}
            elegida={() => vista() === r.etiqueta}
            tocar={tocable() ? elegir : undefined}
          />
        )}
      </For>
      <For each={ids()}>
        {(id) => (
          <Caja
            nodo={() => nodos().get(id)}
            pos={() => pos().get(id)}
            plano={meta}
            foto={f}
            apagado={() => fuera(id)}
            tocar={props.tocarNodo}
            entra={listo()}
          />
        )}
      </For>
      <Marca id={() => f().marca} meta={meta} />
    </svg>
  );
}
