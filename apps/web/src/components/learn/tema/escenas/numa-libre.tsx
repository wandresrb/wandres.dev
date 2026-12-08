/** @jsxImportSource @solidjs/web */
import { For, Show } from "solid-js";
import { createSignal } from "@lib/reactivo";
import {
  CORTO,
  INICIO,
  RETOS,
  correrEleccion,
  logrosDe,
  pasoDe,
  type Eleccion,
} from "@lib/study/escenas/numa-libre";
import type { PasoN } from "@lib/study/escenas/numa-foto";
import { SUPUESTOS, uno } from "@lib/study/escenas/numa-guiones";
import type { Reparto } from "@lib/study/escenas/numa-medidas";
import { Lateral } from "./comun";
import { Barras, Datos } from "./crecimiento-piezas";
import { Decir, Retos, usarRecorrido } from "./ed-recorrido";
import { Leyenda, Plano } from "./numa-plano";
import { usarAngosto } from "./segmento-tablero";

const REPARTOS: readonly { valor: Reparto; etiqueta: string }[] = [
  { valor: "compartido", etiqueta: "Un contador compartido" },
  { valor: "falso", etiqueta: "Contadores pegados en una línea" },
  { valor: "separado", etiqueta: "Una línea por núcleo" },
];

const MARCAS = 4;

export function EscenaLibre() {
  let raiz: HTMLDivElement | undefined;
  const [e, setE] = createSignal<Eleccion>(INICIO);
  const [logrados, setLogrados] = createSignal<ReadonlySet<string>>(new Set());
  const [marcas, setMarcas] = createSignal<
    readonly { nombre: string; valor: number }[]
  >([]);
  const r = usarRecorrido<PasoN>({
    raiz: () => raiz,
    inicial: () => [pasoDe(INICIO)],
    libre: true,
  });
  const angosto = usarAngosto(() => raiz);
  const cambiar = (parte: Partial<Eleccion>) => {
    const nueva = { ...e(), ...parte };
    setE(nueva);
    const c = correrEleccion(nueva);
    r.poner([pasoDe(nueva, c)]);
    setLogrados(new Set([...logrados(), ...logrosDe(nueva, c)]));
    setMarcas(
      [
        {
          nombre: `${nueva.nucleos}, ${CORTO[nueva.reparto]}, ${nueva.lecturas} %`,
          valor: c.opsPorUs,
        },
        ...marcas(),
      ].slice(0, MARCAS),
    );
  };
  return (
    <div
      ref={raiz}
      onKeyDown={r.teclas}
      class="escena vidrio not-prose flex flex-col gap-4 p-3 sm:p-5"
    >
      <Datos datos={r.paso().datos ?? []} />
      <Plano foto={() => r.paso().foto!} angosto={angosto} adelante={() => 0} />
      <Leyenda />
      <p class="m-0 type-caption text-muted-foreground">{SUPUESTOS}</p>
      <div class="flex flex-col gap-3 border-t border-border pt-4">
        <fieldset class="m-0 flex flex-col gap-1 border-0 p-0">
          <legend class="type-caption text-muted-foreground">
            Colocación de los datos
          </legend>
          <div class="flex flex-col sm:flex-row sm:flex-wrap sm:gap-x-5">
            <For each={REPARTOS}>
              {(o) => (
                <label class="flex min-h-11 items-center gap-2 type-body-sm">
                  <input
                    type="radio"
                    name="numa-reparto"
                    checked={e().reparto === o.valor}
                    onChange={() => cambiar({ reparto: o.valor })}
                  />
                  {o.etiqueta}
                </label>
              )}
            </For>
          </div>
        </fieldset>
        <div class="grid gap-3 sm:grid-cols-2">
          <label class="flex min-w-0 flex-col gap-1 type-caption">
            <span>Núcleos: {e().nucleos}</span>
            <input
              type="range"
              class="min-h-11 w-full"
              min="1"
              max="8"
              step="1"
              value={e().nucleos}
              onInput={(v) =>
                cambiar({ nucleos: Number(v.currentTarget.value) })
              }
            />
          </label>
          <label class="flex min-w-0 flex-col gap-1 type-caption">
            <span>Mezcla: {e().lecturas} % leen el total</span>
            <input
              type="range"
              class="min-h-11 w-full"
              min="0"
              max="100"
              step="5"
              value={e().lecturas}
              onInput={(v) =>
                cambiar({ lecturas: Number(v.currentTarget.value) })
              }
            />
          </label>
        </div>
        <label class="flex min-h-11 items-center gap-2 type-body-sm">
          <input
            type="checkbox"
            checked={e().unHilo}
            onChange={(v) => cambiar({ unHilo: v.currentTarget.checked })}
          />
          Un solo hilo inicializa la tabla (el error)
        </label>
        <Show when={marcas().length > 1}>
          <Barras
            titulo="Tus últimas corridas: núcleos, colocación y lecturas"
            filas={marcas().map((m, k) => ({
              nombre: m.nombre,
              valor: m.valor,
              rotulo: uno(m.valor),
              foco: k === 0,
            }))}
          />
        </Show>
        <Retos retos={RETOS} logrados={logrados()} />
      </div>
      <Lateral ancla={() => raiz} codigo={() => r.paso().codigo ?? []}>
        <Decir recorrido={r} />
      </Lateral>
    </div>
  );
}
