/** @jsxImportSource @solidjs/web */
import { createSignal, flush } from "solid-js";
import {
  CAMPOS_LIBRES,
  CAPITULOS_EXPANSION,
  probarCampos,
  type CapituloExpansion,
} from "@lib/study/escenas/cpp-expansion";
import type { FotoFichas } from "@lib/study/escenas/cpp-fichas";
import { BOTON, PRINCIPAL } from "./comun";
import { EscenaFichas } from "./cpp-fichas";
import { Retos, usarTraza } from "./cpp-traza";

export type Capitulo = CapituloExpansion | "libre";

const RETOS = [
  { id: "uno", texto: "Añade un campo, y compara las dos líneas." },
  { id: "tipos", texto: "Mezcla dos tipos de campo." },
  { id: "todos", texto: "Añade todos los campos." },
] as const;

export default function EscenaExpansion(props: { capitulo: Capitulo }) {
  let raiz: HTMLDivElement | undefined;
  const [n, setN] = createSignal(0);
  const [logrados, setLogrados] = createSignal<ReadonlySet<string>>(new Set());
  const prueba = () => probarCampos(CAMPOS_LIBRES.slice(0, n()));
  const capitulo = () =>
    props.capitulo === "libre"
      ? prueba()
      : CAPITULOS_EXPANSION[props.capitulo]();
  const t = usarTraza<FotoFichas>({
    ancla: () => raiz,
    inicial: () => capitulo().pasos,
  });
  const cambiar = (k: number) => {
    setN(Math.max(0, Math.min(CAMPOS_LIBRES.length, k)));
    flush();
    const p = prueba();
    t.poner(p.pasos);
    setLogrados(new Set([...logrados(), ...p.logros]));
  };
  return (
    <EscenaFichas
      ref={(el) => (raiz = el)}
      ancla={() => raiz}
      etiqueta="template for, como modelo del borrador"
      traza={t}
      codigo={() => capitulo().codigo}
      alReiniciar={() => {
        setN(0);
        setLogrados(new Set<string>());
        flush();
        t.poner(prueba().pasos);
      }}
    >
      {props.capitulo === "libre" && (
        <>
          <div class="flex flex-wrap items-end gap-2">
            <button
              type="button"
              class={PRINCIPAL}
              onClick={() => cambiar(n() + 1)}
            >
              Añadir campo
            </button>
            <button
              type="button"
              class={BOTON}
              onClick={() => cambiar(n() - 1)}
            >
              Quitar campo
            </button>
          </div>
          <Retos retos={RETOS} logrados={logrados} />
        </>
      )}
    </EscenaFichas>
  );
}
