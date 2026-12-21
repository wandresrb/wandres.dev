/** @jsxImportSource @solidjs/web */
import { For, Show, createMemo, createSignal, flush } from "solid-js";
import { leerNumeros } from "@lib/study/escenas/alg-entrada";
import {
  trazarEstante,
  type FaseEstante,
  type ModoEstante,
  type PasoEstante,
} from "@lib/study/escenas/heap-aplicado";
import { BOTON, Lateral, PRINCIPAL } from "./comun";
import {
  CampoDatos,
  Dato,
  Relato,
  Vuelo,
  usarAncho,
  usarPasos,
} from "./alg-pasos";

export type Capitulo = "idea" | "construir" | "completo" | "error";

const CODIGO = (
  llamada: string,
): { texto: string; fases?: readonly FaseEstante[] }[] => [
  { texto: "función heapsort(a):" },
  { texto: "    n ← longitud(a)", fases: ["inicio"] },
  { texto: "    # Fase 1: construir un heap máximo" },
  {
    texto: "    para i desde ⌊n / 2⌋ − 1 hasta 0, bajando:",
    fases: ["llamada"],
  },
  { texto: "        bajar(a, i, n)", fases: ["llamada"] },
  { texto: "    # Fase 2: extraer" },
  { texto: "    para fin desde n − 1 hasta 1, bajando:", fases: ["extrae"] },
  { texto: "        intercambiar a[0] y a[fin]", fases: ["extrae"] },
  { texto: `        ${llamada}`, fases: ["colocado"] },
  { texto: "" },
  { texto: "función bajar(a, i, n):" },
  { texto: "    mientras 2 × i + 1 < n:", fases: ["mira"] },
  { texto: "        m ← 2 × i + 1", fases: ["mira", "elige", "queda"] },
  {
    texto: "        si m + 1 < n y a[m + 1] > a[m]:",
    fases: ["mira", "elige", "queda"],
  },
  { texto: "            m ← m + 1", fases: ["elige", "queda"] },
  { texto: "        si a[i] ≥ a[m]:", fases: ["queda"] },
  { texto: "            devolver", fases: ["queda"] },
  { texto: "        intercambiar a[i] y a[m]", fases: ["cambia"] },
  { texto: "        i ← m", fases: ["cambia"] },
];

const INICIAL = "4, 7, 2, 9, 5, 8";
const EJEMPLOS = [
  { nombre: "Ya ordenado", texto: "1, 2, 3, 4, 5, 6, 7" },
  { nombre: "Al revés", texto: "7, 6, 5, 4, 3, 2, 1" },
  { nombre: "Repetidos", texto: "5, 1, 5, 3, 1, 5" },
];

const CELDA_MAX = 72;
const TECHO = 24;
const BASE = 150;
const FILA_INDICE = 168;
const ARCOS = 180;
const ALTO = 258;
const SUBIDA = 96;
const PIE = 44;
const ALTO_AVISO = 15;

const hijosDe = (p: number, tope: number) =>
  [2 * p + 1, 2 * p + 2].filter((c) => c < tope);

function arco(x1: number, x2: number) {
  const hondo = Math.min(ALTO - ARCOS - 8, 14 + Math.abs(x2 - x1) * 0.3);
  return `M${x1} ${ARCOS} Q${(x1 + x2) / 2} ${ARCOS + hondo * 2} ${x2} ${ARCOS}`;
}

export default function EscenaEstante(props: { capitulo: Capitulo }) {
  let raiz: HTMLDivElement | undefined;
  const c = props.capitulo;
  const [error, setError] = createSignal("");
  const [roto, setRoto] = createSignal(true);
  const leer = (texto: string) =>
    leerNumeros(texto, { largoMin: 2, largoMax: 12 });
  const primero = leer(INICIAL);
  const base = primero.ok ? primero.valores : [];
  const [valores, setValores] = createSignal(base);

  const modo = (): ModoEstante =>
    c === "error" ? (roto() ? "error" : "corregido") : c;
  const r = usarPasos<PasoEstante>(
    () => raiz,
    () => trazarEstante(base, modo()),
  );
  const ancho = usarAncho(() => raiz);
  const paso = r.paso;
  const lienzo = () => ancho() - 40;
  const n = () => paso().a.length;
  const celda = createMemo(() => Math.min(CELDA_MAX, lienzo() / n()));
  const x0 = () => (lienzo() - celda() * n()) / 2;
  const xDe = (p: number) => x0() + p * celda();
  const centro = (p: number) => xDe(p) + celda() / 2;

  const rango = createMemo(() => {
    const a = paso().a;
    const min = Math.min(...a);
    return { min, largo: Math.max(...a) - min || 1 };
  });
  const altoDe = (v: number) =>
    PIE + (SUBIDA * (v - rango().min)) / rango().largo;
  const piezas = createMemo(() => paso().a.map((_, k) => k));
  const donde = (id: number) => paso().ids.indexOf(id);

  const aristas = createMemo(() => {
    const p = paso();
    const tope = p.etapa === "extraer" ? p.tam : n();
    const desde = p.etapa === "extraer" ? 0 : p.listos;
    const out: { padre: number; hijo: number }[] = [];
    for (let k = desde; 2 * k + 1 < tope; k += 1)
      for (const hijo of hijosDe(k, tope)) out.push({ padre: k, hijo });
    return out;
  });
  const activos = () => {
    const p = paso();
    return p.i === undefined || p.fase === "extrae" ? [] : p.hijos;
  };

  const enviar = (texto: string) => {
    const l = leer(texto);
    if (!l.ok) return setError(l.error);
    setError("");
    setValores(l.valores);
    r.cargar(trazarEstante(l.valores, modo()));
  };
  const elegirError = (v: boolean) => {
    setRoto(v);
    flush();
    r.cargar(trazarEstante(valores(), modo()));
  };
  const lineas = () =>
    CODIGO(
      c === "error" && roto()
        ? "bajar(a, 0, n)    # error"
        : "bajar(a, 0, fin)",
    ).map((l) => ({
      texto: l.texto,
      activa: !r.espera() && (l.fases?.includes(paso().fase) ?? false),
    }));
  const veredicto = () => {
    const p = paso();
    if (c !== "error" || p.fase !== "fin") return undefined;
    return p.movidos.length
      ? `Se movieron ${p.movidos.length} valores ya colocados. Pásalo a fin y compara.`
      : "Ningún valor colocado se movió: la parte final solo creció.";
  };

  return (
    <div
      ref={raiz}
      onKeyDown={r.teclas}
      class="escena vidrio not-prose flex flex-col gap-4 p-3 sm:p-5"
    >
      <Show when={c === "error"}>
        <div
          role="group"
          aria-label="Qué tamaño recibe bajar"
          class="flex flex-wrap gap-2"
        >
          <button
            type="button"
            aria-pressed={roto() ? "true" : "false"}
            class={roto() ? PRINCIPAL : BOTON}
            onClick={() => elegirError(true)}
          >
            bajar con n
          </button>
          <button
            type="button"
            aria-pressed={!roto() ? "true" : "false"}
            class={roto() ? BOTON : PRINCIPAL}
            onClick={() => elegirError(false)}
          >
            bajar con fin
          </button>
        </div>
      </Show>

      <div class="flex flex-wrap items-stretch gap-2">
        <For each={paso().datos} keyed={false}>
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
        aria-label={`Array: ${paso().a.join(", ")}. ${
          paso().pared < n()
            ? `Heap hasta la posición ${paso().pared - 1}; desde la ${paso().pared}, ya colocado.`
            : "Sin nada colocado todavía."
        }`}
        viewBox={`0 0 ${lienzo()} ${ALTO}`}
        class="h-auto w-full text-foreground"
      >
        <For each={aristas()}>
          {(e) => (
            <path
              d={arco(centro(e.padre), centro(e.hijo))}
              fill="none"
              stroke-width="1.25"
              class="stroke-border"
            />
          )}
        </For>
        <For each={activos()}>
          {(h) => {
            const elegido = () => paso().m === h;
            return (
              <path
                d={arco(centro(paso().i ?? 0), centro(h))}
                fill="none"
                stroke-width={elegido() ? 3 : 2}
                class={elegido() ? "stroke-gold" : "stroke-muted-foreground"}
              />
            );
          }}
        </For>

        <For each={piezas()}>
          {(id) => {
            const pos = () => Math.max(0, donde(id));
            const v = () => paso().a[pos()]!;
            const alto = () => altoDe(v());
            const yAviso = () => {
              const tope = BASE - alto();
              return tope - 8 < ALTO_AVISO ? tope + 18 : tope - 8;
            };
            const colocado = () => pos() >= paso().pared;
            const movido = () => paso().movidos.includes(id);
            const foco = () => paso().i === pos();
            const hijo = () =>
              paso().hijos.includes(pos()) &&
              (paso().m === undefined || paso().m === pos());
            return (
              <Vuelo x={() => xDe(pos())} y={() => 0}>
                <rect
                  x={2}
                  y={BASE - alto()}
                  width={Math.max(0, celda() - 4)}
                  height={alto()}
                  rx="8"
                  stroke-width="1.5"
                  data-foco={foco() ? "" : undefined}
                  data-elegible={hijo() ? "" : undefined}
                  class={[
                    "transition-colors duration-200",
                    movido()
                      ? "fill-destructive/20 stroke-destructive"
                      : colocado() && !foco() && !hijo()
                        ? "fill-muted stroke-border"
                        : "escena-cubeta",
                  ]}
                />
                <text
                  x={celda() / 2}
                  y={BASE - 20}
                  text-anchor="middle"
                  dominant-baseline="central"
                  class="fill-current font-mono text-[15px] font-semibold"
                >
                  {v()}
                </text>
                <Show when={movido()}>
                  <text
                    x={celda() / 2}
                    y={yAviso()}
                    text-anchor="middle"
                    class="fill-destructive font-mono text-[15px] font-bold"
                  >
                    !
                  </text>
                </Show>
              </Vuelo>
            );
          }}
        </For>

        <For each={paso().a} keyed={false}>
          {(_, k) => (
            <text
              x={centro(k)}
              y={FILA_INDICE}
              text-anchor="middle"
              class="fill-muted-foreground font-mono text-[12px]"
            >
              {k}
            </text>
          )}
        </For>

        <Show when={paso().pared < n()}>
          <Vuelo x={() => xDe(paso().pared)} y={() => 0}>
            <line
              x1={0}
              x2={0}
              y1={TECHO - 4}
              y2={FILA_INDICE + 4}
              stroke-width="2"
              stroke-dasharray="5 4"
              class="stroke-foreground"
            />
            <Show when={paso().pared * celda() > 44}>
              <text
                x={-6}
                y={12}
                text-anchor="end"
                class="fill-foreground text-[12px]"
              >
                heap
              </text>
            </Show>
            <Show when={(n() - paso().pared) * celda() > 66}>
              <text x={6} y={12} class="fill-foreground text-[12px]">
                ordenado
              </text>
            </Show>
          </Vuelo>
        </Show>
      </svg>

      <p class="m-0 type-caption text-muted-foreground">
        Cada arco une un padre con un hijo: el árbol vive dentro del array, en
        las posiciones 2i + 1 y 2i + 2.
      </p>

      <CampoDatos
        etiqueta="Tu array"
        inicial={INICIAL}
        accion="Ordenar"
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
        <Show when={veredicto()}>
          <p class="m-0 type-body font-semibold">{veredicto()}</p>
        </Show>
      </Lateral>
    </div>
  );
}
