/** @jsxImportSource @solidjs/web */
import { gsap } from "gsap";
import { For, Show, createEffect, onCleanup, type Accessor } from "solid-js";
import {
  CELDAS_POR_LINEA,
  LADO,
  LINEAS_MAPA,
  carreraMapas,
  carreraMatriz,
  guionCampos,
  type Campo,
  type Corredor,
  type Mapa,
  type PasoCampos,
  type PasoMapa,
  type PasoMatriz,
  type Tira,
} from "@lib/study/escenas/localidad-carreras";
import { aTiempo } from "@lib/study/escenas/localidad-medidas";
import { tiempoNs } from "@lib/study/escenas/localidad";
import { Lateral, reducido } from "./comun";
import { Tabla } from "./crecimiento-piezas";
import {
  Decir,
  usarRecorrido,
  type PasoBase,
  type Recorrido,
} from "./ed-recorrido";

function Marca(props: {
  sitio: Accessor<{ x: number; y: number } | undefined>;
  ancho: number;
  alto: number;
}) {
  let el: SVGRectElement | undefined;
  createEffect(
    () => props.sitio(),
    (s, antes) => {
      if (!el) return;
      if (!s) return void gsap.set(el, { opacity: 0 });
      if (!antes || reducido())
        return void gsap.set(el, { x: s.x, y: s.y, opacity: 1 });
      gsap.killTweensOf(el);
      gsap.to(el, {
        x: s.x,
        y: s.y,
        opacity: 1,
        duration: 0.3,
        ease: "power2.inOut",
      });
    },
  );
  onCleanup(() => el && gsap.killTweensOf(el));
  return (
    <rect
      ref={el}
      aria-hidden="true"
      width={props.ancho}
      height={props.alto}
      rx="3"
      opacity="0"
      stroke-width="2"
      class="fill-gold/40 stroke-gold"
    />
  );
}

function Cabecera(props: { titulo: string; fallos: number; aciertos: number }) {
  return (
    <div class="flex flex-wrap items-baseline justify-between gap-x-3">
      <span class="font-semibold">{props.titulo}</span>
      <span class="flex flex-wrap gap-x-2 font-mono text-sm">
        <span class="whitespace-nowrap">
          <span class="font-semibold">{props.fallos}</span> fallos
        </span>
        <span class="whitespace-nowrap text-muted-foreground">
          {aTiempo(tiempoNs(props.aciertos, props.fallos))}
        </span>
      </span>
    </div>
  );
}

const CELDA = 40;
const ANCHO_MATRIZ = CELDA * LADO;
const Y_TIRA = ANCHO_MATRIZ + 16;
const SEPARA = 4;
const CELDA_TIRA = (ANCHO_MATRIZ - (LADO - 1) * SEPARA) / (LADO * LADO);

const xTira = (k: number) => k * CELDA_TIRA + Math.floor(k / LADO) * SEPARA;

function TarjetaMatriz(props: { titulo: string; c: Accessor<Corredor> }) {
  const celdas = Array.from({ length: LADO * LADO }, (_, k) => k);
  const lineas = Array.from({ length: LADO }, (_, l) => l);
  const leida = (k: number) => {
    const n = props.c().leidas;
    const porFilas = props.titulo === "Por filas";
    const orden = porFilas ? k : (k % LADO) * LADO + Math.floor(k / LADO);
    return orden < n;
  };
  const enCache = (l: number) => props.c().huecos.includes(l);
  const celdaActual = () => props.c().celda;
  return (
    <section
      aria-label={`${props.titulo}: ${props.c().fallos} fallos en ${props.c().leidas} lecturas`}
      class="escena-estacion flex flex-col gap-2 rounded-2xl p-3"
    >
      <Cabecera
        titulo={props.titulo}
        fallos={props.c().fallos}
        aciertos={props.c().aciertos}
      />
      <svg
        aria-hidden="true"
        viewBox={`0 0 ${ANCHO_MATRIZ} ${Y_TIRA + 36}`}
        class="h-auto w-full text-foreground"
      >
        <For each={celdas}>
          {(k) => (
            <rect
              x={(k % LADO) * CELDA + 1}
              y={Math.floor(k / LADO) * CELDA + 1}
              width={CELDA - 2}
              height={CELDA - 2}
              rx="3"
              stroke-width="1"
              class={[
                "transition-colors duration-200",
                leida(k)
                  ? "fill-foreground/35 stroke-foreground/30"
                  : "fill-transparent stroke-foreground/30",
              ]}
            />
          )}
        </For>
        <Marca
          ancho={CELDA}
          alto={CELDA}
          sitio={() => {
            const k = celdaActual();
            return k === undefined
              ? undefined
              : { x: (k % LADO) * CELDA, y: Math.floor(k / LADO) * CELDA };
          }}
        />
        <For each={celdas}>
          {(k) => (
            <rect
              x={xTira(k)}
              y={Y_TIRA}
              width={CELDA_TIRA}
              height="22"
              class={[
                "transition-colors duration-200",
                leida(k) ? "fill-foreground/35" : "fill-foreground/10",
              ]}
            />
          )}
        </For>
        <For each={lineas}>
          {(l) => (
            <rect
              x={xTira(l * LADO)}
              y={Y_TIRA + 26}
              width={CELDA_TIRA * LADO}
              height="6"
              rx="3"
              class={[
                "transition-colors duration-200",
                enCache(l) ? "fill-foreground/60" : "fill-transparent",
              ]}
            />
          )}
        </For>
        <Marca
          ancho={CELDA_TIRA}
          alto={22}
          sitio={() => {
            const k = celdaActual();
            return k === undefined ? undefined : { x: xTira(k), y: Y_TIRA };
          }}
        />
      </svg>
      <div class="flex flex-wrap items-center gap-1.5 type-caption text-muted-foreground">
        Caché, filas:
        <For each={[0, 1, 2, 3]}>
          {(h) => (
            <span class="escena-estacion min-w-7 rounded-lg px-1.5 py-0.5 text-center font-mono text-foreground">
              {props.c().huecos[h] ?? "·"}
            </span>
          )}
        </For>
      </div>
    </section>
  );
}

function visto<P extends PasoBase>(r: Recorrido<P>) {
  return r.espera() ? (r.pasos()[r.i() - 1] ?? r.paso()) : r.paso();
}

const lineasDe = (
  codigo: readonly { texto: string; activa?: boolean }[],
  parado: boolean,
) =>
  codigo.map((l) => ({ texto: l.texto, activa: Boolean(l.activa) && !parado }));

export function EscenaMatriz() {
  let raiz: HTMLDivElement | undefined;
  const r = usarRecorrido<PasoMatriz>({
    raiz: () => raiz,
    inicial: carreraMatriz,
    tiempo: 1900,
  });
  const p = () => visto(r);
  return (
    <div
      ref={raiz}
      onKeyDown={r.teclas}
      class="escena vidrio not-prose flex flex-col gap-4 p-3 sm:p-5"
    >
      <div class="grid grid-cols-2 items-start gap-2 sm:gap-3">
        <TarjetaMatriz titulo="Por filas" c={() => p().filas} />
        <TarjetaMatriz titulo="Por columnas" c={() => p().columnas} />
      </div>
      <p class="m-0 type-caption text-muted-foreground">
        Arriba, la matriz. Abajo, la misma matriz en memoria: 8 líneas seguidas,
        con una barra bajo las que están en la caché.
      </p>
      <Lateral
        ancla={() => raiz}
        codigo={() => lineasDe(r.paso().codigo, Boolean(r.espera()))}
      >
        <Decir recorrido={r} />
      </Lateral>
    </div>
  );
}

const CUADRO = 40;
const COLUMNAS_MAPA = 8;
const centro = (l: number) => ({
  x: (l % COLUMNAS_MAPA) * CUADRO + CUADRO / 2,
  y: Math.floor(l / COLUMNAS_MAPA) * CUADRO + CUADRO / 2,
});

function TarjetaMapa(props: { m: Accessor<Mapa> }) {
  const cuadros = Array.from({ length: LINEAS_MAPA }, (_, l) => l);
  const ocupada = (l: number) => props.m().ruta.includes(l);
  const hechos = () => props.m().ruta.slice(0, props.m().visitados);
  const visitada = (l: number) => hechos().includes(l);
  const trazo = () =>
    hechos()
      .map((l) => `${centro(l).x},${centro(l).y}`)
      .join(" ");
  const actual = () => {
    const l = hechos().at(-1);
    if (l === undefined) return undefined;
    const c = centro(l);
    return { x: c.x - CUADRO / 2, y: c.y - CUADRO / 2 };
  };
  return (
    <section
      aria-label={`${props.m().titulo}: ${props.m().fallos} fallos en ${props.m().visitados} pasos`}
      class="escena-estacion flex min-w-0 flex-col gap-2 rounded-2xl p-2.5 sm:p-3"
    >
      <Cabecera
        titulo={props.m().titulo}
        fallos={props.m().fallos}
        aciertos={props.m().aciertos}
      />
      <svg
        aria-hidden="true"
        viewBox={`0 0 ${CUADRO * COLUMNAS_MAPA} ${CUADRO * COLUMNAS_MAPA}`}
        class="h-auto w-full text-foreground"
      >
        <For each={cuadros}>
          {(l) => (
            <rect
              x={(l % COLUMNAS_MAPA) * CUADRO + 2}
              y={Math.floor(l / COLUMNAS_MAPA) * CUADRO + 2}
              width={CUADRO - 4}
              height={CUADRO - 4}
              rx="5"
              stroke-width="1.5"
              class={[
                "transition-colors duration-200 stroke-foreground/25",
                visitada(l)
                  ? "fill-foreground/40"
                  : ocupada(l)
                    ? "fill-foreground/15"
                    : "fill-transparent",
              ]}
            />
          )}
        </For>
        <polyline
          points={trazo()}
          fill="none"
          stroke-width="2"
          stroke-linejoin="round"
          class="stroke-foreground/70"
        />
        <Marca ancho={CUADRO} alto={CUADRO} sitio={actual} />
      </svg>
    </section>
  );
}

export function EscenaMapas() {
  let raiz: HTMLDivElement | undefined;
  const r = usarRecorrido<PasoMapa>({
    raiz: () => raiz,
    inicial: carreraMapas,
    tiempo: 2000,
  });
  const p = () => visto(r);
  return (
    <div
      ref={raiz}
      onKeyDown={r.teclas}
      class="escena vidrio not-prose flex flex-col gap-4 p-3 sm:p-5"
    >
      <div class="grid grid-cols-2 items-start gap-2 sm:gap-3">
        <TarjetaMapa m={() => p().array} />
        <TarjetaMapa m={() => p().lista} />
      </div>
      <p class="m-0 type-caption text-muted-foreground">
        Cada cuadro es una línea de 64 bytes. Relleno fuerte: ya leída. Suave:
        ocupada sin leer. La caché tiene 4 sitios en los dos lados.
      </p>
      <Show when={p().tabla} keyed>
        {(t) => <Tabla columnas={t.columnas} filas={t.filas} />}
      </Show>
      <Lateral
        ancla={() => raiz}
        codigo={() => lineasDe(r.paso().codigo, Boolean(r.espera()))}
      >
        <Decir recorrido={r} />
      </Lateral>
    </div>
  );
}

const ANCHO_CELDA = 40;
const ALTO_CELDA = 26;

function TarjetaTira(props: { t: Accessor<Tira> }) {
  const filas = () => Math.ceil(props.t().celdas.length / CELDAS_POR_LINEA);
  const enCache = (f: number) => props.t().huecos.includes(f);
  const clase = (c: Campo) =>
    c === "p" ? "fill-current font-semibold" : "fill-muted-foreground";
  const sitio = (k: number) => ({
    x: (k % CELDAS_POR_LINEA) * ANCHO_CELDA,
    y: Math.floor(k / CELDAS_POR_LINEA) * ALTO_CELDA,
  });
  const actual = () => {
    const k = props.t().cursor;
    return k === undefined ? undefined : sitio(k);
  };
  return (
    <section
      aria-label={`${props.t().titulo}: ${props.t().fallos} fallos en ${props.t().leidas} lecturas`}
      class="escena-estacion flex min-w-0 flex-col gap-2 rounded-2xl p-2.5 sm:p-3"
    >
      <Cabecera
        titulo={props.t().titulo}
        fallos={props.t().fallos}
        aciertos={props.t().aciertos}
      />
      <svg
        aria-hidden="true"
        viewBox={`0 0 ${ANCHO_CELDA * CELDAS_POR_LINEA} ${filas() * ALTO_CELDA}`}
        class="h-auto w-full text-foreground"
      >
        <For each={Array.from({ length: filas() }, (_, f) => f)}>
          {(f) => (
            <rect
              x="0"
              y={f * ALTO_CELDA + 1}
              width={ANCHO_CELDA * CELDAS_POR_LINEA}
              height={ALTO_CELDA - 2}
              rx="5"
              stroke-width="1"
              class={[
                "transition-colors duration-200 stroke-foreground/25",
                enCache(f) ? "fill-foreground/20" : "fill-transparent",
              ]}
            />
          )}
        </For>
        <For each={props.t().celdas}>
          {(c, k) => (
            <text
              x={sitio(k()).x + ANCHO_CELDA / 2}
              y={sitio(k()).y + ALTO_CELDA / 2}
              text-anchor="middle"
              dominant-baseline="central"
              class={["font-mono text-[15px]", clase(c)]}
            >
              {c}
            </text>
          )}
        </For>
        <Marca ancho={ANCHO_CELDA} alto={ALTO_CELDA} sitio={actual} />
      </svg>
    </section>
  );
}

export function EscenaCampos() {
  let raiz: HTMLDivElement | undefined;
  const r = usarRecorrido<PasoCampos>({
    raiz: () => raiz,
    inicial: guionCampos,
    tiempo: 2200,
  });
  const p = () => visto(r);
  return (
    <div
      ref={raiz}
      onKeyDown={r.teclas}
      class="escena vidrio not-prose flex flex-col gap-4 p-3 sm:p-5"
    >
      <div class="grid grid-cols-2 items-start gap-2 sm:gap-3">
        <TarjetaTira t={() => p().aos} />
        <TarjetaTira t={() => p().soa} />
      </div>
      <p class="m-0 type-caption text-muted-foreground">
        Cada fila es una línea. Sombreada: está en la caché, con todo lo que
        trae. p posición, v velocidad, c color.
      </p>
      <Show when={p().tabla} keyed>
        {(t) => <Tabla columnas={t.columnas} filas={t.filas} />}
      </Show>
      <Lateral
        ancla={() => raiz}
        codigo={() => lineasDe(r.paso().codigo, Boolean(r.espera()))}
      >
        <Decir recorrido={r} />
      </Lateral>
    </div>
  );
}
