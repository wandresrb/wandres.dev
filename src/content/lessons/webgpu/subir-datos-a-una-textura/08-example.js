async function cargarTextura(device, url, { srgb = true, mips = true } = {}) {
  const respuesta = await fetch(url);
  const blob = await respuesta.blob();
  const bitmap = await createImageBitmap(blob, { colorSpaceConversion: 'none' });

  const niveles = mips ? 1 + Math.floor(Math.log2(Math.max(bitmap.width, bitmap.height))) : 1;

  const textura = device.createTexture({
    label: url,
    size: [bitmap.width, bitmap.height, 1],
    format: srgb ? 'rgba8unorm-srgb' : 'rgba8unorm',
    mipLevelCount: niveles,
    usage: GPUTextureUsage.TEXTURE_BINDING
         | GPUTextureUsage.COPY_DST
         | GPUTextureUsage.RENDER_ATTACHMENT,
  });

  device.queue.copyExternalImageToTexture(
    { source: bitmap, flipY: false },
    { texture: textura },
    [bitmap.width, bitmap.height],
  );

  bitmap.close();          // libera la memoria de decodificación de inmediato
  return textura;
}
