import { createEffect, onCleanup } from "solid-js";

function usarPrecio(simbolo: () => string) {
  createEffect(() => {
    const socket = abrirCanal(simbolo());     // recurso externo
    socket.onMensaje = (p) => setPrecio(p);
    onCleanup(() => socket.cerrar());          // se cierra al cambiar simbolo
  });                                          // y al desmontar la vista
}
