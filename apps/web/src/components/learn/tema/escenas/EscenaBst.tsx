/** @jsxImportSource solid-js */
import { gsap } from "gsap";
import {
  For,
  Show,
  batch,
  createEffect,
  createMemo,
  createSignal,
  on,
  onCleanup,
  onMount,
} from "solid-js";
import {
  CODIGO,
  alturaDe,
  arbolLibre,
  claves as clavesDe,
  contorno,
  enOrdenDe,
  guionDe,
  leerClave,
  type Banda,
  type Bst,
  type Capitulo as CapituloGuion,
  type Errores,
  type Foto,
  type Id,
  type Lado,
  type NodoFoto,
  type Paso,
} from "@lib/study/escenas/arbol-busqueda";
import { BOTON, Lateral, PRINCIPAL, reducido } from "./comun";
import { Decir, Retos, usarRecorrido } from "./ed-recorrido";

export type Capitulo = CapituloGuion | "libre";

const ANCHO = 760;
const ANGOSTO = 340;
const MUEVE = 0.6;
const CHIP_ALTO = 30;
const MAX_CLAVES = 12;

interface Punto {
  x: number;
  y: number;
}

interface Geo {
  ancho: number;
  alto: number;
  paso: number;
  R: number;
  dy: number;
  rectaY: number;
  slot: (clave: number) => number;
  valor: (v: number) => number;
  destinos: ReadonlyMap<Id, Punto>;
  profundidad: (prof: number) => number;
}

function geometria(
  foto: Foto,
  universo: readonly number[],
  angosto: boolean,
  alturaMax: number,
): Geo {
  const ancho = angosto ? ANGOSTO : ANCHO;
  const margen = angosto ? 20 : 36;
  const n = universo.length;
  const paso = Math.min(
    angosto ? 50 : 84,
    (ancho - 2 * margen) / Math.max(1, n - 1),
  );
  const x0 = (ancho - paso * Math.max(0, n - 1)) / 2;
  const slot = (c: number) => x0 + universo.indexOf(c) * paso;
  const R = Math.max(13, Math.min(angosto ? 19 : 23, paso * 0.45));
  const dy = Math.min(angosto ? 58 : 68, Math.max(30, 320 / alturaMax));
  const techo = R + 30;
  const rectaY = techo + alturaMax * dy + R + 40;
  const profundidad = (prof: number) => techo + prof * dy;

  const valor = (v: number) => {
    const k = universo.findIndex((c) => c >= v);
    if (k < 0) return slot(universo.at(-1)!) + paso / 2;
    if (universo[k] === v) return slot(v);
    if (k === 0) return slot(universo[0]!) - paso / 2;
    const [a, b] = [universo[k - 1]!, universo[k]!];
    return slot(a) + ((v - a) / (b - a)) * paso;
  };

  const destinos = new Map<Id, Punto>();
  const presentes = clavesDe(foto);
  enOrdenDe(foto)
    .filter((m) => !m.fantasma)
    .forEach((m, k) => {
      destinos.set(m.id, {
        x: slot(presentes[k] ?? m.clave),
        y: profundidad(m.prof),
      });
    });
  for (const m of foto.nodos)
    if (m.fantasma || m.perdido)
      destinos.set(m.id, { x: slot(m.clave), y: profundidad(m.prof) });

  return {
    ancho,
    alto: rectaY + 42,
    paso,
    R,
    dy,
    rectaY,
    slot,
    valor,
    destinos,
    profundidad,
  };
}

function padres(foto: Foto) {
  const out = new Map<Id, Id>();
  for (const n of foto.nodos) {
    if (n.izq !== null) out.set(n.izq, n.id);
    if (n.der !== null) out.set(n.der, n.id);
  }
  return out;
}

function huecos(foto: Foto, g: Geo) {
  const orden = enOrdenDe(foto).filter((n) => !n.fantasma);
  const x = (n?: NodoFoto) => (n ? g.destinos.get(n.id)!.x : undefined);
  const out: { padre: Id; lado: Lado; x: number; y: number; clave: number }[] =
    [];
  orden.forEach((n, k) => {
    const y = g.destinos.get(n.id)!.y + g.dy;
    const aqui = x(n)!;
    if (n.izq === null)
      out.push({
        padre: n.id,
        lado: "izq",
        clave: n.clave,
        x: (aqui + (x(orden[k - 1]) ?? aqui - g.paso * 1.2)) / 2,
        y,
      });
    if (n.der === null)
      out.push({
        padre: n.id,
        lado: "der",
        clave: n.clave,
        x: (aqui + (x(orden[k + 1]) ?? aqui + g.paso * 1.2)) / 2,
        y,
      });
  });
  return out;
}

function NodoVista(props: {
  nodo: () => NodoFoto | undefined;
  grupo: (el: SVGGElement) => void;
  R: () => number;
  foco: () => boolean;
  apagado: () => boolean;
  malo: () => boolean;
  elegible: () => boolean;
  etiqueta: () => string;
  tocar: () => void;
}) {
  let el: SVGGElement | undefined;
  const n = createMemo<NodoFoto | undefined>((prev) => props.nodo() ?? prev);
  const hay = () => Boolean(props.nodo());
  createEffect(
    on(hay, (ahora, antes) => {
      if (!el) return;
      gsap.killTweensOf(el);
      if (antes === undefined || reducido())
        return void gsap.set(el, { opacity: ahora ? 1 : 0, scale: 1 });
      if (ahora)
        gsap.fromTo(
          el,
          { opacity: 0, scale: 0.5, transformOrigin: "50% 50%" },
          { opacity: 1, scale: 1, duration: 0.4, ease: "back.out(1.6)" },
        );
      else gsap.to(el, { opacity: 0, duration: 0.35 });
    }),
  );
  onCleanup(() => el && gsap.killTweensOf(el));
  const roto = () => Boolean(n()?.perdido) || props.malo();
  const punteado = () => Boolean(n()?.perdido || n()?.fantasma);
  const texto = () => String(n()?.clave ?? "");
  return (
    <g ref={props.grupo}>
      <g
        ref={el}
        opacity="0"
        role={props.elegible() ? "button" : undefined}
        tabindex={props.elegible() ? 0 : undefined}
        aria-label={props.elegible() ? props.etiqueta() : undefined}
        onClick={() => props.elegible() && props.tocar()}
        onKeyDown={(e) => {
          if (props.elegible() && (e.key === "Enter" || e.key === " ")) {
            e.preventDefault();
            props.tocar();
          }
        }}
        class={props.elegible() ? "cursor-pointer focus-ring" : undefined}
      >
        <g
          class={`transition-opacity duration-300 ${
            props.apagado() || n()?.fantasma ? "opacity-35" : ""
          }`}
        >
          <rect x="-22" y="-22" width="44" height="44" fill="transparent" />
          <circle r={props.R()} class="fill-background" />
          <circle
            r={props.R()}
            stroke-width={roto() || props.foco() ? 2 : 1.5}
            stroke-dasharray={punteado() ? "4 3" : undefined}
            data-foco={props.foco() && !roto() ? "" : undefined}
            data-elegible={props.elegible() ? "" : undefined}
            class={`escena-cubeta transition-colors duration-200 ${
              roto() ? "fill-destructive/15 stroke-destructive" : ""
            }`}
          />
          <text
            text-anchor="middle"
            dominant-baseline="central"
            class={`fill-foreground font-mono font-semibold ${
              props.R() < 16 ? "text-[12px]" : "text-[15px]"
            }`}
          >
            {texto()}
          </text>
        </g>
      </g>
    </g>
  );
}

function Ficha(props: {
  clave: number;
  destino: () => number | undefined;
  y: () => number;
  ancho: () => number;
  origen: () => Punto | undefined;
  foco: () => boolean;
  apagada: () => boolean;
  mal: () => boolean;
}) {
  let el: SVGGElement | undefined;
  let visto = false;
  createEffect(
    on(
      () => [props.destino(), props.y()] as const,
      ([x, y]) => {
        if (!el) return;
        gsap.killTweensOf(el);
        if (x === undefined) {
          visto = false;
          if (reducido()) gsap.set(el, { opacity: 0 });
          else gsap.to(el, { opacity: 0, duration: 0.3 });
          return;
        }
        if (reducido()) return void gsap.set(el, { x, y, opacity: 1 });
        if (!visto) {
          visto = true;
          const o = props.origen();
          if (o)
            gsap.fromTo(
              el,
              { x: o.x, y: o.y, opacity: 1 },
              { x, y, duration: MUEVE, ease: "power2.inOut" },
            );
          else gsap.set(el, { x, y, opacity: 1 });
          return;
        }
        gsap.to(el, {
          x,
          y,
          opacity: 1,
          duration: MUEVE,
          ease: "power2.inOut",
        });
      },
    ),
  );
  onCleanup(() => el && gsap.killTweensOf(el));
  return (
    <g ref={el} opacity="0">
      <g
        class={`transition-opacity duration-300 ${
          props.apagada() ? "opacity-30" : ""
        }`}
      >
        <rect
          x={-props.ancho() / 2}
          y={-CHIP_ALTO / 2}
          width={props.ancho()}
          height={CHIP_ALTO}
          rx="8"
          class="fill-background"
        />
        <rect
          x={-props.ancho() / 2}
          y={-CHIP_ALTO / 2}
          width={props.ancho()}
          height={CHIP_ALTO}
          rx="8"
          stroke-width="1.5"
          data-foco={props.foco() && !props.mal() ? "" : undefined}
          class={`escena-cubeta transition-colors duration-200 ${
            props.mal() ? "fill-destructive/20 stroke-destructive" : ""
          }`}
        />
        <text
          text-anchor="middle"
          dominant-baseline="central"
          class={`fill-foreground font-mono font-semibold ${
            props.ancho() < 26 ? "text-[12px]" : "text-[14px]"
          }`}
        >
          {props.clave}
        </text>
      </g>
    </g>
  );
}

function Columna(props: {
  caja: () => { x: number; y: number; w: number; h: number } | undefined;
  neutra: () => boolean;
}) {
  let el: SVGRectElement | undefined;
  createEffect(
    on(props.caja, (c, antes) => {
      if (!el) return;
      gsap.killTweensOf(el);
      if (!c) return void gsap.to(el, { opacity: 0, duration: 0.25 });
      const attr = { x: c.x, y: c.y, width: c.w, height: c.h };
      if (!antes || reducido()) gsap.set(el, { attr, opacity: 1 });
      else
        gsap.to(el, {
          attr,
          opacity: 1,
          duration: MUEVE,
          ease: "power2.inOut",
        });
    }),
  );
  onCleanup(() => el && gsap.killTweensOf(el));
  return (
    <rect
      ref={el}
      opacity="0"
      rx="12"
      stroke-dasharray="4 4"
      class={
        props.neutra()
          ? "fill-foreground/5 stroke-border"
          : "fill-gold/12 stroke-gold/50"
      }
    />
  );
}

function Viajero(props: {
  clave: () => number | undefined;
  destino: () => Punto | undefined;
}) {
  let el: SVGGElement | undefined;
  const ultimo = createMemo<number | undefined>(
    (prev) => props.clave() ?? prev,
  );
  createEffect(
    on(props.destino, (d, antes) => {
      if (!el) return;
      gsap.killTweensOf(el);
      if (!d) return void gsap.set(el, { opacity: 0 });
      if (!antes || reducido()) gsap.set(el, { x: d.x, y: d.y, opacity: 1 });
      else
        gsap.to(el, {
          x: d.x,
          y: d.y,
          opacity: 1,
          duration: 0.45,
          ease: "power2.inOut",
        });
    }),
  );
  onCleanup(() => el && gsap.killTweensOf(el));
  return (
    <g ref={el} opacity="0">
      <rect
        x="-17"
        y="-12"
        width="34"
        height="24"
        rx="12"
        class="fill-foreground"
      />
      <text
        text-anchor="middle"
        dominant-baseline="central"
        class="fill-background font-mono text-[13px] font-semibold"
      >
        {ultimo()}
      </text>
    </g>
  );
}

function Contorno(props: {
  puntos: () => readonly Punto[];
  indice: () => number | undefined;
}) {
  let punto: SVGCircleElement | undefined;
  let rastro: SVGPathElement | undefined;
  const v = { d: 0 };
  const largos = createMemo(() => {
    const out = [0];
    props.puntos().forEach((p, k, t) => {
      if (k === 0) return;
      const q = t[k - 1]!;
      out.push(out[k - 1]! + Math.hypot(p.x - q.x, p.y - q.y));
    });
    return out;
  });
  const camino = () =>
    props
      .puntos()
      .map((p, k) => `${k ? "L" : "M"}${p.x} ${p.y}`)
      .join(" ");
  const pintar = () => {
    const t = props.puntos();
    const l = largos();
    let k = 1;
    while (k < l.length - 1 && l[k]! < v.d) k++;
    const [a, b] = [t[k - 1], t[k]];
    if (!a || !b || !punto || !rastro) return;
    const u = (v.d - l[k - 1]!) / Math.max(1, l[k]! - l[k - 1]!);
    punto.setAttribute("cx", String(a.x + (b.x - a.x) * u));
    punto.setAttribute("cy", String(a.y + (b.y - a.y) * u));
    rastro.setAttribute("stroke-dasharray", `${v.d} ${l.at(-1)! + 1}`);
  };
  createEffect(
    on(
      () => [props.indice(), largos()] as const,
      ([i, l], antes) => {
        if (i === undefined) return;
        const d = l[i] ?? 0;
        gsap.killTweensOf(v);
        if (reducido() || antes?.[0] === undefined) {
          v.d = d;
          return pintar();
        }
        gsap.to(v, { d, duration: 0.7, ease: "sine.inOut", onUpdate: pintar });
      },
    ),
  );
  onCleanup(() => gsap.killTweensOf(v));
  return (
    <g opacity={props.indice() === undefined ? 0 : 1}>
      <path
        d={camino()}
        fill="none"
        stroke-width="1.5"
        stroke-dasharray="2 5"
        class="stroke-muted-foreground"
      />
      <path
        ref={rastro}
        d={camino()}
        fill="none"
        stroke-width="2.5"
        stroke-linecap="round"
        class="stroke-gold"
      />
      <circle ref={punto} r="6.5" class="fill-gold stroke-background" />
    </g>
  );
}

function Recuerdo(props: { titulo: string; foto: Foto; ancho: number }) {
  const w = 132;
  const h = 72;
  const orden = enOrdenDe(props.foto);
  const alto = Math.max(1, alturaDe(props.foto));
  const pos = (n: NodoFoto) => ({
    x: 8 + (orden.indexOf(n) * (w - 16)) / Math.max(1, orden.length - 1),
    y: 26 + (n.prof * (h - 28)) / alto,
  });
  const nodos = props.foto.nodos;
  return (
    <g transform={`translate(${props.ancho - w - 2} 2)`} aria-hidden="true">
      <text
        x={w / 2}
        y="10"
        text-anchor="middle"
        class="fill-muted-foreground text-[12px]"
      >
        {props.titulo}
      </text>
      <For each={nodos}>
        {(n) => (
          <For each={[n.izq, n.der].filter((id) => id !== null)}>
            {(id) => {
              const hijo = nodos.find((m) => m.id === id)!;
              return (
                <line
                  x1={pos(n).x}
                  y1={pos(n).y}
                  x2={pos(hijo).x}
                  y2={pos(hijo).y}
                  class="stroke-muted-foreground"
                />
              );
            }}
          </For>
        )}
      </For>
      <For each={nodos}>
        {(n) => (
          <circle
            cx={pos(n).x}
            cy={pos(n).y}
            r="5"
            class="fill-muted-foreground"
          />
        )}
      </For>
    </g>
  );
}

function Estacion(props: { nombre: string; valor: string; activa?: boolean }) {
  return (
    <div
      data-activa={props.activa ? "" : undefined}
      class="escena-estacion flex min-w-18 flex-auto flex-col gap-0.5 rounded-2xl px-2.5 py-1.5 sm:px-3.5"
    >
      <span class="type-caption text-muted-foreground">{props.nombre}</span>
      <span class="font-mono text-sm font-semibold sm:text-base">
        {props.valor}
      </span>
    </div>
  );
}

const INTERRUPTORES: Partial<
  Record<Capitulo, readonly { clave: keyof Errores; texto: string }[]>
> = {
  error: [
    {
      clave: "hijoDerecho",
      texto: "Subir el hijo derecho en lugar del sucesor (el error)",
    },
    {
      clave: "olvidarHijo",
      texto: "Olvidar enganchar al hijo del sucesor (el otro error)",
    },
  ],
  libre: [
    {
      clave: "hijoDerecho",
      texto: "Al borrar con dos hijos, subir el hijo derecho",
    },
    {
      clave: "olvidarHijo",
      texto: "Al borrar con dos hijos, olvidar al hijo del sucesor",
    },
  ],
};

const RETOS = [
  { id: "alto", texto: "Haz que el árbol tenga altura 6 con 7 claves." },
  { id: "bajo", texto: "Con 7 claves, déjalo en altura 2." },
  { id: "dos", texto: "Borra un nodo con dos hijos." },
  { id: "hueco", texto: "Busca una clave que no esté y mira dónde iría." },
  { id: "roto", texto: "Con un error activo, desordena la recta." },
  {
    id: "perder",
    texto: "Con la recta rota, busca una clave que está y no la encuentres.",
  },
] as const;

const CAMPO =
  "min-h-11 w-full rounded-xl border border-(--glass-border) bg-(--glass) px-3 font-mono text-foreground focus-ring";

export default function EscenaBst(props: { capitulo: Capitulo }) {
  const libre = props.capitulo === "libre";
  const [errores, setErrores] = createSignal<Errores>({});
  let bst: Bst;
  const armar = (): readonly Paso[] => {
    const g =
      props.capitulo === "libre"
        ? arbolLibre(errores())
        : guionDe(props.capitulo, errores());
    bst = g.bst;
    return g.pasos;
  };

  let raiz: HTMLDivElement | undefined;
  const [angosto, setAngosto] = createSignal(false);
  const [entrada, setEntrada] = createSignal("");
  const [aviso, setAviso] = createSignal("");
  const [logrados, setLogrados] = createSignal<ReadonlySet<string>>(new Set());

  const r = usarRecorrido<Paso>({
    raiz: () => raiz,
    inicial: armar,
    libre,
    tiempo: libre ? 1100 : 1500,
  });

  const vista = () =>
    r.espera() ? (r.pasos()[r.i() - 1] ?? r.paso()) : r.paso();
  const foto = () => vista().foto;

  const fotos = () => (libre ? [foto()] : r.pasos().map((p) => p.foto));
  const universo = createMemo(() => {
    const c = new Set<number>();
    for (const f of fotos()) for (const n of f.nodos) c.add(n.clave);
    if (!libre)
      for (const p of r.pasos()) for (const k of p.salida ?? []) c.add(k);
    return [...c].sort((a, b) => a - b);
  });
  const alturaMax = createMemo(() =>
    Math.max(
      libre ? 3 : 2,
      ...fotos().flatMap((f) => f.nodos.map((n) => n.prof)),
    ),
  );
  const geo = createMemo(() =>
    geometria(foto(), universo(), angosto(), alturaMax()),
  );

  const ids = createMemo(() => [
    ...new Set(r.pasos().flatMap((p) => p.foto.nodos.map((n) => n.id))),
  ]);
  const todasClaves = createMemo(() => [
    ...new Set(
      r
        .pasos()
        .flatMap((p) => [
          ...p.foto.nodos.map((n) => n.clave),
          ...(p.salida ?? []),
        ]),
    ),
  ]);
  const nodoDe = (id: Id) => foto().nodos.find((n) => n.id === id);
  const padreDe = createMemo(() => padres(foto()));

  const secuencia = createMemo(
    () =>
      vista().salida ??
      enOrdenDe(foto())
        .filter((n) => !n.fantasma)
        .map((n) => n.clave),
  );
  const ordenada = createMemo(() =>
    secuencia().every((c, k, s) => k === 0 || s[k - 1]! < c),
  );
  const slotChip = createMemo(() => {
    const out = new Map<number, number>();
    const g = geo();
    const s = secuencia();
    if (ordenada()) for (const c of s) out.set(c, g.slot(c));
    else {
      const base = [...new Set([...clavesDe(foto()), ...s])].sort(
        (a, b) => a - b,
      );
      s.forEach((c, k) => out.set(c, g.slot(base[k]!)));
    }
    return out;
  });
  const fueraDeOrden = createMemo(() => {
    const out = new Set<number>();
    if (vista().salida || vista().sinAviso) return out;
    secuencia().forEach((c, k, s) => {
      if (k > 0 && s[k - 1]! > c) out.add(c);
    });
    return out;
  });
  const clavesFuera = createMemo(() => {
    const out = new Set<number>();
    for (const id of vista().fuera ?? []) {
      const n = nodoDe(id);
      if (n) out.add(n.clave);
    }
    return out;
  });

  const pos = new Map<Id, Punto>();
  const anclas = new Map<Id, Punto>();
  const grupos = new Map<Id, SVGGElement>();
  const aristas = new Map<Id, SVGLineElement>();
  const plomadas = new Map<Id, SVGLineElement>();
  let linea: gsap.core.Timeline | undefined;
  let presentes = new Set<Id>();

  const pintar = () => {
    const y2 = geo().rectaY - CHIP_ALTO / 2;
    for (const [id, p] of pos) {
      grupos.get(id)?.setAttribute("transform", `translate(${p.x} ${p.y})`);
      const a = anclas.get(id);
      const l = aristas.get(id);
      if (a && l) {
        l.setAttribute("x1", String(a.x));
        l.setAttribute("y1", String(a.y));
        l.setAttribute("x2", String(p.x));
        l.setAttribute("y2", String(p.y));
      }
      const c = plomadas.get(id);
      if (c) {
        c.setAttribute("x1", String(p.x));
        c.setAttribute("x2", String(p.x));
        c.setAttribute("y1", String(p.y));
        c.setAttribute("y2", String(y2));
      }
    }
  };

  createEffect(
    on(
      () => [geo(), padreDe()] as const,
      ([g, pa]) => {
        linea?.kill();
        const t = reducido() ? undefined : gsap.timeline({ onUpdate: pintar });
        const mover = (p: Punto, d: Punto) => {
          if (t) t.to(p, { ...d, duration: MUEVE, ease: "power2.inOut" }, 0);
          else Object.assign(p, d);
        };
        const nuevos = new Set(g.destinos.keys());
        for (const [id, d] of g.destinos) {
          const p = pos.get(id);
          if (!p || !presentes.has(id)) {
            const inicio =
              vista().subir && !p ? { x: d.x, y: g.rectaY } : { ...d };
            pos.set(id, inicio);
            if (vista().subir) mover(pos.get(id)!, d);
          } else mover(p, d);
        }
        for (const [id, d] of g.destinos) {
          const padre = pa.get(id);
          const meta = (padre !== undefined && g.destinos.get(padre)) || d;
          const a = anclas.get(id);
          if (!a || !presentes.has(id)) {
            const desde =
              (padre !== undefined && pos.get(padre)) || pos.get(id)!;
            anclas.set(id, { ...desde });
            mover(anclas.get(id)!, meta);
          } else mover(a, meta);
        }
        presentes = nuevos;
        linea = t;
        pintar();
      },
    ),
  );
  onCleanup(() => linea?.kill());

  const columna = (b: Banda | undefined) => {
    if (!b) return undefined;
    const g = geo();
    const izq =
      b.min === null
        ? 4
        : b.incluye
          ? g.valor(b.min)
          : g.valor(b.min) + g.paso / 2;
    const der =
      b.max === null
        ? g.ancho - 4
        : b.incluye
          ? g.valor(b.max)
          : g.valor(b.max) - g.paso / 2;
    const arriba =
      b.desde === undefined || b.desde === null
        ? g.rectaY - CHIP_ALTO / 2 - 8
        : (g.destinos.get(b.desde)?.y ?? g.rectaY) - g.R - 8;
    const x = Math.min(izq, der);
    return {
      x,
      y: arriba,
      w: Math.max(6, Math.abs(der - izq)),
      h: g.rectaY + CHIP_ALTO / 2 + 8 - arriba,
    };
  };

  const espacios = createMemo(() => huecos(foto(), geo()));
  const huecoActivo = () => {
    const h = vista().hueco;
    return h
      ? espacios().find((e) => e.padre === h.padre && e.lado === h.lado)
      : undefined;
  };
  const toca = (s: "nodo" | "hueco") =>
    Boolean(r.espera()) && r.paso().predice?.sobre === s;
  const tocaHueco = () => toca("hueco");
  const tocaNodo = () => toca("nodo");

  const viajero = () => {
    const v = vista();
    if (v.viajero === undefined) return undefined;
    const g = geo();
    const d =
      huecoActivo() ??
      (v.foco === undefined ? undefined : g.destinos.get(v.foco));
    if (!d) return undefined;
    return {
      x: Math.max(18, Math.min(g.ancho - 18, d.x + g.R + 12)),
      y: d.y - g.R - 8,
    };
  };

  const puntosContorno = createMemo(() => {
    const g = geo();
    if (vista().tour === undefined) return [];
    const m = g.R + 7;
    return contorno(foto()).map(({ id, lado }) => {
      const d = g.destinos.get(id)!;
      if (lado === "izq") return { x: d.x - m, y: d.y };
      if (lado === "der") return { x: d.x + m, y: d.y };
      return { x: d.x, y: d.y + m };
    });
  });

  const lograr = (...hechos: string[]) => {
    const nuevos = hechos.filter((id) => !logrados().has(id));
    if (nuevos.length) setLogrados(new Set([...logrados(), ...nuevos]));
  };
  const operar = (hizo: string, f: (x: number) => readonly Paso[]) => {
    const x = leerClave(entrada());
    if (x === undefined) return setAviso("Escribe un entero de 0 a 99.");
    if (
      hizo === "insertar" &&
      bst.n >= MAX_CLAVES &&
      !bst.enOrdenClaves().includes(x)
    )
      return setAviso(`Caben ${MAX_CLAVES} claves: borra alguna antes.`);
    setAviso("");
    setEntrada("");
    const nuevos = f(x);
    r.agregar(nuevos);
    if (bst.n === 7 && bst.altura() === 6) lograr("alto");
    if (bst.n === 7 && bst.altura() === 2) lograr("bajo");
    if (nuevos.some((p) => p.caso === 2)) lograr("dos");
    if (hizo === "buscar" && nuevos.at(-1)?.hueco && !nuevos.at(-1)?.perdida)
      lograr("hueco");
    if (!bst.ordenada()) lograr("roto");
    if (nuevos.some((p) => p.perdida)) lograr("perder");
  };
  const reiniciar = () => batch(() => r.poner(armar()));
  const cambiarError = (clave: keyof Errores, activo: boolean) => {
    const e = libre
      ? { ...errores(), [clave]: activo }
      : activo
        ? { [clave]: true }
        : {};
    setErrores(e);
    if (libre) bst.errores = e;
    else reiniciar();
  };

  onMount(() => {
    if (!raiz) return;
    const medir = () => setAngosto(raiz!.clientWidth < 620);
    medir();
    const observador = new ResizeObserver(medir);
    observador.observe(raiz);
    onCleanup(() => observador.disconnect());
  });

  const lineas = () => {
    const p = r.paso();
    const codigo = CODIGO[p.bloque];
    const activa =
      r.espera() || !p.linea
        ? -1
        : codigo.findIndex((l: string) => l.includes(p.linea!));
    return codigo.map((texto: string, k: number) => ({
      texto,
      activa: k === activa,
    }));
  };

  const hayCuentas = createMemo(() => r.pasos().some((p) => p.cuentas));
  const nombres = () => (vista().cuentas ?? []).map((c) => c.nombre);
  const cuenta = (nombre: string) =>
    vista().cuentas?.find((c) => c.nombre === nombre);

  const resumen = () => {
    const f = foto();
    const nombre = (id: Id | null) =>
      f.nodos.find((n) => n.id === id)?.clave ?? "nada";
    const nodos = f.nodos
      .map((n) =>
        n.perdido
          ? `${n.clave} perdido`
          : `${n.clave}: izquierdo ${nombre(n.izq)}, derecho ${nombre(n.der)}`,
      )
      .join("; ");
    return `Árbol${f.raiz === null ? " vacío" : ` con raíz ${nombre(f.raiz)}`}. ${nodos}. En la recta: ${secuencia().join(", ") || "nada"}.`;
  };

  const ultimo = () => r.i() === r.pasos().length - 1;
  const interruptores = INTERRUPTORES[props.capitulo] ?? [];
  const rotulos = () => vista().bandas?.some((b) => b.incluye) ?? false;
  const chipAncho = () => Math.min(38, geo().paso - 4);

  return (
    <div
      ref={raiz}
      onKeyDown={r.teclas}
      class="escena vidrio not-prose flex flex-col gap-4 p-3 sm:p-5"
    >
      <Show when={hayCuentas() || libre}>
        <div class="flex min-h-15 flex-wrap gap-1.5 sm:gap-2">
          <Show when={libre}>
            <Estacion nombre="claves" valor={String(clavesDe(foto()).length)} />
            <Estacion
              nombre="altura"
              valor={foto().raiz === null ? "·" : String(alturaDe(foto()))}
              activa
            />
          </Show>
          <For each={libre ? [] : nombres()}>
            {(nombre) => (
              <Estacion
                nombre={nombre}
                valor={cuenta(nombre)?.valor || "·"}
                activa={Boolean(cuenta(nombre)?.activa)}
              />
            )}
          </For>
        </div>
      </Show>

      <svg
        role="group"
        aria-label={resumen()}
        viewBox={`0 0 ${geo().ancho} ${geo().alto}`}
        class="my-auto h-auto w-full text-foreground"
      >
        <For each={[0, 1]}>
          {(k) => (
            <Columna
              caja={() => columna(vista().bandas?.[k])}
              neutra={() => Boolean(vista().bandas?.[k]?.neutra)}
            />
          )}
        </For>

        <line
          x1="4"
          x2={geo().ancho - 4}
          y1={geo().rectaY}
          y2={geo().rectaY}
          stroke-width="1.5"
          class="stroke-border"
        />
        <For each={universo()}>
          {(c) => (
            <>
              <line
                x1={geo().slot(c)}
                x2={geo().slot(c)}
                y1={geo().rectaY - 6}
                y2={geo().rectaY + 6}
                class="stroke-border"
              />
              <Show when={rotulos() && !slotChip().has(c)}>
                <text
                  x={geo().slot(c)}
                  y={geo().rectaY + 22}
                  text-anchor="middle"
                  dominant-baseline="central"
                  class="fill-muted-foreground font-mono text-[13px]"
                >
                  {c}
                </text>
              </Show>
            </>
          )}
        </For>

        <For each={ids()}>
          {(id) => {
            const n = () => nodoDe(id);
            const cae = () => Boolean(n() && !n()!.fantasma && !n()!.perdido);
            return (
              <line
                ref={(el) => plomadas.set(id, el)}
                stroke-dasharray="2 5"
                opacity={cae() ? (vista().fuera?.includes(id) ? 0.15 : 0.5) : 0}
                class="stroke-muted-foreground transition-opacity duration-300"
              />
            );
          }}
        </For>

        <Show when={tocaHueco() || huecoActivo()}>
          <For each={tocaHueco() ? espacios() : [huecoActivo()!]}>
            {(h) => {
              const p = () => geo().destinos.get(h.padre);
              return (
                <line
                  x1={p()?.x}
                  y1={p()?.y}
                  x2={h.x}
                  y2={h.y}
                  stroke-dasharray="4 4"
                  class="stroke-muted-foreground"
                />
              );
            }}
          </For>
        </Show>

        <For each={ids()}>
          {(id) => {
            const hay = () => padreDe().has(id) && Boolean(nodoDe(id));
            const brilla = () => {
              const v = vista();
              const pa = padreDe().get(id);
              return (
                pa !== undefined &&
                (v.camino?.includes(id) ?? false) &&
                (v.camino?.includes(pa) ?? false)
              );
            };
            return (
              <line
                ref={(el) => aristas.set(id, el)}
                opacity={hay() ? (vista().fuera?.includes(id) ? 0.3 : 1) : 0}
                stroke-width={brilla() ? 3 : 2}
                stroke-linecap="round"
                class={`transition-opacity duration-300 ${
                  brilla() ? "stroke-gold" : "stroke-muted-foreground"
                }`}
              />
            );
          }}
        </For>

        <For each={ids()}>
          {(id) => (
            <NodoVista
              nodo={() => nodoDe(id)}
              grupo={(el) => grupos.set(id, el)}
              R={() => geo().R}
              foco={() => vista().foco === id}
              apagado={() =>
                (vista().fuera?.includes(id) ?? false) &&
                vista().foco !== id &&
                vista().malo !== id
              }
              malo={() => vista().malo === id}
              elegible={() =>
                Boolean(nodoDe(id)) && (tocaNodo() || (libre && !r.espera()))
              }
              etiqueta={() =>
                libre
                  ? `Usar la clave ${nodoDe(id)?.clave}`
                  : `Nodo ${nodoDe(id)?.clave}`
              }
              tocar={() => {
                if (tocaNodo()) r.responder(id);
                else if (libre) setEntrada(String(nodoDe(id)?.clave ?? ""));
              }}
            />
          )}
        </For>

        <For each={tocaHueco() ? espacios() : []}>
          {(h) => (
            <g
              role="button"
              tabindex="0"
              aria-label={`Enlace ${h.lado === "izq" ? "izquierdo" : "derecho"} del ${h.clave}`}
              transform={`translate(${h.x} ${h.y})`}
              class="cursor-pointer focus-ring"
              onClick={() => r.responder(`${h.padre}:${h.lado}`)}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  r.responder(`${h.padre}:${h.lado}`);
                }
              }}
            >
              <rect x="-22" y="-22" width="44" height="44" fill="transparent" />
              <circle
                r="12"
                stroke-width="1.5"
                stroke-dasharray="3 3"
                data-elegible=""
                class="escena-cubeta"
              />
            </g>
          )}
        </For>
        <Show when={huecoActivo()}>
          {(h) => (
            <circle
              cx={h().x}
              cy={h().y}
              r="12"
              stroke-width="2"
              stroke-dasharray="3 3"
              data-foco=""
              class="escena-cubeta"
            />
          )}
        </Show>

        <Contorno puntos={puntosContorno} indice={() => vista().tour} />

        <For each={todasClaves()}>
          {(c) => (
            <Ficha
              clave={c}
              destino={() => slotChip().get(c)}
              y={() => geo().rectaY}
              ancho={chipAncho}
              origen={() => {
                if (!vista().salida) return undefined;
                const n = foto().nodos.find((m) => m.clave === c);
                return n && geo().destinos.get(n.id);
              }}
              foco={() => vista().elegidas?.includes(c) ?? false}
              apagada={() =>
                clavesFuera().has(c) && !vista().elegidas?.includes(c)
              }
              mal={() => fueraDeOrden().has(c)}
            />
          )}
        </For>

        <Viajero clave={() => vista().viajero} destino={viajero} />

        <Show when={vista().recuerdo} keyed>
          {(q) => (
            <Recuerdo titulo={q.titulo} foto={q.foto} ancho={geo().ancho} />
          )}
        </Show>
      </svg>

      <p class="m-0 type-caption text-muted-foreground">
        <Show when={vista().falla}>
          <span class="font-semibold text-destructive">Fallo del árbol. </span>
        </Show>
        Cada nodo está encima de su clave en la recta: lo que cuelga de él ocupa
        un solo tramo.
      </p>

      <Show when={libre}>
        <div class="flex flex-col gap-3 border-t border-border pt-4">
          <form
            class="flex flex-wrap items-end gap-2"
            onSubmit={(e) => {
              e.preventDefault();
              operar("insertar", (x) => bst.insertar(x));
            }}
          >
            <label class="flex w-24 flex-col gap-1 type-caption">
              Clave
              <input
                class={CAMPO}
                value={entrada()}
                onInput={(e) => setEntrada(e.currentTarget.value)}
                inputMode="numeric"
                maxLength={2}
                autocomplete="off"
                placeholder="42"
              />
            </label>
            <button type="submit" class={PRINCIPAL}>
              Insertar
            </button>
            <button
              type="button"
              class={BOTON}
              onClick={() => operar("buscar", (x) => bst.buscar(x))}
            >
              Buscar
            </button>
            <button
              type="button"
              class={BOTON}
              onClick={() => operar("borrar", (x) => bst.borrar(x))}
            >
              Borrar
            </button>
          </form>
          <Show when={aviso()}>
            <p role="alert" class="m-0 type-caption text-destructive">
              {aviso()}
            </p>
          </Show>
          <Retos retos={RETOS} logrados={logrados()} />
        </div>
      </Show>

      <Show
        when={
          interruptores.length &&
          (libre || ultimo() || Object.values(errores()).some(Boolean))
        }
      >
        <div class="flex flex-col">
          <For each={interruptores}>
            {(o) => (
              <label class="flex min-h-11 items-center gap-2 type-caption">
                <input
                  type="checkbox"
                  checked={Boolean(errores()[o.clave])}
                  onChange={(e) =>
                    cambiarError(o.clave, e.currentTarget.checked)
                  }
                />
                {o.texto}
              </label>
            )}
          </For>
        </div>
      </Show>

      <Lateral ancla={() => raiz} codigo={lineas}>
        <Decir recorrido={r} reiniciar={reiniciar} />
      </Lateral>
    </div>
  );
}
