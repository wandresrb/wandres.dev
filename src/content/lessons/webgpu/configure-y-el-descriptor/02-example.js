context.configure({
  device,                                          // requerido
  format: navigator.gpu.getPreferredCanvasFormat(), // requerido
  usage: GPUTextureUsage.RENDER_ATTACHMENT,        // por defecto
  viewFormats: [],                                 // por defecto
  colorSpace: 'srgb',                              // por defecto
  toneMapping: { mode: 'standard' },               // por defecto
  alphaMode: 'opaque',                             // por defecto
});
