/** @jsxImportSource @solidjs/web */
import { For, Show } from "solid-js";
import { createMemo, createSignal } from "@lib/reactivo";
import {
  CODIGO_ESPECIALES,
  ESPECIALES,
  efectos,
  generar,
  pasosEspeciales,
  type CapituloEspeciales,
  type Especial,
  type Estado,
  type Hace,
  type PasoEspeciales,
} from "@lib/study/escenas/cpp-semantica-de-movimiento";
import { LateralTraza, Retos, usarTraza } from "./cpp-traza";

export type Capitulo = CapituloEspeciales;

const ESTADO: Record<Estado, string> = {
  tuya: "tuya",
  generada: "generada",
  "en-desuso": "generada, en desuso",
  "no-se-genera": "no se genera",
  borrada: "borrada",
};
const HACE: Record<Hace, string> = {
  tuya: "tu función",
  copia: "copia",
  mueve: "mueve",
  no: "no compila",
};

const RETOS = [
  {
    id: "silencio",
    texto: "Haz que mover copie sin que nada deje de compilar.",
  },
  { id: "solo", texto: "Haz un tipo solo movible." },
  { id: "nada", texto: "Haz un tipo que no se pueda ni copiar ni mover." },
  { id: "cinco", texto: "Declara las cinco." },
] as const;

const APERTURA =
  "Marca lo que declaras en tu clase. Antes de marcar, di qué crees que va a cambiar.";

export default function EscenaEspeciales(props: { capitulo: Capitulo }) {
  let raiz: HTMLDivElement | undefined;
  const inicial = (): readonly PasoEspeciales[] =>
    props.capitulo === "libre"
      ? [{ texto: APERTURA, lineas: [], foto: { declaradas: [] }, codigo: [] }]
      : pasosEspeciales(props.capitulo);
  const t = usarTraza({ ancla: () => raiz, inicial });
  const [logrados, setLogrados] = createSignal<ReadonlySet<string>>(new Set());
  const foto = () => t.paso().foto;
  const estados = createMemo(() => generar(foto().declaradas));
  const hace = createMemo(() => efectos(foto().declaradas));
  const alternar = (x: Especial) => {
    const d = foto().declaradas;
    const nuevas = d.includes(x) ? d.filter((y) => y !== x) : [...d, x];
    const e = efectos(nuevas);
    const hechos = new Set(logrados());
    if (e.creaR === "copia" && e.asignaR === "copia") hechos.add("silencio");
    if (e.creaL === "no" && e.creaR === "tuya") hechos.add("solo");
    if (e.creaL === "no" && e.creaR === "no") hechos.add("nada");
    if (nuevas.length === 5) hechos.add("cinco");
    setLogrados(hechos);
    const lineas = ESPECIALES.filter((s) => nuevas.includes(s.id)).map(
      (s) => `    ${s.forma};`,
    );
    t.anadir([
      {
        texto: d.includes(x) ? "Quitada." : "Declarada. Mira qué cambió.",
        lineas: [],
        foto: { declaradas: nuevas },
        codigo: ["struct T {", "    Sonda s;", ...lineas, "};"],
      },
    ]);
  };
  return (
    <div
      ref={raiz}
      tabindex="0"
      role="group"
      aria-label="Las cinco funciones especiales"
      onKeyDown={t.teclas}
      class="escena vidrio not-prose flex flex-col gap-4 p-3 focus-ring sm:p-5"
    >
      <Show when={foto().campos} keyed>
        {(campos) => (
          <ul class="m-0 flex list-none flex-col gap-1 p-0">
            <For each={campos}>
              {(c) => (
                <li class="cpp-celda rounded-xl px-3 py-1 font-mono text-sm">
                  {c}
                </li>
              )}
            </For>
          </ul>
        )}
      </Show>
      <Show
        when={foto().campos}
        fallback={
          <table class="cpp-tabla type-body-sm">
            <caption class="sr-only">
              Qué hace el compilador con cada función
            </caption>
            <thead>
              <tr>
                <th scope="col">Función</th>
                <th scope="col">Estado</th>
              </tr>
            </thead>
            <tbody>
              <For each={ESPECIALES}>
                {(s) => (
                  <tr>
                    <td>
                      <Show
                        when={props.capitulo === "libre"}
                        fallback={<span>{s.nombre}</span>}
                      >
                        <label class="flex min-h-8 items-center gap-2">
                          <input
                            type="checkbox"
                            class="focus-ring"
                            checked={foto().declaradas.includes(s.id)}
                            onChange={() => alternar(s.id)}
                          />
                          {s.nombre}
                        </label>
                      </Show>
                    </td>
                    <td data-estado={estados()[s.id]}>
                      {ESTADO[estados()[s.id]]}
                    </td>
                  </tr>
                )}
              </For>
            </tbody>
          </table>
        }
      >
        <p class="cpp-regla m-0 rounded-2xl px-4 py-2 font-mono type-body-sm">
          copia: {foto().copiable ? "sí" : "no"} · mueve:{" "}
          {foto().movible ? "sí" : "no"}
        </p>
      </Show>
      <Show when={!foto().campos}>
        <dl class="m-0 grid grid-cols-2 gap-2 sm:grid-cols-4">
          <For
            each={
              [
                ["T b = a", hace().creaL],
                ["T b = move(a)", hace().creaR],
                ["b = a", hace().asignaL],
                ["b = move(a)", hace().asignaR],
              ] as const
            }
          >
            {([codigo, h]) => (
              <div class="cpp-celda flex flex-col rounded-xl px-3 py-1">
                <dt class="font-mono text-xs text-muted-foreground">
                  {codigo}
                </dt>
                <dd class="m-0 font-semibold">{HACE[h]}</dd>
              </div>
            )}
          </For>
        </dl>
      </Show>
      <Show when={props.capitulo === "libre"}>
        <Retos retos={RETOS} logrados={logrados} />
      </Show>
      <LateralTraza
        ancla={() => raiz}
        traza={t}
        codigo={() =>
          props.capitulo === "libre" ? [] : CODIGO_ESPECIALES[props.capitulo]
        }
      />
    </div>
  );
}
