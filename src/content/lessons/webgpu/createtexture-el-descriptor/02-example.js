const textura = device.createTexture({
  label: 'albedo-madera',
  size: [1024, 1024, 1],       // o { width, height, depthOrArrayLayers }
  format: 'rgba8unorm',        // obligatorio
  usage: GPUTextureUsage.TEXTURE_BINDING | GPUTextureUsage.COPY_DST,
  mipLevelCount: 11,           // por defecto 1
  sampleCount: 1,              // por defecto 1
  dimension: '2d',             // por defecto '2d'
  viewFormats: [],             // por defecto []
});
