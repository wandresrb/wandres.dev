import { getOwner, runWithOwner, createEffect, onCleanup } from "solid-js";

function Grafica(props) {
  const owner = getOwner();

  cargar(props.id).then((serie) => {
    runWithOwner(owner, () => {
      createEffect(() => dibujar(serie, tema())); // ahora es hijo de Grafica
      onCleanup(() => destruir());                 // ahora SI se agenda
    });
  });

  return <canvas />;
}
