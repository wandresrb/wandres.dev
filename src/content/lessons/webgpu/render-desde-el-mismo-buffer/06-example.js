const pipelineRender = device.createRenderPipeline({
  layout: device.createPipelineLayout({ bindGroupLayouts: [bglRender] }),
  vertex:   { module, entryPoint: 'vs' },
  fragment: { module, entryPoint: 'fs', targets: [{
    format: formatoCanvas,
    blend: {
      color: { srcFactor: 'one', dstFactor: 'one', operation: 'add' },
      alpha: { srcFactor: 'one', dstFactor: 'one', operation: 'add' },
    },
  }]},
  primitive: { topology: 'triangle-list', cullMode: 'none' },
  depthStencil: {
    format: 'depth24plus',
    depthWriteEnabled: false,       // no tapar a las de detras
    depthCompare: 'less',           // pero si dejarse tapar por la escena
  },
});
