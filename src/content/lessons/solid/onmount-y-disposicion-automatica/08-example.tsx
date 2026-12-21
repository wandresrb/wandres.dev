import { Show, onCleanup } from "solid-js";

function Pestana(props) {
  return (
    <Show when={props.abierta()}>
      {(() => {
        const canal = suscribir(props.id);
        onCleanup(() => canal.cerrar()); // corre al cerrar la pestana
        return <Panel canal={canal} />;
      })()}
    </Show>
  );
}
