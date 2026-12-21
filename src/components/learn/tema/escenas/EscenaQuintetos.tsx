/** @jsxImportSource @solidjs/web */
import { For, Show, createMemo, createSignal, flush } from "solid-js";
import { leerNumeros } from "@lib/study/escenas/alg-entrada";
import {
  GRUPOS,
  trazarGarantia,
  trazarGrupos,
  type Caja,
  type PasoGrupos,
  type TamanoGrupo,
} from "@lib/study/escenas/seleccion";
import { BOTON, Lateral, PRINCIPAL } from "./comun";
import {
  CampoDatos,
  Dato,
  Relato,
  Vuelo,
  usarAncho,
  usarPasos,
} from "./alg-pasos";

export type Capitulo = "grupos" | "garantia";

const INICIAL =
  "12, 3, 25, 7, 18, 30, 1, 22, 9, 15, 27, 5, 20, 11, 28, 2, 16, 24, 8, 13";

const EJEMPLOS = [
  {
    nombre: "Ya ordenado",
    texto:
      "1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20",
  },
  {
    nombre: "Al revés",
    texto:
      "20, 19, 18, 17, 16, 15, 14, 13, 12, 11, 10, 9, 8, 7, 6, 5, 4, 3, 2, 1",
  },
  { nombre: "Grupo corto", texto: "9, 1, 5, 7, 3, 8, 2, 6" },
];

const CODIGO = [
  "función pivote_seguro(a):",
  "    medianas ← vacía",
  "    para cada grupo de 5 valores seguidos de a:",
  "        agregar la mediana del grupo a medianas",
  "    devolver seleccionar_seguro(medianas, ⌈longitud(medianas) / 2⌉)",
];

const LEIDO = (texto: string) =>
  leerNumeros(texto, { min: 0, max: 99, largoMin: 3, largoMax: 30 });

const CELDA_MAX = 60;
const CELDA_ALTO = 38;
const ARRIBA = 24;

export default function EscenaQuintetos(props: { capitulo: Capitulo }) {
  let raiz: HTMLDivElement | undefined;
  const c = props.capitulo;
  const [error, setError] = createSignal("");
  const primero = LEIDO(INICIAL);
  const [valores, setValores] = createSignal(
    primero.ok ? primero.valores : [3, 2, 1],
  );
  const [g, setG] = createSignal<TamanoGrupo>(5);
  const trazar = (): PasoGrupos[] =>
    c === "grupos"
      ? trazarGrupos(valores(), g())
      : trazarGarantia(valores(), g());
  const r = usarPasos<PasoGrupos>(() => raiz, trazar);
  const ancho = usarAncho(() => raiz);
  const paso = r.paso;
  const espera = () => Boolean(r.espera());

  const enviar = (texto: string) => {
    const l = LEIDO(texto);
    if (!l.ok) return setError(l.error);
    setError("");
    setValores(l.valores);
    flush();
    r.cargar(trazar());
  };
  const elegir = (v: TamanoGrupo) => {
    setG(v);
    flush();
    r.cargar(trazar());
  };
  const lineas = () =>
    CODIGO.map((texto, q) => ({
      texto: texto.replace("grupo de 5", `grupo de ${g()}`),
      activa:
        !r.espera() &&
        (paso().idPivote === undefined ? q === 2 || q === 3 : q === 4),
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

      <Columnas paso={paso} ancho={ancho} espera={espera} />

      <p class="m-0 type-caption text-muted-foreground">
        Cada columna es un grupo. Borde grueso: el pivote.
        <Show when={c === "garantia"}>
          {" "}
          Caja continua: seguros ≤ pivote. Caja punteada: seguros ≥ pivote.
        </Show>
        <Show when={paso().lados}> Apagados: los mayores que el pivote.</Show>
      </p>

      <Show when={c === "garantia"}>
        <div
          role="group"
          aria-label="Tamaño de los grupos"
          class="flex flex-wrap gap-2"
        >
          <For each={GRUPOS}>
            {(v) => (
              <button
                type="button"
                aria-pressed={g() === v ? "true" : "false"}
                class={g() === v ? PRINCIPAL : BOTON}
                onClick={() => elegir(v)}
              >
                Grupos de {v}
              </button>
            )}
          </For>
        </div>
      </Show>

      <CampoDatos
        etiqueta="Tus valores, hasta 30"
        inicial={INICIAL}
        accion="Agrupar"
        error={error}
        alEnviar={enviar}
        ejemplos={EJEMPLOS}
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

function Columnas(props: {
  paso: () => PasoGrupos;
  ancho: () => number;
  espera: () => boolean;
}) {
  const paso = props.paso;
  const lienzo = () => props.ancho() - 40;
  const cols = () => paso().columnas;
  const celda = createMemo(() => Math.min(CELDA_MAX, lienzo() / cols()));
  const lado = () => celda() - 4;
  const x0 = () => (lienzo() - cols() * celda()) / 2;
  const xDe = (c: number) => x0() + c * celda();
  const yDe = (f: number) => ARRIBA + f * CELDA_ALTO;
  const total = () => ARRIBA + paso().g * CELDA_ALTO + 8;
  const ids = createMemo(() => paso().a.map((_, k) => k));
  const verMenor = () =>
    !props.espera() && (paso().ver === "menor" || paso().ver === "ambos");
  const verMayor = () =>
    !props.espera() && (paso().ver === "mayor" || paso().ver === "ambos");
  const caja = (b: Caja) => ({
    x: xDe(b.col0) + 1,
    y: yDe(b.fila0) - 3,
    ancho: (b.col1 - b.col0 + 1) * celda() - 2,
    alto: (b.fila1 - b.fila0 + 1) * CELDA_ALTO + 2,
  });

  return (
    <svg
      role="img"
      aria-label={`${cols()} grupos de ${paso().a.length} valores.${paso().idPivote === undefined ? "" : ` Pivote ${paso().a[paso().idPivote!]}.`}`}
      viewBox={`0 0 ${lienzo()} ${total()}`}
      class="h-auto w-full text-foreground"
    >
      <For each={Array.from({ length: cols() }, (_, q) => q)}>
        {(q) => (
          <text
            x={xDe(q) + celda() / 2}
            y={14}
            text-anchor="middle"
            class="fill-muted-foreground font-mono text-[13px]"
          >
            {cols() > 8 ? q + 1 : `G${q + 1}`}
          </text>
        )}
      </For>

      <For each={ids()}>
        {(id) => {
          const esPivote = () => id === paso().idPivote;
          const foco = () => paso().foco.includes(id);
          const mayor = () => paso().lados && paso().a[id]! > pivote();
          const pivote = () =>
            paso().idPivote === undefined
              ? Infinity
              : paso().a[paso().idPivote!]!;
          return (
            <Vuelo
              x={() => xDe(paso().columna[id]!) + 2}
              y={() => yDe(paso().fila[id]!)}
            >
              <g
                class={[
                  "transition-opacity duration-300",
                  mayor() ? "opacity-40" : "",
                ]}
              >
                <rect
                  width={lado()}
                  height={CELDA_ALTO - 4}
                  rx="8"
                  stroke-width={esPivote() ? 3 : 1.5}
                  data-foco={foco() ? "" : undefined}
                  class={[
                    "escena-cubeta transition-colors duration-200",
                    esPivote() ? "stroke-foreground" : "",
                  ]}
                />
                <text
                  x={lado() / 2}
                  y={(CELDA_ALTO - 4) / 2}
                  text-anchor="middle"
                  dominant-baseline="central"
                  class="fill-current font-mono text-[14px] font-semibold"
                >
                  {paso().a[id]}
                </text>
              </g>
            </Vuelo>
          );
        }}
      </For>

      <Show when={verMenor()}>
        <rect
          x={caja(paso().cajaMenor).x}
          y={caja(paso().cajaMenor).y}
          width={caja(paso().cajaMenor).ancho}
          height={caja(paso().cajaMenor).alto}
          rx="10"
          stroke-width="2.5"
          class="fill-gold/10 stroke-gold"
        />
      </Show>
      <Show when={verMayor()}>
        <rect
          x={caja(paso().cajaMayor).x}
          y={caja(paso().cajaMayor).y}
          width={caja(paso().cajaMayor).ancho}
          height={caja(paso().cajaMayor).alto}
          rx="10"
          stroke-width="2.5"
          stroke-dasharray="6 5"
          class="fill-foreground/5 stroke-foreground"
        />
      </Show>
    </svg>
  );
}
