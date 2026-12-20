/** @jsxImportSource @solidjs/web */
import { For, Show, createMemo, createSignal } from "solid-js";
import { leerNumeros } from "@lib/study/escenas/alg-entrada";
import {
  trazarIdea,
  trazarIguales,
  trazarParticion,
  trazarPruebaParticion,
  trazarTres,
  type FaseParticion,
  type FilaParticion,
  type PasoParticion,
  type TipoZona,
} from "@lib/study/escenas/quicksort";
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
  "idea" | "mira" | "predice" | "invariante" | "tres" | "estable";

const INICIAL: Record<Capitulo, string> = {
  idea: "7, 2, 1, 6, 8, 5, 3, 4",
  mira: "7, 2, 1, 6, 8, 5, 3, 4",
  predice: "6, 1, 9, 3, 7, 2, 5",
  invariante: "7, 2, 1, 6, 8, 5, 3, 4",
  tres: "5, 2, 5, 8, 5, 1, 9, 5",
  estable: "5, 5, 3, 7, 2",
};

const EJEMPLOS: Record<Capitulo, { nombre: string; texto: string }[]> = {
  idea: [
    { nombre: "Otro array", texto: "9, 4, 7, 1, 6, 3" },
    { nombre: "Con repetidos", texto: "3, 8, 3, 1, 3, 9" },
  ],
  mira: [
    { nombre: "Ya ordenado", texto: "1, 2, 3, 4, 5" },
    { nombre: "Al revés", texto: "5, 4, 3, 2, 1" },
    { nombre: "Con repetidos", texto: "4, 1, 4, 2, 4" },
  ],
  predice: [
    { nombre: "Pocos pequeños", texto: "8, 9, 2, 7, 3" },
    { nombre: "Pocos grandes", texto: "1, 9, 2, 3, 4, 5" },
  ],
  invariante: [
    { nombre: "Nadie pasa", texto: "9, 7, 8, 1" },
    { nombre: "Todos pasan", texto: "1, 3, 2, 9" },
  ],
  tres: [
    { nombre: "Todos iguales", texto: "4, 4, 4, 4, 4" },
    { nombre: "Dos valores", texto: "2, 7, 2, 7, 2, 7" },
  ],
  estable: [
    { nombre: "Otro salto", texto: "4, 1, 4, 2" },
    { nombre: "Nada salta", texto: "1, 2, 2, 3" },
  ],
};

type Linea = { texto: string; fases?: readonly FaseParticion[] };

const IDEA: Linea[] = [
  { texto: "función repartir(a, pivote):", fases: ["elige"] },
  { texto: "    izquierda ← los otros valores ≤ pivote", fases: ["cuenta"] },
  { texto: "    derecha ← los valores > pivote", fases: ["cuenta"] },
  { texto: "    a ← izquierda, pivote, derecha", fases: ["separa"] },
  { texto: "    # pivote en su posición final", fases: ["ordenado"] },
  { texto: "    # falta ordenar cada lado", fases: ["lados"] },
];

const PARTIR: Linea[] = [
  { texto: "función partir(a, lo, hi):" },
  { texto: "    pivote ← a[hi]", fases: ["inicio"] },
  { texto: "    i ← lo", fases: ["inicio"] },
  { texto: "    para j desde lo hasta hi − 1:", fases: ["compara"] },
  { texto: "        si a[j] ≤ pivote:", fases: ["compara"] },
  { texto: "            intercambiar a[i] y a[j]", fases: ["intercambia"] },
  { texto: "            i ← i + 1", fases: ["intercambia"] },
  { texto: "    intercambiar a[i] y a[hi]", fases: ["coloca"] },
  { texto: "    devolver i", fases: ["fin"] },
];

const PARTIR_TRES: Linea[] = [
  { texto: "función partir3(a, lo, hi):" },
  { texto: "    pivote ← a[hi]", fases: ["inicio"] },
  { texto: "    m ← lo", fases: ["inicio"] },
  { texto: "    i ← lo", fases: ["inicio"] },
  { texto: "    g ← hi − 1", fases: ["inicio"] },
  { texto: "    mientras i ≤ g:", fases: ["compara"] },
  { texto: "        si a[i] < pivote:", fases: ["compara"] },
  { texto: "            intercambiar a[m] y a[i]", fases: ["menor"] },
  { texto: "            m ← m + 1", fases: ["menor"] },
  { texto: "            i ← i + 1", fases: ["menor"] },
  { texto: "        si a[i] > pivote:", fases: ["compara"] },
  { texto: "            intercambiar a[i] y a[g]", fases: ["mayor"] },
  { texto: "            g ← g − 1", fases: ["mayor"] },
  { texto: "        si es igual:", fases: ["compara"] },
  { texto: "            i ← i + 1", fases: ["igual"] },
  { texto: "    intercambiar a[g + 1] y a[hi]", fases: ["fin"] },
  { texto: "    devolver m, g + 1", fases: ["fin"] },
];

const CLASE_ZONA: Partial<Record<TipoZona, string>> = {
  pequenos: "fill-gold",
  iguales: "fill-transparent stroke-gold",
  grandes: "fill-foreground/40",
  "sin-mirar": "fill-transparent stroke-muted-foreground",
};

const CELDA_MAX = 72;
const FRANJA = 8;

const LEIDO = (texto: string) =>
  leerNumeros(texto, { min: -9, largoMin: 2, largoMax: 10 });

export default function EscenaParticion(props: { capitulo: Capitulo }) {
  let raiz: HTMLDivElement | undefined;
  const c = props.capitulo;
  const [error, setError] = createSignal("");
  const primero = LEIDO(INICIAL[c]);
  const [valores, setValores] = createSignal(
    primero.ok ? primero.valores : [2, 1],
  );
  const [elegido, setElegido] = createSignal(valores().length - 1);

  const trazar = (a: readonly number[], k: number): PasoParticion[] => {
    if (c === "idea") return trazarIdea(a, k);
    if (c === "predice") return trazarParticion(a, true);
    if (c === "invariante") return trazarPruebaParticion(a);
    if (c === "tres") return trazarTres(a);
    if (c === "estable") return trazarIguales(a);
    return trazarParticion(a);
  };

  const r = usarPasos(
    () => raiz,
    () => trazar(valores(), elegido()),
  );
  const ancho = usarAncho(() => raiz);
  const paso = r.paso;

  const enviar = (texto: string) => {
    const l = LEIDO(texto);
    if (!l.ok) return setError(l.error);
    setError("");
    setValores(l.valores);
    setElegido(l.valores.length - 1);
    r.cargar(trazar(l.valores, l.valores.length - 1));
  };
  const elegir = (k: number) => {
    setElegido(k);
    r.cargar(trazar(valores(), k));
  };

  const codigo = c === "idea" ? IDEA : c === "tres" ? PARTIR_TRES : PARTIR;
  const lineas = () =>
    codigo.map((l) => ({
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
        <For keyed={false} each={paso().datos}>
          {(d) => (
            <Dato nombre={d().nombre} valor={d().valor} activa={d().activa} />
          )}
        </For>
        <Show when={c === "invariante"}>
          <Dato
            nombre="¿Se cumple la frase?"
            valor={paso().zonasBien ? "Sí" : "No"}
            activa={paso().zonasBien}
          />
        </Show>
      </div>

      <Cinta
        paso={paso}
        ancho={ancho}
        arriba={c !== "idea"}
        carriles={c === "tres" ? 2 : c === "idea" ? 0 : 1}
        fila={c === "idea"}
        conRotulos={c === "estable"}
      />

      <Leyenda paso={paso} estricto={c === "tres"} />

      <Show when={c === "mira"}>
        <TablaPasos filas={() => paso().filas} pivote={() => paso().pivote} />
      </Show>

      <Show when={c === "idea"}>
        <div class="flex flex-col gap-2">
          <span class="type-caption text-muted-foreground">
            Elige el pivote
          </span>
          <div
            role="group"
            aria-label="Elige el pivote"
            class="flex flex-wrap gap-2"
          >
            <For each={valores()}>
              {(v, k) => (
                <button
                  type="button"
                  aria-pressed={elegido() === k() ? "true" : "false"}
                  aria-label={`Usar el ${v} de la posición ${k()} como pivote`}
                  class={[
                    elegido() === k() ? PRINCIPAL : BOTON,
                    "min-w-11 font-mono",
                  ]}
                  onClick={() => elegir(k())}
                >
                  {v}
                </button>
              )}
            </For>
          </div>
        </div>
      </Show>

      <CampoDatos
        etiqueta="Tu array"
        inicial={INICIAL[c]}
        accion="Ejecutar"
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

function letras(a: readonly number[]) {
  const vistos = new Map<number, number>();
  return a.map((v) => {
    const k = vistos.get(v) ?? 0;
    vistos.set(v, k + 1);
    const repetido = a.filter((w) => w === v).length > 1;
    return repetido ? String.fromCharCode(97 + k) : "";
  });
}

function Cinta(props: {
  paso: () => PasoParticion;
  ancho: () => number;
  arriba: boolean;
  carriles: number;
  fila: boolean;
  conRotulos: boolean;
}) {
  const paso = props.paso;
  const n = () => paso().a.length;
  const lienzo = () => props.ancho() - 40;
  const celda = createMemo(() => Math.min(CELDA_MAX, lienzo() / n()));
  const lado = () => celda() - 4;
  const alto = props.conRotulos ? 64 : 52;
  const yCelda = props.arriba ? 36 : 6;
  const yIndice = yCelda + alto + 16;
  const yFranja = yIndice + 6;
  const yCarril = (c: number) =>
    c === 0 ? yCelda - 10 : yFranja + FRANJA + 12 + (c - 1) * 36;
  const yFila = yFranja + FRANJA + 34;
  const total = () => {
    if (props.fila) return yFila + 48;
    return yFranja + FRANJA + 8 + props.carriles * 36;
  };
  const x0 = () => (lienzo() - n() * celda()) / 2;
  const xDe = (k: number) => x0() + k * celda();
  const ids = createMemo(() => paso().a.map((_, k) => k));
  const rotulos = createMemo(() => letras(paso().a));
  const zonas = () => paso().zonas.filter((z) => CLASE_ZONA[z.tipo]);
  const sinMirar = (cel: number) =>
    paso().zonas.some(
      (z) => z.tipo === "sin-mirar" && cel >= z.desde && cel < z.hasta,
    );

  return (
    <svg
      role="img"
      aria-label={`Array: ${paso().celdas.join(", ")}. Pivote ${paso().pivote}.`}
      viewBox={`0 0 ${lienzo()} ${total()}`}
      class="h-auto w-full text-foreground"
    >
      <For each={ids()}>
        {(k) => (
          <text
            x={xDe(k) + celda() / 2}
            y={yIndice}
            text-anchor="middle"
            class="fill-muted-foreground font-mono text-[13px]"
          >
            {k}
          </text>
        )}
      </For>

      <For keyed={false} each={zonas()}>
        {(z) => (
          <rect
            x={xDe(z().desde) + 2}
            y={yFranja}
            width={Math.max(0, celda() * (z().hasta - z().desde) - 4)}
            height={FRANJA}
            rx="4"
            stroke-width="1.5"
            stroke-dasharray={z().tipo === "sin-mirar" ? "4 3" : undefined}
            class={CLASE_ZONA[z().tipo]}
          />
        )}
      </For>

      <For each={ids()}>
        {(id) => {
          const cel = () => paso().posicion[id] ?? id;
          const esPivote = () => id === paso().idPivote;
          const dim = () => sinMirar(cel());
          return (
            <Vuelo x={() => xDe(cel()) + 2} y={() => yCelda}>
              <rect
                width={lado()}
                height={alto}
                rx="10"
                stroke-width="1.5"
                data-foco={paso().foco.includes(cel()) ? "" : undefined}
                class="escena-cubeta transition-colors duration-200"
              />
              <Show when={esPivote()}>
                <rect
                  x={1.5}
                  y={1.5}
                  width={lado() - 3}
                  height={alto - 3}
                  rx="9"
                  stroke-width="3"
                  class="fill-transparent stroke-foreground"
                />
              </Show>
              <text
                x={lado() / 2}
                y={props.conRotulos ? alto / 2 - 9 : alto / 2}
                text-anchor="middle"
                dominant-baseline="central"
                class={[
                  "font-mono text-[17px] font-semibold",
                  dim() ? "fill-muted-foreground" : "fill-current",
                ]}
              >
                {paso().a[id]}
              </text>
              <Show when={props.conRotulos && rotulos()[id]}>
                <text
                  x={lado() / 2}
                  y={alto - 15}
                  text-anchor="middle"
                  dominant-baseline="central"
                  class="fill-muted-foreground font-mono text-[13px]"
                >
                  {rotulos()[id]}
                </text>
              </Show>
            </Vuelo>
          );
        }}
      </For>

      <For keyed={false} each={paso().marcas}>
        {(m) => (
          <Vuelo
            x={() => xDe(Math.min(m().pos, n() - 1)) + celda() / 2}
            y={() => yCarril(m().carril)}
          >
            <Show
              when={m().carril === 0}
              fallback={
                <>
                  <path d="M0 -7 L6 3 L-6 3 Z" class="fill-foreground" />
                  <text
                    y={20}
                    text-anchor="middle"
                    class="fill-foreground font-mono text-[15px] font-semibold"
                  >
                    {m().nombre}
                  </text>
                </>
              }
            >
              <path d="M0 7 L6 -3 L-6 -3 Z" class="fill-foreground" />
              <text
                y={-8}
                text-anchor="middle"
                class="fill-foreground font-mono text-[15px] font-semibold"
              >
                {m().nombre}
              </text>
            </Show>
          </Vuelo>
        )}
      </For>

      <Show when={props.fila}>
        <text
          x={xDe(0) + 2}
          y={yFila - 8}
          class="fill-muted-foreground text-[13px]"
        >
          El array ordenado
        </text>
        <For each={ids()}>
          {(k) => {
            const lista = () => paso().ordenado;
            return (
              <g>
                <rect
                  x={xDe(k) + 2}
                  y={yFila}
                  width={lado()}
                  height={40}
                  rx="8"
                  stroke-width="1.5"
                  stroke-dasharray={lista() ? undefined : "4 3"}
                  data-foco={
                    lista() && paso().foco.includes(k) ? "" : undefined
                  }
                  class="escena-cubeta transition-colors duration-200"
                />
                <Show when={lista()}>
                  <text
                    x={xDe(k) + celda() / 2}
                    y={yFila + 20}
                    text-anchor="middle"
                    dominant-baseline="central"
                    class="fill-current font-mono text-[15px]"
                  >
                    {lista()![k]}
                  </text>
                </Show>
              </g>
            );
          }}
        </For>
      </Show>
    </svg>
  );
}

function Leyenda(props: { paso: () => PasoParticion; estricto: boolean }) {
  const nombre = (t: TipoZona) => {
    const p = props.paso().pivote;
    if (t === "pequenos") return `${props.estricto ? "<" : "≤"} ${p}`;
    if (t === "iguales") return `= ${p}`;
    if (t === "grandes") return `> ${p}`;
    return "Sin mirar";
  };
  const zonas = () => props.paso().zonas.filter((z) => CLASE_ZONA[z.tipo]);
  return (
    <ul class="m-0 flex list-none flex-wrap items-center gap-x-4 gap-y-1 p-0 type-caption text-muted-foreground">
      <For keyed={false} each={zonas()}>
        {(z) => (
          <li class="flex items-center gap-1.5">
            <svg
              aria-hidden="true"
              viewBox="0 0 22 10"
              class="h-2.5 w-5.5 shrink-0"
            >
              <rect
                x="1"
                y="1"
                width="20"
                height="8"
                rx="4"
                stroke-width="1.5"
                stroke-dasharray={z().tipo === "sin-mirar" ? "4 3" : undefined}
                class={CLASE_ZONA[z().tipo]}
              />
            </svg>
            <span>
              {nombre(z().tipo)}: {z().hasta - z().desde}
            </span>
          </li>
        )}
      </For>
      <li>Borde grueso: el pivote</li>
    </ul>
  );
}

function TablaPasos(props: {
  filas: () => readonly FilaParticion[];
  pivote: () => number;
}) {
  return (
    <table class="w-full border-collapse font-mono text-[13px]">
      <caption class="pb-1 text-left font-sans type-caption text-muted-foreground">
        Cada valor que mira j
      </caption>
      <thead>
        <tr class="text-left text-muted-foreground">
          <th scope="col" class="py-1 pr-2 font-normal">
            j
          </th>
          <th scope="col" class="py-1 pr-2 font-normal">
            a[j]
          </th>
          <th scope="col" class="py-1 pr-2 font-normal">
            ≤ {props.pivote()}
          </th>
          <th scope="col" class="py-1 pr-2 font-normal">
            Array
          </th>
          <th scope="col" class="py-1 text-right font-normal">
            i
          </th>
        </tr>
      </thead>
      <tbody>
        <For each={props.filas()}>
          {(f) => (
            <tr class="border-t border-border">
              <td class="py-1 pr-2">{f.j ?? "fin"}</td>
              <td class="py-1 pr-2">{f.valor ?? ""}</td>
              <td class="py-1 pr-2">
                {f.pasa === undefined ? "" : f.pasa ? "sí" : "no"}
              </td>
              <td class="py-1 pr-2">{f.celdas.join(" ")}</td>
              <td class="py-1 text-right">{f.i}</td>
            </tr>
          )}
        </For>
      </tbody>
    </table>
  );
}
