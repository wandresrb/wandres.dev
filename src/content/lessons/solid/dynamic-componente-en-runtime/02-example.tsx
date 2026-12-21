import { Dynamic } from "solid-js/web";

// etiqueta nativa a partir de una cadena calculada en runtime
function Encabezado(props: { nivel: 1 | 2 | 3 | 4; children: JSX.Element }) {
  return <Dynamic component={`h${props.nivel}`}>{props.children}</Dynamic>;
}
