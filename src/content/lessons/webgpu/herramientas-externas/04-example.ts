/** Copia una textura a la CPU. La textura necesita el flag COPY_SRC. */
async function volcarTextura(
  device: GPUDevice,
  textura: GPUTexture,
  bytesPorTexel: number,
): Promise<{ datos: Uint8Array; ancho: number; alto: number }> {
  const ancho = textura.width;
  const alto = textura.height;

  // La regla que nadie recuerda: bytesPerRow debe ser múltiplo de 256.
  const bytesPerRow = Math.ceil((ancho * bytesPorTexel) / 256) * 256;

  const lectura = device.createBuffer({
    label: `volcado/${textura.label}`,
    size: bytesPerRow * alto,
    // MAP_READ solo puede combinarse con COPY_DST. Nada más.
    usage: GPUBufferUsage.COPY_DST | GPUBufferUsage.MAP_READ,
  });

  const encoder = device.createCommandEncoder({ label: "volcado" });
  encoder.copyTextureToBuffer(
    { texture: textura },
    { buffer: lectura, bytesPerRow, rowsPerImage: alto },
    { width: ancho, height: alto },
  );
  device.queue.submit([encoder.finish()]);

  await lectura.mapAsync(GPUMapMode.READ);
  const crudo = new Uint8Array(lectura.getMappedRange()).slice();
  lectura.unmap();
  lectura.destroy();

  // Quitar el relleno: cada fila ocupa bytesPerRow, no ancho * bytesPorTexel.
  const utilPorFila = ancho * bytesPorTexel;
  const datos = new Uint8Array(utilPorFila * alto);
  for (let y = 0; y < alto; y++) {
    datos.set(crudo.subarray(y * bytesPerRow, y * bytesPerRow + utilPorFila), y * utilPorFila);
  }

  return { datos, ancho, alto };
}
