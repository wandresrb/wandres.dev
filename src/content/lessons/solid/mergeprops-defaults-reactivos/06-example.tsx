import { mergeProps } from "solid-js";

function Boton(props: { etiqueta: string; tamano?: string }) {
  const merged = mergeProps({ tamano: "md" }, props);
  //            default a la izquierda ─┘        └─ prioridad a la derecha

  return <button class={`btn-${merged.tamano}`}>{merged.etiqueta}</button>;
}
