const pipelineSombra = device.createRenderPipeline({
  layout: layoutSombra,
  vertex: { module, buffers: [posiciones] },
  primitive: { topology: 'triangle-list', cullMode: 'front' },
  depthStencil: {
    format: 'depth32float',
    depthWriteEnabled: true,
    depthCompare: 'less',
    depthBias: 2,
    depthBiasSlopeScale: 2.5,
    depthBiasClamp: 0.01,
  },
});
