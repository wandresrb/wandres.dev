/** @jsxImportSource @solidjs/web */
import {
  For,
  Match,
  Show,
  Switch,
  createEffect,
  createSignal,
  flush,
  onSettled,
} from "solid-js";
import { leerNumeros } from "@lib/study/escenas/alg-entrada";
import { leerSemilla } from "@lib/study/escenas/aleatorizados";
import {
  A_EJEMPLO,
  B_EJEMPLO,
  C_EJEMPLO,
  conTrampa,
  leerMatrices,
  multiplicar,
  pasosCostoFreivalds,
  trazarDomino,
  trazarFijo,
  trazarRonda,
  trazarVectores,
  vectorTexto,
  type FaseFreivalds,
  type Matriz,
  type PasoFreivalds,
} from "@lib/study/escenas/freivalds";
import { DISCRETO, Lateral, reducido } from "./comun";
import {
  CampoDatos,
  Dato,
  Relato,
  Vuelo,
  usarAncho,
  usarPasos,
} from "./alg-pasos";
import type { Medida, crearGraficaMedida } from "./alg-grafica";

export type Capitulo = "ronda" | "vectores" | "domino" | "fijo" | "costo";

type Linea = { texto: string; fases?: readonly FaseFreivalds[] };

const CODIGO: Linea[] = [
  { texto: "función parece_producto(A, B, C, rondas):" },
  { texto: "    repetir rondas veces:" },
  { texto: "        r ← vector de n posiciones al azar", fases: ["sorteo"] },
  { texto: "        izquierda ← A × (B × r)", fases: ["br", "izq"] },
  { texto: "        derecha ← C × r", fases: ["der"] },
  { texto: "        si izquierda ≠ derecha:", fases: ["resultado"] },
  { texto: "            devolver falso", fases: ["fin"] },
  { texto: "    devolver verdadero", fases: ["fin"] },
];

const DOMINO = [
  "D ← A × B − C",
  "f, j ← una celda de D que no sea 0",
  "para cada r con r[j] = 0:",
  "    s ← fila f de D × r",
  "    # con r[j] = 1 la fila vale s + D[f][j]",
];

const COSTO = [
  "contar productos de A × B  # n × n × n",
  "repetir k veces:",
  "    contar productos de B × r, A × (…) y C × r",
];

const C_CORRECTA = multiplicar(A_EJEMPLO, B_EJEMPLO).m;
const SEMILLA = 3;
const RONDAS = 3;

function Casilla(props: {
  x: number;
  y: number;
  lado: number;
  alto?: number;
  valor: string;
  foco?: boolean | undefined;
  aria?: string;
  alTocar?: (() => void) | undefined;
}) {
  const alto = () => props.alto ?? props.lado;
  return (
    <g>
      <rect
        x={props.x + 1}
        y={props.y + 1}
        width={props.lado - 2}
        height={alto() - 2}
        rx="7"
        stroke-width="1.5"
        data-foco={props.foco ? "" : undefined}
        data-elegible={props.alTocar ? "" : undefined}
        class="escena-cubeta transition-colors duration-200"
      />
      <text
        x={props.x + props.lado / 2}
        y={props.y + alto() / 2 + 5}
        text-anchor="middle"
        class="fill-current font-mono text-[14px] font-semibold"
      >
        {props.valor}
      </text>
      <Show when={props.alTocar}>
        <rect
          x={props.x}
          y={props.y}
          width={props.lado}
          height={alto()}
          role="button"
          tabindex="0"
          aria-label={props.aria}
          fill="transparent"
          stroke-width="2"
          class="cursor-pointer outline-none focus-visible:stroke-foreground"
          onClick={() => props.alTocar?.()}
          onKeyDown={(e) => {
            if (e.key === "Enter" || e.key === " ") {
              e.preventDefault();
              e.stopPropagation();
              props.alTocar?.();
            }
          }}
        />
      </Show>
    </g>
  );
}

function CuadroMatriz(props: {
  x: number;
  y: number;
  celda: number;
  nombre: string;
  m: Matriz;
  alTocar?: ((f: number, j: number) => void) | undefined;
}) {
  return (
    <g>
      <text
        x={props.x}
        y={props.y - 8}
        class="fill-muted-foreground text-[12px]"
      >
        {props.nombre}
      </text>
      <For each={props.m} keyed={false}>
        {(fila, f) => (
          <For each={fila()} keyed={false}>
            {(v, j) => (
              <Casilla
                x={props.x + j * props.celda}
                y={props.y + f * props.celda}
                lado={props.celda}
                valor={String(v())}
                aria={`Cambiar la celda fila ${f}, columna ${j}, que vale ${v()}`}
                alTocar={
                  props.alTocar ? () => props.alTocar?.(f, j) : undefined
                }
              />
            )}
          </For>
        )}
      </For>
    </g>
  );
}

const ANCHO_V = 44;
const ALTO_V = 30;
const Y_MATRIZ = 24;

function Cuentas(props: { capitulo: "ronda" | "vectores" | "fijo" }) {
  const c = props.capitulo;
  let raiz: HTMLDivElement | undefined;
  const [error, setError] = createSignal("");
  const [A, setA] = createSignal<Matriz>(A_EJEMPLO);
  const [B, setB] = createSignal<Matriz>(B_EJEMPLO);
  const [C, setC] = createSignal<Matriz>(
    c === "fijo" ? conTrampa(C_CORRECTA, 0, 0) : C_EJEMPLO,
  );
  const [semilla, setSemilla] = createSignal(SEMILLA);
  const trazar = (): PasoFreivalds[] =>
    c === "ronda"
      ? trazarRonda(A(), B(), C(), semilla(), RONDAS)
      : c === "vectores"
        ? trazarVectores(A(), B(), C())
        : trazarFijo(A(), B(), C());
  const r = usarPasos(() => raiz, trazar);
  const ancho = usarAncho(() => raiz);
  const paso = r.paso;
  const W = () => ancho() - 40;
  const celda = () => Math.min(44, (W() - 28) / 6);
  const hueco = () => Math.min(36, (W() - 6 * celda()) / 2);
  const x0 = () => (W() - 6 * celda() - 2 * hueco()) / 2;
  const xB = () => x0() + 2 * celda() + hueco();
  const xC = () => xB() + 2 * celda() + hueco();
  const yV = () => Y_MATRIZ + 2 * celda() + 42;
  const conLista = c !== "ronda";
  const yL = () => yV() + 2 * ALTO_V + 40;
  const alto = () => (conLista ? yL() + 24 * 5 : yV() + 2 * ALTO_V + 26);
  const colX = (k: number) => (W() / 4) * (k + 0.5) - ANCHO_V / 2;

  const tocar = (f: number, j: number) => {
    if (c === "fijo") setC(conTrampa(C(), f, j));
    else
      setC(
        C().map((x, i) => x.map((v, k) => (i === f && k === j ? v + 1 : v))),
      );
    flush();
    r.cargar(trazar());
  };
  const reparar = () => {
    setC(multiplicar(A(), B()).m);
    flush();
    r.cargar(trazar());
  };
  const enviarSemilla = (texto: string) => {
    const l = leerSemilla(texto);
    if (!l.ok) return setError(l.error);
    setError("");
    setSemilla(l.valores[0]!);
    flush();
    r.cargar(trazar());
  };
  const enviarMatrices = (texto: string) => {
    const l = leerMatrices(texto);
    if (!l.ok) return setError(l.error);
    if (l.A.length !== 2) return setError("Aquí caben matrices de 2 × 2.");
    setError("");
    setA(l.A);
    setB(l.B);
    const m = multiplicar(l.A, l.B).m;
    setC(
      c === "fijo"
        ? conTrampa(m, 0, 0)
        : m.map((x, i) => x.map((v, j) => (i === 1 && j === 1 ? v + 1 : v))),
    );
    flush();
    r.cargar(trazar());
  };

  const columnas = () => {
    const p = paso();
    return [
      {
        nombre: "r",
        v: p.fase === "sorteo" || p.br || c !== "ronda" ? p.r : undefined,
      },
      { nombre: "B × r", v: p.br },
      { nombre: "A × (B × r)", v: p.izq },
      { nombre: "C × r", v: p.der },
    ];
  };
  const columnaActiva = () => {
    const f = paso().fase;
    return f === "sorteo" ? 0 : f === "br" ? 1 : f === "izq" ? 2 : 3;
  };
  const lineas = () =>
    CODIGO.map((l) => ({
      texto: l.texto,
      activa: !r.espera() && (l.fases?.includes(paso().fase) ?? false),
    }));
  const respuesta = () =>
    paso().veredicto ??
    (paso().lista.length && c !== "ronda"
      ? `${paso().lista.filter((f) => f.fila !== null).length} de ${paso().lista.length}`
      : "—");

  return (
    <div
      ref={raiz}
      onKeyDown={r.teclas}
      class="escena vidrio not-prose flex flex-col gap-4 p-3 sm:p-5"
    >
      <div class="flex flex-wrap items-stretch gap-2">
        <Dato
          nombre={c === "ronda" ? "Ronda" : "Vector"}
          valor={String(paso().ronda)}
        />
        <Dato nombre="Productos" valor={String(paso().productos)} />
        <Dato
          nombre={c === "ronda" ? "Devuelve" : "Lo detectan"}
          valor={respuesta()}
          activa={paso().fase === "fin"}
        />
      </div>

      <svg
        role="img"
        aria-label={`Matrices A, B y C. r vale ${vectorTexto(paso().r)}. ${paso().fila === undefined ? "" : paso().fila === null ? "Las dos cuentas coinciden." : "Las dos cuentas difieren."}`}
        viewBox={`0 0 ${W()} ${alto()}`}
        class="h-auto w-full text-foreground"
      >
        <CuadroMatriz
          x={x0()}
          y={Y_MATRIZ}
          celda={celda()}
          nombre="A"
          m={A()}
        />
        <CuadroMatriz
          x={xB()}
          y={Y_MATRIZ}
          celda={celda()}
          nombre="B"
          m={B()}
        />
        <CuadroMatriz
          x={xC()}
          y={Y_MATRIZ}
          celda={celda()}
          nombre="C afirmada"
          m={C()}
          alTocar={tocar}
        />
        <For each={columnas()} keyed={false}>
          {(col, k) => (
            <g>
              <text
                x={colX(k) + ANCHO_V / 2}
                y={yV() - 8}
                text-anchor="middle"
                class="fill-muted-foreground text-[12px]"
              >
                {col().nombre}
              </text>
              <For each={[0, 1]}>
                {(f) => (
                  <Casilla
                    x={colX(k)}
                    y={yV() + f * ALTO_V}
                    lado={ANCHO_V}
                    alto={ALTO_V}
                    valor={col().v ? String(col().v![f]) : ""}
                    foco={k >= 2 && paso().fila === f}
                  />
                )}
              </For>
            </g>
          )}
        </For>
        <Vuelo
          x={() => colX(columnaActiva()) + ANCHO_V / 2}
          y={() => yV() + 2 * ALTO_V + 10}
        >
          <path d="M0 -6 L6 5 L-6 5 Z" class="fill-gold" />
        </Vuelo>
        <Show when={conLista}>
          <text x={0} y={yL()} class="fill-muted-foreground text-[12px]">
            r
          </text>
          <text x={62} y={yL()} class="fill-muted-foreground text-[12px]">
            A × (B × r)
          </text>
          <text x={150} y={yL()} class="fill-muted-foreground text-[12px]">
            C × r
          </text>
          <text
            x={W()}
            y={yL()}
            text-anchor="end"
            class="fill-muted-foreground text-[12px]"
          >
            ¿Detecta?
          </text>
          <For each={paso().lista} keyed={false}>
            {(f, i) => (
              <g class="fill-current font-mono text-[12px]">
                <text x={0} y={yL() + 24 + i * 24}>
                  {vectorTexto(f().r)}
                </text>
                <text x={62} y={yL() + 24 + i * 24}>
                  {vectorTexto(f().izq)}
                </text>
                <text x={150} y={yL() + 24 + i * 24}>
                  {vectorTexto(f().der)}
                </text>
                <text
                  x={W()}
                  y={yL() + 24 + i * 24}
                  text-anchor="end"
                  class={f().fila === null ? "" : "font-semibold"}
                >
                  {f().fila === null ? "no" : "sí"}
                </text>
              </g>
            )}
          </For>
        </Show>
      </svg>

      <div class="flex flex-wrap items-center gap-2">
        <span class="type-caption text-muted-foreground">
          {c === "fijo"
            ? "Toca una celda de C: suma 1 ahí y resta 1 a su vecina."
            : "Toca una celda de C para sumarle 1."}
        </span>
        <button type="button" class={DISCRETO} onClick={reparar}>
          Dejar C correcta
        </button>
      </div>

      <Show when={c === "ronda"}>
        <CampoDatos
          etiqueta="Semilla"
          inicial={String(SEMILLA)}
          accion="Sortear r"
          error={() => ""}
          alEnviar={enviarSemilla}
          ejemplos={[
            { nombre: "Semilla 1", texto: "1" },
            { nombre: "Semilla 42", texto: "42" },
          ]}
        />
      </Show>
      <CampoDatos
        etiqueta="A | B"
        inicial="1 2; 3 4 | 5 6; 7 8"
        accion="Usar"
        error={error}
        alEnviar={enviarMatrices}
        ejemplos={[{ nombre: "Otras", texto: "2 0; 1 3 | 4 1; 2 2" }]}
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

const A3: Matriz = [
  [1, 2, 0],
  [3, 4, 1],
  [0, 1, 2],
];
const B3: Matriz = [
  [5, 6, 1],
  [7, 8, 0],
  [2, 0, 3],
];
const C3 = multiplicar(A3, B3).m.map((f, i) =>
  f.map((v, j) => (i === 1 && j === 2 ? v + 3 : v)),
);

const CELDA_D = 44;
const ALTO_PAR = 34;

function Domino() {
  let raiz: HTMLDivElement | undefined;
  const [error, setError] = createSignal("");
  const [A, setA] = createSignal<Matriz>(A3);
  const [B, setB] = createSignal<Matriz>(B3);
  const [C, setC] = createSignal<Matriz>(C3);
  const trazar = () => trazarDomino(A(), B(), C());
  const r = usarPasos(() => raiz, trazar);
  const ancho = usarAncho(() => raiz);
  const paso = r.paso;
  const W = () => ancho() - 40;
  const n = () => paso().D.length;
  const x0 = () => (W() - n() * CELDA_D) / 2;
  const yP = () => Y_MATRIZ + n() * CELDA_D + 36;
  const maxPares = () => 2 ** (n() - 1);
  const tocar = (f: number, j: number) => {
    setC(C().map((x, i) => x.map((v, k) => (i === f && k === j ? v - 1 : v))));
    flush();
    r.cargar(trazar());
  };
  const reparar = () => {
    setC(multiplicar(A(), B()).m);
    flush();
    r.cargar(trazar());
  };
  const enviar = (texto: string) => {
    const l = leerMatrices(texto);
    if (!l.ok) return setError(l.error);
    setError("");
    setA(l.A);
    setB(l.B);
    setC(
      multiplicar(l.A, l.B).m.map((f, i) =>
        f.map((v, j) => (i === 0 && j === 0 ? v + 1 : v)),
      ),
    );
    flush();
    r.cargar(trazar());
  };
  const lineas = () =>
    DOMINO.map((texto, k) => ({ texto, activa: !r.espera() && k === 3 }));
  return (
    <div
      ref={raiz}
      onKeyDown={r.teclas}
      class="escena vidrio not-prose flex flex-col gap-4 p-3 sm:p-5"
    >
      <div class="flex flex-wrap items-stretch gap-2">
        <For each={paso().datos} keyed={false}>
          {(d) => (
            <Dato nombre={d().nombre} valor={d().valor} activa={d().activa} />
          )}
        </For>
      </div>
      <svg
        role="img"
        aria-label={`La matriz D y ${paso().pares.length} parejas de vectores.`}
        viewBox={`0 0 ${W()} ${yP() + 22 + maxPares() * ALTO_PAR}`}
        class="h-auto w-full text-foreground"
      >
        <text
          x={x0()}
          y={Y_MATRIZ - 8}
          class="fill-muted-foreground text-[12px]"
        >
          D = A × B − C
        </text>
        <For each={paso().D} keyed={false}>
          {(fila, f) => (
            <For each={fila()} keyed={false}>
              {(v, j) => (
                <Casilla
                  x={x0() + j * CELDA_D}
                  y={Y_MATRIZ + f * CELDA_D}
                  lado={CELDA_D}
                  valor={String(v())}
                  foco={paso().celda?.f === f && paso().celda?.j === j}
                  aria={`Cambiar C en la fila ${f}, columna ${j}: D vale ${v()}`}
                  alTocar={() => tocar(f, j)}
                />
              )}
            </For>
          )}
        </For>
        <Show when={paso().celda}>
          <text x={0} y={yP()} class="fill-muted-foreground text-[12px]">
            r[{paso().celda!.j}] = 0
          </text>
          <text
            x={W() / 2 + 4}
            y={yP()}
            class="fill-muted-foreground text-[12px]"
          >
            r[{paso().celda!.j}] = 1
          </text>
        </Show>
        <For each={paso().pares} keyed={false}>
          {(p, i) => {
            const y = () => yP() + 8 + i * ALTO_PAR;
            const lado = (x: number, r: readonly number[], v: number) => (
              <g>
                <rect
                  x={x}
                  y={y()}
                  width={W() / 2 - 4}
                  height={ALTO_PAR - 6}
                  rx="8"
                  stroke-width="1.5"
                  data-foco={v !== 0 ? "" : undefined}
                  class="escena-cubeta transition-colors duration-200"
                />
                <text
                  x={x + 8}
                  y={y() + 18}
                  class="fill-current font-mono text-[12px]"
                >
                  {r.join(" ")}
                </text>
                <text
                  x={x + W() / 2 - 12}
                  y={y() + 18}
                  text-anchor="end"
                  class="fill-current font-mono text-[12px] font-semibold"
                >
                  {v}
                </text>
              </g>
            );
            return (
              <g>
                {lado(0, p().r0, p().conCero)}
                {lado(W() / 2 + 4, p().r1, p().conUno)}
              </g>
            );
          }}
        </For>
      </svg>
      <div class="flex flex-wrap items-center gap-2">
        <span class="type-caption text-muted-foreground">
          Toca una celda de D para estropear C ahí.
        </span>
        <button type="button" class={DISCRETO} onClick={reparar}>
          Dejar C correcta
        </button>
      </div>
      <CampoDatos
        etiqueta="A | B"
        inicial="1 2 0; 3 4 1; 0 1 2 | 5 6 1; 7 8 0; 2 0 3"
        accion="Usar"
        error={error}
        alEnviar={enviar}
        ejemplos={[{ nombre: "2 × 2", texto: "1 2; 3 4 | 5 6; 7 8" }]}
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

function Costo() {
  let raiz: HTMLDivElement | undefined;
  let lienzo: HTMLDivElement | undefined;
  const [error, setError] = createSignal("");
  const [k, setK] = createSignal(3);
  const [grafica, setGrafica] =
    createSignal<ReturnType<typeof crearGraficaMedida>>();
  const r = usarPasos(
    () => raiz,
    () => pasosCostoFreivalds(3),
  );
  const paso = r.paso;
  const medida = (): Medida => ({
    forma: "linea",
    marcas: paso().marcas,
    ejeX: paso().ejeX,
    ejeY: paso().ejeY,
    series: paso().series,
    log: true,
    hasta: paso().hasta,
    compacto: true,
  });
  let pintada = "";
  createEffect(
    () => ({ g: grafica(), m: medida(), clave: String(k()) }),
    ({ g, m, clave }) => {
      if (!g) return;
      g.pintar(m, clave !== pintada, !reducido());
      pintada = clave;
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
  const enviar = (texto: string) => {
    const l = leerNumeros(texto, { min: 1, max: 30, largoMin: 1, largoMax: 1 });
    if (!l.ok) return setError(l.error);
    setError("");
    setK(l.valores[0]!);
    r.cargar(pasosCostoFreivalds(l.valores[0]!));
  };
  const lineas = () =>
    COSTO.map((texto, n) => ({ texto, activa: !r.espera() && n === 2 }));
  return (
    <div
      ref={raiz}
      onKeyDown={r.teclas}
      class="escena vidrio not-prose flex flex-col gap-4 p-3 sm:p-5"
    >
      <div
        ref={lienzo}
        role="img"
        aria-label={`${paso().ejeY} según ${paso().ejeX}. Los números están debajo.`}
        class="h-[clamp(14rem,32dvh,22rem)] w-full"
      />
      <div class="flex flex-wrap items-stretch gap-2">
        <For each={paso().datos} keyed={false}>
          {(d) => (
            <Dato nombre={d().nombre} valor={d().valor} activa={d().activa} />
          )}
        </For>
      </div>
      <CampoDatos
        etiqueta="k, rondas"
        inicial="3"
        accion="Contar"
        error={error}
        alEnviar={enviar}
        ejemplos={[
          { nombre: "k = 10", texto: "10" },
          { nombre: "k = 30", texto: "30" },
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

export default function EscenaFreivalds(props: { capitulo: Capitulo }) {
  return (
    <Switch
      fallback={
        <Cuentas capitulo={props.capitulo as "ronda" | "vectores" | "fijo"} />
      }
    >
      <Match when={props.capitulo === "domino"}>
        <Domino />
      </Match>
      <Match when={props.capitulo === "costo"}>
        <Costo />
      </Match>
    </Switch>
  );
}
