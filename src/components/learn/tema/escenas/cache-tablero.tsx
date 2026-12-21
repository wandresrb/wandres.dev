/** @jsxImportSource @solidjs/web */
import { gsap } from "gsap";
import {
  For,
  Show,
  createEffect,
  createMemo,
  onCleanup,
  untrack,
  type Accessor,
} from "solid-js";
import { tiempoNs } from "@lib/study/escenas/localidad";
import type { PasoLineas, Vista } from "@lib/study/escenas/localidad-guiones";
import { aTiempo } from "@lib/study/escenas/localidad-medidas";
import { reducido } from "./comun";
import { Estacion } from "./piezas-pila-cola";

const FILA = 38;
const PASO_FILA = 44;
const BYTES_FILA = 64;
const BYTES_CELDA = 4;
const SIN_MOVIMIENTO = 0;

interface Caja {
  x: number;
  y: number;
  w: number;
}

function geometria(v: Vista, angosto: boolean) {
  const ancho = angosto ? 340 : 760;
  const rotulo = angosto ? 30 : 78;
  const celda = (ancho - rotulo) / (BYTES_FILA / BYTES_CELDA);
  const porFila = Math.floor(BYTES_FILA / v.bytesLinea);
  const anchoLinea = (v.bytesLinea / BYTES_CELDA) * celda;
  const yCache = 22;
  const filasCache = Math.ceil(v.lineas / porFila);
  const yMemoria = yCache + filasCache * PASO_FILA + 34;
  return {
    ancho,
    alto: yMemoria + v.filas * PASO_FILA,
    rotulo,
    celda,
    porFila,
    yCache,
    yMemoria,
    hueco: (h: number): Caja => ({
      x: rotulo + (h % porFila) * anchoLinea,
      y: yCache + Math.floor(h / porFila) * PASO_FILA,
      w: anchoLinea,
    }),
    linea: (l: number): Caja => ({
      x: rotulo + (((l * v.bytesLinea) % BYTES_FILA) / BYTES_CELDA) * celda,
      y: yMemoria + Math.floor((l * v.bytesLinea) / BYTES_FILA) * PASO_FILA,
      w: anchoLinea,
    }),
  };
}

type Geometria = ReturnType<typeof geometria>;

function Bloque(props: {
  linea: number;
  vista: Vista;
  geo: Geometria;
  paso: PasoLineas;
  copia?: boolean;
}) {
  const direcciones = () =>
    Array.from(
      { length: props.vista.bytesLinea / props.vista.bytesElemento },
      (_, k) =>
        props.linea * props.vista.bytesLinea + k * props.vista.bytesElemento,
    );
  const ancho = () =>
    (props.vista.bytesElemento / BYTES_CELDA) * props.geo.celda;
  const conTexto = (d: number) =>
    ancho() >= 30 || props.paso.especial?.direccion === d;
  const texto = (d: number) =>
    props.paso.especial?.direccion === d
      ? props.paso.especial.texto
      : ancho() > 200
        ? `a[${d / props.vista.bytesElemento}]`
        : String(d / props.vista.bytesElemento);
  return (
    <For each={direcciones()}>
      {(d, k) => {
        const foco = () => props.paso.lectura?.direccion === d;
        return (
          <g>
            <rect
              x={k() * ancho() + 1}
              y="0"
              width={ancho() - 2}
              height={FILA}
              rx="5"
              stroke-width="1"
              data-foco={foco() ? "" : undefined}
              class={[
                "transition-colors duration-200",
                props.copia && !foco()
                  ? "fill-foreground/15 stroke-border"
                  : "escena-cubeta",
              ]}
            />
            <Show when={conTexto(d)}>
              <text
                x={k() * ancho() + ancho() / 2}
                y={FILA / 2}
                text-anchor="middle"
                dominant-baseline="central"
                class="fill-current font-mono text-[13px]"
              >
                {texto(d)}
              </text>
            </Show>
          </g>
        );
      }}
    </For>
  );
}

function Hueco(props: {
  h: number;
  geo: Accessor<Geometria>;
  paso: Accessor<PasoLineas>;
  adelante: Accessor<number>;
}) {
  let pieza: SVGGElement | undefined;
  let fantasma: SVGGElement | undefined;
  const linea = () => props.paso().foto.huecos[props.h];
  const caja = () => props.geo().hueco(props.h);
  const lectura = () => {
    const l = props.paso().lectura;
    return l && !l.acierto && l.hueco === props.h ? l : undefined;
  };
  const sale = () => props.paso().foto.proxima === props.h;

  createEffect(
    () => props.adelante(),
    () =>
      untrack(() => {
        const l = lectura();
        if (!l || !pieza || !fantasma || reducido()) return;
        const desde = props.geo().linea(l.linea);
        gsap.killTweensOf([pieza, fantasma]);
        gsap.fromTo(
          pieza,
          { x: desde.x - caja().x, y: desde.y - caja().y },
          { x: 0, y: 0, duration: 0.75, ease: "power2.inOut" },
        );
        if (l.expulsada !== undefined)
          gsap.fromTo(
            fantasma,
            { opacity: 1, x: 0 },
            { opacity: 0, x: 40, duration: 0.5, ease: "power2.in" },
          );
      }),
    { defer: true },
  );
  onCleanup(() => {
    if (pieza && fantasma) gsap.killTweensOf([pieza, fantasma]);
  });

  const etiqueta = () => {
    const l = linea();
    const angosto = props.geo().ancho < 500;
    if (l === null || l === undefined) return angosto ? "·" : "vacío";
    return angosto ? String(l) : `línea ${l}`;
  };

  return (
    <g>
      <Show when={props.geo().porFila === 1}>
        <text
          x={props.geo().rotulo - 8}
          y={caja().y + (sale() ? 13 : FILA / 2)}
          text-anchor="end"
          dominant-baseline="central"
          class="fill-muted-foreground font-mono text-[13px]"
        >
          {etiqueta()}
        </text>
        <Show when={sale()}>
          <text
            x={props.geo().rotulo - 8}
            y={caja().y + 28}
            text-anchor="end"
            dominant-baseline="central"
            class="fill-muted-foreground text-[11px]"
          >
            sale
          </text>
        </Show>
      </Show>
      <rect
        x={caja().x}
        y={caja().y}
        width={caja().w}
        height={FILA}
        rx="6"
        fill="none"
        stroke-width={sale() ? 1.5 : 1}
        stroke-dasharray={sale() ? "5 4" : undefined}
        class={sale() ? "stroke-foreground/70" : "stroke-foreground/25"}
      />
      <g transform={`translate(${caja().x} ${caja().y})`}>
        <g ref={fantasma} opacity={SIN_MOVIMIENTO}>
          <Show when={lectura()?.expulsada !== undefined}>
            <Bloque
              linea={lectura()!.expulsada!}
              vista={props.paso().vista}
              geo={props.geo()}
              paso={props.paso()}
            />
          </Show>
        </g>
        <g ref={pieza}>
          <Show when={linea() !== null && linea() !== undefined}>
            <Bloque
              linea={linea()!}
              vista={props.paso().vista}
              geo={props.geo()}
              paso={props.paso()}
            />
          </Show>
          <Show when={props.geo().porFila > 1 && linea() !== null}>
            <text
              x={caja().w - 5}
              y="11"
              text-anchor="end"
              dominant-baseline="central"
              class="fill-muted-foreground font-mono text-[11px]"
            >
              {linea()}
            </text>
          </Show>
        </g>
      </g>
    </g>
  );
}

function Cursor(props: { caja: Accessor<(Caja & { h: number }) | undefined> }) {
  let el: SVGGElement | undefined;
  createEffect(
    () => props.caja(),
    (c, antes) => {
      if (!el) return;
      if (!c) return void gsap.set(el, { opacity: 0 });
      if (!antes || reducido())
        return void gsap.set(el, { x: c.x, y: c.y, opacity: 1 });
      gsap.killTweensOf(el);
      gsap.to(el, {
        x: c.x,
        y: c.y,
        opacity: 1,
        duration: 0.35,
        ease: "power2.inOut",
      });
    },
  );
  onCleanup(() => el && gsap.killTweensOf(el));
  return (
    <g ref={el} aria-hidden="true" opacity={SIN_MOVIMIENTO}>
      <rect
        x="-1"
        y="-1"
        width={(props.caja()?.w ?? 0) + 2}
        height={FILA + 2}
        rx="6"
        fill="none"
        stroke-width="2.5"
        class="stroke-gold"
      />
      <path
        d={`M ${(props.caja()?.w ?? 0) / 2 - 6} -8 h 12 l -6 7 z`}
        class="fill-gold"
      />
    </g>
  );
}

export function TableroCache(props: {
  paso: Accessor<PasoLineas>;
  adelante: Accessor<number>;
  angosto: Accessor<boolean>;
  elegir?: ((linea: number) => void) | undefined;
}) {
  const v = () => props.paso().vista;
  const geo = createMemo(() => geometria(v(), props.angosto()));
  const filas = () => Array.from({ length: v().filas }, (_, f) => f);
  const lineasDeFila = (f: number) => {
    const porFila = geo().porFila;
    return Array.from({ length: porFila }, (_, k) => f * porFila + k);
  };
  const huecos = () => Array.from({ length: v().lineas }, (_, h) => h);
  const enCache = (l: number) => props.paso().foto.huecos.includes(l);

  const cursor = () => {
    const l = props.paso().lectura;
    if (!l) return undefined;
    const caja = geo().linea(l.linea);
    const b = v().bytesElemento;
    const dentro = l.direccion - l.linea * v().bytesLinea;
    return {
      x: caja.x + (dentro / BYTES_CELDA) * geo().celda,
      y: caja.y,
      w: (b / BYTES_CELDA) * geo().celda,
      h: FILA,
    };
  };

  const descripcion = () => {
    const dentro = props.paso().foto.huecos.filter((h) => h !== null);
    return `Caché con ${dentro.length} de ${v().lineas} sitios ocupados${
      dentro.length ? `: líneas ${dentro.join(", ")}` : ""
    }. Memoria de ${v().filas * geo().porFila} líneas de ${v().bytesLinea} bytes.`;
  };

  return (
    <svg
      role="group"
      aria-label={descripcion()}
      viewBox={`0 -2 ${geo().ancho} ${geo().alto + 4}`}
      class="h-auto w-full text-foreground"
    >
      <text
        x="0"
        y="10"
        class="fill-muted-foreground text-[13px] font-semibold"
      >
        Caché: {v().lineas} sitios, 1 ns
      </text>
      <text
        x="0"
        y={geo().yMemoria - 12}
        class="fill-muted-foreground text-[13px] font-semibold"
      >
        Memoria: 100 ns
      </text>

      <For each={filas()}>
        {(f) => {
          const y = () => geo().yMemoria + f * PASO_FILA;
          const primera = () => lineasDeFila(f)[0]!;
          const ultima = () => lineasDeFila(f).at(-1)!;
          const nombre = () =>
            primera() === ultima()
              ? props.angosto()
                ? String(primera())
                : `línea ${primera()}`
              : `${primera()}–${ultima()}`;
          return (
            <text
              x={geo().rotulo - 8}
              y={y() + FILA / 2}
              text-anchor="end"
              dominant-baseline="central"
              class="fill-muted-foreground font-mono text-[13px]"
            >
              {nombre()}
            </text>
          );
        }}
      </For>
      <For each={filas().flatMap(lineasDeFila)}>
        {(l) => {
          const caja = () => geo().linea(l);
          const elegir = () => props.elegir?.(l);
          return (
            <g transform={`translate(${caja().x} ${caja().y})`}>
              <Bloque
                linea={l}
                vista={v()}
                geo={geo()}
                paso={props.paso()}
                copia={enCache(l)}
              />
              <Show when={props.elegir}>
                <rect
                  role="button"
                  tabindex="0"
                  aria-label={`Línea ${l}`}
                  x="0"
                  y="-3"
                  width={caja().w}
                  height={PASO_FILA}
                  rx="6"
                  stroke-width="1.5"
                  data-elegible=""
                  class="escena-cubeta cursor-pointer fill-transparent focus-ring"
                  onClick={elegir}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault();
                      e.stopPropagation();
                      elegir();
                    }
                  }}
                />
              </Show>
            </g>
          );
        }}
      </For>

      <Cursor caja={cursor} />

      <For each={huecos()}>
        {(h) => (
          <Hueco h={h} geo={geo} paso={props.paso} adelante={props.adelante} />
        )}
      </For>
    </svg>
  );
}

export function PanelLectura(props: { paso: Accessor<PasoLineas> }) {
  const p = props.paso;
  const b = () => p().vista.bytesLinea;
  const cuenta = () => {
    const l = p().lectura;
    return l ? `${l.direccion} / ${b()} = ${l.linea}` : `dir / ${b()}`;
  };
  return (
    <div class="flex flex-col gap-2">
      <div class="grid grid-cols-2 gap-1.5 sm:grid-cols-4 sm:gap-2">
        <Estacion
          nombre={
            p().lectura ? `dirección ${p().lectura!.direccion}` : "lectura"
          }
          valor={p().nombre ?? "·"}
          activa={Boolean(p().lectura)}
        />
        <Estacion nombre="línea" valor={cuenta()} />
        <Estacion nombre="aciertos" valor={String(p().aciertos)} />
        <Estacion
          nombre="fallos"
          valor={String(p().fallos)}
          activa={p().lectura?.acierto === false}
        />
      </div>
      <p class="m-0 type-caption text-muted-foreground">
        Tiempo estimado: {p().aciertos} × 1 ns + {p().fallos} × 100 ns ={" "}
        {aTiempo(tiempoNs(p().aciertos, p().fallos))}. Es un modelo didáctico.
      </p>
    </div>
  );
}

const CASILLA = 34;

export function Mudanza(props: { antes: boolean }) {
  let nuevo: SVGGElement | undefined;
  createEffect(
    () => props.antes,
    (antes) => {
      if (antes || !nuevo || reducido()) return;
      gsap.fromTo(
        nuevo,
        { x: -CASILLA * 4, opacity: 0 },
        { x: 0, opacity: 1, duration: 0.7, ease: "power2.out" },
      );
    },
  );
  onCleanup(() => nuevo && gsap.killTweensOf(nuevo));
  const casilla = (x: number, y: number, texto: string, foco = false) => (
    <g>
      <rect
        x={x + 1}
        y={y}
        width={CASILLA - 2}
        height={CASILLA}
        rx="6"
        stroke-width="1.5"
        data-foco={foco ? "" : undefined}
        class="escena-cubeta"
      />
      <text
        x={x + CASILLA / 2}
        y={y + CASILLA / 2}
        text-anchor="middle"
        dominant-baseline="central"
        class="fill-current font-mono text-[14px]"
      >
        {texto}
      </text>
    </g>
  );
  return (
    <svg
      role="img"
      aria-label={
        props.antes
          ? "Una referencia apunta a a[2] dentro del vector. Otra apunta a un nodo."
          : "El vector se mudó a otro bloque. La referencia a a[2] apunta al sitio viejo, vacío. La del nodo sigue valiendo."
      }
      viewBox="0 0 340 190"
      class="mx-auto h-auto w-full max-w-xl text-foreground"
    >
      <text x="0" y="104" class="fill-muted-foreground text-[13px]">
        {props.antes ? "vector" : "sitio viejo"}
      </text>
      <For each={[0, 1, 2, 3]}>
        {(k) =>
          props.antes ? (
            casilla(k * CASILLA, 112, String(10 + k), k === 2)
          ) : (
            <rect
              x={k * CASILLA + 1}
              y="112"
              width={CASILLA - 2}
              height={CASILLA}
              rx="6"
              fill="none"
              stroke-width="1.5"
              stroke-dasharray="4 4"
              class="stroke-foreground/50"
            />
          )
        }
      </For>
      <text
        x={2 * CASILLA + 17}
        y="44"
        text-anchor="middle"
        class="fill-current font-mono text-[14px]"
      >
        r
      </text>
      <line
        x1={2 * CASILLA + 17}
        x2={2 * CASILLA + 17}
        y1="52"
        y2="104"
        stroke-width="2"
        stroke-dasharray={props.antes ? undefined : "5 4"}
        class={props.antes ? "stroke-foreground" : "stroke-destructive"}
      />
      <Show when={!props.antes}>
        <text
          x={2 * CASILLA + 17}
          y="24"
          text-anchor="middle"
          class="fill-destructive text-[13px] font-semibold"
        >
          ya no vale
        </text>
        <g ref={nuevo}>
          <text x="0" y="170" class="fill-muted-foreground text-[13px]">
            bloque nuevo
          </text>
          <For each={[0, 1, 2, 3]}>
            {(k) => casilla(92 + k * CASILLA, 150, String(10 + k), k === 2)}
          </For>
        </g>
      </Show>
      <text
        x="282"
        y="104"
        text-anchor="middle"
        class="fill-muted-foreground text-[13px]"
      >
        nodo
      </text>
      {casilla(265, 112, "7")}
      <text
        x="282"
        y="44"
        text-anchor="middle"
        class="fill-current font-mono text-[14px]"
      >
        q
      </text>
      <line
        x1="282"
        x2="282"
        y1="52"
        y2="104"
        stroke-width="2"
        class="stroke-foreground"
      />
    </svg>
  );
}
