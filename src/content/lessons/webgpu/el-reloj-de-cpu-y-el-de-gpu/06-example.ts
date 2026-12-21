const muestras: number[] = [];
let anterior = 0;

function fotograma(ahora: DOMHighResTimeStamp) {
  if (anterior !== 0) muestras.push(ahora - anterior);
  anterior = ahora;

  dibujar();
  requestAnimationFrame(fotograma);
}
requestAnimationFrame(fotograma);
