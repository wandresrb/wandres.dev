// datos: array con un Uint8Array por nivel, ya transcodificado
const textura = device.createTexture({
  size: [ancho, alto, 1],
  format: 'bc7-rgba-unorm-srgb',
  mipLevelCount: datos.length,
  usage: GPUTextureUsage.TEXTURE_BINDING | GPUTextureUsage.COPY_DST,
});

for (let nivel = 0; nivel < datos.length; nivel++) {
  const w = Math.max(1, ancho >> nivel);
  const h = Math.max(1, alto  >> nivel);
  device.queue.writeTexture(
    { texture: textura, mipLevel: nivel },
    datos[nivel],
    { bytesPerRow: Math.ceil(w / 4) * 16, rowsPerImage: Math.ceil(h / 4) },
    [w, h, 1],
  );
}
