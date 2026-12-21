// Creado una vez, no por fotograma.
const lectura = device.createBuffer({
  label: 'lectura de argumentos',
  size: NUM_LOTES * 20,
  usage: GPUBufferUsage.COPY_DST | GPUBufferUsage.MAP_READ,
});

async function volcarArgumentos(encoder) {
  encoder.copyBufferToBuffer(argumentos, 0, lectura, 0, NUM_LOTES * 20);
  device.queue.submit([encoder.finish()]);

  await lectura.mapAsync(GPUMapMode.READ);
  // slice copia: el rango mapeado deja de ser valido tras unmap.
  const v = new Uint32Array(lectura.getMappedRange().slice(0));
  lectura.unmap();

  for (let i = 0; i < NUM_LOTES; i++) {
    const b = i * 5;
    console.log(`lote ${i}`, {
      indexCount:    v[b + 0],
      instanceCount: v[b + 1],
      firstIndex:    v[b + 2],
      baseVertex:    v[b + 3],
      firstInstance: v[b + 4],
    });
  }
}
