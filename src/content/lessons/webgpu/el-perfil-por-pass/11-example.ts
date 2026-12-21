function fotograma() {
  const encoder = device.createCommandEncoder();
  dibujarSombras(encoder, perfilador);
  dibujarGeometria(encoder, perfilador);
  dibujarPostproceso(encoder, perfilador);
  perfilador.resolver(encoder);
  device.queue.submit([encoder.finish()]);
  perfilador.recoger();
  requestAnimationFrame(fotograma);
}
