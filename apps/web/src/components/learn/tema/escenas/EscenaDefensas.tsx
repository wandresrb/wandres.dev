/** @jsxImportSource @solidjs/web */
import { styled } from "@ui/solid/style";
import { gsap } from "gsap";
import { For, Match, Show, Switch, createEffect } from "solid-js";
import { createMemo, createSignal } from "@lib/reactivo";
import {
  CARPETAS,
  FALLOS,
  PROGRAMA,
  cazador,
  choque,
  guionCarpetas,
  guionDefensas,
  guionEnlace,
  juzgar,
  linea,
  type EstadoFallo,
  type IdDefensa,
  type IdFallo,
  type PasoDefensas,
  type Seleccion,
} from "@lib/study/escenas/meson-cpp-con-meson";
import { Lateral, PRINCIPAL, BOTON, reducido } from "./comun";
import {
  Opciones,
  Relato,
  Retos,
  Selector,
  usarAngosto,
  usarGuion,
} from "./meson-comun";

interface Medidas {
  ancho: number;
  alto: number;
  letra: string;
  titulo: string;
  porLetra: number;
  relleno: number;
  fichaAlto: number;
  fila: number;
  hueco: number;
  margen: number;
  tituloAlto: number;
  compilar: { y: number; h: number };
  enlazar: { y: number; h: number };
  fallos: { y: number; columnas: number; w: number; h: number; gap: number };
}

const NORMAL: Medidas = {
  ancho: 760,
  alto: 646,
  letra: "text-[18px]",
  titulo: "text-[19px]",
  porLetra: 10.9,
  relleno: 9,
  fichaAlto: 38,
  fila: 46,
  hueco: 8,
  margen: 14,
  tituloAlto: 44,
  compilar: { y: 1, h: 196 },
  enlazar: { y: 207, h: 150 },
  fallos: { y: 369, columnas: 2, w: 374, h: 84, gap: 12 },
};

const CHICO: Medidas = {
  ancho: 340,
  alto: 646,
  letra: "text-[12px]",
  titulo: "text-[13px]",
  porLetra: 7.3,
  relleno: 6,
  fichaAlto: 27,
  fila: 32,
  hueco: 5,
  margen: 8,
  tituloAlto: 30,
  compilar: { y: 1, h: 196 },
  enlazar: { y: 203, h: 136 },
  fallos: { y: 345, columnas: 1, w: 338, h: 46, gap: 5 },
};

interface Ficha {
  texto: string;
  tipo: "base" | "defensa" | "nueva" | "falta";
  x: number;
  y: number;
  w: number;
}

const ESQUELETO = ["c++", "-c", "main.cpp", "-o", "main.o", "app"];

function colocar(
  piezas: readonly Omit<Ficha, "x" | "y" | "w">[],
  m: Medidas,
  alto: number,
) {
  const interior = m.ancho - 2 * m.margen;
  const filas: Omit<Ficha, "y">[][] = [[]];
  let x = 0;
  for (const p of piezas) {
    const w = p.texto.length * m.porLetra + 2 * m.relleno;
    if (x + w > interior && x > 0) {
      filas.push([]);
      x = 0;
    }
    filas.at(-1)!.push({ ...p, x: m.margen + x, w });
    x += w + m.hueco;
  }
  const y0 = m.tituloAlto + (alto - m.tituloAlto - filas.length * m.fila) / 2;
  return filas.flatMap((f, k) => f.map((p) => ({ ...p, y: y0 + k * m.fila })));
}

function textoFallo(s: Seleccion, f: IdFallo, e: EstadoFallo) {
  switch (e) {
    case "calla":
      return "○ calla";
    case "aviso":
      return "! aviso al compilar";
    case "error":
      return "✕ error al compilar";
    case "cazado":
      return `✓ cazado al correr: ${cazador(s, f) ?? ""}`;
    case "quiza":
      return "? a veces avisa, con LTO";
    case "arreglado":
      return "✓ arreglado en el código";
    case "sin correr":
      return "– no llegó a correr";
  }
}

function Panel(props: {
  m: () => Medidas;
  zona: () => { y: number; h: number };
  titulo: () => string;
  estado: () => string;
  roto: () => boolean;
  fichas: () => readonly Ficha[];
}) {
  return (
    <g ref={styled(() => ({ transform: `translateY(${props.zona().y}px)` }))}>
      <rect
        class="def-panel"
        data-roto={props.roto() ? "" : undefined}
        x="1"
        y="0"
        width={props.m().ancho - 2}
        height={props.zona().h}
        rx="14"
      />
      <text
        x={props.m().margen}
        y={props.m().tituloAlto / 2 + 3}
        dominant-baseline="central"
        class={`fill-current font-semibold ${props.m().titulo}`}
      >
        {props.titulo()}
        <tspan class="font-normal" dx="10">
          {props.estado()}
        </tspan>
      </text>
      <For each={props.fichas()}>
        {(f) => (
          <g class="def-grupo" data-tipo={f.tipo}>
            <rect
              class="def-ficha"
              x={f.x}
              y={f.y}
              width={f.w}
              height={props.m().fichaAlto}
              rx="8"
            />
            <text
              x={f.x + f.w / 2}
              y={f.y + props.m().fichaAlto / 2}
              text-anchor="middle"
              dominant-baseline="central"
              class={`fill-current font-mono ${props.m().letra}`}
            >
              {f.texto}
            </text>
          </g>
        )}
      </For>
    </g>
  );
}

function Lienzo(props: {
  seleccion: () => Seleccion;
  nuevas: () => readonly IdDefensa[];
  angosto: () => boolean;
}) {
  const m = () => (props.angosto() ? CHICO : NORMAL);
  const l = createMemo(() => linea(props.seleccion()));
  const j = createMemo(() => juzgar(props.seleccion()));
  const antes = createMemo(
    () =>
      new Set([
        ...linea({
          ...props.seleccion(),
          activas: props
            .seleccion()
            .activas.filter((a) => !props.nuevas().includes(a)),
        }).compilar,
      ]),
  );
  const tipo = (t: string) =>
    ESQUELETO.includes(t)
      ? ("base" as const)
      : antes().has(t)
        ? ("defensa" as const)
        : ("nueva" as const);
  const compilar = () =>
    colocar(
      l().compilar.map((texto) => ({ texto, tipo: tipo(texto) })),
      m(),
      m().compilar.h,
    );
  const enlazar = () =>
    colocar(
      [
        ...l().enlazar.map((texto) => ({
          texto,
          tipo:
            ESQUELETO.includes(texto) || texto === "main.o"
              ? ("base" as const)
              : antes().has(texto) || !l().compilar.includes(texto)
                ? ("defensa" as const)
                : tipo(texto),
        })),
        ...l().faltan.map((t) => ({
          texto: `falta ${t}`,
          tipo: "falta" as const,
        })),
      ],
      m(),
      m().enlazar.h,
    );
  const estadoCompilar = () => {
    const d = j().detenido;
    if (d === "configurar") return "no se puede configurar";
    if (d === "compilar") return "se detiene: un aviso es error";
    return j().fallos["sin-inicializar"] === "aviso"
      ? "pasa, con un aviso"
      : "pasa";
  };
  const estadoEnlazar = () => {
    const d = j().detenido;
    if (d === "enlazar") return "falla: faltan las funciones de ASan";
    return d ? "no llega" : "pasa";
  };
  const tarjeta = (k: number) => {
    const f = m().fallos;
    const col = k % f.columnas;
    const fila = Math.floor(k / f.columnas);
    return { x: 1 + col * (f.w + f.gap), y: f.y + fila * (f.h + f.gap) };
  };
  const descripcion = () =>
    `Compilar: ${l().compilar.join(" ")}. ${estadoCompilar()}. Enlazar: ${l().enlazar.join(" ")}. ${estadoEnlazar()}.`;

  let dibujo: SVGSVGElement | undefined;
  createEffect(
    () => j().detenido,
    (d) => {
      if (!d || !dibujo || reducido()) return;
      gsap.fromTo(
        dibujo.querySelectorAll(".def-panel[data-roto]"),
        { opacity: 0.4 },
        { opacity: 1, duration: 0.5, clearProps: "opacity" },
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
        <Panel
          m={m}
          zona={() => m().compilar}
          titulo={() => "Compilar"}
          estado={estadoCompilar}
          roto={() =>
            j().detenido === "compilar" || j().detenido === "configurar"
          }
          fichas={compilar}
        />
        <Panel
          m={m}
          zona={() => m().enlazar}
          titulo={() => "Enlazar"}
          estado={estadoEnlazar}
          roto={() => j().detenido === "enlazar"}
          fichas={enlazar}
        />
        <For each={FALLOS}>
          {(f, k) => (
            <g class="def-caso" data-estado={j().fallos[f.id]}>
              <rect
                class="def-tarjeta"
                x={tarjeta(k()).x}
                y={tarjeta(k()).y}
                width={m().fallos.w}
                height={m().fallos.h}
                rx="12"
              />
              <text
                x={tarjeta(k()).x + m().margen}
                y={tarjeta(k()).y + m().fallos.h * 0.32}
                dominant-baseline="central"
                class={`fill-current font-semibold ${m().titulo}`}
              >
                {f.nombre}
              </text>
              <text
                x={tarjeta(k()).x + m().margen}
                y={tarjeta(k()).y + m().fallos.h * 0.7}
                dominant-baseline="central"
                class={`fill-current ${m().letra}`}
              >
                {textoFallo(props.seleccion(), f.id, j().fallos[f.id])}
              </text>
            </g>
          )}
        </For>
      </svg>
      <p class="m-0 type-caption text-muted-foreground">
        Líneas ilustrativas: Meson añade otras banderas, y cambian con la
        versión.
      </p>
    </div>
  );
}

function Guiado(props: { guion: () => PasoDefensas[] }) {
  const pasosFijos = props.guion();
  const pasos = () => pasosFijos;
  const [aviso, setAviso] = createSignal("");
  let raiz: HTMLDivElement | undefined;
  const angosto = usarAngosto(() => raiz);
  const { paso, espera, resolver, reiniciar } = usarGuion({
    ancla: () => raiz,
    pasos,
    alMoverse: () => setAviso(""),
  });
  const elegir = (o: string) => {
    const p = espera();
    if (!p) return;
    if (o === p.respuesta) resolver();
    else setAviso(p.pista);
  };
  const lineas = () =>
    (paso().codigo ?? PROGRAMA).map((texto, k) => ({
      texto,
      activa: paso().lineas.includes(k),
    }));
  return (
    <div
      ref={raiz}
      class="escena vidrio not-prose flex flex-col gap-3 p-3 sm:p-5"
    >
      <Show when={paso().carpeta}>
        <ul
          aria-label="Carpetas de build"
          class="m-0 flex list-none flex-wrap gap-2 p-0"
        >
          <For each={CARPETAS}>
            {(c) => (
              <li
                class="escena-estacion rounded-xl px-3 py-2 type-body-sm"
                data-activa={paso().carpeta === c.id ? "" : undefined}
                aria-current={paso().carpeta === c.id ? "true" : undefined}
              >
                <code class="font-mono">{c.id}</code> {c.para}
              </li>
            )}
          </For>
        </ul>
      </Show>
      <Lienzo
        seleccion={() => paso().seleccion}
        nuevas={() => paso().nuevas}
        angosto={angosto}
      />
      <Lateral ancla={() => raiz} codigo={lineas}>
        <Relato
          texto={() => `${paso().texto} ${espera()?.pregunta ?? ""}`.trim()}
          aviso={aviso}
          alReiniciar={reiniciar}
        >
          <Show when={espera()} keyed>
            {(p) => (
              <Opciones
                etiqueta={p.pregunta}
                opciones={p.opciones}
                elegida={() => undefined}
                alElegir={elegir}
              />
            )}
          </Show>
        </Relato>
      </Lateral>
    </div>
  );
}

const RETOS = [
  { id: "aviso", texto: "Detén la compilación con un aviso." },
  {
    id: "memoria",
    texto: "Caza en una sola carpeta los dos fallos de memoria y el desborde.",
  },
  { id: "carrera", texto: "Caza la carrera de datos." },
  { id: "enlace", texto: "Rompe el enlace sin usar b_sanitize." },
  { id: "choque", texto: "Pide algo que no cabe en un binario." },
] as const;

const INTERRUPTORES = [
  { id: "werror", texto: "werror" },
  { id: "asan", texto: "address" },
  { id: "ubsan", texto: "undefined" },
  { id: "tsan", texto: "thread" },
  { id: "lto", texto: "b_lto" },
] as const satisfies readonly { id: IdDefensa; texto: string }[];

const NIVELES = ["0", "1", "2", "3"] as const;

function Libre() {
  const [nivel, setNivel] = createSignal<(typeof NIVELES)[number]>("0");
  const [activas, setActivas] = createSignal<readonly IdDefensa[]>([]);
  const [pegado, setPegado] = createSignal(false);
  const [logrados, setLogrados] = createSignal<ReadonlySet<string>>(new Set());
  let raiz: HTMLDivElement | undefined;
  const angosto = usarAngosto(() => raiz);
  usarGuion({ ancla: () => raiz, pasos: () => [{}], libre: true });

  const seleccion = createMemo((): Seleccion => {
    const n = nivel();
    return {
      activas: [...(n === "0" ? [] : [`w${n}` as IdDefensa]), ...activas()],
      ...(pegado() ? { cppArgs: ["-fsanitize=address"] } : {}),
    };
  });
  const alternar = (id: IdDefensa) =>
    setActivas(
      activas().includes(id)
        ? activas().filter((a) => a !== id)
        : [...activas(), id],
    );
  createEffect(
    () => {
      const s = seleccion();
      return { j: juzgar(s), choca: choque(s) };
    },
    ({ j, choca }) => {
      setLogrados((antes) => {
        const nuevos = new Set(antes);
        if (j.detenido === "compilar") nuevos.add("aviso");
        if (
          j.fallos["fuera-de-limites"] === "cazado" &&
          j.fallos["tras-liberar"] === "cazado" &&
          j.fallos["desborde"] === "cazado"
        )
          nuevos.add("memoria");
        if (j.fallos["carrera"] === "cazado") nuevos.add("carrera");
        if (j.detenido === "enlazar") nuevos.add("enlace");
        if (choca) nuevos.add("choque");
        return nuevos.size !== antes.size ? nuevos : antes;
      });
    },
  );
  const relato = () =>
    juzgar(seleccion()).motivo ??
    "Enciende y apaga opciones. Las dos líneas y los seis fallos cambian contigo.";
  const reiniciar = () => {
    setNivel("0");
    setActivas([]);
    setPegado(false);
  };
  return (
    <div
      ref={raiz}
      class="escena vidrio not-prose flex flex-col gap-3 p-3 sm:p-5"
    >
      <Lienzo seleccion={seleccion} nuevas={() => []} angosto={angosto} />
      <Lateral
        ancla={() => raiz}
        codigo={() => PROGRAMA.map((texto) => ({ texto }))}
      >
        <Relato texto={relato} aviso={() => ""} alReiniciar={reiniciar}>
          <Selector
            etiqueta="warning_level"
            opciones={NIVELES}
            valor={nivel}
            alElegir={setNivel}
          />
          <div
            role="group"
            aria-label="Opciones de Meson"
            class="flex flex-wrap gap-2"
          >
            <For each={INTERRUPTORES}>
              {(o) => (
                <button
                  type="button"
                  aria-pressed={activas().includes(o.id) ? "true" : "false"}
                  class={activas().includes(o.id) ? PRINCIPAL : BOTON}
                  onClick={() => alternar(o.id)}
                >
                  {o.texto}
                </button>
              )}
            </For>
            <button
              type="button"
              aria-pressed={pegado() ? "true" : "false"}
              class={pegado() ? PRINCIPAL : BOTON}
              onClick={() => setPegado(!pegado())}
            >
              cpp_args con ASan
            </button>
          </div>
          <Retos retos={RETOS} logrados={logrados} />
        </Relato>
      </Lateral>
    </div>
  );
}

export default function EscenaDefensas(props: {
  capitulo: "defensas" | "enlace" | "carpetas" | "libre";
}) {
  return (
    <Switch>
      <Match when={props.capitulo === "defensas"}>
        <Guiado guion={guionDefensas} />
      </Match>
      <Match when={props.capitulo === "enlace"}>
        <Guiado guion={guionEnlace} />
      </Match>
      <Match when={props.capitulo === "carpetas"}>
        <Guiado guion={guionCarpetas} />
      </Match>
      <Match when={props.capitulo === "libre"}>
        <Libre />
      </Match>
    </Switch>
  );
}
