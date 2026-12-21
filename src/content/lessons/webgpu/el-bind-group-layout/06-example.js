const layoutEscena = device.createBindGroupLayout({
  label: 'escena',
  entries: [
    { binding: 0,
      visibility: GPUShaderStage.VERTEX | GPUShaderStage.FRAGMENT,
      // 2 mat4x4 (64 B cada una) + vec3 alineado a 16 = 144 bytes
      buffer: { type: 'uniform', minBindingSize: 144 } },

    { binding: 1, visibility: GPUShaderStage.FRAGMENT,
      sampler: { type: 'filtering' } },

    { binding: 2, visibility: GPUShaderStage.FRAGMENT,
      sampler: { type: 'comparison' } },

    { binding: 3, visibility: GPUShaderStage.FRAGMENT,
      texture: { sampleType: 'depth', viewDimension: '2d' } },

    { binding: 4, visibility: GPUShaderStage.FRAGMENT,
      buffer: { type: 'read-only-storage' } },
  ],
});
