import { Show } from "solid-js";

function Panel(props: { cargando: boolean; datos: Datos }) {
  return (
    <Show when={!props.cargando} fallback={<Spinner />}>
      <Vista datos={props.datos} />
    </Show>
  );
}
