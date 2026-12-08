/** @jsxImportSource @solidjs/web */
import { styled } from "@ui/solid/style";
import { For, Match, Show, Switch, createEffect } from "solid-js";
import { createMemo, createSignal } from "@lib/reactivo";
import {
  CARPETAS,
  CRITERIOS,
  FASES,
  PLAN,
  PYTHON_MINIMO,
  archivo,
  evaluar,
  guionAbi,
  guionCasos,
  guionComodines,
  guionComparar,
  guionConjuntos,
  guionFachada,
  guionFormat,
  guionFrenos,
  guionMetodo,
  guionMigrar,
  guionOrganizar,
  guionTrampas,
  guionTraducir,
  raizDe,
  relatoLectura,
  type Columna,
  type Fase,
  type IdCriterio,
  type PasoMetodo,
  type PasoTablero,
  type Pregunta,
} from "@lib/study/escenas/meson-proyectos-reales";
import { BOTON, Lateral, PRINCIPAL } from "./comun";
import { Opciones, Relato, Retos, usarAngosto, usarGuion } from "./meson-comun";

function partir(texto: string, max: number) {
  const trozos = texto.split(/(?<=\s)|(?<=\/)/);
  const lineas = [""];
  for (const t of trozos) {
    if (lineas.at(-1)!.length + t.trimEnd().length > max && lineas.at(-1))
      lineas.push("");
    lineas[lineas.length - 1] += t;
  }
  return lineas
    .flatMap((l) => {
      const partes: string[] = [];
      for (let i = 0; i < l.length; i += max) partes.push(l.slice(i, i + max));
      return partes;
    })
    .map((l) => l.trim());
}

function Lineas(props: {
  x: number;
  y: number;
  lineas: readonly string[];
  alto: number;
  ancla?: "middle";
  clase: string;
}) {
  const y0 = () => props.y - ((props.lineas.length - 1) * props.alto) / 2;
  return (
    <text text-anchor={props.ancla} class={`fill-current ${props.clase}`}>
      <For each={props.lineas}>
        {(l, k) => (
          <tspan
            x={props.x}
            y={y0() + k() * props.alto}
            dominant-baseline="central"
          >
            {l}
          </tspan>
        )}
      </For>
    </text>
  );
}

const ARBOL_NORMAL = {
  ancho: 760,
  alto: 646,
  letra: "text-[18px]",
  chica: "text-[18px]",
  terminal: 160,
  porLinea: 26,
  maxTerminal: 66,
  maxMirar: 30,
  cabecera: 186,
  y0: 204,
  paso: 114,
  h: 92,
  linea: 24,
  quien: { x: 1, w: 196 },
  fase: { x: 236, w: 176 },
  mirar: { x: 452, w: 307 },
};
const ARBOL_CHICO = {
  ancho: 340,
  alto: 460,
  letra: "text-[12px]",
  chica: "text-[12px]",
  terminal: 124,
  porLinea: 17,
  maxTerminal: 43,
  maxMirar: 19,
  cabecera: 140,
  y0: 152,
  paso: 78,
  h: 68,
  linea: 16,
  quien: { x: 1, w: 100 },
  fase: { x: 112, w: 84 },
  mirar: { x: 207, w: 132 },
};

function LienzoArbol(props: {
  paso: () => PasoMetodo;
  angosto: () => boolean;
}) {
  const m = () => (props.angosto() ? ARBOL_CHICO : ARBOL_NORMAL);
  const pantalla = createMemo(() =>
    props.paso().terminal.flatMap((l) => partir(l, m().maxTerminal)),
  );
  const activa = (f: Fase, nivel: number) =>
    props.paso().fase === f && props.paso().nivel >= nivel;
  const pasada = (f: Fase) => props.paso().pasadas.includes(f);
  const fila = (k: number) => m().y0 + k * m().paso;
  const descripcion = () => {
    const r = FASES.find((f) => f.fase === props.paso().fase);
    return `Terminal: ${props.paso().terminal.join(". ")}. ${
      r ? `Rama: ${r.nombre}, habla ${r.quien}.` : "Ninguna rama elegida."
    }`;
  };
  return (
    <svg
      role="img"
      aria-label={descripcion()}
      viewBox={`0 0 ${m().ancho} ${m().alto}`}
      class="h-auto w-full text-foreground"
    >
      <rect
        class="diag-panel"
        x="1"
        y="1"
        width={m().ancho - 2}
        height={m().terminal}
        rx="14"
      />
      <text
        x="14"
        y={m().porLinea}
        dominant-baseline="central"
        class={`fill-current font-semibold ${m().letra}`}
      >
        Terminal (ilustrativa)
      </text>
      <For each={pantalla()}>
        {(l, k) => (
          <text
            x="14"
            y={m().porLinea * (k() + 2)}
            dominant-baseline="central"
            class={`fill-current font-mono ${m().letra}`}
          >
            {l}
          </text>
        )}
      </For>
      <For
        each={[
          { x: m().quien.x, t: "Quién habla" },
          { x: m().fase.x, t: "Fase" },
          { x: m().mirar.x, t: "Dónde mirar" },
        ]}
      >
        {(c) => (
          <text
            x={c.x + 4}
            y={m().cabecera}
            dominant-baseline="central"
            class={`fill-current font-semibold ${m().chica}`}
          >
            {c.t}
          </text>
        )}
      </For>
      <For each={FASES}>
        {(r, k) => (
          <g>
            <path
              class="diag-rama"
              data-activa={activa(r.fase, 2) ? "" : undefined}
              d={`M${m().quien.x + m().quien.w} ${fila(k()) + m().h / 2} H${m().fase.x}`}
            />
            <path
              class="diag-rama"
              data-activa={activa(r.fase, 3) ? "" : undefined}
              d={`M${m().fase.x + m().fase.w} ${fila(k()) + m().h / 2} H${m().mirar.x}`}
            />
            <g
              class="diag-grupo"
              data-activa={activa(r.fase, 1) ? "" : undefined}
              data-pasada={pasada(r.fase) ? "" : undefined}
            >
              <rect
                class="diag-caja"
                x={m().quien.x}
                y={fila(k())}
                width={m().quien.w}
                height={m().h}
                rx="12"
              />
              <Lineas
                x={m().quien.x + m().quien.w / 2}
                y={fila(k()) + m().h / 2}
                lineas={[r.quien]}
                alto={m().linea}
                ancla="middle"
                clase={`font-mono ${m().letra}`}
              />
            </g>
            <g
              class="diag-grupo"
              data-activa={activa(r.fase, 2) ? "" : undefined}
              data-pasada={pasada(r.fase) ? "" : undefined}
            >
              <rect
                class="diag-caja"
                x={m().fase.x}
                y={fila(k())}
                width={m().fase.w}
                height={m().h}
                rx="12"
              />
              <Lineas
                x={m().fase.x + m().fase.w / 2}
                y={fila(k()) + m().h / 2}
                lineas={[r.nombre, ...(pasada(r.fase) ? ["✓ pasa"] : [])]}
                alto={m().linea}
                ancla="middle"
                clase={`font-semibold ${m().letra}`}
              />
            </g>
            <g
              class="diag-grupo"
              data-activa={activa(r.fase, 3) ? "" : undefined}
            >
              <rect
                class="diag-caja"
                x={m().mirar.x}
                y={fila(k())}
                width={m().mirar.w}
                height={m().h}
                rx="12"
              />
              <Lineas
                x={m().mirar.x + m().mirar.w / 2}
                y={fila(k()) + m().h / 2}
                lineas={partir(r.mirar, m().maxMirar)}
                alto={m().linea}
                ancla="middle"
                clase={m().letra}
              />
            </g>
          </g>
        )}
      </For>
    </svg>
  );
}

const ORDEN_NORMAL = {
  ancho: 760,
  alto: 646,
  titulo: "text-[19px]",
  letra: "text-[18px]",
  carta: { x: 1, w: 476, h: 140, paso: 156, y0: 18 },
  lineas: [30, 62, 90, 118],
  ambito: { x: 497, y: 1, w: 262, h: 644 },
  chip: { w: 222, h: 56, paso: 72, y0: 70, columnas: 1, gap: 0 },
};
const ORDEN_CHICO = {
  ancho: 340,
  alto: 560,
  titulo: "text-[13px]",
  letra: "text-[12px]",
  carta: { x: 1, w: 338, h: 88, paso: 94, y0: 2 },
  lineas: [18, 36, 53, 70],
  ambito: { x: 1, y: 380, w: 338, h: 179 },
  chip: { w: 150, h: 36, paso: 44, y0: 416, columnas: 2, gap: 8 },
};

function LienzoOrden(props: {
  orden: () => readonly string[];
  hasta: () => number;
  angosto: () => boolean;
}) {
  const m = () => (props.angosto() ? ORDEN_CHICO : ORDEN_NORMAL);
  const r = createMemo(() => evaluar(props.orden().slice(0, props.hasta())));
  const posicion = (id: string) => props.orden().indexOf(id);
  const estado = (id: string) => {
    if (r().error?.carpeta === id)
      return `✕ variable desconocida: ${r().error!.variable}`;
    return r().corridas.includes(id) ? "✓ corrió" : "espera";
  };
  const y = (k: number) => m().carta.y0 + k * m().carta.paso;
  const chip = (k: number) => {
    const c = m().chip;
    const col = k % c.columnas;
    const fila = Math.floor(k / c.columnas);
    const x =
      c.columnas === 1
        ? m().ambito.x + (m().ambito.w - c.w) / 2
        : m().ambito.x + 14 + col * (c.w + c.gap);
    return { x, y: c.y0 + fila * c.paso };
  };
  return (
    <svg
      role="img"
      aria-label={`Orden: ${props.orden().join(", ")}. Ámbito: ${r().ambito.join(", ")}.${r().error ? ` Error: ${r().error!.variable} no existe.` : ""}`}
      viewBox={`0 0 ${m().ancho} ${m().alto}`}
      class="h-auto w-full text-foreground"
    >
      <g
        class="diag-grupo"
        data-pasada=""
        ref={styled(() => ({
          transform: `translate(${m().carta.x}px, ${y(0)}px)`,
        }))}
      >
        <rect
          class="diag-caja"
          width={m().carta.w}
          height={m().carta.h}
          rx="14"
        />
        <text
          x="16"
          y={m().lineas[0]}
          dominant-baseline="central"
          class={`fill-current font-mono font-semibold ${m().titulo}`}
        >
          meson.build
        </text>
        <text
          x="16"
          y={m().lineas[2]}
          dominant-baseline="central"
          class={`fill-current ${m().letra}`}
        >
          define zlib_dep, y llama a subdir()
        </text>
      </g>
      <For each={CARPETAS}>
        {(c) => (
          <g
            class="diag-grupo diag-mover"
            data-activa={
              posicion(c.id) === props.hasta() - 1 && !r().error
                ? ""
                : undefined
            }
            data-pasada={r().corridas.includes(c.id) ? "" : undefined}
            data-roto={r().error?.carpeta === c.id ? "" : undefined}
            opacity={posicion(c.id) < 0 ? 0 : undefined}
            ref={styled(() => ({
              transform: `translate(${m().carta.x}px, ${y(posicion(c.id) < 0 ? 3 : posicion(c.id) + 1)}px)`,
            }))}
          >
            <rect
              class="diag-caja"
              width={m().carta.w}
              height={m().carta.h}
              rx="14"
            />
            <text
              x="16"
              y={m().lineas[0]}
              dominant-baseline="central"
              class={`fill-current font-mono font-semibold ${m().titulo}`}
            >
              {c.id}/meson.build
            </text>
            <text
              x="16"
              y={m().lineas[1]}
              dominant-baseline="central"
              class={`fill-current ${m().letra}`}
            >
              usa {c.usa.join(", ")}
            </text>
            <text
              x="16"
              y={m().lineas[2]}
              dominant-baseline="central"
              class={`fill-current ${m().letra}`}
            >
              define {c.define.join(", ")}
            </text>
            <text
              x="16"
              y={m().lineas[3]}
              dominant-baseline="central"
              class={`fill-current font-semibold ${m().letra}`}
            >
              {estado(c.id)}
            </text>
          </g>
        )}
      </For>
      <rect
        class="diag-panel"
        x={m().ambito.x}
        y={m().ambito.y}
        width={m().ambito.w}
        height={m().ambito.h}
        rx="16"
      />
      <text
        x={m().ambito.x + m().ambito.w / 2}
        y={m().ambito.y + 28}
        text-anchor="middle"
        dominant-baseline="central"
        class={`fill-current font-semibold ${m().titulo}`}
      >
        Un solo ámbito
      </text>
      <For each={r().ambito}>
        {(v, k) => (
          <g class="diag-grupo" data-pasada="">
            <rect
              class="diag-caja"
              x={chip(k()).x}
              y={chip(k()).y}
              width={m().chip.w}
              height={m().chip.h}
              rx="10"
            />
            <text
              x={chip(k()).x + m().chip.w / 2}
              y={chip(k()).y + m().chip.h / 2}
              text-anchor="middle"
              dominant-baseline="central"
              class={`fill-current font-mono ${m().letra}`}
            >
              {v}
            </text>
          </g>
        )}
      </For>
    </svg>
  );
}

const CRITERIOS_NORMAL = {
  ancho: 760,
  alto: 646,
  letra: "text-[18px]",
  titulo: "text-[21px]",
  cabecera: 52,
  y0: 62,
  paso: 83,
  h: 72,
  max: 50,
  linea: 24,
  tag: 96,
};
const CRITERIOS_CHICO = {
  ancho: 340,
  alto: 470,
  letra: "text-[12px]",
  titulo: "text-[14px]",
  cabecera: 28,
  y0: 34,
  paso: 62,
  h: 56,
  max: 34,
  linea: 16,
  tag: 62,
};

function LienzoCriterios(props: {
  caso: () => string;
  senales: () => readonly IdCriterio[];
  angosto: () => boolean;
  alElegir?: (id: IdCriterio) => void;
}) {
  const m = () => (props.angosto() ? CRITERIOS_CHICO : CRITERIOS_NORMAL);
  const elegir = (id: IdCriterio) => props.alElegir?.(id);
  return (
    <svg
      role={props.alElegir ? "group" : "img"}
      aria-label={`${props.caso()}. Encendidos: ${
        CRITERIOS.filter((c) => props.senales().includes(c.id))
          .map((c) => c.texto)
          .join("; ") || "ninguno"
      }.`}
      viewBox={`0 0 ${m().ancho} ${m().alto}`}
      class="h-auto w-full text-foreground"
    >
      <text
        x="4"
        y={m().cabecera / 2 + 2}
        dominant-baseline="central"
        class={`fill-current font-semibold ${m().titulo}`}
      >
        {props.caso()}
      </text>
      <For each={CRITERIOS}>
        {(c, k) => {
          const y = () => m().y0 + k() * m().paso;
          const encendido = () => props.senales().includes(c.id);
          return (
            <g
              class={`diag-grupo ${props.alElegir ? "focus-ring" : ""}`}
              data-activa={encendido() && c.lado === "favor" ? "" : undefined}
              data-roto={encendido() && c.lado === "contra" ? "" : undefined}
              data-apagada={encendido() ? undefined : ""}
              data-elegible={props.alElegir ? "" : undefined}
              role={props.alElegir ? "button" : undefined}
              tabindex={props.alElegir ? 0 : undefined}
              aria-label={props.alElegir ? c.texto : undefined}
              aria-pressed={
                props.alElegir ? (encendido() ? "true" : "false") : undefined
              }
              onClick={() => elegir(c.id)}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  elegir(c.id);
                }
              }}
            >
              <rect
                class="diag-caja"
                x="1"
                y={y()}
                width={m().ancho - 2}
                height={m().h}
                rx="12"
              />
              <Lineas
                x={14}
                y={y() + m().h / 2}
                lineas={partir(`${encendido() ? "✓ " : ""}${c.texto}`, m().max)}
                alto={m().linea}
                clase={m().letra}
              />
              <text
                x={m().ancho - 14}
                y={y() + m().h / 2}
                text-anchor="end"
                dominant-baseline="central"
                class={`fill-current font-semibold ${m().letra}`}
              >
                {c.lado === "favor" ? "a favor" : "en contra"}
              </text>
            </g>
          );
        }}
      </For>
    </svg>
  );
}

function Metodo() {
  const pasosFijos = guionMetodo();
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
    archivo(paso().figuras).map((l, k) => ({
      texto: l.texto,
      activa: paso().lineas.includes(k),
    }));
  return (
    <div
      ref={raiz}
      class="escena vidrio not-prose flex flex-col gap-3 p-3 sm:p-5"
    >
      <LienzoArbol paso={paso} angosto={angosto} />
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

function Organizar() {
  const pasosFijos = guionOrganizar();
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
    raizDe(paso().orden).map((texto, k) => ({
      texto,
      activa: k === paso().hasta + 1 && paso().hasta > 0,
    }));
  return (
    <div
      ref={raiz}
      class="escena vidrio not-prose flex flex-col gap-3 p-3 sm:p-5"
    >
      <LienzoOrden
        orden={() => paso().orden}
        hasta={() => paso().hasta}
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

const RETOS_ORDEN = [
  { id: "bien", texto: "Consigue que configure con las tres carpetas." },
  { id: "src", texto: "Haz que Meson se detenga en src/." },
  { id: "trampa", texto: "Déjalo en verde por la vía mala: sin pruebas." },
] as const;

const INICIO_LIBRE = ["pruebas", "src", "red"];

function OrdenLibre() {
  const [orden, setOrden] = createSignal<readonly string[]>(INICIO_LIBRE);
  const [sinPruebas, setSinPruebas] = createSignal(false);
  const [logrados, setLogrados] = createSignal<ReadonlySet<string>>(new Set());
  let raiz: HTMLDivElement | undefined;
  const angosto = usarAngosto(() => raiz);
  usarGuion({ ancla: () => raiz, pasos: () => [{}], libre: true });
  const vigente = createMemo(() =>
    sinPruebas() ? orden().filter((c) => c !== "pruebas") : orden(),
  );
  const r = createMemo(() => evaluar(vigente()));
  createEffect(
    () => r(),
    (e) => {
      setLogrados((antes) => {
        const nuevos = new Set(antes);
        if (!e.error && e.pruebas) nuevos.add("bien");
        if (e.error?.carpeta === "src") nuevos.add("src");
        if (!e.error && !e.pruebas) nuevos.add("trampa");
        return nuevos.size !== antes.size ? nuevos : antes;
      });
    },
  );
  const subir = (id: string) => {
    const lista = [...orden()];
    const k = lista.indexOf(id);
    if (k < 1) return;
    [lista[k - 1], lista[k]] = [lista[k]!, lista[k - 1]!];
    setOrden(lista);
  };
  const relato = () => {
    const e = r();
    if (e.error)
      return `Meson se detiene en ${e.error.carpeta}/: ${e.error.variable} todavía no existe.`;
    return e.pruebas
      ? "Configura, con sus pruebas."
      : "Verde, y sin pruebas. El síntoma se fue; la causa, no.";
  };
  const reiniciar = () => {
    setOrden(INICIO_LIBRE);
    setSinPruebas(false);
  };
  return (
    <div
      ref={raiz}
      class="escena vidrio not-prose flex flex-col gap-3 p-3 sm:p-5"
    >
      <LienzoOrden
        orden={vigente}
        hasta={() => vigente().length}
        angosto={angosto}
      />
      <Lateral
        ancla={() => raiz}
        codigo={() => raizDe(vigente()).map((texto) => ({ texto }))}
      >
        <Relato texto={relato} aviso={() => ""} alReiniciar={reiniciar}>
          <div
            role="group"
            aria-label="Orden de subdir"
            class="flex flex-wrap gap-2"
          >
            <For each={orden()}>
              {(c, k) => (
                <button
                  type="button"
                  class={BOTON}
                  disabled={k() === 0}
                  onClick={() => subir(c)}
                >
                  Subir {c}
                </button>
              )}
            </For>
            <button
              type="button"
              aria-pressed={sinPruebas() ? "true" : "false"}
              class={sinPruebas() ? PRINCIPAL : BOTON}
              onClick={() => setSinPruebas(!sinPruebas())}
            >
              Borrar subdir('pruebas')
            </button>
          </div>
          <Retos retos={RETOS_ORDEN} logrados={logrados} />
        </Relato>
      </Lateral>
    </div>
  );
}

function Migrar() {
  const pasosFijos = guionMigrar();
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
  return (
    <div
      ref={raiz}
      class="escena vidrio not-prose flex flex-col gap-3 p-3 sm:p-5"
    >
      <LienzoCriterios
        caso={() => paso().caso}
        senales={() => paso().senales}
        angosto={angosto}
      />
      <Lateral
        ancla={() => raiz}
        codigo={() => PLAN.map((texto) => ({ texto }))}
      >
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

function Decidir() {
  const [senales, setSenales] = createSignal<readonly IdCriterio[]>([]);
  let raiz: HTMLDivElement | undefined;
  const angosto = usarAngosto(() => raiz);
  usarGuion({ ancla: () => raiz, pasos: () => [{}], libre: true });
  const alternar = (id: IdCriterio) =>
    setSenales(
      senales().includes(id)
        ? senales().filter((s) => s !== id)
        : [...senales(), id],
    );
  return (
    <div
      ref={raiz}
      class="escena vidrio not-prose flex flex-col gap-3 p-3 sm:p-5"
    >
      <LienzoCriterios
        caso={() => "Tu proyecto: enciende lo que le pase"}
        senales={senales}
        angosto={angosto}
        alElegir={alternar}
      />
      <Lateral
        ancla={() => raiz}
        codigo={() => PLAN.map((texto) => ({ texto }))}
      >
        <Relato
          texto={() => relatoLectura(senales())}
          aviso={() => ""}
          alReiniciar={() => setSenales([])}
        />
      </Lateral>
    </div>
  );
}

const TABLERO_NORMAL = {
  ancho: 760,
  alto: 646,
  gap: 20,
  cabecera: 26,
  y0: 56,
  separa: 14,
  pad: 14,
  linea: 25,
  porLetra: 10.8,
  titulo: "text-[20px]",
  letra: "text-[18px]",
};
const TABLERO_CHICO = {
  ancho: 340,
  alto: 0,
  gap: 18,
  cabecera: 16,
  y0: 32,
  separa: 8,
  pad: 9,
  linea: 16,
  porLetra: 7.3,
  titulo: "text-[14px]",
  letra: "text-[12px]",
};

function envolver(texto: string, max: number) {
  const sangria = /^\s*/.exec(texto)![0];
  const palabras = texto.trim().split(/(?<=[\s,(])/);
  const lineas = [sangria];
  for (const p of palabras) {
    if (
      lineas.at(-1)!.trimEnd().length + p.trimEnd().length > max &&
      lineas.at(-1)!.trim()
    )
      lineas.push(sangria);
    lineas[lineas.length - 1] += p;
  }
  return lineas.map((l) => l.trimEnd());
}

interface Dispuesta {
  x: number;
  y: number;
  w: number;
  h: number;
  titulo: string[];
  lineas: string[];
  estado?: string | undefined;
}

function disponer(columnas: readonly Columna[], angosto: boolean) {
  const m = angosto ? TABLERO_CHICO : TABLERO_NORMAL;
  const n = columnas.length;
  const ancho = angosto ? m.ancho : (m.ancho - (n - 1) * m.gap) / n;
  const max = Math.floor((ancho - 2 * m.pad) / m.porLetra);
  const cabeceras: { x: number; y: number; texto: string }[] = [];
  const cartas: Dispuesta[] = [];
  let arriba = 0;
  columnas.forEach((col, k) => {
    const x = angosto ? 0 : k * (ancho + m.gap);
    const base = angosto ? arriba : 0;
    cabeceras.push({ x: x + 4, y: base + m.cabecera, texto: col.titulo });
    const medidas = col.cartas.map((c) => {
      const titulo = envolver(c.titulo, max);
      const lineas = c.lineas.flatMap((l) => envolver(l, max));
      return {
        c,
        titulo,
        lineas,
        h: 2 * m.pad + (titulo.length + lineas.length) * m.linea,
      };
    });
    const natural =
      medidas.reduce((a, b) => a + b.h, 0) +
      Math.max(0, medidas.length - 1) * m.separa;
    const libre = angosto ? 0 : Math.max(0, m.alto - m.y0 - 2 - natural);
    const crece = medidas.length ? Math.min(libre / medidas.length, 70) : 0;
    const total = natural + crece * medidas.length;
    let y = base + m.y0 + (angosto ? 0 : (m.alto - m.y0 - 2 - total) / 2);
    for (const d of medidas) {
      cartas.push({
        x: x + 1,
        y,
        w: ancho - 2,
        h: d.h + crece,
        titulo: d.titulo,
        lineas: d.lineas,
        estado: d.c.estado,
      });
      y += d.h + crece + m.separa;
    }
    arriba = y + (angosto ? m.gap - m.separa : 0);
  });
  return { m, cabeceras, cartas, alto: angosto ? Math.ceil(arriba) : m.alto };
}

function LienzoTablero(props: {
  columnas: () => readonly Columna[];
  angosto: () => boolean;
}) {
  const d = createMemo(() => disponer(props.columnas(), props.angosto()));
  const descripcion = () =>
    props
      .columnas()
      .map(
        (c) =>
          `${c.titulo}: ${c.cartas.map((x) => [x.titulo, ...x.lineas].join(", ")).join("; ")}`,
      )
      .join(". ");
  return (
    <svg
      role="img"
      aria-label={descripcion()}
      viewBox={`0 0 ${d().m.ancho} ${d().alto}`}
      class="h-auto w-full text-foreground"
    >
      <For each={d().cabeceras}>
        {(c) => (
          <text
            x={c.x}
            y={c.y}
            dominant-baseline="central"
            class={`fill-current font-semibold ${d().m.titulo}`}
          >
            {c.texto}
          </text>
        )}
      </For>
      <For each={d().cartas}>
        {(c) => (
          <g
            class="diag-grupo"
            data-activa={c.estado === "activa" ? "" : undefined}
            data-pasada={c.estado === "pasada" ? "" : undefined}
            data-roto={c.estado === "roto" ? "" : undefined}
            data-apagada={c.estado === "apagada" ? "" : undefined}
          >
            <rect
              class="diag-caja"
              x={c.x}
              y={c.y}
              width={c.w}
              height={c.h}
              rx="12"
            />
            <text class={`fill-current whitespace-pre ${d().m.letra}`}>
              <For each={[...c.titulo, ...c.lineas]}>
                {(l, k) => (
                  <tspan
                    x={c.x + d().m.pad}
                    y={
                      c.y +
                      c.h / 2 +
                      (k() - (c.titulo.length + c.lineas.length - 1) / 2) *
                        d().m.linea
                    }
                    dominant-baseline="central"
                    class={
                      k() < c.titulo.length
                        ? "font-mono font-semibold"
                        : undefined
                    }
                  >
                    {l}
                  </tspan>
                )}
              </For>
            </text>
          </g>
        )}
      </For>
    </svg>
  );
}

function usarPrediccion<P extends { predice?: Pregunta }>(
  ancla: () => HTMLElement | undefined,
  pasos: () => readonly P[],
) {
  const [aviso, setAviso] = createSignal("");
  const guion = usarGuion({ ancla, pasos, alMoverse: () => setAviso("") });
  const elegir = (o: string) => {
    const p = guion.espera();
    if (!p) return;
    if (o === p.respuesta) guion.resolver();
    else setAviso(p.pista);
  };
  return { ...guion, aviso, elegir };
}

function RelatoPrediccion(props: {
  texto: () => string;
  espera: () => Pregunta | undefined;
  aviso: () => string;
  elegir: (o: string) => void;
  reiniciar: () => void;
}) {
  return (
    <Relato
      texto={() => `${props.texto()} ${props.espera()?.pregunta ?? ""}`.trim()}
      aviso={props.aviso}
      alReiniciar={props.reiniciar}
    >
      <Show when={props.espera()} keyed>
        {(p) => (
          <Opciones
            etiqueta={p.pregunta}
            opciones={p.opciones}
            elegida={() => undefined}
            alElegir={props.elegir}
          />
        )}
      </Show>
    </Relato>
  );
}

const TABLEROS = {
  casos: guionCasos,
  fachada: guionFachada,
  comodines: guionComodines,
  conjuntos: guionConjuntos,
  format: guionFormat,
  abi: guionAbi,
  comparar: guionComparar,
  trampas: guionTrampas,
  traducir: guionTraducir,
} as const;

export type CapituloTablero = keyof typeof TABLEROS;

function Tablero(props: { capitulo: CapituloTablero }) {
  const pasos: readonly PasoTablero[] = TABLEROS[props.capitulo]();
  let raiz: HTMLDivElement | undefined;
  const angosto = usarAngosto(() => raiz);
  const { paso, espera, aviso, elegir, reiniciar } = usarPrediccion(
    () => raiz,
    () => pasos,
  );
  return (
    <div
      ref={raiz}
      class="escena vidrio not-prose flex flex-col gap-3 p-3 sm:p-5"
    >
      <LienzoTablero columnas={() => paso().columnas} angosto={angosto} />
      <Lateral
        ancla={() => raiz}
        codigo={() =>
          paso().codigo.map((texto, k) => ({
            texto,
            activa: paso().activas?.includes(k),
          }))
        }
      >
        <RelatoPrediccion
          texto={() => paso().texto}
          espera={espera}
          aviso={aviso}
          elegir={elegir}
          reiniciar={reiniciar}
        />
      </Lateral>
    </div>
  );
}

function Frenos() {
  const pasos = guionFrenos();
  let raiz: HTMLDivElement | undefined;
  const angosto = usarAngosto(() => raiz);
  const { paso, espera, aviso, elegir, reiniciar } = usarPrediccion(
    () => raiz,
    () => pasos,
  );
  return (
    <div
      ref={raiz}
      class="escena vidrio not-prose flex flex-col gap-3 p-3 sm:p-5"
    >
      <LienzoCriterios
        caso={() => paso().caso}
        senales={() => paso().senales}
        angosto={angosto}
      />
      <Lateral
        ancla={() => raiz}
        codigo={() => [
          { texto: "# Python mínimo de cada serie" },
          ...Object.entries(PYTHON_MINIMO).map(([m, p]) => ({
            texto: `meson ${m}: python >= ${p}`,
          })),
        ]}
      >
        <RelatoPrediccion
          texto={() => paso().texto}
          espera={espera}
          aviso={aviso}
          elegir={elegir}
          reiniciar={reiniciar}
        />
      </Lateral>
    </div>
  );
}

export type CapituloDiagnostico =
  | "metodo"
  | "organizar"
  | "orden-libre"
  | "migrar"
  | "decidir"
  | "frenos"
  | CapituloTablero;

export default function EscenaDiagnostico(props: {
  capitulo: CapituloDiagnostico;
}) {
  const tablero = () => {
    const c = props.capitulo;
    return c === "metodo" ||
      c === "organizar" ||
      c === "orden-libre" ||
      c === "migrar" ||
      c === "decidir" ||
      c === "frenos"
      ? undefined
      : c;
  };
  return (
    <Switch>
      <Match when={props.capitulo === "metodo"}>
        <Metodo />
      </Match>
      <Match when={props.capitulo === "organizar"}>
        <Organizar />
      </Match>
      <Match when={props.capitulo === "orden-libre"}>
        <OrdenLibre />
      </Match>
      <Match when={props.capitulo === "migrar"}>
        <Migrar />
      </Match>
      <Match when={props.capitulo === "decidir"}>
        <Decidir />
      </Match>
      <Match when={props.capitulo === "frenos"}>
        <Frenos />
      </Match>
      <Match when={tablero()}>{(c) => <Tablero capitulo={c()} />}</Match>
    </Switch>
  );
}
