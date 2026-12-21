/** @jsxImportSource @solidjs/web */
import { For, Show, createMemo, createSignal, flush } from "solid-js";
import {
  CELDAS,
  leerConsultas,
  leerFlujo,
  trazarConsultas,
  trazarContadores,
  trazarCountMin,
  type FaseCM,
  type PasoCM,
} from "@lib/study/escenas/streaming";
import { Lateral } from "./comun";
import { CampoDatos, Dato, Relato, usarAncho, usarPasos } from "./alg-pasos";
import { ALTO_CINTA, Cinta, PUERTA_Y, Puntos } from "./streaming-partes";

export type Capitulo = "una-fila" | "filas" | "consultas" | "iguales";

const FLUJO = "10, 20, 10, 30, 10, 40, 20, 10";

const INICIAL: Record<Capitulo, string> = {
  "una-fila": FLUJO,
  filas: FLUJO,
  consultas: `${FLUJO}; 10, 20, 30, 21`,
  iguales: `${FLUJO}; 30, 20`,
};

const EJEMPLOS: Record<Capitulo, { nombre: string; texto: string }[]> = {
  "una-fila": [
    { nombre: "Uno solo", texto: "10, 10, 10, 10" },
    { nombre: "Más mezcla", texto: "20, 30, 8, 19, 41, 52, 63" },
  ],
  filas: [
    { nombre: "Uno solo", texto: "10, 10, 10, 10" },
    { nombre: "Más mezcla", texto: "20, 30, 8, 19, 41, 52, 63" },
  ],
  consultas: [
    { nombre: "Ausentes", texto: `${FLUJO}; 5, 77, 43` },
    { nombre: "Tres choques", texto: "20, 30, 8, 19, 41; 20, 30, 8" },
  ],
  iguales: [{ nombre: "Otro flujo", texto: "20, 30, 8, 19, 41; 20, 30, 8" }],
};

interface Linea {
  texto: string;
  fases?: readonly FaseCM[];
}

const SUMAR: Linea[] = [
  { texto: "función sumar(x, c):" },
  { texto: "    para cada fila i:" },
  {
    texto: "        tabla[i][h(i, x)] ← tabla[i][h(i, x)] + c",
    fases: ["suma"],
  },
];
const CONSULTA: Linea[] = [
  { texto: "función consulta(x):" },
  { texto: "    r ← infinito" },
  { texto: "    para cada fila i:" },
  { texto: "        r ← mínimo(r, tabla[i][h(i, x)])", fases: ["lee"] },
  { texto: "    devolver r", fases: ["min"] },
];

const CODIGO: Record<Capitulo, Linea[]> = {
  "una-fila": [
    { texto: "función sumar(x):" },
    { texto: "    t[h(x)] ← t[h(x)] + 1", fases: ["suma"] },
    { texto: "" },
    { texto: "función consulta(x):" },
    { texto: "    devolver t[h(x)]", fases: ["lee", "min"] },
  ],
  filas: SUMAR,
  consultas: CONSULTA,
  iguales: CONSULTA,
};

const ALTO_CELDA = 44;
const ENTRE_FILAS = 14;
const FICHAS_ALTO = 110;
const FICHA_MAX = 22;

export default function EscenaCountMin(props: { capitulo: Capitulo }) {
  let raiz: HTMLDivElement | undefined;
  const c = props.capitulo;
  const conConsultas = c === "consultas" || c === "iguales";
  const [error, setError] = createSignal("");
  const [igual, setIgual] = createSignal(c === "iguales");
  let actual = INICIAL[c];

  const trazar = (texto: string): PasoCM[] | string => {
    if (conConsultas) {
      const l = leerConsultas(texto);
      if (!l.ok) return l.error;
      return trazarConsultas(l.flujo, l.consultas, igual());
    }
    const l = leerFlujo(texto);
    if (!l.ok) return l.error;
    return c === "una-fila"
      ? trazarContadores(l.valores)
      : trazarCountMin(l.valores);
  };
  const inicial = trazar(actual);
  const r = usarPasos(
    () => raiz,
    () => (typeof inicial === "string" ? [] : inicial),
  );
  const ancho = usarAncho(() => raiz);
  const paso = r.paso;
  const lienzo = () => ancho() - 40;
  const filas = () => paso().tabla.length;
  const margen = () => (filas() > 1 ? 46 : 0);
  const celda = createMemo(() => Math.min(68, (lienzo() - margen()) / CELDAS));
  const x0 = () => margen() + (lienzo() - margen() - celda() * CELDAS) / 2;
  const xDe = (i: number) => x0() + i * celda();
  const yBase = () => (conConsultas ? 26 : ALTO_CINTA + 30);
  const yFila = (f: number) => yBase() + f * (ALTO_CELDA + ENTRE_FILAS);
  const alto = () =>
    yFila(filas()) + (c === "una-fila" ? FICHAS_ALTO + 8 : 0) + 2;

  const leyendo = (f: number, i: number) => {
    const p = paso();
    if (p.mezcla) return p.mezcla[0] === f && p.mezcla[1] === i;
    return p.celdas?.[f] === i;
  };
  const elMinimo = (f: number, i: number) => {
    const p = paso();
    if (p.fase !== "min" || !p.leidas || r.espera()) return false;
    return p.celdas?.[f] === i && p.leidas.indexOf(p.minimo!) === f;
  };
  const mayorPila = () =>
    Math.max(1, ...paso().ocupantes[0]!.map((c) => c.length));
  const altoFicha = () => Math.min(FICHA_MAX, FICHAS_ALTO / mayorPila());

  const rutas = () => {
    const p = paso();
    if (p.fase !== "suma" || !p.celdas) return [];
    return p.celdas.map((i, f) => ({
      de: { x: lienzo() / 2, y: PUERTA_Y },
      a: {
        x: xDe(i) + celda() / 2,
        y: yFila(f) + ALTO_CELDA / 2,
      },
    }));
  };

  const enviar = (texto: string) => {
    const t = trazar(texto);
    if (typeof t === "string") return setError(t);
    setError("");
    actual = texto;
    r.cargar(t);
  };
  const alternarIgual = (v: boolean) => {
    setIgual(v);
    flush();
    const t = trazar(actual);
    if (typeof t !== "string") r.cargar(t);
  };

  const oculto = () => Boolean(r.espera());
  const lineas = () =>
    CODIGO[c].map((l) => ({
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
        <Show
          when={conConsultas}
          fallback={
            <>
              <Dato nombre="x" valor={paso().x?.toString() ?? "·"} />
              <Dato nombre="N, valores sumados" valor={String(paso().N)} />
              <Dato nombre="Contadores" valor={String(filas() * CELDAS)} />
            </>
          }
        >
          <Dato nombre="Consulta" valor={paso().x?.toString() ?? "·"} />
          <Dato
            nombre="Celdas leídas"
            valor={paso().leidas?.join(", ") ?? "·"}
          />
          <Dato
            nombre="Responde"
            valor={oculto() ? "?" : (paso().minimo?.toString() ?? "·")}
            activa={paso().fase === "min"}
          />
          <Dato
            nombre="Real"
            valor={oculto() ? "?" : (paso().real?.toString() ?? "·")}
          />
        </Show>
      </div>

      <svg
        role="img"
        aria-label={`Tabla de ${filas()} ${filas() === 1 ? "fila" : "filas"} de ${CELDAS} contadores: ${paso()
          .tabla.map((f) => f.join(", "))
          .join("; ")}.`}
        viewBox={`0 0 ${lienzo()} ${alto()}`}
        class="h-auto w-full text-foreground"
      >
        <Show when={!conConsultas}>
          <Cinta
            flujo={() => paso().flujo}
            k={() => paso().k}
            lienzo={lienzo}
          />
        </Show>
        <For keyed={false} each={Array.from({ length: CELDAS })}>
          {(_, i) => (
            <text
              x={xDe(i) + celda() / 2}
              y={yBase() - 8}
              text-anchor="middle"
              class="fill-muted-foreground font-mono text-[13px]"
            >
              {i}
            </text>
          )}
        </For>
        <For keyed={false} each={paso().tabla}>
          {(fila, f) => (
            <g>
              <Show when={filas() > 1}>
                <text
                  x={0}
                  y={yFila(f) + ALTO_CELDA / 2}
                  dominant-baseline="central"
                  class="fill-muted-foreground font-mono text-[13px]"
                >
                  fila {f}
                </text>
              </Show>
              <For keyed={false} each={fila()}>
                {(v, i) => (
                  <g>
                    <rect
                      x={xDe(i) + 2}
                      y={yFila(f)}
                      width={celda() - 4}
                      height={ALTO_CELDA}
                      rx="8"
                      stroke-width="1.5"
                      data-foco={leyendo(f, i) ? "" : undefined}
                      class="escena-cubeta transition-colors duration-200"
                    />
                    <text
                      x={xDe(i) + celda() / 2}
                      y={yFila(f) + ALTO_CELDA / 2}
                      text-anchor="middle"
                      dominant-baseline="central"
                      class={[
                        "font-mono text-[16px] font-semibold",
                        v() ? "fill-current" : "fill-muted-foreground",
                      ]}
                    >
                      {v()}
                    </text>
                    <Show when={elMinimo(f, i)}>
                      <rect
                        x={xDe(i) + 6}
                        y={yFila(f) + ALTO_CELDA + 2}
                        width={celda() - 12}
                        height={5}
                        rx="2.5"
                        class="fill-gold"
                      />
                    </Show>
                  </g>
                )}
              </For>
            </g>
          )}
        </For>
        <Show when={c === "una-fila"}>
          <For keyed={false} each={paso().ocupantes[0]}>
            {(pila, i) => (
              <For keyed={false} each={pila()}>
                {(v, k) => (
                  <g>
                    <rect
                      x={xDe(i) + 4}
                      y={yFila(1) + k * altoFicha()}
                      width={celda() - 8}
                      height={altoFicha() - 2}
                      rx="4"
                      stroke-width="1"
                      class="fill-card stroke-border"
                    />
                    <Show when={altoFicha() >= 18}>
                      <text
                        x={xDe(i) + celda() / 2}
                        y={yFila(1) + k * altoFicha() + (altoFicha() - 2) / 2}
                        text-anchor="middle"
                        dominant-baseline="central"
                        class="fill-muted-foreground font-mono text-[13px]"
                      >
                        {v()}
                      </text>
                    </Show>
                  </g>
                )}
              </For>
            )}
          </For>
        </Show>
        <Show when={!conConsultas}>
          <Puntos rutas={rutas} i={r.i} />
        </Show>
      </svg>

      <Show when={c === "una-fila"}>
        <p class="m-0 type-caption text-muted-foreground">
          Las fichas de abajo son para ti: la celda solo guarda el número.
        </p>
      </Show>

      <Show when={c === "iguales"}>
        <label class="flex min-h-11 items-center gap-2 type-caption">
          <input
            type="checkbox"
            checked={igual()}
            onChange={(e) => alternarIgual(e.currentTarget.checked)}
          />
          La misma función en las tres filas (el error)
        </label>
      </Show>

      <CampoDatos
        etiqueta={
          conConsultas
            ? "Tu flujo; tus consultas (números de 0 a 99)"
            : "Tu flujo, hasta 16 números de 0 a 99"
        }
        inicial={INICIAL[c]}
        accion={conConsultas ? "Consultar" : "Soltar"}
        error={error}
        alEnviar={enviar}
        ejemplos={EJEMPLOS[c]}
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
