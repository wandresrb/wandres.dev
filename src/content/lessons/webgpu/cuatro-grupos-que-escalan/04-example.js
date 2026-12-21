const layout1 = device.createBindGroupLayout({
  label: 'material',
  entries: [
    { binding: 0, visibility: GPUShaderStage.FRAGMENT,
      buffer: { type: 'uniform', minBindingSize: 32 } },
    { binding: 1, visibility: GPUShaderStage.FRAGMENT,
      texture: { sampleType: 'float', viewDimension: '2d' } },  // albedo
    { binding: 2, visibility: GPUShaderStage.FRAGMENT,
      texture: { sampleType: 'float', viewDimension: '2d' } },  // normal
    { binding: 3, visibility: GPUShaderStage.FRAGMENT,
      texture: { sampleType: 'float', viewDimension: '2d' } },  // metálico-rugosidad
    { binding: 4, visibility: GPUShaderStage.FRAGMENT,
      sampler: { type: 'filtering' } },
  ],
});
