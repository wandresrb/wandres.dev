/** @jsxImportSource @solidjs/web */
import {
  For,
  Match,
  Show,
  Switch,
  createEffect,
  createMemo,
  createSignal,
  onSettled,
} from "solid-js";
import { leerNumeros } from "@lib/study/escenas/alg-entrada";
import {
  aTexto,
  aristaEntre,
  leerAristas,
  listaDeAdyacencia,
  type Grafo,
} from "@lib/study/escenas/alg-grafo";
import {
  EJEMPLO,
  miles,
  trazarCrecer,
  trazarLecturas,
  trazarVaciar,
  type Densidad,
} from "@lib/study/escenas/bfs";
import { Lateral, reducido } from "./comun";
import {
  CampoDatos,
  Dato,
  Relato,
  Vuelo,
  usarAncho,
  usarPasos,
} from "./alg-pasos";
import type { Medida, crearGraficaMedida } from "./alg-grafica";
import { Selector } from "./rec-partes";

export type Capitulo = "contar" | "crecer" | "vaciar";

const CLASE_RAIZ = "escena vidrio not-prose flex flex-col gap-4 p-3 sm:p-5";

const CODIGO_CONTAR: { texto: string; fases?: readonly string[] }[] = [
  { texto: "cuando u sale de la cola:", fases: ["sale"] },
  { texto: "    # con listas" },
  { texto: "    para cada v en g[u]:", fases: ["sale"] },
  { texto: "        mirar v" },
  { texto: "    # con matriz" },
  { texto: "    para cada v de 0 a V − 1:", fases: ["sale"] },
  { texto: "        si m[u][v]: mirar v" },
];

const CELDA_MAX = 44;

function Contar() {
  let raiz: HTMLDivElement | undefined;
  let caja: HTMLDivElement | undefined;
  const [g, setG] = createSignal<Grafo>(EJEMPLO);
  const [error, setError] = createSignal("");
  const r = usarPasos(
    () => raiz,
    () => trazarLecturas(EJEMPLO, "0"),
  );
  const paso = r.paso;
  const ancho = usarAncho(() => caja, 320);
  const lista = createMemo(() => listaDeAdyacencia(g()));
  const V = () => g().vertices.length;
  const celda = createMemo(() => Math.min(CELDA_MAX, (ancho() - 22) / V()));
  const enviar = (texto: string) => {
    const l = leerAristas(texto, { pesos: "no" });
    if (!l.ok) return setError(l.error);
    setError("");
    setG(l.grafo);
    r.cargar(trazarLecturas(l.grafo, l.grafo.vertices[0]!));
  };
  const lineas = () =>
    CODIGO_CONTAR.map((l) => ({
      texto: l.texto,
      activa: !r.espera() && (l.fases?.includes(paso().fase) ?? false),
    }));
  return (
    <div ref={raiz} onKeyDown={r.teclas} class={CLASE_RAIZ}>
      <div class="flex flex-wrap items-stretch gap-2">
        <Dato
          nombre="Lecturas con listas"
          valor={String(paso().lista)}
          activa={paso().fase === "sale"}
        />
        <Dato nombre="Lecturas con matriz" valor={String(paso().matriz)} />
      </div>
      <div class="flex flex-col gap-4 sm:flex-row">
        <div class="flex min-w-0 flex-1 flex-col gap-1">
          <span class="type-caption text-muted-foreground">Listas</span>
          <ol class="m-0 flex list-none flex-col gap-1 p-0">
            <For each={g().vertices}>
              {(v) => (
                <li
                  data-activa={v === paso().u ? "" : undefined}
                  class="escena-estacion flex items-baseline gap-2 rounded-xl px-3 py-1 font-mono text-sm"
                >
                  <span class="font-semibold">{v}</span>
                  <span class="text-muted-foreground">→</span>
                  <span>{lista().get(v)!.join(", ") || "nadie"}</span>
                </li>
              )}
            </For>
          </ol>
        </div>
        <div ref={caja} class="flex min-w-0 flex-1 flex-col gap-1">
          <span class="type-caption text-muted-foreground">Matriz</span>
          <svg
            role="img"
            aria-label={`Matriz de ${V()} por ${V()}. ${paso().u === undefined ? "" : `Fila ${paso().u} leída entera.`}`}
            viewBox={`0 0 ${celda() * V() + 22} ${celda() * V() + 22}`}
            class="block h-auto w-full max-w-full text-foreground"
          >
            <For each={g().vertices}>
              {(fila, f) => (
                <g>
                  <text
                    x={10}
                    y={22 + celda() * (f() + 0.5)}
                    text-anchor="middle"
                    dominant-baseline="central"
                    class="fill-muted-foreground font-mono text-[12px]"
                  >
                    {fila}
                  </text>
                  <text
                    x={22 + celda() * (f() + 0.5)}
                    y={10}
                    text-anchor="middle"
                    dominant-baseline="central"
                    class="fill-muted-foreground font-mono text-[12px]"
                  >
                    {fila}
                  </text>
                  <For each={g().vertices}>
                    {(col, c) => {
                      const hay = () => Boolean(aristaEntre(g(), fila, col));
                      return (
                        <g>
                          <rect
                            x={22 + c() * celda() + 1}
                            y={22 + f() * celda() + 1}
                            width={celda() - 2}
                            height={celda() - 2}
                            rx="4"
                            stroke-width="1"
                            data-foco={fila === paso().u ? "" : undefined}
                            class={[
                              "escena-cubeta transition-colors duration-200",
                              paso().atendidos.includes(fila) &&
                              fila !== paso().u
                                ? "opacity-50"
                                : "",
                            ]}
                          />
                          <Show when={hay()}>
                            <circle
                              cx={22 + celda() * (c() + 0.5)}
                              cy={22 + celda() * (f() + 0.5)}
                              r={celda() * 0.2}
                              class="fill-foreground"
                            />
                          </Show>
                        </g>
                      );
                    }}
                  </For>
                </g>
              )}
            </For>
          </svg>
        </div>
      </div>
      <CampoDatos
        etiqueta="Tu grafo: aristas como a-b, separadas por comas"
        inicial={aTexto(EJEMPLO)}
        accion="Contar"
        error={error}
        alEnviar={enviar}
        ejemplos={[
          {
            nombre: "Pocas aristas",
            texto: "0-1, 1-2, 2-3, 3-4, 4-5, 5-6, 6-7",
          },
          {
            nombre: "Muchas aristas",
            texto: "0-1, 0-2, 0-3, 0-4, 1-2, 1-3, 1-4, 2-3, 2-4, 3-4",
          },
        ]}
      />
      <Lateral ancla={() => raiz} codigo={lineas}>
        <Relato
          paso={paso}
          espera={r.espera}
          aviso={r.aviso}
          responder={r.responder}
          corriendo={r.corriendo}
        />
      </Lateral>
    </div>
  );
}

const CODIGO_CRECER = [
  "para cada V de 125 a 1000:",
  "    g ← grafo conexo con V vértices",
  "    contar lecturas de bfs(g) con listas",
  "    contar lecturas de bfs(g) con matriz",
];

function Crecer() {
  let raiz: HTMLDivElement | undefined;
  let lienzo: HTMLDivElement | undefined;
  const [densidad, setDensidad] = createSignal<Densidad>("dispersos");
  const [grafica, setGrafica] =
    createSignal<ReturnType<typeof crearGraficaMedida>>();
  const r = usarPasos(
    () => raiz,
    () => trazarCrecer("dispersos"),
  );
  const paso = r.paso;
  const medida = createMemo<Medida>(() => {
    const p = paso();
    return {
      forma: "linea",
      marcas: p.marcas,
      ejeX: "Vértices",
      ejeY: "Lecturas",
      series: p.series,
      log: true,
      compacto: true,
      hasta: p.hasta,
    };
  });
  let pintada = "";
  createEffect(
    () => ({ g: grafica(), m: medida(), densidad: densidad() }),
    ({ g, m, densidad }) => {
      if (!g) return;
      g.pintar(m, densidad !== pintada, !reducido());
      pintada = densidad;
    },
  );
  onSettled(() => {
    if (!lienzo) return;
    const nodo = lienzo;
    const observador = new ResizeObserver(() => grafica()?.medir());
    observador.observe(nodo);
    const tema = new MutationObserver(() => grafica()?.retintar());
    tema.observe(document.documentElement, { attributeFilter: ["class"] });
    let vivo = true;
    void import("./alg-grafica").then(({ crearGraficaMedida }) => {
      if (vivo) setGrafica(crearGraficaMedida(nodo));
    });
    return () => {
      vivo = false;
      observador.disconnect();
      tema.disconnect();
      grafica()?.cerrar();
    };
  });
  const lineas = () =>
    CODIGO_CRECER.map((texto, k) => ({
      texto,
      activa: !r.espera() && k >= 2,
    }));
  return (
    <div ref={raiz} onKeyDown={r.teclas} class={CLASE_RAIZ}>
      <Selector
        etiqueta="Cómo es el grafo"
        opciones={[
          { id: "dispersos", nombre: "5 aristas por vértice" },
          { id: "densos", nombre: "Todos con todos" },
        ]}
        valor={densidad}
        alElegir={(d) => {
          setDensidad(d);
          r.cargar(trazarCrecer(d));
        }}
      />
      <div
        ref={lienzo}
        role="img"
        aria-label={`Lecturas según los vértices, listas y matriz. Con ${paso().V} vértices: lista ${paso().lista}, matriz ${paso().matriz}.`}
        class="h-[clamp(14rem,32dvh,22rem)] w-full"
      />
      <div class="flex flex-wrap items-stretch gap-2">
        <Dato nombre="V" valor={miles(paso().V)} />
        <Dato nombre="E" valor={miles(paso().E)} />
        <Dato nombre="Lista" valor={miles(paso().lista)} activa />
        <Dato nombre="Matriz" valor={miles(paso().matriz)} />
      </div>
      <p class="m-0 type-caption text-muted-foreground">
        Ejecutado en tu navegador. El eje vertical multiplica por 10 en cada
        marca.
      </p>
      <Lateral ancla={() => raiz} codigo={lineas}>
        <Relato
          paso={paso}
          espera={r.espera}
          aviso={r.aviso}
          responder={r.responder}
          corriendo={r.corriendo}
        />
      </Lateral>
    </div>
  );
}

const CODIGO_VACIAR: { texto: string; salida?: boolean }[] = [
  { texto: "función sacar_array(a):" },
  { texto: "    x ← a[0]" },
  { texto: "    para i de 1 a longitud(a) − 1:", salida: true },
  { texto: "        a[i − 1] ← a[i]  # un desplazamiento", salida: true },
  { texto: "    devolver x" },
  { texto: "" },
  { texto: "función sacar_buffer(b):" },
  { texto: "    x ← b.datos[b.cabeza]" },
  { texto: "    b.cabeza ← (b.cabeza + 1) mod V", salida: true },
  { texto: "    devolver x" },
];

const FICHA_MAX = 48;
const Y_ARRAY = 24;
const Y_ANILLO = 118;

function Ficha(props: { texto: string; ancho: () => number }) {
  return (
    <g>
      <rect
        x={2}
        width={props.ancho() - 4}
        height={44}
        rx="8"
        stroke-width="1.5"
        class="fill-gold/15 stroke-gold/70"
      />
      <text
        x={props.ancho() / 2}
        y={22}
        text-anchor="middle"
        dominant-baseline="central"
        class="fill-foreground font-mono text-[15px] font-semibold"
      >
        {props.texto}
      </text>
    </g>
  );
}

function Casillas(props: {
  cuantas: () => number;
  y: number;
  celda: () => number;
}) {
  return (
    <For each={Array.from({ length: props.cuantas() })} keyed={false}>
      {(_, k) => (
        <g>
          <rect
            x={k * props.celda() + 2}
            y={props.y}
            width={props.celda() - 4}
            height={44}
            rx="8"
            stroke-width="1"
            class="fill-transparent stroke-border"
          />
          <text
            x={k * props.celda() + props.celda() / 2}
            y={props.y + 58}
            text-anchor="middle"
            class="fill-muted-foreground font-mono text-[12px]"
          >
            {k}
          </text>
        </g>
      )}
    </For>
  );
}

function Vaciar() {
  let raiz: HTMLDivElement | undefined;
  let caja: HTMLDivElement | undefined;
  const [error, setError] = createSignal("");
  const r = usarPasos(
    () => raiz,
    () => trazarVaciar(6),
  );
  const paso = r.paso;
  const ancho = usarAncho(() => caja);
  const celda = createMemo(() =>
    Math.min(FICHA_MAX, ancho() / (paso().hojas + 1)),
  );
  const fichas = () =>
    paso()
      .anillo.map((v, k) => ({ v, k }))
      .filter((f) => f.v !== null);
  const enviar = (texto: string) => {
    const l = leerNumeros(texto, { min: 2, max: 9, largoMin: 1, largoMax: 1 });
    if (!l.ok) return setError(l.error);
    setError("");
    r.cargar(trazarVaciar(l.valores[0]!));
  };
  const lineas = () =>
    CODIGO_VACIAR.map((l) => ({
      texto: l.texto,
      activa: !r.espera() && paso().fase === "saca" && Boolean(l.salida),
    }));
  return (
    <div ref={raiz} onKeyDown={r.teclas} class={CLASE_RAIZ}>
      <div class="flex flex-wrap items-stretch gap-2">
        <Dato
          nombre="Desplazamientos del array"
          valor={String(paso().desplazamientos)}
          activa={paso().fase === "saca"}
        />
        <Dato nombre="Esta salida movió" valor={String(paso().ultima)} />
        <Dato nombre="Desplazamientos del buffer" valor="0" />
      </div>
      <div ref={caja} class="w-full">
        <svg
          role="img"
          aria-label={`Array con ${paso().array.length} valores desde la posición 0. Buffer con la cabeza en ${paso().cabeza}.`}
          viewBox={`0 0 ${ancho()} 216`}
          class="block h-auto w-full text-foreground"
        >
          <text x={2} y={14} class="fill-muted-foreground text-[13px]">
            Array con borrar(0): todo se corre
          </text>
          <Casillas cuantas={() => paso().hojas} y={Y_ARRAY} celda={celda} />
          <For each={paso().array}>
            {(v, k) => (
              <Vuelo x={() => k() * celda()} y={() => Y_ARRAY}>
                <Ficha texto={String(v)} ancho={celda} />
              </Vuelo>
            )}
          </For>
          <text
            x={2}
            y={Y_ANILLO - 10}
            class="fill-muted-foreground text-[13px]"
          >
            Buffer circular: solo avanza la cabeza
          </text>
          <Casillas
            cuantas={() => paso().hojas + 1}
            y={Y_ANILLO}
            celda={celda}
          />
          <For each={fichas()}>
            {(f) => (
              <Vuelo x={() => f.k * celda()} y={() => Y_ANILLO}>
                <Ficha texto={String(f.v)} ancho={celda} />
              </Vuelo>
            )}
          </For>
          <Vuelo
            x={() => paso().cabeza * celda() + celda() / 2}
            y={() => Y_ANILLO + 78}
          >
            <path d="M0 -8 L7 4 L-7 4 Z" class="fill-gold" />
            <text
              y={18}
              text-anchor="middle"
              class="fill-foreground text-[13px] font-semibold"
            >
              cabeza
            </text>
          </Vuelo>
        </svg>
      </div>
      <CampoDatos
        etiqueta="Hojas de la estrella, de 2 a 9"
        inicial="6"
        accion="Vaciar"
        error={error}
        alEnviar={enviar}
        modo="numeric"
      />
      <Lateral ancla={() => raiz} codigo={lineas}>
        <Relato
          paso={paso}
          espera={r.espera}
          aviso={r.aviso}
          responder={r.responder}
          corriendo={r.corriendo}
        />
      </Lateral>
    </div>
  );
}

export default function EscenaLecturas(props: { capitulo: Capitulo }) {
  return (
    <Switch fallback={<Contar />}>
      <Match when={props.capitulo === "crecer"}>
        <Crecer />
      </Match>
      <Match when={props.capitulo === "vaciar"}>
        <Vaciar />
      </Match>
    </Switch>
  );
}
