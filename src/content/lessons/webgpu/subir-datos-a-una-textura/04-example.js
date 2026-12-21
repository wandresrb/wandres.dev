const bloquesX = 256 / 4;        // 64 bloques por fila
const bloquesY = 256 / 4;        // 64 filas de bloques
const bytesPorBloque = 16;

device.queue.writeTexture(
  { texture: comprimida },
  datosBC7,
  { bytesPerRow: bloquesX * bytesPorBloque,   // 1024
    rowsPerImage: bloquesY },                  // 64
  [256, 256, 1],
);
