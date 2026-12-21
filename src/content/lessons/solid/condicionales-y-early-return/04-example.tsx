import { Show } from "solid-js";

function Bien(props) {
  return (
    <Show when={!props.cargando} fallback={<Spinner />}>
      <Datos valor={props.datos} />
    </Show>
  );
}
