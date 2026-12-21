const pase = encoder.beginRenderPass({
  label: 'pase principal',
  colorAttachments: [{
    view: context.getCurrentTexture().createView(),
    resolveTarget: undefined,
    depthSlice: undefined,
    clearValue: { r: 0.04, g: 0.04, b: 0.06, a: 1 },
    loadOp: 'clear',
    storeOp: 'store',
  }],
  depthStencilAttachment: {
    view: texturaProfundidad.createView(),
    depthClearValue: 1.0,
    depthLoadOp: 'clear',
    depthStoreOp: 'store',
  },
  occlusionQuerySet: undefined,
  timestampWrites: undefined,
  maxDrawCount: undefined,
});
