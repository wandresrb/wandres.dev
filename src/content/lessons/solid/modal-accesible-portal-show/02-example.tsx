import { Show, onMount, onCleanup } from "solid-js";
import { Portal } from "solid-js/web";

function Modal(props: { abierto: boolean; onCerrar: () => void; children: JSX.Element }) {
  return (
    <Show when={props.abierto}>
      <Portal>
        <Dialogo onCerrar={props.onCerrar}>{props.children}</Dialogo>
      </Portal>
    </Show>
  );
}
