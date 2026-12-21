const pipelineSombra = device.createRenderPipeline({
  label: 'sombras',
  layout: layoutSombra,
  vertex: { module: moduloSombra, buffers: [soloPosiciones] },
  // sin fragment
  primitive: { topology: 'triangle-list', cullMode: 'front' },
  depthStencil: {
    format: 'depth32float',
    depthWriteEnabled: true,
    depthCompare: 'less',
  },
});
