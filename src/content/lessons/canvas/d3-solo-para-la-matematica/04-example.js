import { zoom, zoomIdentity } from 'd3-zoom';
import { select } from 'd3-selection';

let transformacion = zoomIdentity;

select(lienzo).call(
  zoom()
    .scaleExtent([1, 40])
    .on('zoom', (evento) => {
      transformacion = evento.transform;
      dibujar();                       // tu funcion, tu lienzo
    })
);

function dibujar() {
  const xz = transformacion.rescaleX(x);   // escala reescalada por el zoom
  // ...dibuja con xz en lugar de x
}
