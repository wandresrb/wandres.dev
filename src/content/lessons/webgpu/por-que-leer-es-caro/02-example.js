// LO QUE NO HAY QUE HACER NUNCA
function frame() {
  const encoder = device.createCommandEncoder();
  // ... trabajo
  encoder.copyBufferToBuffer(resultado, staging, TAM);
  device.queue.submit([encoder.finish()]);

  await staging.mapAsync(GPUMapMode.READ);     // <- la CPU se para aqui
  const datos = new Float32Array(staging.getMappedRange());
  usar(datos);
  staging.unmap();

  requestAnimationFrame(frame);
}
