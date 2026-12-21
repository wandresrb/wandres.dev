const ANCHO = 512, ALTO = 512;

const destino = device.createTexture({
  label: 'generada',
  size: [ANCHO, ALTO],
  format: 'rgba8unorm',
  usage: GPUTextureUsage.STORAGE_BINDING   // escribir desde el compute
       | GPUTextureUsage.TEXTURE_BINDING,  // muestrear después
});
