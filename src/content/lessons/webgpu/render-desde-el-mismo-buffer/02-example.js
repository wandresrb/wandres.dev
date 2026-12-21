const bglRender = device.createBindGroupLayout({ entries: [
  { binding: 0, visibility: GPUShaderStage.VERTEX | GPUShaderStage.FRAGMENT,
    buffer: { type: 'uniform' } },
  { binding: 1, visibility: GPUShaderStage.VERTEX,
    buffer: { type: 'read-only-storage' } },      // el mismo bufParticulas
]});
