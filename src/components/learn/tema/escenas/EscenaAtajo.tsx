/** @jsxImportSource @solidjs/web */
import { For, Match, Show, Switch, createMemo, createSignal } from "solid-js";
import { leerNumeros } from "@lib/study/escenas/alg-entrada";
import type { Arista, Caja } from "@lib/study/escenas/alg-grafo";
import {
  REJILLA_SUMA,
  REJILLA_TRAMPA,
  REJILLA_VUELTA,
  SUMA,
  TRAMPA,
  colocarSeguro,
  medirRecta,
  num,
  trazarConstante,
  trazarTarde,
  trazarVueltas,
  verD,
  type PasoConstante,
  type PasoTarde,
  type PasoVueltas,
  type RutaEnRecta,
} from "@lib/study/escenas/caminos-con-negativos";
import { Lateral } from "./comun";
import {
  CampoDatos,
  Dato,
  Relato,
  Vuelo,
  usarAncho,
  usarPasos,
} from "./alg-pasos";
import {
  DibujoGrafo,
  type EstadoArista,
  type EstadoVertice,
} from "./alg-grafo";

export type Capitulo = "tarde" | "constante" | "vuelta";

const NOTA = "m-0 type-caption text-muted-foreground";
const ALTO_GRAFO = 210;
const CABEZA = 24;
const PIE = 40;
const CON_NUMEROS = 3;
const SALTO_ALTO = 19;
const SALTO_BAJO = 8;

const salto = (mas: number) => (mas <= CON_NUMEROS ? SALTO_ALTO : SALTO_BAJO);

function Recta(props: {
  rutas: () => readonly RutaEnRecta[];
  todas: () => readonly RutaEnRecta[];
  largos: () => readonly number[];
  conAristas?: boolean;
}) {
  let caja: HTMLDivElement | undefined;
  const ancho = usarAncho(() => caja, 640);
  const medida = createMemo(() => medirRecta(props.todas(), ancho()));
  const altoFila = (k: number) => {
    const mas = props.largos()[k] ?? 1;
    return CABEZA + mas * salto(mas) + 34;
  };
  const yFila = (k: number) => {
    let y = 0;
    for (let i = 0; i < k; i += 1) y += altoFila(i);
    return y;
  };
  const alto = () => yFila(props.largos().length) + PIE;
  const x = (v: number) => medida().x(v);
  const parada = (r: RutaEnRecta, k: number) =>
    r.tramos.slice(0, k).reduce((s, w) => s + w, 0);

  return (
    <div ref={caja} class="w-full">
      <svg
        role="img"
        aria-label={`Rutas sobre una recta numérica: ${props
          .rutas()
          .map(
            (r) =>
              `${r.etiqueta} pesa ${num(r.total)}${r.gana ? ", la más barata" : ""}`,
          )
          .join("; ")}.`}
        viewBox={`0 0 ${ancho()} ${alto()}`}
        class="block h-auto w-full text-foreground"
      >
        <line
          x1={x(0)}
          x2={x(0)}
          y1={0}
          y2={alto() - PIE + 4}
          stroke-dasharray="3 5"
          class="stroke-border"
        />
        <text
          x={x(0)}
          y={alto() - PIE + 18}
          text-anchor="middle"
          class="fill-muted-foreground font-mono text-[12px]"
        >
          0
        </text>
        <text x={4} y={alto() - 6} class="fill-muted-foreground text-[12px]">
          ← más barato
        </text>
        <text
          x={ancho() - 4}
          y={alto() - 6}
          text-anchor="end"
          class="fill-muted-foreground text-[12px]"
        >
          más caro →
        </text>
        <For each={props.rutas()} keyed={false}>
          {(ruta, k) => {
            const y = () => yFila(k);
            const paso = () => salto(props.largos()[k] ?? 1);
            const conNumeros = () => (props.largos()[k] ?? 1) <= CON_NUMEROS;
            const cuantos = () => ruta().tramos.length;
            return (
              <g>
                <text
                  x={4}
                  y={y() + 15}
                  class={[
                    "fill-foreground font-mono text-[13px]",
                    ruta().gana ? "font-bold" : "",
                  ]}
                >
                  {ruta().etiqueta}
                  {ruta().gana ? " · la más barata" : ""}
                </text>
                <Show when={props.conAristas}>
                  <text
                    x={ancho() - 4}
                    y={y() + 15}
                    text-anchor="end"
                    class="fill-muted-foreground font-mono text-[12px]"
                  >
                    {cuantos()} aristas
                  </text>
                </Show>
                <For each={ruta().tramos} keyed={false}>
                  {(w, i) => {
                    const desde = () => x(parada(ruta(), i));
                    const hasta = () => x(parada(ruta(), i) + w());
                    const fila = () => y() + CABEZA + 6 + i * paso();
                    return (
                      <g>
                        <rect
                          x={Math.min(desde(), hasta())}
                          y={fila() - 2}
                          width={Math.abs(hasta() - desde())}
                          height={4}
                          rx="2"
                          class={[
                            "transition-[x,width] duration-300 motion-reduce:transition-none",
                            w() < 0 ? "fill-destructive" : "fill-foreground/50",
                          ]}
                        />
                        <Vuelo x={hasta} y={fila}>
                          <Show
                            when={w() !== 0}
                            fallback={
                              <circle r="4" class="fill-foreground/50" />
                            }
                          >
                            <path
                              d={
                                w() < 0
                                  ? "M-7 0 L1 -5 L1 5 Z"
                                  : "M7 0 L-1 -5 L-1 5 Z"
                              }
                              class={
                                w() < 0
                                  ? "fill-destructive"
                                  : "fill-foreground/50"
                              }
                            />
                          </Show>
                          <Show when={conNumeros()}>
                            <text
                              x={w() < 0 ? -11 : 11}
                              dominant-baseline="central"
                              text-anchor={w() < 0 ? "end" : "start"}
                              class="fill-foreground font-mono text-[12px]"
                            >
                              {w() > 0 ? `+${w()}` : num(w())}
                            </text>
                          </Show>
                        </Vuelo>
                      </g>
                    );
                  }}
                </For>
                <Vuelo
                  x={() => x(ruta().total)}
                  y={() => y() + CABEZA + 16 + cuantos() * paso()}
                >
                  <rect
                    x={-22}
                    y={-12}
                    width={44}
                    height={24}
                    rx="12"
                    stroke-width="1.5"
                    data-foco={ruta().gana ? "" : undefined}
                    class="escena-cubeta transition-colors duration-200"
                  />
                  <text
                    text-anchor="middle"
                    dominant-baseline="central"
                    class="fill-foreground font-mono text-[14px] font-semibold"
                  >
                    {cuantos() ? num(ruta().total) : "?"}
                  </text>
                </Vuelo>
              </g>
            );
          }}
        </For>
      </svg>
    </div>
  );
}

const rotulo = (w: number | undefined) => num(w ?? 0);

const raizClase = "escena vidrio not-prose flex flex-col gap-4 p-3 sm:p-5";

const lineasPor = <F extends string>(
  codigo: readonly { texto: string; fases?: readonly F[] }[],
  fase: () => F,
  retenida: () => boolean,
) =>
  codigo.map((l) => ({
    texto: l.texto,
    activa: !retenida() && (l.fases?.includes(fase()) ?? false),
  }));

const CODIGO_TARDE: { texto: string; fases?: readonly PasoTarde["fase"][] }[] =
  [
    { texto: "función dijkstra(g, s):" },
    { texto: "    d[s] ← 0, todo lo demás nada", fases: ["inicio"] },
    { texto: "    mientras queden vértices sin fijar:" },
    { texto: "        u ← el más cercano sin fijar", fases: ["elige", "fija"] },
    { texto: "        fijar u  # su d ya no cambia", fases: ["fija", "tarde"] },
    {
      texto: "        para cada (v, w) en vecinos(g, u):",
      fases: ["fija", "tarde"],
    },
    {
      texto: "            si v está sin fijar y d[u] + w < d[v]:",
      fases: ["fija", "tarde"],
    },
    { texto: "                d[v] ← d[u] + w", fases: ["fija"] },
    { texto: "    devolver d", fases: ["fin", "resto"] },
  ];

function Tarde() {
  let raiz: HTMLDivElement | undefined;
  const r = usarPasos<PasoTarde>(
    () => raiz,
    () => trazarTarde(),
  );
  const paso = r.paso;
  const vertice = (v: string): EstadoVertice => {
    const p = paso();
    const fijo = p.fijados.includes(v);
    const valor = verD(p.d[v]);
    return {
      tono: p.foco === v ? "foco" : fijo ? "hecho" : "normal",
      nota: fijo ? `${valor} ✓` : valor,
      detalle: `distancia ${valor}${fijo ? ", fijado" : ""}`,
    };
  };
  const arista = (a: Arista): EstadoArista => {
    const p = paso();
    const miro = p.arista?.a === a.a && p.arista?.b === a.b;
    return {
      rotulo: rotulo(a.peso),
      ...(miro ? { tono: "alerta" as const, resaltada: true } : {}),
    };
  };
  return (
    <div ref={raiz} onKeyDown={r.teclas} class={raizClase}>
      <div class="flex flex-wrap items-stretch gap-2">
        <Dato
          nombre="Fijados"
          valor={paso().fijados.join(", ") || "—"}
          activa={paso().fase === "fija"}
        />
        <Dato nombre="d[1]" valor={verD(paso().d["1"])} />
        <Dato nombre="d[2]" valor={verD(paso().d["2"])} />
      </div>
      <DibujoGrafo
        grafo={() => TRAMPA}
        alto={() => ALTO_GRAFO}
        colocacion={(m: Caja) => colocarSeguro(TRAMPA, REJILLA_TRAMPA, m)}
        descripcion={() =>
          `Grafo de 3 vértices. Fijados: ${paso().fijados.join(", ") || "ninguno"}.`
        }
        vertice={vertice}
        arista={arista}
      />
      <Recta
        rutas={() => paso().rutas}
        todas={() => r.pasos().at(-1)!.rutas}
        largos={() =>
          r
            .pasos()
            .at(-1)!
            .rutas.map((x) => x.tramos.length)
        }
      />
      <p class={NOTA}>
        ✓ es un vértice fijado. Abajo, los caminos del 0 al 1 hasta donde el
        algoritmo los ha visto: cada flecha es una arista.
      </p>
      <Lateral
        ancla={() => raiz}
        codigo={() =>
          lineasPor(
            CODIGO_TARDE,
            () => paso().fase,
            () => Boolean(r.espera()),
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

const CODIGO_CONSTANTE: {
  texto: string;
  fases?: readonly PasoConstante["fase"][];
}[] = [
  { texto: "función truco(aristas, c):  # el error" },
  { texto: "    para cada (u, v, w) en aristas:", fases: ["sube"] },
  { texto: "        w ← w + c", fases: ["sube"] },
  { texto: "    devolver dijkstra(aristas)", fases: ["fin"] },
];

function Constante() {
  let raiz: HTMLDivElement | undefined;
  const [error, setError] = createSignal("");
  const r = usarPasos<PasoConstante>(
    () => raiz,
    () => trazarConstante(3),
  );
  const paso = r.paso;
  const leer = (texto: string) =>
    leerNumeros(texto, { min: 0, max: 9, largoMax: 1 });
  const enviar = (texto: string) => {
    const l = leer(texto);
    if (!l.ok) return setError(l.error);
    setError("");
    r.cargar(trazarConstante(l.valores[0]!));
  };
  const ganadora = () => paso().rutas.find((x) => x.gana)!;
  const enGanadora = (a: Arista) => {
    const c = ganadora().etiqueta.split(", ");
    return c.some((v, k) => k > 0 && c[k - 1] === a.a && v === a.b);
  };
  return (
    <div ref={raiz} onKeyDown={r.teclas} class={raizClase}>
      <div class="flex flex-wrap items-stretch gap-2">
        <Dato
          nombre="Suma en cada arista"
          valor={String(paso().c)}
          activa={paso().fase === "sube"}
        />
        <Dato nombre="0, 1, 2, 3" valor={num(paso().rutas[0]!.total)} />
        <Dato nombre="0, 3" valor={num(paso().rutas[1]!.total)} />
      </div>
      <DibujoGrafo
        grafo={() => SUMA}
        alto={() => ALTO_GRAFO}
        colocacion={(m: Caja) => colocarSeguro(SUMA, REJILLA_SUMA, m)}
        descripcion={() =>
          `Dos caminos de 0 a 3 con ${paso().c} sumado a cada arista.`
        }
        arista={(a) => ({
          rotulo: num((a.peso ?? 0) + paso().c),
          ...(enGanadora(a) ? { tono: "hecha" as const } : {}),
        })}
      />
      <Recta
        rutas={() => paso().rutas}
        todas={() => r.pasos().flatMap((p) => p.rutas)}
        largos={() => [3, 1]}
        conAristas
      />
      <CampoDatos
        etiqueta="Tu constante, de 0 a 9"
        inicial="3"
        accion="Sumar"
        error={error}
        alEnviar={enviar}
        ejemplos={[
          { nombre: "Sumar 1", texto: "1" },
          { nombre: "Sumar 5", texto: "5" },
          { nombre: "Sumar 9", texto: "9" },
        ]}
      />
      <Lateral
        ancla={() => raiz}
        codigo={() =>
          lineasPor(
            CODIGO_CONSTANTE,
            () => paso().fase,
            () => Boolean(r.espera()),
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

const CODIGO_VUELTA: {
  texto: string;
  fases?: readonly PasoVueltas["fase"][];
}[] = [
  { texto: "función con_vueltas(k):" },
  { texto: "    camino ← 0, 1, 4", fases: ["base"] },
  { texto: "    meter k veces el ciclo 1, 2, 3", fases: ["vuelta", "fin"] },
  {
    texto: "    devolver peso(camino) + k × peso(ciclo)",
    fases: ["vuelta", "fin"],
  },
];

function Vueltas() {
  let raiz: HTMLDivElement | undefined;
  const [error, setError] = createSignal("");
  const r = usarPasos<PasoVueltas>(
    () => raiz,
    () => trazarVueltas(1),
  );
  const paso = r.paso;
  const enviar = (texto: string) => {
    const l = leerNumeros(texto, { min: -9, max: 9, largoMax: 1 });
    if (!l.ok) return setError(l.error);
    setError("");
    r.cargar(trazarVueltas(l.valores[0]!));
  };
  const delCiclo = (a: Arista) =>
    [
      ["1", "2"],
      ["2", "3"],
      ["3", "1"],
    ].some(([u, v]) => a.a === u && a.b === v);
  const arista = (a: Arista): EstadoArista => ({
    rotulo: rotulo(a.peso),
    ...(paso().vueltas > 0 && delCiclo(a)
      ? { tono: paso().suma < 0 ? ("alerta" as const) : ("hecha" as const) }
      : {}),
  });
  return (
    <div ref={raiz} onKeyDown={r.teclas} class={raizClase}>
      <div class="flex flex-wrap items-stretch gap-2">
        <Dato nombre="Vueltas" valor={String(paso().vueltas)} />
        <Dato nombre="Peso del ciclo" valor={num(paso().suma)} />
        <Dato nombre="Peso del camino" valor={num(paso().rutas[1]!.total)} />
        <Dato
          nombre="Aristas (sin repetir, 4 o menos)"
          valor={String(paso().rutas[1]!.tramos.length)}
        />
      </div>
      <DibujoGrafo
        grafo={() => paso().grafo}
        alto={() => ALTO_GRAFO}
        colocacion={(m: Caja) => colocarSeguro(paso().grafo, REJILLA_VUELTA, m)}
        descripcion={() =>
          `Un camino del 0 al 4 con el ciclo 1, 2, 3, que pesa ${num(paso().suma)}.`
        }
        arista={arista}
      />
      <Recta
        rutas={() => paso().rutas}
        todas={() => r.pasos().flatMap((p) => p.rutas)}
        largos={() =>
          r
            .pasos()
            .at(-1)!
            .rutas.map((x) => x.tramos.length)
        }
        conAristas
      />
      <CampoDatos
        etiqueta="Peso de la arista 3 → 1, de −9 a 9"
        inicial="1"
        accion="Probar"
        error={error}
        alEnviar={enviar}
        ejemplos={[
          { nombre: "Ciclo positivo", texto: "1" },
          { nombre: "Ciclo que pesa 0", texto: "-2" },
          { nombre: "Ciclo negativo", texto: "-4" },
        ]}
      />
      <Lateral
        ancla={() => raiz}
        codigo={() =>
          lineasPor(
            CODIGO_VUELTA,
            () => paso().fase,
            () => Boolean(r.espera()),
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

export default function EscenaAtajo(props: { capitulo: Capitulo }) {
  return (
    <Switch>
      <Match when={props.capitulo === "tarde"}>
        <Tarde />
      </Match>
      <Match when={props.capitulo === "constante"}>
        <Constante />
      </Match>
      <Match when={props.capitulo === "vuelta"}>
        <Vueltas />
      </Match>
    </Switch>
  );
}
