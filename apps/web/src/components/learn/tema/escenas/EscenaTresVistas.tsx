/** @jsxImportSource @solidjs/web */
import { For, Show, createEffect } from "solid-js";
import { createMemo, createSignal } from "@lib/reactivo";
import {
  luzDeArista,
  luzDeVertice,
  type Consulta,
  type Luz,
} from "@lib/study/escenas/grafos";
import {
  GUIONES,
  lineasDe,
  type Guion,
  type PasoGrafo,
  type Vista,
} from "@lib/study/escenas/grafos-guiones";
import {
  GUIONES_COSTOS,
  pasosCarrera,
  redCarrera,
} from "@lib/study/escenas/grafos-guiones-costos";
import { GUIONES_CSR, bandasCsr } from "@lib/study/escenas/grafos-guiones-csr";
import { GUIONES_MATRIZ } from "@lib/study/escenas/grafos-guiones-matriz";
import { Lateral, PRINCIPAL } from "./comun";
import { Barras, Datos, Lienzo, Tabla } from "./crecimiento-piezas";
import { Decir, usarRecorrido } from "./ed-recorrido";
import { Dibujo } from "./grafo-dibujo";
import { GrafoLibre } from "./grafo-libre";
import { Rejillas, Tiras } from "./grafo-tiras";
import { Vistas } from "./grafo-vistas";
import { usarAngosto } from "./sondeo-anillo";

const TODOS: Record<string, Guion> = {
  ...GUIONES,
  ...GUIONES_MATRIZ,
  ...GUIONES_COSTOS,
  ...GUIONES_CSR,
};

const SWITCHES: Record<string, string> = {
  lista: "Guardar cada arista una sola vez (el error)",
  precio: "Olvidar actualizar inicio (el error)",
  pesos: "Usar 0 para «sin arista» (el error)",
  carrera: "Grafo denso",
  tres: "Grafo denso",
};

export type Capitulo =
  | "problema"
  | "modelar"
  | "disperso"
  | "lista"
  | "lista-costo"
  | "borrar"
  | "entrada"
  | "matriz"
  | "matriz-memoria"
  | "caminos"
  | "carrera"
  | "densidad"
  | "csr"
  | "construir"
  | "leer"
  | "precio"
  | "tres"
  | "pesos"
  | "localidad"
  | "rompe"
  | "resumen"
  | "libre";

type Toque = { u: number; v?: number | undefined };

const CAMPO =
  "min-h-11 rounded-xl border border-(--glass-border) bg-(--glass) px-2 text-foreground focus-ring";

const PREGUNTAS = [
  { id: "existe", texto: "¿Existe u → v?" },
  { id: "vecinos", texto: "Vecinos de u" },
  { id: "todas", texto: "Todas las aristas" },
] as const;

type Tipo = (typeof PREGUNTAS)[number]["id"];

function Preguntar(props: {
  V: number;
  hacer: (c: Consulta) => void;
  bloqueado: boolean;
}) {
  const [tipo, setTipo] = createSignal<Tipo>("existe");
  const [u, setU] = createSignal(0);
  const [v, setV] = createSignal(1);
  const vertices = () => [...Array(props.V).keys()];
  const consulta = (): Consulta =>
    tipo() === "existe"
      ? { tipo: "existe", u: u(), v: v() }
      : tipo() === "vecinos"
        ? { tipo: "vecinos", u: u() }
        : { tipo: "todas" };
  return (
    <form
      class="flex flex-wrap items-end gap-2 border-t border-border pt-3"
      onSubmit={(e) => {
        e.preventDefault();
        props.hacer(consulta());
      }}
    >
      <label class="flex flex-col gap-1 type-caption">
        Tu pregunta
        <select
          class={CAMPO}
          value={tipo()}
          onChange={(e) => setTipo(e.currentTarget.value as Tipo)}
        >
          <For each={PREGUNTAS}>
            {(p) => <option value={p.id}>{p.texto}</option>}
          </For>
        </select>
      </label>
      <Show when={tipo() !== "todas"}>
        <label class="flex flex-col gap-1 type-caption">
          u
          <select
            class={CAMPO}
            value={u()}
            onChange={(e) => setU(Number(e.currentTarget.value))}
          >
            <For each={vertices()}>{(x) => <option value={x}>{x}</option>}</For>
          </select>
        </label>
      </Show>
      <Show when={tipo() === "existe"}>
        <label class="flex flex-col gap-1 type-caption">
          v
          <select
            class={CAMPO}
            value={v()}
            onChange={(e) => setV(Number(e.currentTarget.value))}
          >
            <For each={vertices()}>{(x) => <option value={x}>{x}</option>}</For>
          </select>
        </label>
      </Show>
      <button type="submit" class={PRINCIPAL} disabled={props.bloqueado}>
        Lanzar la carrera
      </button>
    </form>
  );
}

function aNumero(v: number) {
  return v.toLocaleString("es", { maximumFractionDigits: 2 });
}

function EscenaGuion(props: { capitulo: Exclude<Capitulo, "libre"> }) {
  let raiz: HTMLDivElement | undefined;
  const c = props.capitulo;
  const interruptor = SWITCHES[c];
  const carrera = c === "carrera" || c === "tres";
  const [activo, setActivo] = createSignal(false);
  const [toque, setToque] = createSignal<Toque>();
  const guion = () => TODOS[c]!(activo());
  const r = usarRecorrido<PasoGrafo>({
    raiz: () => raiz,
    inicial: guion,
    tiempo: 1700,
  });
  const angosto = usarAngosto(() => raiz);
  createEffect(
    () => r.i(),
    () => {
      setToque(undefined);
    },
  );
  createEffect(
    () => activo(),
    () => {
      r.poner(guion());
    },
    { defer: true },
  );

  const visto = createMemo((): PasoGrafo => {
    const p = r.paso();
    if (!r.espera()) return p;
    const antes = r.pasos()[r.i() - 1];
    if (!antes) return p;
    return antes.cuenta
      ? { ...antes, luz: undefined, rastro: undefined }
      : antes;
  });
  const vistas = (): readonly Vista[] => visto().vistas ?? [];
  const pregunta = () => (r.espera() ? r.paso().toca : undefined);
  const enVivo = () =>
    !r.espera() &&
    Boolean(visto().foto) &&
    (vistas().length > 0 || visto().verCsr) &&
    !visto().bandas;

  const luz = (): Luz | undefined => {
    const t = toque();
    const f = visto().foto;
    if (!t || !f) return visto().luz;
    return t.v === undefined ? luzDeVertice(f, t.u) : luzDeArista(f, t.u, t.v);
  };
  const rastro = () => (toque() ? undefined : visto().rastro);
  const bandas = () => {
    const p = visto();
    if (p.bandas) return p.bandas;
    if (p.verCsr && p.foto) return bandasCsr(p.foto, luz(), rastro());
    return undefined;
  };
  const leyenda = () => {
    const t = toque();
    const l = luz();
    if (!t || !l) return "Toca una arista o un vértice del dibujo.";
    const f = visto().foto;
    const flecha = f?.dirigido ? "→" : "—";
    const que =
      t.v === undefined ? `Vértice ${t.u}` : `Arista ${t.u} ${flecha} ${t.v}`;
    const enLista = l.lista?.length ?? f?.lista[t.u]?.length ?? 0;
    const celdas = l.matriz?.length ?? 0;
    return `${que}: ${enLista} en la lista, ${celdas} en la matriz y ${l.destinos?.length ?? 0} en destinos.`;
  };
  const conDibujo = () =>
    Boolean(visto().foto) && !visto().medida && !visto().filas;
  const alLado = () =>
    vistas().length > 0 || Boolean(bandas()) || Boolean(visto().tabla);
  const tablero = () =>
    !angosto() &&
    (vistas().length === 3 ||
      (vistas().length === 2 && (visto().foto?.V ?? 0) > 4));
  const etiqueta = () => {
    const m = visto().medida;
    if (!m) return "";
    const series = m.series
      .map(
        (s) =>
          `${s.nombre}: ${s.valores
            .slice(0, m.hasta ?? s.valores.length)
            .map((v) => (v === null ? "—" : aNumero(v)))
            .join(", ")}`,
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
      <Show when={interruptor}>
        <label class="flex min-h-11 items-center gap-2 type-body-sm">
          <input
            type="checkbox"
            checked={activo()}
            onChange={(e) => setActivo(e.currentTarget.checked)}
          />
          {interruptor}
        </label>
      </Show>
      <Datos datos={visto().datos ?? []} />
      <Show when={conDibujo()}>
        <div
          class={`my-auto ${
            alLado() && !angosto()
              ? "grid grid-cols-2 items-start gap-4"
              : "flex flex-col gap-3"
          }`}
        >
          <div class={alLado() ? "" : "mx-auto w-full max-w-lg"}>
            <Dibujo
              foto={visto().foto!}
              rotulos={visto().rotulos}
              luz={luz()}
              rastro={rastro()}
              elegibles={pregunta() === "vertice"}
              tocarVertice={
                pregunta() === "vertice"
                  ? r.responder
                  : enVivo()
                    ? (u) => setToque({ u })
                    : undefined
              }
              tocarArista={enVivo() ? (u, v) => setToque({ u, v }) : undefined}
            />
            <Show when={enVivo()}>
              <p
                aria-live="polite"
                class="m-0 text-center type-caption text-muted-foreground"
              >
                {leyenda()}
              </p>
            </Show>
          </div>
          <Show when={vistas().length > 0}>
            <Vistas
              foto={visto().foto!}
              vistas={vistas()}
              enfoque={pregunta() === "matriz" ? "matriz" : visto().enfoque}
              luz={luz()}
              rastro={rastro()}
              angosto={angosto()}
              tablero={tablero()}
              tocarMatriz={
                pregunta() === "matriz"
                  ? (u, v) => r.responder(`${u},${v}`)
                  : undefined
              }
            />
          </Show>
          <Show when={bandas()}>
            <Tiras
              bandas={bandas()!}
              tocar={pregunta() === "destinos" ? r.responder : undefined}
            />
          </Show>
          <Show when={visto().tabla}>
            {(t) => <Tabla columnas={t().columnas} filas={t().filas} />}
          </Show>
        </div>
      </Show>
      <Show when={!conDibujo() && visto().tabla}>
        {(t) => <Tabla columnas={t().columnas} filas={t().filas} />}
      </Show>
      <Show when={visto().rejillas} keyed>
        {(rs) => <Rejillas rejillas={rs} />}
      </Show>
      <Show when={visto().filas} keyed>
        {(filas) => <Barras titulo={visto().titulo ?? ""} filas={filas} />}
      </Show>
      <Show when={visto().medida}>
        <Lienzo medida={() => visto().medida!} etiqueta={etiqueta} />
      </Show>
      <Show when={carrera}>
        <Preguntar
          V={6}
          bloqueado={Boolean(r.espera())}
          hacer={(q) =>
            r.agregar(
              pasosCarrera(
                redCarrera(activo()),
                q,
                c === "tres" ? ["lista", "matriz", "csr"] : ["lista", "matriz"],
              ),
            )
          }
        />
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

export default function EscenaTresVistas(props: { capitulo: Capitulo }) {
  return (
    <Show
      when={props.capitulo !== "libre" && props.capitulo}
      fallback={<GrafoLibre />}
      keyed
    >
      {(c) => <EscenaGuion capitulo={c} />}
    </Show>
  );
}
