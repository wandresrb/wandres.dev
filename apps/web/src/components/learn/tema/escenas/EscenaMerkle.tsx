/** @jsxImportSource @solidjs/web */
import { Show, createEffect } from "solid-js";
import { createSignal } from "@lib/reactivo";
import type { PasoM } from "@lib/study/escenas/merkle-foto";
import {
  guionArbol,
  guionDiferencias,
  guionManipular,
  guionNumeros,
  guionProblema,
  guionPrueba,
  guionTodo,
  subidaManipular,
} from "@lib/study/escenas/merkle-guiones";
import {
  guionCadena,
  guionCosto,
  guionGit,
  guionLlevar,
  guionRompe,
  guionUsos,
} from "@lib/study/escenas/merkle-guiones-usos";
import { Lateral } from "./comun";
import { Datos, Lienzo, Tabla } from "./crecimiento-piezas";
import { Decir, usarRecorrido, type Recorrido } from "./ed-recorrido";
import { ArbolHash } from "./merkle-arbol";
import { EscenaLibre } from "./merkle-libre";
import { Cadena, Objetos, ProbarHash } from "./merkle-piezas";
import { Tarjetas } from "./segmento-piezas";
import { usarAngosto } from "./segmento-tablero";

const GUIONES = {
  problema: guionProblema,
  todo: guionTodo,
  arbol: guionArbol,
  numeros: guionNumeros,
  manipular: guionManipular,
  costo: guionCosto,
  rompe: guionRompe,
  git: guionGit,
  cadena: guionCadena,
  usos: guionUsos,
  llevar: guionLlevar,
} satisfies Record<string, () => PasoM[]>;

export type Capitulo =
  keyof typeof GUIONES | "prueba" | "diferencias" | "libre";

const mil = (v: number) => v.toLocaleString("es", { maximumFractionDigits: 2 });

function EscenaGuion(props: { capitulo: Exclude<Capitulo, "libre"> }) {
  let raiz: HTMLDivElement | undefined;
  const c = props.capitulo;
  const [falso, setFalso] = createSignal(false);
  const [distintos, setDistintos] = createSignal<readonly number[]>([5]);
  const guion = (): PasoM[] =>
    c === "prueba"
      ? guionPrueba(falso())
      : c === "diferencias"
        ? guionDiferencias(distintos())
        : GUIONES[c]();
  const r: Recorrido<PasoM> = usarRecorrido<PasoM>({
    raiz: () => raiz,
    inicial: guion,
    tiempo: 1500,
    etiqueta: (): string | undefined => r.paso().etiqueta,
  });
  const angosto = usarAngosto(() => raiz);
  createEffect(
    () => [falso(), distintos()] as const,
    () => {
      r.poner(guion());
    },
    { defer: true },
  );

  const tocarTrozo = (k: number) => {
    if (c === "diferencias") {
      const d = distintos();
      setDistintos(d.includes(k) ? d.filter((x) => x !== k) : [...d, k]);
      return;
    }
    if (r.espera() && r.paso().toque === "trozo") {
      r.responder("hecho");
      r.agregar(subidaManipular(k));
    }
  };
  const tocarCaja = (id: string) => {
    if (r.espera() && r.paso().toque === "caja") r.responder(id);
  };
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
      <Show when={c === "prueba"}>
        <label class="flex min-h-11 items-center gap-2 type-body-sm">
          <input
            type="checkbox"
            checked={falso()}
            onChange={(e) => setFalso(e.currentTarget.checked)}
          />
          Error: un hermano falso en la prueba
        </label>
      </Show>
      <Show when={r.paso().foto}>
        {(f) => (
          <ArbolHash
            foto={f}
            angosto={angosto}
            tocarTrozo={tocarTrozo}
            tocarCaja={tocarCaja}
          />
        )}
      </Show>
      <Show when={c === "todo"}>
        <ProbarHash />
      </Show>
      <Show when={r.paso().git} keyed>
        {(g) => <Objetos foto={g} angosto={angosto()} />}
      </Show>
      <Show when={r.paso().cadena} keyed>
        {(b) => <Cadena bloques={b} />}
      </Show>
      <Show when={r.paso().tarjetas} keyed>
        {(t) => <Tarjetas tarjetas={t} />}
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
          <div class="my-auto overflow-x-auto">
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

export default function EscenaMerkle(props: { capitulo: Capitulo }) {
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
