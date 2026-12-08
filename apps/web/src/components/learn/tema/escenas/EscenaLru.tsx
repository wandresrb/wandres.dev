/** @jsxImportSource @solidjs/web */
import { For, Show, createEffect } from "solid-js";
import { createMemo, createSignal } from "@lib/reactivo";
import {
  guionApuesta,
  guionBucle,
  guionBytes,
  guionCosto,
  guionFrio,
  guionOtrasIdeas,
  guionProblema,
  guionRecorrido,
  guionSoloLista,
  guionSoloTabla,
  guionTamano,
  guionUsos,
  guionVariantes,
} from "@lib/study/escenas/cache-lru-costos";
import {
  ERRORES,
  guionCaduca,
  guionCentinelas,
  guionEjemplo,
  guionInvariante,
  guionJuntas,
  guionLlevar,
  guionPide,
  guionPunteros,
  lineasDe,
  type ErrorLru,
  type PasoClase,
} from "@lib/study/escenas/cache-lru-guiones";
import type { Dato } from "@lib/study/escenas/crecimiento-tipos";
import { Lateral } from "./comun";
import { Barras, Datos, Lienzo, Tabla } from "./crecimiento-piezas";
import { Decir, usarRecorrido } from "./ed-recorrido";
import { Escenario, usarAngostoLru } from "./lru-escenario";
import { EscenaLibre } from "./lru-libre";
import {
  Barrido,
  Carrera,
  Chequeos,
  Regla,
  Tiempos,
  usarTasa,
} from "./lru-piezas";

const GUIONES = {
  problema: guionProblema,
  apuesta: guionApuesta,
  pide: guionPide,
  "solo-tabla": guionSoloTabla,
  "solo-lista": guionSoloLista,
  "otras-ideas": guionOtrasIdeas,
  juntas: guionJuntas,
  punteros: guionPunteros,
  centinelas: guionCentinelas,
  ejemplo: guionEjemplo,
  costo: guionCosto,
  bucle: guionBucle,
  recorrido: guionRecorrido,
  bytes: guionBytes,
  variantes: guionVariantes,
  tamano: guionTamano,
  caduca: guionCaduca,
  frio: guionFrio,
  usos: guionUsos,
  llevar: guionLlevar,
} satisfies Record<string, () => PasoClase[]>;

export type Capitulo = keyof typeof GUIONES | "invariante" | "libre";

const mil = (v: number) => v.toLocaleString("es", { maximumFractionDigits: 2 });

function datosDe(p: PasoClase): readonly Dato[] {
  if (p.datos) return p.datos;
  if (!p.foto) return [];
  return [
    {
      nombre: "operación",
      valor: p.llamada ?? "·",
      activa: Boolean(p.llamada),
    },
    { nombre: "resultado", valor: p.resultado ?? "·" },
    {
      nombre: p.fase === "escribe" ? "escrituras" : "aciertos",
      valor:
        p.fase === "escribe"
          ? `${p.escrituras} de 6`
          : `${p.aciertos ?? 0} de ${(p.aciertos ?? 0) + (p.fallos ?? 0)}`,
    },
  ];
}

export function SelectorError(props: {
  valor: ErrorLru;
  cambiar: (e: ErrorLru) => void;
}) {
  return (
    <fieldset class="m-0 flex flex-col gap-0.5 border-0 p-0">
      <legend class="type-caption text-muted-foreground">
        Error que se activa
      </legend>
      <div class="flex flex-wrap gap-x-5">
        <For each={Object.keys(ERRORES) as ErrorLru[]}>
          {(e) => (
            <label class="flex min-h-11 items-center gap-2 type-body-sm">
              <input
                type="radio"
                name="error-lru"
                checked={props.valor === e}
                onChange={() => props.cambiar(e)}
              />
              {ERRORES[e].nombre}
            </label>
          )}
        </For>
      </div>
    </fieldset>
  );
}

function EscenaGuion(props: { capitulo: Exclude<Capitulo, "libre"> }) {
  let raiz: HTMLDivElement | undefined;
  const c = props.capitulo;
  const [error, setError] = createSignal<ErrorLru>("ninguno");
  const guion = (): PasoClase[] =>
    c === "invariante" ? guionInvariante(error()) : GUIONES[c]();
  const r = usarRecorrido<PasoClase>({
    raiz: () => raiz,
    inicial: guion,
    tiempo: 1900,
  });
  const angosto = usarAngostoLru(() => raiz);

  const visto = createMemo(() => {
    const p = r.paso();
    if (!r.espera()) return p;
    if (p.fase === "elige") {
      const { nodo: _nodo, ...resto } = p;
      return resto;
    }
    return r.pasos()[r.i() - 1] ?? p;
  });
  const tocaNodo = () => {
    const q = r.espera();
    return q && !q.opciones ? r.responder : undefined;
  };
  const [tasa, setTasa] = usarTasa(() => visto().tasa);
  const etiqueta = () => {
    const m = visto().medida;
    if (!m) return "";
    const series = m.series
      .map(
        (s) =>
          `${s.nombre}: ${s.valores
            .slice(0, m.hasta ?? s.valores.length)
            .map((v) => (v === null ? "—" : mil(v)))
            .join(", ")}`,
      )
      .join(". ");
    return `Gráfica medida según ${m.ejeNombre}. ${series}.`;
  };
  createEffect(
    () => error(),
    () => {
      r.poner(guion());
    },
    { defer: true },
  );

  return (
    <div
      ref={raiz}
      onKeyDown={r.teclas}
      class="escena vidrio not-prose flex flex-col gap-4 p-3 sm:p-5"
    >
      <Show when={c === "invariante"}>
        <SelectorError valor={error()} cambiar={setError} />
      </Show>
      <Datos datos={datosDe(visto())} />
      <Show when={visto().foto}>
        <Escenario
          paso={visto}
          angosto={angosto}
          tocar={tocaNodo()}
          callado={Boolean(r.espera())}
        />
      </Show>
      <Show when={visto().verChequeo && visto().chequeo}>
        {(q) => <Chequeos q={q()} />}
      </Show>
      <Show when={visto().tasa !== undefined}>
        <Tiempos
          tasa={tasa}
          deslizar={Boolean(visto().deslizar)}
          cambiar={setTasa}
        />
      </Show>
      <Show when={visto().carrera} keyed>
        {(k) => <Carrera c={k} />}
      </Show>
      <Show when={visto().barrido} keyed>
        {(b) => <Barrido b={b} />}
      </Show>
      <Show when={visto().regla} keyed>
        {(g) => <Regla r={g} />}
      </Show>
      <Show when={visto().filas} keyed>
        {(f) => <Barras titulo={visto().titulo ?? ""} filas={f} />}
      </Show>
      <Show when={visto().tabla} keyed>
        {(t) => (
          <div class={visto().foto || visto().medida ? "" : "my-auto"}>
            <Tabla columnas={t.columnas} filas={t.filas} />
          </div>
        )}
      </Show>
      <Show when={visto().medida}>
        <div class="my-auto flex flex-col gap-2">
          <span class="type-caption text-muted-foreground">
            {visto().titulo}
          </span>
          <Lienzo medida={() => visto().medida!} etiqueta={etiqueta} />
        </div>
      </Show>
      <Lateral
        ancla={() => raiz}
        codigo={() => lineasDe(r.paso(), Boolean(r.espera()))}
      >
        <Decir recorrido={r} reiniciar={() => r.poner(guion())} />
      </Lateral>
    </div>
  );
}

export default function EscenaLru(props: { capitulo: Capitulo }) {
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
