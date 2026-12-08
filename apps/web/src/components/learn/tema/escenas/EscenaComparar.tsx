/** @jsxImportSource @solidjs/web */
import { For, Show } from "solid-js";
import { createSignal } from "@lib/reactivo";
import {
  COMPARAR,
  compararLibre,
  pasosComparar,
  type CamposVersion,
  type CapituloComparar,
  type Marca,
  type PasoComparar,
} from "@lib/study/escenas/cpp-clases-e-invariantes";
import { PRINCIPAL } from "./comun";
import { AvisoFallo } from "./cpp-memoria";
import { LateralTraza, Retos, Selector, usarTraza } from "./cpp-traza";

export type Capitulo = CapituloComparar;

const MARCA: Record<Marca, string> = {
  empata: "empate",
  decide: "decide",
  "sin-mirar": "sin mirar",
};

type Campo = keyof CamposVersion;
const ORDENES: { id: string; texto: string; campos: readonly Campo[] }[] = [
  {
    id: "normal",
    texto: "mayor, menor, parche",
    campos: ["mayor", "menor", "parche"],
  },
  {
    id: "reves",
    texto: "parche, menor, mayor",
    campos: ["parche", "menor", "mayor"],
  },
];

const RETOS = [
  { id: "primero", texto: "Haz que decida el primer campo declarado." },
  { id: "ultimo", texto: "Haz que decida el último campo declarado." },
  { id: "iguales", texto: "Consigue dos valores iguales." },
  {
    id: "cambia",
    texto:
      "Encuentra dos valores cuyo resultado cambie al cambiar el orden de los campos.",
  },
] as const;

const APERTURA =
  "Elige dos versiones y el orden en que `Version` declara sus campos. Antes de comparar, di cuál sale menor.";

function Numero(props: {
  nombre: string;
  valor: () => number;
  poner: (v: number) => void;
}) {
  return (
    <label class="flex flex-col gap-1 type-caption">
      {props.nombre}
      <input
        type="number"
        class="cpp-campo cpp-numero font-mono"
        value={props.valor()}
        onInput={(e) => props.poner(e.currentTarget.valueAsNumber || 0)}
      />
    </label>
  );
}

export default function EscenaComparar(props: { capitulo: Capitulo }) {
  let raiz: HTMLDivElement | undefined;
  const inicial = (): readonly PasoComparar[] =>
    props.capitulo === "libre"
      ? [{ texto: APERTURA, lineas: [], foto: { casillas: [] }, codigo: [] }]
      : pasosComparar(props.capitulo);
  const t = usarTraza({ ancla: () => raiz, inicial });
  const [orden, setOrden] = createSignal("normal");
  const [a, setA] = createSignal<CamposVersion>({
    mayor: 1,
    menor: 0,
    parche: 9,
  });
  const [b, setB] = createSignal<CamposVersion>({
    mayor: 2,
    menor: 0,
    parche: 0,
  });
  const [logrados, setLogrados] = createSignal<ReadonlySet<string>>(new Set());
  const campos = () => ORDENES.find((o) => o.id === orden())!.campos;
  const comparar = () => {
    const r = compararLibre(campos(), a(), b());
    const otro = ORDENES.find((o) => o.id !== orden())!.campos;
    const nuevos = new Set(logrados());
    if (r.decide === 0) nuevos.add("primero");
    if (r.decide === campos().length - 1) nuevos.add("ultimo");
    if (r.decide < 0) nuevos.add("iguales");
    if (compararLibre(otro, a(), b()).orden !== r.orden) nuevos.add("cambia");
    setLogrados(nuevos);
    t.poner(
      r.pasos.map((p) => ({
        ...p,
        codigo: [
          "struct Version {",
          ...campos().map((c) => `    int ${c};`),
          "    auto operator<=>(const Version&) const = default;",
          "};",
        ],
      })),
    );
  };
  const foto = () => t.paso().foto;
  return (
    <div
      ref={raiz}
      tabindex="0"
      role="group"
      aria-label="Comparar dos valores"
      onKeyDown={t.teclas}
      class="escena vidrio not-prose flex flex-col gap-4 p-3 focus-ring sm:p-5"
    >
      <Show when={foto().filas} keyed>
        {(filas) => (
          <table class="cpp-tabla type-body-sm">
            <caption class="sr-only">Qué prueba el compilador</caption>
            <thead>
              <tr>
                <th scope="col">{foto().columnas?.[0] ?? "Escribes"}</th>
                <th scope="col">
                  {foto().columnas?.[1] ?? "El compilador prueba"}
                </th>
              </tr>
            </thead>
            <tbody>
              <For each={filas}>
                {(f) => (
                  <tr data-foco={f.foco ? "" : undefined}>
                    <td class="font-mono">{f.escrito}</td>
                    <td class="font-mono" data-no={f.prueba ? undefined : ""}>
                      {f.prueba ?? "✕ no compila"}
                    </td>
                  </tr>
                )}
              </For>
            </tbody>
          </table>
        )}
      </Show>
      <Show when={foto().a}>
        <table class="cpp-tabla type-body-sm">
          <caption class="sr-only">Comparación campo a campo</caption>
          <thead>
            <tr>
              <th scope="col">Campo</th>
              <th scope="col" class="font-mono">
                {foto().a}
              </th>
              <th scope="col" class="font-mono">
                {foto().b}
              </th>
              <th scope="col">Resultado</th>
            </tr>
          </thead>
          <tbody>
            <For each={foto().casillas}>
              {(c) => (
                <tr data-marca={c.marca}>
                  <td class="font-mono">{c.nombre}</td>
                  <td class="font-mono">{c.a}</td>
                  <td class="font-mono">{c.b}</td>
                  <td>{c.marca ? MARCA[c.marca] : ""}</td>
                </tr>
              )}
            </For>
          </tbody>
        </table>
      </Show>
      <Show when={foto().resultado}>
        <p
          role="status"
          class="cpp-regla m-0 rounded-2xl px-4 py-2 font-mono type-body-sm"
        >
          {foto().resultado}
        </p>
      </Show>
      <Show when={foto().lista} keyed>
        {(lista) => (
          <ol class="m-0 flex list-none flex-wrap gap-2 p-0">
            <For each={lista}>
              {(x) => (
                <li class="cpp-celda rounded-xl px-3 py-2 font-mono text-lg font-semibold">
                  {x}
                </li>
              )}
            </For>
          </ol>
        )}
      </Show>
      <AvisoFallo fallo={() => foto().fallo} />
      <Show when={props.capitulo === "libre"}>
        <form
          class="flex flex-col gap-3 border-t border-border pt-4"
          onSubmit={(e) => {
            e.preventDefault();
            comparar();
          }}
        >
          <Selector
            nombre="Orden de los campos"
            valor={orden}
            opciones={ORDENES}
            alCambiar={setOrden}
          />
          <fieldset class="m-0 flex flex-wrap gap-2 border-0 p-0">
            <legend class="type-caption text-muted-foreground">a</legend>
            <For each={ORDENES[0]!.campos}>
              {(c) => (
                <Numero
                  nombre={c}
                  valor={() => a()[c]}
                  poner={(v) => setA({ ...a(), [c]: v })}
                />
              )}
            </For>
          </fieldset>
          <fieldset class="m-0 flex flex-wrap gap-2 border-0 p-0">
            <legend class="type-caption text-muted-foreground">b</legend>
            <For each={ORDENES[0]!.campos}>
              {(c) => (
                <Numero
                  nombre={c}
                  valor={() => b()[c]}
                  poner={(v) => setB({ ...b(), [c]: v })}
                />
              )}
            </For>
          </fieldset>
          <button type="submit" class={`${PRINCIPAL} self-start`}>
            Comparar
          </button>
          <Retos retos={RETOS} logrados={logrados} />
        </form>
      </Show>
      <LateralTraza
        ancla={() => raiz}
        traza={t}
        codigo={() =>
          props.capitulo === "libre" ? [] : COMPARAR[props.capitulo].codigo
        }
      />
    </div>
  );
}
