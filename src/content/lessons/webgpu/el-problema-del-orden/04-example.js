const pipelineTransparente = device.createRenderPipeline({
  label: 'cristal',
  layout: layoutEscena,
  vertex: { module, entryPoint: 'vs' },
  fragment: { module, entryPoint: 'fs', targets: [{ format, blend: over }] },
  primitive: { topology: 'triangle-list', cullMode: 'none' },
  depthStencil: {
    format: 'depth32float',
    depthWriteEnabled: false,   // clave: compara pero no escribe
    depthCompare: 'less',
  },
});
