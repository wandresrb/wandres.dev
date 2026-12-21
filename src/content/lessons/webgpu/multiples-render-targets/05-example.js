const pase = encoder.beginRenderPass({
  colorAttachments: [
    { view: vistaAlbedo,    loadOp: 'clear', storeOp: 'store', clearValue: [0,0,0,1] },
    { view: vistaNormal,    loadOp: 'clear', storeOp: 'store', clearValue: [0,0,0,0] },
    { view: vistaMaterial,  loadOp: 'clear', storeOp: 'store', clearValue: [0,0,0,0] },
    { view: vistaVelocidad, loadOp: 'clear', storeOp: 'store', clearValue: [0,0,0,0] },
  ],
  depthStencilAttachment: { /* ... */ },
});
