const passOIT = encoder.beginRenderPass({
  colorAttachments: [
    { // 0: acumulacion. Suma pura, empieza en cero.
      view: acumView,
      clearValue: { r: 0, g: 0, b: 0, a: 0 },
      loadOp: 'clear', storeOp: 'store',
    },
    { // 1: revelado. Producto de los (1 - a), empieza en uno.
      view: revelView,
      clearValue: { r: 1, g: 1, b: 1, a: 1 },
      loadOp: 'clear', storeOp: 'store',
    },
  ],
  depthStencilAttachment: { view: depthView, depthReadOnly: true },
});
