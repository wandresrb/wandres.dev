/** @jsxImportSource @solidjs/web */
import { For, Show, createMemo, createSignal, type Component } from "solid-js";
import { Dynamic } from "@solidjs/web";
import { CLASES, type ClaseId } from "@lib/study/escenas/crecimiento";
import {
  guionBarras,
  guionPuntos,
  tarjetasEspacio,
  tarjetasProgramas,
  type Capitulo as CapituloGuion,
  type CapituloBarras,
  type CapituloGrafica,
  type CapituloPuntos,
  type PasoBarras,
  type PasoPuntos,
} from "@lib/study/escenas/crecimiento-guiones";
import {
  N_CONSTANTES,
  N_MAXIMO,
  datosConstantes,
  filaClase,
  guionConstantes,
  guionCota,
  guionCurvas,
  guionPromesas,
  guionTres,
  medidaConstantes,
  medidaCurvas,
  type PasoGrafica,
} from "@lib/study/escenas/crecimiento-graficas";
import { BOTON, Lateral, PRINCIPAL } from "./comun";
import { EscenaCasos, EscenaReloj } from "./crecimiento-casos";
import {
  Barras,
  Datos,
  Lienzo,
  Tabla,
  TarjetaPuntos,
} from "./crecimiento-piezas";
import { Decir, usarRecorrido } from "./ed-recorrido";

export type Capitulo = CapituloGuion;

const N_PUNTOS = 12;

function EscenaPuntos(props: { capitulo: CapituloPuntos }) {
  let raiz: HTMLDivElement | undefined;
  const r = usarRecorrido<PasoPuntos>({
    raiz: () => raiz,
    inicial: () => guionPuntos(props.capitulo),
    tiempo: 1500,
  });
  const [n, setN] = createSignal(8);
  const tarjetas = () => {
    const m = r.paso().mueve;
    return m === "programas"
      ? tarjetasProgramas(n())
      : m === "espacio"
        ? tarjetasEspacio(n())
        : r.paso().tarjetas;
  };
  const lineas = () =>
    r.paso().codigo.map((l) => ({
      texto: l.texto,
      activa: Boolean(l.activa) && !r.espera(),
    }));
  const unidad = () => {
    const c = props.capitulo;
    if (c === "contar") return "pasos";
    return r.paso().tarjetas[0].escala ? "pasos" : "números";
  };
  return (
    <div
      ref={raiz}
      onKeyDown={r.teclas}
      class="escena vidrio not-prose flex flex-col gap-4 p-3 sm:p-5"
    >
      <div class="grid items-start gap-3 sm:grid-cols-2">
        <For each={[0, 1] as const}>
          {(k) => <TarjetaPuntos t={tarjetas()[k]} unidad={unidad()} />}
        </For>
      </div>
      <Show when={r.paso().mueve}>
        <label class="flex flex-col gap-1 border-t border-border pt-4 type-caption">
          n = {n()}
          <input
            type="range"
            min="1"
            max={N_PUNTOS}
            value={n()}
            class="min-h-11 w-full"
            onInput={(e) => setN(Number(e.currentTarget.value))}
          />
        </label>
      </Show>
      <Lateral ancla={() => raiz} codigo={lineas}>
        <Decir recorrido={r} />
      </Lateral>
    </div>
  );
}

function EscenaBarras(props: { capitulo: CapituloBarras }) {
  let raiz: HTMLDivElement | undefined;
  const r = usarRecorrido<PasoBarras>({
    raiz: () => raiz,
    inicial: () => guionBarras(props.capitulo),
    tiempo: 2000,
  });
  const lineas = () =>
    r.paso().codigo.map((l) => ({
      texto: l.texto,
      activa: Boolean(l.activa) && !r.espera(),
    }));
  const filas = () =>
    r.espera()
      ? r.paso().filas.map((f) => ({ ...f, valor: 0, rotulo: "·" }))
      : r.paso().filas;
  return (
    <div
      ref={raiz}
      onKeyDown={r.teclas}
      class="escena vidrio not-prose flex flex-col gap-4 p-3 sm:p-5"
    >
      <Datos datos={r.paso().datos} />
      <Barras titulo={r.paso().titulo} filas={filas()} />
      <Lateral ancla={() => raiz} codigo={lineas}>
        <Decir recorrido={r} />
      </Lateral>
    </div>
  );
}

const GUIONES: Record<CapituloGrafica, () => PasoGrafica[]> = {
  curvas: guionCurvas,
  constantes: guionConstantes,
  cota: guionCota,
  promesas: guionPromesas,
  tres: guionTres,
};

function TablaClases(props: {
  visibles: readonly ClaseId[];
  foco: ClaseId | undefined;
  n: number;
}) {
  return (
    <table class="w-full text-left text-sm">
      <caption class="sr-only">Pasos medidos de cada forma de crecer.</caption>
      <thead class="type-caption text-muted-foreground">
        <tr>
          <th scope="col" class="px-2 py-1 font-normal">
            Notación
          </th>
          <th scope="col" class="px-2 py-1 text-right font-normal">
            Con n = {props.n}
          </th>
          <th scope="col" class="px-2 py-1 text-right font-normal">
            Con un millón
          </th>
        </tr>
      </thead>
      <tbody>
        <For each={CLASES}>
          {(c) => {
            const ve = () => props.visibles.includes(c.id);
            const foco = () => props.foco === c.id;
            return (
              <tr
                aria-current={foco() ? "true" : undefined}
                class={[
                  "border-t border-border transition-colors duration-200",
                  { "bg-gold/15": foco() },
                ]}
              >
                <th scope="row" class="px-2 py-0.5 font-normal">
                  <span
                    class={["font-mono", { "text-muted-foreground": !ve() }]}
                  >
                    {c.notacion}
                  </span>
                  <span class="block type-caption text-muted-foreground sm:ml-2 sm:inline">
                    {c.lee}: {c.ejemplo}
                  </span>
                </th>
                <td class="px-2 py-1 text-right font-mono">
                  {ve() ? filaClase(c.id, props.n).pasos : "·"}
                </td>
                <td class="px-2 py-1 text-right font-mono">
                  {ve() ? filaClase(c.id, props.n).millon : "·"}
                </td>
              </tr>
            );
          }}
        </For>
      </tbody>
    </table>
  );
}

function EscenaGrafica(props: { capitulo: CapituloGrafica }) {
  let raiz: HTMLDivElement | undefined;
  const r = usarRecorrido<PasoGrafica>({
    raiz: () => raiz,
    inicial: () => GUIONES[props.capitulo](),
    tiempo: 2400,
  });
  const [nCurvas, setNCurvas] = createSignal(64);
  const [focoCurva, setFocoCurva] = createSignal<ClaseId>("cuadratica");
  const [nConstantes, setNConstantes] = createSignal(N_CONSTANTES);

  const visto = createMemo(() =>
    r.espera() ? (r.pasos()[r.i() - 1] ?? r.paso()) : r.paso(),
  );
  const mueve = () => (r.espera() ? undefined : r.paso().mueve);
  const medida = createMemo(() => {
    const m = mueve();
    const p = visto();
    if (m === "curvas")
      return medidaCurvas(p.visibles ?? [], focoCurva(), nCurvas());
    if (m === "constantes") return medidaConstantes(nConstantes());
    return p.medida;
  });
  const datos = () =>
    mueve() === "constantes" ? datosConstantes(nConstantes()) : visto().datos;
  const etiqueta = () => {
    const m = medida();
    const series = m.series
      .map((s) => {
        const hechos = s.valores.slice(0, m.hasta ?? s.valores.length);
        return `${s.nombre}: termina en ${hechos.at(-1) ?? "nada"}`;
      })
      .join(". ");
    return `Gráfica medida según ${m.ejeNombre}. ${series}.`;
  };
  const lineas = () =>
    r.paso().codigo.map((l) => ({
      texto: l.texto,
      activa: Boolean(l.activa) && !r.espera(),
    }));

  return (
    <div
      ref={raiz}
      onKeyDown={r.teclas}
      class="escena vidrio not-prose flex flex-col gap-4 p-3 sm:p-5"
    >
      <Datos datos={datos()} />
      <Lienzo
        medida={medida}
        etiqueta={etiqueta}
        bajo={Boolean(visto().visibles || visto().tabla)}
      />
      <Show when={mueve() === "curvas"}>
        <div class="flex flex-col gap-2 border-t border-border pt-3">
          <label class="flex flex-col gap-1 type-caption">
            n = {nCurvas()}
            <input
              type="range"
              min="2"
              max={N_MAXIMO}
              value={nCurvas()}
              class="min-h-11 w-full"
              onInput={(e) => setNCurvas(Number(e.currentTarget.value))}
            />
          </label>
          <div class="flex flex-wrap gap-1.5">
            <For each={CLASES}>
              {(c) => (
                <button
                  type="button"
                  aria-pressed={focoCurva() === c.id ? "true" : "false"}
                  class={focoCurva() === c.id ? PRINCIPAL : BOTON}
                  onClick={() => setFocoCurva(c.id)}
                >
                  {c.notacion}
                </button>
              )}
            </For>
          </div>
        </div>
      </Show>
      <Show when={visto().visibles} keyed>
        {(visibles) => (
          <TablaClases
            visibles={visibles}
            foco={mueve() === "curvas" ? focoCurva() : visto().foco}
            n={mueve() === "curvas" ? nCurvas() : (visto().n ?? 1)}
          />
        )}
      </Show>
      <Show when={visto().tabla} keyed>
        {(t) => <Tabla columnas={t.columnas} filas={t.filas} />}
      </Show>
      <Show when={mueve() === "constantes"}>
        <label class="flex flex-col gap-1 border-t border-border pt-4 type-caption">
          n = {nConstantes()}
          <input
            type="range"
            min="5"
            step="5"
            max={N_CONSTANTES}
            value={nConstantes()}
            class="min-h-11 w-full"
            onInput={(e) => setNConstantes(Number(e.currentTarget.value))}
          />
        </label>
      </Show>
      <Lateral ancla={() => raiz} codigo={lineas}>
        <Decir recorrido={r} />
      </Lateral>
    </div>
  );
}

function escenaDe(c: Capitulo): Component {
  if (c === "contar" || c === "espacio")
    return () => <EscenaPuntos capitulo={c} />;
  if (c === "receta" || c === "trampas")
    return () => <EscenaBarras capitulo={c} />;
  if (c === "casos") return EscenaCasos;
  if (c === "reloj") return EscenaReloj;
  return () => <EscenaGrafica capitulo={c} />;
}

export default function EscenaCrecimiento(props: { capitulo: Capitulo }) {
  return <Dynamic component={escenaDe(props.capitulo)} />;
}
