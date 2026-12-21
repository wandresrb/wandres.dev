const layout = device.createBindGroupLayout({
  label: 'salida del compute',
  entries: [{
    binding: 0,
    visibility: GPUShaderStage.COMPUTE,
    storageTexture: {
      format: 'rgba8unorm',     // obligatorio, fijo en el layout
      access: 'write-only',     // por defecto
      viewDimension: '2d',      // por defecto
    },
  }],
});
