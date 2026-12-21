/** @jsxImportSource @solidjs/web */
import { For, Show, createMemo, createSignal } from "solid-js";
import { buscar, porPosicion } from "@lib/study/escenas/crecimiento";
import {
  OBJETIVO,
  ORDEN_INICIAL,
  RETOS_CASOS,
  REGLAS_RELOJ,
  filasReloj,
  guionCasos,
  guionReloj,
  type PasoCasos,
  type PasoReloj,
} from "@lib/study/escenas/crecimiento-casos";
import { BOTON, Lateral, PRINCIPAL } from "./comun";
import { Datos, Lienzo } from "./crecimiento-piezas";
import type { Medida } from "./ed-grafica";
import { Decir, Retos, usarRecorrido } from "./ed-recorrido";
import { Ficha, type Lugar } from "./piezas-pila-cola";

const CELDA = 42;
const ANCHO = 8 * CELDA + 4;

const CODIGO_BUSCAR = [
  "función buscar(a, x):",
  "    para i de 0 a n − 1:",
  "        si a[i] = x: devolver i",
  "    devolver nada",
];

const NOMBRE_CASO: Record<string, string> = {
  mejor: "Mejor caso",
  peor: "Peor caso",
  promedio: "Caso promedio",
};

export function EscenaCasos() {
  let raiz: HTMLDivElement | undefined;
  const guion = guionCasos();
  const r = usarRecorrido<PasoCasos>({
    raiz: () => raiz,
    inicial: () => guion,
    tiempo: 1800,
  });
  const [propio, setPropio] = createSignal<readonly number[]>(ORDEN_INICIAL);
  const [elegida, setElegida] = createSignal<number>();
  const [logrados, setLogrados] = createSignal<ReadonlySet<string>>(new Set());

  const abierto = () => r.i() === guion.length - 1;
  const orden = () => (abierto() ? propio() : r.paso().orden);
  const objetivo = () => r.paso().objetivo;
  const resultado = createMemo(() => buscar(orden(), objetivo()));

  const lugar = (k: number): Lugar => ({
    x: 2 + k * CELDA,
    y: 26,
    w: CELDA - 4,
    h: 52,
  });
  const tocar = (k: number) => {
    const antes = elegida();
    if (antes === undefined) return void setElegida(k);
    setElegida();
    if (antes === k) return;
    const nuevo = [...propio()];
    [nuevo[antes], nuevo[k]] = [nuevo[k]!, nuevo[antes]!];
    setPropio(nuevo);
    const p = nuevo.indexOf(OBJETIVO);
    const id = p === 0 ? "mejor" : p === nuevo.length - 1 ? "peor" : undefined;
    const ids = [...(id ? [id] : []), ...(p === 4 ? ["cinco"] : [])];
    setLogrados((prev) => new Set([...prev, ...ids]));
  };

  const medida = (): Medida => ({
    forma: "barras",
    eje: ORDEN_INICIAL.map((_, k) => k),
    ejeNombre: `posición del ${OBJETIVO}`,
    series: [
      {
        nombre: "comparaciones",
        valores: porPosicion(ORDEN_INICIAL.length),
        foco: true,
      },
    ],
    ...(abierto() ? { hasta: resultado().posicion + 1 } : {}),
  });
  const datos = () =>
    abierto()
      ? [
          {
            nombre: "Comparaciones",
            valor: String(resultado().comparaciones),
            activa: true,
          },
          {
            nombre: "Posición del 31",
            valor: String(resultado().posicion),
          },
        ]
      : r.espera()
        ? r.paso().datos.map((d) => ({ ...d, valor: "·" }))
        : r.paso().datos;
  const miradas = () => (r.espera() ? 0 : resultado().comparaciones);
  const caso = () => (r.espera() ? undefined : r.paso().caso);
  const lineas = () =>
    CODIGO_BUSCAR.map((texto, k) => ({
      texto,
      activa: k === 2 && !r.espera(),
    }));

  return (
    <div
      ref={raiz}
      onKeyDown={r.teclas}
      class="escena vidrio not-prose flex flex-col gap-4 p-3 sm:p-5"
    >
      <Datos datos={datos()} />
      <div class="flex flex-col gap-1">
        <p class="m-0 type-caption text-muted-foreground">
          Buscas el {objetivo()}
          {caso() ? ` · ${NOMBRE_CASO[caso()!]}` : ""}
        </p>
        <svg
          role="group"
          aria-label={`Array: ${orden().join(", ")}. Buscar ${objetivo()} hace ${resultado().comparaciones} comparaciones.`}
          viewBox={`0 0 ${ANCHO} 100`}
          class="mx-auto h-auto w-full max-w-2xl text-foreground"
        >
          <For each={ORDEN_INICIAL.map((_, k) => k)}>
            {(k) => (
              <g>
                <text
                  x={lugar(k).x + lugar(k).w / 2}
                  y="16"
                  text-anchor="middle"
                  class="fill-muted-foreground font-mono text-[13px]"
                >
                  {k}
                </text>
                <Show when={k < miradas()}>
                  <circle
                    cx={lugar(k).x + lugar(k).w / 2}
                    cy="90"
                    r="4"
                    class="fill-gold"
                  />
                </Show>
              </g>
            )}
          </For>
          <For each={ORDEN_INICIAL}>
            {(v) => {
              const k = () => orden().indexOf(v);
              return (
                <Ficha
                  lugar={() => lugar(k())}
                  nace={() => ({ x: lugar(k()).x, y: lugar(k()).y })}
                  texto={() => String(v)}
                  foco={() =>
                    elegida() === k() || (!r.espera() && v === objetivo())
                  }
                  elegible={abierto}
                  tocar={() => tocar(k())}
                  etiqueta={() => `Valor ${v}, posición ${k()}`}
                />
              );
            }}
          </For>
        </svg>
      </div>
      <Show when={abierto()}>
        <div class="flex flex-col gap-3 border-t border-border pt-4">
          <Retos retos={RETOS_CASOS} logrados={logrados()} />
        </div>
      </Show>
      <Show when={r.paso().conBarras}>
        <Lienzo
          bajo
          medida={medida}
          etiqueta={() =>
            `Comparaciones según la posición del ${OBJETIVO}: de 1 en la posición 0 a ${ORDEN_INICIAL.length} en la última.`
          }
        />
      </Show>
      <Lateral ancla={() => raiz} codigo={lineas}>
        <Decir recorrido={r} />
      </Lateral>
    </div>
  );
}

const MAQUINAS = [
  { veces: 1, nombre: "Tu máquina" },
  { veces: 10, nombre: "10 veces mejor" },
  { veces: 1000, nombre: "1000 veces mejor" },
];

export function EscenaReloj() {
  let raiz: HTMLDivElement | undefined;
  const guion = guionReloj();
  const r = usarRecorrido<PasoReloj>({
    raiz: () => raiz,
    inicial: () => guion,
    tiempo: 2400,
  });
  const [maquina, setMaquina] = createSignal(10);
  const veces = () =>
    r.paso().abierto ? maquina() : r.espera() ? 1 : r.paso().veces;
  const filas = () => filasReloj(veces());
  const COLUMNAS = ["n log₂ n", "n²", "2ⁿ"];
  const FILA_FOCO = 2;
  const lineas = () => [
    { texto: "# 1.000.000 de pasos por milisegundo", activa: true },
    { texto: "tiempo ← pasos / 1.000.000 ms" },
  ];
  return (
    <div
      ref={raiz}
      onKeyDown={r.teclas}
      class="escena vidrio not-prose flex flex-col gap-4 p-3 sm:p-5"
    >
      <table class="w-full table-fixed text-left">
        <caption class="sr-only">
          Tiempo que tarda cada forma de crecer, a un millón de pasos por
          milisegundo.
        </caption>
        <thead class="type-caption text-muted-foreground">
          <tr>
            <th scope="col" class="px-2 py-1 font-normal">
              n
            </th>
            <For each={COLUMNAS}>
              {(c) => (
                <th
                  scope="col"
                  class="px-1 py-1 text-right font-normal sm:px-2"
                >
                  {c}
                </th>
              )}
            </For>
          </tr>
        </thead>
        <tbody>
          <For each={REGLAS_RELOJ}>
            {(regla, k) => (
              <tr class="border-t border-border">
                <th
                  scope="row"
                  class="px-1 py-3 font-mono text-xs font-normal sm:px-2 sm:text-base"
                >
                  {regla.nombre}
                </th>
                <For each={[0, 1, 2]}>
                  {(c) => (
                    <td
                      class={[
                        "px-1 py-3 text-right text-xs break-words transition-colors duration-200 sm:px-2 sm:text-lg",
                        k() === FILA_FOCO && c === 1
                          ? "bg-gold/20 font-semibold"
                          : "",
                      ]}
                    >
                      {filas()[k()]!.celdas[c]}
                    </td>
                  )}
                </For>
              </tr>
            )}
          </For>
        </tbody>
      </table>
      <Show when={r.paso().abierto}>
        <div class="flex flex-wrap gap-2 border-t border-border pt-4">
          <For each={MAQUINAS}>
            {(m) => (
              <button
                type="button"
                aria-pressed={maquina() === m.veces ? "true" : "false"}
                class={maquina() === m.veces ? PRINCIPAL : BOTON}
                onClick={() => setMaquina(m.veces)}
              >
                {m.nombre}
              </button>
            )}
          </For>
        </div>
      </Show>
      <Lateral ancla={() => raiz} codigo={lineas}>
        <Decir recorrido={r} />
      </Lateral>
    </div>
  );
}
