const encoder = device.createCommandEncoder({ label: 'frame' });

// 1. Computo: simulacion, culling, animacion de esqueletos.
const sim = encoder.beginComputePass({ label: 'simulacion' });
sim.setPipeline(pipelineSim);
sim.setBindGroup(0, recursosSim);
sim.dispatchWorkgroups(gruposSim);
sim.end();

// 2. Render de la escena a una textura intermedia.
const escena = encoder.beginRenderPass({
  label: 'escena',
  colorAttachments: [{
    view: intermedia.createView(),
    clearValue: { r: 0, g: 0, b: 0, a: 1 },
    loadOp: 'clear',
    storeOp: 'store',
  }],
  depthStencilAttachment: {
    view: profundidad.createView(),
    depthClearValue: 1.0,
    depthLoadOp: 'clear',
    depthStoreOp: 'discard',      // no hace falta despues del pase
  },
});
dibujarOpacos(escena);
dibujarTransparentes(escena);     // el mismo pase: mismos destinos
escena.end();

// 3. Post-proceso al canvas.
const post = encoder.beginRenderPass({
  label: 'post',
  colorAttachments: [{
    view: context.getCurrentTexture().createView(),
    loadOp: 'clear',              // se cubre entera: clear es mejor que load
    clearValue: { r: 0, g: 0, b: 0, a: 1 },
    storeOp: 'store',
  }],
});
post.setPipeline(pipelinePost);
post.setBindGroup(0, grupoPost);
post.draw(3);                     // triangulo a pantalla completa
post.end();

device.queue.submit([encoder.finish()]);
