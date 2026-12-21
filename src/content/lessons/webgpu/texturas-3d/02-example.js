const volumen = device.createTexture({
  label: 'niebla volumetrica',
  size: [160, 90, 64],           // ancho, alto, profundidad
  format: 'rgba16float',
  dimension: '3d',
  usage: GPUTextureUsage.TEXTURE_BINDING | GPUTextureUsage.STORAGE_BINDING,
});
