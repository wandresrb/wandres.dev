const module = device.createShaderModule({ code: wgsl, label: 'duplicar' });

const pipeline = device.createComputePipeline({
  label: 'duplicar',
  layout: 'auto',
  compute: { module, entryPoint: 'duplicar' },
});
