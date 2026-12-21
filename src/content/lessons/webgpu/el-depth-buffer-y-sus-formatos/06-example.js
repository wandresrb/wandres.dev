const passTransparentes = encoder.beginRenderPass({
  colorAttachments: [{ view: colorView, loadOp: 'load', storeOp: 'store' }],
  depthStencilAttachment: {
    view: depthTexture.createView(),
    depthReadOnly: true, // sin depthLoadOp ni depthStoreOp
  },
});
