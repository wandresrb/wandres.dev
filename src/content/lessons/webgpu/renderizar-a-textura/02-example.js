const objetivo = device.createTexture({
  label: 'escena hdr',
  size: [ancho, alto],
  format: 'rgba16float',
  usage: GPUTextureUsage.RENDER_ATTACHMENT | GPUTextureUsage.TEXTURE_BINDING,
});

const pass = encoder.beginRenderPass({
  label: 'escena',
  colorAttachments: [{
    view: objetivo.createView(),
    clearValue: { r: 0, g: 0, b: 0, a: 1 },
    loadOp: 'clear',
    storeOp: 'store',       // aqui si: lo vamos a leer despues
  }],
  depthStencilAttachment: {
    view: profundidad.createView(),
    depthClearValue: 1.0,
    depthLoadOp: 'clear',
    depthStoreOp: 'discard',
  },
});
