/** @jsxImportSource solid-js */
import { gsap } from "gsap";
import {
  For,
  Index,
  Show,
  createEffect,
  createMemo,
  createSignal,
  createUniqueId,
  on,
} from "solid-js";
import {
  INICIAL,
  RETOS,
  ejecutar,
  guion,
  retosLogrados,
  type Capitulo,
  type Evento,
} from "@lib/study/escenas/meson-lenguaje";
import { Lateral, PRINCIPAL, reducido } from "./comun";
import { Relato, Retos, usarAngosto, usarGuion } from "./meson-comun";

interface Medidas {
  ancho: number;
  alto: number;
  varW: number;
  valX: number;
  valW: number;
  varH: number;
  lineaH: number;
  cabeza: number;
  letra: string;
  chica: string;
  cabe: number;
  nombre: number;
}
const NORMAL: Medidas = {
  ancho: 760,
  alto: 640,
  varW: 216,
  valX: 306,
  valW: 450,
  varH: 84,
  lineaH: 30,
  cabeza: 40,
  letra: "text-[20px]",
  chica: "text-[18px]",
  cabe: 34,
  nombre: 15,
};
const CHICO: Medidas = {
  ancho: 340,
  alto: 430,
  varW: 108,
  valX: 138,
  valW: 200,
  varH: 50,
  lineaH: 20,
  cabeza: 26,
  letra: "text-[13px]",
  chica: "text-[12px]",
  cabe: 23,
  nombre: 11,
};

function partir(texto: string, cabe: number) {
  const lineas: string[] = [];
  let actual = "";
  for (const trozo of texto.split(/(?<=, )/)) {
    if (actual && (actual + trozo).trimEnd().length > cabe) {
      lineas.push(actual.trimEnd());
      actual = "";
    }
    actual += trozo;
    while (actual.length > cabe) {
      lineas.push(actual.slice(0, cabe));
      actual = actual.slice(cabe);
    }
  }
  if (actual) lineas.push(actual.trimEnd());
  return lineas.length ? lineas : [""];
}

const recorte = (t: string, n: number) =>
  t.length > n ? `${t.slice(0, n - 1)}…` : t;

function repartir(alturas: readonly number[], alto: number, maxHueco: number) {
  const suma = alturas.reduce((a, b) => a + b, 0);
  const hueco = Math.min(
    maxHueco,
    Math.max(12, (alto - suma) / (alturas.length + 1)),
  );
  const total = suma + hueco * (alturas.length - 1);
  let y = Math.max(4, (alto - total) / 2);
  const ys = alturas.map((h) => {
    const este = y;
    y += h + hueco;
    return este;
  });
  return { ys, fin: y - hueco + 4 };
}

function colocar(e: Evento, m: Medidas, base: number) {
  const valores = e.valores.map((v) => {
    const lineas = partir(v.texto, m.cabe);
    return { v, lineas, h: m.cabeza + lineas.length * m.lineaH + 14 };
  });
  const a = repartir(
    valores.map((v) => v.h),
    base,
    m.varH,
  );
  const b = repartir(
    e.variables.map(() => m.varH),
    base,
    m.varH,
  );
  const alto = Math.max(base, a.fin, b.fin);
  const lugar = new Map<number, number>();
  valores.forEach((v, i) => lugar.set(v.v.id, a.ys[i]! + v.h / 2));
  return {
    alto,
    valores: valores.map((v, i) => ({
      ...v,
      y: a.ys[i]!,
      nuevo: e.nuevos.includes(v.v.id),
    })),
    variables: e.variables.map((x, i) => ({
      ...x,
      y: b.ys[i]!,
      nuevo: e.nuevos.includes(x.valor),
      d: (() => {
        const y1 = b.ys[i]! + m.varH / 2;
        const y2 = lugar.get(x.valor) ?? y1;
        const x1 = m.varW + 2;
        const x2 = m.valX - 8;
        const c = (x2 - x1) / 2;
        return `M${x1} ${y1} C${x1 + c} ${y1} ${x2 - c} ${y2} ${x2} ${y2}`;
      })(),
    })),
  };
}

const describir = (e: Evento | undefined) => {
  if (!e?.variables.length) return "Todavía no hay variables.";
  return e.variables
    .map(
      (x) =>
        `${x.nombre} apunta a ${e.valores.find((v) => v.id === x.valor)?.texto ?? ""}`,
    )
    .join("; ");
};

function Cajas(props: {
  evento: () => Evento | undefined;
  angosto: () => boolean;
  base: () => number | undefined;
  etiqueta: () => string;
}) {
  const punta = createUniqueId();
  let svg: SVGSVGElement | undefined;
  const m = () => (props.angosto() ? CHICO : NORMAL);
  const alto = () => (props.base() ?? 1) * m().alto;
  const geo = createMemo(() => {
    const e = props.evento();
    return e
      ? colocar(e, m(), alto())
      : { alto: alto(), valores: [], variables: [] };
  });
  createEffect(
    on(
      () => props.evento()?.nuevos,
      (nuevos) => {
        if (!svg || !nuevos?.length || reducido()) return;
        gsap.fromTo(
          svg.querySelectorAll("[data-nuevo] .lengua-caja"),
          { scale: 1.06 },
          {
            scale: 1,
            duration: 0.35,
            ease: "back.out(2)",
            transformOrigin: "50% 50%",
            clearProps: "transform",
          },
        );
      },
      { defer: true },
    ),
  );
  return (
    <svg
      ref={svg}
      role="img"
      aria-label={`${props.etiqueta()}. ${describir(props.evento())}`}
      viewBox={`0 0 ${m().ancho} ${geo().alto}`}
      class="h-auto w-full text-foreground"
    >
      <defs>
        <marker
          id={punta}
          viewBox="0 0 8 8"
          refX="1"
          refY="4"
          markerWidth="6"
          markerHeight="6"
          orient="auto"
        >
          <path d="M0 0 L8 4 L0 8 Z" class="grafo-punta" />
        </marker>
      </defs>
      <Show when={!geo().variables.length}>
        <text
          x={m().ancho / 2}
          y={geo().alto / 2}
          text-anchor="middle"
          class={`lengua-tipo ${m().letra}`}
        >
          Todavía no hay variables
        </text>
      </Show>
      <For each={geo().variables}>
        {(v) => (
          <path
            d={v.d}
            class="lengua-flecha"
            data-nuevo={v.nuevo ? "" : undefined}
            marker-end={`url(#${punta})`}
          />
        )}
      </For>
      <Index each={geo().variables}>
        {(v) => (
          <g>
            <rect
              class="lengua-caja"
              x="2"
              y={v().y}
              width={m().varW}
              height={m().varH}
              rx="14"
            />
            <text
              x={2 + m().varW / 2}
              y={v().y + m().varH / 2}
              text-anchor="middle"
              dominant-baseline="central"
              class={`fill-current font-mono font-semibold ${m().letra}`}
            >
              {recorte(v().nombre, m().nombre)}
            </text>
          </g>
        )}
      </Index>
      <Index each={geo().valores}>
        {(v) => (
          <g class="lengua-valor" data-nuevo={v().nuevo ? "" : undefined}>
            <rect
              class="lengua-caja"
              x={m().valX}
              y={v().y}
              width={m().valW}
              height={v().h}
              rx="14"
            />
            <text
              x={m().valX + 12}
              y={v().y + m().cabeza * 0.68}
              class={`lengua-tipo ${m().chica}`}
            >
              {v().v.tipo}
            </text>
            <Index each={v().lineas}>
              {(l, k) => (
                <text
                  x={m().valX + 12}
                  y={v().y + m().cabeza + (k + 0.75) * m().lineaH}
                  class={`fill-current font-mono ${m().letra}`}
                >
                  {l()}
                </text>
              )}
            </Index>
          </g>
        )}
      </Index>
    </svg>
  );
}

function Recorrido(props: { evento: () => Evento | undefined }) {
  const lista = () => props.evento()?.recorrido ?? [];
  return (
    <ol
      aria-label="Orden en que corren los archivos"
      class="m-0 flex list-none flex-wrap items-center gap-2 p-0"
    >
      <For each={lista()}>
        {(archivo, k) => (
          <li
            aria-current={k() === lista().length - 1 ? "step" : undefined}
            class={`lengua-tira rounded-xl px-3 py-2 font-mono text-xs ${
              k() === lista().length - 1
                ? "font-semibold text-gold-text"
                : "text-muted-foreground"
            }`}
          >
            {k() + 1}. {archivo}
          </li>
        )}
      </For>
    </ol>
  );
}

function Debajo(props: {
  evento: () => Evento | undefined;
  real: () => boolean;
}) {
  const objetivos = () => props.evento()?.objetivos ?? [];
  const salida = () => props.evento()?.salida ?? [];
  return (
    <>
      <Show when={objetivos().length}>
        <ul class="m-0 flex list-none flex-col gap-1 p-0">
          <For each={objetivos()}>
            {(o) => (
              <li class="lengua-tira rounded-xl p-3 font-mono text-sm break-words sm:text-base">
                {o.nombre}: {o.fuentes.join(", ")}
                <Show when={o.argumentos}>
                  {(a) => (
                    <span class="block text-muted-foreground">
                      {Object.entries(a())
                        .map(([k, v]) => `${k}: ${v}`)
                        .join(" · ")}
                    </span>
                  )}
                </Show>
              </li>
            )}
          </For>
        </ul>
      </Show>
      <Show when={salida().length}>
        <div class="flex flex-col gap-1">
          <p class="m-0 type-caption text-muted-foreground">
            {props.real()
              ? "Salida copiada de Meson 1.12.1"
              : "Salida del modelo, ilustrativa"}
          </p>
          <pre class="lengua-tira m-0 rounded-xl p-3 font-mono text-xs whitespace-pre-wrap">
            {salida().join("\n")}
          </pre>
        </div>
      </Show>
      <Show when={props.evento()?.error}>
        <div class="lengua-error flex flex-col gap-1 rounded-xl p-3">
          <p class="m-0 type-caption">
            {props.evento()?.errorReal
              ? "Mensaje copiado de Meson 1.12.1"
              : "Mensaje del modelo, no el texto de Meson"}
          </p>
          <p class="m-0 font-mono text-xs break-words">
            {props.evento()?.error}
          </p>
        </div>
      </Show>
    </>
  );
}

export default function EscenaLenguaje(props: {
  capitulo: Capitulo | "libre";
}) {
  const libre = props.capitulo === "libre";
  const capitulo = props.capitulo === "libre" ? "valores" : props.capitulo;
  const GUION = guion(capitulo);
  const pasos = () => GUION;
  const [aviso, setAviso] = createSignal("");

  const [texto, setTexto] = createSignal(INICIAL);
  const [traza, setTraza] = createSignal(ejecutar(INICIAL));
  const [logrados, setLogrados] = createSignal<ReadonlySet<string>>(new Set());
  const correr = () => {
    const t = ejecutar(texto());
    setTraza(t);
    setLogrados(new Set([...logrados(), ...retosLogrados(texto(), t)]));
  };

  let raiz: HTMLDivElement | undefined;
  const angosto = usarAngosto(() => raiz);
  const {
    i,
    paso,
    espera,
    resolver,
    reiniciar: alInicio,
  } = usarGuion({
    ancla: () => raiz,
    pasos,
    libre,
    alMoverse: () => setAviso(""),
  });

  const responder = (o: string) => {
    const p = espera();
    if (!p) return;
    if (o === p.respuesta) resolver();
    else setAviso(p.pista);
  };
  const reiniciar = () => {
    if (libre) {
      setTexto(INICIAL);
      setTraza(ejecutar(INICIAL));
    } else alInicio();
    setAviso("");
  };

  const evento = () => (libre ? traza().eventos.at(-1) : paso().evento);
  const sinCajas = () =>
    !libre &&
    !evento()?.variables.length &&
    Boolean(evento()?.objetivos.length);
  const conCarpetas = capitulo === "carpetas" && !libre;
  const vacio = () => !libre && !sinCajas() && !evento()?.variables.length;
  const lineas = () => {
    if (libre) {
      const mala = traza().error?.linea;
      return texto()
        .split("\n")
        .map((t, k) => ({ texto: t, activa: k === mala }));
    }
    return paso().codigo.map((t, k) => ({
      texto: t,
      activa: k === paso().linea,
    }));
  };
  const relato = () => {
    if (!libre) return paso().texto;
    const t = traza();
    const n = t.eventos.length;
    return t.error
      ? `Se detuvo en la línea ${t.error.linea + 1}.`
      : `Corrió entero, en ${n} ${n === 1 ? "paso" : "pasos"}. Cambia el texto y ejecútalo otra vez.`;
  };

  return (
    <div
      ref={raiz}
      class="escena vidrio not-prose flex flex-col gap-4 p-3 sm:p-5"
    >
      <Show when={libre}>
        <div class="flex flex-col gap-2">
          <label
            for={`${props.capitulo}-fuente`}
            class="type-caption text-muted-foreground"
          >
            Tu meson.build
          </label>
          <textarea
            id={`${props.capitulo}-fuente`}
            spellcheck={false}
            rows={7}
            class="lengua-editor w-full rounded-xl p-3 font-mono text-sm focus-ring"
            value={texto()}
            onInput={(e) => setTexto(e.currentTarget.value)}
          />
          <button
            type="button"
            class={`${PRINCIPAL} self-start`}
            onClick={correr}
          >
            Ejecutar
          </button>
        </div>
      </Show>

      <Show when={conCarpetas}>
        <Recorrido evento={evento} />
      </Show>

      <Show when={vacio()}>
        <ol
          aria-label="Archivo que va a correr"
          class="escena-codigo lengua-archivo m-0 flex flex-1 list-none flex-col justify-center rounded-2xl p-4 font-mono text-(--syntax-foreground)"
        >
          <For each={paso().codigo}>
            {(t, k) => (
              <li
                class="op-linea"
                data-foco={k() === paso().linea ? "" : undefined}
              >
                {t}
              </li>
            )}
          </For>
        </ol>
      </Show>

      <Show when={!sinCajas() && !vacio()}>
        <Cajas
          evento={evento}
          angosto={angosto}
          base={() => (libre ? 0.6 : conCarpetas ? 0.75 : undefined)}
          etiqueta={() =>
            libre
              ? "Variables de tu archivo"
              : `Variables y valores, paso ${i() + 1} de ${GUION.length}`
          }
        />
      </Show>

      <Debajo evento={evento} real={() => !libre && paso().real === true} />

      <Show when={libre}>
        <div class="border-t border-border pt-4">
          <Retos retos={RETOS} logrados={logrados} />
        </div>
      </Show>

      <Lateral ancla={() => raiz} codigo={lineas}>
        <Relato
          texto={relato}
          aviso={aviso}
          opciones={() => espera()?.opciones}
          alElegir={responder}
          alReiniciar={reiniciar}
        />
      </Lateral>
    </div>
  );
}
