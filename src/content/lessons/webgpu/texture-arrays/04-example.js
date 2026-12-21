for (let capa = 0; capa < CAPAS; capa++) {
  const bitmap = await createImageBitmap(imagenes[capa]);
  device.queue.copyExternalImageToTexture(
    { source: bitmap },
    { texture: arrayTexturas, origin: [0, 0, capa] },
    [1024, 1024, 1],
  );
  bitmap.close();
}
