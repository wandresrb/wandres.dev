import { Navigate } from "@solidjs/router";
import { Show } from "solid-js";

export default function Privado(props) {
  return (
    <Show when={props.autenticado} fallback={<Navigate href="/login" />}>
      {props.children}
    </Show>
  );
}
