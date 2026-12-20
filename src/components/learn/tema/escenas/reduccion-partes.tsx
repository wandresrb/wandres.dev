/** @jsxImportSource @solidjs/web */
import { For, Show, createMemo } from "solid-js";
import { colocar } from "@lib/study/escenas/alg-grafo";
import {
  FAMILIA,
  conMiles,
  nombreNuevo,
  type Cadena,
  type EstadoClausula,
  type Ficha,
  type PasoColores,
  type PasoFamilia,
  type PasoFlecha,
  type PasoPesos,
  type PasoSuma,
  type Problema,
} from "@lib/study/escenas/reduccion-y-np";
import { Vuelo } from "./alg-pasos";

export const CLASE_RAIZ =
  "escena vidrio not-prose flex flex-col gap-4 p-3 sm:p-5";

const BORDE = 8;

interface Punto {
  x: number;
  y: number;
}

function tramo(p: Punto, q: Punto, r1: number, r2: number, punta = 8) {
  const d = Math.hypot(q.x - p.x, q.y - p.y) || 1;
  const [ux, uy] = [(q.x - p.x) / d, (q.y - p.y) / d];
  const x1 = p.x + ux * r1;
  const y1 = p.y + uy * r1;
  const x2 = q.x - ux * (r2 + punta);
  const y2 = q.y - uy * (r2 + punta);
  const [ax, ay] = [x2 + ux * punta, y2 + uy * punta];
  return {
    linea: `M${x1} ${y1} L${x2} ${y2}`,
    flecha: `M${ax} ${ay} L${x2 - uy * 4.5} ${y2 + ux * 4.5} L${x2 + uy * 4.5} ${y2 - ux * 4.5} Z`,
    medio: { x: (x1 + x2) / 2, y: (y1 + y2) / 2 },
  };
}

const ALTO_FICHA = 52;
const Y_FICHA = 8;
const Y_PUNTERO = Y_FICHA + ALTO_FICHA + 10;
const Y_ABAJO = Y_PUNTERO + 34;
const CASILLA = 14;
const ALTO_BARRA = 22;

export function EscenarioSuma(props: {
  paso: () => PasoSuma;
  oculto: () => boolean;
  ancho: () => number;
}) {
  const paso = props.paso;
  const n = () => paso().fichas.length;
  const celda = createMemo(() =>
    Math.min(68, (props.ancho() - 2 * BORDE) / n()),
  );
  const x0 = () => (props.ancho() - celda() * n()) / 2;
  const xDe = (k: number) => x0() + k * celda();
  const alto = () =>
    Y_ABAJO + Math.max(2 * (ALTO_BARRA + 22), (n() - 1) * CASILLA + 8);
  const fichas = createMemo(() =>
    paso().fichas.toSorted((a, b) => a.id - b.id),
  );
  const lugar = (f: Ficha) => paso().fichas.indexOf(f);
  const conPares = () =>
    !props.oculto() && ["pares", "salto"].includes(paso().fase);
  const fuera = (k: number) => {
    const p = paso();
    return p.lo !== undefined && (k < p.lo || k > p.hi!);
  };
  const enFoco = (f: Ficha, k: number) => {
    const p = paso();
    if (props.oculto()) return false;
    if (p.hallado) return p.hallado.includes(f);
    return p.par?.includes(k) ?? (p.lo === k || p.hi === k);
  };

  const casillas = createMemo(() => {
    const salida: { fila: number; col: number; orden: number }[] = [];
    let orden = 0;
    for (let i = 0; i < n(); i += 1)
      for (let j = i + 1; j < n(); j += 1) {
        orden += 1;
        salida.push({ fila: i, col: j - 1, orden });
      }
    return salida;
  });
  const xCasilla = () => (props.ancho() - (n() - 1) * CASILLA) / 2;

  const total = () => {
    const l = paso().libro;
    return l.transformar + l.resolver + l.traducir;
  };
  const barras = () => {
    const m = paso().masa;
    const conReduccion = m ? m.comparaciones + m.pasos : total();
    const pares = m ? m.pares : paso().totalPares;
    const mayor = Math.max(pares, conReduccion, 1);
    const largo = props.ancho() - 2 * BORDE;
    return [
      {
        nombre: "Probar los pares",
        valor: pares,
        ancho: (pares / mayor) * largo,
      },
      {
        nombre: "Ordenar y recorrer",
        valor: conReduccion,
        ancho: Math.max(3, (conReduccion / mayor) * largo),
      },
    ];
  };

  return (
    <svg
      role="img"
      aria-label={`Lista: ${paso()
        .fichas.map((f) => f.valor)
        .join(", ")}. Se busca la suma ${paso().s}.`}
      viewBox={`0 0 ${props.ancho()} ${alto()}`}
      class="block h-auto w-full text-foreground"
    >
      <For each={fichas()}>
        {(f) => (
          <Vuelo x={() => xDe(lugar(f))} y={() => Y_FICHA}>
            <g
              class={[
                "transition-opacity duration-300",
                fuera(lugar(f)) ? "opacity-35" : "",
              ]}
            >
              <rect
                x={2}
                width={celda() - 4}
                height={ALTO_FICHA}
                rx="10"
                stroke-width="1.5"
                data-foco={enFoco(f, lugar(f)) ? "" : undefined}
                class="escena-cubeta transition-colors duration-200"
              />
              <text
                x={celda() / 2}
                y={ALTO_FICHA / 2}
                text-anchor="middle"
                dominant-baseline="central"
                class="fill-current font-mono text-[16px] font-semibold"
              >
                {f.valor}
              </text>
            </g>
          </Vuelo>
        )}
      </For>

      <Show when={paso().lo !== undefined}>
        <Vuelo x={() => xDe(paso().lo ?? 0) + celda() / 2} y={() => Y_PUNTERO}>
          <path d="M0 -6 L6 4 L-6 4 Z" class="fill-gold" />
          <text
            y={20}
            text-anchor="middle"
            class="fill-foreground font-mono text-[14px] font-semibold"
          >
            i
          </text>
        </Vuelo>
        <Vuelo x={() => xDe(paso().hi ?? 0) + celda() / 2} y={() => Y_PUNTERO}>
          <path d="M0 -6 L6 4 L-6 4 Z" class="fill-gold" />
          <text
            y={20}
            text-anchor="middle"
            class="fill-foreground font-mono text-[14px] font-semibold"
          >
            j
          </text>
        </Vuelo>
      </Show>

      <Show
        when={conPares()}
        fallback={
          <Show when={paso().fase === "resultado" || paso().fase === "masa"}>
            <Show when={!props.oculto()}>
              <For each={barras()} keyed={false}>
                {(b, k) => {
                  const y = () => Y_ABAJO + k * (ALTO_BARRA + 22);
                  return (
                    <g>
                      <text
                        x={BORDE}
                        y={y() + 12}
                        class="fill-muted-foreground text-[13px]"
                      >
                        {b().nombre}: {conMiles(b().valor)}
                      </text>
                      <rect
                        x={BORDE}
                        y={y() + 18}
                        width={b().ancho}
                        height={ALTO_BARRA - 6}
                        rx="4"
                        class={[
                          "transition-[width] duration-300",
                          k === 1 ? "fill-gold" : "fill-foreground/40",
                        ]}
                      />
                    </g>
                  );
                }}
              </For>
            </Show>
          </Show>
        }
      >
        <For each={casillas()}>
          {(c) => {
            const probada = () => !props.oculto() && c.orden <= paso().probados;
            const actual = () =>
              !props.oculto() &&
              paso().par?.[0] === c.fila &&
              paso().par?.[1] === c.col + 1;
            return (
              <rect
                x={xCasilla() + c.col * CASILLA + 1}
                y={Y_ABAJO + c.fila * CASILLA}
                width={CASILLA - 2}
                height={CASILLA - 2}
                rx="3"
                stroke-width="1"
                class={[
                  "transition-colors duration-200",
                  actual()
                    ? "fill-gold stroke-gold"
                    : probada()
                      ? "fill-foreground/40 stroke-foreground/40"
                      : "fill-transparent stroke-border",
                ]}
              />
            );
          }}
        </For>
      </Show>
    </svg>
  );
}

const R_VERTICE = 22;
const R_NUEVO = 9;
const SEPARA = 15;

function puntosDe(c: Cadena, p: Punto, q: Punto, gemela: boolean): Punto[] {
  const d = Math.hypot(q.x - p.x, q.y - p.y) || 1;
  const [nx, ny] = gemela
    ? [(-(q.y - p.y) / d) * SEPARA, ((q.x - p.x) / d) * SEPARA]
    : [0, 0];
  return Array.from({ length: c.peso + 1 }, (_, k) => {
    const t = k / c.peso;
    const s = k === 0 || k === c.peso ? 0 : 1;
    return {
      x: p.x + (q.x - p.x) * t + nx * s,
      y: p.y + (q.y - p.y) * t + ny * s,
    };
  });
}

export function EscenarioPesos(props: {
  paso: () => PasoPesos;
  oculto: () => boolean;
  ancho: () => number;
}) {
  const paso = props.paso;
  const g = () => paso().original;
  const alto = () => (props.ancho() < 480 ? 300 : 340);
  const lugares = createMemo(() =>
    colocar(g(), { ancho: props.ancho(), alto: alto(), radio: R_VERTICE + 4 }),
  );
  const lugar = (k: number) => lugares()[g().vertices[k]!] ?? { x: 0, y: 0 };

  const cadenas = createMemo(() =>
    paso().red.cadenas.map((c) => {
      const gemela = g().aristas.some(
        (x) => x.a === g().vertices[c.b] && x.b === g().vertices[c.a],
      );
      return { c, gemela };
    }),
  );
  const hecha = (c: Cadena) => paso().hechas.includes(c.arista);
  const rutaRed = () => (props.oculto() ? undefined : paso().rutaRed);
  const hopEnRuta = (u: number, v: number) => {
    const r = rutaRed();
    if (!r) return false;
    const i = r.indexOf(u);
    return i >= 0 && r[i + 1] === v;
  };
  const aristaEnRuta = (c: Cadena) => {
    const r = props.oculto() ? undefined : paso().ruta;
    if (!r || paso().rutaRed) return false;
    const i = r.indexOf(g().vertices[c.a]!);
    return i >= 0 && r[i + 1] === g().vertices[c.b];
  };
  const estado = (v: number) => {
    if (props.oculto()) return "normal";
    if (paso().frente.includes(v) && paso().fase === "capa") return "frente";
    return paso().alcance[v] === undefined ? "normal" : "visto";
  };
  const claseDe = (v: number) =>
    ({
      normal: "escena-cubeta",
      frente: "escena-cubeta",
      visto: "fill-foreground/15 stroke-foreground/60",
    })[estado(v)]!;

  return (
    <svg
      role="img"
      aria-label={`Grafo con ${g().vertices.length} vértices y ${paso().hechas.length} de ${g().aristas.length} aristas transformadas en cadenas.`}
      viewBox={`0 0 ${props.ancho()} ${alto()}`}
      class="block h-auto w-full text-foreground"
    >
      <For each={cadenas()} keyed={false}>
        {(item) => {
          const c = () => item().c;
          const puntos = () =>
            puntosDe(c(), lugar(c().a), lugar(c().b), item().gemela);
          const nodos = () => [c().a, ...c().interiores, c().b];
          const entero = () =>
            tramo(lugar(c().a), lugar(c().b), R_VERTICE + 1, R_VERTICE + 1);
          return (
            <g>
              <g
                class={[
                  "transition-opacity duration-300",
                  hecha(c()) ? "opacity-0" : "",
                ]}
              >
                <path
                  d={entero().linea}
                  fill="none"
                  stroke-width={aristaEnRuta(c()) ? 3.5 : 2}
                  class={aristaEnRuta(c()) ? "stroke-gold" : "stroke-border"}
                />
                <path
                  d={entero().flecha}
                  class={
                    aristaEnRuta(c()) ? "fill-gold" : "fill-muted-foreground"
                  }
                />
                <g
                  transform={`translate(${entero().medio.x} ${entero().medio.y})`}
                >
                  <rect
                    x={-13}
                    y={-11}
                    width={26}
                    height={22}
                    rx="7"
                    stroke-width="1"
                    class="fill-background stroke-border"
                  />
                  <text
                    text-anchor="middle"
                    dominant-baseline="central"
                    class="fill-foreground font-mono text-[14px] font-semibold"
                  >
                    {c().peso}
                  </text>
                </g>
              </g>
              <g
                class={[
                  "transition-opacity delay-200 duration-300",
                  hecha(c()) ? "" : "opacity-0",
                ]}
              >
                <For each={nodos().slice(1)} keyed={false}>
                  {(v, k) => {
                    const dibujo = () =>
                      tramo(
                        puntos()[k]!,
                        puntos()[k + 1]!,
                        k === 0 ? R_VERTICE + 1 : R_NUEVO + 1,
                        k === c().peso - 1 ? R_VERTICE + 1 : R_NUEVO + 1,
                        7,
                      );
                    const enRuta = () => hopEnRuta(nodos()[k]!, v());
                    return (
                      <g>
                        <path
                          d={dibujo().linea}
                          fill="none"
                          stroke-width={enRuta() ? 3.5 : 2}
                          class={enRuta() ? "stroke-gold" : "stroke-border"}
                        />
                        <path
                          d={dibujo().flecha}
                          class={
                            enRuta() ? "fill-gold" : "fill-muted-foreground"
                          }
                        />
                      </g>
                    );
                  }}
                </For>
              </g>
              <For each={c().interiores} keyed={false}>
                {(v, k) => (
                  <Vuelo
                    x={() => (hecha(c()) ? puntos()[k + 1]!.x : lugar(c().a).x)}
                    y={() => (hecha(c()) ? puntos()[k + 1]!.y : lugar(c().a).y)}
                    class={[
                      "transition-opacity duration-300",
                      { "opacity-0": !hecha(c()) },
                    ]}
                  >
                    <circle
                      r={R_NUEVO}
                      stroke-width="1.5"
                      data-foco={estado(v()) === "frente" ? "" : undefined}
                      class={["transition-colors duration-200", claseDe(v())]}
                    />
                    <text
                      text-anchor="middle"
                      dominant-baseline="central"
                      class="fill-foreground font-mono text-[11px] font-semibold"
                    >
                      {nombreNuevo(g(), v())}
                    </text>
                  </Vuelo>
                )}
              </For>
            </g>
          );
        }}
      </For>
      <For each={g().vertices} keyed={false}>
        {(nombre, k) => {
          const d = () => paso().alcance[k];
          return (
            <g transform={`translate(${lugar(k).x} ${lugar(k).y})`}>
              <circle
                r={R_VERTICE}
                stroke-width={estado(k) === "frente" ? 3.5 : 2}
                data-foco={estado(k) === "frente" ? "" : undefined}
                class={["transition-colors duration-200", claseDe(k)]}
              />
              <text
                text-anchor="middle"
                dominant-baseline="central"
                class="fill-foreground font-mono text-[16px] font-semibold"
              >
                {nombre()}
              </text>
              <Show when={d() !== undefined && !props.oculto()}>
                <g
                  transform={`translate(${R_VERTICE * 0.8} ${-R_VERTICE * 0.8})`}
                >
                  <rect
                    x={-11}
                    y={-10}
                    width={22}
                    height={20}
                    rx="10"
                    stroke-width="1"
                    class="fill-background stroke-border"
                  />
                  <text
                    text-anchor="middle"
                    dominant-baseline="central"
                    class="fill-foreground font-mono text-[13px] font-semibold"
                  >
                    {d()}
                  </text>
                </g>
              </Show>
            </g>
          );
        }}
      </For>
    </svg>
  );
}

const ALTO_RIEL = 92;
const Y_PIEZA = 24;
const ALTO_PIEZA = 58;
const HUECO_FLECHA = 44;

function PiezaProblema(props: {
  nombre: string;
  k: () => string;
  x: () => number;
  ancho: () => number;
}) {
  return (
    <Vuelo x={props.x} y={() => Y_PIEZA}>
      <rect
        width={props.ancho()}
        height={ALTO_PIEZA}
        rx="12"
        stroke-width="1.5"
        class="escena-cubeta"
      />
      <text
        x={props.ancho() / 2}
        y={22}
        text-anchor="middle"
        class="fill-foreground text-[14px] font-semibold"
      >
        {props.nombre}
      </text>
      <text
        x={props.ancho() / 2}
        y={43}
        text-anchor="middle"
        class="fill-muted-foreground font-mono text-[14px]"
      >
        {props.k()}
      </text>
    </Vuelo>
  );
}

export function RielFlecha(props: {
  paso: () => PasoFlecha;
  oculto: () => boolean;
  ancho: () => number;
}) {
  const paso = props.paso;
  const pieza = () => (props.ancho() - HUECO_FLECHA) / 2 - 2;
  const izq = () => 1;
  const der = () => props.ancho() - pieza() - 1;
  const visible = () => paso().flechaVisible && !props.oculto();
  const cubiertaIzq = () => paso().origen === "cubierta";
  const kDe = (lado: "cubierta" | "independiente") => {
    const p = paso();
    const k = lado === p.origen ? p.kOrigen : p.kDestino;
    if (!visible() && lado !== p.origen) return "?";
    return `tamaño ${k}`;
  };
  const medio = () => props.ancho() / 2;
  return (
    <svg
      role="img"
      aria-label={
        visible()
          ? `Reducción de ${paso().origen} a ${paso().origen === "cubierta" ? "independiente" : "cubierta"}.`
          : "Dos problemas, y falta decidir la dirección de la flecha."
      }
      viewBox={`0 0 ${props.ancho()} ${ALTO_RIEL}`}
      class="block h-auto w-full text-foreground"
    >
      <Show when={visible()}>
        <text
          x={izq() + pieza() / 2}
          y={15}
          text-anchor="middle"
          class="fill-muted-foreground font-mono text-[13px]"
        >
          A
        </text>
        <text
          x={der() + pieza() / 2}
          y={15}
          text-anchor="middle"
          class="fill-muted-foreground font-mono text-[13px]"
        >
          B
        </text>
      </Show>
      <PiezaProblema
        nombre="Cubierta"
        k={() => kDe("cubierta")}
        x={() => (cubiertaIzq() ? izq() : der())}
        ancho={pieza}
      />
      <PiezaProblema
        nombre="Independiente"
        k={() => kDe("independiente")}
        x={() => (cubiertaIzq() ? der() : izq())}
        ancho={pieza}
      />
      <Show
        when={visible()}
        fallback={
          <text
            x={medio()}
            y={Y_PIEZA + ALTO_PIEZA / 2}
            text-anchor="middle"
            dominant-baseline="central"
            class="fill-muted-foreground font-mono text-[20px] font-semibold"
          >
            ?
          </text>
        }
      >
        <path
          d={`M${medio() - 14} ${Y_PIEZA + ALTO_PIEZA / 2} H${medio() + 4}`}
          fill="none"
          stroke-width="3"
          class="stroke-gold"
        />
        <path
          d={`M${medio() + 16} ${Y_PIEZA + ALTO_PIEZA / 2} l-12 -7 v14 Z`}
          class="fill-gold"
        />
      </Show>
    </svg>
  );
}

const FILA = 62;
const ALTO_PILDORA = 34;
const Y_FAMILIA = 34;
const MARCO = 8;
const Y_P = Y_FAMILIA + 5 * FILA + 2;
const ALTO_P = 74;
const ALTO_FAMILIA = Y_P + ALTO_P + 14;

const largoDe = (nombre: string) => nombre.length * 6.7 + 16;

export function EscenarioFamilia(props: {
  paso: () => PasoFamilia;
  ancho: () => number;
  alElegir: (id: string) => void;
}) {
  const paso = props.paso;
  const interior = () => props.ancho() - 2 * (MARCO + 8);
  const xDe = (p: Problema) => MARCO + 8 + p.x * interior();
  const yDe = (p: Problema) => Y_FAMILIA + p.fila * FILA;
  const de = (id: string) => FAMILIA.problemas.find((p) => p.id === id)!;
  const caido = (id: string) => paso().caidos.includes(id);
  const flechaViva = (a: string, b: string) =>
    paso().flechas.some(([x, y]) => x === a && y === b);

  const unidas = () => paso().pIgualNp;
  const yP = () => (unidas() ? MARCO + 2 : Y_P);
  const altoP = () => (unidas() ? ALTO_FAMILIA - 2 * MARCO - 6 : ALTO_P);

  return (
    <svg
      role="group"
      aria-label={`Mapa de reducciones. Cayeron ${paso().caidos.length} de ${FAMILIA.problemas.length} problemas.`}
      viewBox={`0 0 ${props.ancho()} ${ALTO_FAMILIA}`}
      class="block h-auto w-full text-foreground"
    >
      <rect
        x={MARCO}
        y={MARCO}
        width={props.ancho() - 2 * MARCO}
        height={ALTO_FAMILIA - 2 * MARCO}
        rx="16"
        stroke-width="1.5"
        class="fill-transparent stroke-border"
      />
      <text
        x={MARCO + 12}
        y={MARCO + 18}
        class="fill-muted-foreground font-mono text-[14px] font-semibold"
      >
        NP
      </text>
      <rect
        x={MARCO + 6}
        y={yP()}
        width={props.ancho() - 2 * MARCO - 12}
        height={altoP()}
        rx="12"
        stroke-width="1.5"
        stroke-dasharray={unidas() ? undefined : "5 5"}
        class={[
          "transition-all duration-500",
          unidas()
            ? "fill-gold/10 stroke-gold"
            : "fill-foreground/5 stroke-foreground/40",
        ]}
      />
      <text
        x={MARCO + 16}
        y={Y_P + 19}
        class="fill-muted-foreground font-mono text-[14px] font-semibold"
      >
        {unidas() ? "P = NP" : "P"}
      </text>
      <For each={FAMILIA.fuera} keyed={false}>
        {(nombre, k) => (
          <text
            x={MARCO + 16 + (k * (props.ancho() - 2 * MARCO - 26)) / 3}
            y={Y_P + 50}
            class="fill-foreground text-[12px]"
          >
            {nombre()}
          </text>
        )}
      </For>

      <For each={FAMILIA.flechas} keyed={false}>
        {(f) => {
          const [a, b] = f();
          const [p, q] = [de(a), de(b)];
          const dibujo = () => {
            const mismaFila = p.fila === q.fila;
            const desde = mismaFila
              ? { x: xDe(p) + largoDe(p.nombre) / 2, y: yDe(p) }
              : { x: xDe(p), y: yDe(p) + ALTO_PILDORA / 2 };
            const hasta = mismaFila
              ? { x: xDe(q) - largoDe(q.nombre) / 2, y: yDe(q) }
              : { x: xDe(q), y: yDe(q) - ALTO_PILDORA / 2 };
            return tramo(desde, hasta, 1, 1, 7);
          };
          const viva = () => flechaViva(a, b);
          const pasada = () => caido(a) && caido(b);
          return (
            <g>
              <path
                d={dibujo().linea}
                fill="none"
                stroke-width={viva() ? 3 : 1.5}
                class={[
                  "transition-colors duration-200",
                  viva()
                    ? "stroke-gold"
                    : pasada()
                      ? "stroke-foreground/60"
                      : "stroke-border",
                ]}
              />
              <path
                d={dibujo().flecha}
                class={
                  viva()
                    ? "fill-gold"
                    : pasada()
                      ? "fill-foreground/60"
                      : "fill-muted-foreground"
                }
              />
            </g>
          );
        }}
      </For>

      <For each={FAMILIA.problemas} keyed={false}>
        {(p) => {
          const elegir = () => props.alElegir(p().id);
          const nuevo = () => paso().nuevos.includes(p().id);
          const w = () => largoDe(p().nombre);
          return (
            <g
              role="button"
              tabindex={0}
              aria-label={`${p().nombre}${caido(p().id) ? ", cayó" : ""}. Elegirlo como el problema con algoritmo rápido.`}
              onClick={elegir}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  elegir();
                }
              }}
              class="cursor-pointer focus-ring"
            >
              <rect
                x={xDe(p()) - w() / 2}
                y={yDe(p()) - 22}
                width={w()}
                height={44}
                class="fill-transparent"
              />
              <rect
                x={xDe(p()) - w() / 2}
                y={yDe(p()) - ALTO_PILDORA / 2}
                width={w()}
                height={ALTO_PILDORA}
                rx="10"
                stroke-width={caido(p().id) ? 2 : 1.5}
                data-foco={nuevo() ? "" : undefined}
                class={[
                  "transition-colors duration-200",
                  caido(p().id) && !nuevo()
                    ? "fill-foreground/15 stroke-foreground/60"
                    : "escena-cubeta",
                ]}
              />
              <text
                x={xDe(p())}
                y={yDe(p())}
                text-anchor="middle"
                dominant-baseline="central"
                class={[
                  "fill-foreground text-[12px]",
                  caido(p().id) ? "font-semibold" : "",
                ]}
              >
                {p().nombre}
              </text>
            </g>
          );
        }}
      </For>
    </svg>
  );
}

const ETIQUETA: Record<string, string> = {
  "al-menos": "Al menos un color",
  "como-mucho": "Como mucho uno",
  arista: "No el mismo color",
};

const CLASE_CLAUSULA: Record<EstadoClausula, string> = {
  abierta: "",
  cumplida: "opacity-50",
  rota: "border border-destructive text-destructive",
};

export function Formula(props: { paso: () => PasoColores }) {
  const paso = props.paso;
  const formula = createMemo(() => paso().formula!);
  const filas = () =>
    paso().grafo.vertices.map((v, i) => ({
      v,
      celdas: Array.from({ length: paso().k }, (_, c) => i * paso().k + c + 1),
    }));
  const grupos = createMemo(() =>
    (["al-menos", "como-mucho", "arista"] as const).map((familia) => ({
      familia,
      clausulas: formula()
        .clausulas.map((c, i) => ({ c, i }))
        .filter(({ c }) => c.familia === familia),
    })),
  );
  const marca = (variable: number) => {
    const v = paso().valores?.[variable];
    return v === undefined ? "" : v ? " sí" : " no";
  };
  return (
    <div class="flex flex-col gap-3">
      <div class="flex flex-col gap-1">
        <span class="type-caption text-muted-foreground">
          Variables: la fila es el vértice, la columna el color
        </span>
        <For each={filas()}>
          {(f) => (
            <div class="flex items-center gap-1.5">
              <span class="w-16 shrink-0 type-caption text-muted-foreground">
                Vértice {f.v}
              </span>
              <For each={f.celdas}>
                {(n) => (
                  <span
                    data-activa={paso().valores?.[n] === true ? "" : undefined}
                    class="escena-estacion min-w-14 flex-1 rounded-lg px-2 py-1 text-center font-mono text-sm sm:max-w-24"
                  >
                    {n}
                    {marca(n)}
                  </span>
                )}
              </For>
            </div>
          )}
        </For>
      </div>
      <For each={grupos()}>
        {(g) => (
          <Show when={g.clausulas.some(({ i }) => i < (paso().visibles ?? 0))}>
            <div class="flex flex-col gap-1">
              <span class="type-caption text-muted-foreground">
                {ETIQUETA[g.familia]}
              </span>
              <ol class="m-0 flex list-none flex-wrap gap-1 p-0">
                <For
                  each={g.clausulas.filter(
                    ({ i }) => i < (paso().visibles ?? 0),
                  )}
                >
                  {({ c, i }) => (
                    <li
                      data-activa={paso().clausula === i ? "" : undefined}
                      class={`escena-estacion rounded-lg px-2 py-0.5 font-mono text-sm transition-opacity duration-200 ${
                        CLASE_CLAUSULA[paso().estados?.[i] ?? "abierta"]
                      }`}
                    >
                      {c.literales.join(" ")}
                    </li>
                  )}
                </For>
              </ol>
            </div>
          </Show>
        )}
      </For>
    </div>
  );
}
