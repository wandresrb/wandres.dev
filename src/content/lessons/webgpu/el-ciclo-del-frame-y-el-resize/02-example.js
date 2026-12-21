function frame(tiempoMs) {
  ajustarTamano();                     // 1. antes de pedir la textura

  const textura = context.getCurrentTexture();   // 2. una vez por fotograma
  const vista = textura.createView();

  const encoder = device.createCommandEncoder({ label: 'frame' });
  const pase = encoder.beginRenderPass({
    colorAttachments: [{
      view: vista,
      clearValue: { r: 0.04, g: 0.04, b: 0.06, a: 1 },
      loadOp: 'clear',
      storeOp: 'store',
    }],
    depthStencilAttachment: {
      view: profundidad.createView(),
      depthClearValue: 1.0,
      depthLoadOp: 'clear',
      depthStoreOp: 'store',
    },
  });

  dibujarEscena(pase, tiempoMs);
  pase.end();
  device.queue.submit([encoder.finish()]);      // 3. y se acabo el fotograma

  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
