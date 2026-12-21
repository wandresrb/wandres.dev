const { valor: pipeline, error } = await conScope(device, "validation", () =>
  device.createRenderPipeline(descriptor),
);

if (error) {
  throw new Error(`pipeline "${descriptor.label}" inválido: ${error.message}`);
}
