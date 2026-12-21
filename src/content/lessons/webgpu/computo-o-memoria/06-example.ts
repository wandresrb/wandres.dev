// (a) menos texeles: la misma textura a la mitad de lado
const texMitad = device.createTexture({
  size: [ancho / 2, alto / 2],
  format: "rgba8unorm",
  usage: GPUTextureUsage.TEXTURE_BINDING | GPUTextureUsage.COPY_DST,
});

// (b) menos bytes por texel: el mismo tamaño con la mitad de precision
const objetivoLigero = device.createTexture({
  size: [ancho, alto],
  format: "rgba16float",          // en lugar de rgba32float: 8 bytes en vez de 16
  usage: GPUTextureUsage.RENDER_ATTACHMENT | GPUTextureUsage.TEXTURE_BINDING,
});
