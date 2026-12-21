import { getOwner } from "solid-js";

function Grafica(props) {
  const owner = getOwner();      // capturado AHORA, con el owner aun activo

  cargar(props.id).then((serie) => {
    // owner sigue apuntando al dueno de Grafica, aunque ya no este activo
  });

  return <canvas />;
}
