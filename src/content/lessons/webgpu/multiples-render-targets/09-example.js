const pipelineProfundidad = device.createRenderPipeline({
  layout: disposicion,
  vertex: { module, entryPoint: 'vsSoloPosicion', buffers: [layoutPosiciones] },
  depthStencil: { format: 'depth24plus', depthWriteEnabled: true, depthCompare: 'less' },
  primitive: { topology: 'triangle-list', cullMode: 'back' },
  // sin fragment
});
