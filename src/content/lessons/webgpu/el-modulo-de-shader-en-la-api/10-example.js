const pipeline = await device.createRenderPipelineAsync({
  label: 'opaco pbr',
  layout: disposicion,
  vertex:   { module: modulo, entryPoint: 'vs', buffers: [layoutVertices] },
  fragment: { module: modulo, entryPoint: 'fs', targets: [{ format }] },
  depthStencil: { format: 'depth24plus', depthWriteEnabled: true, depthCompare: 'less' },
});
