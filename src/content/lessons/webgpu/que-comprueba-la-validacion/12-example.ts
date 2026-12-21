try {
  pipeline = await device.createRenderPipelineAsync(descriptor);
} catch (e) {
  if (e instanceof GPUPipelineError) {
    console.error(`pipeline "${descriptor.label}" rechazado (${e.reason}): ${e.message}`);
  }
  throw e;
}
