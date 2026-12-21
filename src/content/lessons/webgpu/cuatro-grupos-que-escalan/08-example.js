const layout3 = device.createBindGroupLayout({
  label: 'tecnica',
  entries: [
    { binding: 0, visibility: GPUShaderStage.FRAGMENT,
      buffer: { type: 'read-only-storage' } },   // índices de luces por cluster
    { binding: 1, visibility: GPUShaderStage.FRAGMENT,
      buffer: { type: 'read-only-storage' } },   // rangos por cluster
  ],
});
