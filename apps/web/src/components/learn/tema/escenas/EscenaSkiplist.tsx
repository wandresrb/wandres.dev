/** @jsxImportSource @solidjs/web */
import { For, Show, createEffect } from "solid-js";
import { createMemo, createSignal } from "@lib/reactivo";
import { Skiplist } from "@lib/study/escenas/skiplist";
import { fotoDe, type PasoSkip } from "@lib/study/escenas/skiplist-foto";
import {
  guionAtajos,
  guionBuscar,
  guionEficiente,
  guionProblema,
  guionVias,
} from "@lib/study/escenas/skiplist-guiones";
import {
  guionBorrar,
  guionForma,
  guionMoneda,
  guionOrden,
} from "@lib/study/escenas/skiplist-guiones-moneda";
import {
  guionCifras,
  guionGarantias,
  guionPuesto,
  guionRango,
} from "@lib/study/escenas/skiplist-guiones-garantias";
import {
  guionAzar,
  guionComparacion,
  guionConcurrencia,
  guionContada,
  guionLlevar,
  guionRompe,
  guionUsos,
} from "@lib/study/escenas/skiplist-guiones-resumen";
import { Lateral } from "./comun";
import { Barras, Datos, Lienzo, Tabla } from "./crecimiento-piezas";
import { Decir, usarRecorrido, type Recorrido } from "./ed-recorrido";
import { Tarjetas } from "./segmento-piezas";
import { usarAngosto } from "./segmento-tablero";
import { EscenaLibre } from "./skiplist-libre";
import { Comparativa, Monedas, describir } from "./skiplist-piezas";
import { Vias } from "./skiplist-vias";

const GUIONES = {
  problema: guionProblema,
  vias: guionVias,
  buscar: guionBuscar,
  atajos: guionAtajos,
  eficiente: guionEficiente,
  moneda: guionMoneda,
  orden: guionOrden,
  forma: guionForma,
  borrar: guionBorrar,
  garantias: guionGarantias,
  cifras: guionCifras,
  puesto: guionPuesto,
  concurrencia: guionConcurrencia,
  comparacion: guionComparacion,
  rompe: guionRompe,
  usos: guionUsos,
  contada: guionContada,
  llevar: guionLlevar,
} satisfies Record<string, () => PasoSkip[]>;

export type Capitulo = keyof typeof GUIONES | "rangos" | "azar" | "libre";

const CAMPO =
  "min-h-11 rounded-xl border border-(--glass-border) bg-(--glass) px-3 font-mono text-foreground focus-ring";

const mil = (v: number) => v.toLocaleString("es", { maximumFractionDigits: 2 });

const TOPES = [0, 5, 10, 15, 20, 25, 30, 35, 40, 45, 50, 55, 60, 65] as const;

function EscenaGuion(props: { capitulo: Exclude<Capitulo, "libre"> }) {
  let raiz: HTMLDivElement | undefined;
  const c = props.capitulo;
  const [desde, setDesde] = createSignal(20);
  const [hasta, setHasta] = createSignal(50);
  const [porClave, setPorClave] = createSignal(false);
  const [alturas, setAlturas] =
    createSignal<readonly (readonly [number, number])[]>();
  const guion = (): PasoSkip[] =>
    c === "rangos"
      ? guionRango(desde(), hasta())
      : c === "azar"
        ? guionAzar(porClave())
        : GUIONES[c]();
  const r: Recorrido<PasoSkip> = usarRecorrido<PasoSkip>({
    raiz: () => raiz,
    inicial: guion,
    tiempo: 1700,
    etiqueta: (): string | undefined => r.paso().etiqueta,
  });
  const angosto = usarAngosto(() => raiz);
  createEffect(
    () => [desde(), hasta(), porClave()] as const,
    () => {
      r.poner(guion());
    },
    { defer: true },
  );

  createEffect(
    () => {
      const t = r.paso().toque;
      return r.espera() && t ? t.base : undefined;
    },
    (base) => {
      setAlturas(base);
    },
  );
  const tocables = createMemo(() => {
    const t = r.paso().toque;
    const a = alturas();
    if (!t || !a) return new Set<number>();
    const ahora = new Map(a);
    return new Set(
      t.objetivo.filter(([k, h]) => ahora.get(k) !== h).map(([k]) => k),
    );
  });
  const tocar = (clave: number) => {
    const t = r.paso().toque;
    const a = alturas();
    if (!t || !a) return;
    const meta = new Map(t.objetivo);
    const nuevas = a.map(
      ([k, h]) => [k, k === clave ? meta.get(k)! : h] as const,
    );
    setAlturas(nuevas);
    const ahora = new Map(nuevas);
    if (t.objetivo.every(([k, h]) => ahora.get(k) === h)) r.responder("hecho");
  };
  const foto = createMemo(() => {
    const a = alturas();
    return a ? fotoDe(Skiplist.conAlturas(a), { niveles: 3 }) : r.paso().foto;
  });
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
      <Show when={c === "rangos"}>
        <div class="flex flex-wrap items-end gap-3 type-caption">
          <label class="flex flex-col gap-1">
            Desde
            <select
              class={CAMPO}
              onChange={(e) => {
                const v = Number(e.currentTarget.value);
                setDesde(v);
                if (hasta() < v) setHasta(v);
              }}
            >
              <For each={TOPES}>
                {(v) => (
                  <option value={v} selected={v === desde()}>
                    {v}
                  </option>
                )}
              </For>
            </select>
          </label>
          <label class="flex flex-col gap-1">
            Hasta
            <select
              class={CAMPO}
              onChange={(e) => {
                const v = Number(e.currentTarget.value);
                setHasta(v);
                if (desde() > v) setDesde(v);
              }}
            >
              <For each={TOPES}>
                {(v) => (
                  <option value={v} selected={v === hasta()}>
                    {v}
                  </option>
                )}
              </For>
            </select>
          </label>
        </div>
      </Show>
      <Show when={c === "azar"}>
        <label class="flex min-h-11 items-center gap-2 type-body-sm">
          <input
            type="checkbox"
            checked={porClave()}
            onChange={(e) => setPorClave(e.currentTarget.checked)}
          />
          Error: la altura sale de la clave
        </label>
      </Show>
      <Show when={r.paso().tiros}>{(t) => <Monedas tiros={t()} />}</Show>
      <Show when={foto()}>
        {(f) => (
          <Vias
            foto={f}
            angosto={angosto}
            etiqueta={() => describir(f())}
            espera={() => Boolean(r.espera())}
            tocar={r.paso().toque ? tocar : undefined}
            tocables={tocables}
          />
        )}
      </Show>
      <Show when={r.paso().tarjetas} keyed>
        {(t) => <Tarjetas tarjetas={t} />}
      </Show>
      <Show when={r.paso().comparativa} keyed>
        {(k) => <Comparativa c={k} espera={Boolean(r.espera())} />}
      </Show>
      <Show when={r.paso().filas} keyed>
        {(f) => <Barras titulo={r.paso().titulo ?? ""} filas={f} />}
      </Show>
      <Show when={r.paso().medida}>
        <div class="my-auto flex flex-col gap-2">
          <span class="type-caption text-muted-foreground">
            {r.paso().titulo}
          </span>
          <Lienzo medida={() => r.paso().medida!} etiqueta={etiquetaMedida} />
        </div>
      </Show>
      <Show when={r.paso().tabla} keyed>
        {(t) => (
          <div class={foto() ? "overflow-x-auto" : "my-auto overflow-x-auto"}>
            <Tabla columnas={t.columnas} filas={t.filas} />
          </div>
        )}
      </Show>
      <Lateral ancla={() => raiz} codigo={() => r.paso().codigo ?? []}>
        <Decir recorrido={r} reiniciar={() => r.poner(guion())} />
      </Lateral>
    </div>
  );
}

export default function EscenaSkiplist(props: { capitulo: Capitulo }) {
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
