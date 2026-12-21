import { Portal } from "solid-js/web";

function Toast(props: { children: JSX.Element }) {
  return (
    <Portal mount={document.getElementById("capa-toasts")!}>
      <div role="status" class="toast">{props.children}</div>
    </Portal>
  );
}
