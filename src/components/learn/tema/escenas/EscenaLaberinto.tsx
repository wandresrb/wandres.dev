/** @jsxImportSource @solidjs/web */
import { For, Show, createMemo, createSignal, flush } from "solid-js";
import {
  LABERINTO,
  LABERINTOS,
  casillaDe,
  libre,
  trazarLaberinto,
  trazarVecinos,
  type Laberinto,
} from "@lib/study/escenas/bfs";
import { Lateral } from "./comun";
import { Dato, Relato, usarAncho, usarPasos } from "./alg-pasos";
import { ColaDibujada } from "./bfs-partes";
import { Selector } from "./rec-partes";

export type Capitulo = "vecinos" | "inundar";

const CLASE_RAIZ = "escena vidrio not-prose flex flex-col gap-4 p-3 sm:p-5";
const MARGEN = 30;
const CELDA_MAX = 68;

function Tablero(props: {
  laberinto: () => Laberinto;
  descripcion: () => string;
  texto: (id: string) => string | undefined;
  tono: (id: string) => "normal" | "foco" | "espera" | "hecho";
  rotulo?: (id: string) => string | undefined;
  alTocar: (id: string) => void;
  tocable: (id: string) => boolean;
  trazo?: () => readonly string[];
  mira?: () => readonly [number, number] | undefined;
}) {
  let caja: HTMLDivElement | undefined;
  const ancho = usarAncho(() => caja);
  const l = props.laberinto;
  const celda = createMemo(() =>
    Math.min(CELDA_MAX, (ancho() - 2 * MARGEN) / l().columnas),
  );
  const x0 = () => (ancho() - celda() * l().columnas) / 2;
  const alto = () => celda() * l().filas + 2 * MARGEN;
  const centro = (id: string) => {
    const [f, c] = casillaDe(id);
    return `${x0() + (c + 0.5) * celda()},${MARGEN + (f + 0.5) * celda()}`;
  };
  const ids = createMemo(() =>
    Array.from({ length: l().filas * l().columnas }, (_, k) => {
      const c = k % l().columnas;
      return `${(k - c) / l().columnas},${c}`;
    }),
  );
  const mirada = () => {
    const m = props.mira?.();
    if (!m) return undefined;
    const [f, c] = m;
    const delgado = MARGEN - 8;
    const lado = celda() - 12;
    return {
      x:
        c < 0
          ? x0() - MARGEN + 4
          : c >= l().columnas
            ? x0() + l().columnas * celda() + 4
            : x0() + c * celda() + 6,
      y:
        f < 0
          ? 4
          : f >= l().filas
            ? MARGEN + l().filas * celda() + 4
            : MARGEN + f * celda() + 6,
      w: c < 0 || c >= l().columnas ? delgado : lado,
      h: f < 0 || f >= l().filas ? delgado : lado,
    };
  };
  return (
    <div ref={caja} class="w-full">
      <svg
        role="group"
        aria-label={props.descripcion()}
        viewBox={`0 0 ${ancho()} ${alto()}`}
        class="block h-auto w-full text-foreground"
      >
        <For each={ids()}>
          {(id) => {
            const [f, c] = casillaDe(id);
            const muro = () => !libre(l(), f, c);
            const tocable = () => props.tocable(id);
            const tocar = () => {
              if (tocable()) props.alTocar(id);
            };
            const x = () => x0() + c * celda();
            const y = () => MARGEN + f * celda();
            return (
              <g
                role={tocable() ? "button" : undefined}
                tabindex={tocable() ? 0 : undefined}
                aria-label={`Fila ${f}, columna ${c}${muro() ? ", muro" : ""}${
                  props.texto(id) ? `, a ${props.texto(id)} pasos` : ""
                }`}
                onClick={tocar}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    tocar();
                  }
                }}
                class={tocable() ? "cursor-pointer focus-ring" : undefined}
              >
                <rect
                  x={x() + 1.5}
                  y={y() + 1.5}
                  width={celda() - 3}
                  height={celda() - 3}
                  rx="8"
                  stroke-width={props.tono(id) === "foco" ? 3 : 1.5}
                  data-foco={props.tono(id) === "foco" ? "" : undefined}
                  class={[
                    "transition-colors duration-200",
                    muro()
                      ? "fill-foreground/70 stroke-foreground/70"
                      : props.tono(id) === "espera"
                        ? "fill-gold/10 stroke-gold/70"
                        : props.tono(id) === "hecho"
                          ? "fill-foreground/15 stroke-foreground/40"
                          : "escena-cubeta",
                  ]}
                />
                <Show when={muro()}>
                  <text
                    x={x() + celda() / 2}
                    y={y() + celda() / 2}
                    text-anchor="middle"
                    dominant-baseline="central"
                    class="fill-background font-mono text-[18px] font-semibold"
                  >
                    #
                  </text>
                </Show>
                <Show when={props.rotulo?.(id)}>
                  <text
                    x={x() + celda() / 2}
                    y={y() + 14}
                    text-anchor="middle"
                    class="fill-muted-foreground text-[11px]"
                  >
                    {props.rotulo?.(id)}
                  </text>
                </Show>
                <Show when={!muro() && props.texto(id)}>
                  <text
                    x={x() + celda() / 2}
                    y={y() + celda() / 2 + 4}
                    text-anchor="middle"
                    dominant-baseline="central"
                    class="fill-foreground font-mono text-[17px] font-semibold"
                  >
                    {props.texto(id)}
                  </text>
                </Show>
              </g>
            );
          }}
        </For>
        <Show when={props.trazo?.().length}>
          <polyline
            points={props.trazo!().map(centro).join(" ")}
            fill="none"
            stroke-width="4"
            stroke-linecap="round"
            stroke-linejoin="round"
            class="pointer-events-none stroke-gold/60"
          />
        </Show>
        <Show when={mirada()}>
          {(m) => (
            <rect
              x={m().x}
              y={m().y}
              width={m().w}
              height={m().h}
              rx="8"
              fill="none"
              stroke-width="3"
              stroke-dasharray="6 5"
              class="pointer-events-none stroke-gold"
            />
          )}
        </Show>
      </svg>
    </div>
  );
}

const CODIGO_VECINOS: { texto: string; fases?: readonly string[] }[] = [
  { texto: "función vecinos(u):" },
  {
    texto: "    para cada lado en arriba, abajo, izquierda, derecha:",
    fases: ["inicio"],
  },
  { texto: "        c ← la casilla de u hacia ese lado", fases: ["prueba"] },
  { texto: "        si c está dentro y no es muro:", fases: ["prueba"] },
  { texto: "            agregar c a la respuesta", fases: ["prueba"] },
  { texto: "    devolver la respuesta", fases: ["fin"] },
];

function Vecinos() {
  let raiz: HTMLDivElement | undefined;
  const inicial = "0,3";
  const [u, setU] = createSignal(inicial);
  const r = usarPasos(
    () => raiz,
    () => trazarVecinos(LABERINTO, inicial),
  );
  const paso = r.paso;
  const lineas = () =>
    CODIGO_VECINOS.map((l) => ({
      texto: l.texto,
      activa: !r.espera() && (l.fases?.includes(paso().fase) ?? false),
    }));
  return (
    <div ref={raiz} onKeyDown={r.teclas} class={CLASE_RAIZ}>
      <div class="flex flex-wrap items-stretch gap-2">
        <Dato nombre="u" valor={u()} />
        <Dato
          nombre="Vecinos encontrados"
          valor={paso().vecinos.join("  ") || "—"}
          activa={paso().estado === "libre"}
        />
      </div>
      <Tablero
        laberinto={() => LABERINTO}
        descripcion={() => paso().texto}
        texto={() => undefined}
        tono={(id) =>
          id === u()
            ? "foco"
            : paso().vecinos.includes(id)
              ? "espera"
              : "normal"
        }
        alTocar={(id) => {
          setU(id);
          r.cargar(trazarVecinos(LABERINTO, id));
        }}
        tocable={(id) => {
          const [f, c] = casillaDe(id);
          return libre(LABERINTO, f, c);
        }}
        mira={() => paso().mira}
      />
      <p class="m-0 type-caption text-muted-foreground">
        Cada casilla libre es un vértice. Toca otra para calcular sus vecinos.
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

const CODIGO_INUNDAR: { texto: string; fases?: readonly string[] }[] = [
  { texto: "función bfs(inicio):" },
  { texto: "    dist[inicio] ← 0", fases: ["inicio"] },
  { texto: "    meter inicio en cola", fases: ["inicio"] },
  { texto: "    mientras cola no esté vacía:", fases: ["fin"] },
  { texto: "        u ← sacar de cola", fases: ["saca"] },
  {
    texto: "        para cada v en vecinos(u):  # se calculan",
    fases: ["saca"],
  },
  { texto: "            si dist[v] = nada:", fases: ["saca"] },
  { texto: "                dist[v] ← dist[u] + 1", fases: ["saca"] },
  { texto: "                meter v en cola", fases: ["saca"] },
];

type Modo = "muro" | "inicio" | "salida";

function Inundar() {
  let raiz: HTMLDivElement | undefined;
  const base = LABERINTOS[0]!;
  const [l, setL] = createSignal<Laberinto>(base.laberinto);
  const [origen, setOrigen] = createSignal(base.origen);
  const [salida, setSalida] = createSignal(base.destino);
  const [modo, setModo] = createSignal<Modo>("muro");
  const [cual, setCual] = createSignal(base.nombre);
  const r = usarPasos(
    () => raiz,
    () => trazarLaberinto(base.laberinto, base.origen, base.destino, true),
  );
  const paso = r.paso;
  const correr = () => {
    flush();
    r.cargar(trazarLaberinto(l(), origen(), salida()));
  };
  const tocar = (id: string) => {
    const [f, c] = casillaDe(id);
    if (id === origen() || id === salida()) return;
    if (modo() === "muro") {
      const muros = new Set(l().muros);
      if (!muros.delete(id)) muros.add(id);
      setL({ ...l(), muros });
    } else if (!libre(l(), f, c)) return;
    else if (modo() === "inicio") setOrigen(id);
    else setSalida(id);
    setCual("");
    correr();
  };
  const elegir = (nombre: string) => {
    const e = LABERINTOS.find((x) => x.nombre === nombre)!;
    setCual(nombre);
    setL(e.laberinto);
    setOrigen(e.origen);
    setSalida(e.destino);
    correr();
  };
  const capacidad = createMemo(() =>
    Math.max(...r.pasos().map((p) => p.cola.length)),
  );
  const lineas = () =>
    CODIGO_INUNDAR.map((x) => ({
      texto: x.texto,
      activa: !r.espera() && (x.fases?.includes(paso().fase) ?? false),
    }));
  return (
    <div ref={raiz} onKeyDown={r.teclas} class={CLASE_RAIZ}>
      <div class="flex flex-wrap gap-4">
        <Selector
          etiqueta="Laberinto"
          opciones={LABERINTOS.map((e) => ({ id: e.nombre, nombre: e.nombre }))}
          valor={cual}
          alElegir={elegir}
        />
        <Selector
          etiqueta="Al tocar una casilla, pones"
          opciones={[
            { id: "muro", nombre: "Muro" },
            { id: "inicio", nombre: "Inicio" },
            { id: "salida", nombre: "Salida" },
          ]}
          valor={modo}
          alElegir={setModo}
        />
      </div>
      <div class="flex flex-wrap items-stretch gap-2">
        <Dato nombre="Casillas libres, V" valor={String(paso().libres)} />
        <Dato
          nombre="Lados mirados"
          valor={String(paso().miradas)}
          activa={paso().fase === "saca"}
        />
        <Dato
          nombre="Salida"
          valor={
            paso().fase !== "fin"
              ? "?"
              : paso().camino.length
                ? `${paso().camino.length - 1} pasos`
                : "No se llega"
          }
          activa={paso().fase === "fin"}
        />
      </div>
      <Tablero
        laberinto={l}
        descripcion={() => paso().texto}
        texto={(id) => paso().dist[id]?.toString()}
        rotulo={(id) =>
          id === origen() ? "inicio" : id === salida() ? "salida" : undefined
        }
        tono={(id) =>
          id === paso().u
            ? "foco"
            : paso().cola.includes(id)
              ? "espera"
              : paso().dist[id] !== undefined
                ? "hecho"
                : "normal"
        }
        alTocar={tocar}
        tocable={(id) => id !== origen() && id !== salida()}
        trazo={() => paso().camino}
      />
      <ColaDibujada
        entradas={() => paso().cola}
        capacidad={capacidad}
        texto={(e) => e}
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

export default function EscenaLaberinto(props: { capitulo: Capitulo }) {
  return (
    <Show when={props.capitulo === "vecinos"} fallback={<Inundar />}>
      <Vecinos />
    </Show>
  );
}
