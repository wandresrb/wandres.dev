/** @jsxImportSource @solidjs/web */
import { Show, createEffect } from "solid-js";
import { createMemo, createSignal } from "@lib/reactivo";
import {
  guionAcumuladas,
  guionBloques,
  guionConstruir,
  guionIdea,
  guionProblema,
} from "@lib/study/escenas/segment-trees-guiones";
import {
  guionActualizar,
  guionConsultar,
  guionCubrir,
  guionDosBordes,
  guionRango,
  guionTresCasos,
} from "@lib/study/escenas/segment-trees-guiones-consulta";
import { guionFenwick } from "@lib/study/escenas/segment-trees-guiones-fenwick";
import {
  guionIterativa,
  guionPlano,
  guionSubir,
} from "@lib/study/escenas/segment-trees-guiones-array";
import {
  PROPORCIONES,
  barrasMezcla,
  guionLlevar,
  guionMedida,
  guionNeutro,
  guionOperacion,
  guionPerezosa,
  guionRompe,
  guionTramo,
  guionUsos,
} from "@lib/study/escenas/segment-trees-guiones-resumen";
import {
  OPERACIONES,
  type NombreOperacion,
} from "@lib/study/escenas/segment-trees";
import {
  tramo,
  type Foto,
  type PasoSegmento,
} from "@lib/study/escenas/segment-trees-foto";
import type { Dato } from "@lib/study/escenas/crecimiento-tipos";
import { Lateral } from "./comun";
import { Barras, Datos, Lienzo, Tabla } from "./crecimiento-piezas";
import { Decir, usarRecorrido } from "./ed-recorrido";
import {
  ElegirRango,
  SelectorOperacion,
  Tarjetas,
  describir,
} from "./segmento-piezas";
import { EscenaLibre } from "./segmento-libre";
import { Tablero, usarAngosto } from "./segmento-tablero";

const GUIONES = {
  problema: guionProblema,
  acumuladas: guionAcumuladas,
  bloques: guionBloques,
  idea: guionIdea,
  construir: guionConstruir,
  "tres-casos": guionTresCasos,
  consultar: guionConsultar,
  cubrir: guionCubrir,
  "dos-bordes": guionDosBordes,
  actualizar: guionActualizar,
  plano: guionPlano,
  subir: guionSubir,
  iterativa: guionIterativa,
  tramo: guionTramo,
  medida: guionMedida,
  perezosa: guionPerezosa,
  fenwick: guionFenwick,
  rompe: guionRompe,
  usos: guionUsos,
  llevar: guionLlevar,
} satisfies Record<string, () => PasoSegmento[]>;

export type Capitulo = keyof typeof GUIONES | "operacion" | "neutro" | "libre";

const TOCABLES = new Set<Capitulo>(["idea", "plano", "fenwick"]);

const mil = (v: number) => v.toLocaleString("es", { maximumFractionDigits: 2 });

function resaltar(f: Foto, id: string): Foto {
  const b = f.barras.find((x) => x.id === id);
  if (!b) return f;
  return {
    ...f,
    rango: [b.l, b.r],
    vuelos: [],
    barras: f.barras.map((x) => ({
      ...x,
      actual: x.id === id,
      tono:
        x.id === id || (x.fila === f.filas - 1 && x.l >= b.l && x.r <= b.r)
          ? "foco"
          : "tenue",
    })),
  };
}

function EscenaGuion(props: { capitulo: Exclude<Capitulo, "libre"> }) {
  let raiz: HTMLDivElement | undefined;
  const c = props.capitulo;
  const [op, setOp] = createSignal<NombreOperacion>("suma");
  const [rango, setRango] = createSignal<readonly [number, number]>(
    c === "cubrir" ? [1, 6] : [2, 8],
  );
  const [cero, setCero] = createSignal(false);
  const [proporcion, setProporcion] = createSignal(2);
  const [tocado, setTocado] = createSignal<string>();
  const guion = (): PasoSegmento[] =>
    c === "operacion"
      ? guionOperacion(op(), rango()[0], rango()[1])
      : c === "neutro"
        ? guionNeutro(cero())
        : GUIONES[c]();
  const r = usarRecorrido<PasoSegmento>({
    raiz: () => raiz,
    inicial: guion,
    tiempo: 1700,
  });
  const angosto = usarAngosto(() => raiz);
  createEffect(
    () => r.i(),
    () => {
      setTocado(undefined);
    },
    { defer: true },
  );
  createEffect(
    () => [op(), cero()] as const,
    () => {
      r.poner(guion());
    },
    { defer: true },
  );

  const elegir = (a: number, b: number) => {
    setRango([a, b]);
    r.poner(
      c === "cubrir" ? guionRango(a, b) : guionOperacion(op(), a, b).slice(1),
    );
  };
  const arrastrable = () =>
    c === "cubrir" || (c === "operacion" && Boolean(r.paso().foto));

  const foto = createMemo(() => {
    const f = r.paso().foto;
    const t = tocado();
    return f && t ? resaltar(f, t) : f;
  });
  const datos = (): readonly Dato[] => {
    const t = tocado();
    const b = t ? foto()?.barras.find((x) => x.id === t) : undefined;
    if (!b) return r.paso().datos ?? [];
    return [
      { nombre: "cubre", valor: tramo(b.l, b.r), activa: true },
      { nombre: "guarda", valor: b.valor },
    ];
  };
  const verProporcion = () => c === "medida" && r.i() === r.pasos().length - 1;
  const filas = () =>
    verProporcion()
      ? barrasMezcla(PROPORCIONES[proporcion()]!)
      : r.paso().filas;
  const titulo = () =>
    verProporcion()
      ? `Pasos por operación con ${mil(PROPORCIONES[proporcion()]! * 100)} % de cambios`
      : (r.paso().titulo ?? "");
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
      <Show when={c === "operacion"}>
        <SelectorOperacion
          valor={op()}
          nombre="op-clase"
          opciones={Object.keys(OPERACIONES) as NombreOperacion[]}
          cambiar={setOp}
        />
      </Show>
      <Show when={c === "neutro"}>
        <label class="flex min-h-11 items-center gap-2 type-body-sm">
          <input
            type="checkbox"
            checked={cero()}
            onChange={(e) => setCero(e.currentTarget.checked)}
          />
          Error: un nodo fuera del rango devuelve 0
        </label>
      </Show>
      <Datos datos={datos()} />
      <Show when={foto()}>
        {(f) => (
          <Tablero
            foto={f}
            angosto={angosto}
            etiqueta={() => describir(f())}
            tocar={
              TOCABLES.has(c) && !r.espera()
                ? (id) => setTocado(tocado() === id ? undefined : id)
                : undefined
            }
            arrastrar={arrastrable() ? elegir : undefined}
          />
        )}
      </Show>
      <Show when={arrastrable()}>
        <ElegirRango n={8} a={rango()[0]} b={rango()[1]} cambiar={elegir} />
      </Show>
      <Show when={r.paso().tarjetas} keyed>
        {(t) => <Tarjetas tarjetas={t} />}
      </Show>
      <Show when={filas()} keyed>
        {(f) => <Barras titulo={titulo()} filas={f} />}
      </Show>
      <Show when={verProporcion()}>
        <label class="flex flex-col gap-1 type-caption">
          <span>
            Operaciones que son cambios:{" "}
            <span class="font-mono">
              {mil(PROPORCIONES[proporcion()]! * 100)} %
            </span>
          </span>
          <input
            type="range"
            min="0"
            max={PROPORCIONES.length - 1}
            value={proporcion()}
            onInput={(e) => setProporcion(Number(e.currentTarget.value))}
          />
        </label>
      </Show>
      <Show when={r.paso().medida}>
        <div class="my-auto flex flex-col gap-2">
          <span class="type-caption text-muted-foreground">{titulo()}</span>
          <Lienzo medida={() => r.paso().medida!} etiqueta={etiquetaMedida} />
        </div>
      </Show>
      <Show when={r.paso().tabla} keyed>
        {(t) => (
          <div class={foto() ? "" : "my-auto"}>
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

export default function EscenaSegmento(props: { capitulo: Capitulo }) {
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
