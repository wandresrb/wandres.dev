const layout = device.createBindGroupLayout({
  label: 'escena',
  entries: [
    {
      binding: 0,                                   // coincide con @binding(0)
      visibility: GPUShaderStage.VERTEX | GPUShaderStage.FRAGMENT,
      buffer: { type: 'uniform', minBindingSize: 144 },
    },
  ],
});
