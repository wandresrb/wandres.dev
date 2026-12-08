/** @jsxImportSource @solidjs/web */
import { For, Show } from "solid-js";
import { createSignal } from "@lib/reactivo";
import {
  FIRMAS,
  PARA_PROBAR,
  PROGRAMAS,
  categoriaDe,
  pasosDe,
  probar,
  type Capitulo as C,
  type Firma,
  type PasoCategoria,
} from "@lib/study/escenas/cpp-categorias-de-valor";
import { PRINCIPAL } from "./comun";
import { ArbolCategorias, Candidatos } from "./cpp-categorias";
import { AvisoFallo, Consola } from "./cpp-memoria";
import { LateralTraza, Retos, Selector, usarTraza } from "./cpp-traza";

export type Capitulo = C;

const RETOS = [
  { id: "const-rvalue", texto: "Haz que un rvalue vaya a `const int&`." },
  { id: "nadie", texto: "Deja una llamada sin ninguna sobrecarga posible." },
  { id: "nombre-rref", texto: "Manda `r` a `int&`." },
  { id: "xvalue", texto: "Manda un xvalue a `int&&`." },
] as const;

const APERTURA =
  "Elige una expresión y qué sobrecargas existen. Antes de llamar, di dónde caerá.";

export default function EscenaCategoria(props: { capitulo: Capitulo }) {
  let raiz: HTMLDivElement | undefined;
  const inicial = (): readonly PasoCategoria[] =>
    props.capitulo === "libre"
      ? [
          {
            texto: APERTURA,
            lineas: [],
            foto: { candidatos: [], salida: [] },
            codigo: [],
          },
        ]
      : pasosDe(props.capitulo);
  const t = usarTraza({ ancla: () => raiz, inicial });
  const [codigo, setCodigo] = createSignal(PARA_PROBAR[0]!.codigo);
  const [firmas, setFirmas] = createSignal<readonly Firma[]>(FIRMAS);
  const [logrados, setLogrados] = createSignal<ReadonlySet<string>>(new Set());
  const alternar = (f: Firma) =>
    setFirmas(
      firmas().includes(f)
        ? firmas().filter((x) => x !== f)
        : FIRMAS.filter((x) => x === f || firmas().includes(x)),
    );
  const llamar = () => {
    const e = PARA_PROBAR.find((x) => x.codigo === codigo())!;
    const p = probar(e, firmas());
    t.anadir([p]);
    const gana = p.foto.candidatos.find((c) => c.estado === "gana")?.firma;
    const cat = categoriaDe(e.forma);
    const nuevos = new Set(logrados());
    if (!gana) nuevos.add("nadie");
    if (gana === "const int&" && cat !== "lvalue") nuevos.add("const-rvalue");
    if (gana === "int&" && e.codigo === "r") nuevos.add("nombre-rref");
    if (gana === "int&&" && cat === "xvalue") nuevos.add("xvalue");
    setLogrados(nuevos);
  };
  const foto = () => t.paso().foto;
  return (
    <div
      ref={raiz}
      tabindex="0"
      role="group"
      aria-label="Categorías de valor"
      onKeyDown={t.teclas}
      class="escena vidrio not-prose flex flex-col gap-4 p-3 focus-ring sm:p-5"
    >
      <ArbolCategorias angosto={t.angosto} expresion={() => foto().expresion} />
      <Candidatos lista={() => foto().candidatos} />
      <AvisoFallo fallo={() => foto().fallo} />
      <Show
        when={props.capitulo === "sobrecarga" || props.capitulo === "quitar"}
      >
        <Consola lineas={() => foto().salida} />
      </Show>
      <Show when={props.capitulo === "libre"}>
        <form
          class="flex flex-col gap-3 border-t border-border pt-4"
          onSubmit={(e) => {
            e.preventDefault();
            llamar();
          }}
        >
          <Selector
            nombre="Expresión"
            valor={codigo}
            opciones={PARA_PROBAR.map((e) => ({
              id: e.codigo,
              texto: `${e.codigo}  (${e.tipo})`,
            }))}
            alCambiar={setCodigo}
          />
          <fieldset class="m-0 flex flex-wrap gap-4 border-0 p-0">
            <legend class="type-caption text-muted-foreground">
              Sobrecargas
            </legend>
            <For each={FIRMAS}>
              {(f) => (
                <label class="flex min-h-11 items-center gap-2 font-mono text-sm">
                  <input
                    type="checkbox"
                    class="focus-ring"
                    checked={firmas().includes(f)}
                    onChange={() => alternar(f)}
                  />
                  {f}
                </label>
              )}
            </For>
          </fieldset>
          <button type="submit" class={`${PRINCIPAL} self-start`}>
            Llamar
          </button>
          <Retos retos={RETOS} logrados={logrados} />
        </form>
      </Show>
      <LateralTraza
        ancla={() => raiz}
        traza={t}
        codigo={() =>
          props.capitulo === "libre" ? [] : PROGRAMAS[props.capitulo].codigo
        }
      />
    </div>
  );
}
