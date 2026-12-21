/** @jsxImportSource @solidjs/web */
import {
  For,
  Show,
  createEffect,
  createMemo,
  createSignal,
  flush,
} from "solid-js";
import {
  guionCompactar,
  guionEscribir,
  guionLapida,
  guionLeer,
  guionRegistro,
  guionSecuencial,
  guionTemprana,
} from "@lib/study/escenas/lsm-guiones";
import {
  ESCRITURAS,
  NOMBRE_POLITICA,
  SUPUESTOS_CARGA,
  curvasCarga,
  datosCarga,
  guionAtasco,
  guionCarga,
  guionCostos,
  guionElegir,
  guionLlevar,
  guionUsos,
  guionVolumen,
  pasoAtasco,
  pasoCostos,
  type AjustesCarga,
} from "@lib/study/escenas/lsm-guiones-costos";
import type { PasoLsm } from "@lib/study/escenas/lsm-foto";
import type { Politica } from "@lib/study/escenas/lsm-medidas";
import { Lateral } from "./comun";
import { Barras, Datos, Lienzo, Tabla } from "./crecimiento-piezas";
import { Decir, usarRecorrido } from "./ed-recorrido";
import { ContadorDisco, TiraVista, usarAngosto } from "./btree-disco";
import { EscenaLibre } from "./lsm-libre";
import { CostosVista, TableroLsm } from "./lsm-tablero";
import { Tarjetas } from "./segmento-piezas";

const GUIONES = {
  escribir: guionEscribir,
  secuencial: guionSecuencial,
  registro: guionRegistro,
  leer: guionLeer,
  lapida: guionLapida,
  compactar: guionCompactar,
  volumen: guionVolumen,
  costos: guionCostos,
  carga: guionCarga,
  elegir: guionElegir,
  atasco: guionAtasco,
  usos: guionUsos,
  llevar: guionLlevar,
} satisfies Record<string, () => PasoLsm[]>;

export type Capitulo = keyof typeof GUIONES | "temprana" | "libre";

const POLITICAS: readonly Politica[] = ["nunca", "tandas", "niveles"];

function EscenaGuion(props: { capitulo: Exclude<Capitulo, "libre"> }) {
  let raiz: HTMLDivElement | undefined;
  const c = props.capitulo;
  const [error, setError] = createSignal(false);
  const guion = () =>
    c === "temprana" ? guionTemprana(error()) : GUIONES[c]();
  const r = usarRecorrido<PasoLsm>({
    raiz: () => raiz,
    inicial: guion,
    tiempo: 1700,
  });
  const angosto = usarAngosto(() => raiz);
  createEffect(
    () => [error(), guion()] as const,
    ([, pasos]) => r.poner(pasos),
    { defer: true },
  );

  const alFinal = () => r.i() === r.pasos().length - 1;
  const [politica, setPolitica] = createSignal<Politica>("niveles");
  const [razon, setRazon] = createSignal(4);
  const [ritmo, setRitmo] = createSignal(5);
  const [mezcla, setMezcla] = createSignal(3);
  const [cargaAjustes, setCargaAjustes] = createSignal<AjustesCarga>({
    ausentes: false,
    filtro: false,
    politica: "tandas",
  });

  const cambiarCostos = () => {
    const pasos = r.pasos();
    r.poner([...pasos.slice(0, -1), pasoCostos(politica(), razon())]);
  };
  const verCostos = () => c === "costos" && alFinal();
  const verAtasco = () => c === "atasco" && alFinal();
  const verCarga = () => c === "carga" && alFinal();

  const curva = createMemo(() =>
    verCarga() ? curvasCarga(cargaAjustes()) : undefined,
  );
  const detalle = createMemo(() =>
    verCarga() ? datosCarga(ESCRITURAS[mezcla()]!, cargaAjustes()) : undefined,
  );
  const atasco = createMemo(() =>
    verAtasco() ? pasoAtasco(ritmo()) : undefined,
  );
  const medida = () => curva() ?? atasco()?.medida ?? r.paso().medida;
  const titulo = () => atasco()?.titulo ?? r.paso().titulo ?? "";
  const etiquetaMedida = () => {
    const m = medida();
    if (!m) return "";
    return `Gráfica medida según ${m.ejeNombre}. ${m.series
      .map(
        (s) =>
          `${s.nombre}: de ${s.valores[0] ?? "—"} a ${s.valores.at(-1) ?? "—"}`,
      )
      .join(". ")}.`;
  };
  const datos = () =>
    atasco()?.datos ?? detalle()?.datos ?? r.paso().datos ?? [];
  const ajustar = (a: Partial<AjustesCarga>) =>
    setCargaAjustes({ ...cargaAjustes(), ...a });

  return (
    <div
      ref={raiz}
      onKeyDown={r.teclas}
      class="escena vidrio not-prose flex flex-col gap-4 p-3 sm:p-5"
    >
      <Show when={c === "temprana"}>
        <label class="flex min-h-11 items-center gap-2 type-body-sm">
          <input
            type="checkbox"
            checked={error()}
            onChange={(e) => setError(e.currentTarget.checked)}
          />
          Error: tirar la lápida en cualquier compactación
        </label>
      </Show>
      <Show when={r.paso().contador}>
        {(k) => (
          <ContadorDisco
            valor={k().valor}
            rotulo={k().rotulo}
            nota={k().nota}
          />
        )}
      </Show>
      <Datos datos={datos()} />
      <Show when={r.paso().foto}>
        {(f) => (
          <TableroLsm
            foto={f}
            angosto={angosto}
            tocar={(id) => {
              if (r.espera()) r.responder(id);
            }}
          />
        )}
      </Show>
      <Show when={r.paso().tira}>
        {(t) => <TiraVista t={t()} angosto={angosto()} />}
      </Show>
      <Show when={r.paso().costos}>{(k) => <CostosVista c={k()} />}</Show>
      <Show when={verCostos()}>
        <div class="flex flex-col gap-2 border-t border-border pt-3">
          <fieldset class="m-0 flex flex-col gap-0.5 border-0 p-0">
            <legend class="type-caption text-muted-foreground">
              Política de compactación
            </legend>
            <div class="flex flex-wrap gap-x-5">
              <For each={POLITICAS}>
                {(p) => (
                  <label class="flex min-h-11 items-center gap-2 type-body-sm">
                    <input
                      type="radio"
                      name="politica-lsm"
                      checked={politica() === p}
                      onChange={() => {
                        setPolitica(p);
                        flush();
                        cambiarCostos();
                      }}
                    />
                    {NOMBRE_POLITICA[p]}
                  </label>
                )}
              </For>
            </div>
          </fieldset>
          <label class="flex flex-col gap-1 type-caption">
            <span>
              Razón entre capas: <span class="font-mono">{razon()}</span>
            </span>
            <input
              type="range"
              min="2"
              max="10"
              value={razon()}
              disabled={politica() === "nunca"}
              onInput={(e) => {
                setRazon(Number(e.currentTarget.value));
                flush();
                cambiarCostos();
              }}
            />
          </label>
        </div>
      </Show>
      <Show when={detalle()?.filas ?? r.paso().filas} keyed>
        {(f) => <Barras titulo={titulo()} filas={f} />}
      </Show>
      <Show when={medida()}>
        <div class="my-auto flex flex-col gap-2">
          <Show when={!detalle()}>
            <span class="type-caption text-muted-foreground">{titulo()}</span>
          </Show>
          <Lienzo
            medida={() => medida()!}
            etiqueta={etiquetaMedida}
            bajo={Boolean(detalle())}
          />
        </div>
      </Show>
      <Show when={verCarga()}>
        <div class="flex flex-col gap-2 border-t border-border pt-3">
          <label class="flex flex-col gap-1 type-caption">
            <span>
              Escrituras en la mezcla:{" "}
              <span class="font-mono">{ESCRITURAS[mezcla()]} %</span>
            </span>
            <input
              type="range"
              min="0"
              max={ESCRITURAS.length - 1}
              value={mezcla()}
              onInput={(e) => setMezcla(Number(e.currentTarget.value))}
            />
          </label>
          <div class="flex flex-wrap gap-x-5">
            <label class="flex min-h-11 items-center gap-2 type-body-sm">
              <input
                type="checkbox"
                checked={cargaAjustes().politica === "niveles"}
                onChange={(e) =>
                  ajustar({
                    politica: e.currentTarget.checked ? "niveles" : "tandas",
                  })
                }
              />
              Compactar por niveles
            </label>
            <label class="flex min-h-11 items-center gap-2 type-body-sm">
              <input
                type="checkbox"
                checked={cargaAjustes().ausentes}
                onChange={(e) => ajustar({ ausentes: e.currentTarget.checked })}
              />
              Claves que casi nunca existen
            </label>
            <label class="flex min-h-11 items-center gap-2 type-body-sm">
              <input
                type="checkbox"
                checked={cargaAjustes().filtro}
                onChange={(e) => ajustar({ filtro: e.currentTarget.checked })}
              />
              Filtro de Bloom
            </label>
          </div>
          <span class="type-caption text-muted-foreground">
            {SUPUESTOS_CARGA}
          </span>
        </div>
      </Show>
      <Show when={verAtasco()}>
        <label class="flex flex-col gap-1 type-caption">
          <span>
            Archivos que entran por tick:{" "}
            <span class="font-mono">{ritmo()}</span>
          </span>
          <input
            type="range"
            min="1"
            max="10"
            value={ritmo()}
            onInput={(e) => setRitmo(Number(e.currentTarget.value))}
          />
        </label>
      </Show>
      <Show when={r.paso().tarjetas} keyed>
        {(t) => <Tarjetas tarjetas={t} />}
      </Show>
      <Show when={r.paso().tabla} keyed>
        {(t) => (
          <div class={r.paso().filas ? "" : "my-auto"}>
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

export default function EscenaLsm(props: { capitulo: Capitulo }) {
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
