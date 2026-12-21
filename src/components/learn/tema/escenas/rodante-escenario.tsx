/** @jsxImportSource @solidjs/web */
import { Show } from "solid-js";
import type { PasoRodante } from "@lib/study/escenas/rodante-tipos";
import { Datos, Lienzo, Tabla } from "./crecimiento-piezas";
import {
  Estaciones,
  Filas,
  Heroe,
  TablaRejilla,
  TiraDeLetras,
  TiraEnFilas,
  TirasDeTrozos,
} from "./rodante-tira";

export function Escenario(props: {
  paso: () => PasoRodante;
  angosto: () => boolean;
  tocable?: () => boolean;
  tocar?: (k: number) => void;
}) {
  const p = props.paso;
  const conTira = () => p().tira && !p().tira!.envuelta;
  const etiqueta = () => {
    const m = p().medida;
    if (!m) return "";
    const series = m.series
      .map(
        (s) => `${s.nombre}: ${s.valores.slice(0, m.hasta).at(-1) ?? "nada"}`,
      )
      .join(". ");
    return `Gráfica medida según ${m.ejeNombre}. ${series}.`;
  };
  return (
    <>
      <Datos datos={p().datos ?? []} />
      <div class="flex flex-1 flex-col justify-center gap-3">
        <Show when={p().numero}>
          <Heroe
            numero={() => p().numero!}
            objetivo={() => p().objetivo}
            angosto={props.angosto}
            activa={() => Boolean(p().numero?.cifras.length)}
          />
        </Show>
        <Show when={conTira()}>
          <TiraDeLetras
            tira={() => p().tira!}
            angosto={props.angosto}
            {...(props.tocable ? { tocable: props.tocable } : {})}
            {...(props.tocar ? { tocar: props.tocar } : {})}
          />
        </Show>
        <Show when={p().tira?.envuelta}>
          <TiraEnFilas tira={() => p().tira!} />
        </Show>
        <Show when={p().estaciones?.length}>
          <Estaciones lista={p().estaciones!} />
        </Show>
        <Show when={p().rejilla} keyed>
          {(r) => <TablaRejilla rejilla={r} />}
        </Show>
        <Show when={p().filas} keyed>
          {(f) => <Filas filas={f} />}
        </Show>
        <Show when={p().bloques} keyed>
          {(b) => <TirasDeTrozos bloques={b} />}
        </Show>
        <Show when={p().medida}>
          <Lienzo
            medida={() => p().medida!}
            etiqueta={etiqueta}
            bajo={Boolean(p().tabla)}
          />
        </Show>
        <Show when={p().tabla} keyed>
          {(t) => <Tabla columnas={t.columnas} filas={t.filas} />}
        </Show>
      </div>
    </>
  );
}

export const lineasDe = (p: PasoRodante, esperando: boolean) =>
  p.codigo.map((texto, k) => ({
    texto,
    activa: !esperando && k === p.activa,
  }));
