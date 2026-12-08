/** @jsxImportSource @solidjs/web */
import { Show, createEffect } from "solid-js";
import { createSignal } from "@lib/reactivo";
import type { PasoN } from "@lib/study/escenas/numa-foto";
import {
  SUPUESTOS,
  guionLejos,
  guionNuma,
  guionProblema,
  guionToque,
} from "@lib/study/escenas/numa-guiones";
import {
  guionDecidir,
  guionLlevar,
  guionMedir,
  guionRompe,
  guionUsos,
} from "@lib/study/escenas/numa-guiones-cierre";
import {
  guionEscribir,
  guionFalso,
  guionRebote,
} from "@lib/study/escenas/numa-guiones-lineas";
import {
  guionContador,
  guionCuando,
  guionGrafica,
  guionPrecio,
  guionTabla,
} from "@lib/study/escenas/numa-guiones-particion";
import { Lateral } from "./comun";
import { Datos, Lienzo, Tabla } from "./crecimiento-piezas";
import { Decir, usarRecorrido, type Recorrido } from "./ed-recorrido";
import { EscenaLibre } from "./numa-libre";
import { Escalera, Leyenda, Particiones, Plano, Tira } from "./numa-plano";
import { Tarjetas } from "./segmento-piezas";
import { usarAngosto } from "./segmento-tablero";

const GUIONES = {
  problema: guionProblema,
  numa: guionNuma,
  lejos: guionLejos,
  rebote: guionRebote,
  escribir: guionEscribir,
  contador: guionContador,
  tabla: guionTabla,
  precio: guionPrecio,
  cuando: guionCuando,
  grafica: guionGrafica,
  medir: guionMedir,
  decidir: guionDecidir,
  rompe: guionRompe,
  usos: guionUsos,
  llevar: guionLlevar,
} satisfies Record<string, () => PasoN[]>;

export type Capitulo = keyof typeof GUIONES | "toque" | "falso" | "libre";

const mil = (v: number) => v.toLocaleString("es", { maximumFractionDigits: 1 });

function EscenaGuion(props: { capitulo: Exclude<Capitulo, "libre"> }) {
  let raiz: HTMLDivElement | undefined;
  const c = props.capitulo;
  const [unHilo, setUnHilo] = createSignal(true);
  const [separar, setSeparar] = createSignal(false);
  const guion = (): PasoN[] =>
    c === "toque"
      ? guionToque(unHilo())
      : c === "falso"
        ? guionFalso(separar())
        : GUIONES[c]();
  const r: Recorrido<PasoN> = usarRecorrido<PasoN>({
    raiz: () => raiz,
    inicial: guion,
    tiempo: 1700,
    etiqueta: (): string | undefined => r.paso().etiqueta,
  });
  const angosto = usarAngosto(() => raiz);
  const interruptor = (poner: (v: boolean) => void, v: boolean) => {
    const resumen = r.pasos().findIndex((p) => p.resumen);
    const llego = resumen >= 0 && r.i() >= resumen;
    poner(v);
    r.poner(llego ? guion().slice(resumen) : guion());
  };

  const [adelante, setAdelante] = createSignal(0);
  createEffect(
    () => r.i(),
    (i, antes) => {
      if (antes !== undefined && i === antes + 1) setAdelante(adelante() + 1);
    },
  );

  const pie = () => r.paso().pie ?? (r.paso().foto ? SUPUESTOS : undefined);

  const etiquetaMedida = () => {
    const m = r.paso().medida;
    if (!m) return "";
    const series = m.series
      .map(
        (s) =>
          `${s.nombre}: ${s.valores.map((v) => (v === null ? "—" : mil(v))).join(", ")}`,
      )
      .join(". ");
    return `Gráfica medida según ${m.ejeNombre}. ${series}.`;
  };
  return (
    <div
      ref={raiz}
      onKeyDown={r.teclas}
      class="escena vidrio not-prose flex flex-col gap-4 p-3 sm:p-5"
    >
      <Datos datos={r.paso().datos ?? []} />
      <Show when={c === "toque"}>
        <label class="flex min-h-11 items-center gap-2 type-body-sm">
          <input
            type="checkbox"
            checked={unHilo()}
            onChange={(e) => interruptor(setUnHilo, e.currentTarget.checked)}
          />
          Error: un solo hilo inicializa toda la tabla
        </label>
      </Show>
      <Show when={c === "falso"}>
        <label class="flex min-h-11 items-center gap-2 type-body-sm">
          <input
            type="checkbox"
            checked={separar()}
            onChange={(e) => interruptor(setSeparar, e.currentTarget.checked)}
          />
          Separar a y b con relleno
        </label>
      </Show>
      <div class="my-auto flex flex-col gap-4">
        <Show when={r.paso().tira} keyed>
          {(t) => <Tira tira={t} angosto={angosto()} />}
        </Show>
        <Show when={r.paso().foto}>
          {(f) => (
            <>
              <Plano foto={f} angosto={angosto} adelante={adelante} />
              <Show when={f().conEstados}>
                <Leyenda />
              </Show>
            </>
          )}
        </Show>
        <Show when={r.paso().particiones} keyed>
          {(p) => <Particiones lista={p} />}
        </Show>
        <Show when={r.paso().tarjetas} keyed>
          {(t) => <Tarjetas tarjetas={t} />}
        </Show>
        <Show when={r.paso().escalera} keyed>
          {(e) => <Escalera e={e} />}
        </Show>
        <Show when={r.paso().medida}>
          <div class="flex flex-col gap-2">
            <span class="type-caption text-muted-foreground">
              {r.paso().titulo}
            </span>
            <Lienzo medida={() => r.paso().medida!} etiqueta={etiquetaMedida} />
          </div>
        </Show>
        <Show when={r.paso().tabla} keyed>
          {(t) => (
            <div class="overflow-x-auto">
              <Tabla columnas={t.columnas} filas={t.filas} />
            </div>
          )}
        </Show>
      </div>
      <Show when={pie()}>
        <p class="m-0 type-caption text-muted-foreground">{pie()}</p>
      </Show>
      <Lateral ancla={() => raiz} codigo={() => r.paso().codigo ?? []}>
        <Decir recorrido={r} reiniciar={() => r.poner(guion())} />
      </Lateral>
    </div>
  );
}

export default function EscenaNuma(props: { capitulo: Capitulo }) {
  return (
    <Show
      when={props.capitulo !== "libre" && props.capitulo}
      fallback={<EscenaLibre />}
      keyed
    >
      {(c) => <EscenaGuion capitulo={c} />}
    </Show>
  );
}
