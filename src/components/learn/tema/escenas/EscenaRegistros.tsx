/** @jsxImportSource @solidjs/web */
import { For, Match, Show, Switch, createSignal } from "solid-js";
import { leerNumeros } from "@lib/study/escenas/alg-entrada";
import {
  dec,
  leerDosFlujos,
  leerNombres,
  rangoDe,
  trazarArmonica,
  trazarEstimar,
  trazarRango,
  trazarRegistros,
  trazarUnion,
  type PasoSuma,
} from "@lib/study/escenas/streaming";
import type { Pregunta } from "@lib/study/escenas/alg-pregunta";
import { Lateral } from "./comun";
import { CampoDatos, Dato, Relato, usarAncho, usarPasos } from "./alg-pasos";
import { Puntos } from "./streaming-partes";

export type Capitulo = "rango" | "registros" | "armonica" | "estimar" | "union";

const ANA = "ana, beto, caro, dani, eva, fer, gabo, ana";

interface Linea {
  texto: string;
  fases?: readonly string[];
}

const SUMAR: Linea[] = [
  { texto: "función sumar(x):" },
  { texto: "    b ← bits de hash(x)", fases: ["mira"] },
  { texto: "    j ← primeros bits de b", fases: ["mira", "registro"] },
  { texto: "    k ← rango(resto de b)", fases: ["mira", "registro"] },
  { texto: "    M[j] ← máximo(M[j], k)", fases: ["registro"] },
];

const FORMULA: Linea[] = [
  { texto: "función estimar():" },
  { texto: "    s ← 0", fases: ["inicio"] },
  { texto: "    para cada registro j:" },
  { texto: "        s ← s + 2^−M[j]", fases: ["termino"] },
  { texto: "    devolver α × m² / s", fases: ["formula", "fin"] },
];

const UNIR: Linea[] = [
  { texto: "función unir(A, B):" },
  { texto: "    para cada registro j:" },
  { texto: "        M[j] ← máximo(A[j], B[j])", fases: ["maximo"] },
  { texto: "    devolver M", fases: ["fin"] },
];

const lineasDe = (
  bloque: readonly Linea[],
  fase: () => string,
  espera: () => Pregunta | undefined,
) =>
  bloque.map((l) => ({
    texto: l.texto,
    activa: !espera() && (l.fases?.includes(fase()) ?? false),
  }));

const RAIZ = "escena vidrio not-prose flex flex-col gap-4 p-3 sm:p-5";

function Bits(props: {
  bits: () => string;
  lienzo: () => number;
  y: number;
  corte: number;
  primero: () => number | undefined;
}) {
  const s = () => Math.min(38, (props.lienzo() - (props.corte ? 10 : 0)) / 8);
  const x0 = () => (props.lienzo() - 8 * s() - (props.corte ? 10 : 0)) / 2;
  const xDe = (i: number) =>
    x0() + i * s() + (props.corte && i >= props.corte ? 10 : 0);
  return (
    <For keyed={false} each={[...props.bits()]}>
      {(b, i) => {
        const tras = () => {
          const p = props.primero();
          return p !== undefined && i > p;
        };
        return (
          <g
            class={[
              "transition-opacity duration-300",
              tras() ? "opacity-40" : "",
            ]}
          >
            <rect
              x={xDe(i) + 2}
              y={props.y}
              width={s() - 4}
              height={40}
              rx="8"
              stroke-width="1.5"
              data-foco={props.primero() === i ? "" : undefined}
              class="escena-cubeta transition-colors duration-200"
            />
            <text
              x={xDe(i) + s() / 2}
              y={props.y + 20}
              text-anchor="middle"
              dominant-baseline="central"
              class="fill-current font-mono text-[17px] font-semibold"
            >
              {b()}
            </text>
          </g>
        );
      }}
    </For>
  );
}

function Fila(props: {
  valores: () => readonly (number | null)[];
  lienzo: () => number;
  y: number;
  izquierda?: number;
  foco: (j: number) => boolean;
  rotulo?: (j: number) => string;
  alto?: number;
}) {
  const izq = () => props.izquierda ?? 0;
  const ALTO = props.alto ?? 56;
  const w = () => (props.lienzo() - izq()) / props.valores().length;
  return (
    <For keyed={false} each={props.valores()}>
      {(v, j) => (
        <g>
          <Show when={props.rotulo}>
            <text
              x={izq() + j * w() + w() / 2}
              y={props.y - 8}
              text-anchor="middle"
              class="fill-muted-foreground font-mono text-[13px]"
            >
              {props.rotulo!(j)}
            </text>
          </Show>
          <rect
            x={izq() + j * w() + 3}
            y={props.y}
            width={w() - 6}
            height={ALTO}
            rx="10"
            stroke-width="1.5"
            data-foco={props.foco(j) ? "" : undefined}
            class="escena-cubeta transition-colors duration-200"
          />
          <text
            x={izq() + j * w() + w() / 2}
            y={props.y + ALTO / 2}
            text-anchor="middle"
            dominant-baseline="central"
            class="fill-current font-mono text-[20px] font-semibold"
          >
            {v() ?? ""}
          </text>
        </g>
      )}
    </For>
  );
}

function Rango() {
  let raiz: HTMLDivElement | undefined;
  const [error, setError] = createSignal("");
  const INICIO = "ana, beto, caro, dani, eva, ana";
  const r = usarPasos(
    () => raiz,
    () => trazarRango(["ana", "beto", "caro", "dani", "eva", "ana"]),
  );
  const ancho = usarAncho(() => raiz);
  const paso = r.paso;
  const lienzo = () => ancho() - 40;
  const primero = () => {
    const p = paso();
    if (r.espera() || !p.bits || p.rango === undefined) return undefined;
    return p.rango - 1;
  };
  const columna = () => lienzo() / 9;
  const BASE = 196;
  const barra = (k: number) => Math.max(3, 96 * 2 ** -k);
  const enviar = (texto: string) => {
    const l = leerNombres(texto);
    if (!l.ok) return setError(l.error);
    setError("");
    r.cargar(trazarRango(l.nombres));
  };
  return (
    <div ref={raiz} onKeyDown={r.teclas} class={RAIZ}>
      <div class="flex flex-wrap items-stretch gap-2">
        <Dato nombre="Valor" valor={paso().nombre ?? "·"} />
        <Dato
          nombre="Rango"
          valor={r.espera() ? "?" : (paso().rango?.toString() ?? "·")}
        />
        <Dato nombre="Récord R" valor={String(paso().R)} activa />
        <Dato nombre="2^R" valor={String(paso().estimacion)} />
        <Dato nombre="Distintos reales" valor={String(paso().distintos)} />
      </div>
      <svg
        role="img"
        aria-label={`Hash ${paso().bits ?? "sin valor"}. Récord ${paso().R}, y la estimación es ${paso().estimacion}.`}
        viewBox={`0 0 ${lienzo()} ${BASE + 26}`}
        class="h-auto w-full text-foreground"
      >
        <Show when={paso().bits}>
          <Bits
            bits={() => paso().bits!}
            lienzo={lienzo}
            y={4}
            corte={0}
            primero={primero}
          />
        </Show>
        <text x={0} y={72} class="fill-muted-foreground text-[13px]">
          Cada rango, la mitad de probable
        </text>
        <For keyed={false} each={[1, 2, 3, 4, 5, 6, 7, 8, 9]}>
          {(k, i) => (
            <g>
              <rect
                x={i * columna() + 3}
                y={BASE - barra(i)}
                width={columna() - 6}
                height={barra(i)}
                rx="3"
                class={[
                  "transition-colors duration-200",
                  k() === paso().R
                    ? "fill-gold"
                    : k() === paso().rango && !r.espera()
                      ? "fill-gold/40"
                      : "fill-muted-foreground/30",
                ]}
              />
              <text
                x={i * columna() + columna() / 2}
                y={BASE + 18}
                text-anchor="middle"
                class="fill-muted-foreground font-mono text-[13px]"
              >
                {k()}
              </text>
            </g>
          )}
        </For>
      </svg>
      <Show when={paso().historial.length}>
        <ol
          aria-label="Valores vistos, con su rango"
          class="m-0 flex list-none flex-wrap gap-1.5 p-0 font-mono text-xs text-muted-foreground"
        >
          <For each={paso().historial}>
            {(h) => (
              <li class="escena-estacion rounded-lg px-2 py-1">
                <span class="font-semibold text-foreground">{h.nombre}</span>{" "}
                {h.rango}
              </li>
            )}
          </For>
        </ol>
      </Show>
      <CampoDatos
        etiqueta="Tus valores, palabras de hasta 8 letras"
        inicial={INICIO}
        accion="Soltar"
        error={error}
        alEnviar={enviar}
        ejemplos={[
          { nombre: "Un valor con suerte", texto: "ana, beto, caro, mia" },
          { nombre: "Solo duplicados", texto: "ana, ana, ana, ana" },
        ]}
      />
      <Lateral
        ancla={() => raiz}
        codigo={() =>
          lineasDe(
            [
              { texto: "R ← 0", fases: ["inicio"] },
              { texto: "para cada x del flujo:" },
              {
                texto: "    k ← primer 1 de hash(x)",
                fases: ["mira", "rango"],
              },
              { texto: "    R ← máximo(R, k)", fases: ["rango"] },
              { texto: "devolver 2^R", fases: ["fin"] },
            ],
            () => paso().fase,
            r.espera,
          )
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

function Registros() {
  let raiz: HTMLDivElement | undefined;
  const [error, setError] = createSignal("");
  const r = usarPasos(
    () => raiz,
    () => trazarRegistros(ANA.split(", ")),
  );
  const ancho = usarAncho(() => raiz);
  const paso = r.paso;
  const lienzo = () => ancho() - 40;
  const Y_FILA = 110;
  const primero = () => {
    const p = paso();
    if (!p.bits) return undefined;
    if (r.espera()) return undefined;
    return 2 + rangoDe(p.bits.slice(2)) - 1;
  };
  const rutas = () => {
    const p = paso();
    if (p.fase !== "registro" || p.indice === undefined) return [];
    const w = lienzo() / p.registros.length;
    return [
      {
        de: { x: lienzo() / 2, y: 62 },
        a: { x: w * p.indice + w / 2, y: Y_FILA + 28 },
      },
    ];
  };
  const enviar = (texto: string) => {
    const l = leerNombres(texto);
    if (!l.ok) return setError(l.error);
    setError("");
    r.cargar(trazarRegistros(l.nombres));
  };
  return (
    <div ref={raiz} onKeyDown={r.teclas} class={RAIZ}>
      <div class="flex flex-wrap items-stretch gap-2">
        <Dato nombre="Valor" valor={paso().nombre ?? "·"} />
        <Dato
          nombre="Registro"
          valor={r.espera() ? "?" : (paso().indice?.toString() ?? "·")}
        />
        <Dato
          nombre="Rango"
          valor={r.espera() ? "?" : (paso().rango?.toString() ?? "·")}
          activa={paso().cambio}
        />
      </div>
      <svg
        role="img"
        aria-label={`Hash ${paso().bits ?? "sin valor"}. Registros ${paso().registros.join(", ")}.`}
        viewBox={`0 0 ${lienzo()} ${Y_FILA + 62}`}
        class="h-auto w-full text-foreground"
      >
        <text x={0} y={13} class="fill-muted-foreground text-[13px]">
          2 bits: el registro
        </text>
        <text
          x={lienzo()}
          y={13}
          text-anchor="end"
          class="fill-muted-foreground text-[13px]"
        >
          6 bits: el rango
        </text>
        <Show when={paso().bits}>
          <Bits
            bits={() => paso().bits!}
            lienzo={lienzo}
            y={22}
            corte={2}
            primero={primero}
          />
        </Show>
        <Fila
          valores={() => paso().registros}
          lienzo={lienzo}
          y={Y_FILA}
          foco={(j) => !r.espera() && paso().indice === j}
          rotulo={(j) => `M[${j}]`}
        />
        <Puntos rutas={rutas} i={r.i} />
      </svg>
      <CampoDatos
        etiqueta="Tus valores, palabras de hasta 8 letras"
        inicial={ANA}
        accion="Soltar"
        error={error}
        alEnviar={enviar}
        ejemplos={[
          { nombre: "Con suerte", texto: "ana, beto, mia, caro" },
          { nombre: "Puros duplicados", texto: "eva, eva, eva, eva, eva" },
        ]}
      />
      <Lateral
        ancla={() => raiz}
        codigo={() => lineasDe(SUMAR, () => paso().fase, r.espera)}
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

function Barra(props: {
  titulo: string;
  valores: () => readonly number[];
  j: () => number;
  lienzo: () => number;
  y: number;
  etiqueta: (j: number) => string;
}) {
  const total = () => props.valores().reduce((a, b) => a + b, 0);
  const anchoDe = (k: number) =>
    (props.valores()[k]! / total()) * props.lienzo();
  const xDe = (k: number) =>
    props
      .valores()
      .slice(0, k)
      .reduce((s, v) => s + (v / total()) * props.lienzo(), 0);
  return (
    <>
      <text x={0} y={props.y - 8} class="fill-muted-foreground text-[13px]">
        {props.titulo}
      </text>
      <rect
        x={0}
        y={props.y}
        width={props.lienzo()}
        height={38}
        rx="6"
        stroke-width="1.5"
        class="escena-cubeta"
      />
      <For keyed={false} each={props.valores()}>
        {(_, k) => (
          <Show when={k <= props.j()}>
            <rect
              x={Math.min(xDe(k) + 0.5, props.lienzo() - 1.5)}
              y={props.y + 1}
              width={Math.max(1, anchoDe(k) - 1)}
              height={36}
              rx="4"
              class={[
                "transition-colors duration-200",
                k === props.j() ? "fill-gold" : "fill-muted-foreground/40",
              ]}
            />
            <Show when={anchoDe(k) >= 52}>
              <text
                x={xDe(k) + anchoDe(k) / 2}
                y={props.y + 19}
                text-anchor="middle"
                dominant-baseline="central"
                class="fill-foreground font-mono text-[13px] font-semibold"
              >
                {props.etiqueta(k)}
              </text>
            </Show>
          </Show>
        )}
      </For>
    </>
  );
}

function Sumas(props: { capitulo: "armonica" | "estimar" }) {
  let raiz: HTMLDivElement | undefined;
  const armonica = props.capitulo === "armonica";
  const [error, setError] = createSignal("");
  const trazar = (texto: string): PasoSuma[] | string => {
    if (armonica) {
      const l = leerNumeros(texto, {
        min: 0,
        max: 16,
        largoMin: 2,
        largoMax: 6,
      });
      return l.ok ? trazarArmonica(l.valores) : l.error;
    }
    const l = leerNombres(texto);
    return l.ok ? trazarEstimar(l.nombres) : l.error;
  };
  const INICIO = armonica ? "1, 2, 2, 10" : ANA;
  const r = usarPasos(
    () => raiz,
    () => trazar(INICIO) as PasoSuma[],
  );
  const ancho = usarAncho(() => raiz);
  const paso = r.paso;
  const lienzo = () => ancho() - 40;
  const Y_FILA = 22;
  const yBarra = (k: number) => Y_FILA + 56 + 30 + k * 66;
  const alto = () => yBarra(armonica ? 2 : 1) - 18;
  const enviar = (texto: string) => {
    const t = trazar(texto);
    if (typeof t === "string") return setError(t);
    setError("");
    r.cargar(t);
  };
  return (
    <div ref={raiz} onKeyDown={r.teclas} class={RAIZ}>
      <div class="flex flex-wrap items-stretch gap-2">
        <Show
          when={armonica}
          fallback={
            <>
              <Dato nombre="Suma de 2^−M" valor={dec(paso().suma, 3)} />
              <Dato nombre="m²" valor={String(paso().registros.length ** 2)} />
              <Dato
                nombre="Estimación"
                valor={
                  paso().estimacion === undefined
                    ? "?"
                    : dec(paso().estimacion!)
                }
                activa={paso().estimacion !== undefined}
              />
              <Dato
                nombre="Distintos reales"
                valor={paso().real?.toString() ?? "?"}
              />
            </>
          }
        >
          <Dato
            nombre="Promedio de 2^M"
            valor={paso().promedio === undefined ? "?" : dec(paso().promedio!)}
          />
          <Dato
            nombre="Suma de 2^−M"
            valor={dec(paso().suma, 3)}
            activa={paso().fase === "fin"}
          />
        </Show>
      </div>
      <svg
        role="img"
        aria-label={`Registros ${paso().registros.join(", ")}. Suma de 2 a la menos M: ${dec(paso().suma, 3)}.`}
        viewBox={`0 0 ${lienzo()} ${alto()}`}
        class="h-auto w-full text-foreground"
      >
        <Fila
          valores={() => paso().registros}
          lienzo={lienzo}
          y={Y_FILA}
          foco={(j) => paso().j === j && paso().fase === "termino"}
          rotulo={(j) => `M[${j}]`}
        />
        <Show when={armonica}>
          <Barra
            titulo="Cada 2^M"
            valores={() => paso().grandes}
            j={() => paso().j}
            lienzo={lienzo}
            y={yBarra(0)}
            etiqueta={(k) => String(paso().grandes[k])}
          />
        </Show>
        <Barra
          titulo="Cada 2^−M"
          valores={() => paso().inversas}
          j={() => paso().j}
          lienzo={lienzo}
          y={yBarra(armonica ? 1 : 0)}
          etiqueta={(k) => dec(paso().inversas[k]!, 3)}
        />
      </svg>
      <p class="m-0 type-caption text-muted-foreground">
        Cada barra llena es el total de su fila: lo que importa es qué parte
        ocupa cada registro.
      </p>
      <CampoDatos
        etiqueta={
          armonica
            ? "Tus registros, de 2 a 6 números de 0 a 16"
            : "Tus valores, palabras de hasta 8 letras"
        }
        inicial={INICIO}
        accion={armonica ? "Comparar" : "Estimar"}
        error={error}
        alEnviar={enviar}
        ejemplos={
          armonica
            ? [
                { nombre: "Sin suerte", texto: "2, 2, 2, 2" },
                { nombre: "Más suerte", texto: "1, 1, 16, 1" },
              ]
            : [
                { nombre: "Pocos", texto: "ana, beto" },
                { nombre: "Con suerte", texto: "ana, beto, mia, caro" },
              ]
        }
      />
      <Lateral
        ancla={() => raiz}
        codigo={() => lineasDe(FORMULA, () => paso().fase, r.espera)}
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

function Union() {
  let raiz: HTMLDivElement | undefined;
  const [error, setError] = createSignal("");
  const INICIO = "ana, beto, caro; caro, dani, eva";
  const r = usarPasos(
    () => raiz,
    () => trazarUnion(["ana", "beto", "caro"], ["caro", "dani", "eva"]),
  );
  const ancho = usarAncho(() => raiz);
  const paso = r.paso;
  const lienzo = () => ancho() - 40;
  const IZQ = 62;
  const ALTO = 44;
  const y = (f: number) => 26 + f * (ALTO + 12);
  const fila = (f: number, nombre: string) => (
    <text
      x={0}
      y={y(f) + ALTO / 2}
      dominant-baseline="central"
      class="fill-muted-foreground text-[13px]"
    >
      {nombre}
    </text>
  );
  const rutas = () => {
    const p = paso();
    if (p.fase !== "maximo" || p.pregunta) return [];
    const w = (lienzo() - IZQ) / p.a.length;
    const x = IZQ + w * p.j + w / 2;
    return [0, 1].map((f) => ({
      de: { x, y: y(f) + ALTO / 2 },
      a: { x, y: y(2) + ALTO / 2 },
    }));
  };
  const enviar = (texto: string) => {
    const l = leerDosFlujos(texto);
    if (!l.ok) return setError(l.error);
    setError("");
    r.cargar(trazarUnion(l.a, l.b));
  };
  return (
    <div ref={raiz} onKeyDown={r.teclas} class={RAIZ}>
      <div class="flex flex-wrap items-stretch gap-2">
        <Dato nombre="Distintos en A" valor={String(paso().realA)} />
        <Dato nombre="Distintos en B" valor={String(paso().realB)} />
        <Dato nombre="Distintos en total" valor={String(paso().realUnion)} />
        <Dato
          nombre="La unión estima"
          valor={
            paso().estimacion === undefined ? "?" : dec(paso().estimacion!)
          }
          activa={paso().estimacion !== undefined}
        />
      </div>
      <svg
        role="img"
        aria-label={`Servidor A: ${paso().a.join(", ")}. Servidor B: ${paso().b.join(", ")}. Unión: ${paso()
          .union.map((v) => v ?? "pendiente")
          .join(", ")}.`}
        viewBox={`0 0 ${lienzo()} ${y(3) - 6}`}
        class="h-auto w-full text-foreground"
      >
        {fila(0, "Servidor A")}
        {fila(1, "Servidor B")}
        {fila(2, "Unión")}
        <Fila
          valores={() => paso().a}
          lienzo={lienzo}
          y={y(0)}
          izquierda={IZQ}
          alto={ALTO}
          foco={(j) => paso().fase === "maximo" && paso().j === j}
          rotulo={(j) => `M[${j}]`}
        />
        <Fila
          valores={() => paso().b}
          lienzo={lienzo}
          y={y(1)}
          izquierda={IZQ}
          alto={ALTO}
          foco={(j) => paso().fase === "maximo" && paso().j === j}
        />
        <Fila
          valores={() => paso().union}
          lienzo={lienzo}
          y={y(2)}
          izquierda={IZQ}
          alto={ALTO}
          foco={(j) => paso().fase === "maximo" && paso().j === j}
        />
        <Puntos rutas={rutas} i={r.i} />
      </svg>
      <CampoDatos
        etiqueta="Lo que vio cada servidor, separado por punto y coma"
        inicial={INICIO}
        accion="Unir"
        error={error}
        alEnviar={enviar}
        ejemplos={[
          { nombre: "Vieron lo mismo", texto: "ana, beto; ana, beto" },
          { nombre: "Nada en común", texto: "ana, beto; dani, gabo" },
        ]}
      />
      <Lateral
        ancla={() => raiz}
        codigo={() => lineasDe(UNIR, () => paso().fase, r.espera)}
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

export default function EscenaRegistros(props: { capitulo: Capitulo }) {
  return (
    <Switch fallback={<Sumas capitulo="estimar" />}>
      <Match when={props.capitulo === "rango"}>
        <Rango />
      </Match>
      <Match when={props.capitulo === "registros"}>
        <Registros />
      </Match>
      <Match when={props.capitulo === "armonica"}>
        <Sumas capitulo="armonica" />
      </Match>
      <Match when={props.capitulo === "union"}>
        <Union />
      </Match>
    </Switch>
  );
}
