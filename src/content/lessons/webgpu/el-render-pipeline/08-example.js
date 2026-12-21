const pipelines = await Promise.all([
  device.createRenderPipelineAsync(descOpaco),
  device.createRenderPipelineAsync(descTransparente),
  device.createRenderPipelineAsync(descSombras),
]);
