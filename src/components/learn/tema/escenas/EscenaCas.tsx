/** @jsxImportSource @solidjs/web */
import { Show, createEffect, createMemo, createSignal } from "solid-js";
import {
  codigoDe,
  type Foto,
  type PasoCas,
} from "@lib/study/escenas/sin-bloqueo-foto";
import {
  guionCambio,
  guionCandado,
  guionCarrera,
  guionPila,
  guionProblema,
  guionReintento,
  guionTreiber,
} from "@lib/study/escenas/sin-bloqueo-guiones";
import {
  guionCosto,
  guionLlevar,
  guionRapido,
  guionRepetir,
  guionRompe,
  guionSpsc,
  guionUsos,
} from "@lib/study/escenas/sin-bloqueo-guiones-costos";
import {
  guionAba,
  guionEtiqueta,
  guionGarantias,
  guionOrden,
  guionProbar,
  guionProgreso,
  guionReclamar,
} from "@lib/study/escenas/sin-bloqueo-guiones-trampas";
import { EscenaLibre } from "./cas-libre";
import { Comparador, Deslizador, VistaMalla } from "./cas-piezas";
import { Interruptor, Tablero, usarPlan } from "./cas-tablero";
import { DISCRETO, Lateral } from "./comun";
import { Barras, Datos, Lienzo, Tabla } from "./crecimiento-piezas";
import { Decir, usarRecorrido, type Recorrido } from "./ed-recorrido";
import { Tarjetas } from "./segmento-piezas";
import { usarAngosto } from "./segmento-tablero";

const GUIONES = {
  problema: guionProblema,
  pila: guionPila,
  candado: guionCandado,
  cambio: guionCambio,
  reintento: guionReintento,
  treiber: guionTreiber,
  carrera: guionCarrera,
  progreso: guionProgreso,
  garantias: guionGarantias,
  orden: guionOrden,
  aba: guionAba,
  etiqueta: guionEtiqueta,
  reclamar: guionReclamar,
  probar: guionProbar,
  rapido: guionRapido,
  repetir: guionRepetir,
  costo: guionCosto,
  spsc: guionSpsc,
  rompe: guionRompe,
  usos: guionUsos,
  llevar: guionLlevar,
} satisfies Record<string, () => PasoCas[]>;

export type Capitulo = keyof typeof GUIONES | "libre";

const mil = (v: number) => v.toLocaleString("es", { maximumFractionDigits: 2 });

const otraEscena = (p: PasoCas) =>
  p.cambio ??
  p.tarjetas ??
  p.tabla ??
  p.medida ??
  p.filas ??
  p.malla ??
  p.datos;

function EscenaGuion(props: { capitulo: Exclude<Capitulo, "libre"> }) {
  let raiz: HTMLDivElement | undefined;
  const pasos = GUIONES[props.capitulo]();
  const r: Recorrido<PasoCas> = usarRecorrido<PasoCas>({
    raiz: () => raiz,
    inicial: () => pasos,
    tiempo: 1900,
    etiqueta: (): string | undefined => r.paso().etiqueta,
  });
  const angosto = usarAngosto(() => raiz);
  const juego = () => r.paso().juego;
  const plan = usarPlan(juego);

  const [hechos, setHechos] = createSignal<ReadonlySet<string>>(new Set());
  const empezar = () => {
    plan.otraVez();
    setHechos(new Set<string>());
  };
  createEffect(
    () => juego(),
    () => empezar(),
    { defer: true },
  );
  createEffect(
    () => ({
      m: plan.maquina(),
      modo: plan.modo(),
      j: juego(),
      done: hechos(),
    }),
    (next, prev) => {
      if (next.m === prev?.m) return;
      const { m, modo, j } = next;
      if (!m || !modo || !j || !m.traza) return;
      if (modo.meta(m)) {
        const nuevos = new Set([...next.done, modo.id]);
        setHechos(nuevos);
        r.responder(j.modos.every((x) => nuevos.has(x.id)) ? "hecho" : "falta");
      } else if (!m.vivos().length && j.modos.length === 1)
        r.responder("falta");
    },
  );

  const [ajuste, setAjuste] = createSignal<{
    v: number;
    parte: Partial<PasoCas>;
  }>();
  createEffect(
    () => r.paso(),
    () => setAjuste(undefined),
    { defer: true },
  );
  const vista = createMemo((): PasoCas => ({
    ...r.paso(),
    ...ajuste()?.parte,
  }));
  const mando = () => r.paso().mando;

  const foto = createMemo<Foto | undefined>((antes) => {
    const p = r.paso();
    return plan.foto() ?? p.foto ?? (otraEscena(p) ? undefined : antes);
  }, undefined);
  const sinSalida = () => {
    const f = plan.foto();
    return Boolean(f && (f.terminado || f.atascado));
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
    return `Gráfica simulada según ${m.ejeNombre}. ${series}.`;
  };
  return (
    <div
      ref={raiz}
      onKeyDown={r.teclas}
      class="escena vidrio not-prose flex flex-col gap-4 p-3 sm:p-5"
    >
      <Datos datos={vista().datos ?? []} />
      <Show when={juego() && juego()!.modos.length > 1}>
        <Interruptor
          rotulo={juego()!.rotulo}
          opciones={juego()!.modos.map((m) => ({
            id: m.id,
            etiqueta: m.etiqueta,
            hecho: hechos().has(m.id),
          }))}
          actual={plan.modo()?.id}
          elegir={plan.cambiar}
        />
      </Show>
      <Show when={foto()}>
        {(f) => (
          <Tablero
            foto={f}
            angosto={angosto}
            plan={juego() ? plan : undefined}
          />
        )}
      </Show>
      <Show
        when={
          r.espera() &&
          !hechos().has(plan.modo()?.id ?? "") &&
          (r.aviso() || sinSalida())
        }
      >
        <button
          type="button"
          class={`${DISCRETO} self-start`}
          onClick={() => plan.mostrar()}
        >
          Muéstrame un reparto
        </button>
      </Show>
      <Show when={vista().cambio}>{(c) => <Comparador cambio={c} />}</Show>
      <Show when={vista().malla}>
        {(m) => <VistaMalla malla={m} oculta={() => Boolean(r.espera())} />}
      </Show>
      <Show when={vista().tarjetas} keyed>
        {(t) => (
          <div
            class={[
              "my-auto",
              {
                "[&>div]:sm:grid-flow-row! [&>div]:sm:grid-cols-2!":
                  t.length > 3,
              },
            ]}
          >
            <Tarjetas tarjetas={t} />
          </div>
        )}
      </Show>
      <Show when={vista().medida}>
        <div class="my-auto flex flex-col gap-2">
          <span class="type-caption text-muted-foreground">
            {vista().titulo}
          </span>
          <Lienzo medida={() => vista().medida!} etiqueta={etiquetaMedida} />
        </div>
      </Show>
      <Show when={vista().filas} keyed>
        {(f) => <Barras titulo={vista().titulo ?? ""} filas={f} />}
      </Show>
      <Show when={mando()} keyed>
        {(m) => (
          <Deslizador
            mando={m}
            valor={ajuste()?.v ?? m.inicial}
            cambiar={(v) => setAjuste({ v, parte: m.aplicar(v) })}
          />
        )}
      </Show>
      <Show when={vista().tabla} keyed>
        {(t) => (
          <div class="my-auto overflow-x-auto">
            <Tabla columnas={t.columnas} filas={t.filas} />
          </div>
        )}
      </Show>
      <Lateral
        ancla={() => raiz}
        codigo={() => {
          const m = plan.maquina();
          return m ? codigoDe(m) : (r.paso().codigo ?? []);
        }}
      >
        <Decir
          recorrido={r}
          reiniciar={() => {
            r.poner(pasos);
            empezar();
          }}
        />
      </Lateral>
    </div>
  );
}

export default function EscenaCas(props: { capitulo: Capitulo }) {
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
