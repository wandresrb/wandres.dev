const sonda = device.createTexture({
  size: [ancho, alto],
  format: 'rgba32float',
  usage: GPUTextureUsage.RENDER_ATTACHMENT | GPUTextureUsage.COPY_SRC,
});

async function leerSonda(): Promise<Float32Array> {
  const bytesPorFila = Math.ceil((ancho * 16) / 256) * 256;   // 16 B por texel, alineado a 256
  const lectura = device.createBuffer({
    size: bytesPorFila * alto,
    usage: GPUBufferUsage.MAP_READ | GPUBufferUsage.COPY_DST,
  });

  const enc = device.createCommandEncoder();
  enc.copyTextureToBuffer(
    { texture: sonda },
    { buffer: lectura, bytesPerRow: bytesPorFila },
    { width: ancho, height: alto },
  );
  device.queue.submit([enc.finish()]);

  await lectura.mapAsync(GPUMapMode.READ);
  const copia = lectura.getMappedRange().slice(0);
  lectura.unmap();
  lectura.destroy();
  return new Float32Array(copia);
}

function informar(datos: Float32Array, bytesPorFila: number) {
  const floatsPorFila = bytesPorFila / 4;
  for (let y = 0; y < alto; y++) {
    for (let x = 0; x < ancho; x++) {
      const i = y * floatsPorFila + x * 4;
      for (let c = 0; c < 4; c++) {
        const v = datos[i + c];
        if (!Number.isFinite(v)) {
          console.log(`primer no finito en (${x}, ${y}) canal ${c}: ${v}`);
          return;
        }
      }
    }
  }
  console.log('sonda limpia');
}
