/** @jsxImportSource @solidjs/web */
import { Show } from "solid-js";
import { createSignal } from "@lib/reactivo";
import {
  CAPITULOS_AWAITER,
  CAPITULOS_ESPERA,
  CODIGO_AWAITER,
  correrAwaiter,
  type CapituloAwaiter,
  type PasoAwaiter,
} from "@lib/study/escenas/cpp-planificador";
import { PRINCIPAL } from "./comun";
import { EscenaFichas } from "./cpp-fichas";
import { Selector, Retos, usarTraza } from "./cpp-traza";

export type Capitulo = CapituloAwaiter | "bloquear" | "libre";

const SI_NO = [
  { id: "si", texto: "verdadero" },
  { id: "no", texto: "falso" },
] as const;
const GUARDA = [
  { id: "si", texto: "lo guarda" },
  { id: "no", texto: "lo pierde" },
] as const;

const RETOS = [
  { id: "sin-pausa", texto: "Pasa por `co_await` sin detenerte." },
  { id: "retomada", texto: "Detente y vuelve." },
  { id: "perdida", texto: "Deja la corrutina detenida para siempre." },
] as const;

const APERTURA: PasoAwaiter = {
  texto:
    "Elige cómo responde el awaiter, y di en qué orden correrán sus métodos.",
  lineas: [],
  foto: { zonas: [] },
  codigo: CODIGO_AWAITER({ ready: false, guarda: true }),
};

export default function EscenaAwaiter(props: { capitulo: Capitulo }) {
  let raiz: HTMLDivElement | undefined;
  const c = props.capitulo;
  const [ready, setReady] = createSignal<"si" | "no">("no");
  const [guarda, setGuarda] = createSignal<"si" | "no">("si");
  const [logrados, setLogrados] = createSignal<ReadonlySet<string>>(new Set());
  const inicial = (): readonly PasoAwaiter[] =>
    c === "libre"
      ? [APERTURA]
      : c === "bloquear"
        ? CAPITULOS_ESPERA.bloquear()
        : CAPITULOS_AWAITER[c]();
  const t = usarTraza({ ancla: () => raiz, inicial });
  const correr = () => {
    const a = { ready: ready() === "si", guarda: guarda() === "si" };
    t.poner(correrAwaiter(a));
    const logro = a.ready ? "sin-pausa" : a.guarda ? "retomada" : "perdida";
    setLogrados(new Set([...logrados(), logro]));
  };
  return (
    <EscenaFichas
      ref={(el) => (raiz = el)}
      ancla={() => raiz}
      etiqueta="El protocolo de co_await"
      traza={t}
      codigo={() => []}
      alReiniciar={() => {
        setLogrados(new Set<string>());
        t.reiniciar();
      }}
    >
      <Show when={c === "libre"}>
        <div class="flex flex-wrap items-end gap-2">
          <Selector
            nombre="await_ready devuelve"
            valor={ready}
            opciones={SI_NO}
            alCambiar={setReady}
          />
          <Selector
            nombre="El mango"
            valor={guarda}
            opciones={GUARDA}
            alCambiar={setGuarda}
          />
          <button type="button" class={PRINCIPAL} onClick={correr}>
            Correr
          </button>
        </div>
        <Retos retos={RETOS} logrados={logrados} />
      </Show>
    </EscenaFichas>
  );
}
