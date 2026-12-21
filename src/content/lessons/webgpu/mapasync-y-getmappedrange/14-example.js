async function leerBuffer(device, origen, tamano) {
  const staging = device.createBuffer({
    label: 'staging temporal',
    size: tamano,
    usage: GPUBufferUsage.MAP_READ | GPUBufferUsage.COPY_DST,
  });

  const encoder = device.createCommandEncoder({ label: 'lectura' });
  encoder.copyBufferToBuffer(origen, 0, staging, 0, tamano);
  device.queue.submit([encoder.finish()]);      // sin esto, mapAsync no vuelve

  try {
    await staging.mapAsync(GPUMapMode.READ);
    const copia = staging.getMappedRange().slice(0);
    staging.unmap();
    return copia;
  } finally {
    staging.destroy();
  }
}

// Uso: un evento puntual, nunca dentro del bucle de fotograma.
canvas.addEventListener('click', async () => {
  const bytes = await leerBuffer(device, bufferSeleccion, 4);
  const id = new Uint32Array(bytes)[0];
  console.log('objeto seleccionado:', id);
});
