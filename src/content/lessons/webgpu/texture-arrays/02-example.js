const CAPAS = 8;
const arrayTexturas = device.createTexture({
  label: 'materiales del terreno',
  size: [1024, 1024, CAPAS],
  format: 'rgba8unorm-srgb',
  mipLevelCount: 11,
  dimension: '2d',
  usage: GPUTextureUsage.TEXTURE_BINDING
       | GPUTextureUsage.COPY_DST
       | GPUTextureUsage.RENDER_ATTACHMENT,
});
