const layoutObjeto = device.createBindGroupLayout({
  label: 'objeto',
  entries: [{
    binding: 0,
    visibility: GPUShaderStage.VERTEX,
    buffer: { type: 'uniform', hasDynamicOffset: true, minBindingSize: 128 },
  }],
});
