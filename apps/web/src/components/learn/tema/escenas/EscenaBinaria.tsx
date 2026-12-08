/** @jsxImportSource @solidjs/web */
import { For, Show } from "solid-js";
import { createMemo, createSignal } from "@lib/reactivo";
import {
  Adivinanza,
  type PasoCinta,
  type Reglas,
} from "@lib/study/escenas/busqueda-en-orden";
import {
  LARGO,
  guionAdivinaFin,
  guionBordes,
  guionInvariante,
  guionLista,
  guionPrimera,
  guionPrueba,
  guionRequisito,
  guionRoto,
  pasoJuego,
  pasosBordes,
} from "@lib/study/escenas/busqueda-guiones";
import {
  Cinta,
  Dato,
  ESCENARIO,
  Regla,
  lineasDe,
  usarAngosto,
} from "./binaria-cinta";
import { EscenaBisect, EscenaCondicion } from "./binaria-condicion";
import { EscenaMedida, type CapituloMedida } from "./binaria-costo";
import { EscenaDiccionario } from "./binaria-diccionario";
import { EscenaLibre } from "./binaria-libre";
import { EscenaLotes } from "./binaria-lotes";
import { EscenaMedio } from "./binaria-medio";
import { DISCRETO, Lateral } from "./comun";
import { Decir, usarRecorrido } from "./ed-recorrido";

type CapituloCinta =
  | "invariante"
  | "prueba"
  | "bordes"
  | "repetidos"
  | "requisito"
  | "lista"
  | "roto";

export type Capitulo =
  | CapituloCinta
  | CapituloMedida
  | "adivina"
  | "medio"
  | "condicion"
  | "bisect"
  | "insertar"
  | "rango"
  | "lotes"
  | "libre";

const GUIONES: Record<CapituloCinta, () => PasoCinta[]> = {
  invariante: guionInvariante,
  prueba: guionPrueba,
  bordes: guionBordes,
  repetidos: guionPrimera,
  requisito: guionRequisito,
  lista: guionLista,
  roto: guionRoto,
};

function EscenaAdivina() {
  let juego = new Adivinanza(LARGO);
  let raiz: HTMLDivElement | undefined;
  const r = usarRecorrido<PasoCinta>({
    raiz: () => raiz,
    inicial: () => [pasoJuego(juego)],
    tiempo: 1700,
  });
  const angosto = usarAngosto(() => raiz);
  const jugando = () => Boolean(r.espera());
  const tocar = (k: number) => {
    const respuesta = juego.preguntar(k);
    if (respuesta === "este")
      return r.poner(guionAdivinaFin(juego.preguntas, LARGO[k]!));
    r.poner([pasoJuego(juego, { k, respuesta })]);
  };
  const reiniciar = () => {
    juego = new Adivinanza(LARGO);
    r.poner([pasoJuego(juego)]);
  };
  return (
    <div
      ref={raiz}
      onKeyDown={r.teclas}
      class="escena vidrio not-prose flex flex-col gap-4 p-3 sm:p-5"
    >
      <div class="grid grid-cols-2 gap-1.5 sm:gap-2">
        <Dato
          nombre={jugando() ? "tus preguntas" : "preguntas"}
          valor={String(r.paso().vueltas)}
          activa
        />
        <Dato
          nombre="casillas encendidas"
          valor={String((r.paso().hi ?? 0) - (r.paso().lo ?? 0))}
        />
      </div>
      <div class={ESCENARIO}>
        <Regla
          paso={r.paso}
          texto="El número sigue entre las casillas encendidas"
        />
        <Cinta
          paso={r.paso}
          angosto={angosto}
          marcas={jugando() ? "ninguna" : "mid"}
          tocable={(k) => jugando() && k >= juego.lo && k < juego.hi}
          tocar={tocar}
        />
      </div>
      <Lateral ancla={() => raiz} codigo={() => lineasDe(r.paso(), jugando())}>
        <div aria-live="polite" class="min-h-16 type-body">
          <p class={`m-0 ${jugando() ? "font-semibold" : ""}`}>
            {r.espera()?.enunciado ?? r.paso().texto}
          </p>
        </div>
        <button
          type="button"
          class={`${DISCRETO} self-start`}
          onClick={reiniciar}
        >
          Jugar otra vez
        </button>
      </Lateral>
    </div>
  );
}

const SWITCHES: readonly { clave: keyof Reglas; texto: string }[] = [
  { clave: "loEnMid", texto: "lo ← mid" },
  { clave: "hiMenos1", texto: "hi ← mid − 1" },
  { clave: "conIgual", texto: "mientras lo ≤ hi" },
];

function EscenaCinta(props: { capitulo: CapituloCinta }) {
  let raiz: HTMLDivElement | undefined;
  const r = usarRecorrido<PasoCinta>({
    raiz: () => raiz,
    inicial: GUIONES[props.capitulo],
    tiempo: 1700,
  });
  const angosto = usarAngosto(() => raiz);
  const [reglas, setReglas] = createSignal<Reglas>({});
  const [x, setX] = createSignal("33");
  const [mandos, setMandos] = createSignal(false);

  const visto = createMemo(() =>
    r.espera() ? (r.pasos()[r.i() - 1] ?? r.paso()) : r.paso(),
  );
  const tocar = () => {
    const p = r.espera();
    return Boolean(p && !p.opciones);
  };
  const conMandos = () =>
    props.capitulo === "bordes" && (mandos() || r.i() === r.pasos().length - 1);

  const correr = (nuevas: Reglas, texto: string) => {
    const v = Number(texto);
    if (!Number.isInteger(v) || v < 0 || v > 99) return;
    setMandos(true);
    r.poner(pasosBordes(nuevas, v));
  };
  const reiniciar = () => {
    setMandos(false);
    setReglas({});
    r.poner(GUIONES[props.capitulo]());
  };

  return (
    <div
      ref={raiz}
      onKeyDown={r.teclas}
      class="escena vidrio not-prose flex flex-col gap-4 p-3 sm:p-5"
    >
      <div class="grid grid-cols-3 gap-1.5 sm:auto-cols-fr sm:grid-flow-col sm:grid-cols-none sm:gap-2">
        <Dato nombre="buscas" valor={String(visto().x ?? "·")} />
        <Dato nombre="lo" valor={String(visto().lo ?? "·")} />
        <Dato nombre="hi" valor={String(visto().hi ?? "·")} />
        <Dato
          nombre="mid"
          valor={String(visto().mid ?? "·")}
          activa={visto().mid !== undefined}
        />
        <Dato nombre="preguntas" valor={String(visto().vueltas)} />
        <Show when={props.capitulo === "lista"}>
          <Dato
            nombre="saltos"
            valor={String(visto().saltos ?? 0)}
            activa
            error
          />
        </Show>
      </div>
      <div class={ESCENARIO}>
        <Regla paso={visto} />
        <Cinta
          paso={visto}
          angosto={angosto}
          tocable={() => tocar()}
          tocar={(k) => r.responder(k)}
        />
      </div>
      <Show when={visto().pruebas}>
        <ol class="m-0 grid list-none gap-1.5 p-0 sm:grid-cols-3">
          <For
            each={
              [
                ["inicio", "Vale al empezar"],
                ["conserva", "Se conserva en cada vuelta"],
                ["fin", "Al terminar da la respuesta"],
              ] as const
            }
          >
            {([id, texto]) => {
              const hecha = () => visto().pruebas?.includes(id);
              return (
                <li
                  data-activa={hecha() ? "" : undefined}
                  class="escena-estacion rounded-xl px-3 py-1.5 type-caption"
                >
                  <span aria-hidden="true">{hecha() ? "✓ " : "○ "}</span>
                  {texto}
                  <span class="sr-only">
                    {hecha() ? ": comprobado." : ": pendiente."}
                  </span>
                </li>
              );
            }}
          </For>
        </ol>
      </Show>
      <Show when={conMandos()}>
        <div class="flex flex-wrap items-center gap-x-4 gap-y-2 border-t border-border pt-3 type-caption">
          <For each={SWITCHES}>
            {(s) => (
              <label class="flex min-h-11 items-center gap-2 font-mono">
                <input
                  type="checkbox"
                  checked={Boolean(reglas()[s.clave])}
                  onChange={(e) => {
                    const nuevas = {
                      ...reglas(),
                      [s.clave]: e.currentTarget.checked,
                    };
                    setReglas(nuevas);
                    correr(nuevas, x());
                  }}
                />
                {s.texto}
              </label>
            )}
          </For>
          <label class="flex items-center gap-2">
            Buscar
            <input
              class="min-h-11 w-20 rounded-xl border border-(--glass-border) bg-(--glass) px-3 font-mono text-foreground focus-ring"
              value={x()}
              inputmode="numeric"
              maxlength={2}
              autocomplete="off"
              onInput={(e) => {
                setX(e.currentTarget.value);
                correr(reglas(), e.currentTarget.value);
              }}
            />
          </label>
        </div>
      </Show>
      <Lateral
        ancla={() => raiz}
        codigo={() => lineasDe(visto(), Boolean(r.espera()))}
      >
        <Decir recorrido={r} reiniciar={reiniciar} />
      </Lateral>
    </div>
  );
}

export default function EscenaBinaria(props: { capitulo: Capitulo }) {
  const c = props.capitulo;
  return (
    <>
      {c === "adivina" ? (
        <EscenaAdivina />
      ) : c === "medio" ? (
        <EscenaMedio />
      ) : c === "condicion" ? (
        <EscenaCondicion />
      ) : c === "bisect" ? (
        <EscenaBisect />
      ) : c === "insertar" || c === "rango" ? (
        <EscenaDiccionario capitulo={c} />
      ) : c === "lotes" ? (
        <EscenaLotes />
      ) : c === "libre" ? (
        <EscenaLibre />
      ) : c in GUIONES ? (
        <EscenaCinta capitulo={c as CapituloCinta} />
      ) : (
        <EscenaMedida capitulo={c as CapituloMedida} />
      )}
    </>
  );
}
