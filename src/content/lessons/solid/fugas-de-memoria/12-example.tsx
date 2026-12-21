import { onCleanup } from "solid-js";

function Presencia(props) {
  const bus = window.eventos;
  const alEntrar = (u) => registrar(u);

  bus.on("entra", alEntrar);
  onCleanup(() => bus.off("entra", alEntrar)); // sin esto: callback zombi

  return <ul>{props.lista}</ul>;
}
