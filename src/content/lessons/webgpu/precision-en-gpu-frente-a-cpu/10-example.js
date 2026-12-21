const prepass = device.createRenderPipeline({
  layout: layoutCompartido,
  vertex: { module: moduloProfundidad, entryPoint: 'vs' },
  depthStencil: { format: 'depth32float', depthWriteEnabled: true, depthCompare: 'less' },
});

const color = device.createRenderPipeline({
  layout: layoutCompartido,
  vertex: { module: moduloColor, entryPoint: 'vs' },
  fragment: { module: moduloColor, entryPoint: 'fs', targets: [{ format }] },
  depthStencil: { format: 'depth32float', depthWriteEnabled: false, depthCompare: 'equal' },
});
