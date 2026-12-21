const LADO = 1024;
const cubo = device.createTexture({
  label: 'cielo',
  size: [LADO, LADO, 6],
  format: 'rgba8unorm-srgb',
  mipLevelCount: 11,
  dimension: '2d',
  usage: GPUTextureUsage.TEXTURE_BINDING
       | GPUTextureUsage.COPY_DST
       | GPUTextureUsage.RENDER_ATTACHMENT,
});
