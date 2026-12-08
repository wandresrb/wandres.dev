/** @jsxImportSource @solidjs/web */
import { createSignal } from "@lib/reactivo";
import {
  CAPITULOS_GARANTIA,
  LOTES,
  probarReceta,
  type CapituloGarantia,
} from "@lib/study/escenas/cpp-errores";
import type { PasoCeldas } from "@lib/study/escenas/cpp-celdas";
import { PRINCIPAL } from "./comun";
import { EscenaCeldas } from "./cpp-celdas";
import { Retos, Selector, usarTraza } from "./cpp-traza";

export type Capitulo = CapituloGarantia | "libre";

const ORDENES = [
  { id: "antes", texto: "auditar y luego guardar" },
  { id: "despues", texto: "guardar y luego auditar" },
] as const;
const DESTINOS = [
  { id: "copia", texto: "sobre una copia" },
  { id: "directo", texto: "directo sobre c" },
] as const;
const LISTA = LOTES.map((l) => ({
  id: l.id,
  texto: `{${l.lote.join(", ")}}`,
}));

const RETOS = [
  { id: "sin", texto: "Rompe el invariante." },
  { id: "basica", texto: "Deja la cuenta válida y a medias." },
  { id: "fuerte", texto: "Deja la cuenta como estaba." },
] as const;

const APERTURA: PasoCeldas = {
  texto:
    "Elige cómo escribir `aplicar`. Antes de correrla, di qué garantía da.",
  lineas: [],
  foto: { tiras: [], cuentas: [], barras: [], salida: [] },
  codigo: [],
};

export default function EscenaGarantia(props: { capitulo: Capitulo }) {
  let raiz: HTMLDivElement | undefined;
  const inicial = (): readonly PasoCeldas[] =>
    props.capitulo === "libre"
      ? [APERTURA]
      : CAPITULOS_GARANTIA[props.capitulo]();
  const t = usarTraza({ ancla: () => raiz, inicial });
  const [orden, setOrden] = createSignal<"antes" | "despues">("despues");
  const [destino, setDestino] = createSignal<"copia" | "directo">("directo");
  const [lote, setLote] = createSignal(LOTES[0]!.id);
  const [logrados, setLogrados] = createSignal<ReadonlySet<string>>(new Set());
  const correr = () => {
    const p = probarReceta(
      { auditaAntes: orden() === "antes", sobreCopia: destino() === "copia" },
      LOTES.find((l) => l.id === lote())!.lote,
    );
    t.poner(p.pasos);
    setLogrados(new Set([...logrados(), ...p.logros]));
  };
  return (
    <EscenaCeldas
      ref={(el) => (raiz = el)}
      ancla={() => raiz}
      etiqueta="Qué queda cuando el lote falla"
      traza={t}
      alReiniciar={() => {
        setLogrados(new Set<string>());
        t.reiniciar();
      }}
    >
      {props.capitulo === "libre" && (
        <>
          <div class="flex flex-wrap items-end gap-2">
            <Selector
              nombre="Orden"
              valor={orden}
              opciones={ORDENES}
              alCambiar={setOrden}
            />
            <Selector
              nombre="Trabaja"
              valor={destino}
              opciones={DESTINOS}
              alCambiar={setDestino}
            />
            <Selector
              nombre="Lote"
              valor={lote}
              opciones={LISTA}
              alCambiar={setLote}
            />
            <button type="button" class={PRINCIPAL} onClick={correr}>
              Correr
            </button>
          </div>
          <Retos retos={RETOS} logrados={logrados} />
        </>
      )}
    </EscenaCeldas>
  );
}
