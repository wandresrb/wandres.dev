/** @jsxImportSource @solidjs/web */
import { For, Show, createMemo, createSignal, flush } from "solid-js";
import {
  COSTOS,
  costoDe,
  desglose,
  leerCertificado,
  leerMatriz,
  trazarAsignar,
  trazarComprobar,
  trazarTodas,
  type Matriz,
} from "@lib/study/escenas/programacion-lineal-dual";
import { Lateral } from "./comun";
import { CampoDatos, Dato, Relato, usarAncho, usarPasos } from "./alg-pasos";
import { Nota, RAIZ } from "./region-partes";

export type Capitulo = "asignar" | "comprobar" | "todas";

const U = [1, 0, 0];
const V = [2, 0, 2];
const ASIGNADA = [1, 0, 2];
const N = 3;

const CELDA_MAX = 92;
const ALTO_CELDA = 62;
const IZQ = 76;
const ARR = 42;

interface MarcaCelda {
  nota?: string | undefined;
  dorada: boolean;
  foco: boolean;
  signo?: "bien" | "mal" | undefined;
}

function Tabla(props: {
  matriz: () => Matriz;
  marca: (i: number, j: number) => MarcaCelda;
  fila: (i: number) => string;
  columna: (j: number) => string;
  alTocar?: ((i: number, j: number) => void) | undefined;
  descripcion: () => string;
}) {
  let caja: HTMLDivElement | undefined;
  const ancho = usarAncho(() => caja, 640);
  const celda = () => Math.min(CELDA_MAX, (ancho() - IZQ - 4) / N);
  const x0 = () => Math.max(IZQ, (ancho() - celda() * N + IZQ) / 2);
  const alto = ARR + ALTO_CELDA * N + 6;
  const indices = [0, 1, 2];
  return (
    <div ref={caja} class="min-w-0 w-full">
      <svg
        role="group"
        aria-label={props.descripcion()}
        viewBox={`0 0 ${ancho()} ${alto}`}
        class="block h-auto w-full text-foreground"
      >
        <For each={indices} keyed={false}>
          {(j) => (
            <text
              x={x0() + (j() + 0.5) * celda()}
              y={ARR - 12}
              text-anchor="middle"
              class="fill-muted-foreground font-mono text-[12px]"
            >
              {props.columna(j())}
            </text>
          )}
        </For>
        <For each={indices} keyed={false}>
          {(i) => (
            <>
              <text
                x={x0() - 8}
                y={ARR + (i() + 0.5) * ALTO_CELDA + 4}
                text-anchor="end"
                class="fill-muted-foreground font-mono text-[12px]"
              >
                {props.fila(i())}
              </text>
              <For each={indices} keyed={false}>
                {(j) => {
                  const m = () => props.marca(i(), j());
                  const X = () => x0() + j() * celda() + 3;
                  const Y = () => ARR + i() * ALTO_CELDA + 3;
                  const W = () => celda() - 6;
                  const H = ALTO_CELDA - 6;
                  const costo = () => props.matriz()[i()]![j()]!;
                  return (
                    <g
                      {...(props.alTocar
                        ? {
                            role: "button",
                            tabindex: 0,
                            "aria-label": `Dar al trabajador ${i()} la tarea ${j()}, de costo ${costo()}`,
                            "aria-pressed": m().dorada ? "true" : "false",
                            onClick: () => props.alTocar?.(i(), j()),
                            onKeyDown: (e: KeyboardEvent) => {
                              if (e.key === "Enter" || e.key === " ") {
                                e.preventDefault();
                                props.alTocar?.(i(), j());
                              }
                            },
                          }
                        : {})}
                      class={props.alTocar ? "cursor-pointer focus-ring" : ""}
                    >
                      <rect
                        x={X()}
                        y={Y()}
                        width={W()}
                        height={H}
                        rx="10"
                        stroke-width={m().foco ? 3 : 1.5}
                        data-foco={m().dorada ? "" : undefined}
                        class={
                          m().foco
                            ? "escena-cubeta stroke-foreground transition-colors duration-200"
                            : "escena-cubeta transition-colors duration-200"
                        }
                      />
                      <text
                        x={X() + W() / 2}
                        y={Y() + (m().nota ? H / 2 - 7 : H / 2)}
                        text-anchor="middle"
                        dominant-baseline="central"
                        class="fill-current font-mono text-[18px] font-semibold"
                      >
                        {costo()}
                      </text>
                      <Show when={m().nota}>
                        <text
                          x={X() + W() / 2}
                          y={Y() + H - 11}
                          text-anchor="middle"
                          class="fill-muted-foreground font-mono text-[12px]"
                        >
                          {m().nota}
                        </text>
                      </Show>
                      <Show when={m().signo}>
                        <text
                          x={X() + W() - 8}
                          y={Y() + 16}
                          text-anchor="end"
                          class={
                            m().signo === "mal"
                              ? "fill-destructive font-mono text-[15px] font-semibold"
                              : "fill-muted-foreground font-mono text-[14px]"
                          }
                        >
                          {m().signo === "mal" ? "✕" : "✓"}
                        </text>
                      </Show>
                    </g>
                  );
                }}
              </For>
            </>
          )}
        </For>
      </svg>
    </div>
  );
}

const CODIGO_ASIGNAR = [
  "función por_fuerza(costo):",
  "    mejor ← nada",
  "    para cada asignación a:",
  "        si costo de a < mejor:",
  "            mejor ← costo de a",
  "    devolver mejor",
];

function CapAsignar() {
  let raiz: HTMLDivElement | undefined;
  const [matriz, setMatriz] = createSignal<Matriz>(COSTOS);
  const [error, setError] = createSignal("");
  const r = usarPasos(
    () => raiz,
    () => trazarAsignar(COSTOS),
  );
  const paso = r.paso;
  const oculto = () => Boolean(r.espera());
  const enviar = (texto: string) => {
    const l = leerMatriz(texto);
    if (!l.ok) return setError(l.error);
    setError("");
    setMatriz(l.matriz);
    r.cargar(trazarAsignar(l.matriz));
  };
  return (
    <div ref={raiz} onKeyDown={r.teclas} class={RAIZ}>
      <div class="flex flex-wrap items-stretch gap-2">
        <Dato
          nombre="Probadas"
          valor={`${paso().probadas} de ${paso().total}`}
        />
        <Dato
          nombre="Esta cuesta"
          valor={oculto() ? "?" : String(paso().costo)}
        />
        <Dato
          nombre="La mejor"
          valor={oculto() ? "?" : String(paso().mejor)}
          activa={paso().fase === "mejora"}
        />
      </div>
      <Tabla
        matriz={matriz}
        fila={(i) => `trab. ${i}`}
        columna={(j) => `tarea ${j}`}
        marca={(i, j) => ({ dorada: paso().perm[i] === j, foco: false })}
        descripcion={() =>
          `Tabla de costos. La asignación marcada da a cada trabajador las tareas ${paso().perm.join(", ")}.`
        }
      />
      <CampoDatos
        etiqueta="Tus costos, tres filas separadas por punto y coma"
        inicial="4 1 3; 2 0 5; 3 2 2"
        accion="Probar todas"
        error={error}
        alEnviar={enviar}
        ejemplos={[
          { nombre: "Todo igual", texto: "2 2 2; 2 2 2; 2 2 2" },
          { nombre: "Diagonal barata", texto: "1 9 9; 9 1 9; 9 9 1" },
        ]}
      />
      <Lateral
        ancla={() => raiz}
        codigo={() =>
          CODIGO_ASIGNAR.map((texto, k) => ({
            texto,
            activa:
              !oculto() &&
              ((paso().fase === "prueba" && (k === 2 || k === 3)) ||
                (paso().fase === "mejora" && k === 4) ||
                (paso().fase === "fin" && k === 5)),
          }))
        }
      >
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

const CODIGO_COMPROBAR = [
  "función certifica(costo, a, u, v):",
  "    para cada celda (i, j):",
  "        si u[i] + v[j] > costo[i][j]:",
  "            devolver no",
  "    devolver suma(u) + suma(v) = costo de a",
];

function CapComprobar() {
  let raiz: HTMLDivElement | undefined;
  const [perm, setPerm] = createSignal<readonly number[]>(ASIGNADA);
  const [u, setU] = createSignal<readonly number[]>(U);
  const [v, setV] = createSignal<readonly number[]>(V);
  const [error, setError] = createSignal("");
  const r = usarPasos(
    () => raiz,
    () => trazarComprobar(COSTOS, ASIGNADA, U, V),
  );
  const paso = r.paso;
  const oculto = () => Boolean(r.espera());
  const correr = () => r.cargar(trazarComprobar(COSTOS, perm(), u(), v()));
  const enviar = (texto: string) => {
    const l = leerCertificado(texto);
    if (!l.ok) return setError(l.error);
    setError("");
    setU(l.u);
    setV(l.v);
    flush();
    correr();
  };
  const asignar = (i: number, j: number) => {
    const p = [...perm()];
    const otro = p.indexOf(j);
    p[otro] = p[i]!;
    p[i] = j;
    setPerm(p);
    flush();
    correr();
  };
  const vista = createMemo(() => {
    const p = paso();
    if (!p.celda) return p.fase === "inicio" ? -1 : N * N;
    return p.celda[0] * N + p.celda[1];
  });
  const marca = (i: number, j: number): MarcaCelda => {
    const k = i * N + j;
    const s = u()[i]! + v()[j]!;
    const mirada = k <= vista();
    const roto = paso().fase === "roto" && k === vista();
    return {
      dorada: perm()[i] === j,
      foco: k === vista(),
      nota: mirada ? `${s} ≤ ${COSTOS[i]![j]}` : undefined,
      signo: !mirada ? undefined : roto ? "mal" : "bien",
    };
  };
  const hasta = () => paso().fase === "fin" || paso().fase === "suma";
  const veredicto = () => {
    const w = paso().veredicto;
    if (w === "certifica") return "Demostrado";
    if (w === "flojo") return "Sin probar";
    if (w === "invalido") return "No vale";
    return "—";
  };
  return (
    <div ref={raiz} onKeyDown={r.teclas} class={RAIZ}>
      <div class="flex flex-wrap items-stretch gap-2">
        <Dato nombre="Comparadas" valor={`${paso().comparadas} de 9`} />
        <Dato
          nombre="Suma de u y v"
          valor={hasta() ? String(paso().suma) : "?"}
          activa={hasta()}
        />
        <Dato nombre="Esta asignación" valor={String(paso().costo)} />
        <Dato nombre="Resultado" valor={oculto() ? "?" : veredicto()} />
      </div>
      <Tabla
        matriz={() => COSTOS}
        fila={(i) => `u[${i}] = ${u()[i]}`}
        columna={(j) => `v[${j}] = ${v()[j]}`}
        marca={marca}
        alTocar={asignar}
        descripcion={() =>
          `Tabla de costos con u y v. La asignación marcada cuesta ${costoDe(COSTOS, perm())}. Toca una celda para cambiarla.`
        }
      />
      <Nota>Toca una celda para cambiar la asignación dorada.</Nota>
      <CampoDatos
        etiqueta="Tus u; tus v"
        inicial="1 0 0; 2 0 2"
        accion="Comprobar"
        error={error}
        alEnviar={enviar}
        ejemplos={[
          { nombre: "Se pasa", texto: "2 0 0; 2 0 2" },
          { nombre: "Se queda corto", texto: "0 0 0; 2 0 2" },
          { nombre: "Otro exacto", texto: "0 -1 0; 3 1 2" },
        ]}
      />
      <Lateral
        ancla={() => raiz}
        codigo={() => {
          const f = paso().fase;
          return CODIGO_COMPROBAR.map((texto, k) => ({
            texto,
            activa:
              !oculto() &&
              ((f === "celda" && (k === 1 || k === 2)) ||
                (f === "roto" && k === 3) ||
                ((f === "suma" || f === "fin") && k === 4)),
          }));
        }}
      >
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

function Barras(props: {
  todas: () => readonly (readonly number[])[];
  hechas: () => number;
  actual: () => readonly number[];
}) {
  let caja: HTMLDivElement | undefined;
  const ancho = usarAncho(() => caja, 640);
  const FILA = 28;
  const IZQUIERDA = 56;
  const DERECHA = 26;
  const alto = () => FILA * props.todas().length + 24;
  const costes = () => props.todas().map((p) => costoDe(COSTOS, p));
  const max = () => Math.max(1, ...costes());
  const X = (v: number) =>
    IZQUIERDA + (v / max()) * (ancho() - IZQUIERDA - DERECHA);
  const base = desglose(COSTOS, U, V, ASIGNADA).base;
  return (
    <div ref={caja} class="min-w-0 w-full">
      <svg
        role="img"
        aria-label={`Barras de las ${props.todas().length} asignaciones. Ninguna baja de ${base}.`}
        viewBox={`0 0 ${ancho()} ${alto()}`}
        class="block h-auto w-full text-foreground"
      >
        <text
          x={X(base)}
          y={12}
          text-anchor="middle"
          class="fill-foreground font-mono text-[12px] font-semibold"
        >
          base {base}
        </text>
        <For each={props.todas()} keyed={false}>
          {(p, k) => {
            const y = 20 + k * FILA;
            const visible = () => k < props.hechas();
            const es = () => p().join() === props.actual().join();
            return (
              <g>
                <text
                  x={IZQUIERDA - 8}
                  y={y + 16}
                  text-anchor="end"
                  class={
                    es()
                      ? "fill-foreground font-mono text-[12px] font-semibold"
                      : "fill-muted-foreground font-mono text-[12px]"
                  }
                >
                  {p().join(" ")}
                </text>
                <Show when={visible()}>
                  <rect
                    x={IZQUIERDA}
                    y={y + 4}
                    width={X(base) - IZQUIERDA}
                    height={18}
                    class="fill-gold"
                  />
                  <rect
                    x={X(base)}
                    y={y + 4}
                    width={Math.max(0, X(costes()[k]!) - X(base))}
                    height={18}
                    class="fill-foreground/35"
                  />
                  <text
                    x={X(costes()[k]!) + 6}
                    y={y + 18}
                    class="fill-foreground font-mono text-[13px] font-semibold"
                  >
                    {costes()[k]}
                  </text>
                </Show>
              </g>
            );
          }}
        </For>
        <line
          x1={X(base)}
          x2={X(base)}
          y1={18}
          y2={alto() - 2}
          stroke-width="1.5"
          stroke-dasharray="4 3"
          class="stroke-foreground"
        />
      </svg>
    </div>
  );
}

function CapTodas() {
  let raiz: HTMLDivElement | undefined;
  const r = usarPasos(
    () => raiz,
    () => trazarTodas(COSTOS, U, V),
  );
  const paso = r.paso;
  const d = () => desglose(COSTOS, U, V, paso().perm);
  const marca = (i: number, j: number): MarcaCelda => {
    const dorada = paso().fase !== "inicio" && paso().perm[i] === j;
    return {
      dorada,
      foco: false,
      nota: dorada
        ? `sobra ${d().excesos[i]}`
        : `${U[i]! + V[j]!} + ${COSTOS[i]![j]! - U[i]! - V[j]!}`,
    };
  };
  return (
    <div ref={raiz} onKeyDown={r.teclas} class={RAIZ}>
      <div class="flex flex-wrap items-stretch gap-2">
        <Dato nombre="Base: suma de u y v" valor={String(d().base)} activa />
        <Dato
          nombre="Sobra"
          valor={
            paso().fase === "inicio"
              ? "—"
              : String(d().excesos.reduce((s, e) => s + e, 0))
          }
        />
        <Dato
          nombre="Asignaciones"
          valor={`${paso().hechas} de ${paso().todas.length}`}
        />
      </div>
      <div class="flex flex-wrap gap-4">
        <div class="min-w-[280px] flex-1">
          <Tabla
            matriz={() => COSTOS}
            fila={(i) => `u[${i}] = ${U[i]}`}
            columna={(j) => `v[${j}] = ${V[j]}`}
            marca={marca}
            descripcion={() =>
              `Tabla de costos partida en la base y lo que sobra. Asignación ${paso().perm.join(", ")}.`
            }
          />
        </div>
        <div class="min-w-[280px] flex-1">
          <Barras
            todas={() => paso().todas}
            hechas={() => paso().hechas}
            actual={() => paso().perm}
          />
        </div>
      </div>
      <Nota>
        Cada barra lleva a su izquierda la tarea de los trabajadores 0, 1 y 2.
      </Nota>
      <Lateral
        ancla={() => raiz}
        codigo={() => [
          { texto: "para cada asignación a:", activa: paso().fase === "una" },
          { texto: "    costo de a", activa: false },
          {
            texto: "      = suma de (u[i] + v[a[i]] + sobra)",
            activa: paso().fase === "una",
          },
          {
            texto: "      = suma(u) + suma(v) + lo que sobra",
            activa: paso().fase === "una",
          },
          { texto: "      ≥ suma(u) + suma(v)", activa: paso().fase === "fin" },
        ]}
      >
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

const CAPITULOS = {
  asignar: CapAsignar,
  comprobar: CapComprobar,
  todas: CapTodas,
};

export default function EscenaAsignacion(props: { capitulo: Capitulo }) {
  const Cap = CAPITULOS[props.capitulo];
  return <Cap />;
}
