// 1. El pipeline declara tres destinos, en orden.
const pipelineGeometria = device.createRenderPipeline({
  label: 'g-buffer',
  layout: layoutEscena,
  vertex: { module, entryPoint: 'vs' },
  fragment: {
    module,
    entryPoint: 'fs',
    targets: [
      { format: 'rgba8unorm' },   // @location(0): albedo y rugosidad
      { format: 'rgba16float' },  // @location(1): normales
      { format: 'r32uint' },      // @location(2): identificador de objeto
    ],
  },
  depthStencil: { format: 'depth32float',
                  depthWriteEnabled: true, depthCompare: 'less' },
});

// 2. El pass ofrece tres attachments, en el mismo orden.
const pass = encoder.beginRenderPass({
  label: 'geometria',
  colorAttachments: [
    { view: albedoView, clearValue: { r: 0, g: 0, b: 0, a: 0 },
      loadOp: 'clear', storeOp: 'store' },
    { view: normalView, clearValue: { r: 0, g: 0, b: 0, a: 0 },
      loadOp: 'clear', storeOp: 'store' },
    { view: idView,     clearValue: { r: 0, g: 0, b: 0, a: 0 },
      loadOp: 'clear', storeOp: 'store' },
  ],
  depthStencilAttachment: { view: depthView, depthClearValue: 1.0,
                            depthLoadOp: 'clear', depthStoreOp: 'store' },
});
