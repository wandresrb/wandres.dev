import { createEffect, onCleanup } from "solid-js";

createEffect(() => {
  const id = canal();
  const socket = abrirSocket(id);

  onCleanup(() => socket.cerrar());
});
