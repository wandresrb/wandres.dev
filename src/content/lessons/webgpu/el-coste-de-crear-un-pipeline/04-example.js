try {
  const p = await device.createRenderPipelineAsync(descriptor);
} catch (e) {
  // e es un GPUPipelineError con e.reason: 'validation' o 'internal'
  console.error('pipeline fallido:', e.reason, e.message);
}
