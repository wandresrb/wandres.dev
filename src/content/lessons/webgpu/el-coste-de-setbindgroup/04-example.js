function medirGrabacion(escena, repeticiones = 60) {
  const muestras = [];
  for (let r = 0; r < repeticiones; r++) {
    const encoder = device.createCommandEncoder();
    const pass = encoder.beginRenderPass(descriptorPass);

    const t0 = performance.now();
    dibujarEscena(pass, escena);       // solo grabación: setBindGroup + draw
    const t1 = performance.now();

    pass.end();
    device.queue.submit([encoder.finish()]);
    muestras.push(t1 - t0);
  }
  muestras.sort((a, b) => a - b);
  return {
    mediana: muestras[Math.floor(muestras.length / 2)],
    p95:     muestras[Math.floor(muestras.length * 0.95)],
  };
}
