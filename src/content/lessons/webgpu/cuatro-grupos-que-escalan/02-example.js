const layout0 = device.createBindGroupLayout({
  label: 'frame',
  entries: [
    // Cámara: vista, proyección, viewProj, posición, tiempo.
    { binding: 0, visibility: GPUShaderStage.VERTEX | GPUShaderStage.FRAGMENT,
      buffer: { type: 'uniform', minBindingSize: 208 } },
    // Luces: array de tamaño variable, por eso storage y no uniform.
    { binding: 1, visibility: GPUShaderStage.FRAGMENT,
      buffer: { type: 'read-only-storage' } },
    // Mapa de sombras ya renderizado y su sampler de comparación.
    { binding: 2, visibility: GPUShaderStage.FRAGMENT,
      texture: { sampleType: 'depth', viewDimension: '2d' } },
    { binding: 3, visibility: GPUShaderStage.FRAGMENT,
      sampler: { type: 'comparison' } },
    // LUT de tonemapping: constante durante toda la aplicación.
    { binding: 4, visibility: GPUShaderStage.FRAGMENT,
      texture: { sampleType: 'float', viewDimension: '3d' } },
    { binding: 5, visibility: GPUShaderStage.FRAGMENT,
      sampler: { type: 'filtering' } },
  ],
});
