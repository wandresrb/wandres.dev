/** @jsxImportSource @solidjs/web */
import { For, Show, createMemo, createSignal, flush } from "solid-js";
import { leerNumeros } from "@lib/study/escenas/alg-entrada";
import {
  trazarPortero,
  type FasePortero,
  type PasoPortero,
} from "@lib/study/escenas/heap-aplicado";
import { BOTON, Lateral, PRINCIPAL } from "./comun";
import { Aristas, nodoDe } from "./heap-arbol";
import {
  CampoDatos,
  Dato,
  Relato,
  Vuelo,
  usarAncho,
  usarPasos,
} from "./alg-pasos";

export type Capitulo = "portero" | "maximo" | "solo";

const CODIGO = (
  heap: string,
): { texto: string; fases?: readonly FasePortero[] }[] => [
  { texto: "función top_k(flujo, k):" },
  { texto: `    h ← ${heap} vacío`, fases: ["inicio"] },
  { texto: "    para cada x en flujo:", fases: ["llega"] },
  { texto: "        si tamaño(h) < k:", fases: ["llega"] },
  { texto: "            push(h, x)", fases: ["escribe", "sube"] },
  { texto: "        si no, si x > ver(h):", fases: ["llega", "descarta"] },
  {
    texto: "            reemplazar la raíz por x y bajarla",
    fases: ["reemplaza", "baja"],
  },
  { texto: "    devolver h", fases: ["fin"] },
];

const INICIAL: Record<Capitulo, { flujo: string; k: number }> = {
  portero: { flujo: "4 10 3 8 6 12 1 9", k: 3 },
  maximo: { flujo: "4 10 3 8 6 12 1 9", k: 3 },
  solo: { flujo: "7 2 15 11 4 20 9 13", k: 4 },
};

const EJEMPLOS = [
  { nombre: "Creciente", texto: "1 2 3 4 5 6 7 8 9 10" },
  { nombre: "Decreciente", texto: "10 9 8 7 6 5 4 3 2 1" },
  { nombre: "Repetidos", texto: "5 5 8 5 8 2 8" },
];

const KS = [1, 2, 3, 5, 7] as const;

const CINTA = 34;
const ARBOL = 112;
const NIVEL = 52;
const FILA_ARRAY = 278;
const BANDEJA = 348;
const ALTO = 370;
const LADO_ARBOL = 38;
const LADO_ARRAY = 38;
const FICHA_MAX = 38;
const FICHA_ALTO = 30;

const leer = (texto: string) =>
  leerNumeros(texto, { min: 0, max: 99, largoMin: 2, largoMax: 12 });

export default function EscenaPortero(props: { capitulo: Capitulo }) {
  let raiz: HTMLDivElement | undefined;
  const c = props.capitulo;
  const inicial = INICIAL[c];
  const primero = leer(inicial.flujo);
  const [flujo, setFlujo] = createSignal(primero.ok ? primero.valores : []);
  const [k, setK] = createSignal(inicial.k);
  const [maximo, setMaximo] = createSignal(c === "maximo");
  const [error, setError] = createSignal("");

  const trazar = () =>
    trazarPortero(flujo(), k(), {
      tipo: maximo() ? "max" : "min",
      preguntas: c === "solo" ? "todas" : c === "portero" ? "algunas" : "no",
    });
  const r = usarPasos<PasoPortero>(() => raiz, trazar);
  const ancho = usarAncho(() => raiz);
  const paso = r.paso;
  const lienzo = () => ancho() - 40;
  const total = () => paso().flujo.length;
  const celda = createMemo(() => Math.min(FICHA_MAX + 6, lienzo() / total()));
  const ficha = () => Math.min(FICHA_MAX, celda() - 4);
  const margen = () => (lienzo() - celda() * total()) / 2;
  const xCinta = (t: number) => margen() + (t + 0.5) * celda();

  const zona = () => ({
    x0: 0,
    ancho: Math.min(lienzo(), 460),
    y0: ARBOL,
    nivel: NIVEL,
  });
  const nodo = (p: number) => {
    const z = zona();
    return nodoDe(p, { ...z, x0: (lienzo() - z.ancho) / 2 });
  };
  const espera = () => {
    const raizX = nodo(0).x;
    return { x: raizX + 86, y: ARBOL };
  };

  const lugar = (id: number) => {
    const p = paso();
    const enHeap = p.heap.indexOf(id);
    if (enHeap >= 0) return { ...nodo(enHeap), ancho: LADO_ARBOL };
    if (p.actual === id) return { ...espera(), ancho: LADO_ARBOL };
    const fuera = p.fuera.indexOf(id);
    if (fuera >= 0) return { x: xCinta(fuera), y: BANDEJA, ancho: ficha() };
    return { x: xCinta(id), y: CINTA, ancho: ficha() };
  };
  const piezas = createMemo(() => paso().flujo.map((_, t) => t));

  const lleno = () => paso().heap.length >= paso().k;
  const comparando = () => paso().fase === "llega" && lleno();
  const celdasArray = () => Array.from({ length: paso().k }, (_, p) => p);
  const xArray = (p: number) => {
    const lado = Math.min(LADO_ARRAY, lienzo() / paso().k);
    return (lienzo() - lado * paso().k) / 2 + (p + 0.5) * lado;
  };

  const recargar = () => r.cargar(trazar());
  const enviar = (texto: string) => {
    const l = leer(texto);
    if (!l.ok) return setError(l.error);
    setError("");
    setFlujo(l.valores);
    flush();
    recargar();
  };
  const elegirK = (v: number) => {
    setK(v);
    flush();
    recargar();
  };
  const elegirTipo = (v: boolean) => {
    setMaximo(v);
    flush();
    recargar();
  };

  const lineas = () =>
    CODIGO(maximo() ? "heap máximo" : "heap mínimo").map((l) => ({
      texto: l.texto,
      activa: !r.espera() && (l.fases?.includes(paso().fase) ?? false),
    }));

  return (
    <div
      ref={raiz}
      onKeyDown={r.teclas}
      class="escena vidrio not-prose flex flex-col gap-4 p-3 sm:p-5"
    >
      <div class="flex flex-wrap items-stretch gap-2">
        <For keyed={false} each={paso().datos}>
          {(d) => (
            <Dato
              nombre={d().nombre}
              valor={r.espera() && d().oculto ? "?" : d().valor}
              activa={d().activa}
            />
          )}
        </For>
      </div>

      <svg
        role="img"
        aria-label={`Han pasado ${paso().vistos} de ${total()} valores. En el heap: ${
          paso()
            .heap.map((id) => paso().flujo[id])
            .join(", ") || "nada"
        }. Fuera: ${paso().fuera.length}.`}
        viewBox={`0 0 ${lienzo()} ${ALTO}`}
        class="h-auto w-full text-foreground"
      >
        <text x={0} y={10} class="fill-muted-foreground text-[12px]">
          Flujo
        </text>
        <text
          x={0}
          y={FILA_ARRAY - 26}
          class="fill-muted-foreground text-[12px]"
        >
          El mismo heap, en su array
        </text>
        <text x={0} y={BANDEJA - 24} class="fill-muted-foreground text-[12px]">
          Se quedaron fuera
        </text>

        <Aristas tam={() => paso().heap.length} nodo={nodo} />

        <Show when={paso().heap.length > 0}>
          <text
            x={nodo(0).x - 28}
            y={ARBOL}
            text-anchor="end"
            dominant-baseline="central"
            class="fill-foreground text-[13px] font-semibold"
          >
            {paso().tipo === "min" ? "portero" : "raíz"}
          </text>
        </Show>
        <Show when={comparando()}>
          <text
            x={(nodo(0).x + espera().x) / 2}
            y={ARBOL}
            text-anchor="middle"
            dominant-baseline="central"
            class="fill-foreground font-mono text-[18px] font-semibold"
          >
            ?
          </text>
        </Show>

        <For each={piezas()}>
          {(id) => {
            const l = createMemo(() => lugar(id));
            const posHeap = () => paso().heap.indexOf(id);
            const foco = () =>
              paso().actual === id ||
              (posHeap() >= 0 && paso().foco.includes(posHeap()));
            const fuera = () => paso().fuera.includes(id);
            return (
              <Vuelo x={() => l().x} y={() => l().y}>
                <rect
                  x={-l().ancho / 2}
                  y={-FICHA_ALTO / 2}
                  width={l().ancho}
                  height={FICHA_ALTO}
                  rx="9"
                  stroke-width="1.5"
                  data-foco={foco() ? "" : undefined}
                  class={[
                    "transition-all duration-300",
                    fuera() ? "fill-muted stroke-border" : "escena-cubeta",
                  ]}
                />
                <text
                  text-anchor="middle"
                  dominant-baseline="central"
                  class="fill-current font-mono text-[14px] font-semibold"
                >
                  {paso().flujo[id]}
                </text>
              </Vuelo>
            );
          }}
        </For>

        <For each={celdasArray()}>
          {(p) => {
            const id = () => paso().heap[p];
            const lado = () => Math.min(LADO_ARRAY, lienzo() / paso().k);
            return (
              <g>
                <rect
                  x={xArray(p) - lado() / 2 + 2}
                  y={FILA_ARRAY - 15}
                  width={lado() - 4}
                  height={30}
                  rx="7"
                  stroke-width="1.5"
                  data-foco={paso().foco.includes(p) ? "" : undefined}
                  class="escena-cubeta transition-colors duration-200"
                />
                <text
                  x={xArray(p)}
                  y={FILA_ARRAY}
                  text-anchor="middle"
                  dominant-baseline="central"
                  class="fill-current font-mono text-[14px] font-semibold"
                >
                  {id() === undefined ? "" : paso().flujo[id()!]}
                </text>
                <text
                  x={xArray(p)}
                  y={FILA_ARRAY + 26}
                  text-anchor="middle"
                  class="fill-muted-foreground font-mono text-[12px]"
                >
                  {p}
                </text>
              </g>
            );
          }}
        </For>
      </svg>

      <p class="m-0 type-caption text-muted-foreground">
        Los {paso().k} mayores de lo visto:{" "}
        {paso().mejores.length ? paso().mejores.join(", ") : "nada aún"}.
      </p>

      <div class="flex flex-wrap gap-2 border-t border-border pt-3">
        <div
          role="group"
          aria-label="Tamaño del heap, k"
          class="flex flex-wrap gap-2"
        >
          <For each={KS}>
            {(v) => (
              <button
                type="button"
                aria-pressed={k() === v ? "true" : "false"}
                class={k() === v ? PRINCIPAL : BOTON}
                onClick={() => elegirK(v)}
              >
                k = {v}
              </button>
            )}
          </For>
        </div>
        <Show when={c === "maximo"}>
          <div role="group" aria-label="Qué heap" class="flex flex-wrap gap-2">
            <button
              type="button"
              aria-pressed={maximo() ? "true" : "false"}
              class={maximo() ? PRINCIPAL : BOTON}
              onClick={() => elegirTipo(true)}
            >
              Heap máximo
            </button>
            <button
              type="button"
              aria-pressed={!maximo() ? "true" : "false"}
              class={maximo() ? BOTON : PRINCIPAL}
              onClick={() => elegirTipo(false)}
            >
              Heap mínimo
            </button>
          </div>
        </Show>
      </div>

      <CampoDatos
        etiqueta="Tu flujo, de 0 a 99"
        inicial={inicial.flujo}
        accion="Filtrar"
        error={error}
        alEnviar={enviar}
        ejemplos={EJEMPLOS}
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
