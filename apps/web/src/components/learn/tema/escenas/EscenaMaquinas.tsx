/** @jsxImportSource @solidjs/web */
import { styled } from "@ui/solid/style";
import { For, Match, Show, Switch, createEffect } from "solid-js";
import { createMemo, createSignal } from "@lib/reactivo";
import { gsap } from "gsap";
import {
  AARCH64_INI,
  MESON_BUILD,
  PLACA,
  PORTATIL,
  PREGUNTAS,
  ejecutar,
  guionArchivo,
  guionCapas,
  guionFallos,
  guionMaquinas,
  guionNative,
  guionNativo,
  guionPkgConfig,
  guionPreguntar,
  guionPreguntas,
  guionTarget,
  type Config,
  type PasoZonas,
  type Tarjeta,
  type Tramo,
  type Zona,
} from "@lib/study/escenas/meson-compilacion-cruzada";
import { BOTON, DISCRETO, Lateral, PRINCIPAL, reducido } from "./comun";
import { Eleccion, Retos, usarAngosto, usarGuion } from "./meson-comun";

type Id = "c1" | "gen" | "pal" | "c2" | "visor";
const IDS: readonly Id[] = ["c1", "gen", "pal", "c2", "visor"];

interface Medidas {
  ancho: number;
  alto: number;
  w: number;
  h: number;
  letra: string;
  chica: string;
  sube: number;
  baja: number;
  rotulo: number;
  build: { x: number; y: number; w: number; h: number };
  host: { x: number; y: number; w: number; h: number };
  lugar: Record<Id, { x: number; y: number }>;
  visorFuera: { x: number; y: number };
}

const NORMAL: Medidas = {
  ancho: 760,
  alto: 646,
  w: 216,
  h: 120,
  letra: "text-[24px]",
  chica: "text-[19px]",
  sube: 15,
  baja: 21,
  rotulo: 32,
  build: { x: 1, y: 1, w: 758, h: 410 },
  host: { x: 1, y: 423, w: 758, h: 222 },
  lugar: {
    c1: { x: 24, y: 62 },
    gen: { x: 272, y: 62 },
    pal: { x: 520, y: 62 },
    c2: { x: 24, y: 262 },
    visor: { x: 272, y: 262 },
  },
  visorFuera: { x: 272, y: 490 },
};

const CHICO: Medidas = {
  ancho: 340,
  alto: 440,
  w: 100,
  h: 72,
  letra: "text-[13px]",
  chica: "text-[12px]",
  sube: 10,
  baja: 12,
  rotulo: 24,
  build: { x: 1, y: 1, w: 338, h: 272 },
  host: { x: 1, y: 284, w: 338, h: 155 },
  lugar: {
    c1: { x: 8, y: 44 },
    gen: { x: 120, y: 44 },
    pal: { x: 232, y: 44 },
    c2: { x: 8, y: 180 },
    visor: { x: 120, y: 180 },
  },
  visorFuera: { x: 120, y: 336 },
};

const autor = (t: Tramo): Id =>
  t.salida === "paleta.hpp"
    ? "gen"
    : t.salida === "visor" || t.para === PLACA
      ? "c2"
      : "c1";
const destino: Record<string, Id> = {
  gen_paleta: "gen",
  "paleta.hpp": "pal",
  visor: "visor",
};

interface Arco {
  de: Id;
  a: Id;
  roto: boolean;
}

function recta(
  a: { x: number; y: number },
  b: { x: number; y: number },
  m: Medidas,
) {
  const ax = a.x + m.w / 2;
  const ay = a.y + m.h / 2;
  const bx = b.x + m.w / 2;
  const by = b.y + m.h / 2;
  const dx = bx - ax;
  const dy = by - ay;
  const borde = Math.min(
    dx ? m.w / 2 / Math.abs(dx) : Infinity,
    dy ? m.h / 2 / Math.abs(dy) : Infinity,
  );
  const punta = borde + 8 / Math.hypot(dx, dy);
  return `M${ax + dx * borde} ${ay + dy * borde} L${bx - dx * punta} ${by - dy * punta}`;
}

function LienzoMaquinas(props: {
  config: () => Config;
  tramos: () => readonly Tramo[];
  hasta: () => number;
  copiado: () => boolean;
  fallaSetup: () => boolean;
  angosto: () => boolean;
}) {
  const m = () => (props.angosto() ? CHICO : NORMAL);
  const vistos = createMemo(() => props.tramos().slice(0, props.hasta()));
  const ultimo = () => vistos().at(-1);
  const roto = () => props.fallaSetup();
  const lugar = (id: Id) =>
    id === "visor" && props.copiado() ? m().visorFuera : m().lugar[id];
  const arcos = createMemo(() => {
    const lista: Arco[] = roto() ? [{ de: "gen", a: "pal", roto: true }] : [];
    for (const t of vistos()) {
      if (t.salida === "visor" && t.resultado === "hecho")
        lista.push({ de: "pal", a: "c2", roto: false });
      if (t.resultado === "sin correr") continue;
      lista.push({ de: autor(t), a: destino[t.salida]!, roto: false });
    }
    return lista;
  });

  const uso = (id: Id) => {
    if (id === "gen" || id === "visor") {
      const salida = id === "gen" ? "gen_paleta" : "visor";
      return props.tramos().find((t) => t.salida === salida)?.para;
    }
    if (id === "pal") return undefined;
    return PORTATIL;
  };
  const etiqueta = (id: Id) => {
    if (id === "gen") return "gen_paleta";
    if (id === "pal") return "paleta.hpp";
    if (id === "visor") return "visor";
    if (id === "c1" || !props.config().cruzado) return "g++";
    return "g++ aarch64";
  };
  const sub = (id: Id) => {
    if (id === "pal") return "archivo";
    if (id === "gen" && roto()) return "sin exe_wrapper";
    return uso(id) ?? "";
  };
  const estado = (id: Id) => {
    if (id === "gen" && roto()) return "roto";
    const hecho = vistos().some(
      (t) =>
        t.resultado === "hecho" &&
        (autor(t) === id || destino[t.salida] === id),
    );
    if (id === "gen" && vistos().length) return "hecho";
    return hecho ? "hecho" : "espera";
  };
  const activo = (id: Id) => {
    const t = ultimo();
    return t !== undefined && destino[t.salida] === id && props.hasta() < 3;
  };
  const descripcion = () => {
    const c = props.config();
    const partes = vistos().map(
      (t) => `${t.programa} corre en ${t.corre} para ${t.salida}`,
    );
    const nada = roto()
      ? "meson setup se detiene: gen_paleta es de aarch64 y nadie puede ejecutarlo en tu portátil"
      : "Nada ha corrido todavía";
    return `${c.cruzado ? "Build cruzado" : "Build nativo"}. ${partes.join(". ") || nada}.`;
  };

  let dibujo: SVGSVGElement | undefined;
  createEffect(
    () => roto(),
    (r) => {
      if (!r || !dibujo || reducido()) return;
      gsap.fromTo(
        dibujo.querySelector('[data-estado="roto"] .maq-nodo'),
        { x: -5 },
        {
          x: 0,
          duration: 0.4,
          ease: "elastic.out(1, 0.3)",
          clearProps: "transform",
        },
      );
    },
  );

  return (
    <div class="flex flex-col gap-2">
      <svg
        ref={dibujo}
        role="img"
        aria-label={descripcion()}
        viewBox={`0 0 ${m().ancho} ${m().alto}`}
        class="h-auto w-full text-foreground"
      >
        <defs>
          <marker
            id="maq-punta"
            viewBox="0 0 8 8"
            refX="1"
            refY="4"
            markerWidth="7"
            markerHeight="7"
            orient="auto"
          >
            <path d="M0 0 L8 4 L0 8 Z" class="grafo-punta" />
          </marker>
        </defs>
        <rect
          class="maq-zona"
          data-lado="build"
          x={m().build.x}
          y={m().build.y}
          width={m().build.w}
          height={m().build.h}
          rx="16"
        />
        <text
          x={m().build.x + 14}
          y={m().build.y + m().rotulo}
          class={`fill-current font-semibold ${m().chica}`}
        >
          {props.config().cruzado
            ? `Build: tu portátil, ${PORTATIL}`
            : `Build y host: tu portátil, ${PORTATIL}`}
        </text>
        <rect
          class="maq-zona"
          data-lado="host"
          data-vacia={props.config().cruzado ? undefined : ""}
          x={m().host.x}
          y={m().host.y}
          width={m().host.w}
          height={m().host.h}
          rx="16"
        />
        <text
          x={m().host.x + 14}
          y={m().host.y + m().rotulo}
          class={`fill-current font-semibold ${m().chica}`}
        >
          {props.config().cruzado
            ? `Host: la placa, ${PLACA}`
            : "No hay otra máquina"}
        </text>
        <For each={arcos()}>
          {(a) => (
            <path
              class="maq-arco"
              data-roto={a.roto ? "" : undefined}
              d={recta(lugar(a.de), lugar(a.a), m())}
              marker-end="url(#maq-punta)"
            />
          )}
        </For>
        <For each={IDS}>
          {(id) => (
            <g
              class="maq-grupo"
              data-maquina={
                uso(id) === undefined
                  ? undefined
                  : uso(id) === PORTATIL
                    ? "build"
                    : "host"
              }
              data-estado={estado(id)}
              data-activo={activo(id) ? "" : undefined}
              ref={styled(() => ({
                transform: `translate(${lugar(id).x}px, ${lugar(id).y}px)`,
              }))}
            >
              <rect class="maq-nodo" width={m().w} height={m().h} rx="12" />
              <text
                x={m().w / 2}
                y={m().h / 2 - (sub(id) ? m().sube : 0)}
                text-anchor="middle"
                dominant-baseline="central"
                class={`fill-current font-mono font-semibold ${m().letra}`}
              >
                {etiqueta(id)}
              </text>
              <text
                x={m().w / 2}
                y={m().h / 2 + m().baja}
                text-anchor="middle"
                dominant-baseline="central"
                class={`fill-current ${m().chica}`}
              >
                {sub(id)}
              </text>
            </g>
          )}
        </For>
      </svg>
      <p class="m-0 flex flex-wrap items-center gap-x-4 gap-y-1 type-caption text-muted-foreground">
        <span class="flex items-center gap-1.5">
          <span class="maq-muestra" data-maquina="build" aria-hidden="true" />
          Corre en {PORTATIL}
        </span>
        <span class="flex items-center gap-1.5">
          <span class="maq-muestra" data-maquina="host" aria-hidden="true" />
          Corre en {PLACA}
        </span>
      </p>
    </div>
  );
}

function Maquinas() {
  const pasosFijos = guionMaquinas();
  const pasos = () => pasosFijos;
  const [aviso, setAviso] = createSignal("");
  let raiz: HTMLDivElement | undefined;
  const angosto = usarAngosto(() => raiz);
  const { paso, espera, resolver, reiniciar } = usarGuion({
    ancla: () => raiz,
    pasos,
    alMoverse: () => setAviso(""),
  });
  const elegir = (id: string) => {
    const p = espera();
    if (!p) return;
    if (id === p.respuesta) resolver();
    else setAviso(p.pista);
  };
  const lineas = () =>
    MESON_BUILD.map((texto, k) => ({
      texto: k === 4 && !paso().config.native ? "  )" : texto,
      activa: paso().lineas.includes(k),
    }));
  return (
    <div
      ref={raiz}
      class="escena vidrio not-prose flex flex-col gap-4 p-3 sm:p-5"
    >
      <LienzoMaquinas
        config={() => paso().config}
        tramos={() => ejecutar(paso().config).tramos}
        hasta={() => paso().hasta}
        copiado={() => paso().copiado === true}
        fallaSetup={() => paso().fallaSetup === true}
        angosto={angosto}
      />
      <Lateral ancla={() => raiz} codigo={lineas}>
        <div aria-live="polite" class="min-h-16 type-body">
          <p class="m-0">{paso().texto}</p>
          <Show when={aviso()}>
            <p class="m-0 mt-2 text-muted-foreground">{aviso()}</p>
          </Show>
        </div>
        <Show when={espera()} keyed>
          {(p) => (
            <Eleccion
              pregunta={p.pregunta}
              opciones={p.opciones}
              alElegir={elegir}
            />
          )}
        </Show>
        <button
          type="button"
          class={`${DISCRETO} self-start`}
          onClick={reiniciar}
        >
          Reiniciar
        </button>
      </Lateral>
    </div>
  );
}

function Archivo() {
  const pasosFijos = guionArchivo();
  const pasos = () => pasosFijos;
  const [aviso, setAviso] = createSignal("");
  let raiz: HTMLDivElement | undefined;
  const angosto = usarAngosto(() => raiz);
  const { paso, espera, resolver, reiniciar } = usarGuion({
    ancla: () => raiz,
    pasos,
    alMoverse: () => setAviso(""),
  });
  const elegir = (id: string) => {
    const p = espera();
    if (!p) return;
    if (id === p.respuesta) resolver();
    else setAviso(p.pista);
  };
  const lineas = () =>
    AARCH64_INI.map((texto, k) => ({
      texto,
      activa: paso().lineas.includes(k),
    }));
  return (
    <div
      ref={raiz}
      class="escena vidrio not-prose flex flex-col gap-4 p-3 sm:p-5"
    >
      <div class="flex flex-1 flex-col gap-2">
        <h3 class="m-0 type-label">
          Lo que tu proyecto pregunta, con aarch64.ini
        </h3>
        <ul
          class={`m-0 grid flex-1 list-none auto-rows-fr gap-2 p-0 ${angosto() ? "grid-cols-1" : "grid-cols-2"}`}
        >
          <For each={PREGUNTAS}>
            {(q) => (
              <li
                class="escena-estacion flex min-w-0 flex-col justify-center gap-1 rounded-xl px-3 py-2"
                data-activa={paso().activas.includes(q.id) ? "" : undefined}
              >
                <code class="font-mono text-sm break-words sm:text-base">
                  {q.pregunta}
                </code>
                <span class="font-mono text-sm break-all text-muted-foreground sm:text-base">
                  {paso().respuestas[q.id] ?? "sin respuesta"}
                </span>
              </li>
            )}
          </For>
        </ul>
      </div>
      <Show when={paso().casos} keyed>
        {(casos) => (
          <div class="flex flex-col gap-1.5">
            <h3 class="m-0 type-label">meson.can_run_host_binaries()</h3>
            <ul class="m-0 flex list-none flex-col gap-1 p-0 type-body-sm">
              <For each={casos}>
                {(c) => (
                  <li class="flex justify-between gap-3">
                    <span>{c.caso}</span>
                    <code class="font-mono">{c.puede ? "true" : "false"}</code>
                  </li>
                )}
              </For>
            </ul>
          </div>
        )}
      </Show>
      <Lateral ancla={() => raiz} codigo={lineas}>
        <div aria-live="polite" class="min-h-16 type-body">
          <p class="m-0">{paso().texto}</p>
          <Show when={aviso()}>
            <p class="m-0 mt-2 text-muted-foreground">{aviso()}</p>
          </Show>
        </div>
        <Show when={espera()} keyed>
          {(p) => (
            <Eleccion
              pregunta={p.pregunta}
              opciones={p.opciones}
              alElegir={elegir}
            />
          )}
        </Show>
        <button
          type="button"
          class={`${DISCRETO} self-start`}
          onClick={reiniciar}
        >
          Reiniciar
        </button>
      </Lateral>
    </div>
  );
}

function Tablero(props: {
  zonas: () => readonly Zona[];
  tarjetas: () => readonly Tarjeta[];
  angosto: () => boolean;
}) {
  let caja: HTMLDivElement | undefined;
  const bandeja = () => props.tarjetas().filter((t) => t.zona === null);
  const de = (zona: string) => props.tarjetas().filter((t) => t.zona === zona);
  const activa = () => props.tarjetas().find((t) => t.estado === "activa");
  createEffect(
    () => {
      const a = activa();
      return a ? `${a.id}@${a.zona ?? ""}` : "";
    },
    (clave) => {
      if (!clave || !caja || reducido()) return;
      gsap.fromTo(
        caja.querySelector('[data-estado="activa"]'),
        { y: -10, opacity: 0.4 },
        {
          y: 0,
          opacity: 1,
          duration: 0.35,
          ease: "power2.out",
          clearProps: "transform,opacity",
        },
      );
    },
  );
  const Carta = (c: { t: Tarjeta }) => (
    <li
      data-estado={c.t.estado}
      class="maq-carta escena-estacion flex min-w-0 flex-col justify-center gap-0.5 rounded-xl px-3 py-2"
    >
      <span class="font-mono text-base font-semibold break-words sm:text-lg">
        {c.t.texto}
      </span>
      <Show when={c.t.detalle}>
        <span class="text-sm break-words text-muted-foreground sm:text-base">
          {c.t.detalle}
        </span>
      </Show>
      <span class="sr-only">
        {c.t.estado === "mal"
          ? " Está mal."
          : c.t.estado === "bien"
            ? " Está bien."
            : ""}
      </span>
    </li>
  );
  return (
    <div ref={caja} class="flex min-h-[26rem] flex-1 flex-col gap-3">
      <Show when={bandeja().length}>
        <section
          aria-label="Sin decidir"
          class="maq-bandeja flex flex-col gap-2 rounded-2xl p-3"
        >
          <h3 class="m-0 type-label text-muted-foreground">Sin decidir</h3>
          <ul class="m-0 flex list-none flex-col gap-2 p-0">
            <For each={bandeja()}>{(t) => <Carta t={t} />}</For>
          </ul>
        </section>
      </Show>
      <div
        class={`grid flex-1 gap-3 ${
          !props.angosto() && props.zonas().length === 3
            ? "grid-cols-3"
            : "grid-cols-1"
        }`}
      >
        <For each={props.zonas()}>
          {(z) => (
            <section
              aria-label={z.titulo}
              data-lado={z.lado}
              class="maq-caja flex min-h-28 min-w-0 flex-col gap-2 rounded-2xl p-3"
            >
              <h3 class="m-0 font-mono text-base font-semibold break-words sm:text-lg">
                {z.titulo}
              </h3>
              <ul
                class={`m-0 grid flex-1 list-none content-center gap-2 p-0 ${
                  props.angosto() || props.zonas().length === 3
                    ? "grid-cols-1"
                    : "grid-cols-2"
                }`}
              >
                <For each={de(z.id)}>{(t) => <Carta t={t} />}</For>
              </ul>
            </section>
          )}
        </For>
      </div>
    </div>
  );
}

const TABLEROS = {
  fallos: guionFallos,
  target: guionTarget,
  preguntar: guionPreguntar,
  native: guionNative,
  pkgconfig: guionPkgConfig,
  capas: guionCapas,
  nativo: guionNativo,
  preguntas: guionPreguntas,
} as const;
export type CapituloTablero = keyof typeof TABLEROS;

function ParteTablero(props: { capitulo: CapituloTablero }) {
  const pasosFijos: readonly PasoZonas[] = TABLEROS[props.capitulo]();
  const pasos = () => pasosFijos;
  const [aviso, setAviso] = createSignal("");
  let raiz: HTMLDivElement | undefined;
  const angosto = usarAngosto(() => raiz);
  const { paso, espera, resolver, reiniciar } = usarGuion({
    ancla: () => raiz,
    pasos,
    alMoverse: () => setAviso(""),
  });
  const elegir = (id: string) => {
    const p = espera();
    if (!p) return;
    if (id === p.respuesta) resolver();
    else setAviso(p.pista);
  };
  return (
    <div
      ref={raiz}
      class="escena vidrio not-prose flex flex-col gap-4 p-3 sm:p-5"
    >
      <Tablero
        zonas={() => paso().zonas}
        tarjetas={() => paso().tarjetas}
        angosto={angosto}
      />
      <Lateral
        ancla={() => raiz}
        codigo={() =>
          paso().codigo.map((texto, k) => ({
            texto,
            activa: paso().lineas.includes(k),
          }))
        }
      >
        <div aria-live="polite" class="min-h-16 type-body">
          <p class="m-0">{paso().texto}</p>
          <Show when={aviso()}>
            <p class="m-0 mt-2 text-muted-foreground">{aviso()}</p>
          </Show>
        </div>
        <Show when={espera()} keyed>
          {(p) => (
            <Eleccion
              pregunta={p.pregunta}
              opciones={p.opciones}
              alElegir={elegir}
            />
          )}
        </Show>
        <button
          type="button"
          class={`${DISCRETO} self-start`}
          onClick={reiniciar}
        >
          Reiniciar
        </button>
      </Lateral>
    </div>
  );
}

const RETOS = [
  {
    id: "corre",
    texto: "Cruza a la placa y consigue que la prueba corra.",
  },
  {
    id: "sin-prueba",
    texto: "Cruza a la placa con el build en verde y sin ninguna prueba.",
  },
  { id: "roto", texto: "Haz que un build cruzado se detenga." },
  { id: "dormido", texto: "Deja el error dormido: sin native, y sin fallar." },
] as const;

function Libre() {
  const [config, setConfig] = createSignal<Config>({
    cruzado: true,
    native: true,
    wrapper: true,
  });
  const [corrido, setCorrido] = createSignal<Config | undefined>();
  const [logrados, setLogrados] = createSignal<ReadonlySet<string>>(new Set());
  let raiz: HTMLDivElement | undefined;
  const angosto = usarAngosto(() => raiz);
  usarGuion({
    ancla: () => raiz,
    pasos: () => [{}],
    libre: true,
  });
  const alternar = (clave: keyof Config) => {
    setConfig({ ...config(), [clave]: !config()[clave] });
    setCorrido(undefined);
  };
  const correr = () => {
    const c = config();
    const r = ejecutar(c);
    setCorrido(c);
    const nuevos = new Set(logrados());
    if (c.cruzado && r.prueba) nuevos.add("corre");
    if (c.cruzado && !r.detenido && !r.prueba) nuevos.add("sin-prueba");
    if (c.cruzado && r.detenido) nuevos.add("roto");
    if (!c.cruzado && !c.native && !r.detenido) nuevos.add("dormido");
    setLogrados(nuevos);
  };
  const relato = () => {
    const c = corrido();
    return c
      ? ejecutar(c).relato
      : "Elige cómo es el build y compílalo. El archivo de la derecha cambia contigo.";
  };
  const lineas = () => [
    ...MESON_BUILD.map((texto, k) => ({
      texto: k === 4 && !config().native ? "  )" : texto,
    })),
    { texto: "" },
    { texto: "if meson.can_run_host_binaries()" },
    { texto: "  test('paleta-valida', visor, args: ['--comprueba'])" },
    { texto: "endif" },
    { texto: "" },
    {
      texto: config().cruzado
        ? `# aarch64.ini: ${config().wrapper ? "con" : "sin"} exe_wrapper`
        : "# sin archivo cruzado",
    },
  ];
  const INTERRUPTORES = [
    { clave: "cruzado", texto: "Cruzar a la placa" },
    { clave: "native", texto: "native: true" },
    { clave: "wrapper", texto: "exe_wrapper" },
  ] as const;
  return (
    <div
      ref={raiz}
      class="escena vidrio not-prose flex flex-col gap-4 p-3 sm:p-5"
    >
      <LienzoMaquinas
        config={() => corrido() ?? config()}
        tramos={() => ejecutar(corrido() ?? config()).tramos}
        hasta={() => (corrido() ? 3 : 0)}
        copiado={() =>
          corrido()?.cruzado === true && !ejecutar(corrido()!).detenido
        }
        fallaSetup={() =>
          corrido() !== undefined && ejecutar(corrido()!).detenido
        }
        angosto={angosto}
      />
      <Lateral ancla={() => raiz} codigo={lineas}>
        <div aria-live="polite" class="min-h-16 type-body">
          <p class="m-0">{relato()}</p>
        </div>
        <div
          role="group"
          aria-label="Cómo es el build"
          class="flex flex-wrap gap-2"
        >
          <For each={INTERRUPTORES}>
            {(s) => (
              <button
                type="button"
                aria-pressed={config()[s.clave] ? "true" : "false"}
                disabled={s.clave === "wrapper" && !config().cruzado}
                class={config()[s.clave] ? PRINCIPAL : BOTON}
                onClick={() => alternar(s.clave)}
              >
                {s.texto}: {config()[s.clave] ? "sí" : "no"}
              </button>
            )}
          </For>
        </div>
        <button
          type="button"
          class={`${PRINCIPAL} self-start`}
          onClick={correr}
        >
          Compilar y probar
        </button>
        <Retos retos={RETOS} logrados={logrados} />
      </Lateral>
    </div>
  );
}

export type CapituloMaquinas =
  "maquinas" | "archivo" | "libre" | CapituloTablero;

export default function EscenaMaquinas(props: { capitulo: CapituloMaquinas }) {
  const tablero = () => {
    const c = props.capitulo;
    return c === "maquinas" || c === "archivo" || c === "libre" ? undefined : c;
  };
  return (
    <Switch>
      <Match when={props.capitulo === "maquinas"}>
        <Maquinas />
      </Match>
      <Match when={props.capitulo === "archivo"}>
        <Archivo />
      </Match>
      <Match when={props.capitulo === "libre"}>
        <Libre />
      </Match>
      <Match when={tablero()}>{(c) => <ParteTablero capitulo={c()} />}</Match>
    </Switch>
  );
}
