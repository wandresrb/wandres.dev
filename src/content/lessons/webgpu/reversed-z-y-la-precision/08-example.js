const pipeline = device.createRenderPipeline({
  layout: 'auto',
  vertex: { module, entryPoint: 'vs' },
  fragment: { module, entryPoint: 'fs', targets: [{ format }] },
  primitive: { topology: 'triangle-list', cullMode: 'back' },
  depthStencil: {
    format: 'depth32float',   // obligatorio que sea float
    depthWriteEnabled: true,
    depthCompare: 'greater',  // antes era 'less'
  },
});

const pass = encoder.beginRenderPass({
  colorAttachments: [/* ... */],
  depthStencilAttachment: {
    view: depthView,
    depthClearValue: 0.0,     // antes era 1.0
    depthLoadOp: 'clear',
    depthStoreOp: 'discard',
  },
});
