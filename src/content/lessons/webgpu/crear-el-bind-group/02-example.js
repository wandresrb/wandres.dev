const grupo = device.createBindGroup({
  label: 'material mármol',
  layout: layoutMaterial,
  entries: [
    // 1. Un objeto GPUBufferBinding, para entradas de clase `buffer`.
    { binding: 0, resource: { buffer: uniformes, offset: 0, size: 96 } },

    // 2. Un GPUSampler, para entradas de clase `sampler`.
    { binding: 1, resource: samplerLineal },

    // 3. Un GPUTextureView, para `texture` y para `storageTexture`.
    { binding: 2, resource: albedo.createView() },

    // 4. Un GPUExternalTexture, para `externalTexture`.
    { binding: 3, resource: device.importExternalTexture({ source: video }) },
  ],
});
