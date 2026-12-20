/** @jsxImportSource @solidjs/web */
import { For, Show, createMemo, createSignal } from "solid-js";
import { leerNumeros } from "@lib/study/escenas/alg-entrada";
import { trazarCarrera, type PasoCarrera } from "@lib/study/escenas/busqueda";
import { Lateral } from "./comun";
import {
  CampoDatos,
  Dato,
  Relato,
  Vuelo,
  usarAncho,
  usarPasos,
} from "./alg-pasos";

type Fase = PasoCarrera["fase"];

const CODIGO: { texto: string; fases?: readonly Fase[] }[] = [
  { texto: "función buscar_lineal(a, x):" },
  { texto: "    para cada v en a:", fases: ["busca"] },
  { texto: "        si v = x: devolver sí", fases: ["busca"] },
  { texto: "    devolver no" },
  { texto: "" },
  { texto: "función ordenar_y_buscar(a, x):" },
  { texto: "    ordenar(a)", fases: ["ordena"] },
  { texto: "    lo ← 0" },
  { texto: "    hi ← longitud(a) − 1" },
  { texto: "    mientras lo ≤ hi:", fases: ["busca"] },
  { texto: "        mid ← lo + (hi − lo) / 2", fases: ["busca"] },
  { texto: "        si a[mid] = x: devolver sí", fases: ["busca"] },
  { texto: "        si a[mid] < x: lo ← mid + 1", fases: ["busca"] },
  { texto: "        si no: hi ← mid − 1", fases: ["busca"] },
  { texto: "    devolver no" },
];

const INICIAL = "31, 7, 58, 12, 90, 44, 3, 76, 25, 63; 50";

const CELDA_MAX = 62;
const CELDA_ALTO = 44;
const ARRIBA = 34;
const ABAJO = 122;
const BARRAS = 214;
const ALTO = 280;

export default function EscenaCarreraBusquedas() {
  let raiz: HTMLDivElement | undefined;
  const [error, setError] = createSignal("");
  const leer = (texto: string) =>
    leerNumeros(texto, { largoMin: 3, largoMax: 13 });
  const trazar = (v: readonly number[]) =>
    trazarCarrera(v.slice(0, -1), v.at(-1)!);
  const primero = leer(INICIAL);
  const r = usarPasos(
    () => raiz,
    () => trazar(primero.ok ? primero.valores : [1, 2, 3]),
  );
  const ancho = usarAncho(() => raiz);
  const paso = r.paso;
  const lienzo = () => ancho() - 40;
  const n = () => paso().a.length;
  const celda = createMemo(() => Math.min(CELDA_MAX, lienzo() / n()));
  const x0 = () => (lienzo() - celda() * n()) / 2;
  const xDe = (slot: number) => x0() + slot * celda();

  const total = () => paso().pago + paso().binaria.comparaciones;
  const tope = () => Math.max(n(), paso().pago + 1, total(), 1);
  const barra = (v: number) => ((lienzo() - 88) * v) / tope();

  const buscando = () => paso().fase === "busca" || paso().fase === "fin";
  const fueraAbajo = (slot: number) =>
    buscando() && (slot < paso().binaria.lo || slot > paso().binaria.hi);

  const enviar = (texto: string) => {
    const l = leer(texto);
    if (!l.ok) return setError(l.error);
    setError("");
    r.cargar(trazar(l.valores));
  };
  const lineas = () =>
    CODIGO.map((l) => ({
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
        <Dato nombre="Buscas" valor={String(paso().x)} />
        <Dato
          nombre="Lineal"
          valor={String(paso().lineal.comparaciones)}
          activa={!paso().lineal.acabado && paso().fase === "busca"}
        />
        <Dato
          nombre="Ordenar"
          valor={String(paso().pago)}
          activa={paso().fase === "ordena"}
        />
        <Dato
          nombre="Binaria"
          valor={String(paso().binaria.comparaciones)}
          activa={!paso().binaria.acabado && paso().fase === "busca"}
        />
      </div>

      <svg
        role="img"
        aria-label={`Buscas ${paso().x}. Lineal lleva ${paso().lineal.comparaciones} comparaciones. Ordenar y buscar lleva ${total()}.`}
        viewBox={`0 0 ${lienzo()} ${ALTO}`}
        class="h-auto w-full text-foreground"
      >
        <text
          x={xDe(0)}
          y={ARRIBA - 10}
          class="fill-muted-foreground text-[13px]"
        >
          Sin ordenar, de izquierda a derecha
        </text>
        <For each={paso().a}>
          {(v, i) => {
            const visto = () => i() <= paso().lineal.i;
            const mira = () =>
              i() === paso().lineal.i && paso().fase === "busca";
            return (
              <g
                class={[
                  "transition-opacity duration-300",
                  {
                    "opacity-35":
                      visto() &&
                      !mira() &&
                      !(paso().lineal.hallado && i() === paso().lineal.i),
                  },
                ]}
              >
                <rect
                  x={xDe(i()) + 2}
                  y={ARRIBA}
                  width={celda() - 4}
                  height={CELDA_ALTO}
                  rx="8"
                  stroke-width="1.5"
                  data-foco={
                    mira() || (paso().lineal.hallado && i() === paso().lineal.i)
                      ? ""
                      : undefined
                  }
                  class="escena-cubeta transition-colors duration-200"
                />
                <text
                  x={xDe(i()) + celda() / 2}
                  y={ARRIBA + CELDA_ALTO / 2}
                  text-anchor="middle"
                  dominant-baseline="central"
                  class="fill-current font-mono text-[15px] font-semibold"
                >
                  {v}
                </text>
              </g>
            );
          }}
        </For>

        <text
          x={xDe(0)}
          y={ABAJO - 10}
          class="fill-muted-foreground text-[13px]"
        >
          {paso().fase === "inicio"
            ? "Todavía sin ordenar"
            : "Ordenado: se puede partir a la mitad"}
        </text>
        <For each={paso().a}>
          {(v, i) => {
            const slot = () => paso().lugar[i()]!;
            const mira = () =>
              buscando() &&
              paso().binaria.mid === slot() &&
              (paso().fase === "busca" || paso().binaria.hallado);
            return (
              <Vuelo x={() => xDe(slot())} y={() => ABAJO}>
                <g
                  class={[
                    "transition-opacity duration-300",
                    { "opacity-35": fueraAbajo(slot()) },
                  ]}
                >
                  <rect
                    x={2}
                    width={celda() - 4}
                    height={CELDA_ALTO}
                    rx="8"
                    stroke-width="1.5"
                    data-foco={mira() ? "" : undefined}
                    class="escena-cubeta transition-colors duration-200"
                  />
                  <text
                    x={celda() / 2}
                    y={CELDA_ALTO / 2}
                    text-anchor="middle"
                    dominant-baseline="central"
                    class="fill-current font-mono text-[15px] font-semibold"
                  >
                    {v}
                  </text>
                </g>
              </Vuelo>
            );
          }}
        </For>

        <g class="font-mono text-[13px]">
          <text x={0} y={BARRAS + 14} class="fill-muted-foreground">
            Lineal
          </text>
          <rect
            x={84}
            y={BARRAS}
            height={20}
            rx="4"
            width={barra(paso().lineal.comparaciones)}
            class="fill-foreground/60 transition-[width] duration-300"
          />
          <text x={0} y={BARRAS + 50} class="fill-muted-foreground">
            Abajo
          </text>
          <rect
            x={84}
            y={BARRAS + 36}
            height={20}
            rx="4"
            width={barra(paso().pago)}
            class="fill-gold/35 stroke-gold transition-[width] duration-500"
          />
          <rect
            x={84 + barra(paso().pago)}
            y={BARRAS + 36}
            height={20}
            rx="4"
            width={barra(paso().binaria.comparaciones)}
            class="fill-gold transition-all duration-300"
          />
          <Show when={total() > 0}>
            <text
              x={Math.min(lienzo() - 28, 90 + barra(total()))}
              y={BARRAS + 50}
              class="fill-foreground font-semibold"
            >
              {total()}
            </text>
          </Show>
          <Show when={paso().lineal.comparaciones > 0}>
            <text
              x={Math.min(
                lienzo() - 28,
                90 + barra(paso().lineal.comparaciones),
              )}
              y={BARRAS + 14}
              class="fill-foreground font-semibold"
            >
              {paso().lineal.comparaciones}
            </text>
          </Show>
        </g>
      </svg>

      <p class="m-0 type-caption text-muted-foreground">
        Las barras cuentan comparaciones. El tramo claro de abajo es lo que
        costó ordenar.
      </p>

      <CampoDatos
        etiqueta="Tus valores y, al final, el que buscas"
        inicial={INICIAL}
        accion="Correr"
        error={error}
        alEnviar={enviar}
        ejemplos={[
          { nombre: "Está de primero", texto: "9, 4, 7, 2, 8, 1; 9" },
          { nombre: "No está", texto: "9, 4, 7, 2, 8, 1; 5" },
          { nombre: "Ya ordenado", texto: "1, 2, 4, 7, 8, 9; 9" },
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
