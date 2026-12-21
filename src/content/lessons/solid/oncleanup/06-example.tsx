import { createEffect, onCleanup } from "solid-js";

function Widget() {
  // owner del componente: corre solo al desmontar
  onCleanup(() => console.log("adios Widget"));

  createEffect(() => {
    const id = abrir(canal());
    // owner del efecto: corre en cada cambio de canal y al desmontar
    onCleanup(() => cerrar(id));
  });

  return <div />;
}
