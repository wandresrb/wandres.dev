/** @jsxImportSource @solidjs/web */
import { For, Show } from "solid-js";
import { createMemo, createSignal } from "@lib/reactivo";
import {
  ePorForma,
  guionFormas,
  guionInsercion,
  guionRompe,
  guionSalidas,
  guionTramos,
  pasoForma,
} from "@lib/study/escenas/indices-aprendidos-guiones-rompe";
import {
  guionAntes,
  guionHoy,
  guionLlevar,
  guionMedida,
} from "@lib/study/escenas/indices-aprendidos-guiones-cierre";
import {
  guionEjemplo,
  guionEspacio,
  guionFuncion,
  guionGarantia,
  guionModelo,
  guionProblema,
  guionSucio,
  guionUltima,
} from "@lib/study/escenas/indices-aprendidos-guiones";
import { bytes, type PasoR } from "@lib/study/escenas/indices-aprendidos-foto";
import {
  FORMAS,
  type Forma,
} from "@lib/study/escenas/indices-aprendidos-medidas";
import { Lateral } from "./comun";
import { Barras, Datos, Lienzo, Tabla } from "./crecimiento-piezas";
import { Decir, usarRecorrido } from "./ed-recorrido";
import { ArbolRectas } from "./recta-arbol";
import { EscenaLibre } from "./recta-libre";
import { EscenaMano } from "./recta-mano";
import { Areas, Plano } from "./recta-plano";
import { Tarjetas } from "./segmento-piezas";
import { usarAngosto } from "./segmento-tablero";

const GUIONES = {
  problema: guionProblema,
  funcion: guionFuncion,
  modelo: guionModelo,
  garantia: guionGarantia,
  ultima: guionUltima,
  ejemplo: guionEjemplo,
  sucio: guionSucio,
  espacio: guionEspacio,
  rompe: guionRompe,
  tramos: guionTramos,
  insercion: guionInsercion,
  salidas: guionSalidas,
  antes: guionAntes,
  hoy: guionHoy,
  llevar: guionLlevar,
} satisfies Record<string, () => PasoR[]>;

export type Capitulo =
  keyof typeof GUIONES | "mano" | "formas" | "medida" | "libre";

export function Escenario(props: {
  paso: () => PasoR;
  angosto: () => boolean;
  tocable?: () => boolean;
  tocar?: (k: number) => void;
}) {
  const p = props.paso;
  const etiqueta = () => {
    const m = p().medida;
    if (!m) return "";
    const series = m.series
      .map((s) => `${s.nombre}: ${s.valores.join(", ")}`)
      .join(". ");
    return `Gráfica medida según ${m.ejeNombre}. ${series}.`;
  };
  return (
    <>
      <Datos datos={p().datos ?? []} />
      <Show when={p().calculo}>
        <p class="escena-estacion m-0 rounded-2xl px-3 py-2 text-center font-mono text-sm sm:text-base">
          {p().calculo}
        </p>
      </Show>
      <div class="my-auto flex flex-col gap-4">
        <Show when={p().foto}>
          {(f) => (
            <Plano
              foto={f}
              angosto={props.angosto}
              tocable={props.tocable}
              tocar={props.tocar}
            />
          )}
        </Show>
        <Show when={p().areas} keyed>
          {(a) => <Areas areas={a} rotulo={bytes} angosto={props.angosto} />}
        </Show>
        <Show when={p().arbol}>
          {(a) => <ArbolRectas arbol={a} angosto={props.angosto} />}
        </Show>
        <Show when={p().tarjetas} keyed>
          {(t) => <Tarjetas tarjetas={t} />}
        </Show>
        <Show when={p().medida}>
          <div class="flex flex-col gap-2">
            <span class="type-caption text-muted-foreground">{p().titulo}</span>
            <Lienzo medida={() => p().medida!} etiqueta={etiqueta} />
          </div>
        </Show>
        <Show when={p().tabla} keyed>
          {(t) => (
            <div class="overflow-x-auto">
              <Tabla columnas={t.columnas} filas={t.filas} />
            </div>
          )}
        </Show>
      </div>
      <Show when={p().pie}>
        <p class="m-0 type-caption text-muted-foreground">{p().pie}</p>
      </Show>
    </>
  );
}

function usarVisto(r: {
  espera: () => unknown;
  pasos: () => readonly PasoR[];
  i: () => number;
  paso: () => PasoR;
}) {
  return createMemo(() =>
    r.espera() ? (r.pasos()[r.i() - 1] ?? r.paso()) : r.paso(),
  );
}

function EscenaGuion(props: { capitulo: keyof typeof GUIONES }) {
  let raiz: HTMLDivElement | undefined;
  const guion = GUIONES[props.capitulo];
  const r = usarRecorrido<PasoR>({
    raiz: () => raiz,
    inicial: guion,
    tiempo: 2200,
  });
  const angosto = usarAngosto(() => raiz);
  const visto = usarVisto(r);
  const enEscenario = () => {
    const p = r.espera();
    return Boolean(p && !p.opciones);
  };
  return (
    <div
      ref={raiz}
      onKeyDown={r.teclas}
      class="escena vidrio not-prose flex flex-col gap-4 p-3 sm:p-5"
    >
      <Escenario
        paso={visto}
        angosto={angosto}
        tocable={enEscenario}
        tocar={(k) => r.responder(k)}
      />
      <Lateral ancla={() => raiz} codigo={() => visto().codigo ?? []}>
        <Decir recorrido={r} reiniciar={() => r.poner(guion())} />
      </Lateral>
    </div>
  );
}

function EscenaFormas() {
  let raiz: HTMLDivElement | undefined;
  const r = usarRecorrido<PasoR>({
    raiz: () => raiz,
    inicial: guionFormas,
    tiempo: 2200,
  });
  const angosto = usarAngosto(() => raiz);
  const visto = usarVisto(r);
  const [forma, setForma] = createSignal<Forma>("uniforme");
  const [vistas, setVistas] = createSignal<ReadonlySet<Forma>>(
    new Set<Forma>(["uniforme"]),
  );
  const elegir = (f: Forma) => {
    setForma(f);
    setVistas(new Set([...vistas(), f]));
    r.poner([pasoForma(f)]);
  };
  return (
    <div
      ref={raiz}
      onKeyDown={r.teclas}
      class="escena vidrio not-prose flex flex-col gap-4 p-3 sm:p-5"
    >
      <Escenario paso={visto} angosto={angosto} />
      <fieldset class="m-0 flex flex-col gap-1 border-0 border-t border-border p-0 pt-3">
        <legend class="type-caption text-muted-foreground">
          Forma de las claves
        </legend>
        <div class="flex flex-wrap gap-x-5">
          <For each={FORMAS}>
            {(o) => (
              <label class="flex min-h-11 items-center gap-2 type-body-sm">
                <input
                  type="radio"
                  name="recta-forma"
                  checked={forma() === o.valor}
                  onChange={() => elegir(o.valor)}
                />
                {o.etiqueta}
              </label>
            )}
          </For>
        </div>
      </fieldset>
      <Show when={vistas().size > 1}>
        <Barras
          titulo="Error máximo de la recta con cada forma"
          filas={FORMAS.filter((o) => vistas().has(o.valor)).map((o) => ({
            nombre: o.etiqueta,
            valor: ePorForma(o.valor),
            foco: o.valor === forma(),
          }))}
        />
      </Show>
      <Lateral ancla={() => raiz} codigo={() => visto().codigo ?? []}>
        <Decir recorrido={r} />
      </Lateral>
    </div>
  );
}

function EscenaMedida() {
  let raiz: HTMLDivElement | undefined;
  const [forma, setForma] = createSignal<Forma>("uniforme");
  const r = usarRecorrido<PasoR>({
    raiz: () => raiz,
    inicial: () => guionMedida(forma()),
    tiempo: 2600,
  });
  const angosto = usarAngosto(() => raiz);
  const visto = usarVisto(r);
  const elegir = (f: Forma) => {
    setForma(f);
    r.poner(guionMedida(f).slice(r.i()));
  };
  return (
    <div
      ref={raiz}
      onKeyDown={r.teclas}
      class="escena vidrio not-prose flex flex-col gap-4 p-3 sm:p-5"
    >
      <fieldset class="m-0 flex flex-col gap-1 border-0 p-0">
        <legend class="type-caption text-muted-foreground">
          Forma de las claves
        </legend>
        <div class="flex flex-wrap gap-x-5">
          <For each={FORMAS}>
            {(o) => (
              <label class="flex min-h-11 items-center gap-2 type-body-sm">
                <input
                  type="radio"
                  name="recta-medida"
                  checked={forma() === o.valor}
                  onChange={() => elegir(o.valor)}
                />
                {o.etiqueta}
              </label>
            )}
          </For>
        </div>
      </fieldset>
      <Escenario paso={visto} angosto={angosto} />
      <Lateral ancla={() => raiz} codigo={() => visto().codigo ?? []}>
        <Decir recorrido={r} />
      </Lateral>
    </div>
  );
}

export default function EscenaRecta(props: { capitulo: Capitulo }) {
  const c = props.capitulo;
  return (
    <>
      {c === "mano" ? (
        <EscenaMano />
      ) : c === "formas" ? (
        <EscenaFormas />
      ) : c === "medida" ? (
        <EscenaMedida />
      ) : c === "libre" ? (
        <EscenaLibre />
      ) : (
        <EscenaGuion capitulo={c} />
      )}
    </>
  );
}
