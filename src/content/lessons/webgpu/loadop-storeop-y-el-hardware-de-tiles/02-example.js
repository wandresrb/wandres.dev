// Correcto: no nos importa lo que hubiera, y la profundidad no se usa despues.
const pass = encoder.beginRenderPass({
  colorAttachments: [{
    view: destino.createView(),
    clearValue: { r: 0, g: 0, b: 0, a: 1 },
    loadOp: 'clear',
    storeOp: 'store',
  }],
  depthStencilAttachment: {
    view: profundidad.createView(),
    depthClearValue: 1.0,
    depthLoadOp: 'clear',
    depthStoreOp: 'discard',   // nadie la lee tras el pass: no la escribas
  },
});
