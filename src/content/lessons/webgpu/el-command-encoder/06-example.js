encoder.copyBufferToTexture(
  { buffer, offset: 0, bytesPerRow: 1024, rowsPerImage: 256 },
  { texture, mipLevel: 0, origin: { x: 0, y: 0, z: 0 } },
  { width: 256, height: 256, depthOrArrayLayers: 1 }
);

encoder.copyTextureToBuffer(origenTextura, destinoBuffer, tamano);
encoder.copyTextureToTexture(origenTextura, destinoTextura, tamano);
