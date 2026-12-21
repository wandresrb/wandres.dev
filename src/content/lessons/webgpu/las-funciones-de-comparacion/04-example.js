const prepass = device.createRenderPipeline({
  label: 'depth prepass',
  layout: pipelineLayout,
  vertex: { module, entryPoint: 'vs' },
  // Sin bloque fragment: no hay color attachment que rellenar.
  primitive: { topology: 'triangle-list', cullMode: 'back' },
  depthStencil: {
    format: 'depth32float',
    depthWriteEnabled: true,
    depthCompare: 'less',
  },
});
