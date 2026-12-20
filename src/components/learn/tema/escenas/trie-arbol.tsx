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
} from "solid-js";
import type { Foto, Id, NodoFoto } from "@lib/study/escenas/tries";
import { reducido } from "./comun";

const ANCHO = 760;
const ANGOSTO = 340;
const DURA = 0.55;

export interface VistaArbol {
  foto?: Foto | undefined;
  cursor?: Id | undefined;
  camino?: readonly Id[] | undefined;
  condena?: readonly Id[] | undefined;
  sub?: Id | undefined;
  verCuenta?: boolean | undefined;
}

export interface Escala {
  filas: number;
  unidades: number;
  letras: number;
}

const unidad = (tramo: string) =>
  tramo.length <= 1 ? 1 : 0.5 + tramo.length * 0.32;

const hojasDe = (f: Foto) => {
  const conHijos = new Set(f.nodos.map((n) => n.padre));
  return f.nodos.filter((n) => !conHijos.has(n.id)).length;
};

function largoDe(f: Foto) {
  const hasta = new Map<Id, number>();
  let mayor = 0;
  for (const n of f.nodos) {
    const u = (n.padre === null ? 0 : hasta.get(n.padre)!) + unidad(n.tramo);
    hasta.set(n.id, u);
    mayor = Math.max(mayor, u);
  }
  return mayor;
}

export function escalaDe(fotos: readonly Foto[]): Escala {
  return {
    filas: Math.max(1, ...fotos.map(hojasDe)),
    unidades: Math.max(1, ...fotos.map(largoDe)),
    letras: Math.max(
      1,
      ...fotos.flatMap((f) => f.nodos.map((n) => etiqueta(n).length)),
    ),
  };
}

function etiqueta(n: NodoFoto) {
  if (!n.fin) return "";
  return n.dato ? `${n.palabra || "·"}* → ${n.dato}` : n.palabra;
}

export function usarAngosto(raiz: () => HTMLElement | undefined) {
  const [angosto, setAngosto] = createSignal(false);
  onSettled(() => {
    const el = raiz();
    if (!el) return;
    const medir = () => setAngosto(el.clientWidth < 620);
    medir();
    const observador = new ResizeObserver(medir);
    observador.observe(el);
    return () => observador.disconnect();
  });
  return angosto;
}

interface Punto {
  x: number;
  y: number;
}

interface Trazo {
  ancho: number;
  alto: number;
  R: number;
  rotulos: boolean;
  pos: Map<Id, Punto>;
}

function trazar(
  foto: Foto,
  e: Escala,
  angosto: boolean,
  quiereRotulos: boolean,
  bajo: boolean,
): Trazo {
  const ancho = angosto ? ANGOSTO : ANCHO;
  const izq = angosto ? 16 : 22;
  const tope = angosto ? 62 : 128;
  const conRotulo = (ancho - izq - e.letras * 8.6 - 14) / e.unidades;
  const rotulos = quiereRotulos && conRotulo >= 36;
  const der = rotulos ? e.letras * 8.6 + 14 : 16;
  const paso = Math.min(tope, (ancho - izq - der) / e.unidades);
  const R = paso < 34 ? 7 : angosto ? 11 : 15;
  const fila = bajo
    ? 50
    : angosto
      ? Math.max(50, Math.min(76, 220 / e.filas))
      : Math.max(66, Math.min(112, 340 / e.filas));
  const alto = Math.max(bajo ? 130 : angosto ? 130 : 190, e.filas * fila + 40);

  const hijos = new Map<Id, NodoFoto[]>();
  for (const n of foto.nodos)
    if (n.padre !== null)
      hijos.set(n.padre, [...(hijos.get(n.padre) ?? []), n]);
  const pos = new Map<Id, Punto>();
  const hojas = hojasDe(foto);
  const y0 = (alto - hojas * fila) / 2 + fila / 2 + 4;
  let hoja = 0;
  const ir = (n: NodoFoto, x: number): number => {
    const h = hijos.get(n.id) ?? [];
    const ys = h.map((c) => ir(c, x + unidad(c.tramo) * paso));
    const y = ys.length ? (ys[0]! + ys.at(-1)!) / 2 : y0 + fila * hoja++;
    pos.set(n.id, { x, y });
    return y;
  };
  ir(foto.nodos[0]!, izq);
  return { ancho, alto, R, rotulos, pos };
}

interface Estado extends Punto {
  o: number;
}

const curva = (a: Punto, b: Punto) => {
  const m = (a.x + b.x) / 2;
  return `M${a.x} ${a.y}C${m} ${a.y} ${m} ${b.y} ${b.x} ${b.y}`;
};

export function Arbol(props: {
  vista: () => VistaArbol;
  foto: () => Foto;
  escala: () => Escala;
  angosto: () => boolean;
  rotulos?: boolean;
  bajo?: boolean;
  tocar?: ((id: Id) => void) | undefined;
  etiqueta: string;
}) {
  const trazo = createMemo(() =>
    trazar(
      props.foto(),
      props.escala(),
      props.angosto(),
      props.rotulos ?? true,
      props.bajo ?? false,
    ),
  );
  const ultimos = new Map<Id, NodoFoto>(
    props.foto().nodos.map((n) => [n.id, n]),
  );
  const actual = new Map<Id, Estado>();
  for (const [id, p] of trazo().pos) actual.set(id, { ...p, o: 1 });
  const cursor: Estado = { x: 0, y: 0, o: 0 };
  const inicioCursor = trazo().pos.get(props.vista().cursor ?? -1);
  if (inicioCursor) Object.assign(cursor, inicioCursor, { o: 1 });

  const [ids, setIds] = createSignal<Id[]>([...actual.keys()]);
  const grupos = new Map<Id, SVGGElement>();
  const lineas = new Map<Id, SVGPathElement>();
  const letras = new Map<Id, SVGGElement>();
  let aro: SVGCircleElement | undefined;
  let tween: gsap.core.Tween | undefined;
  let anchoVisto = trazo().ancho;

  const padreDe = (id: Id) => {
    const p = ultimos.get(id)?.padre ?? null;
    return p === null ? undefined : actual.get(p);
  };
  const trasl = (p: Punto | undefined) =>
    p ? `translate(${p.x} ${p.y})` : undefined;
  const medio = (a: Punto, b: Punto) => ({
    x: (a.x + b.x) / 2,
    y: (a.y + b.y) / 2,
  });

  const pintar = () => {
    for (const [id, e] of actual) {
      const g = grupos.get(id);
      if (g) {
        g.setAttribute("transform", trasl(e)!);
        g.setAttribute("opacity", String(e.o));
      }
      const a = padreDe(id);
      const l = lineas.get(id);
      const t = letras.get(id);
      if (!a) continue;
      if (l) {
        l.setAttribute("d", curva(a, e));
        l.setAttribute("opacity", String(e.o));
      }
      if (t) {
        t.setAttribute("transform", trasl(medio(a, e))!);
        t.setAttribute("opacity", String(e.o));
      }
    }
    if (aro) {
      aro.setAttribute("transform", trasl(cursor)!);
      aro.setAttribute("opacity", String(cursor.o));
    }
  };

  const mover = () => {
    const t = trazo();
    const destino = new Map<Id, Estado>();
    for (const n of props.foto().nodos) ultimos.set(n.id, n);
    for (const [id, p] of t.pos) {
      destino.set(id, { ...p, o: 1 });
      if (!actual.has(id)) {
        const padre = ultimos.get(id)?.padre;
        const nace =
          (padre !== null && padre !== undefined && actual.get(padre)) ||
          (padre !== null && padre !== undefined && t.pos.get(padre)) ||
          p;
        actual.set(id, { x: nace.x, y: nace.y, o: 0 });
      }
    }
    for (const id of actual.keys()) {
      if (destino.has(id)) continue;
      let padre = ultimos.get(id)?.padre ?? null;
      while (padre !== null && !t.pos.has(padre))
        padre = ultimos.get(padre)?.padre ?? null;
      const p = padre === null ? actual.get(id)! : t.pos.get(padre)!;
      destino.set(id, { x: p.x, y: p.y, o: 0 });
    }
    setIds([...actual.keys()]);
    const desde = new Map<Id, Estado>();
    for (const [id, e] of actual) desde.set(id, { ...e });
    const c0 = { ...cursor };
    const meta = t.pos.get(props.vista().cursor ?? -1);
    const c1 = meta ? { ...meta, o: 1 } : { ...cursor, o: 0 };
    if (c0.o === 0) Object.assign(c0, c1, { o: 0 });

    const final = () => {
      for (const id of [...actual.keys()])
        if (!t.pos.has(id)) actual.delete(id);
      setIds([...actual.keys()]);
    };
    const avance = { v: 0 };
    const aplicar = () => {
      const v = avance.v;
      for (const [id, a] of desde) {
        const b = destino.get(id)!;
        const e = actual.get(id)!;
        e.x = a.x + (b.x - a.x) * v;
        e.y = a.y + (b.y - a.y) * v;
        e.o = a.o + (b.o - a.o) * v;
      }
      cursor.x = c0.x + (c1.x - c0.x) * v;
      cursor.y = c0.y + (c1.y - c0.y) * v;
      cursor.o = c0.o + (c1.o - c0.o) * v;
      pintar();
    };
    tween?.kill();
    const salto = t.ancho !== anchoVisto;
    anchoVisto = t.ancho;
    if (reducido() || salto) {
      avance.v = 1;
      queueMicrotask(() => {
        aplicar();
        final();
      });
      return;
    }
    tween = gsap.to(avance, {
      v: 1,
      duration: DURA,
      ease: "power2.inOut",
      onUpdate: aplicar,
      onComplete: final,
    });
  };

  createEffect(
    () => [trazo(), props.vista().cursor] as const,
    () => mover(),
    { defer: true },
  );
  onCleanup(() => tween?.kill());

  const nodo = (id: Id) =>
    createMemo<NodoFoto | undefined>(
      (antes) =>
        props.foto().nodos.find((n) => n.id === id) ?? antes ?? ultimos.get(id),
    );

  const camino = createMemo(() => new Set(props.vista().camino ?? []));
  const condena = createMemo(() => new Set(props.vista().condena ?? []));
  const dentro = createMemo(() => {
    const sub = props.vista().sub;
    if (sub === undefined) return undefined;
    const s = new Set<Id>([sub]);
    for (const n of props.foto().nodos)
      if (n.padre !== null && s.has(n.padre)) s.add(n.id);
    return s;
  });
  const apagado = (id: Id) => {
    const d = dentro();
    return d !== undefined && !d.has(id) && !camino().has(id);
  };
  const inicial = (id: Id) => actual.get(id);
  const inicialDe = (id: Id) => {
    const a = padreDe(id);
    const b = inicial(id);
    return a && b ? { a, b } : undefined;
  };

  return (
    <svg
      role="group"
      aria-label={props.etiqueta}
      viewBox={`0 0 ${trazo().ancho} ${trazo().alto}`}
      class="h-auto w-full text-foreground"
    >
      <g fill="none">
        <For each={ids()}>
          {(id) => {
            const p = inicialDe(id);
            if (!p) return null;
            const tono = () =>
              condena().has(id)
                ? "stroke-destructive"
                : props.vista().cursor === id && camino().has(id)
                  ? "stroke-gold"
                  : camino().has(id)
                    ? "stroke-foreground"
                    : "stroke-muted-foreground/45";
            return (
              <path
                ref={(el) => {
                  lineas.set(id, el);
                  onCleanup(() => lineas.delete(id));
                }}
                d={curva(p.a, p.b)}
                opacity={p.b.o}
                stroke-width={camino().has(id) ? 2.5 : 1.5}
                stroke-dasharray={condena().has(id) ? "5 4" : undefined}
                class={[
                  "transition-colors duration-200",
                  tono(),
                  apagado(id) ? "opacity-30" : "",
                ]}
              />
            );
          }}
        </For>
      </g>
      <For each={ids()}>
        {(id) => {
          const n = nodo(id);
          const p = inicialDe(id);
          if (!p) return null;
          const texto = () => n()?.tramo ?? "";
          const ancho = () =>
            Math.max(
              trazo().R < 8 ? 15 : 24,
              texto().length * (trazo().R > 11 ? 9.6 : 8.6) + 8,
            );
          const alto = () => (trazo().R < 8 ? 16 : trazo().R > 11 ? 26 : 22);
          const ahora = () => props.vista().cursor === id && camino().has(id);
          return (
            <g
              ref={(el) => {
                letras.set(id, el);
                onCleanup(() => letras.delete(id));
              }}
              transform={trasl(medio(p.a, p.b))}
              opacity={p.b.o}
            >
              <g class={apagado(id) ? "opacity-30" : ""}>
                <rect
                  x={-ancho() / 2}
                  y={-alto() / 2}
                  width={ancho()}
                  height={alto()}
                  rx="6"
                  class="fill-background"
                />
                <rect
                  x={-ancho() / 2}
                  y={-alto() / 2}
                  width={ancho()}
                  height={alto()}
                  rx="6"
                  stroke-width={camino().has(id) ? 1.75 : 1}
                  class={[
                    "transition-colors duration-200",
                    condena().has(id)
                      ? "fill-destructive/15 stroke-destructive"
                      : ahora()
                        ? "fill-gold/25 stroke-gold"
                        : camino().has(id)
                          ? "fill-foreground/10 stroke-foreground"
                          : "fill-transparent stroke-muted-foreground/40",
                  ]}
                />
                <text
                  text-anchor="middle"
                  dominant-baseline="central"
                  class={[
                    "fill-foreground font-mono font-semibold",
                    trazo().R < 8
                      ? "text-[12px]"
                      : trazo().R > 11
                        ? "text-[16px]"
                        : "text-[14px]",
                  ]}
                >
                  {texto()}
                </text>
              </g>
            </g>
          );
        }}
      </For>
      <For each={ids()}>
        {(id) => {
          const n = nodo(id);
          const R = () => trazo().R;
          const raiz = () => n()?.padre === null;
          const fin = () => Boolean(n()?.fin);
          const hoja = () => !props.foto().nodos.some((m) => m.padre === id);
          const tocar = () => props.tocar;
          const elegir = () => tocar()?.(id);
          const rotulo = () => (n() ? etiqueta(n()!) : "");
          return (
            <g
              ref={(el) => {
                grupos.set(id, el);
                onCleanup(() => grupos.delete(id));
              }}
              transform={trasl(inicial(id))}
              opacity={inicial(id)?.o}
            >
              <g
                role={tocar() ? "button" : undefined}
                tabindex={tocar() ? 0 : undefined}
                aria-label={
                  tocar() ? `Nodo ${n()?.palabra || "raíz"}` : undefined
                }
                onClick={elegir}
                onKeyDown={(e) => {
                  if (tocar() && (e.key === "Enter" || e.key === " ")) {
                    e.preventDefault();
                    elegir();
                  }
                }}
                class={[
                  "transition-opacity duration-300",
                  tocar() ? "cursor-pointer focus-ring" : "",
                  apagado(id) ? "opacity-30" : "",
                ]}
              >
                <Show when={tocar()}>
                  <rect
                    x="-22"
                    y="-22"
                    width="44"
                    height="44"
                    fill="transparent"
                  />
                </Show>
                <circle r={R()} class="fill-background" />
                <circle
                  r={R()}
                  stroke-width="1.5"
                  data-elegible={tocar() ? "" : undefined}
                  class={[
                    "transition-colors duration-200",
                    condena().has(id)
                      ? "fill-destructive/20 stroke-destructive"
                      : fin()
                        ? "fill-foreground stroke-foreground"
                        : "escena-cubeta",
                  ]}
                  stroke-dasharray={condena().has(id) ? "4 3" : undefined}
                />
                <Show when={fin() && !condena().has(id)}>
                  <circle
                    r={R() + 3.5}
                    fill="none"
                    stroke-width="1.5"
                    class="stroke-foreground"
                  />
                  <path
                    d={`M${-R() * 0.45} 0L${-R() * 0.1} ${R() * 0.38}L${R() * 0.5} ${-R() * 0.38}`}
                    fill="none"
                    stroke-width="2"
                    stroke-linecap="round"
                    stroke-linejoin="round"
                    class="stroke-background"
                  />
                </Show>
                <Show when={raiz()}>
                  <text
                    y={-R() - 8}
                    text-anchor="middle"
                    class="fill-muted-foreground text-[12px]"
                  >
                    raíz
                  </text>
                </Show>
                <Show when={props.vista().verCuenta && !raiz()}>
                  <text
                    y={R() + 15}
                    text-anchor="middle"
                    class="fill-muted-foreground font-mono text-[12px] font-semibold"
                  >
                    {n()?.cuenta}
                  </text>
                </Show>
                <Show when={trazo().rotulos && rotulo()}>
                  <text
                    x={hoja() ? R() + 9 : 0}
                    y={hoja() ? 0 : -R() - 9}
                    text-anchor={hoja() ? "start" : "middle"}
                    dominant-baseline={hoja() ? "central" : undefined}
                    class="fill-foreground font-mono text-[14px] font-semibold"
                  >
                    {rotulo()}
                  </text>
                </Show>
              </g>
            </g>
          );
        }}
      </For>
      <circle
        ref={aro}
        r={trazo().R + 7}
        transform={trasl(cursor)}
        opacity={cursor.o}
        fill="none"
        stroke-width="2.5"
        class="stroke-gold"
      />
    </svg>
  );
}
