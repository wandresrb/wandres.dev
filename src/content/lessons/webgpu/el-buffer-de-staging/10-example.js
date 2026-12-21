encoder.copyTextureToBuffer(
  { texture, mipLevel: 0, origin: { x: 0, y: 0, z: 0 } },
  { buffer: staging, offset: 0, bytesPerRow: bytesPorFila, rowsPerImage: alto },
  { width: ancho, height: alto, depthOrArrayLayers: 1 }
);
