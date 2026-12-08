/** @jsxImportSource @solidjs/web */
import { For, Show } from "solid-js";
import { createSignal } from "@lib/reactivo";
import { leerNumeros } from "@lib/study/escenas/alg-entrada";
import {
  ascendente,
  leerCaso,
  leerSemilla,
  trazarAzar,
  trazarBuena,
  trazarCota,
  trazarPrimero,
  trazarReglas,
  trazarSemilla,
  type FilaEscalera,
  type PasoFilas,
  type ReglaFija,
} from "@lib/study/escenas/aleatorizados";
import { BOTON, Lateral, PRINCIPAL } from "./comun";
import {
  CampoDatos,
  Dato,
  Relato,
  Vuelo,
  usarAncho,
  usarPasos,
} from "./alg-pasos";

export type Capitulo =
  "primero" | "reglas" | "azar" | "buena" | "cota" | "semilla";

type Fase = PasoFilas["fase"];
type Linea = { texto: string; fases?: readonly Fase[] };

const SELECCION = (pivote: string): Linea[] => [
  { texto: "función seleccionar(a, k):" },
  { texto: `    p ← ${pivote}`, fases: ["elige"] },
  { texto: "    menores ← los valores menores que p", fases: ["elige"] },
  { texto: "    mayores ← los valores mayores que p", fases: ["elige"] },
  { texto: "    si k está en menores:" },
  { texto: "        devolver seleccionar(menores, k)" },
  { texto: "    si k cae justo en p:" },
  { texto: "        devolver p", fases: ["fin"] },
  { texto: "    devolver seleccionar(mayores, k − lo descartado)" },
];

const ADVERSARIO: Linea[] = [
  { texto: "función adversario(regla, n):" },
  { texto: "    vivas ← todas las posiciones", fases: ["inicio"] },
  { texto: "    v ← 1", fases: ["inicio"] },
  { texto: "    mientras queden vivas:" },
  { texto: "        p ← la posición que mira regla(vivas)", fases: ["elige"] },
  { texto: "        entrada[p] ← v  # el menor que queda", fases: ["elige"] },
  { texto: "        v ← v + 1", fases: ["elige"] },
  { texto: "        quitar p de vivas", fases: ["elige"] },
  { texto: "    devolver entrada", fases: ["fin"] },
];

const SERIE: Linea[] = [
  { texto: "suma ← 0", fases: ["inicio"] },
  { texto: "tamaño ← n", fases: ["inicio"] },
  { texto: "repetir:" },
  { texto: "    suma ← suma + 2 × tamaño  # 2 vueltas", fases: ["elige"] },
  { texto: "    tamaño ← 3/4 × tamaño", fases: ["elige"] },
  { texto: "# suma → 8n", fases: ["fin"] },
];

const CODIGO: Record<Capitulo, Linea[]> = {
  primero: SELECCION("a[0]"),
  reglas: ADVERSARIO,
  azar: SELECCION("un valor de a al azar"),
  buena: SELECCION("un valor de a al azar"),
  cota: SERIE,
  semilla: ADVERSARIO,
};

const REGLAS: { id: ReglaFija; nombre: string }[] = [
  { id: "primero", nombre: "El primero" },
  { id: "medio", nombre: "El del medio" },
  { id: "ultimo", nombre: "El último" },
  { id: "mediana3", nombre: "Mediana de tres" },
];

const JUGADAS = [
  "El adversario lee el código",
  "Escribe la entrada",
  "Se lanzan las monedas",
];

const N_LADDER = 16;
const SEMILLA = 3;

const INICIAL: Record<Capitulo, string> = {
  primero: "1 2 3 4 5 6 7 8; 8",
  reglas: "12",
  azar: String(SEMILLA),
  buena: `8, ${SEMILLA}`,
  cota: "1000",
  semilla: "7",
};

const EJEMPLOS: Record<Capitulo, { nombre: string; texto: string }[]> = {
  primero: [
    { nombre: "Al revés", texto: "8 7 6 5 4 3 2 1; 8" },
    { nombre: "Revuelto", texto: "5 1 8 3 7 2 6 4; 4" },
  ],
  reglas: [
    { nombre: "n = 6", texto: "6" },
    { nombre: "n = 16", texto: "16" },
  ],
  azar: [
    { nombre: "Semilla 11", texto: "11" },
    { nombre: "Semilla 42", texto: "42" },
  ],
  buena: [
    { nombre: "El menor", texto: "1, 5" },
    { nombre: "El mayor", texto: "16, 9" },
  ],
  cota: [{ nombre: "n = 64", texto: "64" }],
  semilla: [
    { nombre: "Semilla 42", texto: "42" },
    { nombre: "Semilla 1", texto: "1" },
  ],
};

const ETIQUETA: Record<Capitulo, { campo: string; accion: string }> = {
  primero: { campo: "Tu array ; k", accion: "Ejecutar" },
  reglas: { campo: "n, de 2 a 16", accion: "Escribir la entrada" },
  azar: { campo: "Semilla", accion: "Lanzar" },
  buena: { campo: "k, semilla", accion: "Lanzar" },
  cota: { campo: "n", accion: "Sumar" },
  semilla: { campo: "Semilla que se filtró", accion: "Escribir la entrada" },
};

const DER = 62;
const ALTO_CINTA = 66;
const CABECERA = 22;

export default function EscenaAdversario(props: { capitulo: Capitulo }) {
  const c = props.capitulo;
  let raiz: HTMLDivElement | undefined;
  const [error, setError] = createSignal("");
  const [regla, setRegla] = createSignal<ReglaFija>("primero");
  const [semilla, setSemilla] = createSignal(7);
  const [n, setN] = createSignal(12);
  const [otra, setOtra] = createSignal(false);

  const primeros = (): PasoFilas[] => {
    if (c === "primero") return trazarPrimero(ascendente(8), 8);
    if (c === "reglas") return trazarReglas(12, "primero");
    if (c === "azar") return trazarAzar(N_LADDER, SEMILLA);
    if (c === "buena") return trazarBuena(N_LADDER, 8, SEMILLA);
    if (c === "cota") return trazarCota(1000);
    return trazarSemilla(N_LADDER, 7, false);
  };
  const r = usarPasos(() => raiz, primeros);
  const ancho = usarAncho(() => raiz);
  const paso = r.paso;
  const W = () => ancho() - 40;
  const AX = () => W() - DER;
  const conCinta = () => paso().cinta.length > 0;
  const yFilas = () => (conCinta() ? ALTO_CINTA : 0) + CABECERA;
  const altoFila = () =>
    Math.max(16, Math.min(26, 300 / Math.max(paso().altura, 1)));
  const alto = () => yFilas() + paso().altura * altoFila() + 8;

  const xDe = (rango: number) => (rango / paso().rangos) * AX();
  const celda = () => Math.min(40, W() / Math.max(1, paso().cinta.length));
  const x0Cinta = () => (W() - celda() * paso().cinta.length) / 2;

  const filasVistas = (): readonly FilaEscalera[] => {
    const p = paso();
    return p.pendiente ? [...p.filas, p.pendiente] : p.filas;
  };
  const yFila = (i: number) => yFilas() + i * altoFila();
  const actual = () => filasVistas().at(-1);

  const enviar = (texto: string) => {
    if (c === "primero") {
      const l = leerCaso(texto, 0, false);
      if (!l.ok) return setError(l.error);
      setError("");
      return r.cargar(trazarPrimero(l.a, l.k));
    }
    if (c === "reglas" || c === "cota") {
      const l = leerNumeros(
        texto,
        c === "reglas"
          ? { min: 2, max: 16, largoMin: 1, largoMax: 1 }
          : { min: 8, max: 100000, largoMin: 1, largoMax: 1 },
      );
      if (!l.ok) return setError(l.error);
      setError("");
      setN(l.valores[0]!);
      return r.cargar(
        c === "reglas"
          ? trazarReglas(l.valores[0]!, regla())
          : trazarCota(l.valores[0]!),
      );
    }
    if (c === "buena") {
      const l = leerNumeros(texto, {
        min: 0,
        max: 999999,
        largoMin: 2,
        largoMax: 2,
      });
      if (!l.ok) return setError("Escribe k, de 1 a 16, y la semilla.");
      const [k, s] = [l.valores[0]!, l.valores[1]!];
      if (k < 1 || k > N_LADDER) return setError("k debe estar entre 1 y 16.");
      setError("");
      return r.cargar(trazarBuena(N_LADDER, k, s));
    }
    const l = leerSemilla(texto);
    if (!l.ok) return setError(l.error);
    setError("");
    setSemilla(l.valores[0]!);
    r.cargar(
      c === "azar"
        ? trazarAzar(N_LADDER, l.valores[0]!)
        : trazarSemilla(N_LADDER, l.valores[0]!, otra()),
    );
  };
  const elegirRegla = (id: ReglaFija) => {
    setRegla(id);
    r.cargar(trazarReglas(n(), id));
  };
  const alternarOtra = () => {
    setOtra(!otra());
    r.cargar(trazarSemilla(N_LADDER, semilla(), otra()));
  };

  const lineas = () =>
    (c === "semilla" && otra()
      ? SELECCION("el que digan los dados")
      : CODIGO[c]
    ).map((l) => ({
      texto: l.texto,
      activa: !r.espera() && (l.fases?.includes(paso().fase) ?? false),
    }));
  const descripcion = () => {
    const p = paso();
    return `Escalera de ${p.filas.length} vueltas sobre ${p.rangos} valores ordenados. ${p.filas.at(-1) ? `En la última, ${p.filas.at(-1)!.hi - p.filas.at(-1)!.lo + 1} seguían en juego.` : ""}`;
  };

  return (
    <div
      ref={raiz}
      onKeyDown={r.teclas}
      class="escena vidrio not-prose flex flex-col gap-4 p-3 sm:p-5"
    >
      <Show when={c === "azar"}>
        <ol class="m-0 flex list-none flex-wrap gap-2 p-0 type-caption text-muted-foreground">
          <For each={JUGADAS}>
            {(j, k) => (
              <li
                data-activa={
                  k() === 2 && paso().fase !== "inicio" ? "" : undefined
                }
                class="escena-estacion rounded-full px-3 py-1"
              >
                {k() + 1}. {j}
              </li>
            )}
          </For>
        </ol>
      </Show>
      <Show when={c === "reglas"}>
        <div
          role="group"
          aria-label="La regla del pivote"
          class="flex flex-wrap gap-2"
        >
          <For each={REGLAS}>
            {(o) => (
              <button
                type="button"
                aria-pressed={regla() === o.id ? "true" : "false"}
                class={regla() === o.id ? PRINCIPAL : BOTON}
                onClick={() => elegirRegla(o.id)}
              >
                {o.nombre}
              </button>
            )}
          </For>
        </div>
      </Show>

      <div class="flex flex-wrap items-stretch gap-2">
        <For keyed={false} each={paso().datos}>
          {(d) => (
            <Dato nombre={d().nombre} valor={d().valor} activa={d().activa} />
          )}
        </For>
      </div>

      <svg
        role="img"
        aria-label={descripcion()}
        viewBox={`0 0 ${W()} ${alto()}`}
        class="h-auto w-full text-foreground"
      >
        <Show when={conCinta()}>
          <text x={0} y={12} class="fill-muted-foreground text-[12px]">
            La entrada, posición por posición
          </text>
          <For keyed={false} each={paso().cinta}>
            {(v, k) => {
              const viva = () => paso().vivas.includes(k);
              const mira = () => paso().mira.includes(k);
              return (
                <g class={viva() || mira() ? "" : "opacity-35"}>
                  <rect
                    x={x0Cinta() + k * celda() + 1}
                    y={20}
                    width={celda() - 2}
                    height={34}
                    rx="6"
                    stroke-width="1.5"
                    data-foco={mira() ? "" : undefined}
                    class="escena-cubeta transition-colors duration-200"
                  />
                  <text
                    x={x0Cinta() + k * celda() + celda() / 2}
                    y={42}
                    text-anchor="middle"
                    class="fill-current font-mono text-[12px] font-semibold"
                  >
                    {v() ?? "?"}
                  </text>
                </g>
              );
            }}
          </For>
        </Show>

        <text x={0} y={yFilas() - 8} class="fill-muted-foreground text-[12px]">
          {c === "cota"
            ? "2 vueltas de cada tamaño"
            : "Valores, de menor a mayor"}
        </text>
        <text
          x={W()}
          y={yFilas() - 8}
          text-anchor="end"
          class="fill-muted-foreground text-[12px]"
        >
          {c === "cota" ? "suma" : c === "buena" ? "vuelta" : "compara"}
        </text>

        <Show when={paso().objetivo !== undefined}>
          <line
            x1={xDe(paso().objetivo! + 0.5)}
            x2={xDe(paso().objetivo! + 0.5)}
            y1={yFilas() - 2}
            y2={alto() - 4}
            stroke-dasharray="3 4"
            class="stroke-muted-foreground"
          />
        </Show>

        <For keyed={false} each={filasVistas()}>
          {(f, i) => {
            const m = () => f().hi - f().lo + 1;
            return (
              <g>
                <rect
                  x={0}
                  y={yFila(i)}
                  width={AX()}
                  height={altoFila() - 5}
                  rx="4"
                  class="fill-foreground/5"
                />
                <rect
                  x={xDe(f().lo)}
                  y={yFila(i)}
                  width={Math.max(3, xDe(m()))}
                  height={altoFila() - 5}
                  rx="4"
                  class="fill-foreground/30 transition-all duration-300"
                />
                <Show when={c === "buena"}>
                  <rect
                    x={xDe(f().lo + m() / 4)}
                    y={yFila(i)}
                    width={xDe(m() / 2)}
                    height={altoFila() - 5}
                    class="fill-foreground/25"
                  />
                </Show>
                <Show
                  when={f().pivote !== undefined && i < paso().filas.length}
                >
                  <rect
                    x={Math.min(AX() - 4, xDe(f().pivote!))}
                    y={yFila(i) - 1}
                    width={4}
                    height={altoFila() - 3}
                    rx="2"
                    class="fill-foreground"
                  />
                </Show>
                <Show when={i < paso().filas.length}>
                  <text
                    x={W()}
                    y={yFila(i) + altoFila() - 8}
                    text-anchor="end"
                    class="fill-current font-mono text-[12px]"
                  >
                    {f().nota ?? f().costo}
                  </text>
                </Show>
              </g>
            );
          }}
        </For>

        <Show when={actual()?.pivote !== undefined}>
          <Vuelo
            x={() =>
              Math.max(6, Math.min(AX() - 2, xDe(actual()?.pivote ?? 0) + 2))
            }
            y={() => yFila(filasVistas().length - 1) + (altoFila() - 5) / 2}
          >
            <circle r="5" class="fill-gold" />
          </Vuelo>
        </Show>
      </svg>

      <p class="m-0 type-caption text-muted-foreground">
        <Show
          when={c === "cota"}
          fallback={
            <>
              Cada fila es una vuelta: la barra llena es lo que sigue en juego,
              la raya es el pivote y la línea punteada, lo que buscas.
            </>
          }
        >
          Cada fila mide 3/4 de la anterior.
        </Show>
      </p>

      <Show when={c === "semilla"}>
        <button
          type="button"
          aria-pressed={otra() ? "true" : "false"}
          class={otra() ? PRINCIPAL : BOTON}
          onClick={alternarOtra}
        >
          {otra()
            ? "Volver a la semilla filtrada"
            : "Que el programa arranque con otra semilla"}
        </button>
      </Show>

      <CampoDatos
        etiqueta={ETIQUETA[c].campo}
        inicial={INICIAL[c]}
        accion={ETIQUETA[c].accion}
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
