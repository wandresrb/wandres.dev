const t = device.createTexture({
  size: [1024, 1024],
  format: 'rgba8unorm',
  viewFormats: ['rgba8unorm-srgb'],
  usage: GPUTextureUsage.TEXTURE_BINDING | GPUTextureUsage.RENDER_ATTACHMENT
       | GPUTextureUsage.COPY_DST,
});

const vistaLineal = t.createView();                             // rgba8unorm
const vistaSRGB   = t.createView({ format: 'rgba8unorm-srgb' }); // conversión al leer
