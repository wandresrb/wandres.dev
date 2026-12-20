/** @jsxImportSource @solidjs/web */
import { For, Match, Show, Switch, createSignal, flush } from "solid-js";
import type { JSX } from "@solidjs/web";
import { leerNumeros } from "@lib/study/escenas/alg-entrada";
import {
  leerBits,
  minimoPreguntas,
  rematarAdivina,
  responderAdivina,
  trazarAdivina,
  trazarAntes,
  trazarEstrategia,
  type Estrategia,
  type PasoAdivina,
} from "@lib/study/escenas/cotas-inferiores";
import { BOTON, Lateral, PRINCIPAL } from "./comun";
import {
  CampoDatos,
  Dato,
  Relato,
  usarAncho,
  usarPasos,
  usarSinPasos,
  Vuelo,
} from "./alg-pasos";
import { Dicho, Pulsable, RAIZ, usarJuego } from "./cotas-partes";

export type Capitulo = "jugar" | "ejemplo" | "estrategias" | "antes" | "bits";

type Fase = PasoAdivina["fase"];

const ADVERSARIO: { texto: string; fases?: readonly Fase[] }[] = [
  { texto: "función adversario(m):  # ¿x ≤ m?" },
  { texto: "    si ← los vivos con x ≤ m", fases: ["pregunta"] },
  { texto: "    no ← los vivos con x > m", fases: ["pregunta"] },
  { texto: "    si cuenta(si) ≥ cuenta(no):" },
  { texto: "        vivos ← si", fases: ["responde"] },
  { texto: '        devolver "sí"', fases: ["responde"] },
  { texto: "    vivos ← no", fases: ["responde"] },
  { texto: '    devolver "no"', fases: ["responde"] },
];

const BITS = [
  "función adversario(p):  # lee p",
  "    leidas ← leidas + p",
  "    devolver 0",
  "",
  "función remate(tu_respuesta):",
  '    si tu_respuesta es "no hay":',
  "        escribir un 1 en una sin leer",
  "    devolver la entrada",
];

const ALTO_CELDA = 46;
const HUECO = 4;

const columnasPara = (W: number, n: number) => {
  for (const c of [16, 12, 8, 6]) if (n >= c && W / c >= 44) return c;
  return Math.min(n, Math.max(4, Math.floor(W / 44)));
};

interface Celda {
  texto: string;
  viva: boolean;
  foco?: boolean | undefined;
  rival?: boolean | undefined;
  aria?: string | undefined;
  alTocar?: (() => void) | undefined;
}

function Rejilla(props: {
  W: number;
  celdas: readonly Celda[];
  aria: string;
  marca?: number | undefined;
  pie?: JSX.Element;
  altoPie?: number;
}) {
  const cols = () => columnasPara(props.W, props.celdas.length);
  const ancho = () => props.W / cols();
  const filas = () => Math.ceil(props.celdas.length / cols());
  const xDe = (k: number) => (k % cols()) * ancho();
  const yDe = (k: number) => 8 + Math.floor(k / cols()) * (ALTO_CELDA + HUECO);
  const altoCeldas = () => 8 + filas() * (ALTO_CELDA + HUECO);
  return (
    <svg
      role="group"
      aria-label={props.aria}
      viewBox={`0 0 ${props.W} ${altoCeldas() + (props.altoPie ?? 0)}`}
      class="h-auto w-full text-foreground"
    >
      <For each={props.celdas} keyed={false}>
        {(c, k) => {
          const dibujo = (
            <>
              <rect
                x={xDe(k) + 2}
                y={yDe(k)}
                width={ancho() - 4}
                height={ALTO_CELDA}
                rx="8"
                stroke-width={c().rival ? 2.5 : 1.5}
                stroke-dasharray={c().rival ? "4 3" : undefined}
                data-foco={c().foco ? "" : undefined}
                class={[
                  "escena-cubeta transition-all duration-300",
                  c().viva ? "" : "opacity-35",
                  c().rival ? "stroke-destructive!" : "",
                ]}
              />
              <text
                x={xDe(k) + ancho() / 2}
                y={yDe(k) + ALTO_CELDA / 2 + 5}
                text-anchor="middle"
                class={[
                  "fill-current font-mono text-[14px] font-semibold",
                  c().viva ? "" : "opacity-40",
                ]}
              >
                {c().texto}
              </text>
            </>
          );
          return (
            <Show when={c().alTocar} fallback={dibujo}>
              {(alTocar) => (
                <Pulsable aria={c().aria ?? c().texto} alTocar={alTocar()}>
                  {dibujo}
                </Pulsable>
              )}
            </Show>
          );
        }}
      </For>
      <Show when={props.marca !== undefined}>
        <Vuelo
          x={() => xDe(props.marca ?? 0) + ancho() - 4}
          y={() => yDe(props.marca ?? 0) + ALTO_CELDA + 1}
        >
          <path d="M0 0 L-8 0 L0 -8 Z" class="fill-gold" />
        </Vuelo>
      </Show>
      <g transform={`translate(0 ${altoCeldas()})`}>{props.pie}</g>
    </svg>
  );
}

function Lados(props: {
  W: number;
  si: number;
  no: number;
  respuesta: "sí" | "no";
}) {
  const parte = () => (props.W * props.si) / (props.si + props.no);
  return (
    <g>
      <text x={0} y={14} class="fill-current font-mono text-[13px]">
        sí: {props.si}
      </text>
      <text
        x={props.W}
        y={14}
        text-anchor="end"
        class="fill-current font-mono text-[13px]"
      >
        no: {props.no}
      </text>
      <rect
        x={0}
        y={22}
        width={Math.max(0, parte() - 1)}
        height={16}
        rx="4"
        class={props.respuesta === "sí" ? "fill-gold" : "fill-foreground/15"}
      />
      <rect
        x={parte() + 1}
        y={22}
        width={Math.max(0, props.W - parte() - 1)}
        height={16}
        rx="4"
        class={props.respuesta === "no" ? "fill-gold" : "fill-foreground/15"}
      />
    </g>
  );
}

const leerCuantos = (texto: string, min: number, max: number) =>
  leerNumeros(texto, { min, max, largoMin: 1, largoMax: 1 });

function Juego() {
  let raiz: HTMLDivElement | undefined;
  usarSinPasos(() => raiz);
  const ancho = usarAncho(() => raiz);
  const W = () => ancho() - 40;
  const [n, setN] = createSignal(16);
  const [lo, setLo] = createSignal(0);
  const [hi, setHi] = createSignal(15);
  const [q, setQ] = createSignal(0);
  const [marca, setMarca] = createSignal<number>();
  const [ultima, setUltima] =
    createSignal<ReturnType<typeof responderAdivina>>();
  const [dicho, setDicho] = createSignal("");
  const [rival, setRival] = createSignal<number>();
  const [error, setError] = createSignal("");
  usarJuego(() => raiz);

  const acabo = () => lo() === hi();
  const empezar = (nuevo: number) => {
    setN(nuevo);
    setLo(0);
    setHi(nuevo - 1);
    setQ(0);
    setMarca(undefined);
    setUltima(undefined);
    setDicho("");
    setRival(undefined);
  };
  const preguntar = (m: number) => {
    if (acabo() || rival() !== undefined) return;
    const r = responderAdivina(lo(), hi(), m);
    setQ(q() + 1);
    setMarca(m);
    setUltima(r);
    setLo(r.lo);
    setHi(r.hi);
    flush();
    const vivos = r.hi - r.lo + 1;
    setDicho(
      vivos === 1
        ? `¿x ≤ ${m}? ${r.respuesta}. Solo queda el ${r.lo}: te obligó a ${q()} preguntas.`
        : `¿x ≤ ${m}? ${r.respuesta}. Quedaban ${r.si} si decía sí y ${r.no} si decía no: siguen ${vivos} vivos.`,
    );
  };
  const responder = () => {
    const otro = rematarAdivina(lo(), hi(), lo());
    if (otro === undefined) return;
    setRival(otro);
    setDicho(
      `Dices ${lo()}. Era ${otro}: esa entrada coincide con todo lo que respondió.`,
    );
  };
  const relato = () =>
    dicho() ||
    `Toca un número m para preguntar «¿x ≤ m?». Cada pregunta cuesta 1. Hay ${n()} candidatos.`;
  const enviar = (texto: string) => {
    const l = leerCuantos(texto, 2, 32);
    if (!l.ok) return setError(l.error);
    setError("");
    empezar(l.valores[0]!);
  };
  const celdas = (): Celda[] =>
    Array.from({ length: n() }, (_, k) => ({
      texto: String(k),
      viva: k >= lo() && k <= hi(),
      foco: rival() !== undefined ? k === lo() : acabo() && k === lo(),
      rival: k === rival(),
      aria: `Preguntar si x es menor o igual que ${k}`,
      alTocar: () => preguntar(k),
    }));
  const lineas = () =>
    ADVERSARIO.map((l) => ({
      texto: l.texto,
      activa:
        ultima() !== undefined && (l.fases?.includes("responde") ?? false),
    }));

  return (
    <div ref={raiz} class={RAIZ}>
      <div class="flex flex-wrap items-stretch gap-2">
        <Dato nombre="Preguntas" valor={String(q())} activa={acabo()} />
        <Dato nombre="Vivos" valor={String(hi() - lo() + 1)} />
      </div>
      <Rejilla
        W={W()}
        celdas={celdas()}
        marca={marca()}
        aria={`Candidatos del 0 al ${n() - 1}. Vivos del ${lo()} al ${hi()}.`}
        altoPie={ultima() ? 44 : 0}
        pie={
          <Show when={ultima()} keyed>
            {(u) => (
              <Lados W={W()} si={u.si} no={u.no} respuesta={u.respuesta} />
            )}
          </Show>
        }
      />
      <div class="flex flex-wrap gap-2">
        <button
          type="button"
          class={BOTON}
          disabled={acabo() || rival() !== undefined}
          onClick={responder}
        >
          Responder ya: {lo()}
        </button>
        <button
          type="button"
          class={acabo() || rival() !== undefined ? PRINCIPAL : BOTON}
          onClick={() => empezar(n())}
        >
          Otra partida
        </button>
      </div>
      <CampoDatos
        etiqueta="Candidatos, de 2 a 32"
        inicial="16"
        accion="Jugar"
        error={error}
        alEnviar={enviar}
        ejemplos={[
          { nombre: "8", texto: "8" },
          { nombre: "32", texto: "32" },
        ]}
      />
      <Lateral ancla={() => raiz} codigo={lineas}>
        <Dicho texto={relato()} />
      </Lateral>
    </div>
  );
}

const ESTRATEGIAS: { id: Estrategia; nombre: string }[] = [
  { id: "saltos", nombre: "A saltos de 4" },
  { id: "uno", nombre: "De uno en uno" },
  { id: "mitad", nombre: "Por la mitad" },
];

const EJEMPLO = [3, 7, 11, 9, 8];

const leerPreguntas = (texto: string, n: number) =>
  leerNumeros(texto, { min: 0, max: n - 1, largoMin: 1, largoMax: 12 });

function Recorrido(props: { capitulo: Capitulo }) {
  const c = props.capitulo;
  let raiz: HTMLDivElement | undefined;
  const [error, setError] = createSignal("");
  const [estrategia, setEstrategia] = createSignal<Estrategia>("saltos");
  const [n, setN] = createSignal(16);
  const primeros = (): PasoAdivina[] => {
    if (c === "ejemplo") return trazarAdivina(16, EJEMPLO, [1, 2]);
    if (c === "antes") return trazarAntes(16, EJEMPLO.slice(0, 3));
    return trazarEstrategia(16, "saltos");
  };
  const r = usarPasos(() => raiz, primeros);
  const ancho = usarAncho(() => raiz);
  const W = () => ancho() - 40;
  const paso = r.paso;

  const elegir = (e: Estrategia) => {
    setEstrategia(e);
    r.cargar(trazarEstrategia(n(), e));
  };
  const enviar = (texto: string) => {
    if (c === "estrategias") {
      const l = leerCuantos(texto, 2, 32);
      if (!l.ok) return setError(l.error);
      setError("");
      setN(l.valores[0]!);
      return r.cargar(trazarEstrategia(l.valores[0]!, estrategia()));
    }
    const l = leerPreguntas(texto, 16);
    if (!l.ok) return setError(l.error);
    setError("");
    r.cargar(
      c === "antes"
        ? trazarAntes(16, l.valores)
        : trazarAdivina(16, l.valores, [1]),
    );
  };
  const celdas = (): Celda[] => {
    const p = paso();
    return Array.from({ length: p.n }, (_, k) => ({
      texto: String(k),
      viva: k >= p.lo && k <= p.hi,
      foco: k === p.dicho || (p.lo === p.hi && k === p.lo),
      rival: k === p.rival,
    }));
  };
  const lineas = () =>
    ADVERSARIO.map((l) => ({
      texto: l.texto,
      activa: !r.espera() && (l.fases?.includes(paso().fase) ?? false),
    }));

  return (
    <div ref={raiz} onKeyDown={r.teclas} class={RAIZ}>
      <Show when={c === "estrategias"}>
        <div
          role="group"
          aria-label="Tu estrategia"
          class="flex flex-wrap gap-2"
        >
          <For each={ESTRATEGIAS}>
            {(e) => (
              <button
                type="button"
                aria-pressed={estrategia() === e.id ? "true" : "false"}
                class={estrategia() === e.id ? PRINCIPAL : BOTON}
                onClick={() => elegir(e.id)}
              >
                {e.nombre}
              </button>
            )}
          </For>
        </div>
      </Show>
      <div class="flex flex-wrap items-stretch gap-2">
        <Dato
          nombre="Preguntas"
          valor={String(paso().q)}
          activa={paso().fase === "pregunta"}
        />
        <Dato
          nombre="Vivos"
          valor={String(paso().hi - paso().lo + 1)}
          activa={paso().fase === "responde"}
        />
        <Show when={c === "estrategias"}>
          <Dato nombre="Lo mejor posible" valor={String(paso().cota)} />
        </Show>
      </div>
      <Rejilla
        W={W()}
        celdas={celdas()}
        marca={paso().m}
        aria={`Candidatos del 0 al ${paso().n - 1}. Vivos del ${paso().lo} al ${paso().hi}.`}
        altoPie={44}
        pie={
          <Show when={paso().respuesta}>
            <Lados
              W={W()}
              si={paso().si ?? 0}
              no={paso().no ?? 0}
              respuesta={paso().respuesta ?? "sí"}
            />
          </Show>
        }
      />
      <CampoDatos
        etiqueta={
          c === "estrategias" ? "Candidatos, de 2 a 32" : "Tus preguntas: los m"
        }
        inicial={
          c === "estrategias"
            ? "16"
            : (c === "antes" ? EJEMPLO.slice(0, 3) : EJEMPLO).join(", ")
        }
        accion="Jugar"
        error={error}
        alEnviar={enviar}
        ejemplos={
          c === "estrategias"
            ? [
                { nombre: "32", texto: "32" },
                { nombre: "20", texto: "20" },
              ]
            : [
                { nombre: "Por la mitad", texto: "7, 3, 1, 0" },
                { nombre: "Desde abajo", texto: "0, 1, 2" },
              ]
        }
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

function Bits() {
  let raiz: HTMLDivElement | undefined;
  usarSinPasos(() => raiz);
  const ancho = usarAncho(() => raiz);
  const [n, setN] = createSignal(8);
  const [leidos, setLeidos] = createSignal<readonly number[]>([]);
  const [final, setFinal] = createSignal<ReturnType<typeof leerBits>>();
  const [hay, setHay] = createSignal(false);
  const [error, setError] = createSignal("");
  usarJuego(() => raiz);

  const empezar = (nuevo: number) => {
    setN(nuevo);
    setLeidos([]);
    setFinal(undefined);
  };
  const leer = (k: number) => {
    if (final() || leidos().includes(k)) return;
    setLeidos([...leidos(), k]);
  };
  const responder = (dices: boolean) => {
    setHay(dices);
    setFinal(leerBits(n(), leidos(), dices));
  };
  const enviar = (texto: string) => {
    const l = leerCuantos(texto, 2, 32);
    if (!l.ok) return setError(l.error);
    setError("");
    empezar(l.valores[0]!);
  };
  const relato = () => {
    const f = final();
    if (!f)
      return `¿Hay algún 1? Solo hay dos respuestas posibles: contar pide ${minimoPreguntas(2, 2)} lectura. Toca posiciones para leerlas y responde cuando quieras.`;
    if (f.acierta)
      return `Bien: leíste las ${n()} posiciones y es la única forma de estar seguro.`;
    return hay()
      ? `Dijiste que hay un 1, pero la entrada es todo ceros: ${f.sinLeer} sin leer también valían 0.`
      : `Dijiste que no hay, y en una posición sin leer había un 1. Te quedaban ${f.sinLeer} sin leer.`;
  };
  const celdas = (): Celda[] =>
    Array.from({ length: n() }, (_, k) => {
      const f = final();
      const leida = leidos().includes(k);
      return {
        texto: f ? String(f.entrada[k]) : leida ? "0" : "?",
        viva: !leida,
        rival: f?.entrada[k] === 1,
        aria: `Leer la posición ${k}`,
        alTocar: () => leer(k),
      };
    });
  const lineas = () =>
    BITS.map((texto, k) => ({
      texto,
      activa: final() ? k >= 4 : k === 2 && leidos().length > 0,
    }));

  return (
    <div ref={raiz} class={RAIZ}>
      <div class="flex flex-wrap items-stretch gap-2">
        <Dato nombre="Lecturas" valor={String(leidos().length)} />
        <Dato nombre="Sin leer" valor={String(n() - leidos().length)} />
        <Dato nombre="Contar dice" valor={String(minimoPreguntas(2, 2))} />
        <Dato nombre="Hacen falta" valor={String(n())} activa />
      </div>
      <Rejilla
        W={ancho() - 40}
        celdas={celdas()}
        aria={`${n()} bits. Leídos ${leidos().length}.`}
      />
      <div class="flex flex-wrap gap-2">
        <button
          type="button"
          class={BOTON}
          disabled={Boolean(final())}
          onClick={() => responder(true)}
        >
          Hay un 1
        </button>
        <button
          type="button"
          class={BOTON}
          disabled={Boolean(final())}
          onClick={() => responder(false)}
        >
          No hay ninguno
        </button>
        <button
          type="button"
          class={final() ? PRINCIPAL : BOTON}
          onClick={() => empezar(n())}
        >
          Otra partida
        </button>
      </div>
      <CampoDatos
        etiqueta="Bits, de 2 a 32"
        inicial="8"
        accion="Jugar"
        error={error}
        alEnviar={enviar}
        ejemplos={[{ nombre: "16", texto: "16" }]}
      />
      <Lateral ancla={() => raiz} codigo={lineas}>
        <Dicho texto={relato()} />
      </Lateral>
    </div>
  );
}

export default function EscenaAdivina(props: { capitulo: Capitulo }) {
  return (
    <Switch fallback={<Recorrido capitulo={props.capitulo} />}>
      <Match when={props.capitulo === "jugar"}>
        <Juego />
      </Match>
      <Match when={props.capitulo === "bits"}>
        <Bits />
      </Match>
    </Switch>
  );
}
