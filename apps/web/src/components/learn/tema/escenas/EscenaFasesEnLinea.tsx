/** @jsxImportSource @solidjs/web */
import { For, Show } from "solid-js";
import { createSignal } from "@lib/reactivo";
import {
  leerPeticiones,
  trazarCorte,
  trazarFasesLru,
  trazarTramosOpt,
  type FaseFases,
  type Pagina,
  type PasoFases,
  type Tramo,
} from "@lib/study/escenas/en-linea";
import { Cinta, finDeCinta } from "./en-linea-partes";
import { Lateral } from "./comun";
import { CampoDatos, Dato, Relato, usarAncho, usarPasos } from "./alg-pasos";

export type Capitulo = "cortar" | "lru" | "opt";

const CODIGO: Record<
  Capitulo,
  { texto: string; fases?: readonly FaseFases[] }[]
> = {
  cortar: [
    { texto: "vistas ← nada" },
    { texto: "para cada petición x:", fases: ["pide", "corta"] },
    { texto: "    si x es nueva y ya hay k vistas:", fases: ["corta"] },
    { texto: "        cerrar la fase", fases: ["corta"] },
    { texto: "        vistas ← nada", fases: ["corta"] },
    { texto: "    agregar x a vistas", fases: ["pide", "corta"] },
  ],
  lru: [
    { texto: "para cada fase:", fases: ["pide"] },
    { texto: "    # tiene k páginas distintas" },
    { texto: "    # pedida en la fase, no sale en la fase", fases: ["pide"] },
    { texto: "    fallos ≤ k", fases: ["fin"] },
  ],
  opt: [
    { texto: "para cada fase:" },
    { texto: "    p ← su primera petición", fases: ["tramo"] },
    { texto: "    tramo ← lo que sigue + la 1.ª de la otra", fases: ["tramo"] },
    { texto: "    # k páginas distintas de p", fases: ["tramo"] },
    { texto: "    # k − 1 lugares libres", fases: ["tramo"] },
    { texto: "    fallos de OPT ≥ 1", fases: ["tramo"] },
    { texto: "LRU ≤ k × OPT + k", fases: ["fin"] },
  ],
};

const INICIAL = "3; A B C A D B E A B";
const LIMITES = { kMin: 2, kMax: 4, largoMax: 12 };

const EJEMPLOS = [
  { nombre: "Con repeticiones", texto: "2; A A B A C C B D" },
  { nombre: "En círculo", texto: "3; A B C D A B C D A B C D" },
];

function trazar(c: Capitulo, seq: readonly Pagina[], k: number): PasoFases[] {
  if (c === "cortar") return trazarCorte(seq, k);
  if (c === "lru") return trazarFasesLru(seq, k);
  return trazarTramosOpt(seq, k);
}

const Y_TRAMO = finDeCinta(1) + 8;
const ALTO_TRAMO = 50;
const ALTO_CASILLA = 44;
const HUECO = 8;

function Llaves(props: {
  tramos: () => readonly Tramo[];
  xDe: (k: number) => number;
  y: () => number;
  etiqueta: (t: Tramo, j: number, ancho: number) => string;
  nota?: (t: Tramo, ancho: number) => string;
  rayas?: boolean;
}) {
  return (
    <For keyed={false} each={props.tramos()}>
      {(t, j) => {
        const a = () => props.xDe(t().ini) + 3;
        const b = () => props.xDe(t().fin) - 3;
        const centro = () => (a() + b()) / 2;
        const y = () => props.y();
        return (
          <g>
            <path
              d={`M${a()} ${y()} v6 H${b()} v-6`}
              fill="none"
              stroke-width="1.5"
              stroke-dasharray={props.rayas ? "4 3" : undefined}
              class="stroke-muted-foreground transition-all duration-200"
            />
            <text
              x={centro()}
              y={y() + 21}
              text-anchor="middle"
              class="fill-foreground text-[12px]"
            >
              {props.etiqueta(t(), j, b() - a())}
            </text>
            <Show when={props.nota}>
              <text
                x={centro()}
                y={y() + 36}
                text-anchor="middle"
                class="fill-muted-foreground font-mono text-[12px]"
              >
                {props.nota!(t(), b() - a())}
              </text>
            </Show>
          </g>
        );
      }}
    </For>
  );
}

export default function EscenaFasesEnLinea(props: { capitulo: Capitulo }) {
  const c = props.capitulo;
  let raiz: HTMLDivElement | undefined;
  const [error, setError] = createSignal("");
  const inicial = leerPeticiones(INICIAL, LIMITES);
  const r = usarPasos(
    () => raiz,
    () => trazar(c, inicial.ok ? inicial.secuencia : [], 3),
  );
  const ancho = usarAncho(() => raiz);
  const paso = r.paso;
  const W = () => ancho() - 40;
  const n = () => paso().cinta.length;
  const celda = () => Math.min(44, W() / Math.max(1, n()));
  const x0 = () => (W() - celda() * n()) / 2;
  const xDe = (k: number) => x0() + k * celda();

  const yCorridos = () => Y_TRAMO + ALTO_TRAMO + (c === "lru" ? 16 : 0);
  const yCasillas = () =>
    (c === "opt" ? yCorridos() + ALTO_TRAMO : yCorridos()) + 4;
  const alto = () => yCasillas() + 22 + ALTO_CASILLA + 6;
  const total = () => paso().k + (paso().sobra ? 1 : 0);
  const lado = () => Math.min(56, (W() - (total() - 1) * HUECO) / total());
  const xCasilla = (i: number) => {
    const t = total() * lado() + (total() - 1) * HUECO;
    return (W() - t) / 2 + i * (lado() + HUECO);
  };

  const enviar = (texto: string) => {
    const l = leerPeticiones(texto, LIMITES);
    if (!l.ok) return setError(l.error);
    const pasos = trazar(c, l.secuencia, l.k);
    if (!pasos.length)
      return setError(
        "Hacen falta al menos dos fases: pide más páginas distintas que k.",
      );
    setError("");
    r.cargar(pasos);
  };
  const lineas = () =>
    CODIGO[c].map((l) => ({
      texto: l.texto,
      activa: !r.espera() && (l.fases?.includes(paso().fase) ?? false),
    }));
  const descripcion = () => {
    const p = paso();
    return `${p.tramos.length} fases marcadas sobre ${n()} peticiones, con k = ${p.k}. ${p.titulo}: ${p.casillas.join(", ") || "vacío"}.`;
  };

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
        aria-label={descripcion()}
        viewBox={`0 0 ${W()} ${alto()}`}
        class="h-auto w-full text-foreground"
      >
        <Cinta
          cinta={() => paso().cinta}
          pos={() => paso().pos}
          x0={x0}
          celda={celda}
          lineas={() => [{ corto: "", marcas: paso().marcas }]}
        />
        <Llaves
          tramos={() => paso().tramos}
          xDe={xDe}
          y={() => Y_TRAMO}
          etiqueta={(_, j, w) => (w >= 44 ? `Fase ${j + 1}` : String(j + 1))}
          {...(c === "lru"
            ? {
                nota: (t: Tramo, w: number) =>
                  (w >= 44 ? t.nota : t.nota?.replace(" de ", "/")) ?? "",
              }
            : {})}
        />
        <Show when={c === "opt"}>
          <Llaves
            tramos={() => paso().corridos}
            xDe={xDe}
            y={yCorridos}
            etiqueta={(t) => t.nota ?? ""}
            rayas
          />
        </Show>

        <text
          x={0}
          y={yCasillas() + 12}
          class="fill-foreground text-[13px] font-semibold"
        >
          {paso().titulo}
        </text>
        <For keyed={false} each={Array.from({ length: paso().k })}>
          {(_, i) => {
            const p = () => paso().casillas[i];
            return (
              <g>
                <rect
                  x={xCasilla(i)}
                  y={yCasillas() + 22}
                  width={lado()}
                  height={ALTO_CASILLA}
                  rx="10"
                  stroke-width="1.5"
                  data-foco={
                    p() && paso().marcadas.includes(p()!) ? "" : undefined
                  }
                  class="escena-cubeta transition-colors duration-200"
                />
                <text
                  x={xCasilla(i) + lado() / 2}
                  y={yCasillas() + 50}
                  text-anchor="middle"
                  class="fill-current font-mono text-[18px] font-semibold"
                >
                  {p() ?? ""}
                </text>
              </g>
            );
          }}
        </For>
        <Show when={paso().sobra}>
          <rect
            x={xCasilla(paso().k)}
            y={yCasillas() + 22}
            width={lado()}
            height={ALTO_CASILLA}
            rx="10"
            stroke-width="1.5"
            stroke-dasharray="4 4"
            class="fill-transparent stroke-destructive"
          />
          <text
            x={xCasilla(paso().k) + lado() / 2}
            y={yCasillas() + 50}
            text-anchor="middle"
            class="fill-current font-mono text-[18px] font-semibold"
          >
            {paso().sobra}
          </text>
        </Show>
      </svg>

      <p class="m-0 type-caption text-muted-foreground">
        <Show when={c === "cortar"} fallback="✓ acierto, ✕ fallo.">
          Cada llave es una fase.
        </Show>
        <Show when={c === "opt"}>
          {" "}
          Las llaves de rayas son los tramos corridos una petición.
        </Show>
      </p>

      <CampoDatos
        etiqueta="k; peticiones"
        inicial={INICIAL}
        accion="Cortar"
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
