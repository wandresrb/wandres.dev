/** @jsxImportSource @solidjs/web */
import { For, Show } from "solid-js";
import { createSignal } from "@lib/reactivo";
import { Grabador } from "@lib/study/escenas/cpp-traza";
import {
  BANCOS,
  CAPITULOS_HILOS,
  logrosDe,
  type CapituloHilos,
  type FotoHilos,
  type IdBanco,
  type Maquina,
  type PasoHilos,
} from "@lib/study/escenas/cpp-hilos";
import { BOTON } from "./comun";
import { EscenaFichas } from "./cpp-fichas";
import { Retos, Selector, usarTraza } from "./cpp-traza";

export type Capitulo = CapituloHilos | "libre";

const BANCOS_LISTA = (Object.keys(BANCOS) as IdBanco[]).map((id) => ({
  id,
  texto: BANCOS[id].nombre,
}));

const RETOS = [
  { id: "pierde", texto: "Sin proteger, pierde una subida." },
  { id: "salva", texto: "Sin proteger, termina con 43." },
  { id: "choca", texto: "Con el cerrojo, intenta que los dos entren." },
  { id: "atasca", texto: "De uno en uno, atasca los dos cerrojos." },
  { id: "esquiva", texto: "De uno en uno, termina sin atascarte." },
  { id: "vacia", texto: "Con `if`, llega a `front` con la cola vacía." },
  {
    id: "nadie-rompe",
    texto: "Con condición, repite ese orden y mira quién vuelve a dormir.",
  },
] as const;

const apertura = (m: Maquina, codigo: readonly string[]): PasoHilos => ({
  texto: "Elige quién avanza. Antes de pulsar, di qué va a pasar.",
  lineas: [],
  foto: m.foto(),
  codigo,
});

export default function EscenaHilos(props: {
  capitulo: Capitulo;
  banco?: IdBanco;
}) {
  let raiz: HTMLDivElement | undefined;
  const primero = props.banco ?? "contador";
  const [banco, setBanco] = createSignal<IdBanco>(primero);
  const [maquina, setMaquina] = createSignal<Maquina>(BANCOS[primero].crear());
  const [ronda, setRonda] = createSignal(0);
  const [logrados, setLogrados] = createSignal<ReadonlySet<string>>(new Set());
  const inicial = (): readonly PasoHilos[] =>
    props.capitulo === "libre"
      ? [apertura(maquina(), BANCOS[banco()].codigo)]
      : CAPITULOS_HILOS[props.capitulo]();
  const t = usarTraza<FotoHilos>({ ancla: () => raiz, inicial });

  const empezar = (id: IdBanco) => {
    const m = BANCOS[id].crear();
    setBanco(id);
    setMaquina(m);
    setRonda(ronda() + 1);
    t.poner([apertura(m, BANCOS[id].codigo)]);
  };
  const avanzar = (id: string) => {
    const m = maquina();
    const razon = m.impedimento(m.de(id));
    if (razon?.includes("cerrojo")) m.chocaron = true;
    const g = new Grabador<FotoHilos>(m.foto);
    if (razon) {
      g.paso([], () => {}, `${m.de(id).nombre} no puede avanzar: ${razon}.`);
    } else {
      const { texto, linea } = m.paso(id);
      g.paso(linea ?? [], () => {}, texto ?? `${m.de(id).nombre} avanza.`);
    }
    for (const p of g.pasos) p.codigo = BANCOS[banco()].codigo;
    t.anadir(g.pasos);
    setRonda(ronda() + 1);
    setLogrados(new Set([...logrados(), ...logrosDe(banco(), m)]));
  };
  const hilos = () => {
    ronda();
    return maquina().hilos.map((h) => ({
      id: h.id,
      nombre: h.nombre,
      terminado: h.estado === "fin" || Boolean(maquina().fallo),
    }));
  };

  return (
    <EscenaFichas
      ref={(el) => (raiz = el)}
      ancla={() => raiz}
      etiqueta="Hilos que se turnan sobre la misma memoria"
      traza={t}
      codigo={() => []}
      alReiniciar={() => {
        if (props.capitulo === "libre") {
          setLogrados(new Set<string>());
          empezar(banco());
        } else t.reiniciar();
      }}
    >
      <Show when={props.capitulo === "libre"}>
        <Selector
          nombre="Programa"
          valor={banco}
          opciones={BANCOS_LISTA}
          alCambiar={empezar}
        />
        <div class="flex flex-wrap gap-2">
          <For each={hilos()}>
            {(h) => (
              <button
                type="button"
                class={BOTON}
                disabled={h.terminado}
                onClick={() => avanzar(h.id)}
              >
                Avanza {h.nombre}
              </button>
            )}
          </For>
        </div>
        <Retos retos={RETOS} logrados={logrados} />
      </Show>
    </EscenaFichas>
  );
}
