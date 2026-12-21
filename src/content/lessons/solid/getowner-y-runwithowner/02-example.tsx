import { createEffect, onCleanup } from "solid-js";

function Grafica(props) {
  cargar(props.id).then((serie) => {
    // AQUI el owner ya es null: estamos en otro turno del event loop
    createEffect(() => dibujar(serie, tema())); // HUERFANO: no se dispone
    onCleanup(() => destruir());                 // NO se agenda: sin owner
  });

  return <canvas />;
}
