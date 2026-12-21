const pase1 = encoder.beginRenderPass({
  colorAttachments: [],
  depthStencilAttachment: {
    view: vistaProfundidad,
    depthClearValue: 1.0,
    depthLoadOp:  'clear',
    depthStoreOp: 'store',
  },
});
// ... dibujar toda la geometria opaca con el pipeline prepass
pase1.end();

const pase2 = encoder.beginRenderPass({
  colorAttachments: [{
    view: vistaLienzo,
    clearValue: { r: 0, g: 0, b: 0, a: 1 },
    loadOp: 'clear',
    storeOp: 'store',
  }],
  depthStencilAttachment: {
    view: vistaProfundidad,
    depthReadOnly: true,   // no lleva loadOp ni storeOp: seria un error de validacion
  },
});
