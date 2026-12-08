/** @jsxImportSource solid-js */
import { gsap } from "gsap";
import { For, Show, createEffect, createMemo, on, onMount } from "solid-js";
import {
  nombre,
  num,
  type FlechaFoto,
  type Foto,
} from "@lib/study/escenas/filtros-de-bloom-foto";
import { reducido } from "./comun";

const ANCHO = 760;
const ANGOSTO = 340;
const FILA_DENTRO = 30;
const FILA_PALABRA = 42;
const ALTO_PALABRA = 42;
const INICIO_ANGOSTO = 164;
const INICIO_ANCHO = 216;
const ALTO_INDICE = 18;
const ALTO_DUENO = 15;
const ROTULO_DENTRO = 62;
const COLORES = 4;
const MAX_LARGO = 6;

interface Geometria {
  ancho: number;
  alto: number;
  inicio: number;
  celda: number;
  altoCelda: number;
  fila: number;
  caja: (i: number) => { x: number; y: number };
}

function geometria(m: number, angosto: boolean, pintar: boolean): Geometria {
  const ancho = angosto ? ANGOSTO : ANCHO;
  const columnas = angosto ? (m <= 24 ? 6 : 8) : Math.min(m, 20);
  const celda = Math.min(68, ancho / columnas);
  const altoCelda = angosto ? Math.max(46, Math.min(56, celda)) : 84;
  const inicio = angosto ? INICIO_ANGOSTO : INICIO_ANCHO;
  const pie = ALTO_INDICE + (pintar ? ALTO_DUENO * 2 : 0);
  const fila = altoCelda + pie;
  const filas = Math.ceil(m / columnas);
  const x0 = (ancho - columnas * celda) / 2;
  return {
    ancho,
    alto: inicio + filas * fila + 2,
    inicio,
    celda,
    altoCelda,
    fila,
    caja: (i) => ({
      x: x0 + (i % columnas) * celda,
      y: inicio + Math.floor(i / columnas) * fila,
    }),
  };
}

const anchoChip = (texto: string, letra: number, relleno: number) =>
  texto.length * letra + relleno;

const corto = (p: string) =>
  p.length > MAX_LARGO ? `${p.slice(0, MAX_LARGO - 1)}…` : p;

function Flecha(props: {
  ruta: () => string;
  punta: () => { x: number; y: number };
  rotulo: () => { x: number; y: number; texto: string } | undefined;
  activa: () => boolean;
  cero: () => boolean;
  mala: () => boolean;
  retraso: number;
}) {
  let trazo: SVGPathElement | undefined;
  let cabeza: SVGPathElement | undefined;
  onMount(() => {
    if (!trazo || reducido()) return;
    const largo = trazo.getTotalLength();
    gsap.fromTo(
      trazo,
      { strokeDasharray: largo, strokeDashoffset: largo },
      {
        strokeDashoffset: 0,
        duration: 0.45,
        delay: props.retraso,
        ease: "power2.out",
        clearProps: "strokeDasharray,strokeDashoffset",
      },
    );
    gsap.fromTo(
      cabeza!,
      { opacity: 0 },
      { opacity: 1, duration: 0.12, delay: props.retraso + 0.36 },
    );
  });
  const tono = () =>
    props.mala() ? "mal" : props.activa() || props.cero() ? "foco" : "tenue";
  const trazoDe = {
    mal: "stroke-destructive",
    foco: "stroke-gold",
    tenue: "stroke-foreground/45",
  };
  const rellenoDe = {
    mal: "fill-destructive",
    foco: "fill-gold",
    tenue: "fill-foreground/45",
  };
  return (
    <g class="pointer-events-none" aria-hidden="true">
      <path
        ref={trazo}
        d={props.ruta()}
        fill="none"
        stroke-width="2.5"
        stroke-linecap="round"
        class={`transition-colors duration-200 ${trazoDe[tono()]}`}
      />
      <path
        ref={cabeza}
        d={`M ${props.punta().x - 6} ${props.punta().y - 9} L ${props.punta().x} ${props.punta().y} L ${props.punta().x + 6} ${props.punta().y - 9} Z`}
        class={`stroke-none transition-colors duration-200 ${rellenoDe[tono()]}`}
      />
      <Show when={props.rotulo()}>
        {(r) => (
          <text
            x={r().x}
            y={r().y}
            text-anchor="middle"
            dominant-baseline="central"
            class="bloom-rotulo font-mono text-[13px] font-semibold"
          >
            {r().texto}
          </text>
        )}
      </Show>
    </g>
  );
}

function Celda(props: {
  b: number;
  foto: () => Foto;
  geo: () => Geometria;
  color: (palabra: string) => number;
  tocable: () => boolean;
  tocar: () => void;
}) {
  let grupo: SVGGElement | undefined;
  const bit = () => props.foto().bits[props.b]!;
  const caja = () => props.geo().caja(props.b);
  createEffect(
    on(
      () => bit()?.valor,
      (v, antes) => {
        if (!grupo || antes === undefined || v === antes || reducido()) return;
        gsap.fromTo(
          grupo,
          { scale: 1.14 },
          {
            scale: 1,
            delay: 0.3,
            duration: 0.34,
            ease: "back.out(3)",
            transformOrigin: "50% 50%",
            clearProps: "transform",
          },
        );
      },
    ),
  );
  const uno = () => (bit()?.valor ?? 0) > 0;
  const pintado = () => Boolean(props.foto().pintar) && uno();
  const dueno = (k: number) => {
    const p = bit()?.duenos[k];
    return p === undefined ? undefined : props.color(p);
  };
  const clicable = () => props.tocable();
  const w = () => props.geo().celda - 4;
  const h = () => props.geo().altoCelda;
  return (
    <g
      ref={grupo}
      role={clicable() ? "button" : undefined}
      tabindex={clicable() ? 0 : undefined}
      aria-label={clicable() ? `Bit ${props.b}` : undefined}
      onClick={() => clicable() && props.tocar()}
      onKeyDown={(e) => {
        if (clicable() && (e.key === "Enter" || e.key === " ")) {
          e.preventDefault();
          props.tocar();
        }
      }}
      class={clicable() ? "cursor-pointer focus-ring" : undefined}
    >
      <rect
        x={caja().x + 2}
        y={caja().y}
        width={w()}
        height={h()}
        rx="9"
        stroke-width="1.5"
        data-uno={uno() ? "" : undefined}
        data-tono={bit()?.tono}
        data-pintado={pintado() ? "" : undefined}
        data-dueno={pintado() ? dueno(0) : undefined}
        data-elegible={clicable() ? "" : undefined}
        class="bloom-bit"
      />
      <Show when={pintado() && dueno(1) !== undefined}>
        <rect
          x={caja().x + 2}
          y={caja().y + h() * 0.62}
          width={w()}
          height={h() * 0.38}
          rx="6"
          data-dueno={dueno(1)}
          class="bloom-franja"
        />
      </Show>
      <text
        x={caja().x + 2 + w() / 2}
        y={caja().y + h() / 2}
        text-anchor="middle"
        dominant-baseline="central"
        data-uno={uno() ? "" : undefined}
        data-tono={bit()?.tono}
        data-pintado={pintado() ? "" : undefined}
        class="bloom-digito pointer-events-none font-mono text-[22px] font-semibold"
      >
        {bit()?.valor ?? 0}
      </text>
      <text
        x={caja().x + 2 + w() / 2}
        y={caja().y + h() + ALTO_INDICE / 2 + 1}
        text-anchor="middle"
        dominant-baseline="central"
        class="pointer-events-none fill-muted-foreground font-mono text-[12px]"
      >
        {props.b}
      </text>
      <Show when={props.foto().pintar}>
        <For each={(bit()?.duenos ?? []).slice(0, 2)}>
          {(p, k) => (
            <text
              x={caja().x + 2 + w() / 2}
              y={caja().y + h() + ALTO_INDICE + ALTO_DUENO * k() + 6}
              text-anchor="middle"
              dominant-baseline="central"
              class="pointer-events-none fill-foreground font-mono text-[12px]"
            >
              {corto(p)}
            </text>
          )}
        </For>
      </Show>
    </g>
  );
}

export function Tira(props: {
  foto: () => Foto;
  angosto: () => boolean;
  espera: () => boolean;
  tocable: () => boolean;
  tocar: (b: number) => void;
  etiqueta: () => string;
}) {
  const f = props.foto;
  const reservaDuenos = createMemo(() => Boolean(f().pintar));
  const geo = createMemo(() =>
    geometria(f().m, props.angosto(), reservaDuenos()),
  );
  const indices = createMemo(() => Array.from({ length: f().m }, (_, b) => b));
  const color = (palabra: string) => {
    const i = f().dentro.indexOf(palabra);
    return (i < 0 ? 0 : i) % COLORES;
  };

  const chips = createMemo(() => {
    let x = ROTULO_DENTRO;
    const lista: { p: string; x: number; w: number }[] = [];
    for (const p of f().dentro) {
      const w = anchoChip(corto(p), 8, 16);
      if (x + w > geo().ancho) break;
      lista.push({ p, x, w });
      x += w + 6;
    }
    return lista;
  });

  const palabra = createMemo(() => {
    const texto = f().palabra;
    if (!texto) return undefined;
    const w = anchoChip(texto, 11, 28);
    const cx = props.angosto() ? Math.max(w / 2 + 2, 96) : geo().ancho / 2;
    return { texto, w, cx };
  });
  const veredicto = createMemo(() => {
    const v = f().veredicto;
    const p = palabra();
    if (!v || !p || props.espera()) return undefined;
    return { ...v, x: p.cx + p.w / 2 + 12, w: anchoChip(v.texto, 9, 28) };
  });

  const flechas = createMemo(() =>
    f().flechas.filter((v) => !(props.espera() && v.oculta)),
  );
  const ids = createMemo(() =>
    flechas().map((v) => `${f().palabra}:${v.funcion}`),
  );
  const flechaDe = (id: string): FlechaFoto | undefined =>
    flechas().find((v) => `${f().palabra}:${v.funcion}` === id);

  const destinoDe = (v: FlechaFoto) => {
    const c = geo().caja(v.destino);
    return { x: c.x + geo().celda / 2, y: c.y - 3 };
  };
  const ruta = (v: FlechaFoto) => {
    const o = palabra();
    const d = destinoDe(v);
    if (!o) return "";
    const y0 = FILA_PALABRA + ALTO_PALABRA;
    const medio = y0 + (Math.min(d.y, geo().inicio) - y0) * 0.55;
    return `M ${o.cx} ${y0} C ${o.cx} ${medio}, ${d.x} ${medio}, ${d.x} ${d.y}`;
  };
  const rotuloDe = (v: FlechaFoto) => {
    const o = palabra();
    if (!o || f().flechas.length > 4) return undefined;
    const d = destinoDe(v);
    const y0 = FILA_PALABRA + ALTO_PALABRA;
    return {
      x: o.cx + (d.x - o.cx) * 0.74,
      y: y0 + (geo().inicio - y0) * 0.72,
      texto: v.rotulo ?? nombre(v.funcion),
    };
  };
  const arcoDe = (a: { palabra: string; destino: number }) => {
    const chip = chips().find((c) => c.p === a.palabra);
    if (!chip) return "";
    const d = destinoDe({ funcion: 0, hash: 0, destino: a.destino });
    const x0 = chip.x + chip.w / 2;
    const y0 = FILA_DENTRO;
    return `M ${x0} ${y0} C ${x0} ${y0 + 70}, ${d.x} ${d.y - 70}, ${d.x} ${d.y}`;
  };

  return (
    <svg
      role="group"
      aria-label={props.etiqueta()}
      viewBox={`0 0 ${geo().ancho} ${geo().alto}`}
      class="h-auto w-full text-foreground"
    >
      <Show when={f().dentro.length}>
        <text
          x="0"
          y="15"
          dominant-baseline="central"
          class="fill-muted-foreground text-[13px]"
        >
          Dentro:
        </text>
      </Show>
      <For each={chips()}>
        {(c) => (
          <g>
            <rect
              x={c.x}
              y="2"
              width={c.w}
              height="26"
              rx="13"
              stroke-width="1"
              data-dueno={f().pintar ? color(c.p) : undefined}
              class="bloom-chip"
            />
            <text
              x={c.x + c.w / 2}
              y="15"
              text-anchor="middle"
              dominant-baseline="central"
              class="fill-foreground font-mono text-[13px]"
            >
              {corto(c.p)}
            </text>
          </g>
        )}
      </For>
      <For each={f().arcos ?? []}>
        {(a) => (
          <path
            d={arcoDe(a)}
            fill="none"
            stroke-width="1.5"
            stroke-dasharray="4 4"
            data-dueno={color(a.palabra)}
            class="bloom-arco"
          />
        )}
      </For>
      <For each={indices()}>
        {(b) => (
          <Celda
            b={b}
            foto={f}
            geo={geo}
            color={color}
            tocable={props.tocable}
            tocar={() => props.tocar(b)}
          />
        )}
      </For>
      <For each={ids()}>
        {(id) => (
          <Flecha
            ruta={() => {
              const v = flechaDe(id);
              return v ? ruta(v) : "";
            }}
            punta={() => {
              const v = flechaDe(id);
              return v ? destinoDe(v) : { x: 0, y: 0 };
            }}
            rotulo={() => {
              const v = flechaDe(id);
              return v ? rotuloDe(v) : undefined;
            }}
            activa={() => Boolean(flechaDe(id)?.activa)}
            cero={() => flechaDe(id)?.valor === 0}
            mala={() =>
              flechaDe(id)?.valor === 0 && Boolean(f().veredicto?.mal)
            }
            retraso={0}
          />
        )}
      </For>
      <Show when={palabra()} keyed>
        {(p) => <Palabra p={p} />}
      </Show>
      <Show when={veredicto()} keyed>
        {(v) => <Sello x={v.x} w={v.w} texto={v.texto} mal={Boolean(v.mal)} />}
      </Show>
    </svg>
  );
}

function Palabra(props: { p: { texto: string; w: number; cx: number } }) {
  let g: SVGGElement | undefined;
  onMount(() => {
    if (g && !reducido())
      gsap.fromTo(
        g,
        { y: -14, opacity: 0 },
        { y: 0, opacity: 1, duration: 0.32, ease: "power3.out" },
      );
  });
  return (
    <g ref={g}>
      <rect
        x={props.p.cx - props.p.w / 2}
        y={FILA_PALABRA}
        width={props.p.w}
        height={ALTO_PALABRA}
        rx="12"
        stroke-width="1.5"
        class="fill-card stroke-gold"
      />
      <text
        x={props.p.cx}
        y={FILA_PALABRA + ALTO_PALABRA / 2}
        text-anchor="middle"
        dominant-baseline="central"
        class="fill-foreground font-mono text-[18px] font-semibold"
      >
        {props.p.texto}
      </text>
    </g>
  );
}

function Sello(props: { x: number; w: number; texto: string; mal: boolean }) {
  let g: SVGGElement | undefined;
  onMount(() => {
    if (g && !reducido())
      gsap.fromTo(
        g,
        { scale: 1.3, opacity: 0 },
        {
          scale: 1,
          opacity: 1,
          duration: 0.3,
          delay: 0.35,
          ease: "back.out(2)",
          transformOrigin: "50% 50%",
        },
      );
  });
  return (
    <g ref={g}>
      <rect
        x={props.x}
        y={FILA_PALABRA + 4}
        width={props.w}
        height={ALTO_PALABRA - 8}
        rx="17"
        stroke-width="2"
        class={
          props.mal
            ? "fill-destructive/15 stroke-destructive"
            : "fill-card stroke-foreground/50"
        }
      />
      <text
        x={props.x + props.w / 2}
        y={FILA_PALABRA + ALTO_PALABRA / 2}
        text-anchor="middle"
        dominant-baseline="central"
        class={`font-semibold text-[15px] ${props.mal ? "fill-destructive" : "fill-foreground"}`}
      >
        {props.texto}
      </text>
    </g>
  );
}

export function Disparos(props: { foto: () => Foto; espera: () => boolean }) {
  const lista = () => props.foto().flechas;
  return (
    <Show when={lista().length}>
      <ol class="m-0 flex list-none flex-wrap gap-1.5 p-0 font-mono text-xs sm:text-sm">
        <For each={lista()}>
          {(v) => (
            <li
              data-activa={v.activa ? "" : undefined}
              class="escena-estacion rounded-lg px-2 py-1"
            >
              <span class="font-semibold">{v.rotulo ?? nombre(v.funcion)}</span>{" "}
              {num(v.hash)} mod {props.foto().m} ={" "}
              {props.espera() && v.oculta ? "?" : v.destino}
              <Show when={v.valor !== undefined}>
                <span class="text-muted-foreground"> · lee {v.valor}</span>
              </Show>
            </li>
          )}
        </For>
      </ol>
    </Show>
  );
}

export function describir(f: Foto) {
  const unos = f.bits.flatMap((b, i) => (b.valor ? [i] : []));
  return [
    `Tira de ${f.m} ${f.contadores ? "contadores" : "bits"}, ${unos.length ? `con ${unos.join(", ")} encendidos` : "toda a 0"}.`,
    f.dentro.length ? `Dentro: ${f.dentro.join(", ")}.` : "",
    f.palabra
      ? `Palabra ${f.palabra}, con flechas a ${f.flechas
          .filter((v) => !v.oculta)
          .map((v) => v.destino)
          .join(", ")}.`
      : "",
    f.veredicto ? `Respuesta: ${f.veredicto.texto}.` : "",
  ]
    .filter(Boolean)
    .join(" ");
}
