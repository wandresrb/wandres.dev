import { children } from "solid-js";

function Panel(props) {
  const resueltos = children(() => props.children);

  createEffect(() => {
    const nodos = resueltos(); // array normalizado, creado una sola vez
    console.log("hijos:", Array.isArray(nodos) ? nodos.length : 1);
  });

  return <section class="panel">{resueltos()}</section>;
}
