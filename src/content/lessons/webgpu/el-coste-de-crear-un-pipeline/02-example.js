const pipeline = await device.createRenderPipelineAsync({
  label: 'opaco-pbr',
  layout: pipelineLayout,
  vertex: { module, entryPoint: 'vs', buffers },
  fragment: { module, entryPoint: 'fs', targets },
});
