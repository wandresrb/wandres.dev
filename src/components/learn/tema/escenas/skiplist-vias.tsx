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
  lugar,
  parada,
  type EnlaceFoto,
  type Foto,
  type Mira,
  type Tono,
  type TonoEnlace,
  type TorreFoto,
  type Tramo,
  type Tren,
} from "@lib/study/escenas/skiplist-foto";
import { reducido } from "./comun";

const INI = "ini";
const NADA = "nada";

const acotar = (v: number, lo: number, hi: number) =>
  Math.min(hi, Math.max(lo, v));

interface Plano {
  ancho: number;
  alto: number;
  denso: boolean;
  w: number;
  h: number;
  paso: number;
  y: (nivel: number) => number;
  yArreglo: number;
  xNada: number;
}

function plano(f: Foto, angosto: boolean): Plano {
  const ancho = angosto ? 340 : 760;
  const n = f.torres.length;
  const margen = angosto ? 18 : 30;
  const paso0 = (ancho - margen - (angosto ? 16 : 26)) / (n + 1);
  const denso = Boolean(f.denso) || paso0 < 24;
  const xIni = denso ? (angosto ? 26 : 62) : margen;
  const xNada = ancho - (angosto ? 16 : 26);
  const paso = (xNada - xIni) / (n + 1);
  const arriba = (f.arreglo ? (angosto ? 86 : 100) : 0) + (denso ? 12 : 26);
  const fila = denso
    ? acotar((angosto ? 220 : 340) / f.niveles, 18, 56)
    : acotar((angosto ? 270 : 440) / f.niveles, 52, angosto ? 80 : 140);
  const w = denso
    ? acotar(paso - 2, 4, 9)
    : Math.min(paso - Math.min(7, paso / 6), angosto ? 34 : 56);
  const h = denso ? w : Math.min(fila - 22, angosto ? 34 : 46);
  const y = (nivel: number) => arriba + (f.niveles - 1 - nivel) * fila + h / 2;
  return {
    ancho,
    alto: y(0) + h / 2 + (denso ? 28 : 26),
    denso,
    w,
    h,
    paso,
    y,
    yArreglo: 24,
    xNada,
  };
}

function destinos(f: Foto, p: Plano) {
  const xIni = p.xNada - p.paso * (f.torres.length + 1);
  const m = new Map<string, number>([
    [INI, xIni],
    [NADA, p.xNada],
  ]);
  f.torres.forEach((t, i) => m.set(String(t.clave), xIni + (i + 1) * p.paso));
  return m;
}

const idDe = (l: number | null) => lugar(l);

const TRAZO_ENLACE: Record<TonoEnlace, string> = {
  normal: "stroke-foreground/50",
  foco: "stroke-gold",
  tenue: "stroke-border",
  mal: "stroke-destructive",
};
const RELLENO_ENLACE: Record<TonoEnlace, string> = {
  normal: "fill-foreground/50",
  foco: "fill-gold",
  tenue: "fill-border",
  mal: "fill-destructive",
};

function coser(el: SVGGeometryElement, conAnimacion: boolean) {
  if (!conAnimacion || reducido()) return;
  gsap.fromTo(
    el,
    { attr: { pathLength: 1, "stroke-dasharray": 1, "stroke-dashoffset": 1 } },
    {
      attr: { "stroke-dashoffset": 0 },
      duration: 0.5,
      ease: "power2.inOut",
      onComplete: () => {
        el.removeAttribute("stroke-dasharray");
        el.removeAttribute("stroke-dashoffset");
        el.removeAttribute("pathLength");
      },
    },
  );
}

function Via(props: {
  enlace: Accessor<EnlaceFoto | undefined>;
  plano: Accessor<Plano>;
  x: (id: string) => number;
  y: (nivel: number) => number;
  animar: boolean;
}) {
  let linea: SVGLineElement | undefined;
  onSettled(() => {
    if (linea) coser(linea, props.animar);
  });
  const e = () => props.enlace();
  const tono = () => e()?.tono ?? "normal";
  const x1 = () => {
    const v = e();
    return v ? props.x(idDe(v.de)) + props.plano().w / 2 : 0;
  };
  const x2 = () => {
    const v = e();
    if (!v) return 0;
    return v.a === null
      ? props.x(NADA) - 2
      : props.x(idDe(v.a)) - props.plano().w / 2 - 1;
  };
  const yv = () => props.y(e()?.nivel ?? 0);
  const grosor = () =>
    props.plano().denso ? 1 : 1.5 + Math.min(3, e()?.nivel ?? 0) * 0.6;
  return (
    <g class="transition-opacity duration-200">
      <line
        ref={linea}
        x1={x1()}
        x2={x2()}
        y1={yv()}
        y2={yv()}
        stroke-width={tono() === "foco" ? 3.5 : grosor()}
        class={[
          "transition-colors duration-200",
          TRAZO_ENLACE[tono()],
          props.plano().denso ? "opacity-60" : "",
        ]}
      />
      <Show when={!props.plano().denso}>
        <path
          d={`M${x2() - 7} ${yv() - 4.5}L${x2()} ${yv()}L${x2() - 7} ${yv() + 4.5}z`}
          class={`transition-colors duration-200 ${RELLENO_ENLACE[tono()]}`}
        />
      </Show>
      <Show when={e()?.ancho}>
        <text
          x={(x1() + x2()) / 2}
          y={yv() - 7}
          text-anchor="middle"
          class={[
            "font-mono text-[13px] font-semibold",
            tono() === "foco" ? "fill-gold-text" : "fill-muted-foreground",
          ]}
        >
          {e()?.ancho}
        </text>
      </Show>
    </g>
  );
}

function Rastro(props: {
  tramo: Accessor<Tramo | undefined>;
  x: (id: string) => number;
  y: (nivel: number) => number;
  animar: boolean;
}) {
  let linea: SVGLineElement | undefined;
  onSettled(() => {
    if (linea) coser(linea, props.animar);
  });
  const t = () => props.tramo();
  const baja = () => {
    const v = t();
    return v !== undefined && v.de === v.a;
  };
  return (
    <line
      ref={linea}
      x1={props.x(idDe(t()?.de ?? null))}
      x2={props.x(idDe(t()?.a ?? null))}
      y1={props.y(t()?.nivel ?? 0)}
      y2={props.y((t()?.nivel ?? 0) - (baja() ? 1 : 0))}
      stroke-width="5"
      stroke-linecap="round"
      class="stroke-gold"
    />
  );
}

const estilos: Record<Tono, string> = {
  normal: "",
  foco: "",
  tenue: "opacity-35",
  mal: "fill-destructive/15! stroke-destructive!",
};

function Parada(props: {
  x: () => number;
  y: () => number;
  plano: Accessor<Plano>;
  rotulo: string;
  tono: () => Tono;
  nueva: () => boolean;
  elegible: () => boolean;
  animar: boolean;
  desde: () => number;
}) {
  let el: SVGGElement | undefined;
  onSettled(() => {
    if (!el || !props.animar || reducido()) return;
    gsap.from(el, {
      y: props.desde() - props.y(),
      opacity: 0,
      duration: 0.42,
      ease: "back.out(1.6)",
    });
  });
  const p = () => props.plano();
  return (
    <g transform={`translate(${props.x()} ${props.y()})`}>
      <g ref={el}>
        <rect
          x={-p().w / 2}
          y={-p().h / 2}
          width={p().w}
          height={p().h}
          rx={p().denso ? 1.5 : 8}
          stroke-width={p().denso ? 0.75 : 1.5}
          stroke-dasharray={props.nueva() && !p().denso ? "4 3" : undefined}
          data-foco={props.tono() === "foco" || props.nueva() ? "" : undefined}
          data-elegible={props.elegible() ? "" : undefined}
          class={[
            "escena-cubeta transition-colors duration-200",
            estilos[props.tono()],
            p().denso ? "fill-foreground! stroke-transparent!" : "",
          ]}
        />
        <Show when={!p().denso}>
          <text
            text-anchor="middle"
            dominant-baseline="central"
            class={[
              "font-mono font-semibold",
              props.rotulo === "ini"
                ? "fill-muted-foreground text-[12px]"
                : p().w < 26
                  ? "fill-current text-[12px]"
                  : "fill-current text-[14px] sm:text-[15px]",
              props.tono() === "tenue" ? "opacity-40" : "",
            ]}
          >
            {props.rotulo}
          </text>
        </Show>
      </g>
    </g>
  );
}

function Torre(props: {
  torre: Accessor<TorreFoto | undefined>;
  plano: Accessor<Plano>;
  x: (id: string) => number;
  y: (nivel: number) => number;
  paradas: () => Readonly<Record<string, Tono>> | undefined;
  tocar?: ((c: number) => void) | undefined;
  elegible: () => boolean;
  animar: boolean;
}) {
  const t = () => props.torre();
  const clave = () => t()?.clave ?? 0;
  const niveles = createMemo(() =>
    Array.from({ length: (t()?.altura ?? 0) + 1 }, (_, k) => k),
  );
  const xc = () => props.x(String(clave()));
  const p = () => props.plano();
  const arriba = () => props.y(t()?.altura ?? 0) - p().h / 2 - 4;
  const abajo = () => props.y(0) + p().h / 2 + 4;
  const contenido = (
    <>
      <rect
        x={xc() - p().w / 2 - (p().denso ? 0 : 3)}
        y={arriba()}
        width={p().w + (p().denso ? 0 : 6)}
        height={Math.max(0, abajo() - arriba())}
        rx={p().denso ? 2 : 11}
        class={[
          "transition-[y,height] duration-300",
          p().denso ? "fill-foreground/35" : "fill-foreground/6",
        ]}
      />
      <For each={niveles()}>
        {(k) => (
          <Parada
            x={xc}
            y={() => props.y(k)}
            plano={props.plano}
            rotulo={String(clave())}
            tono={() => props.paradas()?.[parada(clave(), k)] ?? "normal"}
            nueva={() => Boolean(t()?.nueva)}
            elegible={() => props.elegible() && k === 0}
            animar={props.animar}
            desde={() => props.y(Math.max(0, k - 1))}
          />
        )}
      </For>
    </>
  );
  return (
    <Show when={props.tocar} fallback={<g>{contenido}</g>}>
      <g
        role="button"
        tabindex={0}
        aria-label={`Torre ${clave()}, altura ${t()?.altura ?? 0}`}
        class="group cursor-pointer outline-none"
        onClick={() => props.tocar?.(clave())}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            props.tocar?.(clave());
          }
        }}
      >
        <rect
          x={xc() - p().paso / 2}
          y={0}
          width={p().paso}
          height={p().alto}
          rx="10"
          class="fill-transparent stroke-transparent group-focus-visible:stroke-foreground"
          stroke-width="2"
        />
        {contenido}
      </g>
    </Show>
  );
}

function Marcador(props: {
  tren: Accessor<Tren | undefined>;
  plano: Accessor<Plano>;
  meta: (id: string) => number;
  y: (nivel: number) => number;
  segundo?: boolean;
}) {
  let el: SVGGElement | undefined;
  let visto = false;
  const donde = () => {
    const t = props.tren();
    return t ? { x: props.meta(idDe(t.en)), y: props.y(t.nivel) } : undefined;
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
  const m = 6;
  const p = () => props.plano();
  return (
    <g ref={el} aria-hidden="true" class={props.tren() ? "" : "invisible"}>
      <rect
        x={-p().w / 2 - m}
        y={-p().h / 2 - m}
        width={p().w + 2 * m}
        height={p().h + 2 * m}
        rx={p().denso ? 5 : 12}
        fill="none"
        stroke-width="3"
        stroke-dasharray={props.segundo ? "5 4" : undefined}
        class={props.segundo ? "stroke-foreground" : "stroke-gold"}
      />
    </g>
  );
}

const RESULTADO: Record<Mira["veredicto"], string> = {
  sigue: "no se pasa",
  pasa: "se pasa",
  fin: "se acaba",
};

function Mirada(props: {
  mira: Accessor<Mira | undefined>;
  plano: Accessor<Plano>;
  x: (id: string) => number;
  y: (nivel: number) => number;
  espera: () => boolean;
}) {
  const m = () => props.mira();
  const xa = () => {
    const v = m();
    return v ? props.x(v.a === null ? NADA : idDe(v.a)) : 0;
  };
  const tono = () =>
    props.espera()
      ? "foreground"
      : m()?.veredicto === "sigue"
        ? "foreground"
        : "destructive";
  return (
    <Show when={m()}>
      {(v) => (
        <g aria-hidden="true">
          <line
            x1={props.x(idDe(v().de)) + props.plano().w / 2 + 6}
            x2={xa() - props.plano().w / 2 - 3}
            y1={props.y(v().nivel) - (props.plano().denso ? 0 : 7)}
            y2={props.y(v().nivel) - (props.plano().denso ? 0 : 7)}
            stroke-width="2"
            stroke-dasharray="3 4"
            class={
              tono() === "destructive"
                ? "stroke-destructive"
                : "stroke-foreground"
            }
          />
          <Show when={!props.espera() && !props.plano().denso}>
            <text
              x={xa()}
              y={props.y(v().nivel) - props.plano().h / 2 - 7}
              text-anchor={v().a === null ? "end" : "middle"}
              class={[
                "text-[12px] font-semibold",
                tono() === "destructive"
                  ? "fill-destructive"
                  : "fill-muted-foreground",
              ]}
            >
              {RESULTADO[v().veredicto]}
            </text>
          </Show>
        </g>
      )}
    </Show>
  );
}

function Casillas(props: {
  foto: Accessor<Foto>;
  plano: Accessor<Plano>;
  x: (id: string) => number;
}) {
  const f = () => props.foto();
  const a = () => f().arreglo!;
  const alto = () => (props.plano().ancho < 500 ? 36 : 44);
  const y0 = () => props.plano().yArreglo;
  return (
    <g>
      <text
        x="0"
        y={y0() - 8}
        class="fill-muted-foreground text-[13px] font-semibold"
      >
        array
      </text>
      <text
        x="0"
        y={props.plano().y(0) - props.plano().h / 2 - 12}
        class="fill-muted-foreground text-[13px] font-semibold"
      >
        lista enlazada
      </text>
      <For each={f().torres}>
        {(t, i) => {
          const fuera = () => i() < a().lo || i() > a().hi;
          return (
            <g
              class={[
                "transition-opacity duration-300",
                fuera() ? "opacity-30" : "",
              ]}
            >
              <rect
                x={props.x(String(t.clave)) - props.plano().paso / 2 + 1}
                y={y0()}
                width={props.plano().paso - 2}
                height={alto()}
                rx="6"
                stroke-width="1.5"
                data-foco={a().mid === i() ? "" : undefined}
                class="escena-cubeta transition-colors duration-200"
              />
              <text
                x={props.x(String(t.clave))}
                y={y0() + alto() / 2}
                text-anchor="middle"
                dominant-baseline="central"
                class="fill-current font-mono text-[15px] font-semibold"
              >
                {t.clave}
              </text>
            </g>
          );
        }}
      </For>
    </g>
  );
}

export function Vias(props: {
  foto: Accessor<Foto>;
  angosto: Accessor<boolean>;
  etiqueta: () => string;
  espera: () => boolean;
  tocar?: ((c: number) => void) | undefined;
  tocables?: (() => ReadonlySet<number>) | undefined;
}) {
  const f = () => props.foto();
  const p = createMemo(() => plano(f(), props.angosto()));
  const meta = createMemo(() => destinos(f(), p()));
  const [xs, setXs] = createSignal(meta());
  const [listo, setListo] = createSignal(false);
  let vuelo: gsap.core.Tween | undefined;

  createEffect(
    () => meta(),
    (m) => {
      const antes = untrack(xs);
      vuelo?.kill();
      const quietas = [...m].every(([k, x]) => antes.get(k) === x);
      if (quietas || reducido()) return void setXs(m);
      const t = { v: 0 };
      vuelo = gsap.to(t, {
        v: 1,
        duration: 0.5,
        ease: "power2.inOut",
        onUpdate: () =>
          setXs(
            new Map(
              [...m].map(([k, x]) => {
                const de = antes.get(k) ?? x;
                return [k, de + (x - de) * t.v];
              }),
            ),
          ),
      });
    },
    { defer: true },
  );
  onSettled(() => {
    setListo(true);
  });
  onCleanup(() => vuelo?.kill());

  const x = (id: string) => xs().get(id) ?? meta().get(id) ?? 0;
  const y = (nivel: number) => p().y(nivel);
  const idTramo = (t: Tramo) => `${t.nivel}:${lugar(t.de)}:${lugar(t.a)}`;
  const idVia = (e: EnlaceFoto) => `${e.nivel}:${lugar(e.de)}:${lugar(e.a)}`;

  const vias = createMemo(() => new Map(f().enlaces.map((e) => [idVia(e), e])));
  const idsVias = createMemo(() => [...vias().keys()]);
  const torres = createMemo(
    () => new Map(f().torres.map((t) => [String(t.clave), t])),
  );
  const idsTorres = createMemo(() => [...torres().keys()]);
  const rastro = createMemo(
    () => new Map((f().ruta ?? []).map((t) => [idTramo(t), t])),
  );
  const idsRastro = createMemo(() => [...rastro().keys()]);
  const alturaIni = createMemo(() =>
    Math.max(0, ...f().enlaces.map((e) => e.nivel)),
  );
  const nivelesIni = createMemo(() =>
    Array.from({ length: alturaIni() + 1 }, (_, k) => k),
  );
  const filas = createMemo(() =>
    Array.from({ length: f().niveles }, (_, k) => k),
  );
  const vias0 = () => (f().torres.length ? 1 : 0);

  return (
    <svg
      role={props.tocar ? "group" : "img"}
      aria-label={props.etiqueta()}
      viewBox={`0 0 ${p().ancho} ${p().alto}`}
      class="my-auto h-auto w-full overflow-visible text-foreground"
    >
      <Show when={f().arreglo}>
        <Casillas foto={f} plano={p} x={x} />
      </Show>
      <Show when={!f().arreglo}>
        <For each={filas()}>
          {(k) => (
            <text
              x={p().denso ? 0 : 2}
              y={p().denso ? y(k) : y(k) - p().h / 2 - 11}
              dominant-baseline={p().denso ? "central" : undefined}
              class="fill-muted-foreground text-[12px] sm:text-[13px]"
            >
              {p().denso && p().ancho < 500 ? k : `nivel ${k}`}
            </text>
          )}
        </For>
      </Show>
      <For each={idsVias()}>
        {(id) => (
          <Via
            enlace={() => vias().get(id)}
            plano={p}
            x={x}
            y={y}
            animar={listo()}
          />
        )}
      </For>
      <For each={idsRastro()}>
        {(id) => (
          <Rastro tramo={() => rastro().get(id)} x={x} y={y} animar={listo()} />
        )}
      </For>
      <For each={nivelesIni()}>
        {(k) => (
          <Parada
            x={() => x(INI)}
            y={() => y(k)}
            plano={p}
            rotulo="ini"
            tono={() => f().paradas?.[parada(null, k)] ?? "normal"}
            nueva={() => false}
            elegible={() => false}
            animar={listo()}
            desde={() => y(Math.max(0, k - 1))}
          />
        )}
      </For>
      <For each={idsTorres()}>
        {(id) => (
          <Torre
            torre={() => torres().get(id)}
            plano={p}
            x={x}
            y={y}
            paradas={() => f().paradas}
            tocar={
              props.tocar &&
              (!props.tocables || props.tocables().has(Number(id)))
                ? props.tocar
                : undefined
            }
            elegible={() => Boolean(props.tocables?.().has(Number(id)))}
            animar={listo()}
          />
        )}
      </For>
      <Show when={vias0()}>
        <line
          x1={x(NADA)}
          x2={x(NADA)}
          y1={y(alturaIni()) - p().h / 2}
          y2={y(0) + p().h / 2}
          stroke-width="3"
          stroke-linecap="round"
          class="stroke-muted-foreground/60"
        />
        <text
          x={p().ancho}
          y={y(0) + p().h / 2 + 18}
          text-anchor="end"
          class="fill-muted-foreground text-[12px] sm:text-[13px]"
        >
          nada
        </text>
      </Show>
      <Mirada
        mira={() => f().mira}
        plano={p}
        x={x}
        y={y}
        espera={props.espera}
      />
      <Marcador
        tren={() => f().tren}
        plano={p}
        meta={(id) => meta().get(id) ?? 0}
        y={y}
      />
    </svg>
  );
}
