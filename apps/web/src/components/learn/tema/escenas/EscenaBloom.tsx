/** @jsxImportSource @solidjs/web */
import { Show, createEffect } from "solid-js";
import { createMemo, createSignal } from "@lib/reactivo";
import {
  guionAgrandar,
  guionBits,
  guionEjemplo,
  guionFalso,
  guionInsertar,
  guionLado,
  guionPreguntar,
  guionProblema,
} from "@lib/study/escenas/filtros-de-bloom-guiones";
import {
  guionCuantas,
  guionCuenta,
  guionDoble,
  guionPresupuesto,
  guionTasa,
} from "@lib/study/escenas/filtros-de-bloom-guiones-tasa";
import {
  guionAhorro,
  guionBorrar,
  guionContador,
  guionLlevar,
  guionMemoria,
  guionRompe,
  guionUsos,
} from "@lib/study/escenas/filtros-de-bloom-guiones-mas";
import type { PasoBloom } from "@lib/study/escenas/filtros-de-bloom-foto";
import { EscenaLibre } from "./bloom-libre";
import { Discos, Muestra, Superficie, Tiradas } from "./bloom-piezas";
import { Disparos, Tira, describir } from "./bloom-tira";
import { Lateral } from "./comun";
import { Barras, Datos, Lienzo, Tabla } from "./crecimiento-piezas";
import { Decir, usarRecorrido, type Recorrido } from "./ed-recorrido";
import { Tarjetas } from "./segmento-piezas";
import { usarAngosto } from "./segmento-tablero";

const GUIONES = {
  problema: guionProblema,
  bits: guionBits,
  insertar: guionInsertar,
  preguntar: guionPreguntar,
  ejemplo: guionEjemplo,
  falso: guionFalso,
  lado: guionLado,
  agrandar: guionAgrandar,
  memoria: guionMemoria,
  tasa: guionTasa,
  cuenta: guionCuenta,
  cuantas: guionCuantas,
  presupuesto: guionPresupuesto,
  doble: guionDoble,
  contador: guionContador,
  ahorro: guionAhorro,
  rompe: guionRompe,
  usos: guionUsos,
  llevar: guionLlevar,
} satisfies Record<string, () => PasoBloom[]>;

export type Capitulo = keyof typeof GUIONES | "borrar" | "libre";

const mil = (v: number) => v.toLocaleString("es", { maximumFractionDigits: 2 });

function EscenaGuion(props: { capitulo: Exclude<Capitulo, "libre"> }) {
  let raiz: HTMLDivElement | undefined;
  const c = props.capitulo;
  const [conError, setConError] = createSignal(false);
  const guion = (): PasoBloom[] =>
    c === "borrar" ? guionBorrar(conError()) : GUIONES[c]();
  const r: Recorrido<PasoBloom> = usarRecorrido<PasoBloom>({
    raiz: () => raiz,
    inicial: guion,
    tiempo: 1700,
    etiqueta: (): string | undefined => r.paso().etiqueta,
  });
  const angosto = usarAngosto(() => raiz);
  createEffect(
    () => conError(),
    () => {
      r.poner(guion());
    },
    { defer: true },
  );

  const [valor, setValor] = createSignal(0);
  createEffect(
    () => r.paso(),
    (p) => {
      if (p.mando) setValor(p.mando.inicial);
    },
  );
  const vista = createMemo<PasoBloom>(() => {
    const p = r.paso();
    if (!p.mando) return p;
    return { ...p, ...p.mando.aplicar(valor() || p.mando.inicial) };
  });
  const espera = () => Boolean(r.espera());
  const tocable = () => {
    const e = r.espera();
    return Boolean(e && !e.opciones && vista().foto);
  };
  const etiquetaMedida = () => {
    const m = vista().medida;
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
      <Show when={c === "borrar"}>
        <label class="flex min-h-11 items-center gap-2 type-body-sm">
          <input
            type="checkbox"
            checked={conError()}
            onChange={(e) => setConError(e.currentTarget.checked)}
          />
          Error: borrar apagando sus bits
        </label>
      </Show>
      <Datos datos={vista().datos ?? []} />
      <Show when={vista().foto}>
        {(f) => (
          <div class="my-auto flex flex-col gap-4">
            <Disparos foto={f} espera={espera} />
            <Tira
              foto={f}
              angosto={angosto}
              espera={espera}
              tocable={tocable}
              tocar={(b) => r.responder(b)}
              etiqueta={() => describir(f())}
            />
          </div>
        )}
      </Show>
      <Show when={vista().estante}>{(e) => <Discos estante={e} />}</Show>
      <Show when={vista().area}>{(a) => <Superficie area={a} />}</Show>
      <Show when={vista().tiradas}>{(t) => <Tiradas tiradas={t} />}</Show>
      <Show when={vista().tarjetas} keyed>
        {(t) => <Tarjetas tarjetas={t} />}
      </Show>
      <Show when={vista().filas} keyed>
        {(f) => <Barras titulo={vista().titulo ?? ""} filas={f} />}
      </Show>
      <Show when={vista().medida}>
        <div class="flex flex-col gap-2">
          <span class="type-caption text-muted-foreground">
            {vista().titulo}
          </span>
          <Lienzo
            medida={() => vista().medida!}
            etiqueta={etiquetaMedida}
            bajo
          />
        </div>
      </Show>
      <Show when={vista().muestra}>
        {(b) => (
          <div class="flex flex-col gap-1">
            <span class="type-caption text-muted-foreground">
              {b().length} bits reales del filtro
            </span>
            <Muestra bits={b} />
          </div>
        )}
      </Show>
      <Show when={vista().mando}>
        {(d) => (
          <label class="flex flex-col gap-1 type-caption">
            <span>
              {d().nombre}:{" "}
              <span class="font-mono text-foreground">
                {d().rotulo(valor() || d().inicial)}
              </span>
            </span>
            <input
              type="range"
              class="min-h-11 w-full accent-(--gold)"
              min={d().min}
              max={d().max}
              step={d().salto}
              value={valor() || d().inicial}
              onInput={(e) => setValor(Number(e.currentTarget.value))}
            />
          </label>
        )}
      </Show>
      <Show when={vista().tabla} keyed>
        {(t) => (
          <div class="overflow-x-auto">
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

export default function EscenaBloom(props: { capitulo: Capitulo }) {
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
