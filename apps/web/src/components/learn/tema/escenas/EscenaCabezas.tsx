/** @jsxImportSource @solidjs/web */
import { For, Show } from "solid-js";
import { createMemo, createSignal } from "@lib/reactivo";
import {
  leerListas,
  nombreLista,
  trazarCabezas,
  type FaseCabezas,
  type PasoCabezas,
  type Pieza,
} from "@lib/study/escenas/heap-aplicado";
import { Lateral } from "./comun";
import { Aristas, nodoDe } from "./heap-arbol";
import {
  CampoDatos,
  Dato,
  Relato,
  Vuelo,
  usarAncho,
  usarPasos,
} from "./alg-pasos";

export type Capitulo = "frentes" | "heap" | "solo";

type Linea = { texto: string; fases?: readonly FaseCabezas[] };

const CODIGO_HEAP: Linea[] = [
  { texto: "función mezclar(listas):" },
  {
    texto: "    h ← heap mínimo vacío    # guarda (valor, lista, posición)",
    fases: ["inicio"],
  },
  { texto: "    para cada lista l:", fases: ["carga"] },
  { texto: "        si l no está vacía:", fases: ["carga"] },
  { texto: "            push(h, (l[0], l, 0))", fases: ["carga"] },
  { texto: "    salida ← vacía", fases: ["carga"] },
  { texto: "    mientras h no esté vacío:", fases: ["saca"] },
  { texto: "        (v, l, p) ← pop(h)", fases: ["saca"] },
  { texto: "        agregar v a salida", fases: ["saca"] },
  { texto: "        si p + 1 < longitud(l):", fases: ["entra", "agotada"] },
  { texto: "            push(h, (l[p + 1], l, p + 1))", fases: ["entra"] },
  { texto: "    devolver salida", fases: ["fin"] },
];

const CODIGO_TODAS: Linea[] = [
  { texto: "función mezclar(listas):" },
  { texto: "    salida ← vacía", fases: ["inicio"] },
  { texto: "    mientras queden valores:", fases: ["mira"] },
  { texto: "        l ← la lista con el menor frente", fases: ["mira"] },
  { texto: "        agregar el frente de l a salida", fases: ["saca"] },
  { texto: "        avanzar el frente de l", fases: ["saca"] },
  { texto: "    devolver salida", fases: ["fin"] },
];

const INICIAL = "1 4 9 / 2 3 / / 5 6 7 8";
const EJEMPLOS = [
  { nombre: "Dos listas", texto: "1 3 5 7 / 2 4 6 8" },
  { nombre: "Cinco listas", texto: "10 40 / 20 50 / 30 / 5 60 / 15 25" },
  { nombre: "Una larga", texto: "1 2 3 4 5 6 / 7 / 8" },
];

const ARRIBA = 18;
const FILA = 36;
const ETIQUETA = 26;
const NIVEL = 46;
const ALTO_ARBOL = 124;
const ANCHO_LADO = 540;
const FICHA_MAX = 34;
const FICHA_ALTO = 30;
const SEPARA = 4;

const LEER_INICIAL = leerListas(INICIAL);

export default function EscenaCabezas(props: { capitulo: Capitulo }) {
  let raiz: HTMLDivElement | undefined;
  const c = props.capitulo;
  const conHeap = c !== "frentes";
  const [error, setError] = createSignal("");
  const trazar = (listas: readonly (readonly number[])[]) =>
    trazarCabezas(listas, conHeap ? "heap" : "todas", c === "solo" ? 99 : 2);
  const r = usarPasos<PasoCabezas>(
    () => raiz,
    () => trazar(LEER_INICIAL.ok ? LEER_INICIAL.listas : []),
  );
  const ancho = usarAncho(() => raiz);
  const paso = r.paso;
  const lienzo = () => ancho() - 40;
  const total = () => paso().piezas.length;
  const ficha = createMemo(() =>
    Math.min(FICHA_MAX, Math.floor(lienzo() / total()) - SEPARA),
  );
  const paso1 = () => ficha() + SEPARA;
  const filas = () => paso().listas.length;
  const largo = () => Math.max(...paso().listas.map((l) => l.length), 1);
  const anchoEstantes = () => ETIQUETA + largo() * paso1();
  const yFila = (l: number) => ARRIBA + (l + 0.5) * FILA;
  const finEstantes = () => ARRIBA + filas() * FILA;

  const alLado = () => conHeap && lienzo() >= ANCHO_LADO;
  const zona = createMemo(() => {
    if (alLado()) {
      const x0 = anchoEstantes() + 24;
      return { x0, ancho: lienzo() - x0, y0: ARRIBA + 26, nivel: NIVEL };
    }
    return { x0: 0, ancho: lienzo(), y0: finEstantes() + 46, nivel: NIVEL };
  });
  const nodo = (p: number) => nodoDe(p, zona());
  const finArbol = () =>
    !conHeap
      ? finEstantes()
      : alLado()
        ? Math.max(finEstantes(), ARRIBA + 26 + ALTO_ARBOL)
        : finEstantes() + 46 + ALTO_ARBOL;
  const ySalida = () => finArbol() + 42;
  const alto = () => ySalida() + FICHA_ALTO / 2 + 6;
  const xCelda = (pos: number) => ETIQUETA + (pos + 0.5) * paso1();
  const xSalida = (k: number) => (k + 0.5) * paso1();

  const lugar = (p: Pieza) => {
    const s = paso().salida.indexOf(p.id);
    if (s >= 0) return { x: xSalida(s), y: ySalida() };
    const h = paso().heap.indexOf(p.id);
    if (h >= 0) return nodo(h);
    return { x: xCelda(p.pos), y: yFila(p.lista) };
  };

  const enviar = (texto: string) => {
    const l = leerListas(texto);
    if (!l.ok) return setError(l.error);
    setError("");
    r.cargar(trazar(l.listas));
  };
  const lineas = () =>
    (conHeap ? CODIGO_HEAP : CODIGO_TODAS).map((l) => ({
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
            <Dato nombre={d().nombre} valor={d().valor} activa={d().activa} />
          )}
        </For>
      </div>

      <svg
        role="img"
        aria-label={`${filas()} listas. Salida: ${
          paso()
            .salida.map((id) => paso().piezas[id]?.valor)
            .join(", ") || "vacía"
        }. ${
          conHeap
            ? `En el heap: ${
                paso()
                  .heap.map((id) => paso().piezas[id]?.valor)
                  .join(", ") || "nada"
              }.`
            : ""
        }`}
        viewBox={`0 0 ${lienzo()} ${alto()}`}
        class="h-auto w-full text-foreground"
      >
        <text x={0} y={10} class="fill-muted-foreground text-[12px]">
          Listas ordenadas
        </text>
        <For keyed={false} each={paso().listas}>
          {(l, f) => (
            <g>
              <text
                x={8}
                y={yFila(f)}
                text-anchor="middle"
                dominant-baseline="central"
                class="fill-muted-foreground font-mono text-[13px] font-semibold"
              >
                {nombreLista(f)}
              </text>
              <Show
                when={l().length > 0}
                fallback={
                  <text
                    x={ETIQUETA + 2}
                    y={yFila(f)}
                    dominant-baseline="central"
                    class="fill-muted-foreground text-[12px]"
                  >
                    vacía
                  </text>
                }
              >
                <For keyed={false} each={l()}>
                  {(_, pos) => (
                    <rect
                      x={xCelda(pos) - ficha() / 2}
                      y={yFila(f) - FICHA_ALTO / 2}
                      width={ficha()}
                      height={FICHA_ALTO}
                      rx="9"
                      fill="none"
                      stroke-dasharray="3 4"
                      class="stroke-border"
                    />
                  )}
                </For>
              </Show>
            </g>
          )}
        </For>

        <Show when={conHeap}>
          <text
            x={zona().x0}
            y={zona().y0 - 28}
            class="fill-muted-foreground text-[12px]"
          >
            Heap de cabezas
          </text>
          <Aristas tam={() => paso().heap.length} nodo={nodo} />
        </Show>

        <text
          x={0}
          y={ySalida() - 24}
          class="fill-muted-foreground text-[12px]"
        >
          Salida
        </text>

        <For each={paso().piezas}>
          {(p) => {
            const l = createMemo(() => lugar(p));
            const foco = () => paso().foco.includes(p.id);
            const raizDe = () => conHeap && paso().heap[0] === p.id;
            const salio = () => paso().salida.includes(p.id);
            return (
              <Vuelo x={() => l().x} y={() => l().y}>
                <rect
                  x={-ficha() / 2}
                  y={-FICHA_ALTO / 2}
                  width={ficha()}
                  height={FICHA_ALTO}
                  rx="9"
                  stroke-width="1.5"
                  data-foco={foco() ? "" : undefined}
                  data-elegible={raizDe() ? "" : undefined}
                  class={`transition-colors duration-200 ${
                    salio() ? "fill-muted stroke-border" : "escena-cubeta"
                  }`}
                />
                <text
                  text-anchor="middle"
                  dominant-baseline="central"
                  class="fill-current font-mono text-[14px] font-semibold"
                >
                  {p.valor}
                </text>
              </Vuelo>
            );
          }}
        </For>
      </svg>

      <Show when={conHeap}>
        <p class="m-0 type-caption text-muted-foreground">
          En el heap, de menor a mayor:{" "}
          {paso().cabezas.length ? paso().cabezas.join(", ") : "nada"}.
        </p>
      </Show>

      <CampoDatos
        etiqueta="Tus listas, ordenadas y separadas con /"
        inicial={INICIAL}
        accion="Mezclar"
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
