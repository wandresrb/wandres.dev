/** @jsxImportSource @solidjs/web */
import { For, Show, createMemo, createSignal } from "solid-js";
import { leerNumeros } from "@lib/study/escenas/alg-entrada";
import {
  conMiles,
  trazarContar,
  trazarHistoria,
  trazarListar,
  type Casilla,
  type PasoCuadricula,
  type PasoHistoria,
} from "@lib/study/escenas/elegir-la-estrategia";
import { Lateral } from "./comun";
import { CampoDatos, Dato, Relato, usarAncho, usarPasos } from "./alg-pasos";

export type Capitulo = "contar" | "listar" | "historia";

const CONTAR = [
  "para f desde n hasta 0:",
  "    para c desde n hasta 0:",
  "        desde[f][c] ← desde[f + 1][c] + desde[f][c + 1]",
  "devolver desde[0][0]",
];

const LISTAR = [
  "función listar(casilla, camino):",
  "    si casilla = esquina: escribir camino",
  "    si cabe a la derecha: listar(derecha, camino)",
  "    si cabe hacia abajo: listar(abajo, camino)",
];

const SIN_REPETIR = [
  "función caminos(casilla, pisadas):",
  "    si casilla = esquina: devolver 1",
  "    total ← 0",
  "    para cada vecina que no esté en pisadas:",
  "        total ← total + caminos(vecina, pisadas + vecina)",
  "    devolver total",
];

const TRAZO = (c: readonly Casilla[], lado: number, x0: number, y0: number) =>
  c
    .map(([f, k]) => `${x0 + k * lado + lado / 2},${y0 + f * lado + lado / 2}`)
    .join(" ");

function Cuadricula(props: { capitulo: "contar" | "listar"; inicial: number }) {
  let raiz: HTMLDivElement | undefined;
  const listar = props.capitulo === "listar";
  const trazar = (n: number) => (listar ? trazarListar(n) : trazarContar(n));
  const [error, setError] = createSignal("");
  const r = usarPasos<PasoCuadricula>(
    () => raiz,
    () => trazar(props.inicial),
  );
  const ancho = usarAncho(() => raiz);
  const paso = r.paso;
  const vista = createMemo(() =>
    r.espera() ? r.pasos()[r.i() - 1]!.tabla : paso().tabla,
  );
  const lienzo = () => ancho() - 40;
  const lado = () =>
    Math.min(56, Math.floor(Math.min(lienzo(), 480) / (paso().n + 1)));
  const total = () => lado() * (paso().n + 1);
  const x0 = () => (lienzo() - total()) / 2;
  const enviar = (texto: string) => {
    const l = leerNumeros(texto, {
      min: 1,
      max: 19,
      largoMin: 1,
      largoMax: 1,
    });
    if (!l.ok) return setError("Escribe un lado de 1 a 19.");
    setError("");
    r.cargar(trazar(l.valores[0]!));
  };
  const lineas = () =>
    (listar ? LISTAR : CONTAR).map((texto, k) => ({
      texto,
      activa:
        !r.espera() &&
        (listar
          ? k === 1
          : paso().fase === "fin"
            ? k === 3
            : paso().fase === "fila" && k === 2),
    }));

  return (
    <div
      ref={raiz}
      onKeyDown={r.teclas}
      class="escena vidrio not-prose flex flex-col gap-4 p-3 sm:p-5"
    >
      <div class="flex flex-wrap items-stretch gap-2">
        <Show
          when={listar}
          fallback={
            <>
              <Dato nombre="Celdas" valor={conMiles(paso().celdas)} />
              <Dato
                nombre="Caminos"
                valor={paso().fase === "fin" ? conMiles(paso().total) : "·"}
                activa={paso().fase === "fin"}
              />
            </>
          }
        >
          <Dato
            nombre="Escritos"
            valor={conMiles(paso().listados ?? 0)}
            activa
          />
          <Dato nombre="Por escribir" valor={conMiles(paso().total)} />
        </Show>
      </div>

      <svg
        role="img"
        aria-label={`Cuadrícula de ${paso().n + 1} por ${paso().n + 1} casillas. Desde la esquina hay ${conMiles(paso().total)} caminos.`}
        viewBox={`0 0 ${lienzo()} ${total() + 4}`}
        class="h-auto w-full text-foreground"
      >
        <For each={vista().flatMap((l, f) => l.map((v, c) => ({ v, f, c })))}>
          {(celda) => {
            const cabe = () =>
              celda.v !== undefined && String(celda.v).length * 8 + 6 <= lado();
            return (
              <g>
                <rect
                  x={x0() + celda.c * lado() + 1}
                  y={celda.f * lado() + 1}
                  width={lado() - 2}
                  height={lado() - 2}
                  rx={lado() > 20 ? 6 : 2}
                  stroke-width="1"
                  data-foco={
                    !r.espera() && paso().fila === celda.f ? "" : undefined
                  }
                  class={[
                    "escena-cubeta",
                    { "opacity-50": celda.v === undefined },
                  ]}
                />
                <Show when={cabe()}>
                  <text
                    x={x0() + celda.c * lado() + lado() / 2}
                    y={celda.f * lado() + lado() / 2}
                    text-anchor="middle"
                    dominant-baseline="central"
                    class="fill-current font-mono text-[13px]"
                  >
                    {celda.v}
                  </text>
                </Show>
              </g>
            );
          }}
        </For>
        <Show when={paso().camino}>
          <polyline
            points={TRAZO(paso().camino!, lado(), x0(), 0)}
            fill="none"
            stroke-width="3"
            stroke-linejoin="round"
            class="stroke-gold"
          />
        </Show>
      </svg>

      <CampoDatos
        etiqueta="Lado n: pasos a la derecha y hacia abajo"
        inicial={String(props.inicial)}
        accion="Calcular"
        error={error}
        alEnviar={enviar}
        ejemplos={[
          { nombre: "6", texto: "6" },
          { nombre: "12", texto: "12" },
          { nombre: "19", texto: "19" },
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

const ROTULO = 26;

function Rejilla(props: {
  n: () => number;
  lado: () => number;
  x0: () => number;
  camino: () => readonly Casilla[] | undefined;
  rotulo: () => string;
  dorado: boolean;
}) {
  const celdas = () =>
    Array.from({ length: (props.n() + 1) ** 2 }, (_, k) => [
      Math.floor(k / (props.n() + 1)),
      k % (props.n() + 1),
    ]);
  const pisada = (f: number, c: number) =>
    props.camino()?.some(([a, b]) => a === f && b === c) ?? false;
  const lleno = () => props.lado() * (props.n() + 1);
  return (
    <g>
      <text
        x={props.x0() + lleno() / 2}
        y={14}
        text-anchor="middle"
        class="fill-current text-[13px] font-semibold"
      >
        {props.rotulo()}
      </text>
      <For each={celdas()}>
        {([f, c]) => (
          <rect
            x={props.x0() + c! * props.lado() + 1}
            y={ROTULO + f! * props.lado() + 1}
            width={props.lado() - 2}
            height={props.lado() - 2}
            rx="5"
            stroke-width="1"
            data-foco={pisada(f!, c!) ? "" : undefined}
            class="escena-cubeta transition-colors duration-200"
          />
        )}
      </For>
      <Show when={props.camino()}>
        {(c) => (
          <>
            <polyline
              points={TRAZO(c(), props.lado(), props.x0(), ROTULO)}
              fill="none"
              stroke-width="3"
              stroke-linejoin="round"
              stroke-dasharray={props.dorado ? undefined : "6 4"}
              class={props.dorado ? "stroke-gold" : "stroke-foreground"}
            />
            <circle
              cx={props.x0() + c().at(-1)![1] * props.lado() + props.lado() / 2}
              cy={ROTULO + c().at(-1)![0] * props.lado() + props.lado() / 2}
              r="6"
              class={props.dorado ? "fill-gold" : "fill-foreground"}
            />
          </>
        )}
      </Show>
    </g>
  );
}

function Historias() {
  let raiz: HTMLDivElement | undefined;
  const [error, setError] = createSignal("");
  const r = usarPasos<PasoHistoria>(
    () => raiz,
    () => trazarHistoria(2),
  );
  const ancho = usarAncho(() => raiz);
  const paso = r.paso;
  const lienzo = () => ancho() - 40;
  const lado = () =>
    Math.min(52, Math.floor((lienzo() - 24) / 2 / (paso().n + 1)));
  const lleno = () => lado() * (paso().n + 1);
  const hueco = () => (lienzo() - 2 * lleno()) / 3;
  const quedan = (q: number | undefined) =>
    r.espera() || q === undefined ? "" : `: quedan ${q}`;
  const enviar = (texto: string) => {
    const l = leerNumeros(texto, {
      min: 2,
      max: 3,
      largoMin: 1,
      largoMax: 1,
    });
    if (!l.ok) return setError("Aquí el lado es 2 o 3.");
    setError("");
    r.cargar(trazarHistoria(l.valores[0]!));
  };
  const m = () => paso().medida;
  const lineas = () =>
    SIN_REPETIR.map((texto, k) => ({
      texto,
      activa: !r.espera() && (paso().fase === "cuenta" ? k === 3 : k === 0),
    }));

  return (
    <div
      ref={raiz}
      onKeyDown={r.teclas}
      class="escena vidrio not-prose flex flex-col gap-4 p-3 sm:p-5"
    >
      <div class="flex flex-wrap items-stretch gap-2">
        <Dato nombre="Casillas" valor={String((paso().n + 1) ** 2)} />
        <Dato
          nombre="Caminos"
          valor={m() ? conMiles(m()!.caminos) : "·"}
          activa={Boolean(m())}
        />
        <Dato nombre="Llamadas" valor={m() ? conMiles(m()!.llamadas) : "·"} />
        <Dato
          nombre="Estados distintos"
          valor={m() ? conMiles(m()!.estados) : "·"}
        />
      </div>

      <svg
        role="img"
        aria-label={`Dos caminos que llegan a la misma casilla. Al primero le quedan ${paso().quedanA ?? "?"} formas de terminar.${r.espera() ? "" : ` Al segundo, ${paso().quedanB ?? "?"}.`}`}
        viewBox={`0 0 ${lienzo()} ${ROTULO + lleno() + 4}`}
        class="h-auto w-full text-foreground"
      >
        <Rejilla
          n={() => paso().n}
          lado={lado}
          x0={hueco}
          camino={() => paso().a}
          rotulo={() => `Camino 1${quedan(paso().quedanA)}`}
          dorado
        />
        <Rejilla
          n={() => paso().n}
          lado={lado}
          x0={() => hueco() * 2 + lleno()}
          camino={() => paso().b}
          rotulo={() => `Camino 2${quedan(paso().quedanB)}`}
          dorado={false}
        />
      </svg>

      <p class="m-0 type-caption text-muted-foreground">
        El punto es la casilla donde está cada camino. Lo pintado son las
        casillas que ya pisó.
      </p>

      <CampoDatos
        etiqueta="Lado n: 2 o 3"
        inicial="2"
        accion="Explorar"
        error={error}
        alEnviar={enviar}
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

export default function EscenaHistoria(props: { capitulo: Capitulo }) {
  const c = props.capitulo;
  return (
    <>
      {c === "historia" ? (
        <Historias />
      ) : (
        <Cuadricula capitulo={c} inicial={c === "listar" ? 3 : 4} />
      )}
    </>
  );
}
