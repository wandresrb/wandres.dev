const layoutEscena = device.createBindGroupLayout({
  label: 'escena',
  entries: [{
    binding: 0,
    visibility: GPUShaderStage.VERTEX | GPUShaderStage.FRAGMENT,
    buffer: { type: 'uniform' },
  }],
});

const layoutPipeline = device.createPipelineLayout({
  bindGroupLayouts: [layoutEscena],
});

const pipeline = device.createRenderPipeline({
  layout: layoutPipeline,
  // ...
});
