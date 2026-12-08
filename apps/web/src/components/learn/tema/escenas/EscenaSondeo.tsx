/** @jsxImportSource @solidjs/web */
import { Show, createEffect } from "solid-js";
import { createMemo, createSignal } from "@lib/reactivo";
import type { Dato } from "@lib/study/escenas/crecimiento-tipos";
import {
  guionAtaque,
  guionChoque,
  guionCostoReal,
  guionIgualdad,
  guionMuta,
  guionNoDa,
  guionReales,
  guionRompe,
  guionSemilla,
  guionSwiss,
} from "@lib/study/escenas/sondeo-claves";
import {
  guionCarga,
  guionComparar,
  guionProblema,
  guionSecuencias,
} from "@lib/study/escenas/sondeo-costos";
import {
  guionAbierto,
  guionBorrar,
  guionBuscar,
  guionDuplicado,
  guionJuntan,
  guionLapida,
  guionLlena,
  guionRacimos,
  guionTraza,
  guionVuelta,
  lineasDe,
  type PasoSondeo,
} from "@lib/study/escenas/sondeo-guiones";
import { BOTON, Lateral } from "./comun";
import { Barras, Datos, Lienzo, Tabla } from "./crecimiento-piezas";
import { Decir, usarRecorrido } from "./ed-recorrido";
import { Anillo, BarraCarga, Tiras, usarAngosto } from "./sondeo-anillo";
import { EscenaLibre } from "./sondeo-libre";
import { numeroAlAzar } from "@lib/azar";

type Guion = () => PasoSondeo[];

const GUIONES = {
  problema: guionProblema,
  abierto: guionAbierto,
  buscar: guionBuscar,
  vuelta: guionVuelta,
  racimos: guionRacimos,
  juntan: guionJuntan,
  carga: guionCarga,
  secuencias: guionSecuencias,
  lapida: guionLapida,
  traza: guionTraza,
  duplicado: guionDuplicado,
  comparar: guionComparar,
  muta: guionMuta,
  reales: guionReales,
  choque: guionChoque,
  ataque: guionAtaque,
  "no-da": guionNoDa,
  costo: guionCostoReal,
  swiss: guionSwiss,
  rompe: guionRompe,
} satisfies Record<string, Guion>;

const CON_ERROR = {
  borrar: {
    texto: "Vaciar la cubeta al borrar (el error)",
    inicial: true,
    guion: guionBorrar,
  },
  llena: {
    texto: "No contar las lápidas en la carga (el error)",
    inicial: true,
    guion: guionLlena,
  },
  igualdad: {
    texto: "El hash mezcla id y nombre (el error)",
    inicial: true,
    guion: guionIgualdad,
  },
} satisfies Record<
  string,
  { texto: string; inicial: boolean; guion: (error: boolean) => PasoSondeo[] }
>;

export type Capitulo =
  keyof typeof GUIONES | keyof typeof CON_ERROR | "semilla" | "libre";

const SEMILLA_INICIAL = 0x5eed;
const nuevaSemilla = () => numeroAlAzar(2 ** 31);

function datosDe(p: PasoSondeo): readonly Dato[] {
  if (p.datos) return p.datos;
  if (!p.foto) return [];
  return [
    {
      nombre: `mod ${p.foto.m}`,
      valor: p.hogar === undefined ? "·" : String(p.hogar),
      activa: p.fase === "hash",
    },
    {
      nombre: "intento k",
      valor: p.intento === undefined ? "·" : String(p.intento),
    },
    {
      nombre: "cubeta",
      valor: p.cursor === undefined ? "·" : String(p.cursor),
      activa: p.cursor !== undefined,
    },
  ];
}

function Interruptor(props: {
  texto: string;
  activo: boolean;
  cambiar: (v: boolean) => void;
}) {
  return (
    <label class="flex min-h-11 items-center gap-2 type-body-sm">
      <input
        type="checkbox"
        checked={props.activo}
        onChange={(e) => props.cambiar(e.currentTarget.checked)}
      />
      {props.texto}
    </label>
  );
}

const aNumero = (v: number) =>
  v.toLocaleString("es", { maximumFractionDigits: 2 });

function EscenaGuion(props: { capitulo: Exclude<Capitulo, "libre"> }) {
  let raiz: HTMLDivElement | undefined;
  const c = props.capitulo;
  const error =
    c in CON_ERROR ? CON_ERROR[c as keyof typeof CON_ERROR] : undefined;
  const [activo, setActivo] = createSignal(error?.inicial ?? false);
  const [sinSemilla, setSinSemilla] = createSignal(false);
  const [semilla, setSemilla] = createSignal(SEMILLA_INICIAL);

  const guion = (): PasoSondeo[] => {
    if (error) return error.guion(activo());
    if (c === "semilla")
      return guionSemilla(sinSemilla() ? undefined : semilla());
    return GUIONES[c as keyof typeof GUIONES]();
  };
  const r = usarRecorrido<PasoSondeo>({
    raiz: () => raiz,
    inicial: guion,
    tiempo: 1900,
  });
  const angosto = usarAngosto(() => raiz);
  const visto = createMemo(() => {
    const p = r.paso();
    if (!r.espera()) return p;
    if (p.fase === "hash") return { ...p, hogar: undefined };
    if (p.fase === "inicio") return p;
    return r.pasos()[r.i() - 1] ?? p;
  });
  const tocaAnillo = () => {
    const q = r.espera();
    return q && !q.opciones ? r.responder : undefined;
  };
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
  createEffect(
    () => [activo(), sinSemilla(), semilla()],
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
      <Show when={error}>
        {(e) => (
          <Interruptor
            texto={e().texto}
            activo={activo()}
            cambiar={setActivo}
          />
        )}
      </Show>
      <Show when={c === "semilla"}>
        <div class="flex flex-wrap items-center gap-3">
          <Interruptor
            texto="Hash fijo, sin semilla (el error)"
            activo={sinSemilla()}
            cambiar={setSinSemilla}
          />
          <button
            type="button"
            class={BOTON}
            disabled={sinSemilla()}
            onClick={() => setSemilla(nuevaSemilla())}
          >
            Otra semilla
          </button>
        </div>
      </Show>
      <Datos datos={datosDe(visto())} />
      <Show when={visto().foto}>
        <Anillo
          paso={visto}
          angosto={angosto}
          tocar={tocaAnillo()}
          bajo={Boolean(visto().tabla)}
        />
      </Show>
      <Show when={visto().foto}>{(f) => <BarraCarga foto={f} />}</Show>
      <Show when={visto().tabla} keyed>
        {(t) => (
          <div class={visto().foto || visto().medida ? "" : "my-auto"}>
            <Tabla columnas={t.columnas} filas={t.filas} />
          </div>
        )}
      </Show>
      <Show when={visto().tiras} keyed>
        {(t) => <Tiras tiras={t} angosto={angosto} />}
      </Show>
      <Show when={visto().filas} keyed>
        {(filas) => <Barras titulo={visto().titulo ?? ""} filas={filas} />}
      </Show>
      <Show when={visto().medida}>
        <Lienzo medida={() => visto().medida!} etiqueta={etiqueta} />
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

export default function EscenaSondeo(props: { capitulo: Capitulo }) {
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
