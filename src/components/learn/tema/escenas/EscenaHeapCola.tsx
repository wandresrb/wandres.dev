/** @jsxImportSource @solidjs/web */
import { For, Show, createMemo } from "solid-js";
import {
  guionColaFilas,
  type CapituloCola,
  type PasoCola,
} from "@lib/study/escenas/heap-costo";
import { Lateral } from "./comun";
import { Decir, usarRecorrido } from "./ed-recorrido";
import { Estacion, Ficha, type Lugar } from "./piezas-pila-cola";

export type Capitulo = CapituloCola;

const ANCHO = 340;
const FILA = 96;
const CELDA = 34;

export default function EscenaHeapCola(props: { capitulo: Capitulo }) {
  let raiz: HTMLDivElement | undefined;
  const r = usarRecorrido<PasoCola>({
    raiz: () => raiz,
    inicial: () => guionColaFilas(props.capitulo),
    tiempo: 1500,
  });

  const visto = createMemo(() =>
    r.espera() ? r.pasos()[r.i() - 1]! : r.paso(),
  );
  const filas = () => visto().filas;
  const operacion = () => r.paso().operacion;
  const alto = () => filas().length * FILA;

  const claves = createMemo(() => {
    const todas = new Set<string>();
    for (const p of r.pasos())
      p.filas.forEach((f, k) => {
        for (const v of f.valores) todas.add(`${k}-${v}`);
      });
    return [...todas];
  });
  const lugar = (clave: string): Lugar | undefined => {
    const [k, v] = clave.split("-").map(Number) as [number, number];
    const i = filas()[k]?.valores.indexOf(v) ?? -1;
    if (i < 0) return undefined;
    return { x: 2 + i * CELDA, y: k * FILA + 30, w: CELDA - 4, h: 44 };
  };

  const lineas = () =>
    r.paso().codigo.map((texto) => ({ texto, activa: !r.espera() }));

  return (
    <div
      ref={raiz}
      onKeyDown={r.teclas}
      class="escena vidrio not-prose flex flex-col gap-4 p-3 sm:p-5"
    >
      <div class="grid grid-cols-2 gap-1.5 sm:gap-2">
        <Estacion nombre="Petición" valor={operacion()} activa />
        <Estacion
          nombre="Respuesta"
          valor={
            r.espera() || visto().devuelto === undefined
              ? "·"
              : String(visto().devuelto)
          }
        />
      </div>

      <svg
        role="group"
        aria-label={filas()
          .map(
            (f) =>
              `${f.nombre}: ${f.valores.join(", ") || "vacía"}; ${f.ops} operaciones.`,
          )
          .join(" ")}
        viewBox={`0 0 ${ANCHO} ${alto()}`}
        class="mx-auto h-auto w-full max-w-xl text-foreground"
      >
        <For each={filas()}>
          {(f, k) => {
            const paga = () => !r.espera() && visto().paga === k();
            return (
              <g>
                <text
                  x="2"
                  y={k() * FILA + 18}
                  class={[
                    "text-[14px]",
                    paga()
                      ? "fill-foreground font-semibold"
                      : "fill-muted-foreground",
                  ]}
                >
                  {f.nombre}
                </text>
                <text
                  x={ANCHO - 2}
                  y={k() * FILA + 18}
                  text-anchor="end"
                  class="fill-foreground font-mono text-[13px]"
                >
                  {`${f.ops} operaciones${f.ultima ? ` (+${f.ultima})` : ""}`}
                </text>
                <For each={[0, 1, 2, 3, 4, 5, 6, 7, 8]}>
                  {(i) => (
                    <rect
                      x={2 + i * CELDA}
                      y={k() * FILA + 30}
                      width={CELDA - 4}
                      height="44"
                      rx="8"
                      stroke-dasharray="4 4"
                      class="fill-none stroke-border"
                    />
                  )}
                </For>
              </g>
            );
          }}
        </For>
        <For each={claves()}>
          {(clave) => {
            const valor = clave.split("-")[1]!;
            const k = Number(clave.split("-")[0]);
            const i = () => filas()[k]?.valores.indexOf(Number(valor)) ?? -1;
            return (
              <Ficha
                lugar={() => lugar(clave)}
                nace={() => ({
                  x: 2 + filas()[k]!.valores.length * CELDA,
                  y: k * FILA + 4,
                })}
                texto={() => valor}
                foco={() =>
                  !r.espera() && i() >= 0 && visto().devuelto === Number(valor)
                }
                elegible={() => false}
                tocar={() => undefined}
                etiqueta={() => `Valor ${valor}`}
              />
            );
          }}
        </For>
      </svg>

      <Show when={props.capitulo === "urgencias"}>
        <p class="m-0 type-caption text-muted-foreground">
          Cuenta cada valor que se mira o se mueve. Ordenados, el más urgente
          está al final, para sacarlo sin correr a nadie.
        </p>
      </Show>

      <Lateral ancla={() => raiz} codigo={lineas}>
        <Decir recorrido={r} />
      </Lateral>
    </div>
  );
}
