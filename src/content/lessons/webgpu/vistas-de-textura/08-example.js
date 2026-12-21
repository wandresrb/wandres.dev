const t = device.createTexture({
  size: [1024, 1024], format: 'rgba8unorm',
  viewFormats: ['rgba8unorm-srgb'],
  usage: GPUTextureUsage.RENDER_ATTACHMENT | GPUTextureUsage.TEXTURE_BINDING,
});

const escribir = t.createView();                             // lineal, para el pass
const leer     = t.createView({ format: 'rgba8unorm-srgb' }); // sRGB, para muestrear
