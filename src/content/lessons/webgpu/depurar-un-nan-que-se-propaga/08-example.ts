const ceros = new Uint32Array(2);

function reiniciarAlarma() {
  device.queue.writeBuffer(bufferAlarma, 0, ceros);
}

async function comprobarAlarma() {
  const enc = device.createCommandEncoder();
  enc.copyBufferToBuffer(bufferAlarma, 0, bufferLectura, 0, 8);
  device.queue.submit([enc.finish()]);
  await bufferLectura.mapAsync(GPUMapMode.READ);
  const [nan, inf] = new Uint32Array(bufferLectura.getMappedRange().slice(0));
  bufferLectura.unmap();
  if (nan || inf) console.warn(`fotograma con ${nan} NaN y ${inf} infinitos`);
}
