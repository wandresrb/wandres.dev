const layoutMaterial = device.createBindGroupLayout({
  label: 'material',
  entries: [
    { binding: 0, visibility: GPUShaderStage.VERTEX | GPUShaderStage.FRAGMENT,
      buffer: { type: 'uniform' } },
    { binding: 1, visibility: GPUShaderStage.FRAGMENT,
      sampler: { type: 'filtering' } },
    { binding: 2, visibility: GPUShaderStage.FRAGMENT,
      texture: { sampleType: 'float', viewDimension: '2d' } },
  ],
});

// Un grupo por material, todos con la misma forma.
const grupos = materiales.map((m) => device.createBindGroup({
  label: `material ${m.nombre}`,
  layout: layoutMaterial,
  entries: [
    { binding: 0, resource: { buffer: m.uniformes } },
    { binding: 1, resource: m.sampler },
    { binding: 2, resource: m.textura.createView() },
  ],
}));
