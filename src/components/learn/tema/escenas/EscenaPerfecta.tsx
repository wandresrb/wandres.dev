/** @jsxImportSource @solidjs/web */
import { For, Show, createMemo, createSignal, flush } from "solid-js";
import {
  CLAVES_PERFECTA,
  P_PERFECTA,
  construirTabla,
  leerClaves,
  sacarDeSemilla,
  trazarBuscar,
  trazarConstruir,
  trazarCuadrado,
  trazarIdentidad,
  trazarInsertar,
  type FilaPerfecta,
  type PasoCuadrado,
  type PasoPerfecta,
  type Sacar,
  type TablaPerfecta,
} from "@lib/study/escenas/hashing-universal";
import { Lateral } from "./comun";
import { numeroAlAzar } from "@lib/azar";
import {
  CampoDatos,
  Dato,
  Relato,
  Vuelo,
  usarAncho,
  usarPasos,
} from "./alg-pasos";

export type Capitulo =
  "cuadrado" | "construir" | "cuenta" | "buscar" | "insertar";

const CODIGOS: Record<PasoPerfecta["codigo"], string[]> = {
  construir: [
    "función construir(claves):",
    "    n ← longitud(claves)",
    "    repetir:",
    "        sortear (a, b) del primer nivel",
    "        repartir claves en n posiciones",
    "    hasta que la suma de nᵢ² sea ≤ 4n",
    "    para cada posición i con nᵢ > 0:",
    "        repetir:",
    "            sortear (aᵢ, bᵢ)",
    "            colocar las claves de i en nᵢ² celdas",
    "        hasta que no haya colisiones",
  ],
  esta: [
    "función esta(x):",
    "    i ← primer nivel de x",
    "    si la posición i está vacía: devolver falso",
    "    j ← segundo nivel de x en i",
    "    devolver segundo[i][j] = x",
  ],
  insertar: [
    "función agregar(x):",
    "    i ← primer nivel de x",
    "    si i está vacía: crear una tabla de 1 celda",
    "    si la celda de x en i está libre: guardar x",
    "    si no: rehacer i con (nᵢ + 1)² celdas",
    "    si la suma pasa de 4n: reconstruir todo",
  ],
  suma: [
    "suma de nᵢ² = n + 2 × (pares que chocan)",
    "E[pares que chocan] < n / 2",
    "E[suma de nᵢ²] < n + 2 × n/2 = 2n",
  ],
};

const PRIMER_INTENTO = [
  "m ← n²",
  "repetir:",
  "    sortear (a, b) y repartir las claves en m celdas",
  "hasta que no haya colisiones",
];

const GUION = [
  [3, 2],
  [1, 0],
] as const;

const CELDA = 28;
const IZQUIERDA = 36;
const MIN_FILA = 30;
const FICHA = 24;
const SEMILLA = 9;

const azar = () => numeroAlAzar(1e9);
const esEjemplo = (claves: readonly number[]) =>
  claves.join() === CLAVES_PERFECTA.join();
const sacador = (claves: readonly number[], semilla: number): Sacar =>
  sacarDeSemilla(semilla, P_PERFECTA, esEjemplo(claves) ? GUION : []);

const ejemplo = (): TablaPerfecta =>
  construirTabla(
    CLAVES_PERFECTA,
    P_PERFECTA,
    sacador(CLAVES_PERFECTA, SEMILLA),
  );

const ladoDe = (f: FilaPerfecta) =>
  f.celdas || f.cuadro ? Math.max(1, f.claves.length) : 1;
const altoDe = (f: FilaPerfecta) => Math.max(MIN_FILA, ladoDe(f) * CELDA + 4);

function trazar(c: Exclude<Capitulo, "cuadrado">): PasoPerfecta[] {
  if (c === "construir")
    return trazarConstruir(
      CLAVES_PERFECTA,
      P_PERFECTA,
      sacador(CLAVES_PERFECTA, SEMILLA),
    );
  const t = ejemplo();
  if (c === "cuenta") return trazarIdentidad(t);
  if (c === "buscar") return trazarBuscar(t, 14, true);
  return trazarInsertar(t, 32);
}

function Niveles(props: { capitulo: Exclude<Capitulo, "cuadrado"> }) {
  let raiz: HTMLDivElement | undefined;
  const c = props.capitulo;
  const r = usarPasos<PasoPerfecta>(
    () => raiz,
    () => trazar(c),
  );
  const ancho = usarAncho(() => raiz);
  const [error, setError] = createSignal("");
  const paso = r.paso;
  const lienzo = () => ancho() - 40;

  const altos = createMemo(() => {
    const mapa = new Map<number, number>();
    for (const p of r.pasos())
      for (const f of p.filas)
        mapa.set(f.i, Math.max(mapa.get(f.i) ?? 0, altoDe(f)));
    return mapa;
  });
  const yDe = createMemo(() => {
    const mapa = new Map<number, number>();
    let y = 2;
    for (const [i, a] of altos()) {
      mapa.set(i, y);
      y += a + 2;
    }
    return mapa;
  });
  const alto = () => [...altos().values()].reduce((s, a) => s + a + 2, 2);

  const todas = createMemo(() => {
    const vistas = new Set<number>();
    for (const p of r.pasos())
      for (const f of p.filas) for (const k of f.claves) vistas.add(k);
    return [...vistas];
  });

  const lugares = createMemo(() => {
    const mapa = new Map<number, { x: number; y: number }>();
    for (const f of paso().filas) {
      const y0 = yDe().get(f.i)!;
      f.claves.forEach((k, n) => {
        if (f.celdas) {
          const lado = ladoDe(f);
          const j = f.celdas.indexOf(k);
          mapa.set(k, {
            x: IZQUIERDA + (j % lado) * CELDA + 2,
            y: y0 + Math.floor(j / lado) * CELDA + 4,
          });
        } else if (f.cuadro) {
          mapa.set(k, {
            x: IZQUIERDA + n * CELDA + 2,
            y: y0 + n * CELDA + 4,
          });
        } else {
          mapa.set(k, { x: IZQUIERDA + n * (FICHA + 4), y: y0 + 3 });
        }
      });
    }
    return mapa;
  });

  const enviarClaves = (t: string) => {
    const l = leerClaves(t, P_PERFECTA - 1, 8, 3);
    if (!l.ok) return setError(l.error);
    setError("");
    const claves = l.valores;
    const semilla = esEjemplo(claves) ? SEMILLA : azar();
    if (c === "construir")
      r.cargar(trazarConstruir(claves, P_PERFECTA, sacador(claves, semilla)));
    else
      r.cargar(
        trazarIdentidad(
          construirTabla(claves, P_PERFECTA, sacador(claves, semilla)),
        ),
      );
  };
  const enviarClave = (t: string) => {
    const l = leerClaves(t, P_PERFECTA - 1, 1, 1);
    if (!l.ok)
      return setError(`Escribe una sola clave, de 0 a ${P_PERFECTA - 1}.`);
    setError("");
    const x = l.valores[0]!;
    const t2 = ejemplo();
    r.cargar(c === "buscar" ? trazarBuscar(t2, x) : trazarInsertar(t2, x));
  };

  const lineas = () =>
    CODIGOS[paso().codigo].map((texto, k) => ({
      texto,
      activa: !r.espera() && paso().lineas.includes(k),
    }));
  const fila = (k: number) => paso().filas.find((f) => f.claves.includes(k));
  const nombreFuncion = (f: FilaPerfecta) =>
    f.f && f.claves.length > 1 && f.nueva === undefined
      ? `a ${f.f.a}, b ${f.f.b}`
      : "";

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
              valor={d().oculto && r.espera() ? "·" : d().valor}
              activa={d().activa}
            />
          )}
        </For>
      </div>

      <svg
        role="img"
        aria-label={`Primer nivel de ${paso().filas.length} posiciones. ${paso()
          .filas.filter((f) => f.claves.length)
          .map((f) => `Posición ${f.i}: ${f.claves.join(", ")}.`)
          .join(" ")}`}
        viewBox={`0 0 ${lienzo()} ${alto()}`}
        class="h-auto w-full text-foreground"
      >
        <For keyed={false} each={paso().filas}>
          {(f) => {
            const y0 = () => yDe().get(f().i) ?? 0;
            const lado = () => ladoDe(f());
            const conCuadro = () => Boolean(f().celdas || f().cuadro);
            return (
              <g>
                <rect
                  x={0}
                  y={y0()}
                  width={28}
                  height={altos().get(f().i) ?? MIN_FILA}
                  rx="8"
                  stroke-width="1.5"
                  data-foco={paso().foco === f().i ? "" : undefined}
                  class="escena-cubeta transition-colors duration-200"
                />
                <text
                  x={14}
                  y={y0() + 20}
                  text-anchor="middle"
                  class="fill-muted-foreground font-mono text-[14px] font-semibold"
                >
                  {f().i}
                </text>
                <Show
                  when={f().claves.length || f().nueva !== undefined}
                  fallback={
                    <text
                      x={IZQUIERDA}
                      y={y0() + 20}
                      class="fill-muted-foreground text-[13px]"
                    >
                      vacía
                    </text>
                  }
                >
                  <Show when={conCuadro()}>
                    <For
                      keyed={false}
                      each={Array.from({ length: lado() * lado() })}
                    >
                      {(_, j) => {
                        const col = () => j % lado();
                        const hilera = () => Math.floor(j / lado());
                        const par = () =>
                          Boolean(f().cuadro) && col() !== hilera();
                        return (
                          <g>
                            <rect
                              x={IZQUIERDA + col() * CELDA}
                              y={y0() + 2 + hilera() * CELDA}
                              width={CELDA}
                              height={CELDA}
                              rx="4"
                              stroke-width="1"
                              data-foco={
                                paso().foco === f().i && paso().celda === j
                                  ? ""
                                  : undefined
                              }
                              class="escena-cubeta transition-colors duration-200"
                            />
                            <Show when={par()}>
                              <circle
                                cx={IZQUIERDA + col() * CELDA + CELDA / 2}
                                cy={y0() + 2 + hilera() * CELDA + CELDA / 2}
                                r="5"
                                class="fill-gold"
                              />
                            </Show>
                          </g>
                        );
                      }}
                    </For>
                  </Show>
                  <text
                    x={IZQUIERDA + lado() * CELDA + 8}
                    y={y0() + 20}
                    class="fill-muted-foreground font-mono text-[12px]"
                  >
                    {nombreFuncion(f())}
                  </text>
                  <Show when={f().nueva !== undefined}>
                    <g>
                      <rect
                        x={
                          IZQUIERDA +
                          (conCuadro()
                            ? lado() * CELDA + 8
                            : f().claves.length * (FICHA + 4))
                        }
                        y={y0() + 3}
                        width={FICHA}
                        height={FICHA}
                        rx="6"
                        stroke-width="1.5"
                        stroke-dasharray="4 3"
                        class="fill-destructive/15 stroke-destructive"
                      />
                      <text
                        x={
                          IZQUIERDA +
                          (conCuadro()
                            ? lado() * CELDA + 8
                            : f().claves.length * (FICHA + 4)) +
                          FICHA / 2
                        }
                        y={y0() + 20}
                        text-anchor="middle"
                        class="fill-current font-mono text-[13px] font-semibold"
                      >
                        {f().nueva}
                      </text>
                    </g>
                  </Show>
                </Show>
              </g>
            );
          }}
        </For>
        <For each={todas()}>
          {(k) => {
            const lugar = () => lugares().get(k);
            return (
              <Vuelo
                x={() => lugar()?.x ?? IZQUIERDA}
                y={() => lugar()?.y ?? 3}
                class={[
                  "transition-opacity duration-200",
                  lugar() ? "opacity-100" : "opacity-0",
                ]}
              >
                <rect
                  width={FICHA}
                  height={FICHA}
                  rx="6"
                  stroke-width="1.5"
                  class={
                    paso().foco !== undefined && paso().foco === fila(k)?.i
                      ? "fill-gold/25 stroke-gold transition-colors duration-200"
                      : "fill-card stroke-border transition-colors duration-200"
                  }
                />
                <text
                  x={FICHA / 2}
                  y={17}
                  text-anchor="middle"
                  class="fill-current font-mono text-[13px] font-semibold"
                >
                  {k}
                </text>
              </Vuelo>
            );
          }}
        </For>
      </svg>

      <Show
        when={c === "construir" || c === "cuenta"}
        fallback={
          <CampoDatos
            etiqueta={
              c === "buscar"
                ? "Clave a buscar, de 0 a 46"
                : "Clave nueva, de 0 a 46"
            }
            inicial={c === "buscar" ? "14" : "32"}
            accion={c === "buscar" ? "Buscar" : "Agregar"}
            error={error}
            alEnviar={enviarClave}
            ejemplos={
              c === "buscar"
                ? [
                    { nombre: "14", texto: "14" },
                    { nombre: "33", texto: "33" },
                    { nombre: "32", texto: "32" },
                  ]
                : [
                    { nombre: "32", texto: "32" },
                    { nombre: "19", texto: "19" },
                    { nombre: "33", texto: "33" },
                  ]
            }
          />
        }
      >
        <CampoDatos
          etiqueta="Tus claves, de 0 a 46"
          inicial={CLAVES_PERFECTA.join(", ")}
          accion="Construir"
          error={error}
          alEnviar={enviarClaves}
          ejemplos={[
            { nombre: "El ejemplo", texto: CLAVES_PERFECTA.join(", ") },
            {
              nombre: "Malas para x mod 8",
              texto: "0, 8, 16, 24, 32, 40, 1, 2",
            },
          ]}
        />
      </Show>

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

const MAX_CELDA = 44;

function PrimerIntento() {
  let raiz: HTMLDivElement | undefined;
  let claves: readonly number[] = CLAVES_PERFECTA;
  const r = usarPasos<PasoCuadrado>(
    () => raiz,
    () =>
      trazarCuadrado(
        CLAVES_PERFECTA,
        P_PERFECTA,
        false,
        sacarDeSemilla(5, P_PERFECTA),
      ),
  );
  const ancho = usarAncho(() => raiz);
  const [error, setError] = createSignal("");
  const [lineal, setLineal] = createSignal(false);
  const paso = r.paso;
  const lienzo = () => ancho() - 40;
  const n = () => Math.round(Math.sqrt(paso().m));
  const cols = () => (lineal() ? paso().m : n());
  const hileras = () => (lineal() ? 1 : n());
  const celda = () => Math.min(MAX_CELDA, Math.floor(lienzo() / cols()));
  const x0 = () => (lienzo() - cols() * celda()) / 2;
  const alto = () => hileras() * celda() + 4;

  const correr = (semilla: number) =>
    r.cargar(
      trazarCuadrado(
        claves,
        P_PERFECTA,
        lineal(),
        sacarDeSemilla(semilla, P_PERFECTA),
      ),
    );
  const enviar = (t: string) => {
    const l = leerClaves(t, P_PERFECTA - 1, 8, 3);
    if (!l.ok) return setError(l.error);
    setError("");
    claves = l.valores;
    correr(azar());
  };
  const lineas = () =>
    PRIMER_INTENTO.map((texto, k) => ({
      texto: k === 0 && lineal() ? "m ← n  # el error" : texto,
      activa: !r.espera() && paso().lineas.includes(k),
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
        aria-label={`Tabla de ${paso().m} celdas. ${paso().choques} pares de claves chocan.`}
        viewBox={`0 0 ${lienzo()} ${alto()}`}
        class="h-auto w-full text-foreground"
      >
        <For keyed={false} each={paso().cubetas}>
          {(q, j) => {
            const x = () => x0() + (j % cols()) * celda();
            const y = () => 2 + Math.floor(j / cols()) * celda();
            const juntas = () => q().length > 1;
            return (
              <g>
                <rect
                  x={x() + 1}
                  y={y() + 1}
                  width={celda() - 2}
                  height={celda() - 2}
                  rx="6"
                  stroke-width="1.5"
                  data-foco={q().length === 1 ? "" : undefined}
                  class={
                    juntas()
                      ? "fill-destructive/15 stroke-destructive transition-colors duration-200"
                      : "escena-cubeta transition-colors duration-200"
                  }
                />
                <text
                  x={x() + celda() / 2}
                  y={y() + celda() / 2 + 5}
                  text-anchor="middle"
                  class="fill-current font-mono text-[13px] font-semibold"
                >
                  {juntas() ? `×${q().length}` : (q()[0] ?? "")}
                </text>
              </g>
            );
          }}
        </For>
      </svg>

      <p class="m-0 type-caption text-muted-foreground">
        Cada casilla es una posición de la tabla. «×2» marca dos claves en la
        misma casilla.
      </p>

      <label class="flex min-h-11 items-center gap-2 type-caption">
        <input
          type="checkbox"
          checked={lineal()}
          onChange={(e) => {
            setLineal(e.currentTarget.checked);
            flush();
            correr(azar());
          }}
        />
        Usar solo n celdas (el error)
      </label>

      <CampoDatos
        etiqueta="Tus claves, de 0 a 46"
        inicial={CLAVES_PERFECTA.join(", ")}
        accion="Sortear"
        error={error}
        alEnviar={enviar}
        ejemplos={[
          { nombre: "Tres claves", texto: "4, 19, 33" },
          { nombre: "Cinco", texto: "2, 9, 15, 22, 28" },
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

export default function EscenaPerfecta(props: { capitulo: Capitulo }) {
  return (
    <Show
      when={props.capitulo !== "cuadrado" && props.capitulo}
      fallback={<PrimerIntento />}
    >
      {(c) => <Niveles capitulo={c()} />}
    </Show>
  );
}
