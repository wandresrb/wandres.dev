/** @jsxImportSource @solidjs/web */
import { For, Show, createMemo, createSignal } from "solid-js";
import { leerNumeros } from "@lib/study/escenas/alg-entrada";
import {
  aPasoMano,
  ataca,
  conMiles,
  contarSinPoda,
  manoInicial,
  manoQuitar,
  manoTocar,
  trazarEspacio,
  trazarRecuento,
  trazarReinas,
  type Casilla,
  type NodoCrudo,
  type PasoReinas,
} from "@lib/study/escenas/vuelta-atras";
import { BOTON, DISCRETO, Lateral, PRINCIPAL } from "./comun";
import {
  CampoDatos,
  Dato,
  Relato,
  Vuelo,
  usarAncho,
  usarPasos,
} from "./alg-pasos";
import { ArbolBusqueda, BotonOpcion } from "./vuelta-atras-partes";

export type Capitulo = "mano" | "espacio" | "traza" | "fantasma" | "recuento";

interface Linea {
  texto: string;
  clave?: string;
}

const esquema = (quitar: boolean): Linea[] => [
  { texto: "función explorar(fila):", clave: "entra" },
  { texto: "    si fila = n:", clave: "base" },
  { texto: "        soluciones ← soluciones + 1", clave: "base" },
  { texto: "        devolver" },
  { texto: "    para columna desde 0 hasta n − 1:", clave: "bucle" },
  {
    texto: "        si es_compatible(fila, columna):  # la poda",
    clave: "poda",
  },
  { texto: "            colocar(fila, columna)  # hacer", clave: "hacer" },
  { texto: "            explorar(fila + 1)" },
  quitar
    ? {
        texto: "            quitar(fila, columna)  # deshacer",
        clave: "deshacer",
      }
    : { texto: "            # aquí faltaba quitar", clave: "deshacer" },
];

const LIMITES: Record<Capitulo, { min: number; max: number; inicial: number }> =
  {
    mano: { min: 4, max: 6, inicial: 4 },
    espacio: { min: 4, max: 8, inicial: 4 },
    traza: { min: 4, max: 5, inicial: 4 },
    fantasma: { min: 4, max: 6, inicial: 4 },
    recuento: { min: 4, max: 6, inicial: 4 },
  };

const CASILLA_MAX = 56;
const BORDE = 20;
const DOS_COLUMNAS = 640;

function pasosDe(c: Capitulo, n: number, quitar: boolean): PasoReinas[] {
  if (c === "espacio") return trazarEspacio(n);
  if (c === "traza")
    return trazarReinas(n, { hasta: "primera", preguntar: true });
  if (c === "fantasma") return trazarReinas(n, { quitar });
  if (c === "recuento") return trazarRecuento(n);
  return [aPasoMano(manoInicial(n))];
}

const CORONA = "M-11 8 L-13 -7 L-6 -1 L0 -11 L6 -1 L13 -7 L11 8 Z";

export default function EscenaReinas(props: { capitulo: Capitulo }) {
  const c = props.capitulo;
  let raiz: HTMLDivElement | undefined;
  let marco: HTMLDivElement | undefined;
  const limites = LIMITES[c];
  const [error, setError] = createSignal("");
  const [quitar, setQuitar] = createSignal(false);
  const [mano, setMano] = createSignal(manoInicial(limites.inicial));
  const r = usarPasos(
    () => raiz,
    () => pasosDe(c, limites.inicial, false),
  );
  const ancho = usarAncho(() => raiz);
  const anchoMarco = usarAncho(() => marco, 360);
  const paso = r.paso;
  const n = () => paso().n;
  const juntas = () => ancho() >= DOS_COLUMNAS;
  const casilla = createMemo(() =>
    Math.min(CASILLA_MAX, Math.floor((ancho() - 40 - BORDE) / n())),
  );
  const lado = () => BORDE + casilla() * n();
  const filas = createMemo(() => Array.from({ length: n() }, (_, k) => k));
  const xDe = (col: number) => BORDE + (col + 0.5) * casilla();
  const yDe = (fila: number) => BORDE + (fila + 0.5) * casilla();

  const puestas = createMemo<readonly Casilla[]>(() => [
    ...paso().reinas.map((col, fila) => [fila, col] as const),
    ...paso().fantasmas,
  ]);
  const mostrarAtaques = () =>
    !r.espera() && c !== "espacio" && c !== "recuento" && paso().fase !== "fin";
  const atacada = (fila: number, col: number) =>
    mostrarAtaques() &&
    fila >= paso().fila &&
    fila >= paso().reinas.length &&
    puestas().some((q) => ataca(q, fila, col));
  const choque = (fila: number, col: number) =>
    mostrarAtaques() &&
    paso().choques.some((h) => h.fila === fila && h.col === col);
  const tocable = (fila: number) =>
    c === "mano" && fila === paso().reinas.length;

  const aplicar = (m: ReturnType<typeof manoInicial>) => {
    setMano(m);
    r.cargar([aPasoMano(m)]);
  };
  const tocar = (col: number) => aplicar(manoTocar(mano(), col));

  const cargar = (tam: number, q: boolean) => {
    if (c === "mano") return aplicar(manoInicial(tam));
    r.cargar(pasosDe(c, tam, q));
  };
  const enviar = (texto: string) => {
    const l = leerNumeros(texto, {
      min: limites.min,
      max: limites.max,
      largoMin: 1,
      largoMax: 1,
    });
    if (!l.ok) return setError(l.error);
    setError("");
    cargar(l.valores[0]!, quitar());
  };
  const elegirQuitar = (q: boolean) => {
    setQuitar(q);
    cargar(n(), q);
  };

  const lineas = () =>
    esquema(c !== "fantasma" || quitar()).map((l) => ({
      texto: l.texto,
      activa:
        !r.espera() && l.clave !== undefined && paso().lineas.includes(l.clave),
    }));

  const nombrePlural = (v: number, uno: string, varios: string) =>
    v === 1 ? uno : varios;
  const resumen = () =>
    `Árbol de búsqueda: ${paso().colocaciones} ${nombrePlural(paso().colocaciones, "colocación", "colocaciones")}, ${paso().cortes} ${nombrePlural(paso().cortes, "rama cortada", "ramas cortadas")} y ${paso().soluciones} ${nombrePlural(paso().soluciones, "solución", "soluciones")}.`;
  const rotulo = (nodo: NodoCrudo) =>
    nodo.tipo === "exito" ? `[${nodo.ruta.join(",")}]` : undefined;

  const nivel = () => paso().nivel ?? 0;
  const enNivel = () => (nivel() ? n() ** nivel() : 0);
  const acumulado = () =>
    Array.from({ length: nivel() }, (_, k) => n() ** (k + 1)).reduce(
      (s, v) => s + v,
      0,
    );

  const datos = (): { nombre: string; valor: string; activa?: boolean }[] => {
    const p = paso();
    const soluciones = {
      nombre: "Soluciones",
      valor: String(p.soluciones),
      activa: p.fase === "solucion",
    };
    if (c === "espacio")
      return [
        { nombre: "Filas decididas", valor: `${nivel()} de ${n()}` },
        { nombre: "En este nivel", valor: conMiles(enNivel()) },
        { nombre: "Total", valor: conMiles(acumulado()), activa: true },
      ];
    if (c === "fantasma")
      return [
        { nombre: "Reinas en la lista", valor: String(p.reinas.length) },
        {
          nombre: "Marcas en el tablero",
          valor: String(p.marcas),
          activa: p.marcas !== p.reinas.length,
        },
        soluciones,
      ];
    const colocaciones = {
      nombre: "Colocaciones",
      valor: conMiles(p.colocaciones),
      activa: p.fase === "coloca",
    };
    return c === "recuento"
      ? [
          colocaciones,
          { nombre: "Sin poda", valor: conMiles(contarSinPoda(n())) },
          soluciones,
        ]
      : [
          colocaciones,
          {
            nombre: "Ramas cortadas",
            valor: String(p.cortes),
            activa: p.choques.length > 0,
          },
          soluciones,
        ];
  };

  return (
    <div
      ref={raiz}
      onKeyDown={r.teclas}
      class="escena vidrio not-prose flex flex-col gap-4 p-3 sm:p-5"
    >
      <div class="flex flex-wrap items-stretch gap-2">
        <For keyed={false} each={datos()}>
          {(d) => (
            <Dato nombre={d().nombre} valor={d().valor} activa={d().activa} />
          )}
        </For>
      </div>

      <div
        class={[
          "flex gap-4",
          juntas() ? "flex-row items-start" : "flex-col items-center",
        ]}
      >
        <svg
          role="group"
          aria-label={`Tablero de ${n()} por ${n()}. Reinas: ${
            paso().reinas.length
              ? paso()
                  .reinas.map((col, f) => `fila ${f}, columna ${col}`)
                  .join("; ")
              : "ninguna"
          }.`}
          viewBox={`0 0 ${lado() + 2} ${lado() + 2}`}
          width={lado() + 2}
          height={lado() + 2}
          class="max-w-full shrink-0 text-foreground"
        >
          <For keyed={false} each={filas()}>
            {(k) => (
              <>
                <text
                  x={xDe(k())}
                  y={13}
                  text-anchor="middle"
                  class="fill-muted-foreground font-mono text-[12px]"
                >
                  {k()}
                </text>
                <text
                  x={7}
                  y={yDe(k())}
                  text-anchor="middle"
                  dominant-baseline="central"
                  class="fill-muted-foreground font-mono text-[12px]"
                >
                  {k()}
                </text>
              </>
            )}
          </For>
          <For keyed={false} each={filas()}>
            {(fila) => (
              <For keyed={false} each={filas()}>
                {(col) => {
                  const mira = () =>
                    !r.espera() &&
                    paso().reinas.length - 1 === fila() &&
                    paso().reinas[fila()] === col() &&
                    (paso().fase === "coloca" || paso().fase === "solucion");
                  const activa = () => tocable(fila());
                  return (
                    <g>
                      <rect
                        x={BORDE + col() * casilla() + 1}
                        y={BORDE + fila() * casilla() + 1}
                        width={casilla() - 2}
                        height={casilla() - 2}
                        rx="6"
                        stroke-width="1.5"
                        data-foco={mira() ? "" : undefined}
                        data-elegible={
                          (mostrarAtaques() && fila() === paso().fila) ||
                          activa()
                            ? ""
                            : undefined
                        }
                        role={activa() ? "button" : undefined}
                        tabindex={activa() ? 0 : undefined}
                        aria-label={
                          activa()
                            ? `Fila ${fila()}, columna ${col()}${atacada(fila(), col()) ? ", atacada" : ""}`
                            : undefined
                        }
                        class={[
                          "escena-cubeta transition-colors duration-200",
                          activa() ? "cursor-pointer focus-ring" : "",
                        ]}
                        onClick={() => activa() && tocar(col())}
                        onKeyDown={(e) => {
                          if (!activa()) return;
                          if (e.key !== "Enter" && e.key !== " ") return;
                          e.preventDefault();
                          tocar(col());
                        }}
                      />
                      <Show
                        when={atacada(fila(), col()) || choque(fila(), col())}
                      >
                        <path
                          d={`M${xDe(col()) - 5} ${yDe(fila()) - 5} l10 10 M${xDe(col()) + 5} ${yDe(fila()) - 5} l-10 10`}
                          stroke-width={choque(fila(), col()) ? 2.5 : 1.25}
                          class={[
                            "pointer-events-none",
                            choque(fila(), col())
                              ? "stroke-destructive"
                              : "stroke-muted-foreground",
                          ]}
                        />
                      </Show>
                    </g>
                  );
                }}
              </For>
            )}
          </For>
          <Show when={mostrarAtaques()}>
            <For keyed={false} each={paso().choques}>
              {(h) => (
                <line
                  x1={xDe(h().atacante[1])}
                  y1={yDe(h().atacante[0])}
                  x2={xDe(h().col)}
                  y2={yDe(h().fila)}
                  stroke-width="1.5"
                  stroke-dasharray="4 3"
                  class="pointer-events-none stroke-destructive"
                />
              )}
            </For>
          </Show>
          <For keyed={false} each={paso().fantasmas}>
            {(q) => (
              <path
                d={CORONA}
                transform={`translate(${xDe(q()[1])} ${yDe(q()[0])}) scale(${casilla() / 44})`}
                stroke-width="1.5"
                stroke-dasharray="3 2"
                class="pointer-events-none fill-none stroke-destructive"
              />
            )}
          </For>
          <For keyed={false} each={filas()}>
            {(fila) => {
              let ultima = 0;
              const col = () => {
                const v = paso().reinas[fila()];
                if (v !== undefined) ultima = v;
                return ultima;
              };
              const puesta = () => paso().reinas[fila()] !== undefined;
              const nueva = () =>
                !r.espera() &&
                fila() === paso().reinas.length - 1 &&
                paso().fase !== "fin" &&
                c !== "recuento" &&
                c !== "espacio";
              return (
                <Vuelo
                  x={() => xDe(col())}
                  y={() => yDe(fila())}
                  class={[
                    "pointer-events-none transition-opacity duration-200",
                    { "opacity-0": !puesta() },
                  ]}
                >
                  <path
                    d={CORONA}
                    transform={`scale(${casilla() / 44})`}
                    class={nueva() ? "fill-gold" : "fill-foreground"}
                  />
                </Vuelo>
              );
            }}
          </For>
        </svg>

        <div ref={marco} class="flex w-full min-w-0 flex-1 flex-col gap-3">
          <Show when={c !== "espacio"}>
            <ArbolBusqueda
              nodos={() => paso().nodos}
              vistos={() => paso().vistos}
              actual={() => paso().actual}
              ancho={anchoMarco}
              descripcion={resumen}
              rotulo={rotulo}
              niveles={n}
            />
          </Show>
          <Show when={c === "espacio" || c === "recuento"}>
            <Franja
              n={n}
              nivel={() => (c === "espacio" ? nivel() : n())}
              nodos={() => (c === "recuento" ? paso().nodos : [])}
              vistos={() => paso().vistos}
              ancho={anchoMarco}
            />
          </Show>
        </div>
      </div>

      <Show when={c === "mano"}>
        <div class="flex flex-wrap items-center gap-2">
          <button
            type="button"
            class={
              paso().fase === "sin-salida" || paso().fase === "solucion"
                ? PRINCIPAL
                : BOTON
            }
            disabled={paso().reinas.length === 0}
            onClick={() => aplicar(manoQuitar(mano()))}
          >
            Quitar la última reina
          </button>
          <button
            type="button"
            class={DISCRETO}
            onClick={() => aplicar(manoInicial(n()))}
          >
            Empezar de nuevo
          </button>
        </div>
      </Show>

      <Show when={c === "fantasma"}>
        <div
          role="group"
          aria-label="Qué programa corre"
          class="flex flex-wrap gap-2"
        >
          <BotonOpcion activa={!quitar()} alElegir={() => elegirQuitar(false)}>
            <span class="type-label">Sin quitar</span>
          </BotonOpcion>
          <BotonOpcion activa={quitar()} alElegir={() => elegirQuitar(true)}>
            <span class="type-label">Con quitar</span>
          </BotonOpcion>
        </div>
      </Show>

      <Show when={c === "espacio" || c === "recuento"}>
        <p class="m-0 type-caption text-muted-foreground">
          {c === "espacio"
            ? "Cada franja es una fila del tablero, y cada corte de la franja, una colocación posible."
            : "Las franjas son el árbol sin poda. Lo marcado se recorrió; los huecos nunca se tuvieron que mirar."}
        </p>
      </Show>

      <CampoDatos
        etiqueta={`Tamaño del tablero, de ${limites.min} a ${limites.max}`}
        inicial={String(limites.inicial)}
        accion="Usar"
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

const ALTO_FRANJA = 18;
const AIRE = 4;
const LETRA = 7.4;
const DIVISION_MIN = 5;

function Franja(props: {
  n: () => number;
  nivel: () => number;
  nodos: () => readonly NodoCrudo[];
  vistos: () => number;
  ancho: () => number;
}) {
  const niveles = createMemo(() =>
    Array.from({ length: props.n() }, (_, k) => k + 1),
  );
  const etiqueta = (nivel: number) => conMiles(props.n() ** nivel);
  const izquierda = () => etiqueta(props.n()).length * LETRA + 8;
  const util = () => Math.max(60, props.ancho() - izquierda() - 2);
  const yDe = (nivel: number) => (nivel - 1) * (ALTO_FRANJA + AIRE);
  const alto = () => yDe(props.n()) + ALTO_FRANJA;
  const tramo = (ruta: readonly number[]) => {
    let x = 0;
    let w = 1;
    for (const col of ruta) {
      w /= props.n();
      x += col * w;
    }
    return { x: izquierda() + x * util(), w: w * util() };
  };
  const hechos = createMemo(() =>
    props.nodos().filter((m) => m.id > 0 && m.id < props.vistos()),
  );
  const divisiones = (nivel: number) => {
    const partes = props.n() ** nivel;
    if (util() / partes < DIVISION_MIN) return [];
    return Array.from({ length: partes - 1 }, (_, k) => k + 1).map(
      (k) => izquierda() + (k * util()) / partes,
    );
  };
  return (
    <svg
      role="img"
      aria-label={`El árbol completo por niveles: ${niveles()
        .map(etiqueta)
        .join(", ")} colocaciones.`}
      viewBox={`0 0 ${props.ancho()} ${alto()}`}
      class="block h-auto w-full text-foreground"
    >
      <For keyed={false} each={niveles()}>
        {(nivel) => (
          <Show when={nivel() <= props.nivel()}>
            <g>
              <text
                x={izquierda() - 8}
                y={yDe(nivel()) + ALTO_FRANJA / 2}
                text-anchor="end"
                dominant-baseline="central"
                class="fill-muted-foreground font-mono text-[12px]"
              >
                {etiqueta(nivel())}
              </text>
              <rect
                x={izquierda()}
                y={yDe(nivel())}
                width={util()}
                height={ALTO_FRANJA}
                class="fill-muted-foreground/40"
              />
              <For keyed={false} each={divisiones(nivel())}>
                {(x) => (
                  <line
                    x1={x()}
                    x2={x()}
                    y1={yDe(nivel())}
                    y2={yDe(nivel()) + ALTO_FRANJA}
                    stroke-width="1"
                    class="stroke-background"
                  />
                )}
              </For>
            </g>
          </Show>
        )}
      </For>
      <For keyed={false} each={hechos()}>
        {(m) => {
          const corte = () => m().tipo === "cortado" || m().tipo === "perdido";
          const t = () => tramo(m().ruta);
          return (
            <rect
              x={t().x}
              y={yDe(m().nivel)}
              width={t().w}
              height={
                corte()
                  ? yDe(props.n()) - yDe(m().nivel) + ALTO_FRANJA
                  : ALTO_FRANJA
              }
              class={corte() ? "fill-background" : "fill-foreground"}
            />
          );
        }}
      </For>
    </svg>
  );
}
