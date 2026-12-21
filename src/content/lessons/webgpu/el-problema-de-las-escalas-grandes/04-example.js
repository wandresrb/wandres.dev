const t0 = performance.now();
let acumulado = 0;   // en doble, en la CPU, sin limite practico

function frame(ahora) {
  const dt = (ahora - anterior) / 1000;
  anterior = ahora;
  acumulado += dt;

  uniformes[0] = acumulado % 3600;   // ciclo de una hora, escalon 0,24 ms
  uniformes[1] = dt;                 // valores pequenos, precision maxima
  device.queue.writeBuffer(bufferUniformes, 0, uniformes);
  requestAnimationFrame(frame);
}
