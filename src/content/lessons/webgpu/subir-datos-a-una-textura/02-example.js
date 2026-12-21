const ancho = 4, alto = 4;
const pixeles = new Uint8Array(ancho * alto * 4);
for (let i = 0; i < ancho * alto; i++) {
  pixeles.set([255, (i * 16) & 255, 0, 255], i * 4);
}

device.queue.writeTexture(
  { texture, mipLevel: 0, origin: [0, 0, 0], aspect: 'all' },
  pixeles,
  { offset: 0, bytesPerRow: ancho * 4, rowsPerImage: alto },
  [ancho, alto, 1],
);
